// Uniforms shared by the pathtracer and rasterizer programs (the same uniform objects are referenced by both
// materials, so a parameter change updates both renderers at once).

import { Vector3, Color } from 'three';
import { NUM_MAT_PARAMS, MAX_TEX_BINDINGS, packParams } from '../openpbr/schema.js';

export function createSharedUniforms()
{
    return {
        // material
        u_mat:            { value: new Float32Array(4*NUM_MAT_PARAMS) },
        u_thin_walled:    { value: false },
        u_displaced:      { value: false }, // (the object is displaced: see openpbr_shading_normals)
        u_texBind:        { value: new Int32Array(4*MAX_TEX_BINDINGS) },
        u_texXform:       { value: new Float32Array(4*MAX_TEX_BINDINGS) },
        u_texXform2:      { value: new Float32Array(4*MAX_TEX_BINDINGS) },
        u_texCC:          { value: new Float32Array(4*MAX_TEX_BINDINGS) },
        u_texCC2:         { value: new Float32Array(4*MAX_TEX_BINDINGS) },
        u_numTexBindings: { value: 0 },
        u_texArray:       { value: null },
        u_lut:            { value: null },
        u_lengthScale:    { value: 1.0 },
        u_emissionScale:  { value: 1.0/1000.0 },

        // lighting
        u_envMap:          { value: null },
        u_envIntensity:    { value: 1.0 },
        u_envRotation:     { value: 0.0 },
        u_envVisible:      { value: true },
        u_backgroundColor: { value: new Color(0.05, 0.05, 0.05) },
        u_sunDir:          { value: new Vector3(0, 1, 0) },
        u_sunRadiance:     { value: new Vector3() },
        u_sunIrradiance:   { value: new Vector3() },
        u_sunCosMax:       { value: 1.0 },
        // the light box (see arealight.glsl): center +- U +- V, emitting towards cross(U, V)
        u_areaEnabled:     { value: false },
        u_areaCenter:      { value: new Vector3() },
        u_areaU:           { value: new Vector3(1, 0, 0) },
        u_areaV:           { value: new Vector3(0, 1, 0) },
        u_areaRadiance:    { value: new Vector3() },
        u_areaVisible:     { value: true },

        // scene
        u_groundTexture:   { value: null },
        u_groundTexScale:  { value: 0.01 },
        u_groundTint:      { value: new Color(1, 1, 1) },
        u_groundHeight:    { value: 0.0 },
        u_neutralColor:    { value: new Color(0.8, 0.8, 0.8) },
        u_hasUV:           { value: false },
    };
}

// frame: the scale factors of the texture coordinates (TextureLibrary.pack)
export function updateMaterialUniforms(U, material, textures, hasUV, frame = {})
{
    packParams(material.params, U.u_mat.value);
    U.u_thin_walled.value = !!material.params.geometry_thin_walled;
    const packed = textures.pack(material.bindings, !hasUV,
        { bind: U.u_texBind.value, xform: U.u_texXform.value, xform2: U.u_texXform2.value,
          cc: U.u_texCC.value, cc2: U.u_texCC2.value, count: 0 },
        { ...frame, size: material.textureSize ?? 1 });
    U.u_numTexBindings.value = packed.count;
    U.u_texArray.value = textures.texture;
    U.u_hasUV.value = hasUV;
}

// Sun direction from latitude (elevation) and longitude in degrees
export function sunDirection(latDeg, lonDeg, out = new Vector3())
{
    const theta = (90 - latDeg)*Math.PI/180, phi = lonDeg*Math.PI/180;
    return out.set(Math.sin(theta)*Math.cos(phi), Math.cos(theta), Math.sin(theta)*Math.sin(phi)).normalize();
}

// The light box of the lighting L, around the object (sphere: its bounding sphere): its center, half-edges U and V
// (the front side faces cross(U, V), towards the sphere's center), and corners. It's placed at the azimuth and
// elevation (as the sun's direction) and the distance (in radii of the sphere) from the center, which it faces, its
// width horizontal; its width and height are in radii too.
export function areaLightGeometry(L, sphere)
{
    const R = sphere.radius, c = sphere.center;
    const dir = sunDirection(L.areaElevation, L.areaAzimuth);
    const center = c.clone().addScaledVector(dir, L.areaDistance*R);
    // (the width along the horizontal; for a light overhead, along x)
    const right = new Vector3(0, 1, 0).cross(dir);
    if (right.lengthSq() < 1e-8) right.set(1, 0, 0);
    right.normalize();
    const up = dir.clone().cross(right).normalize();
    const U = right.multiplyScalar(0.5*L.areaWidth*R), V = up.multiplyScalar(0.5*L.areaHeight*R);
    if (U.clone().cross(V).dot(dir) > 0) V.negate(); // (the front side towards the object)
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => center.clone().addScaledVector(U, a).addScaledVector(V, b));
    return { center, U, V, corners, normal: dir.clone().negate() };
}

// The irradiance at the point p, on a surface of normal n, from a polygon of unit radiance (all above the surface's
// horizon): Lambert's formula, E = 1/2 sum_i angle(v_i, v_i+1) n . normalize(v_i x v_i+1), v_i the directions from p
// to the corners
export function polygonIrradiance(corners, p, n)
{
    const v = corners.map(q => q.clone().sub(p).normalize());
    let E = 0;
    for (let i = 0; i < v.length; ++i)
    {
        const a = v[i], b = v[(i + 1) % v.length];
        const g = new Vector3().crossVectors(a, b);
        const len = g.length();
        if (len > 1e-12) E += Math.acos(Math.min(Math.max(a.dot(b), -1), 1)) * n.dot(g)/len;
    }
    return Math.abs(0.5*E);
}

// sphere: the bounding sphere of the object (for the light box)
export function updateLightingUniforms(U, L, env, sphere)
{
    U.u_envMap.value = env ? env.texture : null;
    U.u_envIntensity.value = env ? L.envIntensity : 0;
    U.u_envRotation.value = L.envRotation*Math.PI/180;
    U.u_envVisible.value = L.envVisible;
    U.u_backgroundColor.value.setRGB(...L.backgroundColor);
    sunDirection(L.sunElevation, L.sunAzimuth, U.u_sunDir.value);
    const halfAngle = Math.max(L.sunAngularDiameter, 0.05)*0.5*Math.PI/180;
    const cosMax = Math.cos(halfAngle);
    const E = L.sunEnabled ? L.sunIntensity : 0;
    const omega = 2*Math.PI*(1 - cosMax);
    U.u_sunCosMax.value = E > 0 ? cosMax : 1.0;
    U.u_sunIrradiance.value.set(...L.sunColor).multiplyScalar(E);
    U.u_sunRadiance.value.set(...L.sunColor).multiplyScalar(E/omega);
    // the light box: its radiance makes the irradiance at the center of the object, facing it, L.areaIntensity (as the
    // sun's): resizing or moving it changes the shading, not the exposure
    U.u_areaEnabled.value = !!L.areaEnabled && L.areaIntensity > 0 && !!sphere;
    if (U.u_areaEnabled.value)
    {
        const g = areaLightGeometry(L, sphere);
        U.u_areaCenter.value.copy(g.center);
        U.u_areaU.value.copy(g.U);
        U.u_areaV.value.copy(g.V);
        const E1 = polygonIrradiance(g.corners, sphere.center, g.normal.clone().negate());
        U.u_areaRadiance.value.set(...L.areaColor).multiplyScalar(L.areaIntensity/Math.max(E1, 1e-12));
    }
    else U.u_areaRadiance.value.set(0, 0, 0);
    U.u_areaVisible.value = L.areaVisible !== false;
    U.u_groundTint.value.setRGB(...L.groundTint);
    U.u_neutralColor.value.setRGB(...L.neutralColor);
}
