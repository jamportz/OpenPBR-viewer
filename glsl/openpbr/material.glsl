
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: material parameters, textures and input clamping
//
// The P_* slot indices, NUM_MAT_PARAMS and MAX_TEX_BINDINGS are #defined by the JS side (src/openpbr/schema.js),
// which is the single source of truth for the parameter list.
//
// Each parameter occupies one vec4 slot of u_mat (scalars in .x, colors in .rgb). Texture bindings multiply
// the slot value by the texture value, except for the normal-map slots, where the binding supplies a
// tangent-space normal. Since the bindings are processed in a loop with a runtime bound, the texture sampling
// code is compiled only once, however many parameters are textured. A binding's source is an image (a layer of
// u_texArray) or a procedural pattern (procedural.glsl, openpbr_procedural_binding).
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Material features: a specialized kernel (OPENPBR_SPECIALIZE, see src/render/pathtracer.js) defines each of these
// as 0 or 1, and compiles out the code of the features that are 0. Otherwise every feature is present.
#ifndef OPENPBR_SPECIALIZE
#define OPENPBR_COAT 1
#define OPENPBR_FUZZ 1
#define OPENPBR_TRANSMISSION 1
#define OPENPBR_SUBSURFACE 1
#define OPENPBR_THIN_FILM 1
#define OPENPBR_SPECULAR_EXTRAS 1
#define OPENPBR_DISPERSION 1
#define OPENPBR_EMISSION 1
#define OPENPBR_OPACITY 1
#define OPENPBR_THIN_WALLED 1
#define OPENPBR_TEXTURES 1
#define OPENPBR_PROCEDURAL 1
#define OPENPBR_NULL_BOUNDARIES 1  // (the pathtracer's code for index-matched transmission: PT_NULLS in kernel.glsl)
#endif

uniform vec4  u_mat[NUM_MAT_PARAMS];
uniform bool  u_thin_walled;
uniform bool  u_displaced;  // the object is displaced by geometry_normal's relief (see openpbr_shading_normals)
uniform ivec4 u_texBind[MAX_TEX_BINDINGS];   // x: param slot, y: texture layer, z: flags, w: channel
uniform vec4  u_texXform[MAX_TEX_BINDINGS];  // xy: uv scale, zw: uv offset
uniform vec4  u_texXform2[MAX_TEX_BINDINGS]; // x: uv rotation (radians), y: normal map scale, z: triplanar sharpness
uniform vec4  u_texCC[MAX_TEX_BINDINGS];     // color correction (see openpbr_colorcorrect): hue, saturation, gamma, lift
uniform vec4  u_texCC2[MAX_TEX_BINDINGS];    //   gain, contrast, contrast pivot, 2^exposure
// (a procedural binding, TEXFLAG_PROCEDURAL, uses them differently: u_texBind.y is the pattern, u_texXform the
// scale (x, in object space; xy in UV space) and offset, u_texXform2.y the bump's strength, and the pattern's two
// colors and four parameters q are in u_texCC.rgb and u_texCC2.rgb, and in (u_texXform2.zw, u_texCC.w, u_texCC2.w))
uniform int   u_numTexBindings;
uniform highp sampler2DArray u_texArray;

// binding flags
const int TEXFLAG_SRGB      = 1;  // decode the sRGB transfer function (applied before any other interpretation)
const int TEXFLAG_TRIPLANAR = 2;
const int TEXFLAG_NORMALMAP = 4;
const int TEXFLAG_INVERT    = 8;
const int TEXFLAG_FLIPY     = 16; // flip the green channel of normal maps (DirectX convention)
const int TEXFLAG_CC        = 32; // apply the color correction (set only when it isn't the identity)
const int TEXFLAG_PROCEDURAL = 64; // a procedural pattern (procedural.glsl), in object space if TEXFLAG_TRIPLANAR

// channel selection
const int TEXCH_R = 0, TEXCH_G = 1, TEXCH_B = 2, TEXCH_A = 3, TEXCH_RGB = 4, TEXCH_LUM = 5;

struct OpenPBR
{
    float base_weight;
    vec3  base_color;
    float base_diffuse_roughness;
    float base_metalness;

    float specular_weight;
    vec3  specular_color;
    float specular_roughness;
    float specular_roughness_anisotropy;
    float specular_ior;
    float specular_haze;
    float specular_haze_spread;
    float specular_retroreflectivity;

    float transmission_weight;
    vec3  transmission_color;
    float transmission_depth;
    vec3  transmission_scatter;
    float transmission_scatter_anisotropy;
    float transmission_dispersion_scale;
    float transmission_dispersion_abbe_number;

    float subsurface_weight;
    vec3  subsurface_color;
    float subsurface_radius;
    vec3  subsurface_radius_scale;
    float subsurface_scatter_anisotropy;

    float fuzz_weight;
    vec3  fuzz_color;
    float fuzz_roughness;

    float coat_weight;
    vec3  coat_color;
    float coat_roughness;
    float coat_roughness_anisotropy;
    float coat_ior;
    float coat_darkening;

    float thin_film_weight;
    float thin_film_thickness; // micrometers
    float thin_film_ior;

    float emission_weight;
    float emission_luminance;  // nits
    vec3  emission_color;

    float geometry_opacity;
    bool  geometry_thin_walled;

    vec3  normal_ts;           // tangent-space geometry_normal  (from normal map, else (0,0,1))
    vec3  coat_normal_ts;      // tangent-space geometry_coat_normal
};

OpenPBR M;

vec4 openpbr_sample_layer(int layer, vec2 uv)
{
#ifdef PATHTRACER
    // (implicit derivatives are meaningless for secondary rays; MC pixel jitter antialiases instead)
    return textureLod(u_texArray, vec3(uv, float(layer)), 0.0);
#else
    // (the guide of the pathtracer's previews samples as the pathtracer, see u_guide)
    return u_guide ? textureLod(u_texArray, vec3(uv, float(layer)), 0.0) : texture(u_texArray, vec3(uv, float(layer)));
#endif
}

// uv' = rotate(uv * scale, rotation) + offset  (the order of MaterialX place2d: scale, rotate, translate)
vec2 openpbr_xform_uv(vec2 uv, int b)
{
    vec4 x = u_texXform[b];
    uv *= x.xy;
    float rot = u_texXform2[b].x;
    if (rot != 0.0)
    {
        float c = cos(rot), s = sin(rot);
        uv = vec2(c*uv.x - s*uv.y, s*uv.x + c*uv.y);
    }
    return uv + x.zw;
}

// RGB <-> HSV (hue in turns, [0, 1)), as in MaterialX (mx_hsv.glsl, after Foley & van Dam)
vec3 rgb_to_hsv(vec3 c)
{
    float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
    float chroma = mx - mn;
    float s = mx > 0.0 ? chroma/mx : 0.0;
    float h = 0.0;
    if (s > 0.0)
    {
        if      (c.r >= mx) h = (c.g - c.b)/chroma;        // between yellow and magenta
        else if (c.g >= mx) h = 2.0 + (c.b - c.r)/chroma;  // between cyan and yellow
        else                h = 4.0 + (c.r - c.g)/chroma;  // between magenta and cyan
        h /= 6.0;
        if (h < 0.0) h += 1.0;
    }
    return vec3(h, s, mx);
}

vec3 hsv_to_rgb(vec3 hsv)
{
    float s = hsv.y, v = hsv.z;
    if (s < 1.0e-4) return vec3(v);
    float h = 6.0*fract(hsv.x);                     // the hue wraps around: [0, 6) sextants
    int   i = int(h);
    float f = h - float(i);
    float p = v*(1.0 - s), q = v*(1.0 - s*f), t = v*(1.0 - s*(1.0 - f));
    if (i == 0) return vec3(v, t, p);
    if (i == 1) return vec3(q, v, p);
    if (i == 2) return vec3(p, v, t);
    if (i == 3) return vec3(p, q, v);
    if (i == 4) return vec3(t, p, v);
    return vec3(v, p, q);
}

// Color correction of a texture value, exactly as the MaterialX <colorcorrect> node defines it (the node graph
// NG_colorcorrect_color3 of the MaterialX standard library), so that it round-trips through MaterialX export.
// The steps, in their order:
//   hue        rotates the hue (in turns: 1 is a full turn)                      MaterialX <hsvadjust>
//   saturation mixes between the luminance (0) and the color (1), or beyond     <saturate>
//   gamma      x -> sign(x) |x|^(1/gamma)                                        <range>
//   lift       x -> x (1 - lift) + lift  (raises the darks, keeps white)
//   gain       x -> x gain               (scales, keeps black)
//   contrast   x -> (x - pivot) contrast + pivot                                 <contrast>
//   exposure   x -> x 2^exposure
// For a scalar texture (roughness, metalness, ...) all three channels are equal, so hue and saturation do nothing
// and the rest remaps the value: e.g. gamma to bias it, lift and gain to set the output range.
vec3 openpbr_colorcorrect(vec3 c, vec4 cc, vec4 cc2)
{
    if (cc.x != 0.0)
    {
        vec3 hsv = rgb_to_hsv(c);
        c = hsv_to_rgb(vec3(hsv.x + cc.x, hsv.yz));
    }
    // (MaterialX's default luminance coefficients are those of ACEScg; the saturate node inside colorcorrect uses them)
    float lum = dot(c, vec3(0.2722287, 0.6740818, 0.0536895));
    c = mix(vec3(lum), c, cc.y);
    c = sign(c)*pow(abs(c), vec3(1.0/cc.z));
    c = c*(1.0 - cc.w) + cc.w;
    c *= cc2.x;
    c = (c - cc2.z)*cc2.y + cc2.z;
    return c*cc2.w;
}

#if OPENPBR_PROCEDURAL
// A procedural binding (see procedural.glsl): the pattern at the shading point, from its object-space position or its
// UVs, as mix(color1, color2, s). On a normal input the pattern is a height, as an image bump map: it's strength/16
// pattern units high at s = 1 (an image bump map is strength/16 repeats of the texture deep), so the slopes of the
// relief are strength/16 times those of s in pattern units, at any scale. They're found by finite differences, and
// perturb the normal: in object space (returned with w = 1), or in the UV frame (a tangent-space normal, w = 0).
vec4 openpbr_procedural_binding(int b, vec2 uv, vec3 pObj, vec3 nObj)
{
    ivec4 bind = u_texBind[b];
    int kind = bind.y;
    bool object_space = (bind.z & TEXFLAG_TRIPLANAR) != 0;
    bool bump = (bind.z & TEXFLAG_NORMALMAP) != 0;
    vec4 q = vec4(u_texXform2[b].zw, u_texCC[b].w, u_texCC2[b].w);
    // (the pattern's "variation" moves it along z: another slice of the same 3D pattern)
    // (and the lattice is shifted from the origin: see OPENPBR_LATTICE_SHIFT)
    float z = float(bind.w)*OPENPBR_SEED_STEP + OPENPBR_LATTICE_SHIFT;
    vec3 p = object_space ? pObj*u_texXform[b].x + vec3(u_texXform[b].zw + OPENPBR_LATTICE_SHIFT, z) : vec3(openpbr_xform_uv(uv, b), z);

    // The pattern at p, and for a bump at points a step H (in pattern units) away along each axis: in object space
    // along x, y and z; in UV space along u and v (a step of H pattern units is H/f in UV units, at f repeats per unit).
    // H is 1/1000 of a cell, or more far from the origin (a large variation or tiling), where it would be only a few
    // float steps of p. (One call site of openpbr_pattern, in a loop: each call site would compile another copy of the
    // noise. With six, the rasterizer took 32 s to compile instead of 7.)
    float H = max(1.0e-3, 1.0e-5*max(max(abs(p.x), abs(p.y)), abs(p.z)));
    float e = H/max(sqrt(abs(u_texXform[b].x*u_texXform[b].y)), 1.0e-6);
    int n = !bump ? 1 : object_space ? 4 : 3;
    vec4 s = vec4(0.0);
    for (int i = 0; i < n; ++i)
    {
        vec3 pi = p;
        if (i > 0)
            pi = object_space ? p + H*vec3(i == 1, i == 2, i == 3) : vec3(openpbr_xform_uv(uv + e*vec2(i == 1, i == 2), b), z);
        s[i] = openpbr_pattern(kind, pi, q);
    }
    if (bump)
    {
        // the slopes of the relief (strength/16 s, in pattern units; an inverted bump has a negative strength)
        vec3 g = u_texXform2[b].y/16.0*(s.yzw - s.x)/H;
        if (object_space) return vec4(normalize(nObj - (g - nObj*dot(g, nObj))), 1.0);
        return vec4(normalize(vec3(-g.xy, 1.0)), 0.0);
    }
    float v = s.x;
    if ((bind.z & TEXFLAG_INVERT) != 0) v = 1.0 - v;
    return vec4(mix(u_texCC[b].rgb, u_texCC2[b].rgb, v), 0.0);
}
#endif

// Fetch the texel for binding b. For triplanar projection, the object-space position and normal are used,
// and for normal maps a tangent-space normal (with z up) is returned in .xyz.
vec4 openpbr_fetch_binding(int b, vec2 uv, vec3 pObj, vec3 nObj)
{
    ivec4 bind = u_texBind[b];
#if OPENPBR_PROCEDURAL
    if ((bind.z & TEXFLAG_PROCEDURAL) != 0) return openpbr_procedural_binding(b, uv, pObj, nObj);
#endif
    int flags = bind.z;
    vec4 t;
    if ((flags & TEXFLAG_TRIPLANAR) != 0)
    {
        vec3 w = pow(abs(nObj), vec3(max(u_texXform2[b].z, 1.0)));
        w /= max(w.x + w.y + w.z, 1.0e-6);
        vec4 tx = openpbr_sample_layer(bind.y, openpbr_xform_uv(pObj.zy, b));
        vec4 ty = openpbr_sample_layer(bind.y, openpbr_xform_uv(pObj.xz, b));
        vec4 tz = openpbr_sample_layer(bind.y, openpbr_xform_uv(pObj.xy, b));
        if ((flags & TEXFLAG_SRGB) != 0) { tx.rgb = srgb_to_linear(tx.rgb); ty.rgb = srgb_to_linear(ty.rgb); tz.rgb = srgb_to_linear(tz.rgb); }
        if ((flags & TEXFLAG_NORMALMAP) != 0)
        {
            // whiteout blend of the three tangent-space normals into an object-space normal (Golus 2017),
            // then expressed back in the tangent frame by the caller (we return the object-space normal with w = 1)
            vec3 nx = tx.xyz*2.0 - 1.0, ny = ty.xyz*2.0 - 1.0, nz = tz.xyz*2.0 - 1.0;
            if ((flags & TEXFLAG_FLIPY) != 0) { nx.y = -nx.y; ny.y = -ny.y; nz.y = -nz.y; }
            float s = u_texXform2[b].y;
            nx.xy *= s; ny.xy *= s; nz.xy *= s;
            nx = vec3(nx.xy + nObj.zy, abs(nx.z) * nObj.x);
            ny = vec3(ny.xy + nObj.xz, abs(ny.z) * nObj.y);
            nz = vec3(nz.xy + nObj.xy, abs(nz.z) * nObj.z);
            vec3 n = normalize(nx.zyx*w.x + ny.xzy*w.y + nz.xyz*w.z);
            return vec4(n, 1.0);
        }
        t = tx*w.x + ty*w.y + tz*w.z;
    }
    else
    {
        t = openpbr_sample_layer(bind.y, openpbr_xform_uv(uv, b));
        if ((flags & TEXFLAG_SRGB) != 0) t.rgb = srgb_to_linear(t.rgb);
        if ((flags & TEXFLAG_NORMALMAP) != 0)
        {
            vec3 n = t.xyz*2.0 - 1.0;
            if ((flags & TEXFLAG_FLIPY) != 0) n.y = -n.y;
            n.xy *= u_texXform2[b].y;
            return vec4(normalize(vec3(n.xy, max(n.z, 1.0e-3))), 0.0);
        }
    }
    int ch = bind.w;
    vec3 v;
    if      (ch == TEXCH_RGB) v = t.rgb;
    else if (ch == TEXCH_LUM) v = vec3(luminance_rec709(t.rgb));
    else if (ch == TEXCH_A)   v = vec3(t.a);
    else if (ch == TEXCH_G)   v = vec3(t.g);
    else if (ch == TEXCH_B)   v = vec3(t.b);
    else                      v = vec3(t.r);
    if ((flags & TEXFLAG_INVERT) != 0) v = vec3(1.0) - v;
    if ((flags & TEXFLAG_CC) != 0) v = openpbr_colorcorrect(v, u_texCC[b], u_texCC2[b]);
    return vec4(v, 0.0);
}

// Resolve the material parameters at a surface point (uv, object-space position and normal), applying textures
// and the input clamping of OpenPBR v1.2 (PR #277, https://github.com/AcademySoftwareFoundation/OpenPBR/pull/277).
// The object-space triplanar normal maps are converted to the tangent frame given by (T, B, N) in object space.
void openpbr_resolve(vec2 uv, vec3 pObj, vec3 nObj, vec3 tObj, vec3 bObj)
{
    vec4 P[NUM_MAT_PARAMS] = u_mat;
    P[P_GEOMETRY_NORMAL]      = vec4(0.0, 0.0, 1.0, 0.0);
    P[P_GEOMETRY_COAT_NORMAL] = vec4(0.0, 0.0, 1.0, 0.0);
#if OPENPBR_TEXTURES
    for (int b = 0; b < u_numTexBindings; ++b)
    {
        int slot = u_texBind[b].x;
        vec4 t = openpbr_fetch_binding(b, uv, pObj, nObj);
        if (slot == P_GEOMETRY_NORMAL || slot == P_GEOMETRY_COAT_NORMAL)
        {
            vec3 n = t.xyz;
            if (t.w > 0.5) n = normalize(vec3(dot(n, tObj), dot(n, bObj), dot(n, nObj))); // object -> tangent space
            P[slot] = vec4(n, 0.0);
        }
        else
            P[slot] = vec4(P[slot].rgb * t.rgb, 0.0);
    }
#endif

    const vec3 ZERO = vec3(0.0), ONE = vec3(1.0);
    M.base_weight                         = clamp(P[P_BASE_WEIGHT].x, 0.0, 1.0);
    M.base_color                          = clamp(P[P_BASE_COLOR].rgb, ZERO, ONE);
    M.base_diffuse_roughness              = clamp(P[P_BASE_DIFFUSE_ROUGHNESS].x, 0.0, 1.0);
    M.base_metalness                      = clamp(P[P_BASE_METALNESS].x, 0.0, 1.0);

    M.specular_weight                     = max(P[P_SPECULAR_WEIGHT].x, 0.0);
    M.specular_color                      = clamp(P[P_SPECULAR_COLOR].rgb, ZERO, ONE);
    M.specular_roughness                  = clamp(P[P_SPECULAR_ROUGHNESS].x, 0.0, 1.0);
    M.specular_roughness_anisotropy       = clamp(P[P_SPECULAR_ROUGHNESS_ANISOTROPY].x, 0.0, 1.0);
    M.specular_ior                        = max(P[P_SPECULAR_IOR].x, IOR_EPSILON);
    M.specular_haze                       = clamp(P[P_SPECULAR_HAZE].x, 0.0, 1.0);
    M.specular_haze_spread                = clamp(P[P_SPECULAR_HAZE_SPREAD].x, 0.0, 1.0);
    M.specular_retroreflectivity          = clamp(P[P_SPECULAR_RETROREFLECTIVITY].x, 0.0, 1.0);

    M.transmission_weight                 = clamp(P[P_TRANSMISSION_WEIGHT].x, 0.0, 1.0);
    M.transmission_color                  = clamp(P[P_TRANSMISSION_COLOR].rgb, ZERO, ONE);
    M.transmission_depth                  = max(P[P_TRANSMISSION_DEPTH].x, 0.0);
    M.transmission_scatter                = clamp(P[P_TRANSMISSION_SCATTER].rgb, ZERO, ONE);
    M.transmission_scatter_anisotropy     = clamp(P[P_TRANSMISSION_SCATTER_ANISOTROPY].x, -1.0, 1.0);
    M.transmission_dispersion_scale       = clamp(P[P_TRANSMISSION_DISPERSION_SCALE].x, 0.0, 1.0);
    M.transmission_dispersion_abbe_number = max(P[P_TRANSMISSION_DISPERSION_ABBE_NUMBER].x, 1.0e-3);

    M.subsurface_weight                   = clamp(P[P_SUBSURFACE_WEIGHT].x, 0.0, 1.0);
    M.subsurface_color                    = clamp(P[P_SUBSURFACE_COLOR].rgb, ZERO, ONE);
    M.subsurface_radius                   = max(P[P_SUBSURFACE_RADIUS].x, 0.0);
    M.subsurface_radius_scale             = clamp(P[P_SUBSURFACE_RADIUS_SCALE].rgb, ZERO, ONE);
    M.subsurface_scatter_anisotropy       = clamp(P[P_SUBSURFACE_SCATTER_ANISOTROPY].x, -1.0, 1.0);

    M.fuzz_weight                         = clamp(P[P_FUZZ_WEIGHT].x, 0.0, 1.0);
    M.fuzz_color                          = clamp(P[P_FUZZ_COLOR].rgb, ZERO, ONE);
    M.fuzz_roughness                      = clamp(P[P_FUZZ_ROUGHNESS].x, 0.0, 1.0);

    M.coat_weight                         = clamp(P[P_COAT_WEIGHT].x, 0.0, 1.0);
    M.coat_color                          = clamp(P[P_COAT_COLOR].rgb, ZERO, ONE);
    M.coat_roughness                      = clamp(P[P_COAT_ROUGHNESS].x, 0.0, 1.0);
    M.coat_roughness_anisotropy           = clamp(P[P_COAT_ROUGHNESS_ANISOTROPY].x, 0.0, 1.0);
    M.coat_ior                            = max(P[P_COAT_IOR].x, IOR_EPSILON);
    M.coat_darkening                      = clamp(P[P_COAT_DARKENING].x, 0.0, 1.0);

    M.thin_film_weight                    = clamp(P[P_THIN_FILM_WEIGHT].x, 0.0, 1.0);
    M.thin_film_thickness                 = max(P[P_THIN_FILM_THICKNESS].x, 0.0);
    M.thin_film_ior                       = max(P[P_THIN_FILM_IOR].x, IOR_EPSILON);

    M.emission_weight                     = clamp(P[P_EMISSION_WEIGHT].x, 0.0, 1.0);
    M.emission_luminance                  = max(P[P_EMISSION_LUMINANCE].x, 0.0);
    M.emission_color                      = max(P[P_EMISSION_COLOR].rgb, ZERO);

    M.geometry_opacity                    = clamp(P[P_GEOMETRY_OPACITY].x, 0.0, 1.0);
    M.geometry_thin_walled                = u_thin_walled;

    M.normal_ts                           = P[P_GEOMETRY_NORMAL].xyz;
    M.coat_normal_ts                      = P[P_GEOMETRY_COAT_NORMAL].xyz;

#ifdef OPENPBR_SPECIALIZE
    // A kernel specialized to the features the material uses (src/render/pathtracer.js): the inputs of the other
    // features are constants, so the compiler removes their code (from the closure and the integrator).
  #if !OPENPBR_COAT
    M.coat_weight = 0.0;
  #endif
  #if !OPENPBR_FUZZ
    M.fuzz_weight = 0.0;
  #endif
  #if !OPENPBR_TRANSMISSION
    M.transmission_weight = 0.0;
  #endif
  #if !OPENPBR_SUBSURFACE
    M.subsurface_weight = 0.0;
  #endif
  #if !OPENPBR_THIN_FILM
    M.thin_film_weight = 0.0;
  #endif
  #if !OPENPBR_SPECULAR_EXTRAS
    M.specular_haze = 0.0; M.specular_retroreflectivity = 0.0;
    M.specular_roughness_anisotropy = 0.0; M.coat_roughness_anisotropy = 0.0;
  #endif
  #if !OPENPBR_DISPERSION
    M.transmission_dispersion_scale = 0.0;
  #endif
  #if !OPENPBR_EMISSION
    M.emission_weight = 0.0;
  #endif
  #if !OPENPBR_OPACITY
    M.geometry_opacity = 1.0;
  #endif
  #if !OPENPBR_THIN_WALLED
    M.geometry_thin_walled = false;
  #endif
#endif
}

// ---- shading normals
// The world-space shading normals of the base (nW) and of the coat (ncW): the normal inputs' tangent-space normals
// (M.normal_ts, M.coat_normal_ts) in the surface's frame (T, B, N; tsign the handedness of B). On a displaced object
// (u_displaced, see src/render/displace.js) that frame is the undisplaced surface's, in which geometry_normal (the
// relief the object is displaced by, its slopes times the displacement's Height) gives the normal of the whole
// displaced relief, its detail finer than the mesh included, as Arnold's "autobump" does: the geometry has the part of
// the relief that the mesh resolves, the shading all of it. The coat lies on the displaced surface, so its normal is
// the relief's, tilted by its own normal input (without one, the coat follows the relief, as the geometry does; on an
// undisplaced object it stays smooth over a bumpy base).
void openpbr_shading_normals(vec3 T, vec3 B, vec3 N, float tsign, out vec3 nW, out vec3 ncW)
{
    nW = normalize(T*M.normal_ts.x + B*M.normal_ts.y + N*M.normal_ts.z);
    if (u_displaced)
    {
        vec3 Tc = T - nW*dot(nW, T);
        Tc = dot(Tc, Tc) > 1.0e-12 ? normalize(Tc) : normalToTangent(nW);
        vec3 Bc = cross(nW, Tc)*tsign;
        ncW = normalize(Tc*M.coat_normal_ts.x + Bc*M.coat_normal_ts.y + nW*M.coat_normal_ts.z);
    }
    else
        ncW = normalize(T*M.coat_normal_ts.x + B*M.coat_normal_ts.y + N*M.coat_normal_ts.z);
}

// A plain Lambertian material (used for the "neutral" props and the ground plane), expressed as an OpenPBR material
// so that a single BSDF code path handles every surface.
void openpbr_set_lambertian(vec3 albedo)
{
    M.base_weight = 1.0; M.base_color = albedo; M.base_diffuse_roughness = 0.0; M.base_metalness = 0.0;
    M.specular_weight = 0.0; M.specular_color = vec3(1.0); M.specular_roughness = 1.0; M.specular_roughness_anisotropy = 0.0;
    M.specular_ior = 1.5; M.specular_haze = 0.0; M.specular_haze_spread = 0.0; M.specular_retroreflectivity = 0.0;
    M.transmission_weight = 0.0; M.transmission_color = vec3(1.0); M.transmission_depth = 0.0; M.transmission_scatter = vec3(0.0);
    M.transmission_scatter_anisotropy = 0.0; M.transmission_dispersion_scale = 0.0; M.transmission_dispersion_abbe_number = 20.0;
    M.subsurface_weight = 0.0; M.subsurface_color = vec3(0.8); M.subsurface_radius = 1.0; M.subsurface_radius_scale = vec3(1.0);
    M.subsurface_scatter_anisotropy = 0.0;
    M.fuzz_weight = 0.0; M.fuzz_color = vec3(1.0); M.fuzz_roughness = 0.5;
    M.coat_weight = 0.0; M.coat_color = vec3(1.0); M.coat_roughness = 0.0; M.coat_roughness_anisotropy = 0.0; M.coat_ior = 1.6; M.coat_darkening = 1.0;
    M.thin_film_weight = 0.0; M.thin_film_thickness = 0.5; M.thin_film_ior = 1.4;
    M.emission_weight = 0.0; M.emission_luminance = 0.0; M.emission_color = vec3(1.0);
    M.geometry_opacity = 1.0; M.geometry_thin_walled = false;
    M.normal_ts = vec3(0.0, 0.0, 1.0); M.coat_normal_ts = vec3(0.0, 0.0, 1.0);
}
