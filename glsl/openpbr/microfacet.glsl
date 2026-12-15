
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: GGX microfacet model
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// OpenPBR anisotropy parametrization (spec Eq. openpbr-anisotropy-formula): alpha = (alpha_t, alpha_b)
vec2 ggx_alpha(float r, float a)
{
    float r2 = sqr(clamp(r, 0.0, 1.0));
    float at = r2 * sqrt(2.0/(1.0 + sqr(1.0 - a)));
    float ab = (1.0 - a) * at;
    return max(vec2(at, ab), vec2(MIN_ALPHA));
}

// Coat roughening of the base roughness (spec section Coat/Roughening)
float coat_roughened(float rB, float rC, float C)
{
    return mix(rB, pow(min(1.0, sqr(sqr(rB)) + 2.0*sqr(sqr(rC))), 0.25), C);
}

// Anisotropic GGX NDF (m in the local frame, with m.z > 0)
float ggx_D(in vec3 m, in vec2 alpha)
{
    if (m.z <= 0.0) return 0.0;
    float t = sqr(m.x/alpha.x) + sqr(m.y/alpha.y) + sqr(m.z);
    return 1.0 / max(PI * alpha.x * alpha.y * t * t, DENOM_TOLERANCE);
}

float ggx_lambda(in vec3 w, in vec2 alpha)
{
    float z2 = w.z*w.z;
    if (z2 < 1.0e-12) return 1.0e6;
    return 0.5 * (-1.0 + sqrt(1.0 + (sqr(alpha.x*w.x) + sqr(alpha.y*w.y))/z2));
}

// Distribution of visible normals sampling (Dupuy & Benyoub, "Sampling Visible GGX Normals with Spherical Caps", 2023).
// wi must lie in the upper hemisphere; the returned micronormal lies in the upper hemisphere.
vec3 ggx_sample_vndf(in vec3 wi, in vec2 alpha, in vec2 u)
{
    vec3 V = normalize(vec3(wi.xy * alpha, wi.z));
    float phi = PI2 * u.x;
    float z = (1.0 - u.y)*(1.0 + V.z) - V.z;
    float sinT = sqrt(clamp(1.0 - z*z, 0.0, 1.0));
    vec3 H = vec3(sinT*cos(phi), sinT*sin(phi), z) + V;
    return normalize(vec3(H.xy * alpha, max(H.z, 1.0e-7)));
}

// GGX terms of a lobe: D*G2 (for the BSDF value) in .x, and the visible normal density D_wi(m)/|wi.m| in .y
// (so the PDF of the micronormal under VNDF sampling is .y * |wi.m|).
// wi, wo, m are in the local frame, with m.z > 0. Works for both reflection and transmission configurations.
vec2 ggx_terms(in vec3 wi, in vec3 wo, in vec3 m, in vec2 alpha)
{
    float D  = ggx_D(m, alpha);
    float Li = ggx_lambda(wi, alpha);
    float Lo = ggx_lambda(wo, alpha);
    return vec2(D / (1.0 + Li + Lo), D / ((1.0 + Li) * max(abs(wi.z), DENOM_TOLERANCE)));
}
