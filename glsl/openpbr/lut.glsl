
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: GGX directional albedo lookup table (generated on the GPU at startup, see lut_gen.glsl)
//
// The directional albedo E(mu) = \int f(wi, wo) |cos theta_o| dwo of a GGX lobe has no closed form, so it is
// tabulated (Monte Carlo integration). It's used for the layering (the energy a gloss layer reflects isn't
// available to the layers below it), for energy compensation (the multiple scattering between microfacets that
// single-scattering GGX ignores), and by the rasterizer's split-sum environment lighting.
//
// A 3D texture of LUT_N_MU x LUT_N_R x (1 + 2 LUT_N_S) texels:
//   x axis: mu = cos(theta_i)                     (LUT_N_MU texels,  mu_k = k/(N-1))
//   y axis: roughness r (alpha = r^2)             (LUT_N_R texels,   r_k  = k/(N-1))
//   z = 0:  the 2D tables of the Schlick and F82 Fresnel terms of a GGX BRDF, integrated over the VNDF:
//           r: A(mu, r) = integral of (1 - (1 - mu_m)^5) * G2/G1    (Schlick scale)
//           g: B(mu, r) = integral of (1 - mu_m)^5 * G2/G1          (Schlick bias)
//           b: C(mu, r) = integral of mu_m (1 - mu_m)^6 * G2/G1     (F82 correction)
//   z > 0:  the dielectric (two halves of LUT_N_S slices each: eta > 1, then eta < 1, parametrized by
//           s = |eta - 1|/(eta + 1) = sqrt(F0)), single-scatter GGX with the exact dielectric Fresnel:
//           r: E_R(mu, r, eta), the reflection albedo
//           g: E_T(mu, r, eta), the transmission (refraction) albedo, in the flux convention (no eta^2 factor)
//           (a smooth dielectric has E_R + E_T = 1; a rough one loses the light that scatters more than once)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

#define LUT_N_MU 32.0
#define LUT_N_R  32.0
#define LUT_N_S  32.0

uniform highp sampler3D u_lut;

vec4 lut_texel(float mu, float r, float z)
{
    vec3 uvw;
    uvw.x = (clamp(mu, 0.0, 1.0)*(LUT_N_MU - 1.0) + 0.5) / LUT_N_MU;
    uvw.y = (clamp(r,  0.0, 1.0)*(LUT_N_R  - 1.0) + 0.5) / LUT_N_R;
    uvw.z = (z + 0.5) / (1.0 + 2.0*LUT_N_S);
    return textureLod(u_lut, uvw, 0.0);
}

// The dielectric slices: (E_R, E_T) at Fresnel coordinate s in the half for eta > 1 (half_index 0) or eta < 1 (1)
vec2 lut_dielectric(float mu, float r, float s, float half_index)
{
    return lut_texel(mu, r, 1.0 + half_index*LUT_N_S + clamp(s, 0.0, 1.0)*(LUT_N_S - 1.0)).rg;
}

// Effective isotropic roughness of an anisotropic GGX lobe
float lut_roughness(vec2 alpha) { return sqrt(sqrt(alpha.x*alpha.y)); }

// Directional albedos (E_R, E_T) of a dielectric GGX BSDF, with the specular_weight Fresnel modulation applied to the
// IOR ratio (for the transmission this is an approximation: the refraction itself keeps the unmodulated ratio)
vec2 E_dielectric_RT(float mu, vec2 alpha, float eta_ti, float xi)
{
    float s = abs(eta_ti - 1.0)/(eta_ti + 1.0);
    s = sqrt(min(xi*s*s, 1.0));
    return lut_dielectric(mu, lut_roughness(alpha), s, eta_ti >= 1.0 ? 0.0 : 1.0);
}

// Directional albedo of a dielectric GGX BRDF (the reflection only)
float E_dielectric(float mu, vec2 alpha, float eta_ti, float xi) { return E_dielectric_RT(mu, alpha, eta_ti, xi).x; }

// Directional albedo of the metallic F82-tint GGX BRDF, given F0 and the F82 coefficient b
vec3 E_metal(float mu, vec2 alpha, vec3 F0, vec3 b)
{
    vec4 t = lut_texel(mu, lut_roughness(alpha), 0.0);
    return max(F0*t.r + t.g - b*t.b, vec3(0.0));
}

// Single-scattering directional albedo of GGX with unit Fresnel
float E_ggx(float mu, vec2 alpha)
{
    vec4 t = lut_texel(mu, lut_roughness(alpha), 0.0);
    return t.r + t.g;
}

// Average albedo E_avg = 2 \int E_ggx(mu) mu dmu of GGX with unit Fresnel, as a function of the roughness r
// (polynomial fit to numerical integration, max error 1e-4)
float E_ggx_avg(float r)
{
    return 1.0 - r*r*(-0.01348 + r*(0.37687 + r*(2.91557 + r*(-4.24375 + r*1.55567))));
}

// Kulla-Conty multiple scattering compensation ("Revisiting Physically Based Shading at Imageworks", 2017) of a GGX
// conductor lobe with hemispherical average Fresnel F_avg:
//   f_ms(wi, wo) = F_ms (1 - E(mu_i)) (1 - E(mu_o)) / (pi (1 - E_avg)),  F_ms = F_avg^2 E_avg / (1 - F_avg (1 - E_avg))
// Returns the factor k of f_ms = k (1 - E(mu_o)), and the directional albedo F_ms (1 - E(mu_i)) of f_ms in albedo.
vec3 kulla_conty(float mu_i, vec2 alpha, vec3 F_avg, out vec3 albedo)
{
    float one_m_Eavg = 1.0 - E_ggx_avg(lut_roughness(alpha));
    albedo = vec3(0.0);
    if (one_m_Eavg < 1.0e-3) return vec3(0.0); // (negligible below roughness ~0.12)
    vec3 F_ms = F_avg*F_avg*(1.0 - one_m_Eavg) / (vec3(1.0) - F_avg*one_m_Eavg);
    albedo = F_ms * max(1.0 - E_ggx(mu_i, alpha), 0.0);
    return albedo / (PI*one_m_Eavg);
}
