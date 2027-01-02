// Rasterizer: the OpenPBR object shaded with the shared closure (the sun's disk with a soft shadow map, split-sum
// prefiltered environment lighting per lobe, the light box from linearly transformed cosines), Lambertian props and
// ground, and the environment background, rendered into an HDR multisampled target. For transmissive materials, the
// rest of the scene is first rendered into a mipmapped texture, which the object samples along its refracted rays
// (screen-space refraction), and for a medium inside, the object's thickness along each view ray. It also renders the
// guide of the pathtracer's previews (renderGuide).

import {
    Scene, Mesh, ShaderMaterial, DirectionalLight, SpotLight, Object3D, BufferGeometry, BufferAttribute,
    WebGLRenderTarget, HalfFloatType, FloatType, RGBAFormat, UniformsLib, UniformsUtils, DoubleSide, OrthographicCamera,
    Vector3, Vector4, Box3, Sphere, Matrix4, MeshBasicMaterial, LinearFilter, LinearMipmapLinearFilter, NearestFilter,
    RedFormat, CustomBlending, AddEquation, OneFactor, Color
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { shaders } from './shaders.js';
import { MAT_PROPS, MAT_OPENPBR, partGeometry } from './geometry.js';

const SUN_SIDES = 16; // (as in area_light.glsl)

// The ground plane: a polar grid about the object, its rings at radii in geometric progression out to 200 m (past the
// far plane, so its edge never shows): its triangles are a tenth to a sixth of their distance from the object, which
// the camera looks at. One quad of 200 m, two triangles, had its depth interpolated so coarsely near the camera that
// the props' base disk, 0.08 mm under the ground (as in the pathtracer, where it doesn't show), won the depth test in
// patches that came and went as the view moved: the shader ball's plinth flashed, its whole disk 2.4x as bright as the
// ground there, in the raster view and in the previews' raster guide (in 17 frames of a 60-frame orbit).
function groundGeometry(r0 = 0.5, r1 = 2e4, rings = 72, sectors = 64)
{
    const n = 1 + rings*sectors, pos = new Float32Array(3*n), nrm = new Float32Array(3*n), idx = [];
    for (let i = 0; i < n; ++i) nrm[3*i + 1] = 1;
    for (let i = 0; i < rings; ++i)
    {
        const r = r0*Math.pow(r1/r0, i/(rings - 1));
        for (let j = 0; j < sectors; ++j)
        {
            const a = 2*Math.PI*j/sectors, k = 3*(1 + i*sectors + j);
            pos[k] = r*Math.cos(a); pos[k + 2] = -r*Math.sin(a);
        }
    }
    // (counterclockwise seen from above: the front faces face up)
    for (let j = 0; j < sectors; ++j) idx.push(0, 1 + j, 1 + (j + 1) % sectors);
    for (let i = 0; i + 1 < rings; ++i)
        for (let j = 0; j < sectors; ++j)
        {
            const a = 1 + i*sectors + j, b = 1 + i*sectors + (j + 1) % sectors;
            idx.push(a, a + sectors, b, b, a + sectors, b + sectors);
        }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nrm, 3));
    g.setIndex(idx);
    return g;
}

export class Rasterizer
{
    constructor(renderer, shared)
    {
        this.renderer = renderer;
        this.shared = shared;
        this.scene = new Scene();
        this.scene.matrixWorldAutoUpdate = true;

        // (the LTC tables of the light box, see area_light.glsl; its shadow camera: near, far, width/(2 tan(fov/2)))
        RectAreaLightUniformsLib.init();
        this.areaShadow = { value: new Vector4(1, 100, 1, 0) };
        // (the sun's shadow camera: its depth range and width, and tan of the sun's angular radius: see sun_shadow;
        // the corners of the polygon of its disk, see area_light.glsl)
        this.sunShadow = { value: new Vector3(1, 1, 0) };
        this.sunCorners = { value: Array.from({ length: SUN_SIDES }, () => new Vector3()) };
        this.guideFlag = { value: false }; // (u_guide: rendering the guide, see renderGuide)
        const surfaceUniforms = extra => ({ ...UniformsUtils.clone(UniformsLib.lights), ...shared,
            u_pmrem: { value: null }, u_ltc1: { value: UniformsLib.LTC_HALF_1 }, u_areaShadow: this.areaShadow,
            u_sunShadow: this.sunShadow, u_sunCorners: this.sunCorners, u_guide: this.guideFlag, ...extra });

        this.openpbrMaterial = new ShaderMaterial({
            vertexShader: shaders.rasterOpenPBR.vertex,
            fragmentShader: shaders.rasterOpenPBR.fragment,
            uniforms: surfaceUniforms({ u_sssBlur: { value: 1.0 }, u_transmissionThickness: { value: 1.0 },
                                        u_opaqueTex: { value: null }, u_hasOpaque: { value: false }, u_viewProj: { value: new Matrix4() },
                                        u_thicknessTex: { value: null }, u_hasThickness: { value: false } }),
            lights: true, side: DoubleSide, transparent: true,
            defines: { HAS_UV: '', HAS_BASE_NORMAL: '' }, // (its geometry always has baseNormal: see partGeometry)
        });
        this.neutralMaterial = new ShaderMaterial({
            vertexShader: shaders.rasterNeutral.vertex,
            fragmentShader: shaders.rasterNeutral.fragment,
            uniforms: surfaceUniforms({ u_isGround: { value: false } }),
            lights: true, side: DoubleSide,
        });
        this.groundMaterial = new ShaderMaterial({
            vertexShader: shaders.rasterNeutral.vertex,
            fragmentShader: shaders.rasterNeutral.fragment,
            uniforms: surfaceUniforms({ u_isGround: { value: true } }),
            lights: true, side: DoubleSide,
            // (drawn over what lies in it, a model's flat bottom, as in the pathtracer, whose ground wins ties)
            polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
        });
        this.surfaceMaterials = [this.openpbrMaterial, this.neutralMaterial, this.groundMaterial];

        this.backgroundMaterial = new ShaderMaterial({
            vertexShader: shaders.background.vertex,
            fragmentShader: shaders.background.fragment,
            uniforms: { ...shared, u_cameraWorldMatrix: { value: null }, u_invProjectionMatrix: { value: null } },
            depthTest: false, depthWrite: false,
        });
        this.backgroundQuad = new FullScreenQuad(this.backgroundMaterial);

        // The sun: the surfaces' shaders light them with it (u_sun*); this light only renders its shadow map. It stays in
        // the scene while the sun is off, as the light box's spot light below does: the programs' defines count the
        // lights and their shadows, so hiding it made three.js compile the surfaces' programs again at their next draw,
        // synchronously (a 6 s freeze, at startup too: the sun is off by default). Off, its shadow map isn't updated,
        // and sun_shadow doesn't sample it.
        this.sun = new DirectionalLight(0xffffff, 1);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(4096, 4096);
        this.sun.shadow.bias = -0.0002;
        this.sun.shadow.radius = 2;
        this.sunTarget = new Object3D();
        this.sun.target = this.sunTarget;
        this.scene.add(this.sun, this.sunTarget);

        // The light box: the surfaces' shaders light them with it (area_light.glsl); this spot light only renders its
        // shadow map, from the light's center. (It stays in the scene, so that the programs, whose defines count the
        // lights, don't change: its shadow map is only updated while the light box is on.)
        this.areaSpot = new SpotLight(0xffffff, 0);
        this.areaSpot.castShadow = true;
        this.areaSpot.shadow.mapSize.set(2048, 2048);
        this.areaSpot.shadow.bias = -0.0005;
        this.areaTarget = new Object3D();
        this.areaSpot.target = this.areaTarget;
        this.scene.add(this.areaSpot, this.areaTarget);
        // and the light box as the camera sees it: its emitting front side only (as in the pathtracer); its corners
        // are set in updateLights
        const quad = new BufferGeometry();
        quad.setAttribute('position', new BufferAttribute(new Float32Array(12), 3));
        quad.setIndex([0, 1, 2, 0, 2, 3]);
        this.areaMesh = new Mesh(quad, new ShaderMaterial({
            uniforms: { u_areaRadiance: shared.u_areaRadiance },
            vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: 'uniform vec3 u_areaRadiance; void main() { gl_FragColor = vec4(u_areaRadiance, 1.0); }',
        }));
        this.areaMesh.frustumCulled = false;
        this.scene.add(this.areaMesh);

        // (the pathtracer's ground plane is infinite: this one reaches past the camera's far plane, so neither shows
        // its edge, as a 2 m one did behind the larger models; see groundGeometry)
        this.ground = new Mesh(groundGeometry(), this.groundMaterial);
        this.ground.receiveShadow = true;
        this.scene.add(this.ground);

        this.openpbrMesh = null;
        this.propsMesh = null;
        this.focus = new Sphere(new Vector3(), 5);

        this.target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, format: RGBAFormat, samples: 4 });
        // the scene without the OpenPBR object (for transmission), and the material that hides the object from it
        // while it still casts its shadow
        this.opaqueTarget = new WebGLRenderTarget(1, 1, { type: HalfFloatType, format: RGBAFormat, generateMipmaps: true,
                                                          minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
        this.hiddenMaterial = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });
        // the object's thickness along each pixel's view ray (for the medium of a transmissive material): the distances
        // to its back faces less those to its front faces, summed by additive blending, so that the air of a cavity or
        // of a bubble inside it doesn't count (the meshes are closed, their faces wound towards the air, as the
        // pathtracer's medium tracking expects). The distances are taken relative to that of the object's center, for
        // the precision of half floats. (A prop inside the object, as the shader ball's plates, is taken as behind it,
        // seen through the whole thickness: ended at the prop, the medium showed it in the object's opaque shadow,
        // a dark patch, where the pathtracer lights it through the medium.)
        this.thicknessTarget = new WebGLRenderTarget(1, 1, { type: HalfFloatType, format: RedFormat, minFilter: NearestFilter,
                                                             magFilter: NearestFilter, depthBuffer: false });
        this.thicknessRef = { value: 0 };
        this.thicknessMaterial = new ShaderMaterial({
            uniforms: { u_ref: this.thicknessRef },
            vertexShader: 'varying vec3 vPos;\n' +
                'void main() { vec4 p = modelMatrix*vec4(position, 1.0); vPos = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
            fragmentShader: 'uniform float u_ref; varying vec3 vPos;\n' +
                'void main() { float d = distance(vPos, cameraPosition) - u_ref; gl_FragColor = vec4(gl_FrontFacing ? -d : d, 0.0, 0.0, 1.0); }',
            side: DoubleSide, depthTest: false, depthWrite: false,
            blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor,
        });
        this.thicknessScene = new Scene();
        this.thicknessMesh = null;
        this.clearColor = new Color();
        // the guide of the pathtracer's previews: at the pixel centers (not multisampled), in full floats (a narrow
        // highlight can exceed the range of half floats)
        this.guideTarget = new WebGLRenderTarget(1, 1, { type: FloatType, format: RGBAFormat, minFilter: NearestFilter,
                                                         magFilter: NearestFilter });
        this.pmrem = null;
    }

    get texture() { return this.target.texture; }

    setSize(w, h) { this.target.setSize(w, h); this.opaqueTarget.setSize(w, h); this.thicknessTarget.setSize(w, h); }

    setGeometry(merged)
    {
        for (const m of [this.openpbrMesh, this.propsMesh])
            if (m) { this.scene.remove(m); m.geometry.dispose(); }
        this.openpbrMesh = new Mesh(partGeometry(merged, MAT_OPENPBR), this.openpbrMaterial);
        this.openpbrMesh.castShadow = true;
        this.openpbrMesh.receiveShadow = true;
        this.propsMesh = new Mesh(partGeometry(merged, MAT_PROPS), this.neutralMaterial);
        this.propsMesh.receiveShadow = true;
        this.scene.add(this.openpbrMesh, this.propsMesh);
        if (this.thicknessMesh) this.thicknessScene.remove(this.thicknessMesh);
        this.thicknessMesh = new Mesh(this.openpbrMesh.geometry, this.thicknessMaterial);
        this.thicknessScene.add(this.thicknessMesh);

        const hasTangent = merged.hasTangents;
        if (hasTangent) this.openpbrMaterial.defines.HAS_TANGENT = '';
        else delete this.openpbrMaterial.defines.HAS_TANGENT;
        this.openpbrMaterial.needsUpdate = true;

        const b = merged.bounds[MAT_OPENPBR] || new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1));
        b.getBoundingSphere(this.focus);
    }

    setPMREM(pmremTarget)
    {
        this.pmrem = pmremTarget;
        for (const m of this.surfaceMaterials)
        {
            const hadEnv = !!m.envMap;
            m.envMap = pmremTarget ? pmremTarget.texture : null; // (makes three.js define the CubeUV parameters)
            m.uniforms.u_pmrem.value = m.envMap;
            if (hadEnv !== !!m.envMap || (pmremTarget && m.envMap.image.height !== this._pmremHeight)) m.needsUpdate = true;
        }
        this._pmremHeight = pmremTarget ? pmremTarget.texture.image.height : 0;
    }

    async compile(camera)
    {
        const t0 = performance.now();
        await this.renderer.compileAsync(this.scene, camera);
        const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
        await this.renderer.compileAsync(this.backgroundQuad._mesh, cam);
        return performance.now() - t0;
    }

    updateLights(lighting)
    {
        const U = this.shared;
        const r = this.focus.radius*1.25;
        const c = this.focus.center;
        const d = U.u_sunDir.value;
        this.sunTarget.position.copy(c);
        this.sun.position.copy(c).addScaledVector(d, 4*r);
        const cam = this.sun.shadow.camera;
        cam.left = -r; cam.right = r; cam.bottom = -r; cam.top = r;
        cam.near = 0.5*r; cam.far = 8*r;
        cam.updateProjectionMatrix();
        this.sunShadow.value.set(cam.far - cam.near, cam.right - cam.left, Math.tan(Math.acos(Math.min(U.u_sunCosMax.value, 1))));
        // the sun's disk as the regular polygon of the same solid angle: corners at the circumradius
        // sqrt(2 pi/(n sin(2 pi/n))) of a unit disk, counterclockwise as seen from the lit side (a x b = -d)
        const tanS = this.sunShadow.value.z*Math.sqrt(2*Math.PI/(SUN_SIDES*Math.sin(2*Math.PI/SUN_SIDES)));
        const a = new Vector3().crossVectors(d, Math.abs(d.x) < 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0)).normalize();
        const b = new Vector3().crossVectors(a, d);
        this.sunCorners.value.forEach((c, i) =>
        {
            const phi = 2*Math.PI*i/SUN_SIDES;
            c.copy(d).addScaledVector(a, tanS*Math.cos(phi)).addScaledVector(b, tanS*Math.sin(phi));
        });
        this.sun.shadow.normalBias = 0.002*r;
        this.sun.shadow.autoUpdate = U.u_sunIrradiance.value.lengthSq() > 0; // (off, it stays in the scene: see above)
        this.ground.visible = !!lighting.groundEnabled;
        this.ground.position.set(this.focus.center.x, U.u_groundHeight.value, this.focus.center.z);

        // the light box: its shadow camera, at its center, looking at the object, covering it and its surroundings
        const on = U.u_areaEnabled.value;
        const spot = this.areaSpot;
        spot.shadow.autoUpdate = on;
        this.areaMesh.visible = on && U.u_areaVisible.value;
        if (on)
        {
            const C = U.u_areaCenter.value, A = U.u_areaU.value, B = U.u_areaV.value;
            spot.position.copy(C);
            this.areaTarget.position.copy(c);
            const d = Math.max(C.distanceTo(c), 1e-6);
            spot.angle = Math.min(Math.atan(2.5*r/d), 1.4);
            const cam = spot.shadow.camera;
            cam.near = Math.max(d - 2*r, 0.05*d);
            cam.far = d + 20*r;
            // (three.js recomputes the projection only when the cone's angle differs from the camera's field of view
            // or the light's distance from its far plane: the angle is the same in every scene, the light box being
            // placed in radii of the object, and the far plane is set here, so new planes need this)
            cam.updateProjectionMatrix();
            spot.distance = cam.far;
            spot.shadow.needsUpdate = true;
            this.areaShadow.value.set(cam.near, cam.far, (A.length() + B.length())/(2*Math.tan(spot.angle)), 0);
            const pos = this.areaMesh.geometry.attributes.position;
            const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; // (counterclockwise from the front)
            corners.forEach(([a, b], i) => pos.setXYZ(i, C.x + a*A.x + b*B.x, C.y + a*A.y + b*B.y, C.z + a*A.z + b*B.z));
            pos.needsUpdate = true;
        }
    }

    prepare(camera, settings, lighting)
    {
        this.updateLights(lighting);
        this.openpbrMaterial.uniforms.u_sssBlur.value = settings.sssBlur ?? 1.0;
        this.openpbrMaterial.uniforms.u_transmissionThickness.value = (settings.rasterThickness ?? 0.1) * this.focus.radius;
        camera.updateMatrixWorld();
        this.backgroundMaterial.uniforms.u_cameraWorldMatrix.value = camera.matrixWorld;
        this.backgroundMaterial.uniforms.u_invProjectionMatrix.value = camera.projectionMatrixInverse;
    }

    // The guide of the pathtracer's previews (see Denoiser.preview), at the given size: the light that the visible
    // surfaces reflect (u_guide), at the pixel centers, where the paths and the AOVs are traced, with the textures
    // sampled as there; no background and no light box (the previews take what the camera sees directly from the
    // AOVs). Returns its texture.
    renderGuide(camera, settings, lighting, w, h)
    {
        if (this.guideTarget.width !== w || this.guideTarget.height !== h) this.guideTarget.setSize(w, h);
        this.prepare(camera, settings, lighting);
        const r = this.renderer, U = this.openpbrMaterial.uniforms;
        const prev = r.getRenderTarget(), prevAuto = r.autoClear, boxVisible = this.areaMesh.visible;
        r.autoClear = false;
        U.u_hasOpaque.value = false;
        this.guideFlag.value = true;
        this.areaMesh.visible = false;
        r.setRenderTarget(this.guideTarget);
        r.clear(true, true, false);
        r.render(this.scene, camera);
        this.guideFlag.value = false;
        this.areaMesh.visible = boxVisible;
        r.setRenderTarget(prev);
        r.autoClear = prevAuto;
        return this.guideTarget.texture;
    }

    // options.transmission: whether the material transmits light (which needs the scene behind the object);
    // options.medium: whether there's a medium inside it (which needs its thickness)
    render(camera, settings, lighting, options = {})
    {
        this.prepare(camera, settings, lighting);

        const r = this.renderer;
        const prev = r.getRenderTarget();
        const prevAuto = r.autoClear, prevShadowAuto = r.shadowMap.autoUpdate;
        r.autoClear = false;
        const U = this.openpbrMaterial.uniforms;
        U.u_hasOpaque.value = !!options.transmission && !!this.openpbrMesh;
        if (U.u_hasOpaque.value)
        {
            U.u_viewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
            this.openpbrMesh.material = this.hiddenMaterial;
            r.setRenderTarget(this.opaqueTarget);
            r.clear(true, true, false);
            this.backgroundQuad.render(r);
            r.render(this.scene, camera); // (also renders the shadow map, which the main pass reuses)
            this.openpbrMesh.material = this.openpbrMaterial;
            U.u_opaqueTex.value = this.opaqueTarget.texture;
            r.shadowMap.autoUpdate = false;
        }
        U.u_hasThickness.value = U.u_hasOpaque.value && !!options.medium;
        if (U.u_hasThickness.value)
        {
            this.thicknessRef.value = new Vector3().setFromMatrixPosition(camera.matrixWorld).distanceTo(this.focus.center);
            r.setRenderTarget(this.thicknessTarget);
            r.getClearColor(this.clearColor);
            const alpha = r.getClearAlpha();
            r.setClearColor(0x000000, 0);
            r.clear(true, false, false);
            r.render(this.thicknessScene, camera);
            r.setClearColor(this.clearColor, alpha);
            U.u_thicknessTex.value = this.thicknessTarget.texture;
        }
        r.setRenderTarget(this.target);
        r.clear(true, true, false);
        this.backgroundQuad.render(r);
        r.render(this.scene, camera);
        r.setRenderTarget(prev);
        r.autoClear = prevAuto;
        r.shadowMap.autoUpdate = prevShadowAuto;
    }
}
