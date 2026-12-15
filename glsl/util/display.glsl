//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Display transform: exposure, tone mapping, and sRGB encoding of the linear (Rec.709 primaries) HDR image
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_hdr;
uniform float u_exposure;   // linear multiplier (2^EV)
uniform int   u_tonemap;    // 0: none (clip), 1: ACES (Hill fit), 2: AgX, 3: Khronos PBR Neutral, 4: Reinhard
uniform float u_contrast;
uniform float u_saturation;
uniform bool  u_dither;
uniform sampler2D u_frozen; // the image around the render region (see Pathtracer.setRegion)
uniform vec4  u_live;       // the part of u_hdr that was rendered (uv: x0, y0, x1, y1; empty: all), u_frozen elsewhere
uniform vec4  u_region;     // the render region (uv; empty: none): the image is dimmed around it, where it isn't rendered
varying vec2 vUv;

const float REGION_DIM = 0.5;

bool outside(vec4 r) { return r.z > r.x && (any(lessThan(vUv, r.xy)) || any(greaterThan(vUv, r.zw))); }

vec3 aces_hill(vec3 c)
{
    const mat3 ACESInputMat = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
    const mat3 ACESOutputMat = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
    c = ACESInputMat * c;
    vec3 a = c*(c + 0.0245786) - 0.000090537;
    vec3 b = c*(0.983729*c + 0.4329510) + 0.238081;
    return clamp(ACESOutputMat * (a/b), 0.0, 1.0);
}

// AgX (minimal version after Troy Sobotka / Benjamin Wrensch)
vec3 agx_contrast(vec3 x)
{
    vec3 x2 = x*x, x4 = x2*x2;
    return 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + 0.4298*x2 + 0.1191*x - 0.00232;
}
vec3 agx(vec3 c)
{
    const mat3 agx_mat = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
                              0.0784335999999992, 0.878468636469772, 0.0784336,
                              0.0792237451477643, 0.0791661274605434, 0.879142973793104);
    const mat3 agx_mat_inv = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
                                  -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
                                  -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
    const float min_ev = -12.47393, max_ev = 4.026069;
    c = agx_mat * max(c, vec3(1.0e-10));
    c = clamp(log2(c), min_ev, max_ev);
    c = (c - min_ev)/(max_ev - min_ev);
    c = agx_contrast(c);
    c = agx_mat_inv * c;
    // (the result is display-encoded; linearize so the common sRGB encoding below applies)
    return pow(max(c, vec3(0.0)), vec3(2.2));
}

vec3 pbr_neutral(vec3 color)
{
    const float startCompression = 0.8 - 0.04;
    const float desaturation = 0.15;
    float x = min(color.r, min(color.g, color.b));
    float offset = x < 0.08 ? x - 6.25*x*x : 0.04;
    color -= offset;
    float peak = max(color.r, max(color.g, color.b));
    if (peak < startCompression) return color;
    const float d = 1.0 - startCompression;
    float newPeak = 1.0 - d*d/(peak + d - startCompression);
    color *= newPeak/peak;
    float g = 1.0 - 1.0/(desaturation*(peak - newPeak) + 1.0);
    return mix(color, vec3(newPeak), g);
}

vec3 linear_to_srgb(vec3 c)
{
    c = clamp(c, 0.0, 1.0);
    return mix(1.055*pow(c, vec3(1.0/2.4)) - 0.055, 12.92*c, vec3(lessThanEqual(c, vec3(0.0031308))));
}

void main()
{
    vec3 c = outside(u_live) ? texture(u_frozen, vUv).rgb : texture(u_hdr, vUv).rgb;
    if (outside(u_region)) c *= REGION_DIM;
    c *= u_exposure;
    c = max(c, vec3(0.0));
    if (u_saturation != 1.0)
    {
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = max(mix(vec3(l), c, u_saturation), vec3(0.0));
    }
    if (u_contrast != 1.0)
    {
        const float mid = 0.18;
        c = mid * pow(c/mid, vec3(u_contrast));
    }
    if      (u_tonemap == 1) c = aces_hill(c);
    else if (u_tonemap == 2) c = agx(c);
    else if (u_tonemap == 3) c = pbr_neutral(c);
    else if (u_tonemap == 4) c = c/(1.0 + c);
    vec3 o = linear_to_srgb(c);
    if (u_dither)
    {
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)))*43758.5453);
        o += (n - 0.5)/255.0;
    }
    gl_FragColor = vec4(o, 1.0);
}
