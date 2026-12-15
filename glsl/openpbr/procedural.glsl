
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR shared library: procedural patterns, a source of texture bindings (see openpbr_procedural_binding in
// material.glsl)
//
// A procedural binding computes a pattern value s in [0, 1] at the shading point, from its object-space position
// (a 3D pattern: no seams, no UVs needed) or from its UVs, and multiplies the parameter by mix(color1, color2, s),
// as a texture would. On a normal input, s is a height, whose slopes perturb the normal (a bump map). The pattern's
// coordinates p are in pattern units: one unit is the size of a cell, or the period of the noise's first octave.
//
//   noise    0.5 + amplitude * fractal3d(p): Perlin noise summed over octaves (fBm), each lacunarity times finer
//            and diminish times weaker than the last
//   marble   0.5 + 0.5 sin(2 pi (p.x + amplitude * fractal3d(p))): veins across x, bent by the noise
//   cells    worleynoise3d(p): the distance to the nearest feature point (one per unit cell, randomly placed
//            within jitter of its center): rounded cells, dark at their centers
//   tiles    worleynoise3d(p, style "solid"): a random value per Voronoi cell (flat plates, scales, stones)
//   cracks   1 - smoothstep(0, width, F2 - F1): the borders between the Voronoi cells (F1, F2: the distances to
//            the nearest and second nearest feature points)
//   checker  alternating unit cubes (or squares, in UV space)
//
// The noise functions are MaterialX's (libraries/stdlib/genglsl/lib/mx_noise.glsl, a port of Open Shading
// Language's noise; its notice is below), so a pattern saved as MaterialX nodes (fractal3d, worleynoise3d, sin,
// ...: see src/materialx/export.js) renders the same pattern in other MaterialX renderers.
//
// mx_noise.glsl: "This library is a modified version of the noise library found in Open Shading Language:
// github.com/imageworks/OpenShadingLanguage/blob/master/src/include/OSL/oslnoise.h"
// ------------------------------------------------------------------------
// Copyright (c) 2009-2010 Sony Pictures Imageworks Inc., et al.
// All Rights Reserved.
//
// Redistribution and use in source and binary forms, with or without
// modification, are permitted provided that the following conditions are
// met:
// * Redistributions of source code must retain the above copyright
//   notice, this list of conditions and the following disclaimer.
// * Redistributions in binary form must reproduce the above copyright
//   notice, this list of conditions and the following disclaimer in the
//   documentation and/or other materials provided with the distribution.
// * Neither the name of Sony Pictures Imageworks nor the names of its
//   contributors may be used to endorse or promote products derived from
//   this software without specific prior written permission.
// THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
// "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
// LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
// A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
// OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
// SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
// LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
// DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
// THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
// (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
// OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
// ------------------------------------------------------------------------
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// ---- MaterialX's noise (the 3D functions the patterns use; names as in mx_noise.glsl)

float mx_floorfrac(float x, out int i)
{
    i = int(floor(x));
    return x - float(i);
}

float mx_trilerp(float v0, float v1, float v2, float v3, float v4, float v5, float v6, float v7, float s, float t, float r)
{
    float s1 = 1.0 - s, t1 = 1.0 - t, r1 = 1.0 - r;
    return r1*(t1*(v0*s1 + v1*s) + t*(v2*s1 + v3*s)) + r*(t1*(v4*s1 + v5*s) + t*(v6*s1 + v7*s));
}

// The dot product of (x, y, z) with one of 12 gradients (towards the edges of a cube), chosen by the hash. The
// gradients aren't normalized: mx_perlin_noise_float scales the result by 0.9820 (found experimentally).
float mx_gradient_float(uint hash, float x, float y, float z)
{
    uint h = hash & 15u;
    float u = h < 8u ? x : y;
    float v = h < 4u ? y : ((h == 12u || h == 14u) ? x : z);
    return ((h & 1u) != 0u ? -u : u) + ((h & 2u) != 0u ? -v : v);
}

uint mx_rotl32(uint x, int k) { return (x << k) | (x >> (32 - k)); }

// Bob Jenkins' lookup3 hash
void mx_bjmix(inout uint a, inout uint b, inout uint c)
{
    a -= c; a ^= mx_rotl32(c, 4);  c += b;
    b -= a; b ^= mx_rotl32(a, 6);  a += c;
    c -= b; c ^= mx_rotl32(b, 8);  b += a;
    a -= c; a ^= mx_rotl32(c, 16); c += b;
    b -= a; b ^= mx_rotl32(a, 19); a += c;
    c -= b; c ^= mx_rotl32(b, 4);  b += a;
}

uint mx_bjfinal(uint a, uint b, uint c)
{
    c ^= b; c -= mx_rotl32(b, 14);
    a ^= c; a -= mx_rotl32(c, 11);
    b ^= a; b -= mx_rotl32(a, 25);
    c ^= b; c -= mx_rotl32(b, 16);
    a ^= c; a -= mx_rotl32(c, 4);
    b ^= a; b -= mx_rotl32(a, 14);
    c ^= b; c -= mx_rotl32(b, 24);
    return c;
}

float mx_bits_to_01(uint bits) { return float(bits)/4294967295.0; }

float mx_fade(float t) { return t*t*t*(t*(t*6.0 - 15.0) + 10.0); }

uint mx_hash_int(int x, int y, int z)
{
    uint a, b, c;
    a = b = c = 0xdeadbeefu + (3u << 2u) + 13u;
    a += uint(x); b += uint(y); c += uint(z);
    return mx_bjfinal(a, b, c);
}

// Perlin gradient noise, in about [-1, 1]: the trilinear interpolation (by the faded coordinates) of the ramps of the
// random gradients at the 8 corners of the cell around p. (As MaterialX's mx_perlin_noise_float, with the interpolation
// written as a sum over the corners in a loop, so that the hash is compiled once rather than 8 times.)
float mx_perlin_noise_float(vec3 p)
{
    int X, Y, Z;
    float fx = mx_floorfrac(p.x, X), fy = mx_floorfrac(p.y, Y), fz = mx_floorfrac(p.z, Z);
    vec3 t = vec3(mx_fade(fx), mx_fade(fy), mx_fade(fz));
    float result = 0.0;
    for (int c = 0; c < 8; ++c)
    {
        ivec3 i = ivec3(c & 1, (c >> 1) & 1, c >> 2);
        vec3 w = mix(1.0 - t, t, vec3(i)); // (the corner's trilinear weights)
        result += w.x*w.y*w.z*mx_gradient_float(mx_hash_int(X + i.x, Y + i.y, Z + i.z), fx - float(i.x), fy - float(i.y), fz - float(i.z));
    }
    return 0.9820*result;
}

// a random value in [0, 1] per unit cell
float mx_cell_noise_float(vec3 p)
{
    return mx_bits_to_01(mx_hash_int(int(floor(p.x)), int(floor(p.y)), int(floor(p.z))));
}

// three random values in [0, 1] per unit cell
vec3 mx_cell_noise_vec3(vec3 p)
{
    uint a, b, c;
    a = b = c = 0xdeadbeefu + (4u << 2u) + 13u;
    a += uint(int(floor(p.x))); b += uint(int(floor(p.y))); c += uint(int(floor(p.z)));
    mx_bjmix(a, b, c);
    return vec3(mx_bits_to_01(mx_bjfinal(a, b, c)), mx_bits_to_01(mx_bjfinal(a + 1u, b, c)), mx_bits_to_01(mx_bjfinal(a + 2u, b, c)));
}

// fBm: octaves of Perlin noise, each lacunarity times finer and diminish times weaker than the last
float mx_fractal3d_noise_float(vec3 p, int octaves, float lacunarity, float diminish)
{
    float result = 0.0, amplitude = 1.0;
    for (int i = 0; i < octaves; ++i)
    {
        result += amplitude*mx_perlin_noise_float(p);
        amplitude *= diminish;
        p *= lacunarity;
    }
    return result;
}

// The feature point of cell (x, y, z) + (xoff, yoff, zoff): at a random position within jitter of the cell's center
vec3 mx_worley_cell_position(int x, int y, int z, int xoff, int yoff, int zoff, float jitter)
{
    vec3 off = mx_cell_noise_vec3(vec3(float(x + xoff), float(y + yoff), float(z + zoff)));
    off = (off - 0.5)*jitter + 0.5;
    return vec3(float(x), float(y), float(z)) + off;
}

// Worley (cellular) noise, as MaterialX's worleynoise3d with the Euclidean metric: the distances to the nearest and
// the second nearest feature points (F1 and F2, in x and y), and the random value of the nearest one's cell (z: the
// "solid" style), from the feature points of the 27 cells around p
vec3 openpbr_worley(vec3 p, float jitter)
{
    int X, Y, Z;
    vec3 localpos = vec3(mx_floorfrac(p.x, X), mx_floorfrac(p.y, Y), mx_floorfrac(p.z, Z));
    vec2 sqdist = vec2(1.0e6);
    vec3 minpos = vec3(0.0);
    for (int x = -1; x <= 1; ++x)
        for (int y = -1; y <= 1; ++y)
            for (int z = -1; z <= 1; ++z)
            {
                vec3 cellpos = mx_worley_cell_position(x, y, z, X, Y, Z, jitter) - localpos;
                float dist = dot(cellpos, cellpos);
                if (dist < sqdist.x) { sqdist.y = sqdist.x; sqdist.x = dist; minpos = cellpos; }
                else if (dist < sqdist.y) sqdist.y = dist;
            }
    return vec3(sqrt(sqdist), mx_cell_noise_float(minpos + p));
}

// ---- the patterns

const int PAT_NOISE = 0, PAT_MARBLE = 1, PAT_CELLS = 2, PAT_TILES = 3, PAT_CRACKS = 4, PAT_CHECKER = 5;
// A pattern's "variation" n moves it by 7.31 n along z (SEED_STEP in textures.js). And the lattice of the patterns is
// shifted 0.37 cells from the origin (LATTICE_SHIFT): in object space along each axis, since a model's planes of
// symmetry are often at the origin, where the checker would flip at random between its colors; in UV space along z
// (the pattern is the slice z = 0.37), since Perlin noise vanishes at the integer lattice points.
const float OPENPBR_SEED_STEP = 7.31, OPENPBR_LATTICE_SHIFT = 0.37;

// The pattern's value in [0, 1] at p (pattern units), with its parameters q:
//   noise, marble: (octaves, lacunarity, diminish, amplitude)
//   cells, tiles:  (jitter, -, -, -)
//   cracks:        (jitter, width, -, -)
// (The noise and the Worley noise each have a single call site: every call site of a function is compiled as a copy of
// it. For the same reason, openpbr_procedural_binding calls this function at one site. The pattern code adds about 2.5 s
// to the compile time of a pathtracer kernel, out of 6 s for the default material's.)
float openpbr_pattern(int kind, vec3 p, vec4 q)
{
    if (kind == PAT_CHECKER)
    {
        vec3 c = floor(p);
        return mod(c.x + c.y + c.z, 2.0);
    }
    if (kind == PAT_NOISE || kind == PAT_MARBLE)
    {
        float f = q.w*mx_fractal3d_noise_float(p, int(q.x), q.y, q.z);
        return kind == PAT_NOISE ? clamp(0.5 + f, 0.0, 1.0) : 0.5 + 0.5*sin(PI2*(p.x + f));
    }
    vec3 w = openpbr_worley(p, q.x);
    if (kind == PAT_CELLS)  return clamp(w.x, 0.0, 1.0);
    if (kind == PAT_TILES)  return w.z;
    /* PAT_CRACKS */        return 1.0 - smoothstep(0.0, max(q.y, 1.0e-4), w.y - w.x);
}
