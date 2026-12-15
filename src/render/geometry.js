// Scene geometry: loading of the glTF scenes, merging into one geometry with world transforms applied (props and
// the OpenPBR object, tagged with a material id), the rasterizer meshes, and the pathtracer BVH and attribute textures.

import { BufferAttribute, BufferGeometry, Box3, Vector3, Matrix3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MeshBVH, MeshBVHUniformStruct, FloatVertexAttributeTexture, SAH, CENTER } from 'three-mesh-bvh';
import { GenerateMeshBVHWorker } from 'three-mesh-bvh/src/workers/GenerateMeshBVHWorker.js';

export const MAT_PROPS = 0;
export const MAT_OPENPBR = 1;

// (the large scans are stored compressed by gltfpack, tools/models: EXT_meshopt_compression, with positions and normals
// quantized, KHR_mesh_quantization; mergeParts reads the attributes through three.js's accessors, which dequantize
// them, and applies the node transforms, which hold the positions' scale and offset)
const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

function collectMeshes(root)
{
    root.updateMatrixWorld(true);
    const meshes = [];
    root.traverseVisible(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) meshes.push(o); });
    return meshes;
}

// Load a glTF file and return its meshes (with world matrices up to date). A response that isn't glTF (GLTFLoader then
// fails to parse it as JSON) is a web server's page instead of the file: a missing file, or now and then a dev server's
// fallback page for a large model (seen once for the 21 MB terrain). It's retried once, past the cache.
export async function loadGLTFMeshes(url, onProgress)
{
    const progress = e => { if (onProgress && e.total) onProgress(e.loaded/e.total); };
    const name = url.startsWith('blob:') ? 'the file' : url.split('/').slice(-2).join('/');
    let gltf;
    try { gltf = await gltfLoader.loadAsync(url, progress); }
    catch (e)
    {
        if (!(e instanceof SyntaxError)) throw e;
        if (url.startsWith('blob:')) throw new Error(`${name} is not a glTF model`);
        try { gltf = await gltfLoader.loadAsync(url + (url.includes('?') ? '&' : '?') + 'retry=' + Date.now(), progress); }
        catch (e2) { throw e2 instanceof SyntaxError ? new Error(`the server sent a web page instead of ${name} (is the file there?)`) : e2; }
        console.warn(`${name}: the first response wasn't the model; the retry was`);
    }
    return collectMeshes(gltf.scene);
}

// Merge meshes into a single indexed geometry with world-space position, normal, uv, tangent and material id.
// parts: [{ meshes, matId }]. Tangents are computed for meshes with UVs (for normal mapping).
export function mergeParts(parts)
{
    let nVerts = 0, nIdx = 0;
    const items = [];
    for (const part of parts)
        for (const mesh of part.meshes)
        {
            const g = mesh.geometry;
            const n = g.attributes.position.count;
            const ni = g.index ? g.index.count : n;
            items.push({ mesh, matId: part.matId, n, ni });
            nVerts += n; nIdx += ni;
        }

    const pos = new Float32Array(nVerts*3);
    const nrm = new Float32Array(nVerts*3);
    const nrmMat = new Float32Array(nVerts*4);
    const uv  = new Float32Array(nVerts*2);
    const tan = new Float32Array(nVerts*4);
    const index = new Uint32Array(nIdx);
    const ranges = {}; // matId -> [start, count] in the index buffer (parts are contiguous)
    let hasTangents = false;
    const hasUV = {}; // matId -> whether all its meshes have UVs

    let vOff = 0, iOff = 0;
    const v = new Vector3();
    const nm = new Matrix3();
    for (const it of items)
    {
        let g = it.mesh.geometry;
        const m = it.mesh.matrixWorld;
        nm.getNormalMatrix(m);
        const flip = m.determinant() < 0;
        if (!g.attributes.normal) { g = g.clone(); g.computeVertexNormals(); }
        const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv;
        let T = g.attributes.tangent;
        if (UV && !T && g.index)
        {
            try { g = g.clone(); g.computeTangents(); T = g.attributes.tangent; } catch (e) { T = null; }
        }
        hasUV[it.matId] = (hasUV[it.matId] ?? true) && !!UV;
        if (T) hasTangents = true;
        for (let i = 0; i < it.n; ++i)
        {
            const o = vOff + i;
            v.fromBufferAttribute(P, i).applyMatrix4(m);
            pos[3*o] = v.x; pos[3*o + 1] = v.y; pos[3*o + 2] = v.z;
            v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
            nrm[3*o] = v.x; nrm[3*o + 1] = v.y; nrm[3*o + 2] = v.z;
            nrmMat[4*o] = v.x; nrmMat[4*o + 1] = v.y; nrmMat[4*o + 2] = v.z; nrmMat[4*o + 3] = it.matId;
            // (glTF has v = 0 at the top of the image: flip to the MaterialX / OpenGL convention, v = 0 at the bottom)
            if (UV) { uv[2*o] = UV.getX(i); uv[2*o + 1] = 1 - UV.getY(i); }
            if (T)
            {
                v.set(T.getX(i), T.getY(i), T.getZ(i)).transformDirection(m);
                tan[4*o] = v.x; tan[4*o + 1] = v.y; tan[4*o + 2] = v.z; tan[4*o + 3] = -T.getW(i) * (flip ? -1 : 1); // (negated by the v flip)
            }
        }
        const start = iOff;
        if (g.index)
        {
            const I = g.index.array;
            for (let k = 0; k < it.ni; k += 3)
            {
                // keep a consistent winding under mirroring transforms
                index[iOff++] = vOff + I[k];
                index[iOff++] = vOff + (flip ? I[k + 2] : I[k + 1]);
                index[iOff++] = vOff + (flip ? I[k + 1] : I[k + 2]);
            }
        }
        else
            for (let k = 0; k < it.ni; ++k) index[iOff++] = vOff + k;
        const r = ranges[it.matId];
        if (r) r[1] += iOff - start; else ranges[it.matId] = [start, iOff - start];
        vOff += it.n;
    }

    const attrs = {
        position: new BufferAttribute(pos, 3),
        normal:   new BufferAttribute(nrm, 3),
        uv:       new BufferAttribute(uv, 2),
        tangent:  new BufferAttribute(tan, 4),
        nrmMat:   new BufferAttribute(nrmMat, 4),
    };

    // bounds of each part, and its texel density: the world length that one UV unit spans, sqrt(world area / UV
    // area) over the triangles (used to show textures at the same size relative to the object on every model)
    const bounds = {}, uvDensity = {};
    for (const [matId, [start, count]] of Object.entries(ranges))
    {
        const b = new Box3();
        let areaW = 0, areaUV = 0;
        for (let k = start; k < start + count; k += 3)
        {
            const i0 = index[k], i1 = index[k + 1], i2 = index[k + 2];
            for (const i of [i0, i1, i2]) { v.set(pos[3*i], pos[3*i + 1], pos[3*i + 2]); b.expandByPoint(v); }
            if (!hasUV[matId]) continue;
            const ax = pos[3*i1] - pos[3*i0], ay = pos[3*i1 + 1] - pos[3*i0 + 1], az = pos[3*i1 + 2] - pos[3*i0 + 2];
            const bx = pos[3*i2] - pos[3*i0], by = pos[3*i2 + 1] - pos[3*i0 + 1], bz = pos[3*i2 + 2] - pos[3*i0 + 2];
            const cx = ay*bz - az*by, cy = az*bx - ax*bz, cz = ax*by - ay*bx;
            const aUV = 0.5*Math.abs((uv[2*i1] - uv[2*i0])*(uv[2*i2 + 1] - uv[2*i0 + 1]) - (uv[2*i2] - uv[2*i0])*(uv[2*i1 + 1] - uv[2*i0 + 1]));
            if (aUV > 0) { areaW += 0.5*Math.sqrt(cx*cx + cy*cy + cz*cz); areaUV += aUV; }
        }
        bounds[matId] = b;
        uvDensity[matId] = areaUV > 0 ? Math.sqrt(areaW/areaUV) : 0;
    }

    return { attrs, index, ranges, bounds, hasUV, uvDensity, hasTangents, numTriangles: nIdx/3 };
}

// A geometry for rasterizing one part (sharing the merged vertex attributes). baseNormal: the normals of the surface
// before a displacement (see displace.js), in whose frame the OpenPBR object is shaded; without one, its normals.
export function partGeometry(merged, matId)
{
    const r = merged.ranges[matId];
    const g = new BufferGeometry();
    g.setAttribute('position', merged.attrs.position);
    g.setAttribute('normal', merged.attrs.normal);
    g.setAttribute('baseNormal', merged.attrs.baseNormal || merged.attrs.normal);
    g.setAttribute('uv', merged.attrs.uv);
    g.setAttribute('tangent', merged.attrs.tangent);
    g.setIndex(new BufferAttribute(r ? merged.index.subarray(r[0], r[0] + r[1]) : new Uint32Array(0), 1));
    g.boundingBox = merged.bounds[matId] ? merged.bounds[matId].clone() : new Box3();
    g.computeBoundingSphere();
    return g;
}

// Build the BVH over the merged geometry (in a worker if possible), and the textures the pathtracer kernel needs.
// job (optional) is given cancel(), which stops the build (its worker is terminated) and rejects the promise with the
// error 'cancelled': a build that a newer geometry supersedes shouldn't take the CPU from the next one.
// fast: split the nodes at the centers of their bounds (CENTER) rather than by the surface area heuristic (SAH): for a
// displaced object of 4M triangles, 3 s rather than 13 s, and samples ~20% slower (measured on the shader ball; the
// means of the centroids, AVERAGE, gave samples 2.7 times slower). The SAH BVH is then built in the background (see
// App.upgradeBvh).
export async function buildPathtracerGeometry(merged, onProgress, job = null, fast = false)
{
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(merged.attrs.position.array.slice(), 3));
    geom.setIndex(new BufferAttribute(merged.index.slice(), 1));
    const options = { strategy: fast ? CENTER : SAH, maxLeafTris: 4, maxDepth: 38, onProgress };
    let bvh;
    try
    {
        const worker = new GenerateMeshBVHWorker();
        bvh = await new Promise((resolve, reject) =>
        {
            // (a terminated worker leaves generate()'s promise pending: this one is rejected instead)
            if (job) job.cancel = () => { worker.dispose(); reject(new Error('cancelled')); };
            worker.generate(geom, options).then(resolve, reject);
        });
        worker.dispose();
    }
    catch (e)
    {
        if (e.message === 'cancelled') throw e;
        console.warn('BVH worker failed, building on the main thread:', e);
        bvh = new MeshBVH(geom, { ...options, onProgress: null });
    }
    if (job) job.cancel = null;

    const bvhUniform = new MeshBVHUniformStruct();
    bvhUniform.updateFrom(bvh);
    const normalMat = new FloatVertexAttributeTexture();
    normalMat.updateFrom(merged.attrs.nrmMat);
    const uvTex = new FloatVertexAttributeTexture();
    uvTex.updateFrom(merged.attrs.uv);
    const tangentTex = new FloatVertexAttributeTexture();
    tangentTex.updateFrom(merged.attrs.tangent);
    // (a displaced object's undisplaced normals, the frame of its shading: see displace.js)
    let baseNormalTex = null;
    if (merged.attrs.baseNormal) { baseNormalTex = new FloatVertexAttributeTexture(); baseNormalTex.updateFrom(merged.attrs.baseNormal); }
    return {
        bvh, bvhUniform, normalMat, uvTex, tangentTex, baseNormalTex,
        dispose()
        {
            bvhUniform.dispose(); normalMat.dispose(); uvTex.dispose(); tangentTex.dispose(); baseNormalTex?.dispose();
        }
    };
}

// Refit the BVH of g (from buildPathtracerGeometry) to merged, a geometry with the same triangles and moved vertices
// (a displacement's new heights, see displace.js): the bounds of the BVH's nodes are recomputed bottom-up from the moved
// triangles (MeshBVH.refit), and the textures of the positions, normals and tangents updated (the UVs and the
// triangles are the same). Its splits stay those of the first build, which suit the moved triangles nearly as well:
// a displacement moves them by a little of the object's size. (The undisplaced normals are those of the same refined
// mesh.)
export function refitPathtracerGeometry(g, merged)
{
    const pos = g.bvh.geometry.attributes.position;
    pos.array.set(merged.attrs.position.array);
    pos.needsUpdate = true;
    g.bvh.refit();
    g.bvhUniform.updateFrom(g.bvh);
    g.normalMat.updateFrom(merged.attrs.nrmMat);
    g.tangentTex.updateFrom(merged.attrs.tangent);
}
