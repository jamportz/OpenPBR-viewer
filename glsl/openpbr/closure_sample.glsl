
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: BSDF sampling (pathtracer only).
//
// Chooses a lobe according to the prepared probabilities, and samples a direction from it. The caller then
// evaluates the full BSDF and the total (one-sample MIS) PDF with openpbr_eval(), so that sampling and
// evaluation share a single evaluation code path. Requires rand(seed) and the RNG state rng_seed.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// The numbers of the next sample, if the caller gives them (x, then u; the pathtracer's first vertex takes them from
// low-discrepancy sequences): else x < 0, and they're random
vec3 cl_qmc = vec3(-1.0);

vec3 openpbr_sample(in vec3 wi, out bool valid)
{
    valid = true;
    // x chooses the lobe, u (2D) the direction from it
    float x;
    vec2 u;
    if (cl_qmc.x >= 0.0) { x = cl_qmc.x; u = cl_qmc.yz; }
    else { x = rand(rng_seed); u = vec2(rand(rng_seed), rand(rng_seed)); }

    // ---- the exit of a walk through the diffuse subsurface boundary (see closure.glsl): the cosine distribution, out
    if (cl_inside && cl_diffuse_exit)
    {
        float r = sqrt(u.x), phi = PI2*u.y;
        return vec3(r*cos(phi), r*sin(phi), sqrt(max(1.0 - u.x, 0.0)));
    }

    // ---- fuzz
    if ((x -= cl_p_fuzz) < 0.0)
        return fuzz_sample(wi, cl_r_fuzz, u);

    // ---- coat
    if ((x -= cl_p_coat) < 0.0)
    {
        vec3 wic = cl_toCoat * wi;
        if (wic.z <= 0.0) { valid = false; return vec3(0.0, 0.0, 1.0); }
        vec3 m = ggx_sample_vndf(wic, cl_a_coat, u);
        vec3 woc = 2.0*dot(wic, m)*m - wic;
        return transpose(cl_toCoat) * woc;
    }

    // ---- metal / dielectric reflection-transmission (shared microfacet sampling)
    bool metal = (x -= cl_p_metal) < 0.0;
    bool diel = !metal && (x -= cl_p_diel) < 0.0;
    if (metal || diel)
    {
        // v makes the lobe's own choices (below). It's where x fell in the lobe's interval (of the length of its
        // probability), rescaled: uniform, and independent of the choice of the lobe and of u. (So it's as evenly
        // spread as x, when x is from a low-discrepancy sequence.)
        float v = clamp(x/(metal ? cl_p_metal : cl_p_diel) + 1.0, 0.0, 0.99999994);
        if (metal)
        {
            // the metal's Kulla-Conty multiple scattering: cosine distribution
            if (v < cl_q_ms)
            {
                float r = sqrt(u.x), phi = PI2*u.y;
                return vec3(r*cos(phi), r*sin(phi), sqrt(max(1.0 - u.x, 0.0)));
            }
            v = (v - cl_q_ms)/max(1.0 - cl_q_ms, 1.0e-7);
        }
        vec3 wiU = vec3(wi.xy, abs(wi.z));
        float retro_prob = metal ? cl_retro : cl_retro_diel;
        bool retro = v < retro_prob;
        v = retro ? v/max(retro_prob, 1.0e-7) : (v - retro_prob)/max(1.0 - retro_prob, 1.0e-7);
        // (the dielectric's haze lobe is reflection-only, see openpbr_prepare)
        float haze_prob = (metal || retro) ? cl_haze : cl_haze_diel;
        bool haze = v < haze_prob;
        v = haze ? v/max(haze_prob, 1.0e-7) : (v - haze_prob)/max(1.0 - haze_prob, 1.0e-7);
        vec3 ws = retro ? vec3(-wiU.xy, wiU.z) : wiU;
        vec3 mU = ggx_sample_vndf(ws, haze ? cl_a_haze : cl_a_spec, u);
        if (metal || retro)
        {
            vec3 wo = 2.0*dot(ws, mU)*mU - ws; // (metal and retro are exterior reflections, wi.z > 0)
            if (wo.z <= 0.0) valid = false;
            return wo;
        }
        // dielectric: express the micronormal in the actual frame (it faces the side of wi)
        vec3 h = (wi.z >= 0.0) ? mU : vec3(-mU.xy, mU.z);
        float ci = dot(wi, h);
        // (reflection or transmission, by the Fresnel factor of the microfacet; index-matched, of the shading normal)
        float Fs = openpbr_dielectric_F(cl_matched ? abs(wi.z) : abs(ci), wi.z < 0.0);
        if (haze || v < openpbr_reflect_prob(Fs))
        {
            vec3 wo = 2.0*ci*h - wi;
            if (wo.z*wi.z <= 0.0) valid = false;
            return wo;
        }
        if (cl_thin || cl_matched)
        {
            // straight through: the reflection mirrored below (index-matched, of a smooth microfacet)
            if (cl_matched)
            {
                vec3 m2 = ggx_sample_vndf(wiU, vec2(MIN_ALPHA), u);
                h = (wi.z >= 0.0) ? m2 : vec3(-m2.xy, m2.z);
                ci = dot(wi, h);
            }
            vec3 wo = 2.0*ci*h - wi;
            wo.z = -wo.z;
            if (wo.z*wi.z >= 0.0) valid = false;
            return wo;
        }
        bool from_inside = wi.z < 0.0;
        float n_i = from_inside ? cl_eta_geom : 1.0;
        float n_o = from_inside ? 1.0 : cl_eta_geom;
        vec3 wo = refract(-wi, h*sign(ci), n_i/n_o);
        if (dot(wo, wo) == 0.0 || wo.z*wi.z >= 0.0) valid = false;
        return normalize(wo);
    }

    // ---- diffuse reflection / transmission
    if ((x -= cl_p_diff) < 0.0)
        return EON_sample(wi, cl_r_diff, u);
    if (cl_p_diffT > 0.0)
    {
        vec3 wo = EON_sample(wi, cl_r_diff, u);
        return vec3(wo.xy, -wo.z);
    }
    valid = false;
    return vec3(0.0, 0.0, 1.0);
}
