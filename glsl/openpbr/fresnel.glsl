
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: Fresnel factors
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Exact unpolarized dielectric Fresnel reflectance.
//   mui    = magnitude of the cosine of the incident ray angle to the (micro)normal
//   eta_ti = ratio n_t/n_i of the IOR of the transmitted hemisphere to the IOR of the incident hemisphere
float FresnelDielectricReflectance(float mui, float eta_ti)
{
    float c = mui;
    float g2 = sqr(eta_ti) + sqr(c) - 1.0;
    if (g2 <= 0.0) return 1.0; // TIR
    float g = sqrt(g2);
    return 0.5 * sqr((g - c)/(g + c)) * (1.0 + sqr(((g + c)*c - 1.0)/((g - c)*c + 1.0)));
}

// Modulated IOR ratio (spec Eq. modulated_ior), scaling the normal incidence Fresnel by xi = specular_weight.
float ModulatedIORRatio(float eta_ti, float xi)
{
    float F0 = sqr((1.0 - eta_ti)/(1.0 + eta_ti));
    float eps = sign(eta_ti - 1.0) * sqrt(min(xi*F0, 1.0));
    return (1.0 + eps) / max(1.0 - eps, DENOM_TOLERANCE);
}

// Dielectric Fresnel reflectance with the specular_weight modulation of OpenPBR v1.2
// (PR #247, https://github.com/AcademySoftwareFoundation/OpenPBR/pull/247):
// the modulation alters only the Fresnel factor, never the refraction direction (which uses the unmodified eta_ti).
// In the TIR-capable case the Stokes relation is used to keep the reflectance reciprocal, with TIR outside the original cone.
float FresnelDielectricReflectanceModulated(float mui, float eta_ti, float xi)
{
    if (xi == 1.0) return FresnelDielectricReflectance(mui, eta_ti);
    float eta_p = ModulatedIORRatio(eta_ti, xi);
    if (eta_ti >= 1.0)
        return FresnelDielectricReflectance(mui, eta_p);
    // TIR possible: check TIR with the *unmodified* ratio
    float mu_t2 = 1.0 - (1.0 - sqr(mui))/sqr(eta_ti);
    if (mu_t2 <= 0.0) return 1.0;
    return FresnelDielectricReflectance(sqrt(mu_t2), 1.0/eta_p);
}

vec3 FresnelSchlick(in vec3 F0, float mu)
{
    float m = clamp(1.0 - mu, 0.0, 1.0);
    float m2 = m*m;
    return F0 + (vec3(1.0) - F0) * (m2*m2*m);
}

// F82-tint coefficient b (spec Eq. f82_b_coeff), with Cs the edge tint.
vec3 F82TintCoeff(in vec3 F0, in vec3 Cs)
{
    const float mu_bar = 1.0/7.0;
    const float denom = mu_bar * 0.39656945; // mu_bar * (1 - mu_bar)^6
    vec3 Fs_bar = FresnelSchlick(F0, mu_bar);
    return Fs_bar * (vec3(1.0) - Cs) / denom;
}

// Metallic F82-tint Fresnel, non-negative (PR #256), with the specular_weight factor applied by the caller.
vec3 FresnelF82(in vec3 F0, in vec3 b, float mu)
{
    float m = clamp(1.0 - mu, 0.0, 1.0);
    float m6 = sqr(m*m*m);
    return max(FresnelSchlick(F0, mu) - b * mu * m6, vec3(0.0));
}

// Hemispherical average of the dielectric Fresnel factor (fit by d'Eon), for eta > 1 and eta < 1
float E_F_fit(float eta)
{
    return log((10893.0*eta - 1438.2)/(-774.4*sqr(eta) + 10212.0*eta + 1.0));
}

float DielectricFresnelAvg(float eta)
{
    if (abs(eta - 1.0) < IOR_EPSILON) return 0.0;
    if (eta > 1.0) return clamp(E_F_fit(eta), 0.0, 1.0);
    return clamp(1.0 - sqr(eta)*(1.0 - E_F_fit(1.0/eta)), 0.0, 1.0);
}
