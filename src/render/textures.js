// Material textures: all images used by the material are packed into the layers of one 2D texture array (resized to
// a common square size), and each textured parameter is described by a "binding" (glsl/openpbr/material.glsl).
// Since the shader loops over the bindings at runtime, adding or removing textures never recompiles a shader.
//
// A binding: { param, texture (an image id), channel, colorspace, invert, cc (color correction), scale (repeats per
// UV unit), offset, rotation (degrees), triplanar, triplanarSharpness, enabled } and, for the normal inputs,
// normalScale, flipY and bump (the image is a height map, used as a bump map: see deriveBumpNormalMap).
// A procedural binding has no texture but a procedural pattern (glsl/openpbr/procedural.glsl): { procedural:
// { pattern, its parameters, color1, color2 }, space ('object': a 3D pattern of the position, or 'uv'), scale (pattern
// cells per UV unit, or per BALL_UV_SPAN in object space, as triplanar textures), offset, rotation (UV space),
// invert, normalScale (a bump's strength), enabled }.

import { DataArrayTexture, RGBAFormat, UnsignedByteType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, NoColorSpace, FloatType } from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { MAX_TEX_BINDINGS, SLOT_INDEX, PARAM_BY_NAME } from '../openpbr/schema.js';
import { PROCEDURAL_DEFAULTS, SEED_STEP, LATTICE_SHIFT } from './procedural.js';

export const TEXFLAG = { SRGB: 1, TRIPLANAR: 2, NORMALMAP: 4, INVERT: 8, FLIPY: 16, CC: 32, PROCEDURAL: 64 };

// The procedural patterns (see glsl/openpbr/procedural.glsl): their ids in the shader, and their default scale
// (scale: the default tiling, cells per 25 cm: on the shader ball, 7.5 cm across, noise blotches of ~2 cm, cells of
// ~1 cm; params: the pattern's own defaults, over PROCEDURAL_DEFAULTS)
export const PATTERNS = {
    noise:   { id: 0, label: 'Noise', scale: 12,
               doc: 'Perlin noise summed over octaves (fBm): clouds, mottling, stains, fine variation of roughness' },
    marble:  { id: 1, label: 'Marble', scale: 8, params: { amplitude: 1.2 }, doc: 'Veins (a sine wave across x, bent by the noise)' },
    cells:   { id: 2, label: 'Cells', scale: 24, doc: 'Worley noise: the distance to the nearest of randomly placed points (rounded cells, dark at their centers): hammered metal, pebbles, skin' },
    tiles:   { id: 3, label: 'Tiles', scale: 16, doc: 'A random value per Voronoi cell: flat plates, scales, flagstones, per-piece color variation' },
    cracks:  { id: 4, label: 'Cracks', scale: 16, doc: 'The borders between Voronoi cells: crackle glaze, dried mud, mortar lines' },
    checker: { id: 5, label: 'Checker', scale: 20, doc: 'Alternating cubes (squares in UV space)' },
};
// (PROCEDURAL_DEFAULTS, SEED_STEP and LATTICE_SHIFT are defined with the patterns' code, in procedural.js, which
// imports nothing, so that the displacement worker can evaluate the patterns)
export { PROCEDURAL_DEFAULTS, SEED_STEP, LATTICE_SHIFT };

// A texture or pattern multiplies its parameter's value. For most parameters, binding one sets the parameter to 1 (or
// white), so the texture gives the value; for these, which have physical units or a meaningful scale, the parameter
// keeps its value and the texture scales it.
export const SCALED_PARAMS = ['specular_ior', 'coat_ior', 'thin_film_ior', 'transmission_dispersion_abbe_number', 'emission_luminance',
                              'thin_film_thickness', 'subsurface_radius', 'transmission_depth'];

// The pattern's parameters q, as openpbr_pattern takes them
function patternParams(pr)
{
    switch (pr.pattern)
    {
        case 'noise': case 'marble': return [Math.max(1, Math.min(8, Math.round(pr.octaves))), pr.lacunarity, pr.diminish, pr.amplitude];
        case 'cells': case 'tiles':  return [pr.jitter, 0, 0, 0];
        case 'cracks':               return [pr.jitter, pr.width, 0, 0];
        default:                     return [0, 0, 0, 0];
    }
}
export const CHANNELS = ['r', 'g', 'b', 'a', 'rgb', 'lum'];

// Color correction of a texture value: the inputs of the MaterialX <colorcorrect> node (hue in turns), applied after
// the channel selection and inversion (see openpbr_colorcorrect in glsl/openpbr/material.glsl).
export const CC_DEFAULTS = { hue: 0, saturation: 1, gamma: 1, lift: 0, gain: 1, contrast: 1, pivot: 0.5, exposure: 0 };
export function ccIsIdentity(cc)
{
    if (!cc) return true;
    for (const k of Object.keys(CC_DEFAULTS))
        if (k !== 'pivot' && (cc[k] ?? CC_DEFAULTS[k]) !== CC_DEFAULTS[k]) return false;
    return true; // (the pivot matters only with a contrast)
}

// Bump mapping from a height map: the image's [0, 1] range is a relief of depth BUMP_DEPTH times the size of one
// repeat of the texture at strength 1 (the convention of MaterialX's <heighttonormal> at scale 1, i.e. 1/16).
// The derived normal map is stored for twice that depth (finer 8-bit steps for gentle slopes), and the strength
// rescales its slopes exactly: normalize(s*n.xy, n.z) is the normal of the height field scaled by s.
export const BUMP_DEPTH = 1/16;
const BUMP_STORED_DEPTH = 2*BUMP_DEPTH;

// The color correction of a constant color [r, g, b] (as openpbr_colorcorrect in glsl/openpbr/material.glsl)
export function colorCorrect(c, cc)
{
    cc = { ...CC_DEFAULTS, ...(cc || {}) };
    let [r, g, b] = c;
    if (cc.hue !== 0)
    {
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
        const s = mx > 0 ? d/mx : 0;
        let hh = 0;
        if (s > 0)
        {
            hh = (r >= mx ? (g - b)/d : g >= mx ? 2 + (b - r)/d : 4 + (r - g)/d)/6;
            if (hh < 0) hh += 1;
        }
        if (s >= 1e-4)
        {
            let x = hh + cc.hue; x = 6*(x - Math.floor(x));
            const i = Math.floor(x), f = x - i, v = mx;
            const p = v*(1 - s), q = v*(1 - s*f), t = v*(1 - s*(1 - f));
            [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][Math.min(i, 5)];
        }
    }
    const lum = 0.2722287*r + 0.6740818*g + 0.0536895*b;
    return [r, g, b].map(x =>
    {
        x = lum + (x - lum)*cc.saturation;
        x = Math.sign(x)*Math.pow(Math.abs(x), 1/Math.max(cc.gamma, 1e-3));
        x = x*(1 - cc.lift) + cc.lift;
        x *= cc.gain;
        x = (x - cc.pivot)*cc.contrast + cc.pivot;
        return x*Math.pow(2, cc.exposure);
    });
}

// Whether two bindings have the same placement (tiling, offset, rotation, projection)
export function samePlacement(a, b)
{
    const eq = (x, y) => Math.abs((x ?? 0) - (y ?? 0)) < 1e-6;
    const sa = a.scale || [1, 1], sb = b.scale || [1, 1], oa = a.offset || [0, 0], ob = b.offset || [0, 0];
    return eq(sa[0], sb[0]) && eq(sa[1], sb[1]) && eq(oa[0], ob[0]) && eq(oa[1], ob[1]) && eq(a.rotation, b.rotation) &&
           !!a.triplanar === !!b.triplanar;
}

export const isBump = b => !!b.bump && PARAM_BY_NAME[b.param] && PARAM_BY_NAME[b.param].type === 'normal';
const layerKey = b => isBump(b) ? `${b.texture}:bump` : `${b.texture}`;

const TEXEL_BUDGET = 2048*2048*6;
const MAX_LAYER_SIZE = 2048;

let nextId = 1;

function isFloatImage(name)
{
    const n = name.toLowerCase();
    return n.endsWith('.exr') || n.endsWith('.hdr');
}

function linearToSrgb8(c)
{
    c = Math.min(Math.max(c, 0), 1);
    c = c <= 0.0031308 ? 12.92*c : 1.055*Math.pow(c, 1/2.4) - 0.055;
    return Math.round(c*255);
}

// Decode a float image into an 8-bit ImageData (sRGB-encoded, row 0 at the top)
async function decodeFloatImage(blob, name)
{
    const url = URL.createObjectURL(blob);
    try
    {
        const loader = name.toLowerCase().endsWith('.exr') ? new EXRLoader() : new RGBELoader();
        loader.setDataType(FloatType);
        const tex = await loader.loadAsync(url);
        const { data, width: w, height: h } = tex.image;
        const ch = data.length/(w*h);
        const out = new ImageData(w, h);
        for (let y = 0; y < h; ++y)
        {
            // (EXRLoader data has row 0 at the bottom, flipY = false; RGBELoader row 0 at the top, flipY = true)
            const sy = tex.flipY ? y : h - 1 - y;
            for (let x = 0; x < w; ++x)
            {
                const s = (sy*w + x)*ch, d = 4*(y*w + x);
                out.data[d]     = linearToSrgb8(data[s]);
                out.data[d + 1] = linearToSrgb8(ch > 1 ? data[s + 1] : data[s]);
                out.data[d + 2] = linearToSrgb8(ch > 2 ? data[s + 2] : data[s]);
                out.data[d + 3] = ch > 3 ? Math.round(Math.min(Math.max(data[s + 3], 0), 1)*255) : 255;
            }
        }
        tex.dispose();
        return out;
    }
    finally { URL.revokeObjectURL(url); }
}

export class TextureLibrary
{
    constructor()
    {
        this.textures = new Map(); // id -> { id, name, blob, width, height, forceSrgb, source (ImageBitmap|ImageData), thumb (dataURL) }
        this.array = null;
        this.layerOf = new Map();
        this.layerSize = 0;
        this.version = 0;
        this.placeholder = new DataArrayTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, 1);
        this.placeholder.needsUpdate = true;
    }

    get texture() { return this.array || this.placeholder; }

    find(name)
    {
        const base = name.split(/[\\/]/).pop().toLowerCase();
        for (const t of this.textures.values())
            if (t.name.toLowerCase() === base) return t;
        return null;
    }

    // Add an image (a Blob, of the given file name); url: where it comes from, if it's one of the viewer's own files
    // (a library texture: a preset's link can then refer to it). Returns its id.
    async add(blob, name, url = null)
    {
        name = name.split(/[\\/]/).pop();
        const existing = this.find(name);
        if (existing && existing.blob.size === blob.size) { existing.url = existing.url || url; return existing.id; }
        let source, forceSrgb = false;
        if (isFloatImage(name)) { source = await decodeFloatImage(blob, name); forceSrgb = true; }
        else source = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        const id = nextId++;
        const thumb = await this.makeThumb(source);
        this.textures.set(id, { id, name, blob, url, width: source.width, height: source.height, forceSrgb, source, thumb });
        return id;
    }

    async makeThumb(source)
    {
        const c = new OffscreenCanvas(48, 48);
        const ctx = c.getContext('2d');
        const bmp = source instanceof ImageData ? await createImageBitmap(source) : source;
        ctx.drawImage(bmp, 0, 0, 48, 48);
        const blob = await c.convertToBlob();
        return URL.createObjectURL(blob);
    }

    remove(id)
    {
        const t = this.textures.get(id);
        if (!t) return;
        if (t.thumb) URL.revokeObjectURL(t.thumb);
        if (t.source && t.source.close) t.source.close();
        this.textures.delete(id);
    }

    // Keep only the textures referenced by the bindings, and (re)build the texture array: one layer per image and
    // interpretation (a height map used for bump mapping is uploaded as the normal map derived from it).
    async rebuild(bindings)
    {
        bindings = bindings.filter(b => this.textures.has(b.texture));
        const usedIds = new Set(bindings.map(b => b.texture));
        for (const id of [...this.textures.keys()]) if (!usedIds.has(id)) this.remove(id);
        const keys = [...new Set(bindings.map(layerKey))];
        this.layerOf.clear();
        if (this.array) { this.array.dispose(); this.array = null; }
        if (keys.length === 0) { this.layerSize = 0; this.version++; return; }

        let maxDim = 1;
        for (const id of usedIds) { const t = this.textures.get(id); maxDim = Math.max(maxDim, t.width, t.height); }
        let S = 1;
        while (S < maxDim && S < MAX_LAYER_SIZE) S *= 2;
        while (S > 256 && S*S*keys.length > TEXEL_BUDGET) S /= 2;

        const data = new Uint8Array(S*S*4*keys.length);
        const canvas = new OffscreenCanvas(S, S);
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        for (let layer = 0; layer < keys.length; ++layer)
        {
            const [idStr, kind] = keys[layer].split(':');
            const t = this.textures.get(+idStr);
            let source = t.source;
            if (kind === 'bump')
            {
                source = await this.bumpNormalMap(t.id);
            }
            // flip vertically, so that v = 0 is the bottom row of the image (MaterialX / OpenGL convention)
            const src = source instanceof ImageData ? await createImageBitmap(source) : source;
            const bmp = await createImageBitmap(src, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
                                                       resizeWidth: S, resizeHeight: S, resizeQuality: 'high' });
            if (src !== source) src.close();
            ctx.clearRect(0, 0, S, S);
            ctx.drawImage(bmp, 0, 0);
            bmp.close();
            data.set(ctx.getImageData(0, 0, S, S).data, layer*S*S*4);
            this.layerOf.set(keys[layer], layer);
        }
        const arr = new DataArrayTexture(data, S, S, keys.length);
        arr.format = RGBAFormat; arr.type = UnsignedByteType;
        arr.colorSpace = NoColorSpace;
        arr.wrapS = arr.wrapT = RepeatWrapping;
        arr.minFilter = LinearMipmapLinearFilter; arr.magFilter = LinearFilter;
        arr.generateMipmaps = true;
        arr.anisotropy = 8;
        arr.flipY = false;
        arr.needsUpdate = true;
        this.array = arr;
        this.layerSize = S;
        this.version++;
    }

    // The derived normal map of a height map (an ImageData), e.g. for export
    async bumpNormalMap(id)
    {
        const t = this.textures.get(id);
        if (!t) return null;
        if (!t.bumpNormal) t.bumpNormal = deriveBumpNormalMap(await imagePixels(t.source, MAX_LAYER_SIZE), BUMP_STORED_DEPTH, t.forceSrgb);
        return t.bumpNormal;
    }

    // Pack the bindings into the uniform arrays. forceTriplanar: the mesh has no UVs. frame: the scale factors of the
    // texture coordinates, { uv, triplanar } (the size of the textures relative to the object, see App.textureFrame)
    // and size (the material's texture size: > 1 makes all its textures larger).
    pack(bindings, forceTriplanar, out, frame = {})
    {
        const { uv: fUV = 1, triplanar: fTri = 1, size = 1 } = frame;
        const bind = out.bind, x1 = out.xform, x2 = out.xform2, c1 = out.cc, c2 = out.cc2;
        bind.fill(0); x1.fill(0); x2.fill(0); c1.fill(0); c2.fill(0);
        let n = 0;
        for (const b of bindings)
        {
            if (n >= MAX_TEX_BINDINGS) break;
            // (the binding whose relief the object is displaced by, frame.displaced = { param, height }, shades in the
            // frame of the undisplaced surface the relief of the displaced one: its slopes times the Height, see
            // displace.js)
            const k = frame.displaced && b.param === frame.displaced.param ? frame.displaced.height : 1;
            if (b.procedural)
            {
                if (!(b.param in SLOT_INDEX) || b.enabled === false || !PATTERNS[b.procedural.pattern]) continue;
                const normal = PARAM_BY_NAME[b.param].type === 'normal';
                const pr = { ...PROCEDURAL_DEFAULTS, ...b.procedural };
                const objectSpace = b.space !== 'uv' || forceTriplanar;
                let flags = TEXFLAG.PROCEDURAL;
                if (objectSpace) flags |= TEXFLAG.TRIPLANAR;
                if (normal) flags |= TEXFLAG.NORMALMAP;
                if (b.invert && !normal) flags |= TEXFLAG.INVERT;
                bind[4*n] = SLOT_INDEX[b.param];
                bind[4*n + 1] = PATTERNS[pr.pattern].id;
                bind[4*n + 2] = flags;
                bind[4*n + 3] = Math.round(pr.seed) || 0;
                const s = b.scale || [1, 1], o = b.offset || [0, 0];
                const f = (objectSpace ? fTri : fUV)/size;
                x1[4*n] = s[0]*f; x1[4*n + 1] = s[1]*f; x1[4*n + 2] = o[0]; x1[4*n + 3] = o[1];
                const q = patternParams(pr);
                const rgb = c => Array.isArray(c) ? [c[0], c[1] ?? c[0], c[2] ?? c[0]] : [c, c, c];
                const c1v = rgb(pr.color1), c2v = rgb(pr.color2);
                x2[4*n] = objectSpace ? 0 : (b.rotation || 0)*Math.PI/180;
                x2[4*n + 1] = k*(b.normalScale ?? 1)*(normal && b.invert ? -1 : 1); // (an inverted bump: dents for bumps)
                x2[4*n + 2] = q[0]; x2[4*n + 3] = q[1];
                c1[4*n] = c1v[0]; c1[4*n + 1] = c1v[1]; c1[4*n + 2] = c1v[2]; c1[4*n + 3] = q[2];
                c2[4*n] = c2v[0]; c2[4*n + 1] = c2v[1]; c2[4*n + 2] = c2v[2]; c2[4*n + 3] = q[3];
                ++n;
                continue;
            }
            const t = this.textures.get(b.texture);
            if (!t || !this.layerOf.has(layerKey(b)) || !(b.param in SLOT_INDEX) || b.enabled === false) continue;
            const p = PARAM_BY_NAME[b.param];
            const normal = p.type === 'normal';
            const triplanar = b.triplanar || forceTriplanar;
            let flags = 0;
            if (t.forceSrgb || (!normal && b.colorspace === 'srgb')) flags |= TEXFLAG.SRGB;
            if (triplanar) flags |= TEXFLAG.TRIPLANAR;
            if (normal) flags |= TEXFLAG.NORMALMAP;
            if (b.invert && !normal) flags |= TEXFLAG.INVERT;
            if (b.flipY && normal && !isBump(b)) flags |= TEXFLAG.FLIPY;
            if (!normal && !ccIsIdentity(b.cc)) flags |= TEXFLAG.CC;
            let ch = CHANNELS.indexOf(b.channel);
            if (ch < 0) ch = (p.type === 'color' || p.type === 'vector') ? 4 : 0;
            bind[4*n] = SLOT_INDEX[b.param];
            bind[4*n + 1] = this.layerOf.get(layerKey(b));
            bind[4*n + 2] = flags;
            bind[4*n + 3] = ch;
            const s = b.scale || [1, 1], o = b.offset || [0, 0];
            const f = (triplanar ? fTri : fUV)/size;
            x1[4*n] = s[0]*f; x1[4*n + 1] = s[1]*f; x1[4*n + 2] = o[0]; x1[4*n + 3] = o[1];
            x2[4*n] = (b.rotation || 0)*Math.PI/180;
            x2[4*n + 1] = k*(b.normalScale ?? 1)*(isBump(b) ? BUMP_DEPTH/BUMP_STORED_DEPTH : 1);
            x2[4*n + 2] = b.triplanarSharpness ?? 4;
            const cc = { ...CC_DEFAULTS, ...(b.cc || {}) };
            c1[4*n] = cc.hue; c1[4*n + 1] = cc.saturation; c1[4*n + 2] = Math.max(cc.gamma, 1e-3); c1[4*n + 3] = cc.lift;
            c2[4*n] = cc.gain; c2[4*n + 1] = cc.contrast; c2[4*n + 2] = cc.pivot; c2[4*n + 3] = Math.pow(2, cc.exposure);
            ++n;
        }
        out.count = n;
        return out;
    }
}

// A procedural binding of the given pattern (see PATTERNS). It mixes between two values: for a color, dark and light
// gray; for a scalar, 0 and 1, or for a SCALED_PARAMS parameter factors around 1 (an IOR from 0.9 to 1.1 times its
// value, a length or luminance from half to all of it).
export function newProceduralBinding(param, pattern = 'noise', opts = {})
{
    const p = PARAM_BY_NAME[param];
    const s = PATTERNS[pattern]?.scale ?? 4;
    const [v1, v2] = p.type === 'color' ? [[0.1, 0.1, 0.1], [0.9, 0.9, 0.9]] : param.endsWith('_ior') ? [0.9, 1.1] :
                     SCALED_PARAMS.includes(param) ? [0.5, 1] : [0, 1];
    return {
        param, texture: null,
        procedural: { ...PROCEDURAL_DEFAULTS, ...PATTERNS[pattern]?.params, pattern, color1: v1, color2: v2 },
        space: 'object',
        scale: [s, s], offset: [0, 0], rotation: 0,
        normalScale: 1, invert: false, enabled: true,
        ...opts,
    };
}

export function newBinding(param, texture, opts = {})
{
    const p = PARAM_BY_NAME[param];
    const color = p.type === 'color';
    return {
        param, texture,
        channel: color ? 'rgb' : 'r',
        colorspace: color ? 'srgb' : 'linear',
        scale: [1, 1], offset: [0, 0], rotation: 0,
        normalScale: 1, flipY: false, bump: false,
        triplanar: false, triplanarSharpness: 4,
        invert: false, cc: { ...CC_DEFAULTS }, enabled: true,
        ...opts,
    };
}

// The pixels of an image (ImageBitmap or ImageData), at most maxSize across (keeping the aspect ratio)
export async function imagePixels(source, maxSize)
{
    const k = Math.min(1, maxSize/Math.max(source.width, source.height));
    const w = Math.max(1, Math.round(source.width*k)), h = Math.max(1, Math.round(source.height*k));
    const c = new OffscreenCanvas(w, h);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const bmp = source instanceof ImageData ? await createImageBitmap(source) : source;
    ctx.drawImage(bmp, 0, 0, w, h);
    if (bmp !== source) bmp.close();
    return ctx.getImageData(0, 0, w, h);
}

// Bump mapping: the tangent-space normal map of a height map (an ImageData, row 0 at the top; the height is the mean
// of R, G and B in [0, 1], sRGB-decoded if srgb, as for the float images stored sRGB-encoded) for a relief of the
// given depth, in units of the image's size. The height is smoothed a
// little (a [1 4 6 4 1]/16 binomial filter, sigma = 1 texel) since 8-bit heights are steps: differentiated directly,
// a gentle slope would show as terraces. The gradient is the Sobel filter's (the image tiles, so the filters wrap
// around). The normal of the height field z = depth*h(u, v) is normalize(-depth*dh/du, -depth*dh/dv, 1), with v up
// (the image's rows run down), encoded as an OpenGL-convention normal map.
export function deriveBumpNormalMap(img, depth, srgb = false)
{
    const { width: W, height: H, data } = img;
    const a = new Float32Array(W*H), b = new Float32Array(W*H);
    const lut = new Float32Array(256);
    for (let i = 0; i < 256; ++i)
    {
        const c = i/255;
        lut[i] = srgb ? (c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4)) : c;
    }
    for (let i = 0; i < W*H; ++i) a[i] = (lut[data[4*i]] + lut[data[4*i + 1]] + lut[data[4*i + 2]])/3;
    const k = [1/16, 4/16, 6/16, 4/16, 1/16];
    for (let y = 0; y < H; ++y)              // horizontal pass: a -> b
        for (let x = 0; x < W; ++x)
        {
            let acc = 0;
            for (let j = -2; j <= 2; ++j) acc += k[j + 2]*a[y*W + (x + j + W) % W];
            b[y*W + x] = acc;
        }
    for (let y = 0; y < H; ++y)              // vertical pass: b -> a
        for (let x = 0; x < W; ++x)
        {
            let acc = 0;
            for (let j = -2; j <= 2; ++j) acc += k[j + 2]*b[((y + j + H) % H)*W + x];
            a[y*W + x] = acc;
        }
    const out = new ImageData(W, H);
    const o = out.data;
    for (let y = 0; y < H; ++y)
    {
        const ym = ((y - 1 + H) % H)*W, y0 = y*W, yp = ((y + 1) % H)*W;
        for (let x = 0; x < W; ++x)
        {
            const xm = (x - 1 + W) % W, xp = (x + 1) % W;
            // Sobel: 8 times the derivative per texel; times the size for the derivative per image size
            const gx = (a[ym + xp] + 2*a[y0 + xp] + a[yp + xp]) - (a[ym + xm] + 2*a[y0 + xm] + a[yp + xm]);
            const gy = (a[yp + xm] + 2*a[yp + x] + a[yp + xp]) - (a[ym + xm] + 2*a[ym + x] + a[ym + xp]);
            const dhdu = gx*W/8, dhdv = -gy*H/8;  // (v runs up the image)
            let nx = -depth*dhdu, ny = -depth*dhdv, nz = 1;
            const inv = 1/Math.sqrt(nx*nx + ny*ny + nz*nz);
            const i = 4*(y0 + x);
            o[i]     = Math.round((nx*inv*0.5 + 0.5)*255);
            o[i + 1] = Math.round((ny*inv*0.5 + 0.5)*255);
            o[i + 2] = Math.round((nz*inv*0.5 + 0.5)*255);
            o[i + 3] = 255;
        }
    }
    return out;
}
