
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR viewer: progressive unidirectional pathtracer kernel
//
// For fast shader compilation, the kernel is a single loop in which each iteration casts exactly one ray, either
// a path (continuation) ray or a shadow ray for next-event estimation. Thus the BVH traversal, the material
// resolve, the BSDF sampling, and the BSDF evaluation each occur at a single call site in the program, and
// nothing large is ever duplicated by inlining. Loop bounds are uniforms, so nothing is unrolled.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// ---- camera / accumulation
uniform mat4  u_cameraWorldMatrix;
uniform mat4  u_invProjectionMatrix;
uniform vec2  u_resolution;
uniform int   u_frame;
uniform float u_apertureRadius;
uniform float u_focusDistance;

// ---- integrator
uniform int   u_bounces;
uniform int   u_maxIterations;
uniform int   u_maxVolumeSteps;
uniform bool  u_walkGuiding;  // the guided random walk in scattering media (see walk_scatter)
uniform bool  u_sssDiffuse;   // the subsurface medium has the diffuse boundary (see closure.glsl)
uniform float u_fireflyClamp;
uniform bool  u_spectral;
uniform bool  u_smoothNormals;
uniform bool  u_cutouts;       // whether the material has cutouts (geometry_opacity < 1): see PT_PROBE
uniform bool  u_nullBoundaries; // whether it may have null boundaries (an index-matched transmission): see PT_PROBE
uniform bool  u_bulk;          // whether the material has an interior (transmission or subsurface): see the orientation
uniform vec4  u_lightGuide;    // the object's bounding sphere (center, radius; radius 0: off), see LIGHT_GUIDE
                               // of a vertex

// ---- output (a single render target: see aov.glsl). Accumulated by blending with a constant weight (the running
// mean): the radiance (rgb) and the square of its luminance (a), for the variance; or, with u_aov, the AOVs of the
// first visible surface (u_bounces = 0), packed.
uniform bool  u_aov;
// A preview path (an interactive frame, at a lower resolution: see Pathtracer.interactiveFrame): its camera ray goes
// through the center of the full-resolution pixel (of u_fullResolution) that the AOV pass shades (no jitter, no depth
// of field), so it hits the same first surface, whose AOVs the denoiser uses (it subtracts their emission, and divides
// the rest by their albedo).
uniform bool  u_preview;
uniform vec2  u_fullResolution;
// The AOV pass's chains through smooth glass (see aov_pending), in a preview: 1, the AOV pass at half resolution (into
// u_aovChainTex), where a chain's texel is marked by a negative distance; 2, the AOV pass at full resolution, where a
// chain is taken from a texel of u_aovChainTex nearby that holds one, rather than followed (0: followed)
uniform int       u_aovChains;
uniform sampler2D u_aovChainTex;

// ---- geometry: one BVH holding the OpenPBR object and the props
uniform BVH       u_bvh;
uniform sampler2D u_attrNormalMat; // xyz: vertex normal, w: material (0: props, 1: OpenPBR)
uniform sampler2D u_attrUV;        // xy: uv
uniform sampler2D u_attrTangent;   // xyzw: tangent (w = bitangent sign)
uniform sampler2D u_attrBaseNormal; // xyz: a displaced object's undisplaced normal (read if u_displaced)
uniform bool      u_hasUV;
uniform bool      u_hasTangents;

// ---- ground plane / props
uniform bool      u_groundEnabled;
uniform float     u_groundHeight;
uniform float     u_groundTexScale;
uniform sampler2D u_groundTexture;
uniform vec3      u_groundTint;
uniform vec3      u_neutralColor;

// ---- lighting
uniform sampler2D u_envMap;        // equirectangular radiance
uniform sampler2D u_envCdf;        // r: conditional CDF of each row, g: normalized luminance density f(u,v)
uniform sampler2D u_envMarginal;   // r: marginal CDF over rows
uniform vec2      u_envCdfSize;    // (W, H) of the CDF tables
uniform float     u_envIntensity;
uniform float     u_envRotation;
uniform bool      u_envVisible;    // whether the environment is visible to camera rays
uniform vec3      u_backgroundColor;
uniform vec3      u_sunDir;
uniform vec3      u_sunRadiance;   // radiance of the sun disk
uniform float     u_sunCosMax;     // cos of the sun angular radius
uniform vec3      u_lightSelect;   // probabilities of sampling the sun, the environment and the light box (see
                                   // arealight.glsl): in proportion to their power
uniform float     u_emissionScale; // radiance units per nit
uniform float     u_lengthScale;   // scene units per unit of the material length parameters (transmission_depth, subsurface_radius)

// Kernel features (see material.glsl): the volume code is needed only for transmission and subsurface, and the
// hero-wavelength code only for dispersion and thin-film iridescence. A kernel specialized to a material without
// them compiles that code out.
#define PT_VOLUMES  (OPENPBR_TRANSMISSION || OPENPBR_SUBSURFACE)
#define PT_SPECTRAL (OPENPBR_DISPERSION || OPENPBR_THIN_FILM)
// Shadow rays through surfaces. A path ray passes through the material where it's cut out (with the probability
// 1 - geometry_opacity) and through its null boundaries (an index-matched transmission: see closure.glsl), so a
// shadow ray must too: otherwise a leaf's cutouts would let the light through to the paths but not to the light
// samples (the shadows would be too dark), and the light behind an object of IOR 1 (its shadow, and the light in a
// volume inside it) would come only from the paths that happen to hit the light: noise. With either (u_cutouts,
// u_nullBoundaries), a shadow ray finds its nearest hit (not just any hit); if that's the material, it's resolved
// (at the single resolve site, as a path vertex would be), and the light sample is attenuated by 1 - opacity there,
// or with null boundaries by the null event's weight (the closure prepared at the single prepare site), the expected
// weight of a path that passes; and the shadow ray goes on past the surface. Through a null boundary, it enters or
// leaves the medium inside, and takes the medium's transmittance (exp(-sigma_t d) over the distance d in it).
// (The null-boundary code, PT_NULLS, is compiled only into the kernels of materials that may have them, an
// index-matched transmission (see mayHaveNullBoundaries in schema.js): it slows a kernel down even where it's unused,
// a subsurface material's by ~35%, glass and smoke by 4-8%.)
#define PT_NULLS    OPENPBR_NULL_BOUNDARIES
#define PT_PROBE    (OPENPBR_OPACITY || PT_NULLS)
// The continuation guided towards the lights (see LIGHT_GUIDE), for the light that comes through a transmission: only
// in the specialized kernels (it adds ~30% to a glass's compile time, 18 s rather than 14 on a loaded machine; the
// general kernel, used until the specialized one is ready, computes the same estimate without it, with more noise).
#ifdef OPENPBR_SPECIALIZE
#define PT_LIGHT_GUIDE OPENPBR_TRANSMISSION
#else
#define PT_LIGHT_GUIDE 0
#endif

const int MAT_PROPS   = 0;
const int MAT_OPENPBR = 1;
const int MAT_GROUND  = 2;
const int MAT_LIGHT   = 3; // the light box

/////////////////////////////////////////////////////////////////////////
// Ray casting: a single traversal routine, for both closest-hit and shadow (any-hit) queries
/////////////////////////////////////////////////////////////////////////

float hit_dist;
uvec3 hit_face;
vec3  hit_bary;
vec3  hit_Ng;
int   hit_mat;

// (light_sides: the sides of the light box that are an obstacle to the ray: 0 neither, 1 its front (emitting) side,
// 2 both)
bool trace_scene(vec3 ro, vec3 rd, float tmax, bool any_hit, int light_sides)
{
    hit_dist = tmax;
    bool found = false;

    // analytic ground plane
    if (u_groundEnabled && abs(rd.y) > 1.0e-9)
    {
        float t = (u_groundHeight - ro.y)/rd.y;
        if (t > 0.0 && t < hit_dist)
        {
            hit_dist = t; found = true; hit_mat = MAT_GROUND; hit_Ng = vec3(0.0, 1.0, 0.0);
            if (any_hit) return true;
        }
    }

    // the light box (analytic too)
    if (light_sides > 0)
    {
        float t = area_intersect(ro, rd);
        if (t > 0.0 && t < hit_dist && (light_sides == 2 || dot(rd, area_normal()) < 0.0))
        {
            hit_dist = t; found = true; hit_mat = MAT_LIGHT; hit_Ng = area_normal();
            if (any_hit) return true;
        }
    }

    vec3 invDir = 1.0/rd;
    uint stack[40];
    int ptr = 0;
    stack[0] = 0u;
    while (ptr >= 0 && ptr < 39)
    {
        uint node = stack[ptr];
        ptr--;
        vec3 bmin = texelFetch1D(u_bvh.bvhBounds, node*2u + 0u).xyz;
        vec3 bmax = texelFetch1D(u_bvh.bvhBounds, node*2u + 1u).xyz;
        vec3 t0 = (bmin - ro)*invDir;
        vec3 t1 = (bmax - ro)*invDir;
        vec3 tlo = min(t0, t1), thi = max(t0, t1);
        float tn = max(max(tlo.x, tlo.y), max(tlo.z, 0.0));
        float tf = min(min(thi.x, thi.y), thi.z);
        if (tn > tf || tn > hit_dist) continue;

        uvec2 info = uTexelFetch1D(u_bvh.bvhContents, node).xy;
        if ((info.x & 0xffff0000u) != 0u)
        {
            // leaf: test triangles
            uint count = info.x & 0x0000ffffu;
            uint offset = info.y;
            for (uint i = offset; i < offset + count; ++i)
            {
                uvec3 idx = uTexelFetch1D(u_bvh.index, i).xyz;
                vec3 a = texelFetch1D(u_bvh.position, idx.x).xyz;
                vec3 b = texelFetch1D(u_bvh.position, idx.y).xyz;
                vec3 c = texelFetch1D(u_bvh.position, idx.z).xyz;
                vec3 e1 = b - a, e2 = c - a;
                vec3 pv = cross(rd, e2);
                float det = dot(e1, pv);
                if (abs(det) < 1.0e-12) continue;
                float invDet = 1.0/det;
                vec3 tv = ro - a;
                float u = dot(tv, pv)*invDet;
                if (u < 0.0 || u > 1.0) continue;
                vec3 qv = cross(tv, e1);
                float v = dot(rd, qv)*invDet;
                if (v < 0.0 || u + v > 1.0) continue;
                float t = dot(e2, qv)*invDet;
                if (t > 0.0 && t < hit_dist)
                {
                    hit_dist = t; found = true;
                    hit_face = idx;
                    hit_bary = vec3(1.0 - u - v, u, v);
                    hit_Ng = normalize(cross(e1, e2));
                    hit_mat = -1; // determined from the vertex attributes
                    if (any_hit) return true;
                }
            }
        }
        else
        {
            uint left = node + 1u;
            uint right = info.y;
            uint axis = info.x & 0x0000ffffu;
            bool leftFirst = rd[axis] >= 0.0;
            ptr++; stack[ptr] = leftFirst ? right : left;
            ptr++; stack[ptr] = leftFirst ? left : right;
        }
    }
    return found;
}

/////////////////////////////////////////////////////////////////////////
// Lighting: importance-sampled environment and sun disk
/////////////////////////////////////////////////////////////////////////

vec3 env_rotate(vec3 d, float s)
{
    float c = cos(u_envRotation), sn = s*sin(u_envRotation);
    return vec3(c*d.x - sn*d.z, d.y, sn*d.x + c*d.z);
}

vec2 dir_to_equirect(vec3 d)
{
    d = env_rotate(d, 1.0);
    return vec2(atan(d.z, d.x)*(0.5*RECIPROCAL_PI) + 0.5, asin(clamp(d.y, -1.0, 1.0))*RECIPROCAL_PI + 0.5);
}

vec3 equirect_to_dir(vec2 uv)
{
    float phi = (uv.x - 0.5)*PI2;
    float theta = (uv.y - 0.5)*PI; // latitude
    vec3 d = vec3(cos(theta)*cos(phi), sin(theta), cos(theta)*sin(phi));
    return env_rotate(d, -1.0);
}

vec3 env_radiance(vec3 d)
{
    return u_envIntensity * textureLod(u_envMap, dir_to_equirect(d), 0.0).rgb;
}

float env_pdf(vec3 d)
{
    vec2 uv = dir_to_equirect(d);
    float f = texelFetch(u_envCdf, ivec2(min(uv*u_envCdfSize, u_envCdfSize - 1.0)), 0).g;
    float cos_lat = sqrt(max(0.0, 1.0 - d.y*d.y));
    return f / max(2.0*PI*PI*cos_lat, 1.0e-8);
}

// binary search for the first CDF entry exceeding x, in row y of the given table (size n)
int cdf_search(sampler2D tex, int row, int n, float x)
{
    int lo = 0, hi = n - 1;
    for (int it = 0; it < 16 && lo < hi; ++it)
    {
        int mid = (lo + hi)/2;
        if (texelFetch(tex, ivec2(mid, row), 0).r < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

// (r: two uniform numbers)
vec3 env_sample(vec2 r, out float pdf)
{
    int W = int(u_envCdfSize.x), H = int(u_envCdfSize.y);
    float xv = r.x, xu = r.y;
    int row = cdf_search(u_envMarginal, 0, H, xv);
    float c0 = row > 0 ? texelFetch(u_envMarginal, ivec2(row - 1, 0), 0).r : 0.0;
    float c1 = texelFetch(u_envMarginal, ivec2(row, 0), 0).r;
    float v = (float(row) + clamp((xv - c0)/max(c1 - c0, 1.0e-12), 0.0, 1.0))/float(H);
    int col = cdf_search(u_envCdf, row, W, xu);
    float d0 = col > 0 ? texelFetch(u_envCdf, ivec2(col - 1, row), 0).r : 0.0;
    float d1 = texelFetch(u_envCdf, ivec2(col, row), 0).r;
    float u = (float(col) + clamp((xu - d0)/max(d1 - d0, 1.0e-12), 0.0, 1.0))/float(W);
    vec3 d = equirect_to_dir(vec2(u, v));
    pdf = env_pdf(d);
    return d;
}

float sun_pdf(vec3 d)
{
    if (u_sunCosMax >= 1.0 || dot(d, u_sunDir) < u_sunCosMax) return 0.0;
    return 1.0/(PI2*(1.0 - u_sunCosMax));
}

vec3 sun_radiance(vec3 d)
{
    return (u_sunCosMax < 1.0 && dot(d, u_sunDir) >= u_sunCosMax) ? u_sunRadiance : vec3(0.0);
}

vec3 sun_sample(vec2 r)
{
    float cosT = mix(u_sunCosMax, 1.0, r.x);
    float sinT = sqrt(max(0.0, 1.0 - cosT*cosT));
    float phi = PI2*r.y;
    Basis b = makeBasis(u_sunDir);
    return localToWorld(vec3(sinT*cos(phi), sinT*sin(phi), cosT), b);
}

// Light-aware lobe selection (see openpbr_light_aware in closure.glsl): the angle (radians, about) by which the
// direction m from p misses the lights that a narrow reflection lobe sees only by its own sampling: the light box (its
// front), the sun's disk, and the environment's bright parts (over 16 times its mean radiance: softboxes, a sun in the
// image; there, exactly). (Occlusion isn't considered: an occluded light only makes the choice less useful.)
float light_gap(vec3 p, vec3 m)
{
    float gap = 1.0e9;
    if (u_areaEnabled && u_lightSelect.z > 0.0)
    {
        vec3 n = area_normal();
        float dn = dot(m, n), h = dot(p - u_areaCenter, n);
        if (dn < 0.0 && h > 0.0)
        {
            // (how far m's hit of the light's plane misses the rectangle, over the distance to the hit)
            float t = -h/dn;
            vec3 q = p + t*m - u_areaCenter;
            float lu = length(u_areaU), lv = length(u_areaV);
            vec2 miss = max(vec2(abs(dot(q, u_areaU))/lu - lu, abs(dot(q, u_areaV))/lv - lv), 0.0);
            gap = length(miss)*(-dn)/t;
        }
    }
    if (u_lightSelect.x > 0.0 && u_sunCosMax < 1.0)
        gap = min(gap, max(acos(clamp(dot(m, u_sunDir), -1.0, 1.0)) - acos(u_sunCosMax), 0.0));
    if (u_lightSelect.y > 0.0 && 4.0*PI*env_pdf(m) > 16.0) gap = 0.0;
    return gap;
}

// The density of the light sampling of the sky (the sun and the environment, at infinity) in the direction d: the
// sky's radiance is estimated by the light sampling, and by the BSDF sampling of escaped rays, combined by MIS. (The
// light box, a separate light, has its own pair of strategies: see the light box hit and area_pdf.)
float light_pdf(vec3 d)
{
    return u_lightSelect.x*sun_pdf(d) + u_lightSelect.y*env_pdf(d);
}

vec3 sky_radiance(vec3 d)
{
    return env_radiance(d) + sun_radiance(d);
}

float power_heuristic(float a, float b)
{
    float a2 = a*a, b2 = b*b;
    return (a2 + b2 > 0.0) ? a2/(a2 + b2) : 0.0;
}

// ---- LIGHT_GUIDE: the continuation guided towards the lights, through the object
// The light that reaches a surface through a transmissive object (the shader ball's inner sphere through its glass
// shell, the ground under a glass) can't be sampled by next-event estimation: the object refracts, and it blocks the
// shadow ray. Only a continuation that happens to leave towards the light, and to be refracted onto it, brings that
// light (a caustic): a diffuse surface's BSDF sampling finds the default light box about one time in twenty, so the
// light comes as rare bright samples, noise that converges slowly. So at the props and the ground (outside media),
// where the object may stand between them and the light box or the sun (behind_object), the light that arrives from
// the directions w towards those lights in which the object is the nearest surface (c(w) = 1, otherwise 0) is
// estimated with the light sample's direction: it's a candidate continuation, weighted f cos / p_light (p_light: the
// density of the light's sampling; a direction towards the light box is a candidate if it's the light box's sample,
// towards the sun the sun's, so that each direction has one density); its shadow ray finds its nearest hit (not
// just any hit), and if that's the object, the path goes on in that direction with the probability
// LIGHT_GUIDE_P (weighted 1/LIGHT_GUIDE_P), from that hit, or else in the BSDF sample's direction (weighted
// 1/(1 - LIGHT_GUIDE_P)). The BSDF sample's continuation estimates the rest, the light weighted 1 - c(w): it ends
// where it meets the object in a direction towards those lights. Through a shell or a pane, refracted only a little,
// the light sample's direction often still reaches the light. Each of the two estimates is unbiased, and the choice
// between them is a Russian roulette, so their sum is too. The light sampling itself (next-event estimation, with MIS
// against the BSDF sampling) is unchanged: where the light is in view, so is the estimate.
// On the shader ball in the default lighting (1024 spp), the variance over the image: thin-walled water x0.33 (its
// inner sphere x0.2-0.3, at 11% more time per sample); water x0.83 (the inner sphere where the light box shines
// through the shell x0.62, but the ground in the ball's shadow x1.24: there the guided paths seldom get past the
// opaque inner sphere, and the BSDF sample's continuation has fewer paths). With the probability 1/2, water's was
// x0.99 (the ground in the shadow x1.8).
const float LIGHT_GUIDE_P = 0.25;

// Whether the object (its bounding sphere, u_lightGuide) may stand between the point p and the light box or the sun:
// the sphere and the light overlap, seen from p (or p is inside the sphere)
bool behind_object(vec3 p)
{
    vec3 c = u_lightGuide.xyz - p;
    float d = length(c), R = u_lightGuide.w;
    if (d <= R) return true;
    c /= d;
    // (the angle between c and the direction of a light is at most the sphere's angular radius a plus the light's b:
    // their cosine is at least cos(a + b) = cos a cos b - sin a sin b)
    float sa = R/d, ca = sqrt(1.0 - sa*sa);
    if (u_areaEnabled && u_lightSelect.z > 0.0)
    {
        vec3 l = u_areaCenter - p;
        float h = length(u_areaU + u_areaV), dl = length(l), k = inversesqrt(dl*dl + h*h); // (h: the half diagonal)
        if (dot(c, l)/dl >= (ca*dl - sa*h)*k) return true;
    }
    float cb = u_sunCosMax, sb = sqrt(max(1.0 - cb*cb, 0.0));
    return u_lightSelect.x > 0.0 && dot(c, u_sunDir) >= ca*cb - sa*sb;
}

// Which light the direction d from the point p is towards: 1 the light box (its front side), 2 the sun's disk (where
// the light box isn't in front of it; not a sun of no size, a direction no continuation can take), 0 neither
int light_toward(vec3 p, vec3 d)
{
    if (u_areaEnabled && u_lightSelect.z > 0.0 && dot(p - u_areaCenter, area_normal()) > 0.0 &&
        area_intersect(p, d) > 0.0) return 1;
    return (u_lightSelect.x > 0.0 && u_sunCosMax < 1.0 && dot(d, u_sunDir) >= u_sunCosMax) ? 2 : 0;
}

// Whether the last hit of trace_scene is the object's
bool object_hit() { return hit_mat == -1 && texelFetch1D(u_attrNormalMat, hit_face.x).w > 0.5; }

/////////////////////////////////////////////////////////////////////////
// Volumes
/////////////////////////////////////////////////////////////////////////

vec3  med_sigma_t;
vec3  med_albedo;
vec3  med_C;            // the medium's multiple-scattering albedo (what a thick slab of it reflects), for walk_q
float med_g;
bool  med_scattering;
bool  med_absorbing;
bool  med_diffuse_exit; // the subsurface medium with the diffuse boundary: a walk leaves it at the first boundary hit
bool  med_subsurface;   // the subsurface medium (else the translucent one)
// A medium entered through a null boundary (see PT_PROBE) is lit through it: a walk in it takes a light sample at
// each scattering event (next-event estimation, combined with the walk's sampling of the next direction by MIS), and
// the shadow ray passes out through the boundary. (Through a refracting boundary, a straight shadow ray can't reach a
// light, so a walk in a refracting medium is lit only where it reaches the boundary.)
bool  med_null;

// The direction at the angle acos(mu) from the axis d, at the azimuth 2 pi u
vec3 direction_around(vec3 d, float mu, float u)
{
    mu = clamp(mu, -1.0, 1.0);
    float s = sqrt(max(0.0, 1.0 - mu*mu)), phi = PI2*u;
    Basis b = makeBasis(d);
    return normalize(mu*d + s*(cos(phi)*b.tW + sin(phi)*b.bW));
}

// The Henyey-Greenstein phase function, of the cosine of the scattering angle (the angle between the directions of
// propagation before and after: g > 0 scatters forward)
float hg_phase(float cosT, float g)
{
    float d = 1.0 + g*g - 2.0*g*cosT;
    return (1.0 - g*g)/(2.0*PI2*d*sqrt(d));
}

// Sample the Henyey-Greenstein phase function around the direction d
vec3 sample_hg(vec3 d, float g)
{
    float u = rand(rng_seed), v = rand(rng_seed);
    float cosT;
    if (abs(g) < 1.0e-3) cosT = 1.0 - 2.0*u;
    else
    {
        float s = (1.0 - g*g)/(1.0 - g + 2.0*g*u);
        cosT = (1.0 + g*g - s*s)/(2.0*g);
    }
    return direction_around(d, cosT, v);
}

// ---- the guided random walk (Dwivedi sampling)
// In a medium of high albedo, a classic random walk (its distances and directions sampled from the medium's own
// distributions) wanders: most walks that start at the surface come out again, but many only after hundreds of
// steps, and those make both the noise and the cost (a GPU warp waits for its longest walk). Krivanek and d'Eon ("A
// Zero-variance-based Sampling Scheme for Monte Carlo Subsurface Scattering", 2014) steer the walk towards the surface
// with the asymptotic solution of a half-space: there the importance of a point (the expected light that it sends out
// through the surface) decays with the depth z as exp(-z/(v0 l)), where l is the mean free path and v0 the
// "diffusion length" of the medium, in mean free paths (v0 -> 1 as the albedo a -> 0; v0 ~ 1/sqrt(3 (1 - a)) as
// a -> 1). Sampling the transport in proportion to this importance gives
//   directions   p(mu) = 1 / (2 pi ln((v0 + 1)/(v0 - 1)) (v0 - mu)),  mu: the cosine with the outward normal
//   distances    as for the extinction sigma_t (1 - mu/v0): longer steps towards the surface, shorter away from it.
// It assumes a flat boundary (the tangent plane where the walk entered the medium, or was last reflected back into
// it) and isotropic scattering, so the guided steps are combined with the classic ones by one-sample multiple
// importance sampling (the balance heuristic over both strategies at each step, as in Cycles): the estimate stays
// unbiased, and each step's weight is never more than 1/(1 - walk_frac) times the classic walk's.
vec3  walk_N;      // the guide: the outward normal of the boundary where the walk entered the medium (or was reflected)
float walk_v0;     // the medium's diffusion length v0, for its highest albedo
float walk_lnv;    // ln((v0 + 1)/(v0 - 1))
float walk_frac;   // the probability of a guided direction at a scattering event (0: no guiding)
float walk_mu;     // the cosine of the current direction with walk_N
float walk_ratio;  // the guided PDF of the current direction over its phase function value; < 0 if the direction isn't
                   // the walk's (the first step, refracted in through the boundary), whose distance is sampled classically
bool  walk_guided; // whether the current direction was guided (its distance is then sampled with the stretched sigma_t)

// ---- the hero channel of a walk
// A medium's extinction differs between the color channels (subsurface_radius_scale: red light goes deeper than
// blue), but a walk can sample its distances for one of them only: its "hero" channel h, chosen once for the whole walk
// with the probabilities q. The other channels follow the same walk, and each channel c's estimate is weighted by the
// balance heuristic over the three ways the walk could have been sampled (with each channel as the hero):
//     beta_c F_c / sum_k q_k P_k
// beta: the throughput where the walk began; F_c: the walk's transport in channel c (the product of its steps' sigma_s
// Tr, and the last one's Tr); P_k: the PDF of the walk's distances (and guided directions) if channel k were the hero.
// This is hero wavelength sampling (Wilkie et al., "Hero Wavelength Spectral Sampling", EGSR 2014) over the color
// channels. Channel c's weight is at most F_c/(q_c P_c): 1/q_c times what a walk of its own would give it. Over a long
// walk the P_k diverge, and the walk carries mostly its hero's color (times 1/q_h): its color noise is that of the
// choice of h. As a single
// choice, it can be stratified: the path's first walk takes h from a low-discrepancy sequence (qmc_hero, see main), so
// that a pixel's successive samples, and neighboring pixels, take the channels in turn, and their colors average out.
// (Cycles chooses a channel at each step, in proportion to the throughput, which can't be stratified.)
// q is in proportion to the light each channel brings in (|beta|) times the light the medium gives back (its
// multiple-scattering albedo, with a floor), mixed with 10% of the uniform choice, so that no channel's estimate relies
// on the others' walks alone.
vec3  walk_q;      // the probabilities of the hero channel
int   walk_hero;   // the hero channel h
vec3  walk_F;      // the walk's transport so far, and its PDF with each channel as the hero, both scaled so that the
vec3  walk_P;      //   largest PDF is 1 (only their ratios matter; the products themselves would underflow)
vec3  walk_beta;   // the throughput where the walk began (and the weights of its reflections back into the medium)
bool  walk_new;    // whether the next step starts a walk (set on entering a medium)

// The guiding of a walk in the current medium (med_*)
void walk_setup()
{
    walk_new = true;
    // the diffusion length of isotropic scattering, as a fit of the albedo (Meng et al., "Improving the Dwivedi
    // Sampling Scheme", 2016, eq. 67)
    float a = clamp(maxComponent(med_albedo), 0.01, 0.9999);
    walk_v0 = 1.0/sqrt(1.0 - pow(a, 2.44294 - 0.0215813*a + 0.578637/a));
    walk_lnv = log((walk_v0 + 1.0)/max(walk_v0 - 1.0, 1.0e-6));
    // (Cycles' compromise between the guided and the classic steps: half each for isotropic scattering, and less
    // guiding as the phase function gets more anisotropic, since the guiding assumes isotropic scattering)
    walk_frac = (u_walkGuiding && walk_v0 > 1.001) ? 1.0 - max(0.5, pow(abs(med_g), 0.125)) : 0.0;
    walk_ratio = -1.0;
    walk_guided = false;
}

// The next direction of the walk after a scattering event (d: the direction before it)
vec3 walk_scatter(vec3 d)
{
    walk_guided = rand(rng_seed) < walk_frac;
    vec3 wo;
    if (walk_guided)
    {
        // mu from p(mu), by inverting its CDF
        float mu = walk_v0 - (walk_v0 + 1.0)*exp(-rand(rng_seed)*walk_lnv);
        wo = direction_around(walk_N, mu, rand(rng_seed));
    }
    else wo = sample_hg(d, med_g);
    walk_mu = dot(wo, walk_N);
    walk_ratio = (walk_frac > 0.0) ? 1.0/(PI2*(walk_v0 - walk_mu)*walk_lnv*hg_phase(dot(d, wo), med_g)) : -1.0;
    return wo;
}

// The density of walk_scatter's direction wo after d (the mixture of the phase function and the guided distribution),
// for the MIS of a light sample at a scattering event
float walk_dir_pdf(vec3 d, vec3 wo)
{
    float p = hg_phase(dot(d, wo), med_g);
    if (walk_frac > 0.0) p = mix(p, 1.0/(PI2*(walk_v0 - dot(wo, walk_N))*walk_lnv), walk_frac);
    return p;
}

// The extinction of the translucent medium (transmission_color is the transmittance at transmission_depth)
vec3 translucent_sigma_t()
{
    return (M.transmission_depth > 0.0) ? -log(max(M.transmission_color, vec3(1.0e-4)))/(M.transmission_depth*u_lengthScale)
                                        : vec3(0.0);
}

void set_medium_translucent()
{
    med_g = clamp(M.transmission_scatter_anisotropy, -0.95, 0.95);
    med_sigma_t = translucent_sigma_t();
    // (PR #286: transmission_scatter is the single-scattering albedo)
    med_albedo = (M.transmission_depth > 0.0) ? M.transmission_scatter : vec3(0.0);
    // (the multiple-scattering albedo of a half-space of the medium, by van de Hulst's fit, as in set_medium_subsurface)
    vec3 s = sqrt(max(vec3(1.0) - med_albedo, vec3(0.0))/(vec3(1.0) - med_g*med_albedo));
    med_C = (vec3(1.0) - s)*(vec3(1.0) - 0.139*s)/(vec3(1.0) + 1.17*s);
    med_absorbing = maxComponent(med_sigma_t) > 0.0;
    med_scattering = med_absorbing && maxComponent(med_albedo) > 0.0;
    med_diffuse_exit = false;
    med_subsurface = false;
    med_null = false;
    walk_setup();
}

void set_medium_subsurface()
{
    // The single-scattering albedo for which the medium's multiple-scattering albedo (the light that comes back out,
    // of what enters) is subsurface_color (spec section Subsurface), corrected for the phase function's anisotropy by
    // the similarity relation: alpha = (1 - s^2)/(1 - g s^2). With the dielectric boundary, s^2 from the fit of
    // Chiang et al. 2016, which includes the boundary's effect; with the diffuse boundary (an index-matched one, which
    // a walk leaves at its first hit), s from the inversion of van de Hulst's albedo of a half-space,
    // C = (1 - s)(1 - 0.139 s)/(1 + 1.17 s), as the spec gives it.
    float g = clamp(M.subsurface_scatter_anisotropy, -0.95, 0.95);
    vec3 A = M.subsurface_color;
    vec3 s2;
    if (u_sssDiffuse)
    {
        vec3 s = 4.09712 + 4.20863*A - sqrt(9.59217 + 41.6808*A + 17.7126*A*A);
        s2 = s*s;
    }
    else s2 = exp(-11.43*A + 15.38*A*A - 13.91*A*A*A);
    med_g = g;
    med_albedo = (vec3(1.0) - s2)/(vec3(1.0) - g*s2);
    med_C = A;
    med_diffuse_exit = u_sssDiffuse;
    med_subsurface = true;
    med_null = false;
    vec3 r = max(M.subsurface_radius * M.subsurface_radius_scale * u_lengthScale, vec3(1.0e-6));
    med_sigma_t = 1.0/r;
    med_absorbing = true;
    med_scattering = true;
    walk_setup();
}

/////////////////////////////////////////////////////////////////////////
// Main
/////////////////////////////////////////////////////////////////////////


const int RAY_PATH   = 0;
const int RAY_SHADOW = 1;

const int   AOV_CHAIN = 8;      // the most surfaces the AOV pass passes through (see aov_pending)
const float AOV_FAR   = 1.0e7;  // the distance of the virtual surface of a chain that leaves the scene

float ray_eps(vec3 p) { return 2.0e-4 * max(1.0, maxComponent(abs(p))); }

// (u_aovChains 2) The chain of this pixel, from the texel of u_aovChainTex that it's in: its own, if it's that texel's
// center (as a preview's paths are, see center_pixel in aov.glsl); otherwise that texel's, or if that one holds none,
// that of a texel on the side of its center that this pixel is on, if one does
bool aov_chain_texel(out vec4 t)
{
    ivec2 p = ivec2(gl_FragCoord.xy), F = ivec2(u_fullResolution), H = textureSize(u_aovChainTex, 0);
    ivec2 h = (p*H)/F, d = sign(p - ((2*h + 1)*F)/(2*H));
    for (int k = 0; k < 4; ++k)
    {
        ivec2 o = ivec2(k & 1, k >> 1)*d;
        if (k > 0 && o == ivec2(0)) continue;
        t = texelFetch(u_aovChainTex, clamp(h + o, ivec2(0), H - 1), 0);
        if (t.b < 0.0) return true;
    }
    return false;
}

void main()
{
    vec2 frag = gl_FragCoord.xy;
    rng_path = pcg_hash(uint(frag.x) + 4096u*uint(frag.y)) ^ pcg_hash(uint(u_frame)*1664525u + 1013904223u);
    rng_seed = rng_path;

    // primary ray, with box-filtered pixel jitter and optional thin-lens depth of field (or through the center of the
    // full-resolution pixel under this one's center: for the AOVs, and preview paths; see center_pixel in aov.glsl)
    bool centered = u_aov || u_preview;
    ivec2 fp = center_pixel(ivec2(frag), u_resolution, u_fullResolution);
    vec2 ndc = centered ? -1.0 + 2.0*(vec2(fp) + 0.5)/u_fullResolution
                        : -1.0 + 2.0*((frag + vec2(rand(rng_seed), rand(rng_seed)) - 0.5)/u_resolution);
    vec3 ro, rd;
    ndcToCameraRay(ndc, u_cameraWorldMatrix, u_invProjectionMatrix, ro, rd);
    rd = normalize(rd);
    if (u_apertureRadius > 0.0 && !centered)
    {
        vec3 camPos   = (u_cameraWorldMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 camFwd   = normalize((u_cameraWorldMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
        vec3 camRight = normalize((u_cameraWorldMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
        vec3 camUp    = cross(camRight, camFwd);
        vec3 pf = camPos + rd * (u_focusDistance/max(dot(rd, camFwd), 1.0e-4));
        float r = u_apertureRadius*sqrt(rand(rng_seed)), phi = PI2*rand(rng_seed);
        ro = camPos + r*(cos(phi)*camRight + sin(phi)*camUp);
        rd = normalize(pf - ro);
    }
    float tmax = HUGE_DIST;

    // ---- low-discrepancy samples, for the path's first scattering vertex and its first walk
    // The first vertex, the surface seen in the pixel, carries most of the image. Its BSDF sample (the lobe, then the
    // direction) and its light sample (the light, then the point on it) take their numbers from Kronecker sequences
    // over the pixel's samples (see qmc in rng.glsl), so do the wavelength and the hero channel of the first random
    // walk (see walk_q): the pixel's mean then converges nearly as 1/n where the integrand is smooth (the reflection
    // of the environment, a soft shadow), rather than as 1/sqrt(n). Each sequence is shifted by its own offset per
    // pixel, so that each sample is still uniformly distributed, and the estimate unbiased (a Cranley-Patterson
    // rotation): a hash, or for the wavelength and the hero channel, whose noise is color, the R2 sequence of the
    // pixel's coordinates (two different ones), so that any few neighboring pixels span their range, and the color
    // noise averages out in the denoiser's filter. The BSDF's and the light's directions share the 2D sequence (with
    // other offsets): the two samples estimate separate terms of the sum, so only the dimensions within each must be
    // independent. A dimension is used once per path (twice, its two uses would be correlated); the later vertices
    // draw random numbers, as their paths have spread out by then.
    uint qmc_n = uint(u_frame);
    uint h0 = pcg_hash(uint(frag.x) + 4096u*uint(frag.y) + 0x5BD1E995u);
    uint h1 = pcg_hash(h0), h2 = pcg_hash(h1), h3 = pcg_hash(h2), h4 = pcg_hash(h3), h5 = pcg_hash(h4);
    bool  qmc_vertex = true;                                          // (until the first vertex has used them)
    float qmc_lobe   = qmc(qmc_n, QMC_SQRT2, h0);
    vec2  qmc_dir    = vec2(qmc(qmc_n, QMC_R2_X, h1), qmc(qmc_n, QMC_R2_Y, h2));
    float qmc_light  = qmc(qmc_n, QMC_SQRT6, h3);
    vec2  qmc_point  = vec2(qmc(qmc_n, QMC_R2_X, h4), qmc(qmc_n, QMC_R2_Y, h5));
    bool  qmc_walk   = true;                                          // (until the first walk has used it)
    float qmc_hero   = qmc(qmc_n, QMC_SQRT3, uint(frag.x)*QMC_R2_Y + uint(frag.y)*QMC_R2_X);

    // The wavelength, for dispersion and thin-film iridescence (spectral rendering): it's chosen at the path's first
    // vertex on the material, since nothing else depends on it, so that the paths that don't reach the material have
    // no spectral (color) noise. It's stratified over the samples of the pixel (a golden-ratio sequence), offset per
    // pixel by the R2 low-discrepancy sequence of the pixel's coordinates, so that any few neighboring pixels span
    // the spectrum: the color noise then averages out in the denoiser's filtering and upsampling.
    vec3 throughput = vec3(1.0);
    cl_lambda = 550.0;
#if PT_SPECTRAL
    bool spectral_path = false;
    float lambda_u = qmc(qmc_n, QMC_GOLDEN, uint(frag.x)*QMC_R2_X + uint(frag.y)*QMC_R2_Y);
#endif

    // Auxiliary outputs (the AOV pass, u_aov), of the first visible surface (the background: albedo 1, no normal,
    // depth 0), for the denoiser's guides; or, behind smooth glass, of the surface seen through it ("primary surface
    // replacement", as in NVIDIA's real-time denoisers): the ray follows the glass's smooth transmission (and inside it,
    // its total internal reflection) wherever most paths do (see openpbr_specular_chain), through at most AOV_CHAIN
    // surfaces, and the AOVs are those of the first other surface, its albedo tinted by the chain's (the Fresnel
    // transmittance, the absorption of the glass), at the distance along the chain. Without this, the denoiser's
    // filter, guided by the glass's own smooth surface, blurs what's seen through it. (The chain is deterministic, not
    // the paths' chains, which vary from sample to sample: an edge-stopping filter needs clean guides.) A chain that
    // leaves the scene ends on a virtual surface far away (at AOV_FAR), with the environment it sees as its emission.
    // To that albedo is added the albedo of what the surfaces entered reflect themselves (aov_own: the glass's Fresnel
    // reflection), so that it's the albedo of all that the pixel shows. With the chain's alone, the demodulation
    // (radiance / albedo) divided the reflection, which the chain doesn't tint, by the chain's tint: the gray
    // reflection of a deep blue glass turned yellow (the tint's complement), and the filter spread that around the
    // silhouettes, where the reflection is strong. (In a preview, the chains are traced at half resolution: see
    // u_aovChains.)
    bool  aov_pending = true;
    vec3  aov_albedo = vec3(1.0), aov_normal = vec3(0.0);
    float aov_depth = 0.0;
    int   aov_chain = 0;    // the surfaces passed through
    vec3  aov_own = vec3(0.0); // the albedo of what the surfaces entered reflect (seen through the chain before them)
    bool  aov_in_bulk = false; // whether its light comes mostly from beneath its surface (see aov_bulk in aov.glsl)
    float aov_len = 0.0;    // the distance along the chain

    vec3 L = vec3(0.0);
    int  kind = RAY_PATH;
    int  bounce = 0;
    int  volume_steps = 0;
    int  vertex_count = 0;  // (surface hits and volume events: the key of each one's random numbers, see rng_vertex)
    bool in_dielectric = false;
    med_absorbing = false; med_scattering = false; med_diffuse_exit = false; med_subsurface = false; med_null = false;
    med_sigma_t = vec3(0.0); med_albedo = vec3(0.0); med_C = vec3(0.0); med_g = 0.0;
    walk_setup(); walk_N = vec3(0.0, 0.0, 1.0); walk_mu = 0.0;
    walk_q = vec3(1.0/3.0); walk_hero = 0; walk_F = vec3(1.0); walk_P = vec3(1.0); walk_beta = vec3(1.0);
    float pdf_prev = 0.0;   // BSDF PDF of the previous scattering
    bool  mis_prev = false; // whether the previous vertex did light sampling (so a light hit needs MIS)
    float null_dist = 0.0;  // the distance from the previous scattering, through null boundaries (for the light box's MIS)
    bool  terminate_after_shadow = false;

    // the light sample of the last vertex: its (already weighted) contribution, added if the shadow ray is unoccluded
    // (up to sh_tmax, the distance to the light box, if it's the light sampled); and the medium the shadow ray is in
    bool  sh_active = false;
    bool  sh_area = false;
    float sh_tmax = HUGE_DIST;
    vec3  sh_contrib = vec3(0.0);
    bool  sh_in_medium = false;
    vec3  sh_sigma_t = vec3(0.0);
    vec3  cont_ro = ro, cont_rd = rd;
    float sample_dist = HUGE_DIST;
    // the light guide (see LIGHT_GUIDE): whether the light sample's direction is a candidate continuation (its weight,
    // the throughput before the vertex's continuation), and whether the BSDF sample's continuation ends at the object
    bool  lg_pending = false;
#if PT_LIGHT_GUIDE
    bool  lg_kill = false;
    vec3  lg_wgt = vec3(0.0), lg_th = vec3(0.0), lg_beta = vec3(0.0);
#endif

    // (shadow rays that may pass through surfaces, see PT_PROBE: they find their nearest hit)
    bool nulls = false, probing = false;
#if PT_NULLS
    nulls = u_nullBoundaries;
#endif
#if PT_PROBE
    probing = u_cutouts || nulls;
#endif

    for (int iter = 0; iter < u_maxIterations; ++iter)
    {
#if PT_VOLUMES
        // in a scattering medium, sample a free-flight distance, in the walk's hero channel (see walk_q)
        bool in_scattering = (kind == RAY_PATH) && in_dielectric && med_scattering;
        if (in_scattering)
        {
            rng_vertex(uint(++vertex_count));
            if (walk_new)
            {
                // a new walk: its hero channel
                walk_new = false;
                vec3 w = abs(throughput)*(med_C + 0.25*maxComponent(med_C));
                float sw = w.r + w.g + w.b;
                walk_q = (sw > 0.0) ? 0.9*w/sw + 0.1/3.0 : vec3(1.0/3.0);
                float xh;
                if (qmc_walk) { xh = qmc_hero; qmc_walk = false; }
                else xh = rand(rng_seed);
                walk_hero = (xh < walk_q.r) ? 0 : ((xh < walk_q.r + walk_q.g) ? 1 : 2);
                walk_beta = throughput;
                walk_F = vec3(1.0);
                walk_P = vec3(1.0);
            }
            // (a guided direction has the stretched extinction: see walk_scatter)
            float sigma = med_sigma_t[walk_hero]*(walk_guided ? 1.0 - walk_mu/walk_v0 : 1.0);
            sample_dist = -log(max(1.0 - rand(rng_seed), 1.0e-12)) / max(sigma, 1.0e-8);
            tmax = sample_dist;
        }
#endif

        // ---------------- cast the ray (the only traversal site) ----------------
        // A vertex without a light sample still takes a (null) shadow iteration, so that the pixels of a warp stay in
        // step. The shadow iteration is only a visibility test: the BSDF was evaluated at the vertex, so none of the
        // material or closure state is live across any traversal.
        // The light box is an obstacle to every ray but a shadow ray towards it (which stops at it) and a camera ray:
        // a camera ray sees only its emitting side, and only if it's visible to the camera (its back, seen when it's
        // between the camera and the object, would hide the object: as with a light's camera visibility in production
        // renderers, this changes only what the camera sees directly, not the lighting).
        int light_sides = !u_areaEnabled ? 0 : kind == RAY_SHADOW ? (sh_area ? 0 : 2) :
                          (bounce > 0 || aov_chain > 0) ? 2 : u_areaVisible ? 1 : 0;
        bool hit = (kind == RAY_SHADOW && !sh_active && !lg_pending) ||
                   trace_scene(ro, rd, tmax, kind == RAY_SHADOW && !probing && !lg_pending, light_sides);

        if (kind == RAY_SHADOW)
        {
#if PT_PROBE
            // (in a medium, the transmittance to the hit, or to the light: see PT_PROBE)
            if (sh_in_medium && sh_active) sh_contrib *= exp(-(hit ? hit_dist : tmax)*sh_sigma_t);
#endif
            // (where it may pass through the material, a shadow ray's hit goes on below, to the surface: see PT_PROBE)
            bool probe = probing && hit && sh_active && hit_mat != MAT_GROUND && hit_mat != MAT_LIGHT;
            if (!probe)
            {
                if (!hit) L += sh_contrib;
#if PT_LIGHT_GUIDE
                // (the light guide, see LIGHT_GUIDE: where the light sample's ray meets the object first, the path
                // goes on in its direction with the probability LIGHT_GUIDE_P, from that hit, its next vertex;
                // otherwise in the BSDF sample's)
                bool lg_take = false;
                if (lg_pending && hit && object_hit())
                {
                    lg_take = rand(rng_seed) < LIGHT_GUIDE_P;
                    if (!lg_take) { throughput /= 1.0 - LIGHT_GUIDE_P; walk_beta /= 1.0 - LIGHT_GUIDE_P; }
                }
                lg_pending = false;
                if (lg_take)
                {
                    throughput = lg_th*lg_wgt/LIGHT_GUIDE_P;
                    walk_beta = lg_beta*lg_wgt/LIGHT_GUIDE_P;
                    mis_prev = false; lg_kill = false;
                    kind = RAY_PATH; tmax = HUGE_DIST;
                }
                else
#endif
                {
                    if (terminate_after_shadow) break;
                    kind = RAY_PATH;
                    ro = cont_ro; rd = cont_rd; tmax = HUGE_DIST;
                    continue;
                }
            }
        }
#if PT_LIGHT_GUIDE
        // (the BSDF sample's continuation from where the light guide applies, towards the light box or the sun, ends
        // where it meets the object, as if it escaped with nothing to bring: that light comes from the light sample's
        // direction, see LIGHT_GUIDE)
        if (lg_kill && kind == RAY_PATH && hit && object_hit()) { hit = false; throughput = vec3(0.0); }
        lg_kill = false;
#endif

        bool vol_vertex = false; // (a scattering event in a medium with a light sample, see med_null)
#if PT_VOLUMES
        // ---------------- path ray: the medium along it ----------------
        if (in_scattering)
        {
            // The step's transport (the transmittance Tr to the boundary, or the scattering density sigma_s Tr), and
            // for each channel as the hero, the PDF of the distance d: the mixture of the walk's strategies that could
            // have sampled it, the classic free flight or (for a direction of the walk) the guided one. (The phase
            // function's value cancels the classic direction PDF: the guided one enters as its ratio to it.) Their
            // products over the walk give its weight (see walk_q).
            float d = hit ? hit_dist : sample_dist;
            vec3 Tr = exp(-d*med_sigma_t);
            vec3 pdf = hit ? Tr : med_sigma_t*Tr;
            if (walk_ratio >= 0.0)
            {
                vec3 sg = med_sigma_t*(1.0 - walk_mu/walk_v0), Tg = exp(-d*sg);
                pdf = mix(pdf, walk_ratio*(hit ? Tg : sg*Tg), walk_frac);
            }
            walk_F *= hit ? Tr : med_albedo*med_sigma_t*Tr;
            walk_P *= pdf;
            float sP = 1.0/max(maxComponent(walk_P), 1.0e-30);
            walk_F *= sP;
            walk_P *= sP;
            throughput = walk_beta*walk_F/max(dot(walk_q, walk_P), 1.0e-30);
            if (!hit)
            {
                // real scattering event inside the medium
                ro = ro + d*rd;
                tmax = HUGE_DIST;
                null_dist = 0.0;
                if (++volume_steps > u_maxVolumeSteps) break;
                float q = maxComponent(throughput);
                if (volume_steps > 4 && q < 1.0) { if (rand(rng_seed) >= q) break; throughput /= q; walk_beta /= q; }
                // (behind null boundaries, a light sample, below; otherwise the walk just goes on, and a light that it
                // reaches is all its own)
#if PT_NULLS
                if (!med_null) { rd = walk_scatter(rd); mis_prev = false; continue; }
                vol_vertex = true;
#else
                rd = walk_scatter(rd); mis_prev = false; continue;
#endif
            }
        }
        else if (in_dielectric && med_absorbing && hit && kind == RAY_PATH)
            throughput *= exp(-hit_dist*med_sigma_t);
#endif

        // ---------------- the vertex: a surface, or a scattering event in a medium (vol_vertex) ----------------
        vec3  pW = ro;          // (its position)
        vec3  Ng = vec3(0.0, 0.0, 1.0);
        Basis frame = Basis(Ng, vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0));
        vec3  ro_out = ro, ro_in = ro;
        vec3  wiL = Ng, woL = Ng, woW = rd;
        bool  inside = false, vertex_thin = true, walk_vertex = false, valid_sample = false;
        bool  lg_vertex = false; // (whether the light guide applies here, see LIGHT_GUIDE)
        if (!vol_vertex)
        {
            if (!hit)
            {
                // escaped: add the distant lighting, with MIS against the light sampling at the previous vertex
                vec3 Le = (bounce == 0 && !u_envVisible) ? u_backgroundColor : sky_radiance(rd);
                float w = mis_prev ? power_heuristic(pdf_prev, light_pdf(rd)) : 1.0;
                vec3 c = throughput * w * Le;
                // (light reached through two or more scattering vertices is indirect, and clamped)
                float m = maxComponent(c);
                if (bounce >= 2 && m > u_fireflyClamp) c *= u_fireflyClamp/m;
                L += c;
                break;
            }

            if (hit_mat == MAT_LIGHT)
            {
                // the light box: its front side emits, with MIS against the light sampling at the previous vertex (whose
                // spherical rectangle is still in area_quad; the distance from it is past any null boundaries); it
                // absorbs what reaches it
                if (dot(rd, hit_Ng) < 0.0)
                {
                    float w = mis_prev ? power_heuristic(pdf_prev, u_lightSelect.z*area_pdf(rd, null_dist + hit_dist)) : 1.0;
                    vec3 c = throughput * w * u_areaRadiance;
                    float m = maxComponent(c);
                    if (bounce >= 2 && m > u_fireflyClamp) c *= u_fireflyClamp/m;
                    L += c;
                }
                break;
            }

            // ---------------- surface hit: geometry ----------------
            // (a shadow ray's hit isn't a path vertex, and takes no random numbers)
            if (kind == RAY_PATH) { rng_vertex(uint(++vertex_count)); aov_len += hit_dist; }
            pW = ro + hit_dist*rd;
            Ng = hit_Ng;
            vec3 Ns = Ng;
            vec3 Ts = vec3(0.0);
            float tsign = 1.0;
            vec2 uv = vec2(0.0);
            int mat = hit_mat;
            if (mat != MAT_GROUND)
            {
                vec4 nm = textureSampleBarycoord(u_attrNormalMat, hit_bary, hit_face);
                mat = (nm.w > 0.5) ? MAT_OPENPBR : MAT_PROPS;
                if (u_smoothNormals && dot(nm.xyz, nm.xyz) > 1.0e-12) Ns = normalize(nm.xyz);
                if (dot(Ns, Ng) < 0.0) Ng = -Ng; // geometric normal on the side of the (outward) vertex normal
                // (a displaced object is shaded in the frame of its undisplaced surface, see openpbr_shading_normals; its
                // displaced normals (above, and the lifting of the ray origins below) describe its geometry)
                if (u_displaced && mat == MAT_OPENPBR && u_smoothNormals)
                {
                    vec3 nb = textureSampleBarycoord(u_attrBaseNormal, hit_bary, hit_face).xyz;
                    if (dot(nb, nb) > 1.0e-12) Ns = normalize(nb);
                }
                if (u_hasUV) uv = textureSampleBarycoord(u_attrUV, hit_bary, hit_face).xy;
                if (u_hasTangents)
                {
                    vec4 t4 = textureSampleBarycoord(u_attrTangent, hit_bary, hit_face);
                    Ts = t4.xyz; tsign = t4.w < 0.0 ? -1.0 : 1.0;
                }
            }
            else
                uv = vec2(pW.x, -pW.z) * u_groundTexScale + 0.5;
#if PT_PROBE
            // (a shadow ray that reaches a prop is blocked: the props are opaque)
            if (kind == RAY_SHADOW && mat != MAT_OPENPBR) { sh_active = false; continue; }
#endif
            vec3 tObj = (dot(Ts, Ts) > 1.0e-12) ? Ts - Ns*dot(Ns, Ts) : vec3(0.0);
            tObj = (dot(tObj, tObj) > 1.0e-12) ? normalize(tObj) : normalToTangent(Ns);
            vec3 bObj = cross(Ns, tObj) * tsign;

            // ---------------- material (the only resolve site) ----------------
            if (mat == MAT_OPENPBR)     openpbr_resolve(uv, pW, Ns, tObj, bObj);
            else if (mat == MAT_GROUND) openpbr_set_lambertian(u_groundTint * textureLod(u_groundTexture, uv, 0.0).rgb);
            else                        openpbr_set_lambertian(u_neutralColor);

#if PT_PROBE
            if (kind == RAY_SHADOW && !nulls)
            {
                // A shadow ray at a surface with cutouts (see PT_PROBE): the light sample is attenuated by the surface's
                // opacity, which is the expected visibility of the stochastic test that a path ray takes below. If
                // light gets through, the shadow ray goes on past the surface; if not, the next iteration is a null
                // shadow iteration (no light sample), then the continuation.
                sh_contrib *= 1.0 - M.geometry_opacity;
                sh_active = any(notEqual(sh_contrib, vec3(0.0)));
                ro = pW + rd*ray_eps(pW);
                tmax -= hit_dist;
                continue;
            }
#endif

            // stochastic opacity: the surface is absent with probability 1 - geometry_opacity
            if (kind == RAY_PATH && M.geometry_opacity < 1.0 && rand(rng_seed) >= M.geometry_opacity)
            {
                ro = pW + rd*ray_eps(pW);
                tmax = HUGE_DIST;
                null_dist += hit_dist;
                continue;
            }

#if PT_SPECTRAL
            if (kind == RAY_PATH && u_spectral && mat == MAT_OPENPBR && !spectral_path)
            {
                spectral_path = true;
                cl_lambda = mix(LAMBDA_MIN, LAMBDA_MAX, lambda_u);
                throughput *= spectral_weight(cl_lambda);
            }
#endif

            // perturbed shading normals (normal maps), in world space
            vec3 nW = Ns, ncW = Ns;
            if (mat == MAT_OPENPBR) openpbr_shading_normals(tObj, bObj, Ns, tsign, nW, ncW);

            // Orientation: z towards the exterior of a bulk dielectric, otherwise towards the incident ray. Which side of
            // a bulk surface the ray comes from is the geometry's: the vertex normals point to the exterior, the air
            // (out of the object, and into a bubble inside it, whose normals point inward), so a ray that leaves
            // through the surface (along Ng, which is on the side of the vertex normal) comes from the medium.
            // (A material without an interior is two-sided: a back face is shaded as a front one.)
            vertex_thin = (mat != MAT_OPENPBR) || M.geometry_thin_walled;
            bool bulk = !vertex_thin && u_bulk;
            bool exiting = dot(Ng, rd) > 0.0;
            if (!bulk && exiting) { Ng = -Ng; nW = -nW; ncW = -ncW; }
            inside = bulk && exiting;
            // The path's medium is tracked from crossing to crossing (in_dielectric), and resynchronized here with the
            // geometry: a crossing can be missed where another surface touches the object closer than a ray's offset
            // from its origin (the shader ball's base fits around its plinth, and a ray that leaves the plinth, lifted
            // onto its smooth surface (below), can start on the far side of the base's surface). A toggle alone would
            // then stay inverted for the rest of the path (a scattering medium filling the air, the air inside the
            // object). Resynchronized, a missed crossing costs the one segment.
            bool resynced = false;
            if (bulk && kind == RAY_PATH && inside != in_dielectric)
            {
                if (inside)
                {
                    float wT = M.transmission_weight, wS = (1.0 - M.transmission_weight)*M.subsurface_weight;
                    if (wS <= 0.0 || rand(rng_seed)*(wT + wS) < wT) set_medium_translucent();
                    else set_medium_subsurface();
                    resynced = true;
                }
                else { med_absorbing = false; med_scattering = false; med_null = false; }
                in_dielectric = inside;
            }
            walk_vertex = inside && med_scattering; // (a random walk's boundary hit, see below)

            // Origins of the rays that leave on the side of Ng (ro_out) and on the other side (ro_in). On a mesh with
            // smooth normals, the hit point is first lifted onto the smooth surface that the vertex normals describe
            // (Hanika, "Hacking the Shadow Terminator", Ray Tracing Gems II, 2021): on a convex part, rays that leave at
            // a grazing angle over the interpolated normal then clear the flat triangle and its neighbors, so the shadow
            // terminator (and the edge of the lit region of a normal-mapped surface) doesn't follow the triangles.
            ro_out = pW + Ng*ray_eps(pW); ro_in = pW - Ng*ray_eps(pW);
            if (mat != MAT_GROUND && u_smoothNormals)
            {
                for (int i = 0; i < 3; ++i)
                {
                    uint vi = (i == 0) ? hit_face.x : ((i == 1) ? hit_face.y : hit_face.z);
                    vec3 n = texelFetch1D(u_attrNormalMat, vi).xyz;
                    if (dot(n, n) < 1.0e-12) continue;
                    n = normalize(n);
                    if (dot(n, Ng) < 0.0) n = -n;
                    float d = dot(pW - texelFetch1D(u_bvh.position, vi).xyz, n);  // (height over the vertex's tangent plane)
                    ro_out += hit_bary[i]*max(0.0, -d)*n;
                    ro_in  -= hit_bary[i]*max(0.0,  d)*n;
                }
            }

            // keep the incident direction on the correct side of the shading normals
            vec3 wiW = -rd;
            float s = inside ? -1.0 : 1.0;
            const float EPS_N = 0.01;
            if (s*dot(nW, wiW) < EPS_N)  nW  = normalize(nW  + (s*EPS_N - dot(nW,  wiW))*wiW);
            if (s*dot(ncW, wiW) < EPS_N) ncW = normalize(ncW + (s*EPS_N - dot(ncW, wiW))*wiW);

            frame = makeBasis(nW, tObj);
            Basis cframe = makeBasis(ncW, tObj);
            cl_toCoat = frameChange(frame, cframe);
            wiL = worldToLocal(wiW, frame);

            // ---------------- closure (the only prepare site) ----------------
            cl_sss_diffuse = u_sssDiffuse;
            cl_diffuse_exit = inside && med_diffuse_exit && kind == RAY_PATH;
            // (null boundaries, see closure.glsl: not where a cutout could let the ray through instead, since the two
            // would leave it in different media, nor from inside the subsurface medium; a shadow ray is only ever in
            // the translucent one)
            cl_null_enabled = nulls && M.geometry_opacity >= 1.0 && !(inside && kind == RAY_PATH && med_subsurface);
            // (light-aware lobe selection, see openpbr_light_aware: the paths' only; the AOV pass's chain follows the
            // lobe the paths take most by their albedos)
            cl_light_gap_base = cl_light_gap_coat = 1.0e9;
            if (kind == RAY_PATH && !u_aov && !inside)
            {
                cl_light_gap_base = light_gap(pW, reflect(rd, nW));
                if (M.coat_weight > 0.0) cl_light_gap_coat = light_gap(pW, reflect(rd, ncW));
            }
            openpbr_prepare(wiL, inside);
#if PT_NULLS
            // (a medium resynchronized above, behind a null boundary, was entered through it as a null event: its walks
            // take light samples, see the null events below)
            if (resynced && cl_null) med_null = true;
#endif

#if PT_NULLS
            if (kind == RAY_SHADOW)
            {
                // A shadow ray at the material, with null boundaries (see PT_PROBE): it's attenuated by the null
                // transmission, or by 1 - opacity (its cutouts; cl_null needs opacity 1); through a null boundary it
                // enters or leaves the medium inside.
                sh_contrib *= cl_null ? cl_T_null : vec3(1.0 - M.geometry_opacity);
                sh_active = any(notEqual(sh_contrib, vec3(0.0)));
                if (cl_null)
                {
                    sh_in_medium = !inside;
                    sh_sigma_t = inside ? vec3(0.0) : translucent_sigma_t();
                }
                ro = pW + rd*ray_eps(pW);
                tmax -= hit_dist;
                continue;
            }
#endif

            if (!inside)
            {
                vec3 c = throughput * cl_emission * u_emissionScale;
                float m = maxComponent(c);
                if (bounce >= 2 && m > u_fireflyClamp) c *= u_fireflyClamp/m;
                L += c;
            }

            if (aov_pending)
            {
#if PT_VOLUMES && OPENPBR_TRANSMISSION
                // (the AOV pass, through smooth glass: see aov_pending) The chain enters only a clear medium (one that
                // doesn't scatter, as the subsurface medium does), and its absorption tints it (see the medium above).
                vec3 woC, wC;
                bool clear = in_dielectric || (M.subsurface_weight*(1.0 - M.transmission_weight) < 0.01 &&
                                               !(M.transmission_depth > 0.0 && maxComponent(M.transmission_scatter) > 0.0));
                if (u_aov && mat == MAT_OPENPBR && aov_chain < AOV_CHAIN && clear &&
                    openpbr_specular_chain(wiL, aov_chain > 0, woC, wC))
                {
                    // (in a preview, the chain traced at half resolution, see u_aovChains)
                    vec4 t;
                    if (u_aovChains == 2 && aov_chain == 0 && aov_chain_texel(t))
                    {
                        gl_FragColor = vec4(t.rg, -t.b, t.a);
                        return;
                    }
                    aov_chain++;
                    if (!inside && woC.z*wiL.z < 0.0) aov_own += throughput*(cl_albedo - cl_albedo_T);
                    throughput *= wC;
                    if (woC.z*wiL.z < 0.0 && !vertex_thin)
                    {
                        if (!in_dielectric) set_medium_translucent();
                        else { med_absorbing = false; med_scattering = false; }
                        in_dielectric = !in_dielectric;
                    }
                    ro = ((woC.z*wiL.z >= 0.0) != inside) ? ro_out : ro_in;
                    rd = localToWorld(woC, frame);
                    tmax = HUGE_DIST;
                    continue;
                }
#endif
                aov_pending = false;
                aov_albedo = aov_own + throughput*cl_albedo;
                aov_in_bulk = !cl_thin && luminance_rec709(throughput*cl_albedo_T) > 0.25*luminance_rec709(aov_albedo);
                aov_normal = nW;
                aov_depth = aov_len;
            }

#if PT_NULLS
            // ---------------- a null boundary (see closure.glsl) ----------------
            // The path passes straight through with the probability cl_p_null, entering or leaving the medium inside:
            // it doesn't scatter, so it's not a bounce, and the MIS of a light that it then reaches is that of the
            // previous scattering (the choice is a Russian roulette between the null event and the rest of the
            // closure, at the same direction). (Not in the AOV pass, which takes the chain above.)
            if (cl_null && !u_aov)
            {
                if (rand(rng_seed) < cl_p_null)
                {
                    throughput *= cl_T_null/cl_p_null;
                    if (!inside) { set_medium_translucent(); med_null = true; walk_N = Ng; }
                    else         { med_absorbing = false; med_scattering = false; med_null = false; }
                    in_dielectric = !in_dielectric;
                    null_dist += hit_dist;
                    ro = inside ? ro_out : ro_in;
                    tmax = HUGE_DIST;
                    continue;
                }
                throughput /= 1.0 - cl_p_null;
                walk_beta /= 1.0 - cl_p_null;
            }
#endif

            if (bounce >= u_bounces) break;

#if PT_LIGHT_GUIDE
            // (the light guide, see LIGHT_GUIDE: at the props and the ground, outside media, where the transmissive
            // object may be in the way of the light box or the sun)
            lg_vertex = kind == RAY_PATH && !u_aov && mat != MAT_OPENPBR && !in_dielectric && u_lightGuide.w > 0.0 &&
                        behind_object(pW);
#endif

            // ---------------- BSDF sample (the only sampling site) ----------------
            // (at the first vertex, with the low-discrepancy numbers: see qmc_vertex)
            cl_qmc = qmc_vertex ? vec3(qmc_lobe, qmc_dir) : vec3(-1.0);
            woL = openpbr_sample(wiL, valid_sample);
            woW = localToWorld(woL, frame);
        }
#if PT_NULLS
        else
        {
            // a scattering event: the walk's next direction
            woW = walk_scatter(rd);
            valid_sample = true;
        }
#endif
        null_dist = 0.0;

        // ---------------- light sample for next-event estimation ----------------
        // (at a vertex on the interior side of a dielectric boundary, Ng points to the exterior, so the light sample
        // is transmitted out through the boundary: this lights the exits of refracted and random-walk paths)
        // (the light box's spherical rectangle from this vertex is set up whichever light is sampled: the MIS of a
        // continuation that hits the light box needs it)
        sh_active = false;
        vec3  sh_dirL = vec3(0.0, 0.0, 1.0);
        vec3  lg_dW = vec3(0.0, 0.0, 1.0); // (its direction in world space, and its light, 1 the light box, 2 the sun,
        int   lg_light = 0;                // 0 the environment: for LIGHT_GUIDE)
        vec3  Li = vec3(0.0);
        float lp = 0.0;
        vec3  sh_ro = pW, sh_rd = vec3(0.0, 1.0, 0.0);
        if (u_areaEnabled) sphquad_init(pW);
        {
            // the light (x), and the point on it (r)
            float x;
            vec2 r;
            if (qmc_vertex) { x = qmc_light; r = qmc_point; }
            else { x = rand(rng_seed); r = vec2(rand(rng_seed), rand(rng_seed)); }
            qmc_vertex = false;
            vec3 dW;
            sh_area = x < u_lightSelect.z;
            sh_tmax = HUGE_DIST;
            if (sh_area)
            {
                float pa;
                dW = area_sample(r, sh_tmax, pa);
                lp = u_lightSelect.z*pa;
                Li = pa > 0.0 ? u_areaRadiance : vec3(0.0);
                lg_light = 1;
            }
            else
            {
                if (x < u_lightSelect.z + u_lightSelect.x) { dW = sun_sample(r); lg_light = 2; }
                else { float unused; dW = env_sample(r, unused); }
                lp = light_pdf(dW);
                Li = sky_radiance(dW);
            }
            // (at a surface: on its outer side, or through it if it's thin-walled; at a scattering event, any direction)
            vec3 dL = worldToLocal(dW, frame);
            bool below = dL.z <= 0.0;  // (the shading frame's z is on the side of Ng)
            lg_dW = dW; sh_dirL = dL;
            if (lp > 0.0 && maxComponent(Li) > 0.0 &&
                (vol_vertex || !below || (vertex_thin && openpbr_is_transmissive())))
            {
                sh_active = true;
                sh_ro = vol_vertex ? pW : below ? ro_in : ro_out;
                sh_rd = dW;
            }
        }

#if PT_LIGHT_GUIDE
        // the light guide's candidate continuation (see LIGHT_GUIDE): the light sample's direction, if it's towards the
        // light box or the sun (its shadow ray then finds its nearest hit, and the choice waits for it)
        lg_pending = lg_vertex && lp > 0.0 && sh_dirL.z > 0.0 && lg_light != 0 && light_toward(pW, lg_dW) == lg_light;
        if (lg_pending && !sh_active) { sh_contrib = vec3(0.0); sh_ro = ro_out; sh_rd = lg_dW; }
#endif

        // ---------------- evaluate the BSDF (the only evaluation site), for the sampled and the light directions ----
        vec3  f_cont = vec3(0.0), f_light = vec3(0.0), f_cont_sss = vec3(0.0);
        float pdf_cont = 0.0, pdf_light = 0.0;
        int n_eval = vol_vertex ? 0 : (valid_sample ? 1 : 0) + (sh_active || lg_pending ? 1 : 0);
        for (int k = 0; k < n_eval; ++k)
        {
            bool is_cont = valid_sample && k == 0;
            float pdf_k;
            vec3 f_k = openpbr_eval(wiL, is_cont ? woL : sh_dirL, pdf_k);
            if (is_cont) { f_cont = f_k; pdf_cont = pdf_k; f_cont_sss = cl_f_sss; }
            else         { f_light = f_k; pdf_light = pdf_k; }
        }
#if PT_NULLS
        if (vol_vertex)
        {
            // (at a scattering event: the phase function, and the density of the walk's sampling of the direction)
            f_light = vec3(hg_phase(dot(rd, sh_rd), med_g));
            pdf_light = walk_dir_pdf(rd, sh_rd);
            pdf_cont = walk_dir_pdf(rd, woW);
        }
#endif

        // the light sample's contribution (added in the shadow iteration if unoccluded)
        if (sh_active)
        {
            float cosL = vol_vertex ? 1.0 : abs(sh_dirL.z);
            sh_contrib = throughput * Li * f_light * (cosL * power_heuristic(lp, pdf_light) / lp);
            float m = maxComponent(sh_contrib);
            if (bounce > 0 && m > u_fireflyClamp) sh_contrib *= u_fireflyClamp/m;
            sh_active = any(notEqual(sh_contrib, vec3(0.0))); // (spectral weights can be negative)
        }

        // ---------------- continuation ----------------
#if PT_LIGHT_GUIDE
        if (lg_pending)
        {
            // (the light guide's candidate: its weight, and the throughput before this vertex's continuation)
            lg_wgt = f_light*sh_dirL.z/(lg_light == 1 ? lp : u_lightSelect.x*sun_pdf(lg_dW));
            float m = maxComponent(lg_wgt);
            if (bounce > 0 && m > u_fireflyClamp) lg_wgt *= u_fireflyClamp/m;
            lg_pending = m > 0.0;
            lg_th = throughput; lg_beta = walk_beta;
        }
        // (the BSDF sample's continuation ends where it meets the object towards the light box or the sun)
        lg_kill = lg_vertex && valid_sample && light_toward(pW, woW) != 0;
#endif

        bool cont = vol_vertex || (valid_sample && pdf_cont > 0.0 && maxComponent(f_cont) > 0.0);
        if (vol_vertex)
        {
            // (the walk goes on, in the direction it sampled: its weights are in walk_F and walk_P)
            pdf_prev = pdf_cont;
            mis_prev = true;
            cont_ro = pW;
            cont_rd = woW;
        }
        else if (cont)
        {
            vec3 wgt = f_cont*abs(woL.z)/pdf_cont;
            float m = maxComponent(wgt);
            if (bounce > 0 && m > u_fireflyClamp) wgt *= u_fireflyClamp/m;
#if PT_VOLUMES
            bool transmitted = woL.z*wiL.z < 0.0;
            if (transmitted && !vertex_thin)
            {
                if (!in_dielectric)
                {
                    // enter the translucent or the subsurface medium, in proportion to their weights in the lobe
                    // (with the diffuse subsurface boundary, in proportion to the values of their lobes: the
                    // dielectric transmission's and the diffuse transmission's)
                    vec3 tintT = (M.transmission_depth == 0.0) ? M.transmission_color : vec3(1.0);
                    vec3 wT = M.transmission_weight*tintT;
                    vec3 wS = vec3((1.0 - M.transmission_weight)*M.subsurface_weight);
                    if (u_sssDiffuse) { wS = f_cont_sss; wT = max(f_cont - f_cont_sss, vec3(0.0)); }
                    float lT = luminance_rec709(wT), lS = luminance_rec709(wS);
                    float pT = (lT + lS > 0.0) ? lT/(lT + lS) : 1.0;
                    vec3 sum = max(wT + wS, vec3(1.0e-8));
                    if (rand(rng_seed) < pT) { set_medium_translucent(); wgt *= wT/(sum*pT); }
                    else                      { set_medium_subsurface();  wgt *= wS/(sum*(1.0 - pT)); }
                }
                else
                {
                    med_absorbing = false; med_scattering = false; med_null = false;
                }
                in_dielectric = !in_dielectric;
            }
            // (a walk in the medium starts afresh from here, refracted in or reflected back in: it's guided by this
            // point's tangent plane, and its first step, in the direction of the BSDF sample, is classic)
            walk_N = Ng; walk_ratio = -1.0; walk_guided = false;
#endif
            throughput *= wgt;
            walk_beta *= wgt; // (a reflection back into the medium continues the walk: see walk_q)
            pdf_prev = pdf_cont;
            mis_prev = true;
            // (Ng is on the incident side at an exterior vertex, on the exterior at an interior one)
            cont_ro = ((woL.z*wiL.z >= 0.0) != inside) ? ro_out : ro_in;
            cont_rd = woW;

            // Russian roulette
            if (bounce >= 3)
            {
                float q = min(maxComponent(throughput), 1.0);
                if (rand(rng_seed) >= q) cont = false;
                else { throughput /= q; walk_beta /= q; }
            }
        }
        // (A random walk's hits of its medium's boundary are steps of the walk, counted as volume steps, not bounces:
        // the walk is a single bounce of the path, as in production renderers. Counted as bounces, the reflections
        // back into a subsurface medium (about 60% of the light that reaches its boundary from inside) used up the
        // path's bounces: one subsurface path in ten was cut short at 8 bounces. A scattering event inside was counted
        // as a step above.)
        if (walk_vertex) { if (++volume_steps > u_maxVolumeSteps) cont = false; }
        else if (!vol_vertex) bounce++;

        // next: the shadow iteration (a null one if there is no light sample), then the continuation. (The shadow ray
        // of a scattering event, or of a thin surface in a medium (a prop), starts in the medium; a bulk surface's
        // starts outside it.)
        terminate_after_shadow = !cont;
        kind = RAY_SHADOW;
        ro = sh_ro; rd = sh_rd; tmax = sh_tmax;
        sh_in_medium = in_dielectric && med_absorbing && (vol_vertex || vertex_thin);
        sh_sigma_t = med_sigma_t;
    }

    if (!is_finite(L)) L = vec3(0.0);
    if (u_aov)
    {
        // (L: the emission seen directly, or the background; through glass, what the chain reached: on a virtual
        // surface far away, tinted by the chain, facing back along the ray)
        if (aov_pending && aov_chain > 0)
        {
            aov_pending = false;
            aov_albedo = aov_own + throughput; aov_normal = -rd; aov_depth = AOV_FAR;
        }
        // (a chain traced at half resolution is marked, see u_aovChains)
        if (u_aovChains == 1 && aov_chain > 0) aov_depth = -aov_depth;
        gl_FragColor = aov_pending ? vec4(L, -1.0)
                                   : vec4(aov_pack_albedo(aov_albedo, aov_in_bulk), aov_pack_normal(aov_normal), aov_depth,
                                          aov_pack_hdr(L));
        return;
    }
    float l = luminance_rec709(L);
    gl_FragColor = vec4(L, l*l);
}
