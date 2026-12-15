
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: thin-film iridescence via Airy summation with complex arithmetic
//   (Kutz & Portsmouth, "Thin-Film Iridescence via Complex Arithmetic").
// Dielectric and conductor substrates are handled identically, and TIR is handled via complex cosines.
// The pathtracer evaluates this at the hero wavelength of the path; the rasterizer at three fixed RGB wavelengths.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

vec2 cx_mul(in vec2 a, in vec2 b) { return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x); }
vec2 cx_div(in vec2 a, in vec2 b) { return vec2(a.x*b.x + a.y*b.y, a.y*b.x - a.x*b.y) / max(dot(b, b), 1.0e-30); }
vec2 cx_sqrt(in vec2 z)
{
    float r = length(z);
    if (r < 1.0e-30) return vec2(0.0);
    // numerically stable principal square root
    float re = sqrt(0.5*(r + z.x));
    float im = sqrt(0.5*max(r - z.x, 0.0));
    return vec2(re, z.y < 0.0 ? -im : im);
}

// Snell's law in complex form; branch with Im(n_t cos_t) >= 0 (decaying wave in absorbing media)
vec2 cx_cos_refracted(in vec2 cos_i, in vec2 n_i, in vec2 n_t)
{
    vec2 ratio = cx_div(n_i, n_t);
    vec2 sin_t_sq = cx_mul(cx_mul(ratio, ratio), vec2(1.0, 0.0) - cx_mul(cos_i, cos_i));
    vec2 cos_t = cx_sqrt(vec2(1.0, 0.0) - sin_t_sq);
    if (cx_mul(n_t, cos_t).y < 0.0) cos_t = -cos_t;
    return cos_t;
}

// Thin-film unpolarized power reflectance.
//   cos_1: cosine of incidence in the ambient medium, n_1: ambient IOR, n_2: film IOR (real),
//   n_3: complex substrate IOR, d_nm: film thickness (nm), lambda_nm: vacuum wavelength (nm)
float thin_film_R(float cos_1, float n_1, float n_2, in vec2 n_3, float d_nm, float lambda_nm)
{
    vec2 c1 = vec2(cos_1, 0.0);
    vec2 cn1 = vec2(n_1, 0.0);
    vec2 cn2 = vec2(n_2, 0.0);
    vec2 c2 = cx_cos_refracted(c1, cn1, cn2);
    vec2 c3 = cx_cos_refracted(c2, cn2, n_3);

    // Fresnel amplitude coefficients at the 1->2 and 2->3 interfaces
    vec2 a = cn1 * cos_1;           // n1 cos1
    vec2 b = cx_mul(cn2, c2);       // n2 cos2
    vec2 c = cx_mul(cn1, c2);       // n1 cos2
    vec2 d = cn2 * cos_1;           // n2 cos1
    vec2 r12s = cx_div(a - b, a + b);
    vec2 r12p = cx_div(d - c, d + c);
    vec2 t12s = cx_div(2.0*a, a + b);
    vec2 t12p = cx_div(2.0*a, d + c);

    vec2 e = cx_mul(n_3, c3);       // n3 cos3
    vec2 f = cx_mul(cn2, c3);       // n2 cos3
    vec2 g = cx_mul(n_3, c2);       // n3 cos2
    vec2 r23s = cx_div(b - e, b + e);
    vec2 r23p = cx_div(g - f, g + f);

    // reciprocity for 2->1
    vec2 ratio = cx_div(b, a);
    vec2 t21s = cx_mul(t12s, ratio);
    vec2 t21p = cx_mul(t12p, ratio);

    // round-trip phase inside the film: exp(i delta), delta = 4 pi n2 d cos2 / lambda (complex)
    vec2 delta = (4.0 * PI * n_2 * d_nm / lambda_nm) * c2;
    vec2 phi = exp(-delta.y) * vec2(cos(delta.x), sin(delta.x));

    // Airy summation: r = r12 + t12 r23 t21 phi / (1 - r21 r23 phi), with r21 = -r12
    vec2 r23s_phi = cx_mul(r23s, phi);
    vec2 r23p_phi = cx_mul(r23p, phi);
    vec2 rs = r12s + cx_div(cx_mul(t12s, cx_mul(t21s, r23s_phi)), vec2(1.0, 0.0) + cx_mul(r12s, r23s_phi));
    vec2 rp = r12p + cx_div(cx_mul(t12p, cx_mul(t21p, r23p_phi)), vec2(1.0, 0.0) + cx_mul(r12p, r23p_phi));
    return clamp(0.5*(dot(rs, rs) + dot(rp, rp)), 0.0, 1.0);
}

// From "Artist Friendly Metallic Fresnel", Gulbrandsen, JCGT 2014: (F0, edge tint) -> complex IOR (n, k)
void GulbrandsenMapping(in vec3 F0, in vec3 edgetint, out vec3 n, out vec3 k)
{
    vec3 r = clamp(F0, vec3(0.0), vec3(0.99));
    vec3 g = clamp(edgetint, vec3(0.0), vec3(1.0));
    vec3 r_sqrt = sqrt(r);
    vec3 n_min = (vec3(1.0) - r) / (vec3(1.0) + r);
    vec3 n_max = (vec3(1.0) + r_sqrt) / (vec3(1.0) - r_sqrt);
    n = mix(n_max, n_min, g);
    vec3 k2 = (sqr(n + vec3(1.0))*r - sqr(n - vec3(1.0))) / (vec3(1.0) - r);
    k = sqrt(max(k2, vec3(0.0)));
}

// Interpolate per-channel conductor IOR to the given wavelength (weights from the CIE fits)
vec2 conductor_ior_at_wavelength(in vec3 n_rgb, in vec3 k_rgb, float lambda_nm)
{
    vec3 w = max(vec3(0.0), xyzToRgb(vec3(xFit_1931(lambda_nm), yFit_1931(lambda_nm), zFit_1931(lambda_nm))));
    float ws = w.r + w.g + w.b;
    if (ws < 1.0e-10) return vec2(n_rgb.g, k_rgb.g);
    w /= ws;
    return vec2(dot(n_rgb, w), dot(k_rgb, w));
}
