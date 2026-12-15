
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// The light box in the rasterizer (the pathtracer's is in arealight.glsl), and the sun's disk: polygons of uniform
// radiance, whose light reflected by a GGX lobe is approximated with linearly transformed cosines (Heitz, Dupuy, Hill
// and Neubelt, "Real-Time Polygonal-Light Shading with Linearly Transformed Cosines", SIGGRAPH 2016; the code and the
// fitted tables are three.js's, from RectAreaLightUniformsLib). An LTC is a clamped cosine distribution transformed by
// a 3x3 matrix M fitted to the GGX lobe for each roughness and view angle; the integral of the lobe over the polygon
// is then the integral of the cosine over the polygon transformed by M^-1, which has a closed form (the polygon's form
// factor). The lobe's albedo is the same as in the split-sum environment lighting, so the two match. Diffuse lobes
// take the form factor of the polygon itself (M = identity). The light box's shadow is a soft shadow map, from a
// perspective view of the scene at the light's center (see area_shadow).
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform bool      u_areaEnabled;
uniform vec3      u_areaCenter;
uniform vec3      u_areaU;        // half-edges: the rectangle is u_areaCenter +- u_areaU +- u_areaV
uniform vec3      u_areaV;
uniform vec3      u_areaRadiance;
uniform sampler2D u_ltc1;         // the inverse LTC matrices, by (sqrt(alpha), sqrt(1 - cos(theta_v)))
uniform vec4      u_areaShadow;   // the shadow camera's near and far, and the light's width over 2 tan(half fov)

// The sun's disk (of the pathtracer's angular radius, acos(u_sunCosMax)), as a regular 16-gon of the same solid angle
// (its corners within 1.3% of the circle): the directions of its corners, counterclockwise as seen from the lit side
// (set by Rasterizer.updateLights)
#define SUN_SIDES 16
uniform vec3      u_sunCorners[SUN_SIDES];

vec3 area_tangent(vec3 N) { return normalize(cross(N, abs(N.x) < 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))); }

// the corners, counterclockwise as seen from the lit side
void area_rect(out vec3 rc[4])
{
    rc[0] = u_areaCenter + u_areaU + u_areaV;
    rc[1] = u_areaCenter - u_areaU + u_areaV;
    rc[2] = u_areaCenter - u_areaU - u_areaV;
    rc[3] = u_areaCenter + u_areaU - u_areaV;
}

vec2 ltc_uv(vec3 N, vec3 V, float roughness)
{
    const float LUT_SIZE = 64.0, LUT_SCALE = (LUT_SIZE - 1.0)/LUT_SIZE, LUT_BIAS = 0.5/LUT_SIZE;
    return vec2(clamp(roughness, 0.0, 1.0), sqrt(1.0 - clamp(dot(N, V), 0.0, 1.0)))*LUT_SCALE + LUT_BIAS;
}

// the vector form factor of the edge v1 -> v2 of a polygon on the unit sphere (a rational fit of theta/sin(theta)/2pi)
vec3 ltc_edge(vec3 v1, vec3 v2)
{
    float x = dot(v1, v2), y = abs(x);
    float a = 0.8543985 + (0.4965155 + 0.0145206*y)*y;
    float b = 3.4175940 + (4.1616724 + y)*y;
    float v = a/b;
    float theta_sintheta = (x > 0.0) ? v : 0.5*inversesqrt(max(1.0 - x*x, 1.0e-7)) - v;
    return cross(v1, v2)*theta_sintheta;
}

// The integral over a polygon of the clamped cosine distribution around N transformed by mInv: the fraction of the
// lobe that the polygon covers, with the horizon clipping approximated as in "Real-Time Area Lighting: a Journey from
// Research to Production", p.102. The polygon: n <= SUN_SIDES vectors from the shading point to its corners (or the
// directions of the corners, for a distant light), counterclockwise as seen from the lit side.
float ltc_polygon(vec3 N, vec3 V, mat3 mInv, vec3 corners[SUN_SIDES], int n)
{
    vec3 T1 = V - N*dot(V, N);
    T1 = dot(T1, T1) > 1.0e-12 ? normalize(T1) : area_tangent(N);
    vec3 T2 = -cross(N, T1);
    mat3 m = mInv*transpose(mat3(T1, T2, N));
    vec3 c0 = normalize(m*corners[0]), c = c0, f = vec3(0.0);
    for (int i = 1; i < SUN_SIDES; ++i)
    {
        if (i >= n) break;
        vec3 ci = normalize(m*corners[i]);
        f += ltc_edge(c, ci);
        c = ci;
    }
    f += ltc_edge(c, c0);
    float l = length(f);
    return max((l*l + f.z)/(l + 1.0), 0.0);
}

// ... over the light box
float ltc_box(vec3 N, vec3 V, vec3 P, mat3 mInv)
{
    vec3 rc[4];
    area_rect(rc);
    if (dot(cross(rc[1] - rc[0], rc[3] - rc[0]), P - rc[0]) < 0.0) return 0.0; // (behind the light)
    vec3 corners[SUN_SIDES];
    for (int i = 0; i < 4; ++i) corners[i] = rc[i] - P;
    return ltc_polygon(N, V, mInv, corners, 4);
}

// The fractions of a lobe around N, viewed from V, that the light box covers (x; 0 if it's off) and the sun's disk
// (y, if sun): of a GGX lobe of the given perceptual roughness (sqrt(alpha)), or for roughness < 0, of the clamped
// cosine (the form factor, for diffuse lobes)
vec2 lobe_ltc(vec3 N, vec3 V, vec3 P, float roughness, bool sun)
{
    mat3 mInv = mat3(1.0);
    if (roughness >= 0.0)
    {
        vec4 t = textureLod(u_ltc1, ltc_uv(N, V, roughness), 0.0); // (no derivatives: it's called in a loop)
        mInv = mat3(vec3(t.x, 0.0, t.y), vec3(0.0, 1.0, 0.0), vec3(t.z, 0.0, t.w));
    }
    else V = area_tangent(N); // (the cosine is isotropic: any tangent serves as the frame's)
    float box = u_areaEnabled ? ltc_box(N, V, P, mInv) : 0.0;
    float disk = sun ? ltc_polygon(N, V, mInv, u_sunCorners, SUN_SIDES) : 0.0;
    return vec2(box, disk);
}

// the form factor of the light from a surface of normal N (the irradiance over pi times the radiance)
float area_ff(vec3 N, vec3 P)
{
    return ltc_box(N, area_tangent(N), P, mat3(1.0));
}

// The visibility of the light box: a soft shadow map (percentage-closer soft shadows, Fernando 2005). The occluders
// found in a search region give the penumbra's width, w_L (z_r - z_b)/z_b for a light of width w_L, an occluder at
// the distance z_b and the receiver at z_r, over which the shadow map's tests are averaged.
float area_shadow()
{
#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS > 0
    vec3 sc = vSpotLightCoord[0].xyz/vSpotLightCoord[0].w;
    if (any(lessThan(sc, vec3(0.0))) || any(greaterThan(sc, vec3(1.0)))) return 1.0;
    float near = u_areaShadow.x, far = u_areaShadow.y, k = u_areaShadow.z;
    float zr = -perspectiveDepthToViewZ(sc.z, near, far);
    // (a Vogel spiral: see the soft shadows' taps in raster_common.glsl)
    float rot = shadow_rotation();
    const int N = 16;
    float bias = spotLightShadows[0].shadowBias;
    // the occluders
    float search = min(0.5*k*(zr - near)/(near*zr), 0.05);
    float zb = 0.0, nb = 0.0;
    for (int i = 0; i < N; ++i)
    {
        float r = sqrt((float(i) + 0.5)/float(N)), a = float(i)*2.3999632 + rot, w = shadow_taper(i, N);
        float d = unpackRGBAToDepth(textureLod(spotShadowMap[0], sc.xy + search*r*vec2(cos(a), sin(a)), 0.0));
        if (d < sc.z + bias) { zb -= w*perspectiveDepthToViewZ(d, near, far); nb += w; }
    }
    if (nb == 0.0) return 1.0;
    zb /= nb;
    // the penumbra
    float radius = clamp(0.5*k*(zr - zb)/(zb*zr), 0.5/spotLightShadows[0].shadowMapSize.x, 0.05);
    float fade = shadow_fade(radius*spotLightShadows[0].shadowMapSize.x, N);
    if (fade >= 1.0) return 1.0;
    float lit = 0.0, sw = 0.0;
    for (int i = 0; i < N; ++i)
    {
        float r = sqrt((float(i) + 0.5)/float(N)), a = float(i)*2.3999632 + rot, w = shadow_taper(i, N);
        lit += w*shadow_test(spotShadowMap[0], sc.xy + radius*r*vec2(cos(a), sin(a)), sc.z + bias);
        sw += w;
    }
    return mix(lit/sw, 1.0, fade);
#else
    return 1.0;
#endif
}
