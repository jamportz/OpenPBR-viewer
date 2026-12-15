
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// The light box: a rectangular area light (a softbox), which emits a uniform radiance from its front side. Its back
// and edges are black, and it's opaque: it blocks the environment and the sun behind it, like a real one.
//
// Next-event estimation samples it uniformly in the solid angle it subtends from the shading point, with the
// area-preserving parametrization of the spherical rectangle of Urena, Fajardo and King, "An Area-Preserving
// Parametrization for Spherical Rectangles" (EGSR 2013). Sampling its area uniformly instead would give a density in
// solid angle of d^2/(A cos(theta_L)) (d: the distance to the point on the light, theta_L: the angle there to its
// normal), which varies across a light close to the shading point, and diverges at grazing angles: noise. Seen from
// far away, the spherical rectangle is tiny and its angles lose precision; it's then sampled by area, which is
// nearly uniform in solid angle anyway.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform bool  u_areaEnabled;
uniform vec3  u_areaCenter;
uniform vec3  u_areaU;          // half of the width edge: the rectangle is u_areaCenter +- u_areaU +- u_areaV
uniform vec3  u_areaV;          // half of the height edge (orthogonal to u_areaU); the front side faces cross(U, V)
uniform vec3  u_areaRadiance;
uniform bool  u_areaVisible;    // whether camera rays see it

const float AREA_MIN_SOLID_ANGLE = 1.0e-3; // (below which it's sampled by area)

vec3 area_normal() { return normalize(cross(u_areaU, u_areaV)); }

// The distance along the ray to the light box, or -1 if the ray misses it
float area_intersect(vec3 ro, vec3 rd)
{
    vec3 n = cross(u_areaU, u_areaV);
    float dn = dot(rd, n);
    if (abs(dn) < 1.0e-20) return -1.0;
    float t = dot(u_areaCenter - ro, n)/dn;
    if (t <= 0.0) return -1.0;
    vec3 p = ro + t*rd - u_areaCenter;
    float a = dot(p, u_areaU)/dot(u_areaU, u_areaU), b = dot(p, u_areaV)/dot(u_areaV, u_areaV);
    return (abs(a) <= 1.0 && abs(b) <= 1.0) ? t : -1.0;
}

// The spherical rectangle that the light box subtends from a point o. In a frame (x, y along its edges, z along its
// normal, pointing away from o) centered at o, the rectangle spans [x0, x1] x [y0, y1] at the depth z0 < 0. The
// planes through o and each edge have the normals n0..n3; the angles g0..g3 between them are the internal angles of
// the spherical rectangle, whose sum exceeds 2 pi by its area, the solid angle S (Girard's theorem).
struct SphQuad { vec3 o, x, y, z; float x0, y0, x1, y1, z0, b0, b1, k, S; };
SphQuad area_quad; // (of the current vertex: set by sphquad_init, used by area_sample and area_pdf)

void sphquad_init(vec3 o)
{
    SphQuad q;
    float exl = 2.0*length(u_areaU), eyl = 2.0*length(u_areaV);
    q.o = o;
    q.x = 2.0*u_areaU/exl; q.y = 2.0*u_areaV/eyl;
    q.z = cross(q.x, q.y);
    vec3 d = u_areaCenter - u_areaU - u_areaV - o;  // (to the corner where x and y start)
    q.z0 = dot(d, q.z);
    if (q.z0 > 0.0) { q.z = -q.z; q.z0 = -q.z0; }
    q.x0 = dot(d, q.x); q.y0 = dot(d, q.y);
    q.x1 = q.x0 + exl;  q.y1 = q.y0 + eyl;
    vec3 v00 = vec3(q.x0, q.y0, q.z0), v01 = vec3(q.x0, q.y1, q.z0);
    vec3 v10 = vec3(q.x1, q.y0, q.z0), v11 = vec3(q.x1, q.y1, q.z0);
    vec3 n0 = normalize(cross(v00, v10)), n1 = normalize(cross(v10, v11));
    vec3 n2 = normalize(cross(v11, v01)), n3 = normalize(cross(v01, v00));
    float g0 = acos(clamp(-dot(n0, n1), -1.0, 1.0)), g1 = acos(clamp(-dot(n1, n2), -1.0, 1.0));
    float g2 = acos(clamp(-dot(n2, n3), -1.0, 1.0)), g3 = acos(clamp(-dot(n3, n0), -1.0, 1.0));
    q.b0 = n0.z; q.b1 = n2.z;
    q.k = PI2 - g2 - g3;
    q.S = g0 + g1 - q.k;
    area_quad = q;
}

// The point of the light box at (u, v) in [0,1]^2 in the parametrization of the spherical rectangle from o: the area
// swept from the edge x = x0 is u*S, which gives x; then y is uniform in the solid angle of the segment at x
vec3 sphquad_sample(float u, float v)
{
    SphQuad q = area_quad;
    float au = u*q.S + q.k;
    float sa = sin(au);
    float fu = (cos(au)*q.b0 - q.b1)/(abs(sa) > 1.0e-7 ? sa : 1.0e-7);
    float cu = clamp((fu > 0.0 ? 1.0 : -1.0)/sqrt(fu*fu + q.b0*q.b0), -1.0, 1.0);
    float xu = clamp(-cu*q.z0/max(sqrt(1.0 - cu*cu), 1.0e-12), q.x0, q.x1);
    float d = sqrt(xu*xu + q.z0*q.z0);
    float h0 = q.y0/sqrt(d*d + q.y0*q.y0), h1 = q.y1/sqrt(d*d + q.y1*q.y1);
    float hv = h0 + v*(h1 - h0), hv2 = hv*hv;
    float yv = (hv2 < 1.0 - 1.0e-6) ? hv*d/sqrt(1.0 - hv2) : q.y1;
    return q.o + xu*q.x + yv*q.y + q.z0*q.z;
}

// The density in solid angle of area_sample from the point o of area_quad, of the direction w, which meets the light
// box at the distance dist (0 if o is behind the light)
float area_pdf(vec3 w, float dist)
{
    vec3 n = area_normal();
    if (dot(area_quad.o - u_areaCenter, n) <= 0.0) return 0.0;
    if (area_quad.S >= AREA_MIN_SOLID_ANGLE) return 1.0/area_quad.S;
    float cosL = -dot(w, n);
    return cosL > 0.0 ? dist*dist/(cosL*4.0*length(u_areaU)*length(u_areaV)) : 0.0;
}

// A direction from the point o of area_quad towards the light box, the distance to it along that direction, and the
// density in solid angle (0 if o is behind the light). (r: two uniform numbers)
vec3 area_sample(vec2 r, out float dist, out float pdf)
{
    float u = r.x, v = r.y;
    vec3 p = (area_quad.S >= AREA_MIN_SOLID_ANGLE) ? sphquad_sample(u, v)
                                                  : u_areaCenter + (2.0*u - 1.0)*u_areaU + (2.0*v - 1.0)*u_areaV;
    vec3 w = p - area_quad.o;
    dist = length(w);
    w /= max(dist, 1.0e-20);
    pdf = area_pdf(w, dist);
    return w;
}
