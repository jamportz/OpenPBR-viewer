//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Generation of the GGX albedo lookup table (see glsl/openpbr/lut.glsl for the layout), one z-layer per draw.
// Monte Carlo integration with VNDF sampling over a Hammersley point set.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform float u_layer;

float radical_inverse(uint bits)
{
    bits = (bits << 16u) | (bits >> 16u);
    bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
    bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
    bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
    bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
    return float(bits) * 2.3283064365386963e-10;
}

void main()
{
    vec2 ij = floor(gl_FragCoord.xy);
    float mu = max(ij.x/(LUT_N_MU - 1.0), 1.0e-3);
    float r  = ij.y/(LUT_N_R - 1.0);
    vec2 alpha = vec2(max(r*r, MIN_ALPHA));
    vec3 wi = vec3(sqrt(1.0 - mu*mu), 0.0, mu);
    float Li = ggx_lambda(wi, alpha);

    // layer 0: the Schlick / F82 terms; layers 1..: the dielectric of IOR ratio eta (see lut.glsl)
    bool dielectric = u_layer > 0.5;
    float k = u_layer - 1.0;
    float half_index = floor(k/LUT_N_S);
    float s = min(mod(k, LUT_N_S)/(LUT_N_S - 1.0), 0.999);
    float eta = (half_index < 0.5) ? (1.0 + s)/(1.0 - s) : (1.0 - s)/(1.0 + s);

    // Each VNDF sample m contributes, for the reflection, F G2/G1 (G2/G1: the probability that the reflected ray
    // is not masked, given that wi sees m), and for the refraction (1 - F) G2/G1: the BSDF times the cosine over the
    // sampling density of the direction reduces to these, the D and jacobian terms cancelling.
    const uint N = 1024u;
    vec4 acc = vec4(0.0);
    for (uint n = 0u; n < N; ++n)
    {
        vec2 u = vec2((float(n) + 0.5)/float(N), radical_inverse(n));
        vec3 m = ggx_sample_vndf(wi, alpha, u);
        float c = dot(wi, m);
        vec3 wo = 2.0*c*m - wi;
        float p = 1.0 - c;
        float p5 = p*p*p*p*p;
        if (!dielectric)
        {
            if (wo.z <= 0.0) continue;
            float w = (1.0 + Li)/(1.0 + Li + ggx_lambda(wo, alpha)); // G2/G1
            acc += w * vec4(1.0 - p5, p5, c*p5*p, 0.0);
            continue;
        }
        float F = (abs(eta - 1.0) < 1.0e-6) ? 0.0 : FresnelDielectricReflectance(c, eta);
        if (wo.z > 0.0) acc.r += F * (1.0 + Li)/(1.0 + Li + ggx_lambda(wo, alpha));
        // refraction through m (none under total internal reflection, where F = 1)
        float ct2 = 1.0 - (1.0 - c*c)/(eta*eta);
        if (F < 1.0 && ct2 > 0.0)
        {
            vec3 wt = -wi/eta + (c/eta - sqrt(ct2))*m;
            if (wt.z < 0.0) acc.g += (1.0 - F) * (1.0 + Li)/(1.0 + Li + ggx_lambda(wt, alpha));
        }
    }
    gl_FragColor = acc/float(N);
}
