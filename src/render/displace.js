// Displacement: the relief of the geometry_normal binding (a height map, a normal map, or a procedural bump) made into
// geometry. The OpenPBR object's mesh is refined (to edges of about the texture's detail, within a triangle budget)
// and each vertex moved along its normal by the relief's height there, in a worker (displace_worker.js); the scene's
// merged geometry is then rebuilt with the displaced object (and the pathtracer's BVH with it). The relief then has
// real silhouettes, self-shadowing and parallax, where a bump only tilts the shading normal.
//
// The height is the one the bump's shading implies, so that the displaced surface has the slopes the bump showed:
// an image height map's black-to-white range is normalScale/16 of a repeat of the texture (BUMP_DEPTH), a procedural
// bump is strength/16 pattern units high, and a normal map is integrated into the height whose slopes it gives
// (displace_worker.js; without its wavelengths longer than the object, which it doesn't determine well), all times the
// binding's Height. (So the binding's Strength or Depth scales the displacement too.) The mean height is subtracted,
// so the surface keeps its place on average.
//
// Shading. The mesh resolves the relief down to its edge length (a few tenths of a millimeter on the shader ball, a
// millimeter or two on a large scan), and the texture has finer detail (pores, grain). So the binding still shades the
// displaced object, as the bump did, but in the frame of the undisplaced surface, whose normals and tangents the
// displaced mesh keeps (the attribute baseNormal, and its tangents), with its slopes times the Height: there it gives
// the normal of the whole displaced relief, its detail finer than the mesh included (as Arnold's "autobump" does),
// while the geometry has the part of the relief that the mesh resolves, with its silhouette, shadows and occlusion.
// (In the displaced surface's own frame, the slopes that the mesh resolves would be counted twice.) The coat lies on
// the displaced surface: its normal is the relief's, tilted by its own normal input if it has one (see
// openpbr_shading_normals in material.glsl).
//
// The detail is a triangle budget for the object, not a subdivision level: the mesh is refined to edges of one length
// (the budget's, for triangles of equal size, but no shorter than the texture's texels), so large triangles are split
// more than small ones, and the resolution of the relief and the cost are the same on every model (a level of
// subdivision multiplies every triangle by 4: on a scan of a million triangles one level is too many, on a low-poly
// model of a few thousand, three are too few).
//
// Speed. The worker is kept between displacements, with the results of its stages: the refined mesh (which depends on
// the base mesh, the edge length and the budget), the heights at its vertices (on the relief and its placement), and
// the images it was sent. A change of the Height alone then only moves the vertices (a fraction of a second for a
// million triangles), and the pathtracer's BVH is refitted to the moved triangles rather than rebuilt (see
// App.setSceneGeometry). A change of the placement keeps the refined mesh when its edge length is the budget's.
//
// Known limitation: textures and patterns projected in object space (triplanar, or a procedural pattern) are looked up
// at the displaced position, a little off from where the displacement read them.

import { Box3, BufferAttribute, Sphere, Vector3 } from 'three';
import { MAT_OPENPBR, MAT_PROPS } from './geometry.js';
import { BUMP_DEPTH, SEED_STEP, LATTICE_SHIFT, imagePixels } from './textures.js';

// The detail levels: the most triangles of the displaced object (extreme takes ~2 GB of memory while it's made)
export const DISPLACE_DETAIL = { low: 250e3, medium: 1e6, high: 2e6, ultra: 4e6, extreme: 8e6 };
export const DISPLACE_DEFAULTS = { on: false, height: 1, detail: 'medium' };

const pow2Below = x => { let p = 1; while (p*2 <= x) p *= 2; return p; };
const IMAGE_SIZE = 2048; // (a height map is read at up to this size)

// The pixels of an image at the given size (an ImageData)
async function pixelsAt(source, w, h)
{
    const c = new OffscreenCanvas(w, h);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const bmp = source instanceof ImageData ? await createImageBitmap(source) : source;
    ctx.drawImage(bmp, 0, 0, w, h);
    if (bmp !== source) bmp.close();
    return ctx.getImageData(0, 0, w, h);
}

// The OpenPBR object's part of the merged geometry: its vertices are the last ones (mergeParts puts the props first),
// v0 the first, its triangles (relative to v0) and their area. Cached on the geometry.
function objectRange(merged)
{
    if (merged._object) return merged._object;
    const [start, count] = merged.ranges[MAT_OPENPBR];
    const I = merged.index.subarray(start, start + count);
    let v0 = Infinity, v1 = -1;
    for (let i = 0; i < I.length; ++i) { const v = I[i]; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    const index = new Uint32Array(I.length);
    for (let i = 0; i < I.length; ++i) index[i] = I[i] - v0;
    let area = 0;
    const P = merged.attrs.position.array;
    for (let t = 0; t < I.length; t += 3)
    {
        const a = 3*I[t], b = 3*I[t + 1], c = 3*I[t + 2];
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
        const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        area += 0.5*Math.hypot(uy*vz - uz*vy, uz*vx - ux*vz, ux*vy - uy*vx);
    }
    return (merged._object = { v0, n: v1 + 1 - v0, index, area, triangles: I.length/3 });
}

// The object's mesh, for the worker (copies of its attributes)
function objectPart(merged)
{
    const r = objectRange(merged), A = merged.attrs, v0 = r.v0, n = r.n;
    return {
        id: merged.id, pos: A.position.array.slice(3*v0, 3*(v0 + n)), nrm: A.normal.array.slice(3*v0, 3*(v0 + n)),
        uv: A.uv.array.slice(2*v0, 2*(v0 + n)), tan: A.tangent.array.slice(4*v0, 4*(v0 + n)), index: r.index.slice(),
    };
}

// The edge length that a detail level's budget gives the object's triangles (if they were all equilateral), for the UI
export function detailEdgeLength(merged, detail)
{
    if (!merged || !merged.ranges[MAT_OPENPBR]) return 0;
    const maxT = DISPLACE_DETAIL[detail] ?? DISPLACE_DETAIL.medium;
    return Math.sqrt(4*objectRange(merged).area/(Math.sqrt(3)*maxT));
}

// What the displacement of the current material needs, or null: { key, binding, texture, D, frame, size, hasUV, job }.
// app: the App (its material, textures, texture frame and base geometry). job.refineKey names the refined mesh it
// needs (a change that keeps it is fast: see the header).
export function displacementSpec(app)
{
    const M = app.state.material, base = app.baseMerged;
    if (!base || !base.ranges[MAT_OPENPBR]) return null;
    const b = M.bindings.find(x => x.param === 'geometry_normal' && x.displace?.on && x.enabled !== false);
    if (!b) return null;
    const t = b.procedural ? null : app.textures.textures.get(b.texture);
    if (!b.procedural && !t) return null;
    const D = { ...DISPLACE_DEFAULTS, ...b.displace };
    const frame = app.textureFrame(), size = M.textureSize ?? 1, hasUV = app.hasUV();
    const job = displacementJob(base, b, t, D, frame, size, hasUV);
    const key = JSON.stringify([job.refineKey, job.sourceKey, job.unit]);
    return { key, binding: b, texture: t, D, frame, size, hasUV, job };
}

// The worker's job for binding b: the relief's source (without its pixels), the target edge length and budget, and the
// height scale (unit), with the keys of the refined mesh and of the heights
function displacementJob(base, b, t, D, frame, size, hasUV)
{
    const R = reliefFrame(base, b, frame, size, hasUV), obj = objectRange(base);
    let source, texel;
    if (R.kind === 'pattern')
    {
        source = { kind: 'pattern', pattern: b.procedural, objectSpace: R.objectSpace, xform: R.xform, shift: LATTICE_SHIFT,
                   z: (Math.round(b.procedural.seed) || 0)*SEED_STEP + LATTICE_SHIFT };
        texel = R.perUnit/256;
    }
    else if (R.kind === 'image')
    {
        const k = Math.min(1, IMAGE_SIZE/Math.max(t.width, t.height));
        source = { kind: 'image', key: `${t.id}:height`, xform: R.xform, triplanar: R.triplanar, sharpness: Math.max(b.triplanarSharpness ?? 4, 1) };
        texel = R.repeat/Math.max(1, Math.round(t.width*k));
    }
    else
    {
        // a normal map: its height field, integrated in the worker (its spectrum once per image and orientation), with
        // the wavelengths longer than the object faded out (see heightOfSpectrum)
        const w = pow2Below(Math.min(1024, t.width)), h = pow2Below(Math.min(1024, t.height));
        const radius = base.bounds[MAT_OPENPBR].getBoundingSphere(new Sphere()).radius;
        source = { kind: 'normal', key: `${t.id}:normal:${!!b.flipY}`, width: w, height: h, flipY: !!b.flipY, xform: R.xform,
                   triplanar: R.triplanar, sharpness: Math.max(b.triplanarSharpness ?? 4, 1), f0: Math.max(2, R.repeat/radius) };
        texel = R.repeat/w;
    }
    // the target edge length: the budget's (for triangles of equal size), but no finer than the texture's detail
    const maxTriangles = DISPLACE_DETAIL[D.detail] ?? DISPLACE_DETAIL.medium;
    const edgeLength = Math.max(Math.sqrt(4*obj.area/(Math.sqrt(3)*maxTriangles)), 0.7*texel);
    // (texel: the world length of a texel, for prefiltering the relief at the mesh's resolution; uvSpan: of a UV unit)
    source = { ...source, texel, uvSpan: R.uvSpan };
    return { R, source, texture: t, edgeLength, maxTriangles, unit: R.unit*D.height,
             refineKey: JSON.stringify([base.id, +edgeLength.toPrecision(7), maxTriangles]), sourceKey: JSON.stringify(source) };
}

// Where the relief of binding b is, and how high: its kind ('pattern', 'image': a height map, or 'normal': a normal
// map), the transform of its coordinates (as the shader's), and unit: the height in object units of a unit of the
// height value (the pattern's value, the height map's, or the normal map's integral, in repeats), before the Height
// setting, as the bump's shading implies (see the header). frame, size, hasUV: App.textureFrame(), the material's
// texture size, App.hasUV().
export function reliefFrame(base, b, frame, size, hasUV)
{
    const uvSpan = base.uvDensity[MAT_OPENPBR] || 1;
    const s = b.scale || [1, 1], o = b.offset || [0, 0];
    if (b.procedural)
    {
        // as the shader's procedural binding (see openpbr_procedural_binding): the pattern's coordinates, and its
        // height (strength/16 pattern units at value 1; negative for an inverted bump)
        const objectSpace = b.space !== 'uv' || !hasUV;
        const f = (objectSpace ? frame.triplanar : frame.uv)/size;
        const xform = { sx: s[0]*f, sy: s[1]*f, rot: objectSpace ? 0 : (b.rotation || 0)*Math.PI/180, ox: o[0], oy: o[1] };
        // (the object length of a unit of the pattern's coordinates)
        const perUnit = objectSpace ? 1/Math.abs(xform.sx) : uvSpan/Math.sqrt(Math.abs(xform.sx*xform.sy));
        return { kind: 'pattern', objectSpace, xform, perUnit, uvSpan, unit: (b.normalScale ?? 1)*(b.invert ? -1 : 1)/16*perUnit };
    }
    const triplanar = !!b.triplanar || !hasUV;
    const f = (triplanar ? frame.triplanar : frame.uv)/size;
    const xform = { sx: s[0]*f, sy: s[1]*f, rot: (b.rotation || 0)*Math.PI/180, ox: o[0], oy: o[1] };
    // (the object length of one repeat of the texture)
    const repeat = (triplanar ? 1 : uvSpan)/Math.sqrt(Math.abs(xform.sx*xform.sy));
    return { kind: b.bump ? 'image' : 'normal', triplanar, xform, repeat, uvSpan,
             unit: (b.normalScale ?? 1)*(b.bump ? BUMP_DEPTH : 1)*repeat };
}

// For the MaterialX export (see exportMaterialX): the current material's displacement as a <displacement> gives it, the
// height value (the image's, or the pattern's after its inversion) less mid, times scale (in object units). Or null if
// there's none, or { param, unsupported: true } for a normal map's (whose integral isn't a MaterialX graph).
export function displacementExport(app)
{
    const spec = displacementSpec(app);
    if (!spec) return null;
    const b = spec.binding, R = reliefFrame(app.baseMerged, b, spec.frame, spec.size, spec.hasUV);
    if (R.kind === 'normal') return { param: b.param, unsupported: true };
    // (the mean height that the viewer subtracts, if the object is displaced as specified; else the middle of the range)
    const st = app.dispKey === spec.key && app.merged !== app.baseMerged ? app.merged.displaced : null;
    const mid = st ? st.mean : 0.5;
    return { param: b.param, scale: Math.abs(R.unit)*spec.D.height, mid: R.kind === 'pattern' && b.invert ? 1 - mid : mid };
}

// For the MaterialX import: the Height setting of binding b (a height map or a pattern) for a displacement of scale
// object units per unit of its height value
export function displacementHeight(app, b, scale, size = 1)
{
    const R = reliefFrame(app.baseMerged, b, app.textureFrame(), size, app.hasUV());
    return Math.abs(R.unit) > 0 ? scale/Math.abs(R.unit) : 1;
}

// ---- the worker: one, kept between displacements with its caches (see the header); jobs run one after the other
let worker = null, workerState = null, queue = Promise.resolve();

function getWorker()
{
    if (!worker)
    {
        worker = new Worker(new URL('./displace_worker.js', import.meta.url), { type: 'module' });
        workerState = { baseId: null, sources: new Set() };
    }
    return worker;
}
function dropWorker() { if (worker) worker.terminate(); worker = null; workerState = null; }

// Run the displacement of spec (from displacementSpec) on the base geometry: { promise (of the new merged geometry),
// cancel() }. onProgress(f, stage), f in [0, 1]. A job waits for the one before it; a cancelled job is skipped if it
// hasn't started, and its result dropped if it has (the worker's caches keep what it computed).
export function runDisplacement(base, spec, onProgress)
{
    let cancelled = false;
    const run = async () =>
    {
        if (cancelled) throw new Error('cancelled');
        const job = spec.job, src = job.source, w = getWorker(), S = workerState;
        const msg = { job: { edgeLength: job.edgeLength, maxTriangles: job.maxTriangles, unit: job.unit, source: src,
                             refineKey: job.refineKey, sourceKey: job.sourceKey } };
        const transfer = [];
        if (S.baseId !== base.id)
        {
            msg.base = objectPart(base);
            transfer.push(msg.base.pos.buffer, msg.base.nrm.buffer, msg.base.uv.buffer, msg.base.tan.buffer, msg.base.index.buffer);
        }
        if (src.kind === 'image' && !S.sources.has(src.key))
        {
            const img = await imagePixels(job.texture.source, IMAGE_SIZE);
            msg.image = { key: src.key, width: img.width, height: img.height, rgba: img.data, srgb: !!job.texture.forceSrgb };
            transfer.push(img.data.buffer);
        }
        else if (src.kind === 'normal' && !S.sources.has(src.key))
        {
            const img = await pixelsAt(job.texture.source, src.width, src.height), rgba = img.data;
            if (job.texture.forceSrgb) // (a float image is stored sRGB-encoded: back to the linear values of the normal)
                for (let i = 0; i < rgba.length; i += 4)
                    for (let k = 0; k < 3; ++k) { const c = rgba[i + k]/255; rgba[i + k] = Math.round(255*(c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4))); }
            msg.normalMap = { key: src.key, width: src.width, height: src.height, rgba, flipY: src.flipY };
            transfer.push(rgba.buffer);
        }
        if (cancelled) throw new Error('cancelled');
        const result = await new Promise((resolve, reject) =>
        {
            w.onmessage = e =>
            {
                if (e.data.progress != null) { if (!cancelled && onProgress) onProgress(e.data.progress, e.data.stage); return; }
                if (e.data.error) { dropWorker(); reject(new Error(e.data.error)); }
                else resolve(e.data.result);
            };
            w.onerror = e => { dropWorker(); reject(new Error(e.message || 'the displacement worker failed')); };
            w.postMessage(msg, transfer);
        });
        if (worker === w)
        {
            S.baseId = base.id;
            if (msg.image) S.sources.add(msg.image.key);
            if (msg.normalMap) S.sources.add(msg.normalMap.key);
        }
        if (cancelled) throw new Error('cancelled');
        return withObject(base, objectRange(base), result);
    };
    const promise = queue.then(run);
    queue = promise.catch(() => {});
    return { promise, cancel() { cancelled = true; } };
}

// The merged geometry with the object's part replaced by the displaced mesh r (the props' part as it was), and the
// normals of the undisplaced surface (baseNormal: the shading's frame, see the header). topo names its triangles (the
// base geometry and the refined mesh): geometries with the same topo differ only in their vertices' positions and
// normals (a refit of the BVH, see App.setSceneGeometry).
function withObject(base, part, r)
{
    const A = base.attrs, v0 = part.v0, n = r.pos.length/3;
    const propsRange = base.ranges[MAT_PROPS];
    const nPropsIdx = propsRange ? propsRange[1] : 0;
    const cat = (a, b, k) => { const c = new Float32Array((v0 + n)*k); c.set(a.subarray(0, v0*k)); c.set(b, v0*k); return c; };
    const pos = cat(A.position.array, r.pos, 3), nrm = cat(A.normal.array, r.nrm, 3), bnrm = cat(A.normal.array, r.bnrm, 3);
    const uv = cat(A.uv.array, r.uv, 2), tan = cat(A.tangent.array, r.tan, 4);
    const nrmMat = new Float32Array((v0 + n)*4);
    nrmMat.set(A.nrmMat.array.subarray(0, v0*4));
    for (let i = 0; i < n; ++i)
    {
        const o = 4*(v0 + i);
        nrmMat[o] = r.nrm[3*i]; nrmMat[o + 1] = r.nrm[3*i + 1]; nrmMat[o + 2] = r.nrm[3*i + 2]; nrmMat[o + 3] = MAT_OPENPBR;
    }
    const index = new Uint32Array(nPropsIdx + r.index.length);
    if (propsRange) index.set(base.index.subarray(propsRange[0], propsRange[0] + nPropsIdx));
    for (let i = 0; i < r.index.length; ++i) index[nPropsIdx + i] = r.index[i] + v0;
    const ranges = { [MAT_OPENPBR]: [nPropsIdx, r.index.length] };
    if (propsRange) ranges[MAT_PROPS] = [0, nPropsIdx];
    const b = new Box3(), v = new Vector3();
    for (let i = 0; i < n; ++i) b.expandByPoint(v.set(r.pos[3*i], r.pos[3*i + 1], r.pos[3*i + 2]));
    const bounds = { ...base.bounds, [MAT_OPENPBR]: b };
    return {
        attrs: {
            position: new BufferAttribute(pos, 3), normal: new BufferAttribute(nrm, 3), uv: new BufferAttribute(uv, 2),
            tangent: new BufferAttribute(tan, 4), nrmMat: new BufferAttribute(nrmMat, 4), baseNormal: new BufferAttribute(bnrm, 3),
        },
        index, ranges, bounds, hasUV: base.hasUV, uvDensity: base.uvDensity, hasTangents: base.hasTangents,
        numTriangles: index.length/3, id: base.id, displaced: r.stats, topo: `${base.id}|${r.topo}`,
    };
}
