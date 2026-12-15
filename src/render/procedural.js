// The procedural patterns of glsl/openpbr/procedural.glsl in JavaScript (the same MaterialX noise, bit for bit in the
// hash), for the thumbnails of procedural bindings in the material panel, and the heights of a displacement by a
// pattern (displace_worker.js). It imports nothing, so that the worker can import it.

// The parameters of a pattern, and their defaults (each pattern's own defaults are in PATTERNS, textures.js)
export const PROCEDURAL_DEFAULTS = { pattern: 'noise', octaves: 4, lacunarity: 2, diminish: 0.5, amplitude: 0.5, jitter: 1, width: 0.05,
                                     seed: 0, color1: [0, 0, 0], color2: [1, 1, 1] };
// (a pattern's "variation" (seed) moves it along z by SEED_STEP pattern units per step: another slice of the same noise;
// the lattice is shifted LATTICE_SHIFT cells from the origin: in object space along each axis, in UV space along z,
// see OPENPBR_LATTICE_SHIFT in glsl/openpbr/procedural.glsl)
export const SEED_STEP = 7.31, LATTICE_SHIFT = 0.37;

const rotl = (x, k) => ((x << k) | (x >>> (32 - k))) >>> 0;

function bjmix(a, b, c)
{
    a = (a - c) >>> 0; a = (a ^ rotl(c, 4)) >>> 0;  c = (c + b) >>> 0;
    b = (b - a) >>> 0; b = (b ^ rotl(a, 6)) >>> 0;  a = (a + c) >>> 0;
    c = (c - b) >>> 0; c = (c ^ rotl(b, 8)) >>> 0;  b = (b + a) >>> 0;
    a = (a - c) >>> 0; a = (a ^ rotl(c, 16)) >>> 0; c = (c + b) >>> 0;
    b = (b - a) >>> 0; b = (b ^ rotl(a, 19)) >>> 0; a = (a + c) >>> 0;
    c = (c - b) >>> 0; c = (c ^ rotl(b, 4)) >>> 0;  b = (b + a) >>> 0;
    return [a, b, c];
}

function bjfinal(a, b, c)
{
    c = (c ^ b) >>> 0; c = (c - rotl(b, 14)) >>> 0;
    a = (a ^ c) >>> 0; a = (a - rotl(c, 11)) >>> 0;
    b = (b ^ a) >>> 0; b = (b - rotl(a, 25)) >>> 0;
    c = (c ^ b) >>> 0; c = (c - rotl(b, 16)) >>> 0;
    a = (a ^ c) >>> 0; a = (a - rotl(c, 4)) >>> 0;
    b = (b ^ a) >>> 0; b = (b - rotl(a, 14)) >>> 0;
    c = (c ^ b) >>> 0; c = (c - rotl(b, 24)) >>> 0;
    return c;
}

const SEED3 = (0xdeadbeef + (3 << 2) + 13) >>> 0, SEED4 = (0xdeadbeef + (4 << 2) + 13) >>> 0;
const hash3 = (x, y, z) => bjfinal((SEED3 + x) >>> 0, (SEED3 + y) >>> 0, (SEED3 + z) >>> 0);
const to01 = bits => bits/4294967295;
const fade = t => t*t*t*(t*(t*6 - 15) + 10);

function gradient(h, x, y, z)
{
    h &= 15;
    const u = h < 8 ? x : y, v = h < 4 ? y : ((h === 12 || h === 14) ? x : z);
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
}

function perlin(x, y, z)
{
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const fx = x - X, fy = y - Y, fz = z - Z;
    const u = fade(fx), v = fade(fy), w = fade(fz);
    const g = (i, j, k) => gradient(hash3(X + i, Y + j, Z + k), fx - i, fy - j, fz - k);
    const lerp = (a, b, t) => a + (b - a)*t;
    const r = lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v),
                   lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w);
    return 0.9820*r;
}

function fractal(x, y, z, octaves, lacunarity, diminish)
{
    let r = 0, a = 1;
    for (let i = 0; i < octaves; ++i) { r += a*perlin(x, y, z); a *= diminish; x *= lacunarity; y *= lacunarity; z *= lacunarity; }
    return r;
}

function cellNoise3(ix, iy, iz)
{
    const [a, b, c] = bjmix((SEED4 + ix) >>> 0, (SEED4 + iy) >>> 0, (SEED4 + iz) >>> 0);
    return [to01(bjfinal(a, b, c)), to01(bjfinal((a + 1) >>> 0, b, c)), to01(bjfinal((a + 2) >>> 0, b, c))];
}

// F1, F2 and the nearest feature point's cell value (as openpbr_worley)
function worley(x, y, z, jitter)
{
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const lx = x - X, ly = y - Y, lz = z - Z;
    let d1 = 1e6, d2 = 1e6, m = [0, 0, 0];
    for (let i = -1; i <= 1; ++i)
        for (let j = -1; j <= 1; ++j)
            for (let k = -1; k <= 1; ++k)
            {
                const o = cellNoise3(i + X, j + Y, k + Z);
                const cx = i + (o[0] - 0.5)*jitter + 0.5 - lx, cy = j + (o[1] - 0.5)*jitter + 0.5 - ly, cz = k + (o[2] - 0.5)*jitter + 0.5 - lz;
                const d = cx*cx + cy*cy + cz*cz;
                if (d < d1) { d2 = d1; d1 = d; m = [cx, cy, cz]; }
                else if (d < d2) d2 = d;
            }
    const v = to01(hash3(Math.floor(m[0] + x), Math.floor(m[1] + y), Math.floor(m[2] + z)));
    return [Math.sqrt(d1), Math.sqrt(d2), v];
}

const smoothstep = (a, b, x) => { const t = Math.min(Math.max((x - a)/(b - a), 0), 1); return t*t*(3 - 2*t); };

// The pattern's value in [0, 1] at (x, y, z), in pattern units (as openpbr_pattern)
export function patternValue(pr, x, y, z)
{
    pr = { ...PROCEDURAL_DEFAULTS, ...pr };
    const oct = Math.max(1, Math.min(8, Math.round(pr.octaves)));
    switch (pr.pattern)
    {
        case 'noise':   return Math.min(Math.max(0.5 + pr.amplitude*fractal(x, y, z, oct, pr.lacunarity, pr.diminish), 0), 1);
        case 'marble':  return 0.5 + 0.5*Math.sin(2*Math.PI*(x + pr.amplitude*fractal(x, y, z, oct, pr.lacunarity, pr.diminish)));
        case 'checker': return ((Math.floor(x) + Math.floor(y) + Math.floor(z)) % 2 + 2) % 2;
        case 'cells':   return Math.min(worley(x, y, z, pr.jitter)[0], 1);
        case 'tiles':   return worley(x, y, z, pr.jitter)[2];
        case 'cracks':  { const w = worley(x, y, z, pr.jitter); return 1 - smoothstep(0, Math.max(pr.width, 1e-4), w[1] - w[0]); }
    }
    return 0;
}

const cache = new Map();

// A thumbnail of a procedural binding (a data URL): a square of the pattern (its slice in UV space), about 3 cells or
// periods across, in its two colors (gray for a height)
export function proceduralThumb(b, size = 48)
{
    const pr = { ...PROCEDURAL_DEFAULTS, ...b.procedural };
    const key = JSON.stringify([pr, !!b.invert, size]);
    if (cache.has(key)) return cache.get(key);
    const across = pr.pattern === 'checker' ? 4 : pr.pattern === 'marble' ? 2 : 3;
    const rgb = c => Array.isArray(c) ? [c[0], c[1] ?? c[0], c[2] ?? c[0]] : [c, c, c];
    const c1 = rgb(pr.color1), c2 = rgb(pr.color2);
    const enc = c => Math.round(255*Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92*c : 1.055*Math.pow(c, 1/2.4) - 0.055)));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    for (let j = 0; j < size; ++j)
        for (let i = 0; i < size; ++i)
        {
            let s = patternValue(pr, (i + 0.5)/size*across, (size - j - 0.5)/size*across, LATTICE_SHIFT + (Math.round(pr.seed) || 0)*SEED_STEP);
            if (b.invert) s = 1 - s;
            const o = 4*(j*size + i);
            for (let c = 0; c < 3; ++c) img.data[o + c] = enc(c1[c] + (c2[c] - c1[c])*s);
            img.data[o + 3] = 255;
        }
    ctx.putImageData(img, 0, 0);
    const url = canvas.toDataURL();
    if (cache.size > 200) cache.clear();
    cache.set(key, url);
    return url;
}
