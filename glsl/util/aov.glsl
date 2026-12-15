//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// The auxiliary outputs (AOVs) of the first visible surface (or of the surface seen through smooth glass: see
// aov_pending in kernel.glsl), packed into one RGBA32F texel: the pathtracer kernel has a single output, since a
// second one makes ANGLE (D3D11) recompile the whole kernel synchronously at its first draw (it precompiles for one
// render target only), which froze the browser for seconds after each kernel compile.
//
//   r: albedo (square-root encoded, 3 x 8 bits)     g: normal (octahedral, 2 x 12 bits)
//   b: distance from the camera                      a: the emission seen directly (shared exponent, 3 x 6 bits)
//   the background (no surface): rgb = its radiance, a = -1
// The albedo field is negative (-1 less the packed value) where the light the pixel shows comes mostly from beneath
// its surface (subsurface scattering, a scattering medium: see aov_bulk).
// The denoiser reconstructs the rest of the light (the radiance less this emission, divided by the albedo), and adds
// the emission back at full resolution.
//
// The packed fields are integers below 2^24, which a float holds exactly.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

float aov_pack_albedo(vec3 a, bool bulk)
{
    uvec3 q = uvec3(round(sqrt(clamp(a, 0.0, 1.0))*255.0));
    float f = float(q.r | (q.g << 8u) | (q.b << 16u));
    return bulk ? -1.0 - f : f;
}

vec3 aov_unpack_albedo(float f)
{
    uint u = uint(f < 0.0 ? -1.0 - f : f);
    vec3 s = vec3(uvec3(u & 255u, (u >> 8u) & 255u, (u >> 16u) & 255u))*(1.0/255.0);
    return s*s;
}

float aov_pack_normal(vec3 n)
{
    n /= max(abs(n.x) + abs(n.y) + abs(n.z), 1.0e-12);
    vec2 e = n.z >= 0.0 ? n.xy : (1.0 - abs(n.yx))*vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0);
    uvec2 q = uvec2(round(clamp(e*0.5 + 0.5, 0.0, 1.0)*4095.0));
    return float(q.x | (q.y << 12u));
}

vec3 aov_unpack_normal(float f)
{
    uint u = uint(f);
    vec2 e = vec2(uvec2(u & 4095u, (u >> 12u) & 4095u))*(2.0/4095.0) - 1.0;
    vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y));
    float t = max(-n.z, 0.0);
    n.xy += vec2(n.x >= 0.0 ? -t : t, n.y >= 0.0 ? -t : t);
    return normalize(n);
}

float aov_pack_hdr(vec3 c)
{
    c = max(c, vec3(0.0));
    float m = max(c.r, max(c.g, c.b));
    if (!(m > 1.0e-9)) return 0.0;
    int e = clamp(int(ceil(log2(m))), -31, 32); // (c/2^e in [0, 1])
    uvec3 q = uvec3(round(clamp(c*exp2(float(-e)), 0.0, 1.0)*63.0));
    return float(q.r | (q.g << 6u) | (q.b << 12u) | (uint(e + 31) << 18u));
}

vec3 aov_unpack_hdr(float f)
{
    uint u = uint(max(f, 0.0));
    if (u == 0u) return vec3(0.0);
    vec3 q = vec3(uvec3(u & 63u, (u >> 6u) & 63u, (u >> 12u) & 63u))*(1.0/63.0);
    return q*exp2(float(int(u >> 18u) - 31));
}

// Accessors of a packed texel
bool  aov_background(vec4 t) { return t.a < 0.0; }
float aov_distance(vec4 t)   { return t.a < 0.0 ? 0.0 : t.b; }
vec3  aov_albedo(vec4 t)     { return t.a < 0.0 ? vec3(1.0) : aov_unpack_albedo(t.r); }
vec3  aov_normal(vec4 t)     { return t.a < 0.0 ? vec3(0.0) : aov_unpack_normal(t.g); }
vec3  aov_emission(vec4 t)   { return t.a < 0.0 ? t.rgb : aov_unpack_hdr(t.a); } // (or the background)
vec3  aov_surface_emission(vec4 t) { return t.a < 0.0 ? vec3(0.0) : aov_unpack_hdr(t.a); } // (not the background)
// whether the light of the surface comes mostly from beneath it, where light diffuses from pixel to pixel, so that it
// doesn't follow the surface's albedo (see SIGMA_A in denoise.glsl)
bool  aov_bulk(vec4 t)       { return t.a >= 0.0 && t.r < 0.0; }
