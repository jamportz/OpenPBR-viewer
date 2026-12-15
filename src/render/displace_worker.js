// Displacement of the OpenPBR object (see displace.js), in a worker: the mesh is refined until its edges are shorter
// than a target length, then each vertex is moved along its normal by the height of the relief there, and the normals
// are recomputed from the displaced triangles.
//
// Refinement. An edge longer than the target is split at its midpoint, and each triangle is re-triangulated by one of
// the templates of its split edges (1, 2 or 3: "red-green" refinement), repeated until no edge is too long. The decision
// is per edge, so the two triangles of an edge always agree: the mesh stays conforming (no T-junctions, so no cracks).
// It's made on the flat mesh's lengths, which are the same for the two copies of an edge along a hard edge or a UV
// seam (below), so both sides of it are refined alike.
// A midpoint isn't on the flat edge but on the curved surface that the vertex normals describe: Phong tessellation
// (Boubekeur and Alexa 2008) of the edge, p = (p0 + p1)/2 - a/4 ((d.n0) n0 - (d.n1) n1), d = p1 - p0, with the shape
// factor a = 1/2, for which the midpoints of an arc of a circle (with its exact normals) are on the circle to second
// order in the arc's angle: the silhouette stays round instead of showing the facets of the original mesh. The normal,
// the UVs and the tangent are interpolated.
//
// Cracks. A vertex that the original mesh splits (a UV seam, a hard edge) has a copy on each side, which can be
// displaced differently (other UVs, another normal). The copies are found by their position on the flat original mesh
// (computed alike on both sides, so bit for bit equal) and moved to the mean of their displaced positions.
//
// Normals. Each vertex's normal is the area-weighted mean of the normals of the displaced triangles around it, over
// the copies that share its original normal (a UV seam is smooth; a hard edge keeps its two normals). The normal and
// the tangent of the undisplaced surface (interpolated by the refinement) are kept too, as the frame in which the
// relief is shaded (see displace.js).
//
// Caches. The worker is kept between displacements (see displace.js), with the results of its stages, each named by
// what it depends on: the base mesh (sent once), the refined mesh and its groups of copies (job.refineKey: the base
// mesh, the edge length and the budget), the heights at its vertices (job.sourceKey: the relief, its placement and its
// prefilter), and the images it was sent (height maps, and normal maps' spectra). A change of the height scale alone
// only redoes the last stage: the displaced positions and the normals.

import { patternValue, PROCEDURAL_DEFAULTS } from './procedural.js';

// (the caches, see the header)
let BASE = null;           // the object's mesh: { id, pos, nrm, uv, tan, index }
let REF = null;            // the refined mesh: { key, V, I, Leff, byPos, byNormal }
let HGT = null;            // the heights at its vertices: { key, h, mean }
const IMAGES = new Map();  // height maps by key: { width, height, heights }
const SPECTRA = new Map(); // normal maps' spectra by key: { width, height, re, im }
let FIELD = null;          // the last prefiltered height field: { key, H }

self.onmessage = async e =>
{
    try
    {
        if (e.data.slice)
        {
            // (a sub-worker: the heights of a part of the vertices, see parallelPatternHeights)
            const { slice, src, sigma } = e.data, h = patternHeights(slice, src, sigma);
            self.postMessage({ heights: h }, [h.buffer]);
            return;
        }
        const d = e.data;
        if (d.base) { BASE = d.base; REF = null; HGT = null; }
        if (d.image) IMAGES.set(d.image.key, heightOfImage(d.image));
        if (d.normalMap) SPECTRA.set(d.normalMap.key, { width: d.normalMap.width, height: d.normalMap.height,
                                                        ...normalMapSpectrum(d.normalMap.rgba, d.normalMap.width, d.normalMap.height, d.normalMap.flipY) });
        const r = await displace(d.job, (f, stage) => self.postMessage({ progress: f, stage }));
        self.postMessage({ result: r }, [r.pos.buffer, r.nrm.buffer, r.bnrm.buffer, r.uv.buffer, r.tan.buffer, r.index.buffer]);
    }
    catch (err) { self.postMessage({ error: (err && err.stack) || String(err) }); }
};

// ---- growable per-vertex storage
class Verts
{
    constructor(n)
    {
        this.n = 0;
        this.alloc(Math.max(16, n));
    }
    alloc(cap)
    {
        const grow = (a, k) => { const b = new Float64Array(cap*k); if (a) b.set(a.subarray(0, this.n*k)); return b; };
        this.p = grow(this.p, 3);    // position (on the curved surface)
        this.l = grow(this.l, 3);    // position on the flat original mesh (for finding the copies of a vertex)
        this.nr = grow(this.nr, 3);  // normal
        this.uv = grow(this.uv, 2);
        this.t = grow(this.t, 4);    // tangent, and the handedness of the bitangent
        this.cap = cap;
    }
    add()
    {
        if (this.n === this.cap) this.alloc(this.cap*2);
        return this.n++;
    }
}

// ---- open-addressing hash of an edge (a, b), a < b, to its midpoint vertex
class EdgeMap
{
    constructor(expected)
    {
        let size = 1024;
        while (size < 2*expected) size *= 2;
        this.mask = size - 1;
        this.a = new Int32Array(size).fill(-1);
        this.b = new Int32Array(size);
        this.v = new Int32Array(size);
    }
    // the midpoint of (a, b), made by make() the first time
    get(a, b, make)
    {
        if (a > b) { const t = a; a = b; b = t; }
        let s = (Math.imul(a, 0x9E3779B1) ^ Math.imul(b, 0x85EBCA77)) >>> 0;
        s &= this.mask;
        for (;;)
        {
            const ka = this.a[s];
            if (ka < 0) { this.a[s] = a; this.b[s] = b; return (this.v[s] = make(a, b)); }
            if (ka === a && this.b[s] === b) return this.v[s];
            s = (s + 1) & this.mask;
        }
    }
}

const PHONG_SHAPE = 0.5;

// the midpoint vertex of the edge (a, b), on the curved surface
function midpoint(V, a, b)
{
    const m = V.add();
    const P = V.p, N = V.nr;
    const dx = P[3*b] - P[3*a], dy = P[3*b + 1] - P[3*a + 1], dz = P[3*b + 2] - P[3*a + 2];
    const da = dx*N[3*a] + dy*N[3*a + 1] + dz*N[3*a + 2];
    const db = dx*N[3*b] + dy*N[3*b + 1] + dz*N[3*b + 2];
    const k = PHONG_SHAPE/4;
    for (let i = 0; i < 3; ++i)
    {
        P[3*m + i] = 0.5*(P[3*a + i] + P[3*b + i]) - k*(da*N[3*a + i] - db*N[3*b + i]);
        V.l[3*m + i] = 0.5*(V.l[3*a + i] + V.l[3*b + i]) + 0; // (+ 0: no -0, for the bitwise comparisons of copies)
    }
    let nx = N[3*a] + N[3*b], ny = N[3*a + 1] + N[3*b + 1], nz = N[3*a + 2] + N[3*b + 2];
    let s = Math.hypot(nx, ny, nz);
    if (s < 1e-12) { nx = N[3*a]; ny = N[3*a + 1]; nz = N[3*a + 2]; s = 1; }
    N[3*m] = nx/s; N[3*m + 1] = ny/s; N[3*m + 2] = nz/s;
    V.uv[2*m] = 0.5*(V.uv[2*a] + V.uv[2*b]); V.uv[2*m + 1] = 0.5*(V.uv[2*a + 1] + V.uv[2*b + 1]);
    const T = V.t;
    let tx = T[4*a] + T[4*b], ty = T[4*a + 1] + T[4*b + 1], tz = T[4*a + 2] + T[4*b + 2];
    s = Math.hypot(tx, ty, tz);
    if (s > 1e-12) { tx /= s; ty /= s; tz /= s; } else { tx = T[4*a]; ty = T[4*a + 1]; tz = T[4*a + 2]; }
    T[4*m] = tx; T[4*m + 1] = ty; T[4*m + 2] = tz; T[4*m + 3] = T[4*a + 3];
    return m;
}

const len2 = (P, a, b) => { const x = P[3*b] - P[3*a], y = P[3*b + 1] - P[3*a + 1], z = P[3*b + 2] - P[3*a + 2]; return x*x + y*y + z*z; };

// One pass of refinement: the edges longer than L (on the flat mesh, V.l) are split. Returns the new index, or null if
// nothing was split.
function refinePass(V, I, L2)
{
    const T = I.length/3;
    // which edges each triangle splits, and the count of the new triangles
    const split = new Uint8Array(T);
    let newT = 0, nSplit = 0;
    for (let t = 0; t < T; ++t)
    {
        const a = I[3*t], b = I[3*t + 1], c = I[3*t + 2];
        const m = (len2(V.l, a, b) > L2 ? 1 : 0) | (len2(V.l, b, c) > L2 ? 2 : 0) | (len2(V.l, c, a) > L2 ? 4 : 0);
        split[t] = m;
        const k = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
        newT += 1 + k; nSplit += k;
    }
    if (nSplit === 0) return null;
    const edges = new EdgeMap(nSplit); // (each split edge is counted by both its triangles: at most 2x the edges)
    const make = (a, b) => midpoint(V, a, b);
    const J = new Uint32Array(3*newT);
    let o = 0;
    const tri = (x, y, z) => { J[o++] = x; J[o++] = y; J[o++] = z; };
    for (let t = 0; t < T; ++t)
    {
        let a = I[3*t], b = I[3*t + 1], c = I[3*t + 2], m = split[t];
        if (m === 0) { tri(a, b, c); continue; }
        // rotate the triangle (keeping its winding) so that the split edges are the first ones: ab; ab, bc; or all
        if (m === 2 || m === 6) { const x = a; a = b; b = c; c = x; m = (m >> 1) | ((m & 1) << 2); }       // (b, c, a)
        else if (m === 4 || m === 5) { const x = c; c = b; b = a; a = x; m = ((m << 1) & 7) | (m >> 2); } // (c, a, b)
        if (m === 1)
        {
            const ab = edges.get(a, b, make);
            tri(a, ab, c); tri(ab, b, c);
        }
        else if (m === 3)
        {
            const ab = edges.get(a, b, make), bc = edges.get(b, c, make);
            tri(ab, b, bc);
            // the quad a, ab, bc, c: along its shorter diagonal
            if (len2(V.p, a, bc) < len2(V.p, ab, c)) { tri(a, ab, bc); tri(a, bc, c); }
            else { tri(a, ab, c); tri(ab, bc, c); }
        }
        else
        {
            const ab = edges.get(a, b, make), bc = edges.get(b, c, make), ca = edges.get(c, a, make);
            tri(a, ab, ca); tri(ab, b, bc); tri(ca, bc, c); tri(ab, bc, ca);
        }
    }
    return J;
}

// The length L' >= L such that splitting the edges longer than L' gives at most maxT triangles (the budget's last pass)
function budgetLength(V, I, L, maxT)
{
    const T = I.length/3, allowed = maxT - T;
    if (allowed <= 0) return Infinity;
    // the squared lengths of the triangles' edges (each edge twice: once per triangle, as they're counted)
    const e = new Float32Array(3*T);
    for (let t = 0; t < T; ++t)
    {
        const a = I[3*t], b = I[3*t + 1], c = I[3*t + 2];
        e[3*t] = len2(V.l, a, b); e[3*t + 1] = len2(V.l, b, c); e[3*t + 2] = len2(V.l, c, a);
    }
    e.sort();
    const k = e.length - allowed; // (splitting the 'allowed' longest edges)
    const L2 = Math.max(L*L, k > 0 ? e[k - 1] : 0);
    return Math.sqrt(L2);
}

// ---- heights

// Bilinear sample of a periodic height image (row 0 at the top) at the texture coordinates (s, t) (t up)
function sampleHeight(H, W, Hh, s, t)
{
    const x = s*W - 0.5, y = (1 - t)*Hh - 0.5;
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const xa = ((x0 % W) + W) % W, xb = (xa + 1) % W, ya = ((y0 % Hh) + Hh) % Hh, yb = (ya + 1) % Hh;
    const h00 = H[ya*W + xa], h01 = H[ya*W + xb], h10 = H[yb*W + xa], h11 = H[yb*W + xb];
    return (h00*(1 - fx) + h01*fx)*(1 - fy) + (h10*(1 - fx) + h11*fx)*fy;
}

// uv' = rotate(uv * scale, rotation) + offset (as openpbr_xform_uv)
function xform(X, u, v)
{
    u *= X.sx; v *= X.sy;
    if (X.rot !== 0) { const c = Math.cos(X.rot), s = Math.sin(X.rot); const w = c*u - s*v; v = s*u + c*v; u = w; }
    return [u + X.ox, v + X.oy];
}

// In-place radix-2 FFT of n complex values (re, im), n a power of 2; inverse: the conjugate transform, unscaled
function fft(re, im, n, inverse)
{
    for (let i = 1, j = 0; i < n; ++i)
    {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1)
    {
        const ang = (inverse ? 2 : -2)*Math.PI/len, wr = Math.cos(ang), wi = Math.sin(ang);
        for (let i = 0; i < n; i += len)
        {
            let cr = 1, ci = 0;
            for (let k = 0; k < len/2; ++k)
            {
                const a = i + k, b = a + len/2;
                const xr = re[b]*cr - im[b]*ci, xi = re[b]*ci + im[b]*cr;
                re[b] = re[a] - xr; im[b] = im[a] - xi;
                re[a] += xr; im[a] += xi;
                const t = cr*wr - ci*wi; ci = cr*wi + ci*wr; cr = t;
            }
        }
    }
}

// 2D FFT of W x H complex values (rows of W), in place
function fft2(re, im, W, H, inverse)
{
    for (let y = 0; y < H; ++y) fft(re.subarray(y*W, y*W + W), im.subarray(y*W, y*W + W), W, inverse);
    const rr = new Float64Array(H), ii = new Float64Array(H);
    for (let x = 0; x < W; ++x)
    {
        for (let y = 0; y < H; ++y) { rr[y] = re[y*W + x]; ii[y] = im[y*W + x]; }
        fft(rr, ii, H, inverse);
        for (let y = 0; y < H; ++y) { re[y*W + x] = rr[y]; im[y*W + x] = ii[y]; }
    }
}

// The spectrum of the height field of a tangent-space normal map (RGBA bytes, W x H, powers of 2, row 0 at the top),
// in units of one repeat of the texture: the periodic least-squares integral of its slopes (Frankot and Chellappa
// 1988), h^ = -i (fx p^ + fy q^) / (2 pi |f|^2), f in cycles per repeat. The normal's slopes are dh/du = -n.x/n.z and
// dh/dv = -n.y/n.z (OpenGL convention, +y up, so v runs up the image). Returns { re, im } (Float32).
function normalMapSpectrum(rgba, W, H, flipY)
{
    const n = W*H;
    const pr = new Float64Array(n), pi = new Float64Array(n), qr = new Float64Array(n), qi = new Float64Array(n);
    for (let i = 0; i < n; ++i)
    {
        const nx = rgba[4*i]/127.5 - 1, ny = (rgba[4*i + 1]/127.5 - 1)*(flipY ? -1 : 1), nz = Math.max(rgba[4*i + 2]/127.5 - 1, 0.05);
        pr[i] = -nx/nz;   // dh/dx, x along the image's rows (u)
        qr[i] = ny/nz;    // dh/dy, y down the image's columns (-v): -dh/dv
    }
    fft2(pr, pi, W, H, false); fft2(qr, qi, W, H, false);
    const re = new Float32Array(n), im = new Float32Array(n);
    for (let y = 0; y < H; ++y)
    {
        const fy = y <= H/2 ? y : y - H;
        for (let x = 0; x < W; ++x)
        {
            const fx = x <= W/2 ? x : x - W, d = 2*Math.PI*(fx*fx + fy*fy), i = y*W + x;
            if (d === 0) continue; // (the mean height: 0)
            const ar = fx*pr[i] + fy*qr[i], ai = fx*pi[i] + fy*qi[i];
            re[i] = ai/d; im[i] = -ar/d;   // (-i (ar + i ai) = ai - i ar)
        }
    }
    return { re, im };
}

// The height field of a spectrum (from normalMapSpectrum), high-passed: each frequency f (cycles per repeat) weighted
// by f^2/(f^2 + f0^2). A normal map determines the slopes of its relief well, but its wavelengths much longer than its
// detail poorly: their slopes are small, and buried in the map's own gradients (a scan's curvature or lighting, a tilt),
// which integrate into heights that grow with the wavelength. They would bend the object's shape rather than add
// detail to it (a bark scan's integral swings a centimeter over its 30 cm repeat), so the wavelengths longer than the
// object (f0, the repeats per object radius, at least 2 per repeat) are faded out. And low-passed: a Gaussian of
// standard deviation sigma (in repeats), the prefilter of the mesh's sampling (see prefilter below).
function heightOfSpectrum(S, W, H, f0, sigma)
{
    const n = W*H, re = new Float64Array(n), im = new Float64Array(n), f02 = f0*f0, g = 2*Math.PI*Math.PI*sigma*sigma;
    for (let y = 0; y < H; ++y)
    {
        const fy = y <= H/2 ? y : y - H;
        for (let x = 0; x < W; ++x)
        {
            const fx = x <= W/2 ? x : x - W, f2 = fx*fx + fy*fy, i = y*W + x, w = f2/(f2 + f02)*Math.exp(-g*f2);
            re[i] = S.re[i]*w; im[i] = S.im[i]*w;
        }
    }
    fft2(re, im, W, H, true);
    const h = new Float32Array(n);
    for (let i = 0; i < n; ++i) h[i] = re[i]/n;
    return h;
}

// A periodic Gaussian blur of an image of heights (W x H), of standard deviation sigma texels (separable): exact for
// narrow kernels, else three box blurs of about the same variance (Kovesi, "Fast almost-Gaussian filtering", 2010),
// whose cost doesn't grow with sigma
function blurPeriodic(src, W, H, sigma)
{
    if (sigma > 2)
    {
        let a = Float32Array.from(src), b = new Float32Array(W*H);
        for (const w of boxesForGauss(sigma, 3))
        {
            boxBlur(a, b, W, H, (w - 1)/2, true); boxBlur(b, a, W, H, (w - 1)/2, false);
        }
        return a;
    }
    const r = Math.min(Math.ceil(3*sigma), Math.min(W, H) >> 1), k = new Float64Array(2*r + 1);
    let s = 0;
    for (let i = -r; i <= r; ++i) s += (k[i + r] = Math.exp(-0.5*i*i/(sigma*sigma)));
    for (let i = 0; i < k.length; ++i) k[i] /= s;
    const a = new Float32Array(W*H), b = new Float32Array(W*H);
    for (let y = 0; y < H; ++y) for (let x = 0; x < W; ++x)
    {
        let v = 0;
        for (let i = -r; i <= r; ++i) v += k[i + r]*src[y*W + (x + i + W) % W];
        a[y*W + x] = v;
    }
    for (let y = 0; y < H; ++y) for (let x = 0; x < W; ++x)
    {
        let v = 0;
        for (let i = -r; i <= r; ++i) v += k[i + r]*a[((y + i + H) % H)*W + x];
        b[y*W + x] = v;
    }
    return b;
}

// The odd widths of n box filters whose succession has about the variance of a Gaussian of standard deviation sigma
function boxesForGauss(sigma, n)
{
    let wl = Math.floor(Math.sqrt(12*sigma*sigma/n + 1));
    if (wl % 2 === 0) wl--;
    const m = Math.round((12*sigma*sigma - n*wl*wl - 4*n*wl - 3*n)/(-4*wl - 4));
    return Array.from({ length: n }, (_, i) => i < m ? wl : wl + 2);
}

// A periodic box blur of radius r (a running sum), along the rows (horizontal) or the columns, from src to dst
function boxBlur(src, dst, W, H, r, horizontal)
{
    const len = horizontal ? W : H, lines = horizontal ? H : W, step = horizontal ? 1 : W, inv = 1/(2*r + 1);
    const at = i => ((i % len) + len) % len;
    for (let l = 0; l < lines; ++l)
    {
        const o = horizontal ? l*W : l;
        let acc = 0;
        for (let i = -r; i <= r; ++i) acc += src[o + at(i)*step];
        for (let i = 0; i < len; ++i)
        {
            dst[o + i*step] = acc*inv;
            acc += src[o + at(i + r + 1)*step] - src[o + at(i - r)*step];
        }
    }
}

// The height of a height map (RGBA bytes, row 0 at the top) in [0, 1]: the mean of R, G and B (sRGB-decoded for a float
// image, which is stored sRGB-encoded), smoothed by the [1 4 6 4 1]/16 binomial filter that deriveBumpNormalMap
// (textures.js) applies before taking its slopes
function heightOfImage({ width: W, height: H, rgba, srgb })
{
    const lut = new Float32Array(256);
    for (let i = 0; i < 256; ++i) { const c = i/255; lut[i] = srgb ? (c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4)) : c; }
    const a = new Float32Array(W*H), b = new Float32Array(W*H);
    for (let i = 0; i < W*H; ++i) a[i] = (lut[rgba[4*i]] + lut[rgba[4*i + 1]] + lut[rgba[4*i + 2]])/3;
    const k = [1/16, 4/16, 6/16, 4/16, 1/16];
    for (let y = 0; y < H; ++y) for (let x = 0; x < W; ++x)
    {
        let s = 0;
        for (let j = -2; j <= 2; ++j) s += k[j + 2]*a[y*W + (x + j + W) % W];
        b[y*W + x] = s;
    }
    for (let y = 0; y < H; ++y) for (let x = 0; x < W; ++x)
    {
        let s = 0;
        for (let j = -2; j <= 2; ++j) s += k[j + 2]*b[((y + j + H) % H)*W + x];
        a[y*W + x] = s;
    }
    return { width: W, height: H, heights: a };
}

// The heights of a pattern at vertices S = { p, nr, t, uv } (positions, normals, tangents, UVs), each the mean of the
// pattern at the 4 corners of a square of half-side sigma around the vertex, in its tangent plane (object space) or in
// UV space: the prefilter of the mesh's sampling (see displace)
function patternHeights(S, src, sigma)
{
    const n = S.p.length/3, h = new Float64Array(n);
    const pr = { ...PROCEDURAL_DEFAULTS, ...src.pattern };
    const X = src.xform, z = src.z;
    const at = src.objectSpace ? (x, y, w) => patternValue(pr, x*X.sx + X.ox + src.shift, y*X.sx + X.oy + src.shift, w*X.sx + z) :
                                 (u, v) => { const [s, t] = xform(X, u, v); return patternValue(pr, s, t, z); };
    const du = sigma/src.uvSpan; // (sigma in UV units)
    for (let v = 0; v < n; ++v)
    {
        if (src.objectSpace)
        {
            const px = S.p[3*v], py = S.p[3*v + 1], pz = S.p[3*v + 2];
            const nx = S.nr[3*v], ny = S.nr[3*v + 1], nz = S.nr[3*v + 2];
            let tx = S.t[4*v], ty = S.t[4*v + 1], tz = S.t[4*v + 2];
            const d = tx*nx + ty*ny + tz*nz;
            tx -= d*nx; ty -= d*ny; tz -= d*nz;
            let s = Math.hypot(tx, ty, tz);
            if (s < 1e-9) { tx = Math.abs(nx) < 0.9 ? 1 : 0; ty = tx ? 0 : 1; tz = 0; const e = tx*nx + ty*ny; tx -= e*nx; ty -= e*ny; tz -= e*nz; s = Math.hypot(tx, ty, tz); }
            tx *= sigma/s; ty *= sigma/s; tz *= sigma/s;
            const bx = ny*tz - nz*ty, by = nz*tx - nx*tz, bz = nx*ty - ny*tx;
            h[v] = 0.25*(at(px + tx + bx, py + ty + by, pz + tz + bz) + at(px + tx - bx, py + ty - by, pz + tz - bz) +
                         at(px - tx + bx, py - ty + by, pz - tz + bz) + at(px - tx - bx, py - ty - by, pz - tz - bz));
        }
        else
        {
            const u = S.uv[2*v], w = S.uv[2*v + 1];
            h[v] = 0.25*(at(u + du, w + du) + at(u + du, w - du) + at(u - du, w + du) + at(u - du, w - du));
        }
    }
    return h;
}

// The heights of a pattern at the n vertices of V, in parallel: the vertices are split among sub-workers (patterns cost
// a few microseconds per evaluation in JavaScript: 4 million of them take seconds)
async function parallelPatternHeights(V, src, sigma)
{
    const n = V.n;
    const K = n < 100000 ? 1 : Math.max(1, Math.min(8, ((self.navigator && self.navigator.hardwareConcurrency) || 4) - 1));
    const sliceOf = (a, b) => ({ p: V.p.slice(3*a, 3*b), nr: V.nr.slice(3*a, 3*b), t: V.t.slice(4*a, 4*b), uv: V.uv.slice(2*a, 2*b) });
    if (K === 1) return patternHeights(sliceOf(0, n), src, sigma);
    const per = Math.ceil(n/K), jobs = [];
    for (let k = 0; k < K; ++k)
    {
        const a = k*per, b = Math.min(n, a + per);
        if (a >= b) break;
        const slice = sliceOf(a, b);
        jobs.push(new Promise((resolve, reject) =>
        {
            const w = new Worker(new URL(import.meta.url), { type: 'module' });
            w.onmessage = e => { w.terminate(); if (e.data.error) reject(new Error(e.data.error)); else resolve(e.data.heights); };
            w.onerror = e => { w.terminate(); reject(new Error(e.message || 'a displacement sub-worker failed')); };
            w.postMessage({ slice, src, sigma }, [slice.p.buffer, slice.nr.buffer, slice.t.buffer, slice.uv.buffer]);
        }));
    }
    const parts = await Promise.all(jobs), h = new Float64Array(n);
    let o = 0;
    for (const part of parts) { h.set(part, o); o += part.length; }
    return h;
}

// ---- the whole job, in stages (each cached: see the header)

async function displace(job, progress)
{
    const t0 = performance.now();
    if (!BASE) throw new Error('no base mesh');
    let tRefine = 0;
    if (!REF || REF.key !== job.refineKey)
    {
        HGT = null;
        REF = refine(BASE, job.edgeLength, job.maxTriangles, progress);
        REF.key = job.refineKey;
        tRefine = performance.now() - t0;
    }
    progress(0.6, 'heights');
    const hKey = job.refineKey + '|' + job.sourceKey;
    if (!HGT || HGT.key !== hKey)
    {
        HGT = await heightsAt(REF, job.source);
        HGT.key = hKey;
    }
    progress(0.85, 'normals');
    const out = displaced(REF, HGT, job.unit);
    out.topo = job.refineKey;
    out.stats = { ...out.stats, refineMs: tRefine, totalMs: performance.now() - t0, edgeLength: REF.Leff, targetEdgeLength: job.edgeLength };
    progress(1, 'done');
    return out;
}

// The refined mesh of BASE: passes until every edge is shorter than L, within the budget maxT (a last pass splits the
// longest edges), and the groups of the copies of its vertices
function refine(base, L, maxT, progress)
{
    const n0 = base.pos.length/3;
    const V = new Verts(n0*4);
    for (let i = 0; i < n0; ++i)
    {
        const v = V.add();
        for (let k = 0; k < 3; ++k) { V.p[3*v + k] = base.pos[3*i + k]; V.l[3*v + k] = base.pos[3*i + k] + 0; V.nr[3*v + k] = base.nrm[3*i + k]; }
        V.uv[2*v] = base.uv[2*i]; V.uv[2*v + 1] = base.uv[2*i + 1];
        for (let k = 0; k < 4; ++k) V.t[4*v + k] = base.tan[4*i + k];
    }
    let I = base.index;
    const L2 = L*L;
    let Leff = L; // (the edge length reached: L, or the budget's)
    for (let pass = 0; pass < 24; ++pass)
    {
        progress(0.05 + 0.03*pass, 'refining the mesh');
        let Lp = L;
        // (the triangle count after a full pass: each triangle gains one per split edge)
        let grow = 0;
        for (let t = 0; t < I.length/3; ++t)
        {
            const a = I[3*t], b = I[3*t + 1], c = I[3*t + 2];
            grow += (len2(V.l, a, b) > L2) + (len2(V.l, b, c) > L2) + (len2(V.l, c, a) > L2);
        }
        if (grow === 0) break;
        const last = I.length/3 + grow > maxT;
        if (last) Lp = budgetLength(V, I, L, maxT);
        if (!isFinite(Lp))
        {
            // (no budget left: the mesh's own RMS edge length)
            let s = 0;
            for (let t = 0; t < I.length/3; ++t) s += len2(V.l, I[3*t], I[3*t + 1]);
            Leff = Math.sqrt(s/Math.max(I.length/3, 1));
            break;
        }
        Leff = Lp;
        const J = refinePass(V, I, Lp*Lp);
        if (!J) break;
        I = J;
        if (last) break;
    }
    progress(0.5, 'refining the mesh');
    const n = V.n;
    // the copies of a vertex: the same position on the flat mesh (and for the normals, the same original normal too)
    const group = (keyLen, keyOf) =>
    {
        let size = 1024;
        while (size < 2*n) size *= 2;
        const rep = new Int32Array(size).fill(-1), gs = new Int32Array(size), gid = new Int32Array(n);
        const key = new Float64Array(keyLen), bits = new Uint32Array(key.buffer), other = new Float64Array(keyLen);
        let groups = 0;
        for (let v = 0; v < n; ++v)
        {
            keyOf(v, key);
            let hsh = 2166136261;
            for (let k = 0; k < 2*keyLen; ++k) { hsh ^= bits[k]; hsh = Math.imul(hsh, 16777619); }
            let s = (hsh >>> 0) & (size - 1);
            for (;;)
            {
                const r = rep[s];
                if (r < 0) { rep[s] = v; gs[s] = groups; gid[v] = groups++; break; }
                keyOf(r, other);
                let same = true;
                for (let k = 0; k < keyLen && same; ++k) same = other[k] === key[k];
                if (same) { gid[v] = gs[s]; break; }
                s = (s + 1) & (size - 1);
            }
        }
        return { gid, groups };
    };
    const byPos = group(3, (v, k) => { k[0] = V.l[3*v]; k[1] = V.l[3*v + 1]; k[2] = V.l[3*v + 2]; });
    // (the original normal, quantized: copies of a vertex whose normals differ only by rounding are smooth)
    const byNormal = group(6, (v, k) =>
    {
        k[0] = V.l[3*v]; k[1] = V.l[3*v + 1]; k[2] = V.l[3*v + 2];
        k[3] = Math.round(V.nr[3*v]*512) + 0; k[4] = Math.round(V.nr[3*v + 1]*512) + 0; k[5] = Math.round(V.nr[3*v + 2]*512) + 0;
    });
    return { V, I: I instanceof Uint32Array ? I : new Uint32Array(I), Leff, byPos, byNormal };
}

// The heights of the relief at the vertices of the refined mesh R, and their mean. The mesh samples the relief at its
// vertices, about R.Leff apart: finer detail would alias into jagged ridges, so the relief is prefiltered by a
// Gaussian of standard deviation Leff/2 (the images and the normal map's spectrum), or averaged over 4 points about
// that far apart (a procedural pattern, see patternHeights).
async function heightsAt(R, src)
{
    const V = R.V, n = V.n, sigma = 0.5*R.Leff;
    let h = new Float64Array(n);
    if (src.kind === 'image' || src.kind === 'normal')
    {
        // the prefiltered height field (the last one is kept: a change of the placement alone reuses it)
        const fkey = JSON.stringify([src.key, src.kind === 'image' ? Math.min(sigma/src.texel, 32) : sigma/src.texel, src.f0 ?? 0]);
        let W, Hh, H;
        if (src.kind === 'image')
        {
            const img = IMAGES.get(src.key);
            if (!img) throw new Error('the height map was not sent');
            W = img.width; Hh = img.height;
            if (!FIELD || FIELD.key !== fkey)
            {
                const s = Math.min(sigma/src.texel, 32);
                FIELD = { key: fkey, H: s > 0.5 ? blurPeriodic(img.heights, W, Hh, s) : img.heights };
            }
        }
        else
        {
            const S = SPECTRA.get(src.key);
            if (!S) throw new Error('the normal map was not sent');
            W = S.width; Hh = S.height;
            if (!FIELD || FIELD.key !== fkey) FIELD = { key: fkey, H: heightOfSpectrum(S, W, Hh, src.f0, sigma/(src.texel*W)) };
        }
        H = FIELD.H;
        const X = src.xform;
        for (let v = 0; v < n; ++v)
        {
            if (!src.triplanar)
            {
                const [s, t] = xform(X, V.uv[2*v], V.uv[2*v + 1]);
                h[v] = sampleHeight(H, W, Hh, s, t);
            }
            else
            {
                // (as the shader's triplanar projection: weights |n|^sharpness, the planes zy, xz and xy)
                const px = V.p[3*v], py = V.p[3*v + 1], pz = V.p[3*v + 2];
                let wx = Math.pow(Math.abs(V.nr[3*v]), src.sharpness), wy = Math.pow(Math.abs(V.nr[3*v + 1]), src.sharpness), wz = Math.pow(Math.abs(V.nr[3*v + 2]), src.sharpness);
                const sw = Math.max(wx + wy + wz, 1e-6); wx /= sw; wy /= sw; wz /= sw;
                const a = xform(X, pz, py), b = xform(X, px, pz), c = xform(X, px, py);
                h[v] = wx*sampleHeight(H, W, Hh, a[0], a[1]) + wy*sampleHeight(H, W, Hh, b[0], b[1]) + wz*sampleHeight(H, W, Hh, c[0], c[1]);
            }
        }
    }
    else if (src.kind === 'pattern') h = await parallelPatternHeights(V, src, sigma);
    let mean = 0;
    for (let v = 0; v < n; ++v) mean += h[v];
    return { h, mean: mean/Math.max(n, 1) };
}

// The displaced mesh: each vertex moved along its normal by (its height - the mean) times unit (so the surface keeps its
// place on average), the copies of a vertex moved to their mean (no cracks), and the normals of the displaced triangles
// (nrm); with the normals (bnrm) and the tangents (tan) of the undisplaced surface
function displaced(R, Hgt, unit)
{
    const V = R.V, I = R.I, n = V.n, h = Hgt.h, mean = Hgt.mean, K = unit;
    let lo = Infinity, hi = -Infinity;
    for (let v = 0; v < n; ++v) { const x = h[v] - mean; if (x < lo) lo = x; if (x > hi) hi = x; }
    const P = new Float64Array(3*n);
    for (let v = 0; v < n; ++v)
    {
        const d = (h[v] - mean)*K;
        for (let k = 0; k < 3; ++k) P[3*v + k] = V.p[3*v + k] + d*V.nr[3*v + k];
    }
    const byPos = R.byPos, byNormal = R.byNormal;
    {
        const acc = new Float64Array(3*byPos.groups), cnt = new Float64Array(byPos.groups);
        for (let v = 0; v < n; ++v) { const g = byPos.gid[v]; cnt[g]++; for (let k = 0; k < 3; ++k) acc[3*g + k] += P[3*v + k]; }
        for (let v = 0; v < n; ++v) { const g = byPos.gid[v]; if (cnt[g] > 1) for (let k = 0; k < 3; ++k) P[3*v + k] = acc[3*g + k]/cnt[g]; }
    }

    // normals of the displaced triangles (their winding is checked against the original normals)
    const T = I.length/3;
    const fn = new Float64Array(3*byNormal.groups);
    let orient = 0;
    for (let t = 0; t < T; ++t)
    {
        const a = I[3*t], b = I[3*t + 1], c = I[3*t + 2];
        const ux = P[3*b] - P[3*a], uy = P[3*b + 1] - P[3*a + 1], uz = P[3*b + 2] - P[3*a + 2];
        const vx = P[3*c] - P[3*a], vy = P[3*c + 1] - P[3*a + 1], vz = P[3*c + 2] - P[3*a + 2];
        const cx = uy*vz - uz*vy, cy = uz*vx - ux*vz, cz = ux*vy - uy*vx;
        orient += cx*(V.nr[3*a] + V.nr[3*b] + V.nr[3*c]) + cy*(V.nr[3*a + 1] + V.nr[3*b + 1] + V.nr[3*c + 1]) + cz*(V.nr[3*a + 2] + V.nr[3*b + 2] + V.nr[3*c + 2]);
        let g = byNormal.gid[a]; fn[3*g] += cx; fn[3*g + 1] += cy; fn[3*g + 2] += cz;
        g = byNormal.gid[b]; fn[3*g] += cx; fn[3*g + 1] += cy; fn[3*g + 2] += cz;
        g = byNormal.gid[c]; fn[3*g] += cx; fn[3*g + 1] += cy; fn[3*g + 2] += cz;
    }
    const sign = orient < 0 ? -1 : 1;

    // (copies: the refined mesh stays in the cache)
    const out = { pos: new Float32Array(3*n), nrm: new Float32Array(3*n), bnrm: new Float32Array(3*n), uv: new Float32Array(2*n),
                  tan: new Float32Array(4*n), index: I.slice() };
    for (let v = 0; v < n; ++v)
    {
        const g = byNormal.gid[v];
        let nx = sign*fn[3*g], ny = sign*fn[3*g + 1], nz = sign*fn[3*g + 2];
        let s = Math.hypot(nx, ny, nz);
        if (!(s > 0)) { nx = V.nr[3*v]; ny = V.nr[3*v + 1]; nz = V.nr[3*v + 2]; s = 1; }
        nx /= s; ny /= s; nz /= s;
        out.pos[3*v] = P[3*v]; out.pos[3*v + 1] = P[3*v + 1]; out.pos[3*v + 2] = P[3*v + 2];
        out.nrm[3*v] = nx; out.nrm[3*v + 1] = ny; out.nrm[3*v + 2] = nz;
        out.bnrm[3*v] = V.nr[3*v]; out.bnrm[3*v + 1] = V.nr[3*v + 1]; out.bnrm[3*v + 2] = V.nr[3*v + 2];
        out.uv[2*v] = V.uv[2*v]; out.uv[2*v + 1] = V.uv[2*v + 1];
        for (let k = 0; k < 4; ++k) out.tan[4*v + k] = V.t[4*v + k];
    }
    out.stats = { triangles: T, vertices: n, mean, range: [Math.min(lo*K, hi*K), Math.max(lo*K, hi*K)] };
    return out;
}
