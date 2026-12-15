
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: common constants and utilities
// (shared by the pathtracer and the rasterizer)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// NB, three.js' <common> chunk (included by the rasterizer) #defines PI etc., so guard against redefinition.
#ifndef PI
#define PI 3.141592653589793
#endif
#ifndef PI2
#define PI2 6.283185307179586
#endif
#ifndef RECIPROCAL_PI
#define RECIPROCAL_PI 0.3183098861837907
#endif

// tolerances
const float HUGE_DIST             = 1.0e20;
const float DENOM_TOLERANCE       = 1.0e-10;
const float RADIANCE_EPSILON      = 1.0e-12;
const float PDF_EPSILON           = 1.0e-6;
const float IOR_EPSILON           = 1.0e-4;
const float FLT_EPSILON           = 1.1920929e-7;
const float MIN_ALPHA             = 1.0e-4; // minimum GGX alpha (avoids a special case for perfectly smooth surfaces)
const float MATCHED_IOR           = 1.0e-3; // an IOR ratio within this of 1 is index-matched (no refraction)

#define sqr(x) ((x)*(x))

float maxComponent(in vec3 v) { return max(v.x, max(v.y, v.z)); }
float minComponent(in vec3 v) { return min(v.x, min(v.y, v.z)); }
float avgComponent(in vec3 v) { return (v.x + v.y + v.z) / 3.0; }
float luminance_rec709(in vec3 C) { return dot(C, vec3(0.2126, 0.7152, 0.0722)); }

vec3 safe_normalize(in vec3 N)
{
    float l = length(N);
    return N / max(l, DENOM_TOLERANCE);
}

float safe_sqrt(float x) { return sqrt(max(x, 0.0)); }

// NaN / Inf test on the bit pattern (isnan() may be optimized away by the D3D compiler used by ANGLE)
bool is_finite(vec3 v)
{
    uvec3 b = floatBitsToUint(v) & 0x7f800000u;
    return all(notEqual(b, uvec3(0x7f800000u)));
}

vec3 srgb_to_linear(in vec3 c)
{
    vec3 lo = c / 12.92;
    vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
    return mix(hi, lo, vec3(lessThanEqual(c, vec3(0.04045))));
}

/////////////////////////////////////////////////////////////////////////
// Local shading frame (z = normal, x = tangent, y = bitangent)
/////////////////////////////////////////////////////////////////////////

struct Basis
{
    vec3 nW; // aligned with the z-axis in local space
    vec3 tW; // aligned with the x-axis in local space
    vec3 bW; // aligned with the y-axis in local space
};

vec3 normalToTangent(in vec3 N)
{
    vec3 T;
    if (abs(N.z) < abs(N.x)) T = vec3(N.z, 0.0, -N.x);
    else                     T = vec3(0.0, N.z, -N.y);
    return safe_normalize(T);
}

Basis makeBasis(in vec3 nW)
{
    Basis basis;
    basis.nW = safe_normalize(nW);
    basis.tW = normalToTangent(basis.nW);
    basis.bW = cross(basis.nW, basis.tW);
    return basis;
}

// Gram-Schmidt orthonormalization of the given (normal, tangent) frame, as required by the spec.
// Falls back to an arbitrary tangent if the supplied one is degenerate.
Basis makeBasis(in vec3 nW, in vec3 tW)
{
    Basis basis;
    basis.nW = safe_normalize(nW);
    vec3 t = tW - dot(basis.nW, tW) * basis.nW;
    float lt = length(t);
    basis.tW = (lt > 1.0e-6) ? t / lt : normalToTangent(basis.nW);
    basis.bW = cross(basis.nW, basis.tW);
    return basis;
}

vec3 worldToLocal(in vec3 vWorld, in Basis basis)
{
    return vec3(dot(vWorld, basis.tW), dot(vWorld, basis.bW), dot(vWorld, basis.nW));
}

vec3 localToWorld(in vec3 vLocal, in Basis basis)
{
    return basis.tW*vLocal.x + basis.bW*vLocal.y + basis.nW*vLocal.z;
}

// Rotation taking base-frame local vectors into the local frame of another basis
// (used for lobes which have their own shading normal, i.e. coat and fuzz)
mat3 frameChange(in Basis from, in Basis to)
{
    // columns are the 'from' basis vectors expressed in the 'to' frame
    return mat3(worldToLocal(from.tW, to), worldToLocal(from.bW, to), worldToLocal(from.nW, to));
}

// V is assumed to be in local (+Z) space.
mat3 orthonormal_basis_ltc(vec3 V)
{
    float lenSqr = dot(V.xy, V.xy);
    vec3 X = lenSqr > 0.0 ? vec3(V.x, V.y, 0.0) * inversesqrt(lenSqr) : vec3(1, 0, 0);
    vec3 Y = vec3(-X.y, X.x, 0.0); // cross(N, X)
    return mat3(X, Y, vec3(0, 0, 1));
}

/////////////////////////////////////////////////////////////////////////
// Spectral utilities (hero-wavelength rendering in the pathtracer,
// fixed-wavelength evaluation in the rasterizer)
/////////////////////////////////////////////////////////////////////////

// Spectrum to XYZ approx function from Sloan: http://jcgt.org/published/0002/02/01/paper.pdf
float xFit_1931(float w)
{
    float t1 = (w-442.0)*((w<442.0)?0.0624:0.0374),
          t2 = (w-599.8)*((w<599.8)?0.0264:0.0323),
          t3 = (w-501.1)*((w<501.1)?0.0490:0.0382);
    return 0.362*exp(-0.5*t1*t1) + 1.056*exp(-0.5*t2*t2) - 0.065*exp(-0.5*t3*t3);
}
float yFit_1931(float w)
{
    float t1 = (w-568.8)*((w<568.8)?0.0213:0.0247),
          t2 = (w-530.9)*((w<530.9)?0.0613:0.0322);
    return 0.821*exp(-0.5*t1*t1) + 0.286*exp(-0.5*t2*t2);
}
float zFit_1931(float w)
{
    float t1 = (w-437.0)*((w<437.0)?0.0845:0.0278),
          t2 = (w-459.0)*((w<459.0)?0.0385:0.0725);
    return 1.217*exp(-0.5*t1*t1) + 0.681*exp(-0.5*t2*t2);
}

vec3 xyzToRgb(vec3 XYZ)
{
    return XYZ * mat3( 3.240479, -1.537150, -0.498535,
                      -0.969256,  1.875991,  0.041556,
                       0.055648, -0.204043,  1.057311);
}

const float LAMBDA_MIN = 360.0;
const float LAMBDA_MAX = 700.0;

// Normalization so that E[spectral_weight(lambda)] = (1,1,1) for lambda uniform in [LAMBDA_MIN, LAMBDA_MAX]
// (computed by numerical integration of the fits above)
const vec3 SPECTRAL_NORM = vec3(2.655057, 3.346745, 3.501431);

vec3 spectral_weight(float lambda_nm)
{
    return xyzToRgb(vec3(xFit_1931(lambda_nm), yFit_1931(lambda_nm), zFit_1931(lambda_nm))) * SPECTRAL_NORM;
}
