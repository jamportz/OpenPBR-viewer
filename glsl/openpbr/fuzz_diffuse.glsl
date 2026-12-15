
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: fuzz (Zeltner et al. LTC sheen) and diffuse (EON) lobes
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/////////////////////////////////////////////////////////////////////////
// Fuzz: "Practical Multiple-Scattering Sheen Using Linearly Transformed Cosines", Zeltner et al. 2022
/////////////////////////////////////////////////////////////////////////

// Gaussian fit to the directional albedo table (x = cos theta, y = roughness)
float fuzz_albedo(float x, float y)
{
    float s = y*(0.0206607 + 1.58491*y)/(0.0379424 + y*(1.32227 + y));
    float m = y*(-0.193854 + y*(-1.14885 + y*(1.7932 - 0.95943*y*y)))/(0.046391 + y);
    float o = y*(0.000654023 + (-0.0207818 + 0.119681*y)*y)/(1.26264 + y*(-1.92021 + y));
    return clamp(exp(-0.5*sqr((x - m)/s))/(s*sqrt(2.0*PI)) + o, 0.0, 1.0);
}

float fuzz_ltc_aInv(float x, float y) { return (2.58126*x + 0.813703*y)*y/(1.0 + 0.310327*x*x + 2.60994*x*y); }
float fuzz_ltc_bInv(float x, float y) { return sqrt(1.0 - x)*(y - 1.0)*y*y*y/(0.0000254053 + 1.71228*x - 1.71506*x*y + 1.34174*y*y); }

float fuzz_roughness_clamped(float r) { return clamp(r, 0.01, 1.0); }

// Returns the (unit-albedo-normalized) LTC density of wo, i.e. the PDF of fuzz sampling.
// The fuzz BRDF times cos(wo) is then  albedo(wi) * pdf.
float fuzz_pdf(in vec3 wi, in vec3 wo, float roughness)
{
    if (wi.z <= 0.0 || wo.z <= 0.0) return 0.0;
    float mu = min(wi.z, 1.0);
    float r = fuzz_roughness_clamped(roughness);
    vec3 w = transpose(orthonormal_basis_ltc(wi)) * wo;
    float aInv = fuzz_ltc_aInv(mu, r);
    float bInv = fuzz_ltc_bInv(mu, r);
    vec3 wl = vec3(aInv*w.x + bInv*w.z, aInv*w.y, w.z);
    float lenSqr = dot(wl, wl);
    return max(wl.z, 0.0) * RECIPROCAL_PI * sqr(aInv/lenSqr);
}

vec3 fuzz_sample(in vec3 wi, float roughness, in vec2 u)
{
    float mu = clamp(wi.z, 1.0e-4, 1.0);
    float r = fuzz_roughness_clamped(roughness);
    float rr = sqrt(u.x);
    float phi = PI2*u.y;
    vec3 wl = vec3(rr*cos(phi), rr*sin(phi), sqrt(max(0.0, 1.0 - u.x)));
    float aInv = fuzz_ltc_aInv(mu, r);
    float bInv = fuzz_ltc_bInv(mu, r);
    vec3 w = normalize(vec3(wl.x/aInv - wl.z*bInv/aInv, wl.y/aInv, wl.z));
    return orthonormal_basis_ltc(wi) * w;
}

/////////////////////////////////////////////////////////////////////////
// Diffuse: "EON: A practical energy-preserving rough diffuse BRDF", Portsmouth, Kutz, Hill (JCGT 2025)
/////////////////////////////////////////////////////////////////////////

const float constant1_FON = 0.5 - 2.0/(3.0*PI);
const float constant2_FON = 2.0/3.0 - 28.0/(15.0*PI);

// FON directional albedo (approximate fit)
float E_FON(float mu, float r)
{
    float mucomp = 1.0 - mu;
    float mucomp2 = mucomp*mucomp;
    const mat2 Gcoeffs = mat2(0.0571085289, -0.332181442, 0.491881867, 0.0714429953);
    float GoverPi = dot(Gcoeffs * vec2(mucomp, mucomp2), vec2(1.0, mucomp2));
    return (1.0 + r*GoverPi) / (1.0 + constant1_FON*r);
}

// Multiple-scattering albedo factor rho_ms for albedo parameter rho
vec3 EON_rho_ms(in vec3 rho, float r)
{
    float AF = 1.0/(1.0 + constant1_FON*r);
    float avgEF = AF*(1.0 + constant2_FON*r);
    return (rho*rho) * avgEF / (vec3(1.0) - rho*(1.0 - avgEF));
}

// The EON BRDF is linear in two coefficient colors (c_ss, c_ms), where for a single lobe c_ss = rho, c_ms = rho_ms(rho).
// Returns the single-scatter shape in .x and the multiple-scatter shape in .y (both without the colors).
vec2 EON_shapes(in vec3 wi, in vec3 wo, float r)
{
    float mu_i = wi.z;
    float mu_o = wo.z;
    float s = dot(wi, wo) - mu_i*mu_o;
    float sovertF = s > 0.0 ? s/max(max(mu_i, mu_o), DENOM_TOLERANCE) : s;
    float AF = 1.0/(1.0 + constant1_FON*r);
    float f_ss = RECIPROCAL_PI * AF * (1.0 + r*sovertF);
    float avgEF = AF*(1.0 + constant2_FON*r);
    const float eps = 1.0e-7;
    float f_ms = RECIPROCAL_PI * max(eps, 1.0 - E_FON(mu_o, r)) * max(eps, 1.0 - E_FON(mu_i, r)) / max(eps, 1.0 - avgEF);
    return vec2(f_ss, r > 0.0 ? f_ms : 0.0);
}

// EON importance sampling via clamped LTC (CLTC) mixed with uniform hemisphere sampling
void EON_ltc_terms(float mu, float r, out float a, out float b, out float c, out float d)
{
    a = 1.0 + r*(0.303392 + (-0.518982 + 0.111709*mu)*mu + (-0.276266 + 0.335918*mu)*r);
    b = r*(-1.16407 + 1.15859*mu + (0.150815 - 0.150105*mu)*r)/(mu*mu*mu - 1.43545);
    c = 1.0 + (0.20013 + (-0.506373 + 0.261777*mu)*mu)*r;
    d = ((0.540852 + (-1.01625 + 0.475392*mu)*mu)*r)/(-1.0743 + mu*(0.0725628 + mu));
}

float EON_P_uniform(float mu, float r)
{
    return r > 0.0 ? pow(r, 0.1)*(0.162925 + mu*(-0.372058 + (0.538233 - 0.290822*mu)*mu)) : 0.0;
}

float EON_pdf(in vec3 wi, in vec3 wo, float r)
{
    if (wo.z <= 0.0) return 0.0;
    float mu = clamp(wi.z, 1.0e-4, 1.0);
    float a, b, c, d; EON_ltc_terms(mu, r, a, b, c, d);
    vec3 w = transpose(orthonormal_basis_ltc(wi)) * wo;
    float detM = c*(a - b*d);
    vec3 wh = vec3(c*(w.x - b*w.z), (a - b*d)*w.y, -c*(d*w.x - a*w.z));
    float lensq = dot(wh, wh);
    float s = 0.5*(1.0 + 1.0/sqrt(d*d + 1.0));
    float pdf_c = sqr(detM/lensq) * max(wh.z, 0.0) / (PI*s);
    float P_u = EON_P_uniform(mu, r);
    return P_u*(0.5*RECIPROCAL_PI) + (1.0 - P_u)*pdf_c;
}

vec3 EON_sample(in vec3 wi, float r, in vec2 u)
{
    float mu = clamp(wi.z, 1.0e-4, 1.0);
    float P_u = EON_P_uniform(mu, r);
    if (u.x < P_u)
    {
        float u1 = u.x/P_u;
        float sinT = sqrt(max(0.0, 1.0 - u1*u1));
        float phi = PI2*u.y;
        return vec3(sinT*cos(phi), sinT*sin(phi), u1);
    }
    float u1 = (u.x - P_u)/(1.0 - P_u);
    float a, b, c, d; EON_ltc_terms(mu, r, a, b, c, d);
    float R = sqrt(u1); float phi = PI2*u.y;
    float x = R*cos(phi); float y = R*sin(phi);
    float vz = 1.0/sqrt(d*d + 1.0);
    float s = 0.5*(1.0 + vz);
    x = -mix(sqrt(max(0.0, 1.0 - y*y)), x, s);
    vec3 wh = vec3(x, y, sqrt(max(1.0 - (x*x + y*y), 0.0)));
    vec3 w = vec3(a*wh.x + b*wh.z, c*wh.y, d*wh.x + wh.z);
    return normalize(orthonormal_basis_ltc(wi) * w);
}
