
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: the OpenPBR v1.2 BSDF as a mixture of lobes (spec section "Reduction to a mixture of lobes")
//
// openpbr_prepare() computes, once per shading point, the lobe weights, the derived lobe parameters and the lobe
// sampling probabilities (in global variables, so that nothing is copied around).
// openpbr_eval() then evaluates the whole BSDF and the total (one-sample MIS) sampling PDF for any direction pair.
// All directions are in the local frame of the base shading normal, with z pointing to the exterior of the object
// (or, in thin-walled mode, towards the incident ray).
//
// Layering (spec sections "Formalism" and "Reduction to a mixture of lobes"): a layer passes on to the layers below
// it the energy it doesn't reflect, 1 - E(mu_i), where E is its directional albedo at the incident direction
// ("albedo scaling"). So, with F, C, M, T and S the fuzz, coat, metalness, transmission and subsurface weights:
//
//   f      = F f_fuzz + (1 - F E_fuzz) [ C f_coat + mix(1, A_coat Delta (1 - E_coat), C) f_base ]
//   f_base = M f_metal + (1 - M) [ f_R + (T c_T + (1 - T) S) f_T + (1 - E_R)(1 - T)(1 - S) f_diffuse ]
//
// where A_coat is the coat's transmittance along the path in and out, Delta the coat darkening, f_R and f_T the
// dielectric reflection and transmission (E_R the albedo of f_R), and c_T = transmission_color if the transmission has
// no depth (otherwise the medium colors the light). The colors are in the lobes: fuzz_color in f_fuzz, specular_color
// in f_R, base_weight base_color in f_diffuse. (Thin-walled, the subsurface is a diffuse transmission lobe instead.)
// openpbr_prepare() computes the weights: cl_w_fuzz, cl_w_coat, and those of the base lobes (cl_w_metal, cl_w_dR,
// cl_w_dT, cl_c_*) relative to the base attenuation B, the factor of f_base (see openpbr_base_attenuation).
//
// Lobes:
//   fuzz      - Zeltner LTC sheen                                      (exterior reflection)
//   coat      - GGX dielectric reflection, in the coat normal frame    (exterior reflection)
//   metal     - GGX F82-tint conductor, with haze and retroreflection, and Kulla-Conty multiple scattering
//               (exterior reflection)
//   dielectric- GGX dielectric reflection + transmission (refraction, or straight-through when thin-walled);
//               the haze and the retroreflection affect only the reflection (as in the reference nodedef, where
//               they're mixed into the reflection layer over the substrate); transmission into the translucent volume
//               and into the subsurface volume share this lobe (as both enter the interior via the same interface)
//   diffuse   - EON (glossy-diffuse base, plus thin-walled subsurface reflection)
//   diffuseT  - EON flipped into the lower hemisphere (thin-walled subsurface transmission; and with the diffuse
//               subsurface boundary, the entry into the subsurface medium)
//
// The subsurface boundary. In the model, the subsurface medium is bounded by the dielectric interface, so light enters
// and leaves it by the rough refraction of the dielectric lobe, and is partly reflected back in each time it reaches
// the boundary from inside. The spec also allows "the boundary BSDF approximated via a diffuse lobe, for efficiency
// and improved convergence" (with a mapping of subsurface_color to the medium's albedo designed for it). With
// cl_sss_diffuse, the pathtracer does that (Render panel, Subsurface boundary): light not reflected by the dielectric
// (1 - E_R) enters through a diffuse transmission lobe, and a walk that reaches the boundary leaves through a
// Lambertian one (cl_diffuse_exit). The light reaching the boundary of a dense medium from inside is close to
// isotropic, so its exit through the rough interface is close to Lambertian on average; but each path's exit is a
// refraction of the direction it arrived in, a narrow lobe, and a small bright light (the sun) seen through it is a
// caustic: the noise of the exact boundary.
//
// Null boundaries. An index-matched base (specular_ior = 1, see cl_matched) doesn't refract: its transmission is a
// delta distribution, straight through. No light sample can be in a delta lobe, so the light seen through such a
// surface (the sun behind an object of IOR 1, or the light that reaches a volume inside one) would come only from the
// paths that happen to hit it: a caustic. Where the pathtracer allows it (cl_null_enabled), the delta transmission is
// instead taken out of the closure, as a "null" event: the surface lets a path through unchanged with the probability
// cl_p_null (its throughput times cl_T_null/cl_p_null), and a shadow ray with the attenuation cl_T_null, the delta's
// weight. The rest of the closure (the reflection, the other lobes) is sampled and evaluated as usual, for the paths
// that don't pass (their throughput times 1/(1 - cl_p_null)). It's the null-scattering of volume rendering, at a
// surface; see the pathtracer's PT_PROBE.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const float AMBIENT_IOR = 1.0;

// ---- per-shading-point state ----
bool  cl_inside;            // incident ray is inside the dielectric (bulk mode only)
bool  cl_thin;              // thin-walled mode
bool  cl_sss_diffuse = false;  // the subsurface has the diffuse boundary (set by the caller, see above)
bool  cl_diffuse_exit = false; // inside a subsurface medium with the diffuse boundary: the boundary is Lambertian
vec3  cl_f_sss;             // the diffuse boundary's entry lobe's part of the last openpbr_eval (it enters the
                            // subsurface medium, the dielectric transmission the translucent one)
vec3  cl_f_coat, cl_f_spec; // ... the coat's reflection, and the base's single-scattering specular reflection (metal
                            // and dielectric): the glossy lobes, which the rasterizer lights by the sun's disk
mat3  cl_toCoat;            // rotation from the base local frame to the coat local frame
float cl_lambda;            // wavelength (nm) for dispersion and thin-film (hero wavelength in the pathtracer)

// sampling probabilities
float cl_p_fuzz, cl_p_coat, cl_p_metal, cl_p_diel, cl_p_diff, cl_p_diffT;
// Light-aware lobe selection (see openpbr_light_aware; the pathtracer sets these before openpbr_prepare, elsewhere
// they stay off): the angle (radians) by which the mirror direction of the incident ray about the base's shading
// normal (cl_light_gap_base) and about the coat's (cl_light_gap_coat) misses a light that a narrow reflection lobe sees
// only by its own sampling (the light box, the sun's disk, the bright parts of the environment): 0 where it sees one
float cl_light_gap_base = 1.0e9, cl_light_gap_coat = 1.0e9;

// lobe weights / coefficients
vec3  cl_w_fuzz;            // F * fuzz_color * E_fuzz(mu_i)
vec3  cl_w_coat;            // fuzz-attenuated C
vec3  cl_w_metal;           // M (base-relative)
vec3  cl_w_dR, cl_w_dT;     // dielectric reflection and transmission weights (base-relative)
vec3  cl_c_ss, cl_c_ms;     // diffuse EON coefficients (base-relative)
vec3  cl_cT_ss, cl_cT_ms;   // diffuse transmission EON coefficients (base-relative)
float cl_aR, cl_aT;         // luminances of the dielectric reflection/transmission weights (reflect/refract choice)
float cl_retro_diel;        // probability of choosing the retroreflective sub-lobe when sampling the dielectric
float cl_haze_diel;         // probability of choosing the haze sub-lobe (reflection only), given the non-retro part
float cl_T_scale;           // scale of the dielectric transmission for the haze (see openpbr_haze_T_scale)
float cl_sR, cl_sT;         // energy compensation of the dielectric reflection and transmission (openpbr_diel_compensation)
float cl_E_T;               // compensated albedo of the dielectric transmission at wi (for the rasterizer)
vec3  cl_kc_core, cl_kc_haze; // Kulla-Conty factors of the metal core and haze lobes: f_ms = k (1 - E(mu_o))
float cl_q_ms;              // probability of sampling the multiple scattering part of the metal lobe
vec3  cl_E_ms;              // directional albedo of the metal's multiple scattering at wi
vec3  cl_albedo;            // estimated directional albedo of the whole closure at wi (for the denoiser)
vec3  cl_albedo_T;          // its part transmitted by the dielectric (into the bulk, or through a thin wall), from outside

// attenuation of the base by the outer layers: B(wo) = B_fuzz * lerp(1, coat_color^(0.5(1/mu_ti + 1/mu_to)) * B_coat, C)
float cl_B_fuzz;
vec3  cl_B_coat;
float cl_C;
vec3  cl_coat_color;
float cl_inv_mu_ti_coat;

// lobe shapes
vec2  cl_a_spec, cl_a_haze, cl_a_coat;
float cl_haze, cl_retro;
float cl_eta;               // n_b / n_e for the base dielectric Fresnel factor (including the coat, spec Eq. specular_ior_ratio)
float cl_eta_geom;          // n_b / n_a, determining the refraction direction (a parallel coat does not alter it)
bool  cl_matched;           // the base is index-matched (n_b = n_a): its transmission passes straight through (see
                            // openpbr_prepare)
bool  cl_null_enabled = false; // whether a delta transmission may be a null event (set by the caller, see above)
bool  cl_null;              // the closure has a null event: the probability of a path's passing, and the weight
float cl_p_null;            //   of what passes (in the shadow rays' attenuation, and the paths' throughput times
vec3  cl_T_null;            //   cl_T_null/cl_p_null)
float cl_xi;                // specular_weight
vec3  cl_tint;              // specular_color
vec3  cl_F0m, cl_bm;        // metal F82-tint colors
float cl_metal_scale;       // min(specular_weight, 1)
float cl_eta_coat;
float cl_r_diff, cl_r_fuzz;
vec3  cl_E_spec;            // dielectric reflection albedo at wi (for layering), as a color (monochrome)

// thin-film
float cl_film_w, cl_film_d, cl_film_n1, cl_film_n2;
vec3  cl_film_nm, cl_film_km;

// emission
vec3  cl_emission;          // exiting radiance (in nits, before the renderer's photometric scale)

/////////////////////////////////////////////////////////////////////////
// Helpers
/////////////////////////////////////////////////////////////////////////

// IOR of the base dielectric at the given wavelength (Cauchy formula from the Abbe number, spec Translucent section)
float openpbr_specular_ior(float lambda_nm)
{
    float nd = M.specular_ior;
    if (M.transmission_dispersion_scale <= 0.0) return nd;
    const float lambda_C = 656.3, lambda_d = 587.6, lambda_F = 486.1;
    const float invFC2 = 1.0/(1.0/(lambda_F*lambda_F) - 1.0/(lambda_C*lambda_C));
    float Vd = M.transmission_dispersion_abbe_number / max(M.transmission_dispersion_scale, 1.0e-6);
    float B = (nd - 1.0) * invFC2 / max(Vd, DENOM_TOLERANCE);
    float A = nd - B/(lambda_d*lambda_d);
    return A + B/(lambda_nm*lambda_nm);
}

// The attenuation of light that leaves the base (from inside the dielectric bulk) at the cosine mu, by the outer
// layers: the fuzz, and the coat's absorption and reflection
vec3 openpbr_exit_attenuation(float mu)
{
    vec3 B = vec3(1.0 - M.fuzz_weight*fuzz_albedo(mu, cl_r_fuzz));
    float C = M.coat_weight;
    if (C > 0.0)
    {
        float E_c = E_dielectric(mu, cl_a_coat, cl_eta_coat, 1.0);
        float mu_t = sqrt(max(1.0 - (1.0 - mu*mu)/sqr(cl_eta_coat), 1.0e-4));
        B *= mix(vec3(1.0), pow(max(M.coat_color, vec3(1.0e-6)), vec3(0.5/mu_t)) * (1.0 - E_c), C);
    }
    return B;
}

// Base attenuation by the coat absorption, for an exit direction with cosine mu_o (w.r.t. the base normal)
vec3 openpbr_base_attenuation(float mu_o)
{
    if (cl_inside) return vec3(1.0);
    vec3 B = vec3(cl_B_fuzz);
    if (cl_C > 0.0)
    {
        float mu_to = sqrt(max(1.0 - (1.0 - mu_o*mu_o)/sqr(cl_eta_coat), 1.0e-4));
        vec3 T = pow(max(cl_coat_color, vec3(1.0e-6)), vec3(0.5*(cl_inv_mu_ti_coat + 1.0/mu_to)));
        B *= mix(vec3(1.0), T * cl_B_coat, cl_C);
    }
    return B;
}

// Dielectric Fresnel factor for a ray incident on the base interface at micro-cosine mu, from the side given.
// Geometric TIR (determined by the refraction IOR ratio) forces total reflection.
float openpbr_dielectric_F(float mu, bool from_inside)
{
    float eta_g = from_inside ? 1.0/cl_eta_geom : cl_eta_geom;
    if (!cl_matched && eta_g < 1.0 && 1.0 - (1.0 - mu*mu)/(eta_g*eta_g) <= 0.0) return 1.0;
    float eta_ti = from_inside ? 1.0/cl_eta : cl_eta;
    if (abs(eta_ti - 1.0) < IOR_EPSILON) return 0.0;
    return FresnelDielectricReflectanceModulated(mu, eta_ti, cl_xi);
}

// Probability of choosing reflection rather than transmission when sampling the dielectric lobe at a micronormal
// with reflection Fresnel factor F (consistent in sampling and evaluation)
float openpbr_reflect_prob(float F)
{
    float r = F*cl_aR, t = (1.0 - F)*cl_aT;
    return (r + t > 0.0) ? r/(r + t) : 1.0;
}

// Light-aware lobe selection (pathtracer). A narrow reflection lobe (a smooth or nearly smooth coat, or the gloss of a
// plastic) is lit by a light through its highlight, the light's mirror image, which only the BSDF's own sampling
// finds: a light sample lands in a lobe narrower than the light with a probability of about the ratio of their solid
// angles. Chosen in proportion to its albedo (a coat's 4-5% of the paths), the highlight converges as a caustic does,
// from few heavily weighted paths, which the denoiser takes for fireflies for a long time. So where the lobe's mirror
// direction sees such a light, within twice the lobe's alpha (cl_light_gap_*: decided per vertex, before sampling, so
// that the sampling and the evaluation of its density agree, and the estimator stays unbiased), the narrow reflection
// lobes are chosen at least LIGHT_AWARE_P of the time, the other lobes in proportion to their albedos with the rest.
// Elsewhere nothing changes. Wider lobes find the light box by light sampling, combined by MIS. On the car paint (a
// coat of roughness 0.02) under the light box, the variance per sample of its highlights fell to 0.16 of what it was,
// and the whole image's to 0.48 (its mean unchanged, to 0.001%). Only where the closure transmits nothing: the light
// that glass and subsurface media transmit (a caustic under the light box, a random walk) is the heavy-tailed part of
// their pixels, and the paths it lost were worth more than the cleaner highlight (smooth water's highlights: 1.2 times
// the variance, when reflection was chosen half of the time rather than its Fresnel's 2%).
const float LIGHT_AWARE_P = 0.5;
const float LIGHT_AWARE_MAX_ALPHA = 0.03; // (roughness 0.17)
void openpbr_light_aware()
{
    if (cl_aT > 0.0 || cl_p_diffT > 0.0) return;
    float aB = max(cl_a_spec.x, cl_a_spec.y), aC = max(cl_a_coat.x, cl_a_coat.y);
    bool lb = aB <= LIGHT_AWARE_MAX_ALPHA && cl_light_gap_base <= 2.0*aB;
    bool lc = cl_p_coat > 0.0 && aC <= LIGHT_AWARE_MAX_ALPHA && cl_light_gap_coat <= 2.0*aC;
    float pb = (lb ? cl_p_metal + cl_p_diel : 0.0) + (lc ? cl_p_coat : 0.0);
    if (pb > 0.0 && pb < LIGHT_AWARE_P)
    {
        float kb = LIGHT_AWARE_P/pb, ko = (1.0 - LIGHT_AWARE_P)/(1.0 - pb);
        cl_p_fuzz *= ko; cl_p_diff *= ko; cl_p_diffT *= ko;
        cl_p_coat  *= lc ? kb : ko;
        cl_p_metal *= lb ? kb : ko;
        cl_p_diel  *= lb ? kb : ko;
    }
}

// With haze, the dielectric reflection is mix(core lobe, haze lobe, haze) (dielectric_reflection_with_haze in the
// nodedef), layered over the transmission, which keeps the core roughness: so the transmission is attenuated by
// 1 - E_R of the hazy reflection. Our transmission is the core lobe's microfacet BTDF, whose (1 - F) already
// accounts for 1 - E_R of the core reflection, so it's rescaled by (1 - E_R,mix)/(1 - E_R,core). Without this,
// R + T exceeds 1 near TIR, where the rough haze lobe reflects much more than the core (furnace: 1.15).
// The denominator is bounded (where the core reflects nearly everything, the transmission is then slightly dim).
float openpbr_haze_T_scale(float E_core, float E_mix)
{
    return (1.0 - E_mix) / max(1.0 - E_core, 0.05);
}

// Energy compensation of the rough dielectric. Single-scattering GGX ignores the light that scatters between
// microfacets more than once, which a real rough interface reflects or transmits: its directional albedo
// E_R + E_T is below 1 (by 10-35% at roughness 0.5), so rough glass, crossed at several interfaces, darkens.
// As in Cycles (after Turquin, "Practical multiple scattering compensation for microfacet models", 2019), the
// missing energy is restored by scaling the lobe, which keeps its shape: the transmission by 1/E, with
// E = E_R + E_T the albedo of the whole lobe. The reflection also scales by 1/E where the base below it is
// transmissive (fraction wT), but not where it's opaque: there the albedo-scaling layering already gives the base
// below the gloss the energy 1 - E_R (so a white glossy-diffuse material keeps an albedo of exactly 1):
//   sR = 1 + wT (1/E - 1),  sT = 1/E   =>   sR E_R + wT sT E_T + (1 - wT)(1 - E_R) = 1 for a white base.
// (The scale depends on wi only, so it isn't reciprocal, but it's exact in the white furnace, and sampling and
// evaluation scale alike.)
void openpbr_diel_compensation(float E_R, float E_T, float wT)
{
    float E = E_R + E_T;
    cl_sT = 1.0/max(E, 0.1);
    cl_sR = 1.0 + wT*(cl_sT - 1.0);
    cl_E_T = cl_sT*E_T;
}

// Thin-film reflectance over the dielectric (k = 0) or metallic (k = 1) substrate
vec3 openpbr_film_R(float mu, int k)
{
    vec2 n3 = vec2(openpbr_specular_ior(cl_lambda), 0.0);
#ifdef PATHTRACER
    if (k == 1) n3 = conductor_ior_at_wavelength(cl_film_nm, cl_film_km, cl_lambda);
    return vec3(thin_film_R(mu, cl_film_n1, cl_film_n2, n3, cl_film_d, cl_lambda));
#else
    // rasterizer: evaluate at representative wavelengths of the RGB primaries
    const vec3 LAMBDA_RGB = vec3(630.0, 532.0, 465.0);
    vec3 R;
    for (int c = 0; c < 3; ++c)
    {
        float lam = LAMBDA_RGB[c];
        vec2 n3c = (k == 1) ? vec2(cl_film_nm[c], cl_film_km[c]) : vec2(openpbr_specular_ior(lam), 0.0);
        R[c] = thin_film_R(mu, cl_film_n1, cl_film_n2, n3c, cl_film_d, lam);
    }
    return R;
#endif
}

// GGX terms (see ggx_terms) of the base specular core lobe in .xy, and of its haze lobe in .zw
vec4 openpbr_ggx(in vec3 wi, in vec3 wo, in vec3 m)
{
    vec2 c = ggx_terms(wi, wo, m, cl_a_spec);
    return vec4(c, cl_haze > 0.0 ? ggx_terms(wi, wo, m, cl_a_haze) : c);
}

/////////////////////////////////////////////////////////////////////////
// Preparation of the closure at a shading point
/////////////////////////////////////////////////////////////////////////

void openpbr_prepare(in vec3 wi, bool inside)
{
    cl_inside = inside;
    cl_thin   = M.geometry_thin_walled;

    float F = M.fuzz_weight;
    float C = M.coat_weight;
    float Mt = M.base_metalness;
    float T = M.transmission_weight;
    float S = M.subsurface_weight;
    float mu = clamp(abs(wi.z), 1.0e-4, 1.0);

    // ---- base specular lobe shapes (with coat roughening, spec section Coat/Roughening)
    float r_core = coat_roughened(M.specular_roughness, M.coat_roughness, C);
    float r_haze = coat_roughened(mix(M.specular_roughness, 1.0, M.specular_haze_spread), M.coat_roughness, C);
    cl_a_spec = ggx_alpha(r_core, M.specular_roughness_anisotropy);
    cl_a_haze = ggx_alpha(r_haze, M.specular_roughness_anisotropy);
    cl_haze   = M.specular_haze;
    cl_retro  = M.specular_retroreflectivity;
    cl_a_coat = ggx_alpha(M.coat_roughness, M.coat_roughness_anisotropy);

    // ---- IOR ratios
    float n_b = openpbr_specular_ior(cl_lambda);
    float eta_bc = n_b / M.coat_ior;
    if (eta_bc < 1.0) eta_bc = 1.0/eta_bc; // coat TIR fix (spec Eq. specular_ior_ratio_with_tir_fix)
    cl_eta      = mix(n_b/AMBIENT_IOR, eta_bc, C);
    cl_eta_geom = n_b/AMBIENT_IOR;
    // An index-matched base (specular_ior = 1) doesn't refract: whatever its roughness, the light it transmits goes
    // straight through (the microfacets are invisible), so its transmission is a delta distribution. The refraction's
    // generalized half vector -(n_i wi + n_o wo) vanishes there, so the transmission is instead sampled and evaluated
    // as the mirror image of a smooth (MIN_ALPHA) reflection, as the thin-walled one is, and chosen over the reflection
    // by the Fresnel factor of the shading normal, not of a microfacet (in sampling and evaluation alike). (Under a coat
    // the base still reflects, with the coat-relative IOR.)
    cl_matched = abs(cl_eta_geom - 1.0) < MATCHED_IOR;
    cl_eta_coat = M.coat_ior/AMBIENT_IOR;
    cl_xi       = M.specular_weight;
    cl_tint     = M.specular_color;

    // ---- metal Fresnel colors, boosted by specular_weight > 1 (PR #316)
    float k = max(cl_xi, 1.0);
    cl_F0m = min(k * M.base_weight * M.base_color, vec3(1.0));
    vec3 Cs = min(k * M.specular_color, vec3(1.0));
    cl_bm = F82TintCoeff(cl_F0m, Cs);
    cl_metal_scale = min(cl_xi, 1.0);

    // ---- thin film (between the coat and the base)
    cl_film_w  = M.thin_film_weight;
    cl_film_d  = M.thin_film_thickness * 1000.0; // um -> nm
    cl_film_n2 = M.thin_film_ior;
    cl_film_n1 = mix(AMBIENT_IOR, M.coat_ior, C);
    if (cl_film_w > 0.0) GulbrandsenMapping(cl_F0m, Cs, cl_film_nm, cl_film_km);

    cl_r_diff = M.base_diffuse_roughness;
    cl_r_fuzz = M.fuzz_roughness;

    cl_p_fuzz = cl_p_coat = cl_p_metal = cl_p_diel = cl_p_diff = cl_p_diffT = 0.0;
    cl_w_fuzz = cl_w_coat = cl_w_metal = cl_w_dR = cl_w_dT = vec3(0.0);
    cl_c_ss = cl_c_ms = cl_cT_ss = cl_cT_ms = vec3(0.0);
    cl_retro_diel = 0.0;
    cl_haze_diel = 0.0;
    cl_T_scale = 1.0;
    cl_sR = cl_sT = 1.0;
    cl_E_T = 0.0;
    cl_kc_core = cl_kc_haze = vec3(0.0);
    cl_q_ms = 0.0;
    cl_E_ms = vec3(0.0);
    cl_albedo = vec3(1.0);
    cl_albedo_T = vec3(0.0);
    cl_emission = vec3(0.0);
    cl_E_spec = vec3(0.0);
    cl_null = false;
    cl_p_null = 0.0;
    cl_T_null = vec3(0.0);
    // (a delta transmission can be a null event if the thin film doesn't change it: the film's reflectance is
    // computed only in openpbr_eval)
    bool null_ok = cl_null_enabled && cl_matched && !cl_thin && cl_film_w <= 0.0;

    if (cl_inside)
    {
        // Inside the dielectric bulk only the base interface is seen (from below). The light exiting through it
        // is attenuated by the outer coat and fuzz layers; we approximate this at the internal angle.
        cl_B_fuzz = 1.0; cl_C = 0.0; // (openpbr_base_attenuation() is not used inside)
        // (a walk in the subsurface medium with the diffuse boundary leaves it through a Lambertian lobe, attenuated
        // at the exit angle: see openpbr_eval and openpbr_sample)
        if (cl_diffuse_exit) { cl_p_diffT = 1.0; return; }
        vec3 B_out = openpbr_exit_attenuation(mu);
        cl_w_dR = cl_tint;
        cl_w_dT = B_out;
        cl_aR = luminance_rec709(cl_w_dR);
        cl_aT = luminance_rec709(cl_w_dT);
        cl_p_diel = 1.0;
        vec2 E_core = E_dielectric_RT(mu, cl_a_spec, 1.0/cl_eta, cl_xi);
        // (index-matched: the transmission is the straight-through lobe, of albedo 1 - F at the shading normal)
        if (cl_matched) E_core.y = 1.0 - openpbr_dielectric_F(mu, true);
        float E_in = E_core.x;
        if (cl_haze > 0.0)
        {
            E_in = mix(E_core.x, E_dielectric(mu, cl_a_haze, 1.0/cl_eta, cl_xi), cl_haze);
            cl_T_scale = openpbr_haze_T_scale(E_core.x, E_in);
        }
        // (inside, the base is all transmissive: reflection and transmission scale alike)
        openpbr_diel_compensation(E_in, cl_T_scale*E_core.y, 1.0);
        if (null_ok)
        {
            // the null event (see above): the straight-through transmission out, against the internal reflection
            cl_T_null = cl_w_dT*(cl_T_scale*cl_sT*E_core.y);
            cl_w_dT = vec3(0.0);
            cl_aT = 0.0;
            float aN = luminance_rec709(cl_T_null), aR = cl_aR*cl_sR*E_in;
            cl_null = aN > 0.0;
            cl_p_null = cl_null ? aN/(aN + aR) : 0.0;
        }
        if (cl_haze > 0.0)
        {
            float aRe = cl_aR*E_in, aTe = cl_aT*(1.0 - E_in);
            cl_haze_diel = (aRe + aTe > 0.0) ? cl_haze * aRe/(aRe + aTe) : 0.0;
        }
        cl_aR *= cl_sR;
        cl_aT *= cl_T_scale*cl_sT; // (the reflect/refract choice follows the scaled lobes)
        return;
    }

    // ---- fuzz layer
    float E_fuzz = (F > 0.0) ? fuzz_albedo(mu, cl_r_fuzz) : 0.0;
    cl_w_fuzz = F * M.fuzz_color * E_fuzz;
    cl_B_fuzz = mix(1.0, 1.0 - E_fuzz, F);

    // ---- coat layer
    cl_C = C;
    cl_coat_color = M.coat_color;
    float E_coat = 0.0;
    if (C > 0.0)
    {
        vec3 wic = cl_toCoat * wi;
        float mu_c = clamp(wic.z, 1.0e-4, 1.0);
        E_coat = E_dielectric(mu_c, cl_a_coat, cl_eta_coat, 1.0);
        cl_w_coat = vec3(cl_B_fuzz * C);

        // coat darkening (spec section Coat/Darkening, PR #253 including the coat absorption)
        vec3 Delta = vec3(1.0);
        if (M.coat_darkening > 0.0)
        {
            float EF = DielectricFresnelAvg(M.coat_ior);
            float Kr = 1.0 - (1.0 - EF)/sqr(M.coat_ior);
            float Ks = FresnelDielectricReflectance(mu, M.coat_ior);
            float F0_s = FresnelDielectricReflectance(1.0, mix(n_b, n_b/M.coat_ior, C));
            float Fs = clamp(cl_xi * F0_s, 0.0, 1.0);
            float rd = mix(1.0, M.specular_roughness, Fs);
            float rb = mix(rd, M.specular_roughness, Mt);
            float K = mix(Ks, Kr, rb);
            vec3 base_col = M.base_weight * M.base_color;
            vec3 E_dielec = mix(mix(base_col, M.subsurface_color, S), vec3(1.0 - F0_s), T);
            vec3 E_met    = clamp(base_col * cl_xi, 0.0, 1.0);
            vec3 E_base   = mix(E_dielec, E_met, Mt);
            vec3 D = max(1.0 - K, 0.0) / (vec3(1.0) - E_base*K*M.coat_color);
            Delta = mix(vec3(1.0), D, M.coat_darkening);
        }
        cl_B_coat = Delta * (1.0 - E_coat);
        float mu_ti = sqrt(max(1.0 - (1.0 - mu*mu)/sqr(cl_eta_coat), 1.0e-4));
        cl_inv_mu_ti_coat = 1.0/mu_ti;
    }
    else
    {
        cl_B_coat = vec3(1.0);
        cl_inv_mu_ti_coat = 1.0;
    }

    // ---- emission (spec section Emission, with the coat transmittance along the exit direction)
    if (M.emission_weight > 0.0)
    {
        vec3 Tc = pow(max(M.coat_color, vec3(1.0e-6)), vec3(0.5*cl_inv_mu_ti_coat));
        cl_emission = mix(vec3(1.0), Tc, C) * M.emission_weight * M.emission_luminance * M.emission_color;
    }

    // ---- base substrate (lobe weights relative to the base attenuation B)
    cl_w_metal = vec3(Mt);
    float E_R = 0.0;
    vec2 E_core = vec2(0.0, 1.0); // (E_R, E_T) of the core lobe
    if (cl_xi > 0.0 && abs(cl_eta - 1.0) >= IOR_EPSILON)
    {
        E_core = E_dielectric_RT(mu, cl_a_spec, cl_eta, cl_xi);
        E_R = (cl_haze > 0.0) ? mix(E_core.x, E_dielectric(mu, cl_a_haze, cl_eta, cl_xi), cl_haze) : E_core.x;
        if (cl_haze > 0.0) cl_T_scale = openpbr_haze_T_scale(E_core.x, E_R);
    }
    else E_core.y = E_dielectric_RT(mu, cl_a_spec, 1.0, 1.0).y; // (an index-matched base: the refraction alone)
    cl_E_spec = vec3(E_R);
    float wD = 1.0 - Mt;
    cl_w_dR = wD * cl_tint;
    vec3 tintT = (M.transmission_depth == 0.0 || cl_thin) ? M.transmission_color : vec3(1.0);
    vec3 below = vec3(wD * (1.0 - E_R)); // the base below the gloss, albedo-scaled by the *untinted* reflection (PR #330)
    vec3 rho_ms_white = EON_rho_ms(vec3(1.0), cl_r_diff);
    if (!cl_thin)
    {
        // translucent base and subsurface both enter the interior through the refracting interface (or the
        // subsurface through its diffuse boundary, as a diffuse transmission lobe under the gloss: the light the
        // dielectric doesn't reflect, white, since the color comes from the medium)
        if (cl_sss_diffuse)
        {
            cl_w_dT  = wD * T*tintT;
            cl_cT_ss = below * (1.0 - T)*S;
            cl_cT_ms = below * (1.0 - T)*S * rho_ms_white;
        }
        else cl_w_dT = wD * (T*tintT + vec3((1.0 - T)*S));
        cl_c_ss = below * (1.0 - T)*(1.0 - S) * M.base_weight * M.base_color;
        cl_c_ms = below * (1.0 - T)*(1.0 - S) * M.base_weight * EON_rho_ms(M.base_color, cl_r_diff);
    }
    else
    {
        // thin-walled: straight-through transmission, and the subsurface sheet as diffuse reflection + transmission
        // (spec Eq. thin_wall_subsurface, with subsurface_color applied once, PR #321)
        float g = M.subsurface_scatter_anisotropy;
        cl_w_dT = wD * T * tintT;
        vec3 sR = (1.0 - T)*S * 0.5*(1.0 - g) * M.subsurface_color;
        vec3 sT = (1.0 - T)*S * 0.5*(1.0 + g) * M.subsurface_color;
        cl_c_ss  = below * ((1.0 - T)*(1.0 - S) * M.base_weight * M.base_color + sR);
        cl_c_ms  = below * ((1.0 - T)*(1.0 - S) * M.base_weight * EON_rho_ms(M.base_color, cl_r_diff) + sR*rho_ms_white);
        cl_cT_ss = below * sT;
        cl_cT_ms = below * sT * rho_ms_white;
    }
    // energy compensation of the dielectric lobe (the thin-walled transmission is the reflection lobe mirrored, so
    // the albedo of the whole lobe is that of GGX with unit Fresnel)
    float wT = (cl_thin || cl_sss_diffuse) ? T : T + (1.0 - T)*S;
    float E_Tc = cl_matched ? 1.0 - openpbr_dielectric_F(mu, false)
               : cl_thin ? max(E_ggx(mu, cl_a_spec) - E_core.x, 0.0) : E_core.y;
    if (wD > 0.0 && wT > 0.0) openpbr_diel_compensation(E_R, cl_T_scale*E_Tc, wT);
    // The null event (see above), if the delta transmission leads into the translucent medium only. (With the
    // dielectric subsurface boundary, it also leads into the subsurface medium, which isn't given null boundaries:
    // the light samples that they bring inside a medium (see the pathtracer's med_null) would cost a shadow ray at
    // every step of its long walks.)
    vec3 T_null_rel = vec3(0.0);
    if (null_ok && (cl_sss_diffuse || (1.0 - T)*S <= 0.0))
    {
        T_null_rel = cl_w_dT*(cl_T_scale*cl_sT*E_Tc);
        cl_w_dT = vec3(0.0);
    }
    cl_aR = luminance_rec709(cl_w_dR) * cl_sR;
    cl_aT = luminance_rec709(cl_w_dT) * cl_sT;
    // (for the albedo AOV: the transmission into the bulk colored by the medium it enters, so that the AOV has the
    // medium's texture, e.g. the veins of a marble's subsurface_color)
    vec3 w_dT_aov = cl_thin ? cl_w_dT : wD * (T*M.transmission_color + (1.0 - T)*S*M.subsurface_color);

    // ---- lobe sampling probabilities, proportional to the estimated lobe albedos
    vec3 Bref = openpbr_base_attenuation(mu);
    float E_F = E_FON(mu, cl_r_diff);
    float a_fuzz  = luminance_rec709(cl_w_fuzz);
    float a_coat  = luminance_rec709(cl_w_coat) * E_coat;
    float a_metal = 0.0;
    vec3 E_metal_all = vec3(0.0);
    if (Mt > 0.0)
    {
        // Kulla-Conty multiple scattering, with the hemispherical average of the F82-tint Fresnel:
        //   F_avg = 2 \int F(mu) mu dmu = F0 + (1 - F0)/21 - b/126
        vec3 F_avg = clamp(cl_F0m + (vec3(1.0) - cl_F0m)/21.0 - cl_bm/126.0, 0.0, 1.0);
        vec3 E_ms, E_ms_haze;
        cl_kc_core = kulla_conty(mu, cl_a_spec, F_avg, E_ms);
        cl_kc_haze = cl_kc_core; E_ms_haze = E_ms;
        if (cl_haze > 0.0) cl_kc_haze = kulla_conty(mu, cl_a_haze, F_avg, E_ms_haze);
        E_ms = mix(E_ms, E_ms_haze, cl_haze);
        cl_E_ms = E_ms;
        vec3 E_ss = mix(E_metal(mu, cl_a_spec, cl_F0m, cl_bm), E_metal(mu, cl_a_haze, cl_F0m, cl_bm), cl_haze);
        float l_ss = luminance_rec709(E_ss), l_ms = luminance_rec709(E_ms);
        cl_q_ms = (l_ss + l_ms > 0.0) ? l_ms/(l_ss + l_ms) : 0.0;
        E_metal_all = cl_w_metal * cl_metal_scale * (E_ss + E_ms);
        a_metal = luminance_rec709(Bref * E_metal_all);
    }
    float a_diel  = luminance_rec709(Bref * cl_w_dR) * E_R*cl_sR + luminance_rec709(Bref * cl_w_dT) * (1.0 - E_R);
    float a_diff  = luminance_rec709(Bref * (cl_c_ss*E_F + cl_c_ms*(1.0 - E_F)));
    float a_diffT = luminance_rec709(Bref * (cl_cT_ss*E_F + cl_cT_ms*(1.0 - E_F)));
    float a_sum = a_fuzz + a_coat + a_metal + a_diel + a_diff + a_diffT;
    if (maxComponent(T_null_rel) > 0.0)
    {
        // (the probability of passing, in proportion to the albedos: the null transmission's and the other lobes')
        cl_T_null = Bref*T_null_rel;
        float aN = luminance_rec709(cl_T_null);
        cl_null = aN > 0.0;
        cl_p_null = cl_null ? aN/(aN + a_sum) : 0.0;
    }
    // (the diffuse boundary's entry lobe is white: its color, the medium's, is in w_dT_aov)
    vec3 a_dT = cl_thin ? cl_cT_ss*E_F + cl_cT_ms*(1.0 - E_F) : vec3(0.0);
    cl_albedo_T = Bref*w_dT_aov*(1.0 - E_R);
    cl_albedo = cl_w_fuzz + cl_w_coat*E_coat + Bref*(E_metal_all + cl_w_dR*E_R*cl_sR + cl_c_ss*E_F + cl_c_ms*(1.0 - E_F) +
                a_dT) + cl_albedo_T;
    if (a_sum > 0.0)
    {
        float inv = 1.0/a_sum;
        cl_p_fuzz = a_fuzz*inv; cl_p_coat = a_coat*inv; cl_p_metal = a_metal*inv;
        cl_p_diel = a_diel*inv; cl_p_diff = a_diff*inv; cl_p_diffT = a_diffT*inv;
        openpbr_light_aware();
    }

    // probabilities of the retroreflective and haze sub-lobes of the dielectric (which affect only the reflection)
    float aRe = cl_aR * E_R, aTe = cl_aT * (1.0 - E_R);
    float fR = (aRe + aTe > 0.0) ? aRe/(aRe + aTe) : 0.0;
    cl_retro_diel = cl_retro * fR;
    cl_haze_diel = cl_haze * fR;
    cl_aT *= cl_T_scale; // (the reflect/refract choice follows the scaled lobes)
}

/////////////////////////////////////////////////////////////////////////
// Evaluation: returns the BSDF value f(wi, wo) (without the cosine factor), and the total sampling PDF of wo
/////////////////////////////////////////////////////////////////////////

vec3 openpbr_eval(in vec3 wi, in vec3 wo, out float pdf)
{
    vec3 f = vec3(0.0);
    pdf = 0.0;
    cl_f_sss = cl_f_coat = cl_f_spec = vec3(0.0);
    if (wi.z == 0.0 || wo.z == 0.0) return f;
    bool refl = wi.z*wo.z > 0.0;
    bool from_inside = wi.z < 0.0;

    // ---- the exit of a walk through the diffuse subsurface boundary: Lambertian, out (z is towards the exterior)
    if (cl_inside && cl_diffuse_exit)
    {
        if (wo.z < 0.0) return f;
        pdf = wo.z*RECIPROCAL_PI;
        return openpbr_exit_attenuation(wo.z)*RECIPROCAL_PI;
    }

    // ---- outer layers (exterior reflection only)
    if (refl && !cl_inside)
    {
        if (cl_p_fuzz > 0.0)
        {
            float p = fuzz_pdf(wi, wo, cl_r_fuzz);
            f   += cl_w_fuzz * p / max(wo.z, 1.0e-6);
            pdf += cl_p_fuzz * p;
        }
        if (cl_p_coat > 0.0)
        {
            vec3 wic = cl_toCoat * wi;
            vec3 woc = cl_toCoat * wo;
            if (wic.z > 0.0 && woc.z > 0.0)
            {
                vec3 h = normalize(wic + woc);
                vec2 dg = ggx_terms(wic, woc, h, cl_a_coat);
                float Fc = FresnelDielectricReflectance(dot(wic, h), cl_eta_coat);
                cl_f_coat = cl_w_coat * Fc * dg.x / (4.0*wic.z*woc.z);
                f   += cl_f_coat;
                pdf += cl_p_coat * 0.25 * dg.y;
            }
        }
    }

    // ---- base: microfacet configuration (the micronormal h has h.z > 0)
    vec3 wiU = vec3(wi.xy, abs(wi.z));
    vec3 woU = vec3(wo.xy, abs(wo.z));
    // straight-through transmission (thin-walled, or index-matched) is the reflection mirrored below
    bool thinT = !refl && (cl_thin || cl_matched);
    bool spec_active = (cl_p_metal > 0.0 || cl_p_diel > 0.0);
    bool retro_active = cl_retro > 0.0 && !cl_inside && refl && spec_active;

    vec3 h1 = vec3(0.0, 0.0, 1.0), h2 = vec3(0.0, 0.0, 1.0);
    float c1 = 0.0, c2 = 0.0;
    vec4 g1 = vec4(0.0), g2 = vec4(0.0); // GGX terms of the core (.xy) and haze (.zw) lobes, see openpbr_ggx
    float jac1 = 0.0;
    bool ok1 = false, ok2 = false;
    float eta_tp = 1.0;
    if (spec_active)
    {
        if (refl || thinT)
        {
            h1 = normalize(wiU + woU);
            c1 = dot(wiU, h1);
            ok1 = c1 > 0.0 && dot(woU, h1) > 0.0;
            // (index-matched, the transmission is that of a smooth microsurface)
            if (ok1) { g1 = (thinT && cl_matched) ? ggx_terms(wiU, woU, h1, vec2(MIN_ALPHA)).xyxy : openpbr_ggx(wiU, woU, h1); jac1 = 0.25/c1; }
            if (retro_active)
            {
                vec3 wiR = vec3(-wiU.xy, wiU.z);
                h2 = normalize(wiR + woU);
                c2 = dot(wiR, h2);
                ok2 = c2 > 0.0 && dot(woU, h2) > 0.0;
                if (ok2) g2 = openpbr_ggx(wiR, woU, h2);
            }
        }
        else if (cl_p_diel > 0.0)
        {
            // refraction (bulk): generalized half vector with relative IORs (exterior 1, interior eta_geom)
            float n_i = from_inside ? cl_eta_geom : 1.0;
            float n_o = from_inside ? 1.0 : cl_eta_geom;
            h1 = -(n_i*wi + n_o*wo);
            float hl = length(h1);
            if (hl > 1.0e-8)
            {
                h1 /= hl;
                if (h1.z < 0.0) h1 = -h1;
                float ci = dot(wi, h1), co = dot(wo, h1);
                eta_tp = n_i/n_o;
                ok1 = ci*wi.z > 0.0 && co*wo.z > 0.0 && abs(n_i - n_o) > IOR_EPSILON;
                if (ok1)
                {
                    c1 = abs(ci);
                    g1 = ggx_terms(wi, wo, h1, cl_a_spec).xyxy; // (no haze in transmission)
                    jac1 = abs(co) / sqr(co + eta_tp*ci);
                    // BTDF (without the radiance eta^2 scaling, which cancels for the closed paths we trace),
                    // jacobian folded in:  f = (1 - F) D G2 |wi.h| |wo.h| / (|wi.z| |wo.z| (wo.h + eta_tp wi.h)^2)
                }
            }
        }
    }

    if (!ok1 && !ok2 && cl_p_diff == 0.0 && cl_p_diffT == 0.0) return f;

    // ---- Fresnel factors (with thin-film); a single evaluation site for the (expensive) film computation
    float Fd1 = 0.0, Fd2 = 0.0;
    vec3  Fm1 = vec3(0.0), Fm2 = vec3(0.0);
    if (ok1) { Fd1 = openpbr_dielectric_F(c1, from_inside); Fm1 = FresnelF82(cl_F0m, cl_bm, c1); }
    if (ok2) { Fd2 = openpbr_dielectric_F(c2, false);       Fm2 = FresnelF82(cl_F0m, cl_bm, c2); }
    // (the sampling probability uses the film-free Fresnel; index-matched, that of the shading normal)
    float Pr1 = !ok1 ? 0.0 : openpbr_reflect_prob(cl_matched ? openpbr_dielectric_F(abs(wi.z), from_inside) : Fd1);
    float Pr2 = ok2 ? openpbr_reflect_prob(Fd2) : 0.0;
    vec3 Fd1c = vec3(Fd1), Fd2c = vec3(Fd2);
    if (cl_film_w > 0.0 && !cl_inside && !from_inside && (ok1 || ok2))
    {
        int n_film = (ok1 ? 2 : 0) + (ok2 ? 2 : 0);
        int base_k = ok1 ? 0 : 2;
        bool need_metal = cl_p_metal > 0.0 && refl;
        for (int j = 0; j < n_film; ++j)
        {
            int k = base_k + j;           // 0: diel h1, 1: metal h1, 2: diel h2, 3: metal h2
            bool metal = (k == 1 || k == 3);
            if (metal && !need_metal) continue;
            float c = (k < 2) ? c1 : c2;
            vec3 R = openpbr_film_R(c, metal ? 1 : 0);
            if      (k == 0) Fd1c = mix(Fd1c, R, cl_film_w);
            else if (k == 1) Fm1  = mix(Fm1,  R, cl_film_w);
            else if (k == 2) Fd2c = mix(Fd2c, R, cl_film_w);
            else             Fm2  = mix(Fm2,  R, cl_film_w);
        }
    }

    vec3 B = refl ? openpbr_base_attenuation(abs(wo.z)) : openpbr_base_attenuation(abs(wi.z));
    float inv4 = 1.0/(4.0*abs(wi.z)*abs(wo.z));

    // ---- metal
    if (cl_p_metal > 0.0 && refl)
    {
        vec2 d1 = mix(g1.xy, g1.zw, cl_haze), d2 = mix(g2.xy, g2.zw, cl_haze);
        vec3 fm = vec3(0.0);
        float pm = 0.0;
        if (ok1) { fm += (1.0 - cl_retro) * Fm1 * d1.x * inv4; pm += (1.0 - cl_retro) * d1.y * 0.25; }
        if (ok2) { fm += cl_retro * Fm2 * d2.x * inv4;         pm += cl_retro * d2.y * 0.25; }
        cl_f_spec = B * cl_w_metal * cl_metal_scale * fm;
        if (cl_q_ms > 0.0)
        {
            // Kulla-Conty multiple scattering (sampled from the cosine distribution)
            float mu_o = abs(wo.z);
            vec3 kc = cl_kc_core * max(1.0 - E_ggx(mu_o, cl_a_spec), 0.0);
            if (cl_haze > 0.0) kc = mix(kc, cl_kc_haze * max(1.0 - E_ggx(mu_o, cl_a_haze), 0.0), cl_haze);
            fm += kc;
            pm = mix(pm, mu_o*RECIPROCAL_PI, cl_q_ms);
        }
        f   += B * cl_w_metal * cl_metal_scale * fm;
        pdf += cl_p_metal * pm;
    }

    // ---- dielectric
    if (cl_p_diel > 0.0)
    {
        float rho = cl_inside ? 0.0 : cl_retro;
        if (refl)
        {
            vec3 fr = vec3(0.0);
            float pr = 0.0;
            if (ok1)
            {
                // (sampled from the haze lobe as reflection, or from the core lobe as reflection or transmission)
                fr += (1.0 - rho) * Fd1c * mix(g1.x, g1.z, cl_haze) * inv4;
                pr += (1.0 - cl_retro_diel) * (cl_haze_diel*g1.w + (1.0 - cl_haze_diel)*g1.y*Pr1) * 0.25;
            }
            if (ok2) { fr += rho * Fd2c * mix(g2.x, g2.z, cl_haze) * inv4; pr += cl_retro_diel * mix(g2.y, g2.w, cl_haze) * 0.25; }
            vec3 fd = (cl_inside ? vec3(1.0) : B) * cl_w_dR * (cl_sR * fr);
            cl_f_spec += fd;
            f   += fd;
            pdf += cl_p_diel * pr;
        }
        else if (ok1)
        {
            // transmission: the core lobe only (the haze and the retroreflection affect only the reflection)
            vec3 Tr = vec3(1.0) - Fd1c;
            vec3 ft;
            if (thinT) ft = Tr * g1.x * inv4;
            else       ft = Tr * g1.x * c1 * jac1 / (abs(wi.z)*abs(wo.z));
            f   += (cl_inside ? vec3(1.0) : B) * cl_w_dT * (cl_T_scale * cl_sT * ft);
            pdf += cl_p_diel * (1.0 - cl_retro_diel) * (1.0 - cl_haze_diel) * g1.y * c1 * jac1 * (1.0 - Pr1);
        }
    }

    // ---- diffuse (exterior only)
    if (!cl_inside && (cl_p_diff > 0.0 || cl_p_diffT > 0.0) && wi.z > 0.0)
    {
        vec3 woD = vec3(wo.xy, abs(wo.z));
        vec2 sh = EON_shapes(wi, woD, cl_r_diff);
        float pd = EON_pdf(wi, woD, cl_r_diff);
        if (refl) { f += B * (cl_c_ss*sh.x + cl_c_ms*sh.y);   pdf += cl_p_diff  * pd; }
        else
        {
            vec3 fT = B * (cl_cT_ss*sh.x + cl_cT_ms*sh.y);
            f += fT;
            pdf += cl_p_diffT * pd;
            if (cl_sss_diffuse && !cl_thin) cl_f_sss = fT;
        }
    }
    return f;
}

// Whether the closure can transmit light to the other side of the surface
bool openpbr_is_transmissive()
{
    return (cl_p_diel > 0.0 && cl_aT > 0.0) || cl_p_diffT > 0.0;
}

// For the pathtracer's denoiser (its guides, the AOVs, see kernel.glsl): whether most of the paths that the closure
// scatters from wi take a smooth (near-specular) dielectric lobe, and if so the lobe's direction (the refraction of wi
// about the shading normal, or its mirror image) and weight (its albedo, with the Fresnel factor of the shading
// normal). At the first surface (chain false) only a transmission counts, as through a pane or a ball of clear glass:
// the AOVs are then those of what's seen through it. Past it (chain true), a reflection too: the total internal
// reflection inside the glass. (An index-matched transmission is straight through, whatever the roughness.)
const float PSR_MAX_ALPHA = 0.015; // (roughness 0.12: rougher glass blurs what's seen through it anyway)
bool openpbr_specular_chain(vec3 wi, bool chain, out vec3 wo, out vec3 weight)
{
    wo = vec3(0.0); weight = vec3(0.0);
    if (cl_null && cl_p_null > 0.5) { wo = -wi; weight = cl_T_null; return true; }
    float p_rest = cl_null ? 1.0 - cl_p_null : 1.0; // (the paths that don't pass a null boundary)
    bool is_smooth = max(cl_a_spec.x, cl_a_spec.y) <= PSR_MAX_ALPHA;
    if (cl_p_diel <= 0.0 || !(is_smooth || cl_matched)) return false;
    float mu = abs(wi.z);
    bool from_inside = wi.z < 0.0;
    float F = openpbr_dielectric_F(mu, from_inside);
    float pR = openpbr_reflect_prob(F);
    vec3 B = cl_inside ? vec3(1.0) : openpbr_base_attenuation(mu);
    if (p_rest*cl_p_diel*(1.0 - pR) > 0.5)
    {
        if (cl_thin || cl_matched) wo = -wi;
        else
        {
            float n_i = from_inside ? cl_eta_geom : 1.0, n_o = from_inside ? 1.0 : cl_eta_geom;
            wo = refract(-wi, vec3(0.0, 0.0, from_inside ? -1.0 : 1.0), n_i/n_o);
        }
        weight = B*cl_w_dT*(cl_T_scale*cl_sT*(1.0 - F));
        return dot(wo, wo) > 0.0;
    }
    if (chain && is_smooth && p_rest*cl_p_diel*pR > 0.5)
    {
        wo = vec3(-wi.xy, wi.z);
        weight = B*cl_w_dR*(cl_sR*F);
        return true;
    }
    return false;
}
