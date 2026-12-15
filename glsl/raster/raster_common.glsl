
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Rasterizer lighting shared by the OpenPBR surface and the neutral (props / ground) surfaces:
// prefiltered (PMREM) environment lookups with the same rotation convention as the pathtracer, and the sun shadow.
// Preceded by the three.js chunks <common>, <packing>, <lights_pars_begin>, <shadowmap_pars_fragment> and
// <cube_uv_reflection_fragment> (the latter enabled by giving the material the PMREM texture as envMap).
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_pmrem;
uniform float u_envIntensity;
uniform float u_envRotation;
uniform vec3  u_sunDir;
uniform vec3  u_sunIrradiance;   // sun radiance times its solid angle
uniform vec3  u_sunRadiance;
uniform float u_sunCosMax;       // cos of the sun's angular radius
uniform vec3  u_sunShadow;       // the sun's shadow camera: its depth range and width, and tan of the sun's angular radius
uniform bool  u_guide;           // rendering the guide of the pathtracer's previews (see Rasterizer.renderGuide): the
                                 // textures are sampled as the pathtracer samples them (the finest level, at the pixel
                                 // centers), so that their detail matches the paths' pixel by pixel

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec4 vWorldTangent;
varying vec2 vUv;

vec3 env_rot(vec3 d)
{
    float c = cos(u_envRotation), s = sin(u_envRotation);
    return vec3(c*d.x - s*d.z, d.y, s*d.x + c*d.z);
}

vec3 prefiltered(vec3 dirW, float roughness)
{
#ifdef ENVMAP_TYPE_CUBE_UV
    return u_envIntensity * textureCubeUV(u_pmrem, env_rot(dirW), clamp(roughness, 0.0, 1.0)).rgb;
#else
    return vec3(0.0);
#endif
}

// The soft shadows' taps: a Vogel spiral of N samples over a disk of the shadow map. In the raster image, the spiral
// is rotated per pixel and each tap tests the nearest texel: a fine dither in the penumbrae instead of banding. But
// the dither is tied to the screen: while the view moves, it crawls over the surfaces, and the pathtracer's previews,
// which keep the guide's detail (see GUIDE in denoise.glsl), shimmered in the penumbrae (orbiting the shader ball,
// 7% of the props' pixels changed by over 6/255 from one preview to the next, beyond the camera's motion; now 0.25%).
// So the guide takes a fixed spiral, each test interpolated bilinearly between the four nearest texels (a nearest
// texel's test steps at the texels' edges: contours, which flicker as the pixels move over them) and the taps tapered
// towards the rim: a smooth function of the surface point. Its N copies of an occluder's edge make bands across a wide
// penumbra, though, and there the guide leaves the shadow out (shadow_fade): the paths have it, at the preview's
// resolution, which a wide penumbra doesn't need (where the paths are darker than the guide, the preview scales the
// guide down by their ratio).
bool smooth_shadows() { return u_guide; }

float shadow_rotation()
{
    return smooth_shadows() ? 0.0 : 6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
}

// the weight of tap i of n (at the radius sqrt((i + 0.5)/n) of the disk)
float shadow_taper(int i, int n)
{
    return smooth_shadows() ? 1.0 - (float(i) + 0.5)/float(n) : 1.0;
}

// In the guide, how much of the shadow to leave out, for a penumbra of radius r texels: the n taps' bands are about
// 2r/n texels apart, so up to a radius of n/2 texels they merge (each test is soft over a texel) and the shadow is
// kept; from a radius of n texels, it's left out
float shadow_fade(float r, int n)
{
    return smooth_shadows() ? smoothstep(0.5*float(n), float(n), r) : 0.0;
}

// the test of a shadow map at uv: 1 where the depth it holds is beyond z (lit)
float shadow_test(sampler2D map, vec2 uv, float z)
{
    if (!smooth_shadows()) return step(z, unpackRGBAToDepth(textureLod(map, uv, 0.0)));
    ivec2 m = textureSize(map, 0) - 1;
    vec2 p = uv*vec2(m + 1) - 0.5, f = fract(p);
    ivec2 i = ivec2(floor(p));
    vec4 t = vec4(step(z, unpackRGBAToDepth(texelFetch(map, clamp(i, ivec2(0), m), 0))),
                  step(z, unpackRGBAToDepth(texelFetch(map, clamp(i + ivec2(1, 0), ivec2(0), m), 0))),
                  step(z, unpackRGBAToDepth(texelFetch(map, clamp(i + ivec2(0, 1), ivec2(0), m), 0))),
                  step(z, unpackRGBAToDepth(texelFetch(map, clamp(i + ivec2(1, 1), ivec2(0), m), 0))));
    return mix(mix(t.x, t.y, f.x), mix(t.z, t.w, f.x), f.y);
}

// The visibility of the sun: a soft shadow map (percentage-closer soft shadows, Fernando 2005), with the penumbra of
// the sun's disk, as in the pathtracer. The shadow camera is orthographic, so a depth difference is a distance along
// the sun's direction: an occluder at the distance D in front of the receiver shades it over a penumbra of radius
// D tan(theta_s), for the sun's angular radius theta_s. The occluders found in a search region (the largest penumbra,
// from an occluder at the light's near plane) give D, and the shadow map's tests are averaged over the penumbra.
// (The samples: see the soft shadows' taps above.)
float sun_shadow()
{
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    if (u_sunIrradiance == vec3(0.0)) return 1.0; // (the sun is off: its shadow map isn't rendered)
    DirectionalLightShadow sh = directionalLightShadows[0];
    vec3 sc = vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
    if (any(lessThan(sc.xy, vec2(0.0))) || any(greaterThan(sc, vec3(1.0)))) return 1.0;
    float zr = sc.z + sh.shadowBias;
    float k = u_sunShadow.x*u_sunShadow.z/u_sunShadow.y; // (penumbra radius per unit of depth, in units of the map)
    float texel = 1.0/sh.shadowMapSize.x;
    float rot = shadow_rotation();
    const int N = 16;
    float search = clamp(k*zr, 2.0*texel, 0.05);
    float zb = 0.0, nb = 0.0;
    for (int i = 0; i < N; ++i)
    {
        float r = sqrt((float(i) + 0.5)/float(N)), a = float(i)*2.3999632 + rot, w = shadow_taper(i, N);
        float d = unpackRGBAToDepth(textureLod(directionalShadowMap[0], sc.xy + search*r*vec2(cos(a), sin(a)), 0.0));
        if (d < zr) { zb += w*d; nb += w; }
    }
    if (nb == 0.0) return 1.0;
    zb /= nb;
    float radius = clamp(k*(zr - zb), texel, 0.05);
    float fade = shadow_fade(radius*sh.shadowMapSize.x, N);
    if (fade >= 1.0) return 1.0;
    float lit = 0.0, sw = 0.0;
    for (int i = 0; i < N; ++i)
    {
        float r = sqrt((float(i) + 0.5)/float(N)), a = float(i)*2.3999632 + rot, w = shadow_taper(i, N);
        lit += w*shadow_test(directionalShadowMap[0], sc.xy + radius*r*vec2(cos(a), sin(a)), zr);
        sw += w;
    }
    return mix(lit/sw, 1.0, fade);
#else
    return 1.0;
#endif
}
