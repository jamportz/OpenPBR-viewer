// Environment maps: loading (LDR images, Radiance .hdr, OpenEXR), the importance sampling tables for the
// pathtracer, and the prefiltered (PMREM) radiance for the rasterizer.
//
// All equirectangular data is normalized so that row 0 is the bottom of the image (v = 0, direction y = -1), and the
// mapping u = atan(z, x)/(2 pi) + 1/2, v = asin(y)/pi + 1/2 (three.js convention) is used throughout.

import {
    DataTexture, Texture, RGBAFormat, FloatType, LinearFilter, NearestFilter, ClampToEdgeWrapping, RepeatWrapping,
    LinearSRGBColorSpace, SRGBColorSpace, EquirectangularReflectionMapping, PMREMGenerator, LinearMipmapLinearFilter
} from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

const MAX_ENV_WIDTH = 8192;   // display / pathtracer radiance texture
const PMREM_WIDTH   = 2048;   // source of the prefiltered radiance (cube faces of 512)
const CDF_WIDTH     = 1024;   // importance sampling tables
const CDF_HEIGHT    = 512;

function srgbToLinear(c)
{
    return c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4);
}
const SRGB_LUT = new Float32Array(256).map((_, i) => srgbToLinear(i/255));

function isFloatFile(name)
{
    const n = name.toLowerCase();
    return n.endsWith('.hdr') || n.endsWith('.exr') || n.endsWith('.pic');
}

// Box-filtered resampling of float RGBA data (w x h) to (W x H)
function resampleFloat(src, w, h, W, H)
{
    if (w === W && h === H) return src;
    const dst = new Float32Array(W*H*4);
    const sx = w/W, sy = h/H;
    for (let Y = 0; Y < H; ++Y)
    {
        const y0 = Math.floor(Y*sy), y1 = Math.max(y0 + 1, Math.floor((Y + 1)*sy));
        for (let X = 0; X < W; ++X)
        {
            const x0 = Math.floor(X*sx), x1 = Math.max(x0 + 1, Math.floor((X + 1)*sx));
            let r = 0, g = 0, b = 0, n = 0;
            for (let y = y0; y < Math.min(y1, h); ++y)
                for (let x = x0; x < Math.min(x1, w); ++x)
                {
                    const k = 4*(y*w + x);
                    r += src[k]; g += src[k + 1]; b += src[k + 2]; ++n;
                }
            const o = 4*(Y*W + X);
            dst[o] = r/n; dst[o + 1] = g/n; dst[o + 2] = b/n; dst[o + 3] = 1;
        }
    }
    return dst;
}

function floatTexture(data, w, h, filter = LinearFilter)
{
    const t = new DataTexture(data, w, h, RGBAFormat, FloatType);
    t.colorSpace = LinearSRGBColorSpace;
    t.minFilter = filter; t.magFilter = filter;
    t.wrapS = RepeatWrapping; t.wrapT = ClampToEdgeWrapping;
    t.generateMipmaps = false;
    t.flipY = false;
    t.mapping = EquirectangularReflectionMapping;
    t.needsUpdate = true;
    return t;
}

// Sun extraction. A sun (or a small studio spotlight) in an HDR map is a tiny, extremely bright region that carries a
// large share of the light: in a 2K map the sun covers ~20 pixels and holds half of the total power. It's better
// rendered as the analytic sun light: the pathtracer then samples it directly (next-event estimation with the exact
// disk), the rasterizer shades it exactly and casts its shadow, and the remaining map is smooth, so it's sampled with
// less noise. So when the brightest compact region holds a large share of the power, it's removed from the map
// (filled with the surrounding sky) and returned as a light of the same power:
//   irradiance E = sum of L dw over the region (per channel; for a small source, the irradiance it gives a surface
//   facing it), direction = the luminance-weighted centroid, angular diameter from the region's solid angle.
// data: RGBA float, row 0 at the bottom (modified in place). Returns { dir: [x, y, z] (in map space, before the
// environment rotation), irradiance: [r, g, b], angularDiameter (degrees), share } or null.
const SUN_MIN_SHARE = 0.15;        // the region must hold at least this share of the map's power,
const SUN_MAX_RADIUS_DEG = 3.0;    // and subtend at most this angular radius
export function extractSun(data, W, H)
{
    const n = W*H;
    const lum = new Float32Array(n);
    let maxL = 0, maxI = 0;
    for (let i = 0; i < n; ++i)
    {
        const l = 0.2126*data[4*i] + 0.7152*data[4*i + 1] + 0.0722*data[4*i + 2];
        lum[i] = l;
        if (l > maxL) { maxL = l; maxI = i; }
    }
    if (!(maxL > 0)) return null;
    const dOmega = y => (2*Math.PI/W)*(Math.PI/H)*Math.cos(((y + 0.5)/H - 0.5)*Math.PI); // (solid angle of a pixel)
    let total = 0;
    for (let y = 0; y < H; ++y) { const dw = dOmega(y); for (let x = 0; x < W; ++x) total += lum[y*W + x]*dw; }

    // the region: pixels connected to the brightest one (8-neighbors, wrapping around in x) that are brighter than
    // 2% of it, which separates the sun disk from its (much dimmer) halo
    const thr = 0.02*maxL;
    const inRegion = new Uint8Array(n);
    const stack = [maxI];
    inRegion[maxI] = 1;
    const region = [];
    while (stack.length && region.length < 20000)
    {
        const i = stack.pop();
        region.push(i);
        const x = i % W, y = (i - x)/W;
        for (let dy = -1; dy <= 1; ++dy)
            for (let dx = -1; dx <= 1; ++dx)
            {
                const yy = y + dy, xx = (x + dx + W) % W;
                if (yy < 0 || yy >= H) continue;
                const j = yy*W + xx;
                if (!inRegion[j] && lum[j] > thr) { inRegion[j] = 1; stack.push(j); }
            }
    }
    let omega = 0, power = 0;
    const E = [0, 0, 0], c = [0, 0, 0];
    for (const i of region)
    {
        const x = i % W, y = (i - x)/W, dw = dOmega(y);
        const phi = ((x + 0.5)/W - 0.5)*2*Math.PI, lat = ((y + 0.5)/H - 0.5)*Math.PI;
        const w = lum[i]*dw;
        c[0] += w*Math.cos(lat)*Math.cos(phi); c[1] += w*Math.sin(lat); c[2] += w*Math.cos(lat)*Math.sin(phi);
        omega += dw; power += w;
    }
    const radius = Math.acos(Math.max(-1, 1 - omega/(2*Math.PI)));
    if (power < SUN_MIN_SHARE*total || radius > SUN_MAX_RADIUS_DEG*Math.PI/180) return null;

    // fill the region with the mean radiance of the ring of pixels around it (2 to 4 pixels away), so that the sky
    // stays continuous; the light keeps the power above that level
    const ring = [0, 0, 0];
    let ringN = 0;
    for (const i of region)
    {
        const x = i % W, y = (i - x)/W;
        for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, 3], [-3, 3], [3, -3]])
        {
            const yy = y + dy, xx = (x + dx + W) % W;
            if (yy < 0 || yy >= H) continue;
            const j = yy*W + xx;
            if (inRegion[j] || lum[j] > thr) continue;
            for (let k = 0; k < 3; ++k) ring[k] += data[4*j + k];
            ringN++;
        }
    }
    for (let k = 0; k < 3; ++k) ring[k] = ringN ? ring[k]/ringN : 0;
    for (const i of region)
    {
        const y = Math.floor(i/W), dw = dOmega(y);
        for (let k = 0; k < 3; ++k) { E[k] += Math.max(data[4*i + k] - ring[k], 0)*dw; data[4*i + k] = ring[k]; }
    }
    const len = Math.hypot(c[0], c[1], c[2]);
    return {
        dir: c.map(v => v/len), irradiance: E,
        angularDiameter: Math.max(2*radius*180/Math.PI, 0.53), share: power/total, pixels: region.length,
    };
}

// Load an environment from a URL or a File. Returns { name, texture, pmremSource, lum: {data, W, H}, sun }
// where lum holds the linear luminance (row 0 at the bottom) for the importance sampling tables, and sun is the light
// extracted from the map (see extractSun; HDR maps only, if extract is set), or null.
export async function loadEnvironment(source, name, { extract = true } = {})
{
    name = name || (typeof source === 'string' ? source.split('/').pop() : source.name);
    if (isFloatFile(name))
    {
        const url = typeof source === 'string' ? source : URL.createObjectURL(source);
        const loader = name.toLowerCase().endsWith('.exr') ? new EXRLoader() : new RGBELoader();
        loader.setDataType(FloatType);
        const tex = await loader.loadAsync(url);
        if (typeof source !== 'string') URL.revokeObjectURL(url);
        let { data, width: w, height: h } = tex.image;
        // normalize to RGBA float, row 0 at the bottom
        const n = w*h;
        const rgba = new Float32Array(n*4);
        const ch = data.length/n;
        for (let y = 0; y < h; ++y)
        {
            const sy = tex.flipY ? h - 1 - y : y;
            for (let x = 0; x < w; ++x)
            {
                const s = (sy*w + x)*ch, d = (y*w + x)*4;
                const r = data[s], g = ch > 1 ? data[s + 1] : r, b = ch > 2 ? data[s + 2] : r;
                rgba[d] = Number.isFinite(r) ? Math.max(r, 0) : 0;
                rgba[d + 1] = Number.isFinite(g) ? Math.max(g, 0) : 0;
                rgba[d + 2] = Number.isFinite(b) ? Math.max(b, 0) : 0;
                rgba[d + 3] = 1;
            }
        }
        tex.dispose();
        const sun = extract ? extractSun(rgba, w, h) : null;
        let W = w, H = h;
        let full = rgba;
        if (w > MAX_ENV_WIDTH) { W = MAX_ENV_WIDTH; H = Math.round(h*W/w); full = resampleFloat(rgba, w, h, W, H); }
        const texture = floatTexture(full, W, H);
        const pw = PMREM_WIDTH, ph = PMREM_WIDTH/2; // (fixed size: the PMREM layout is compiled into the shaders)
        const pmremSource = floatTexture(resampleFloat(full, W, H, pw, ph), pw, ph);
        const small = resampleFloat(full, W, H, CDF_WIDTH, CDF_HEIGHT);
        const lum = new Float32Array(CDF_WIDTH*CDF_HEIGHT);
        for (let i = 0; i < lum.length; ++i)
            lum[i] = 0.2126*small[4*i] + 0.7152*small[4*i + 1] + 0.0722*small[4*i + 2];
        return { name, texture, pmremSource, lum: { data: lum, W: CDF_WIDTH, H: CDF_HEIGHT }, hdr: true, sun };
    }

    // LDR image (sRGB): decode and resize with createImageBitmap, flipped so that row 0 is the bottom
    const blob = typeof source === 'string' ? await (await fetch(source)).blob() : source;
    const probe = await createImageBitmap(blob);
    const w = probe.width, h = probe.height;
    probe.close();
    const W = Math.min(w, MAX_ENV_WIDTH), H = Math.round(h*W/w);
    const opts = (rw, rh) => ({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
                                resizeWidth: rw, resizeHeight: rh, resizeQuality: 'high' });
    const bitmap = await createImageBitmap(blob, opts(W, H));
    const texture = new Texture(bitmap);
    texture.colorSpace = SRGBColorSpace;
    texture.flipY = false;
    texture.mapping = EquirectangularReflectionMapping;
    texture.wrapS = RepeatWrapping; texture.wrapT = ClampToEdgeWrapping;
    texture.minFilter = LinearMipmapLinearFilter; texture.magFilter = LinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;

    const pw = PMREM_WIDTH, ph = PMREM_WIDTH/2; // (fixed size: the PMREM layout is compiled into the shaders)
    const pbitmap = await createImageBitmap(blob, opts(pw, ph));
    const pmremSource = new Texture(pbitmap);
    pmremSource.colorSpace = SRGBColorSpace;
    pmremSource.flipY = false;
    pmremSource.mapping = EquirectangularReflectionMapping;
    pmremSource.generateMipmaps = false;
    pmremSource.minFilter = LinearFilter;
    pmremSource.needsUpdate = true;

    const cbitmap = await createImageBitmap(blob, opts(CDF_WIDTH, CDF_HEIGHT));
    const canvas = new OffscreenCanvas(CDF_WIDTH, CDF_HEIGHT);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(cbitmap, 0, 0);
    cbitmap.close();
    const px = ctx.getImageData(0, 0, CDF_WIDTH, CDF_HEIGHT).data;
    const lum = new Float32Array(CDF_WIDTH*CDF_HEIGHT);
    for (let i = 0; i < lum.length; ++i)
        lum[i] = 0.2126*SRGB_LUT[px[4*i]] + 0.7152*SRGB_LUT[px[4*i + 1]] + 0.0722*SRGB_LUT[px[4*i + 2]];
    return { name, texture, pmremSource, lum: { data: lum, W: CDF_WIDTH, H: CDF_HEIGHT }, hdr: false, sun: null };
}

// Importance sampling tables for sampling directions proportionally to luminance * solid angle:
//   cdf (W x H, RGBA float): r = conditional CDF of u in each row, g = normalized density f(u, v) over [0,1]^2
//   marginal (H x 1):        r = marginal CDF of v
export function buildSamplingTables(lum)
{
    const { data, W, H } = lum;
    const cdf = new Float32Array(W*H*4);
    const marginal = new Float32Array(H*4);
    const rowSum = new Float64Array(H);
    let total = 0;
    for (let y = 0; y < H; ++y)
    {
        const lat = ((y + 0.5)/H - 0.5)*Math.PI;
        const c = Math.cos(lat);
        let s = 0;
        for (let x = 0; x < W; ++x)
        {
            const f = (data[y*W + x] + 1.0e-6) * c; // (small floor so that every direction can be sampled)
            s += f;
            cdf[4*(y*W + x)] = s;
            cdf[4*(y*W + x) + 1] = f;
        }
        for (let x = 0; x < W; ++x) cdf[4*(y*W + x)] /= s;
        rowSum[y] = s;
        total += s;
    }
    const mean = total/(W*H);
    for (let i = 0; i < W*H; ++i) cdf[4*i + 1] /= mean;
    let acc = 0;
    for (let y = 0; y < H; ++y) { acc += rowSum[y]; marginal[4*y] = acc/total; }
    marginal[4*(H - 1)] = 1;

    const tCdf = new DataTexture(cdf, W, H, RGBAFormat, FloatType);
    const tMarg = new DataTexture(marginal, H, 1, RGBAFormat, FloatType);
    for (const t of [tCdf, tMarg])
    {
        t.minFilter = NearestFilter; t.magFilter = NearestFilter;
        t.generateMipmaps = false; t.flipY = false;
        t.colorSpace = LinearSRGBColorSpace;
        t.needsUpdate = true;
    }

    // Average radiance (for choosing the sun/environment light sampling probabilities)
    let sumL = 0, sumW = 0;
    for (let y = 0; y < H; ++y)
    {
        const c = Math.cos(((y + 0.5)/H - 0.5)*Math.PI);
        sumL += rowSum[y]; sumW += W*c;
    }
    return { cdf: tCdf, marginal: tMarg, size: [W, H], meanRadiance: sumL/sumW };
}

export function buildPMREM(renderer, pmremSource)
{
    const gen = new PMREMGenerator(renderer);
    const rt = gen.fromEquirectangular(pmremSource);
    gen.dispose();
    return rt;
}

// A constant environment (e.g. white, for furnace tests)
export function constantEnvironment(rgb, name)
{
    const W = 64, H = 32;
    const data = new Float32Array(W*H*4);
    for (let i = 0; i < W*H; ++i) { data[4*i] = rgb[0]; data[4*i + 1] = rgb[1]; data[4*i + 2] = rgb[2]; data[4*i + 3] = 1; }
    const texture = floatTexture(data, W, H);
    const pmremSource = floatTexture(resampleFloat(data, W, H, PMREM_WIDTH, PMREM_WIDTH/2), PMREM_WIDTH, PMREM_WIDTH/2);
    const lum = new Float32Array(CDF_WIDTH*CDF_HEIGHT).fill(0.2126*rgb[0] + 0.7152*rgb[1] + 0.0722*rgb[2]);
    return { name, texture, pmremSource, lum: { data: lum, W: CDF_WIDTH, H: CDF_HEIGHT }, hdr: true, sun: null };
}
