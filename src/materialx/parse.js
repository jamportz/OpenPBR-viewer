// MaterialX import: open_pbr_surface materials (and, mapped to OpenPBR, standard_surface materials), with constant
// inputs (converted to lin_rec709) and texture node graphs. The supported texture graphs are those expressible as the
// viewer's texture bindings: an image (image, tiledimage, gltf_image, triplanarprojection) with an optional uv
// transform (place2d, texcoord), channel selection (extract, swizzle, separate, convert, luminance), inversion, a
// color correction (colorcorrect), a constant multiplier, and normal mapping (normalmap, and heighttonormal or bump
// for a height map); and the viewer's procedural patterns, as its export writes them (see patternNodes in
// export.js): the nodes that compute a pattern from a position (fractal3d, worleynoise3d and arithmetic) are followed
// through the stages of each pattern ({ pat: { stage } } below), then a mix of two constants (or heighttonormal) makes
// a procedural binding. Anything else falls back to the input's default, with a warning.

import { PARAM_BY_NAME, defaultParams } from '../openpbr/schema.js';
import { toLinRec709, textureEncoding, isKnownColorSpace } from './colorspace.js';
import { CC_DEFAULTS, ccIsIdentity, colorCorrect, SEED_STEP, LATTICE_SHIFT } from '../render/textures.js';

const SHADER_NODES = ['open_pbr_surface', 'standard_surface'];

// standard_surface -> open_pbr_surface direct input mapping
const SS_MAP = {
    base: 'base_weight', base_color: 'base_color', diffuse_roughness: 'base_diffuse_roughness', metalness: 'base_metalness',
    specular: 'specular_weight', specular_color: 'specular_color', specular_roughness: 'specular_roughness',
    specular_IOR: 'specular_ior', specular_anisotropy: 'specular_roughness_anisotropy',
    transmission: 'transmission_weight', transmission_color: 'transmission_color', transmission_depth: 'transmission_depth',
    transmission_scatter: 'transmission_scatter', transmission_scatter_anisotropy: 'transmission_scatter_anisotropy',
    subsurface: 'subsurface_weight', subsurface_color: 'subsurface_color', subsurface_anisotropy: 'subsurface_scatter_anisotropy',
    sheen: 'fuzz_weight', sheen_color: 'fuzz_color', sheen_roughness: 'fuzz_roughness',
    coat: 'coat_weight', coat_color: 'coat_color', coat_roughness: 'coat_roughness', coat_anisotropy: 'coat_roughness_anisotropy',
    coat_IOR: 'coat_ior', thin_film_IOR: 'thin_film_ior', emission_color: 'emission_color',
    normal: 'geometry_normal', coat_normal: 'geometry_coat_normal', thin_walled: 'geometry_thin_walled',
};
const SS_DEFAULTS = {
    base_weight: 0.8, base_color: [1, 1, 1], specular_roughness: 0.2, subsurface_color: [1, 1, 1],
    fuzz_roughness: 0.3, coat_roughness: 0.1, coat_ior: 1.5, thin_film_ior: 1.5, thin_film_thickness: 0,
    emission_luminance: 1000,
};

function parseValue(str, type)
{
    if (str == null) return null;
    switch (type)
    {
        case 'float': return parseFloat(str);
        case 'integer': return parseInt(str);
        case 'boolean': return str.trim().toLowerCase() === 'true';
        case 'color3': case 'vector3': case 'color4': case 'vector4': case 'vector2':
            return str.split(',').map(s => parseFloat(s));
        default: return str;
    }
}

function childByName(parent, name)
{
    for (const c of parent.children) if (c.getAttribute('name') === name) return c;
    return null;
}

function inputs(el)
{
    const out = {};
    for (const c of el.children) if (c.tagName === 'input') out[c.getAttribute('name')] = c;
    return out;
}

function inherited(el, attr)
{
    for (let e = el; e && e.getAttribute; e = e.parentNode)
        if (e.hasAttribute(attr)) return e.getAttribute(attr);
    return '';
}

const IDENTITY_UV = () => ({ scale: [1, 1], offset: [0, 0], rotation: 0 });
const geomMean = s => Math.sqrt(Math.abs(s[0]*s[1])) || 1;
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-5;
const vec3 = c => Array.isArray(c) ? [c[0] ?? 0, c[1] ?? 0, c[2] ?? 0] : [c, c, c];

// The position of a pattern, from a resolved position value: { space: 'object', k (cells per object unit), offset:
// [x, y, z] } for an object-space position (scaled, then offset), or { space: 'uv', uv (placement), z } for texture
// coordinates made 3D (convert, then add)
function patPosition(r)
{
    if (r && r.pos) return { space: 'object', k: r.pos, offset: r.posOffset || [0, 0, 0] };
    if (r && r.uv3) return { space: 'uv', uv: r.uv3, z: r.z || 0 };
    return null;
}

// The texture of a recognized pattern (stage 'final'), mixing from c1 (where it's 0) to c2: as a binding's fields
function patternTex(pat, c1, c2)
{
    const P = pat.P, pr = { pattern: pat.pattern, ...pat.params, color1: c1, color2: c2 };
    if (pr.octaves != null) pr.octaves = Math.max(1, Math.min(8, Math.round(pr.octaves)));
    const uv = P.space === 'uv';
    // (the lattice's shift, see LATTICE_SHIFT: along z in UV space, along each axis in object space)
    pr.seed = Math.max(0, Math.round(((uv ? P.z : P.offset[2]) - LATTICE_SHIFT)/SEED_STEP));
    return { procedural: pr, space: uv ? 'uv' : 'object', scale: uv ? P.uv.scale.slice() : [P.k, P.k],
             offset: uv ? P.uv.offset.slice() : [P.offset[0] - LATTICE_SHIFT, P.offset[1] - LATTICE_SHIFT], rotation: uv ? P.uv.rotation : 0,
             factor: null, normal: false, normalScale: 1, invert: !!pat.invert, scalar: false };
}

class Resolver
{
    constructor(root, warnings)
    {
        this.root = root;
        this.warnings = warnings;
        this.depth = 0;
    }

    warn(msg) { if (!this.warnings.includes(msg)) this.warnings.push(msg); }

    // Resolve an <input> (or <output>) element, within a scope (the document root or a nodegraph).
    // Returns { const } | { tex } | { uv } | null.
    input(el, scope)
    {
        if (!el) return null;
        if (++this.depth > 64) { this.depth--; this.warn('node graph too deep'); return null; }
        try
        {
            const type = el.getAttribute('type');
            if (el.hasAttribute('value'))
            {
                let v = parseValue(el.getAttribute('value'), type);
                if (type === 'color3' || type === 'color4')
                {
                    const cs = inherited(el, 'colorspace');
                    if (cs && !isKnownColorSpace(cs)) this.warn(`unknown color space "${cs}" (treated as lin_rec709)`);
                    v = toLinRec709(v.slice(0, 3), cs);
                }
                if (type === 'filename')
                {
                    return { const: inherited(el, 'fileprefix') + v, colorspace: inherited(el, 'colorspace') };
                }
                return { const: v };
            }
            if (el.hasAttribute('interfacename') && scope && scope !== this.root)
                return this.input(childByName(scope, el.getAttribute('interfacename')), scope.parentNode);
            if (el.hasAttribute('nodegraph'))
            {
                const ng = childByName(this.root, el.getAttribute('nodegraph'));
                if (!ng) { this.warn(`missing nodegraph "${el.getAttribute('nodegraph')}"`); return null; }
                let out = el.hasAttribute('output') ? childByName(ng, el.getAttribute('output')) : null;
                if (!out) out = [...ng.children].find(c => c.tagName === 'output');
                return this.input(out, ng);
            }
            if (el.hasAttribute('nodename'))
            {
                const name = el.getAttribute('nodename');
                const node = (scope && childByName(scope, name)) || childByName(this.root, name);
                if (!node) { this.warn(`missing node "${name}"`); return null; }
                return this.node(node, el.getAttribute('output') || '', node.parentNode);
            }
            return null;
        }
        finally { this.depth--; }
    }

    node(node, output, scope)
    {
        const cat = node.tagName;
        const type = node.getAttribute('type');
        const I = inputs(node);
        const val = (name, def) => { const r = this.input(I[name], scope); return r && 'const' in r ? r.const : def; };

        switch (cat)
        {
            case 'constant': return this.input(I.value, scope);
            case 'texcoord': return { uv: IDENTITY_UV() };
            case 'place2d':
            {
                // MaterialX (SRT order, pivot 0): uv' = rotate(uv / scale, -rotate) - offset
                const s = val('scale', [1, 1]), o = val('offset', [0, 0]), r = val('rotate', 0);
                const piv = val('pivot', [0, 0]);
                if (piv[0] !== 0 || piv[1] !== 0) this.warn('place2d pivot is not supported');
                return { uv: { scale: [1/(s[0] || 1), 1/(s[1] || 1)], offset: [0 - o[0], 0 - o[1]], rotation: 0 - r } }; // (0 - x: no -0)
            }
            case 'image': case 'tiledimage': case 'gltf_image': case 'gltf_colorimage':
            {
                const f = this.input(I.file, scope);
                if (!f || typeof f.const !== 'string' || !f.const) { this.warn(`${cat} "${node.getAttribute('name')}" has no file`); return null; }
                let uv = IDENTITY_UV();
                const tc = this.input(I.texcoord, scope);
                if (tc && tc.uv) uv = tc.uv;
                if (cat === 'tiledimage')
                {
                    const t = val('uvtiling', [1, 1]), o = val('uvoffset', [0, 0]);
                    if (uv.rotation !== 0 && t[0] !== t[1]) this.warn(`${cat} "${node.getAttribute('name')}": non-uniform tiling of rotated coordinates is approximated`);
                    uv = { scale: [uv.scale[0]*t[0], uv.scale[1]*t[1]], offset: [uv.offset[0]*t[0] - o[0], uv.offset[1]*t[1] - o[1]], rotation: uv.rotation };
                }
                if (cat === 'gltf_image' || cat === 'gltf_colorimage')
                {
                    const s = val('scale', [1, 1]), o = val('offset', [0, 0]), r = val('rotate', 0);
                    uv = { scale: s, offset: o, rotation: 0 - r };
                }
                const channel = (type === 'float') ? 'r' : 'rgb';
                // (scalar: the value is one channel, broadcast to all three: a later channel selection keeps it)
                return { tex: { file: f.const, colorspace: f.colorspace || '', imageType: type, channel, ...uv, factor: null,
                                normal: false, normalScale: 1, triplanar: false, invert: false, scalar: type === 'float' } };
            }
            case 'triplanarprojection':
            {
                const f = this.input(I.filex, scope);
                if (!f || typeof f.const !== 'string') return null;
                const blend = val('blend', 0.5);
                // the projection's position: the object-space position, possibly scaled (the tiling, in object units)
                const pos = I.position ? this.input(I.position, scope) : { pos: 1 };
                if (!pos || !pos.pos) this.warn('triplanarprojection: only a scaled object-space position is supported');
                const k = pos && pos.pos ? pos.pos : 1;
                return { tex: { file: f.const, colorspace: f.colorspace || '', imageType: type, channel: type === 'float' ? 'r' : 'rgb',
                                scale: [k, k], offset: [0, 0], rotation: 0, factor: null, normal: false, normalScale: 1, triplanar: true,
                                triplanarSharpness: Math.max(1, 1 + 8*(1 - blend)), invert: false, scalar: type === 'float' } };
            }
            case 'position':
            {
                // (an object-space position: { pos: its scale, posOffset }; see patPosition)
                const space = node.hasAttribute('space') ? node.getAttribute('space') : (val('space', 'object'));
                if (space !== 'object') this.warn(`position in ${space} space is treated as object space`);
                return { pos: 1 };
            }
            case 'normalmap': case 'gltf_normalmap':
            {
                const r = this.input(I.in || I.file, scope);
                if (!r || !r.tex) return r;
                r.tex.normal = true;
                const sc = val('scale', 1);
                // (after heighttonormal, the scale multiplies the slopes of the relief)
                r.tex.normalScale = (r.tex.normalScale ?? 1)*(Array.isArray(sc) ? sc[0] : sc);
                return r;
            }
            case 'heighttonormal':
            {
                // a height map for bump mapping: the relief is scale/16 deep per unit of the given texture coordinates
                // (by default the UVs), i.e. scale/16 * (image's tiling / those coordinates' tiling) per repeat
                let r = this.input(I.in, scope);
                const sc = val('scale', 1);
                const tc = I.texcoord ? this.input(I.texcoord, scope) : { uv: IDENTITY_UV() };
                if (r && r.pat && r.pat.stage === 'final')
                {
                    // a pattern as a bump: the viewer's relief is strength/16 cells high. In UV space, the scale is per unit
                    // of the given coordinates, as for images; in object space (relative to the UVs, MaterialX having no
                    // 3D bump), the importer converts it with the model's span of a UV unit (bumpUV)
                    const t = patternTex(r.pat, 0, 1);
                    t.bump = true;
                    if (t.space === 'uv') t.normalScale = sc*geomMean(t.scale)/(tc && tc.uv ? geomMean(tc.uv.scale) : 1);
                    else { t.normalScale = sc; t.bumpUV = true; }
                    return { tex: t };
                }
                if (r && r.pat) { this.warn('unrecognized procedural graph (heighttonormal)'); return null; }
                if (!r || !r.tex) return r;
                const k = r.tex.triplanar ? 1 : geomMean(r.tex.scale)/(tc && tc.uv ? geomMean(tc.uv.scale) : 1);
                r.tex.bump = true;
                r.tex.normalScale = sc*k;
                r.tex.imageType = 'vector3';
                return r;
            }
            case 'bump':
            {
                // bump = normalmap(heighttonormal(height), scale), with the heighttonormal on the UVs
                const r = this.input(I.height, scope);
                if (!r || !r.tex) return null;
                const sc = val('scale', 1);
                if (I.normal) this.warn('bump: the normal input is not supported (ignored)');
                r.tex.bump = true;
                r.tex.normal = true;
                r.tex.normalScale = sc*(r.tex.triplanar ? 1 : geomMean(r.tex.scale));
                r.tex.imageType = 'vector3';
                return r;
            }
            case 'colorcorrect':
            {
                const r = this.input(I.in, scope);
                const cc = { hue: val('hue', 0), saturation: val('saturation', 1), gamma: val('gamma', 1), lift: val('lift', 0),
                             gain: val('gain', 1), contrast: val('contrast', 1), pivot: val('contrastpivot', 0.5), exposure: val('exposure', 0) };
                if (r && r.tex)
                {
                    if (r.tex.cc) this.warn('several color corrections in a row are not supported (using the last)');
                    if (r.tex.factor != null) this.warn('a multiplier before a color correction is applied after it (approximate)');
                    r.tex.cc = ccIsIdentity(cc) ? null : cc;
                    return r;
                }
                if (r && 'const' in r)
                {
                    const c = Array.isArray(r.const) ? r.const : [r.const, r.const, r.const];
                    const out = colorCorrect(c, cc);
                    return { const: Array.isArray(r.const) ? out : out[0] };
                }
                return r;
            }
            case 'multiply':
            {
                const a = this.input(I.in1, scope), b = this.input(I.in2, scope);
                if (a && b && 'const' in a && 'const' in b) return { const: mul(a.const, b.const) };
                if ((a && a.pos) || (b && b.pos))
                {
                    // a scaled position (for triplanarprojection, and patterns)
                    const p = a && a.pos ? a : b, c = p === a ? b : a;
                    const k = c && 'const' in c ? (Array.isArray(c.const) ? geomMean([c.const[0], c.const[1]]) : c.const) : 1;
                    return { pos: p.pos*k, posOffset: p.posOffset ? p.posOffset.map(x => x*k) : undefined };
                }
                {
                    // the stages of the marble pattern: (P.x + fractal) * 2 pi, then sin(...) * 0.5
                    const t = [a, b].find(r => r && r.pat), c = t === a ? b : a;
                    const k = c && 'const' in c && !Array.isArray(c.const) ? c.const : null;
                    if (t && t.pat.stage === 'bent' && near(k, 2*Math.PI)) return { pat: { ...t.pat, stage: 'phase' } };
                    if (t && t.pat.stage === 'wave' && near(k, 0.5)) return { pat: { ...t.pat, stage: 'halfwave' } };
                    if (t) { this.warn('unrecognized procedural graph (a multiply)'); return null; }
                }
                const t = (a && a.tex) ? a : (b && b.tex) ? b : null;
                const c = (t === a) ? b : a;
                if (!t) return a || b;
                if (c && 'const' in c) t.tex.factor = t.tex.factor == null ? c.const : mul(t.tex.factor, c.const);
                else if (c && c.tex) this.warn('a product of two textures is not supported (using the first)');
                return t;
            }
            case 'extract':
            {
                const r = this.input(I.in, scope);
                const idx = val('index', 0);
                // (the x of a pattern's position: for the marble; F1 or F2 of a vector2 worleynoise3d: for the cracks)
                if (r && (r.pos || r.uv3) && idx === 0) return { pat: { stage: 'px', P: patPosition(r), params: {} } };
                if (r && r.pat && r.pat.stage === 'F12') return { pat: { ...r.pat, stage: idx === 0 ? 'F1' : 'F2' } };
                // (a channel of a scalar value broadcast to three channels, e.g. a luminance, is that value)
                if (r && r.tex) { if (!(r.tex.scalar && idx < 3)) r.tex.channel = 'rgba'[idx] || 'r'; r.tex.scalar = true; }
                else if (r && Array.isArray(r.const)) return { const: r.const[idx] };
                return r;
            }
            case 'separate3': case 'separate4': case 'separate2':
            {
                const r = this.input(I.in, scope);
                const ch = { outr: 'r', outg: 'g', outb: 'b', outa: 'a', outx: 'r', outy: 'g', outz: 'b', outw: 'a' }[output] || 'r';
                if (r && r.tex) { if (!(r.tex.scalar && ch !== 'a')) r.tex.channel = ch; r.tex.scalar = true; }
                else if (r && Array.isArray(r.const)) return { const: r.const['rgba'.indexOf(ch)] };
                return r;
            }
            case 'swizzle':
            {
                const r = this.input(I.in, scope);
                const chs = val('channels', 'r');
                if (r && r.tex && typeof chs === 'string' && !r.tex.scalar)
                {
                    r.tex.channel = chs.length === 1 ? chs[0] : 'rgb';
                    r.tex.scalar = chs.length === 1;
                }
                return r;
            }
            case 'convert':
            {
                const r = this.input(I.in, scope);
                if (r && r.uv && type === 'vector3') return { uv3: { ...r.uv }, z: 0 }; // (texture coordinates as a pattern's position)
                if (r && r.tex && type === 'float' && r.tex.channel === 'rgb') { r.tex.channel = 'r'; r.tex.scalar = true; }
                if (r && 'const' in r && type === 'float' && Array.isArray(r.const)) return { const: r.const[0] };
                if (r && 'const' in r && (type === 'color3' || type === 'vector3') && !Array.isArray(r.const)) return { const: [r.const, r.const, r.const] };
                return r;
            }
            case 'dot': return this.input(I.in, scope);
            case 'luminance':
            {
                const r = this.input(I.in, scope);
                if (r && r.tex) { if (!r.tex.scalar) r.tex.channel = 'lum'; r.tex.scalar = true; }
                else if (r && Array.isArray(r.const))
                {
                    const k = val('lumacoeffs', [0.2126, 0.7152, 0.0722]);
                    const y = r.const[0]*k[0] + r.const[1]*k[1] + r.const[2]*k[2];
                    return { const: [y, y, y] };
                }
                return r;
            }
            case 'invert':
            {
                const r = this.input(I.in, scope);
                const amt = val('amount', 1);
                if (r && r.pat && amt === 1)
                {
                    if (r.pat.stage === 'edge') return { pat: { ...r.pat, stage: 'final', pattern: 'cracks' } };
                    if (r.pat.stage === 'final') return { pat: { ...r.pat, invert: !r.pat.invert } };
                }
                if (r && r.tex && r.tex.cc) this.warn('an inversion after a color correction is applied before it (approximate)');
                if (r && r.tex && (amt === 1 || (Array.isArray(amt) && amt.every(x => x === 1)))) { r.tex.invert = !r.tex.invert; return r; }
                if (r && 'const' in r) return { const: Array.isArray(r.const) ? r.const.map(x => 1 - x) : 1 - r.const };
                this.warn('invert with amount != 1 is not supported');
                return r;
            }
            // ---- the viewer's procedural patterns (see patternNodes in export.js)
            case 'fractal3d':
            {
                const P = patPosition(I.position ? this.input(I.position, scope) : { pos: 1 });
                if (!P) { this.warn('fractal3d: unsupported position (input left at its default)'); return null; }
                return { pat: { stage: 'fractal', P, params: { amplitude: val('amplitude', 1), octaves: val('octaves', 3),
                                                              lacunarity: val('lacunarity', 2), diminish: val('diminish', 0.5) } } };
            }
            case 'worleynoise3d':
            {
                const P = patPosition(I.position ? this.input(I.position, scope) : { pos: 1 });
                const params = { jitter: val('jitter', 1) }, style = val('style', 0);
                if (!P) { this.warn('worleynoise3d: unsupported position (input left at its default)'); return null; }
                if (type === 'float') return { pat: style === 1 ? { stage: 'final', pattern: 'tiles', P, params } : { stage: 'F1', P, params } };
                if (type === 'vector2' && style === 0) return { pat: { stage: 'F12', P, params } };
                this.warn(`worleynoise3d of type ${type} is not supported (input left at its default)`);
                return null;
            }
            case 'add': case 'subtract':
            {
                const a = this.input(I.in1, scope), b = this.input(I.in2, scope);
                const ca = a && 'const' in a ? a.const : null, cb = b && 'const' in b ? b.const : null;
                if (ca != null && cb != null)
                {
                    const f = cat === 'add' ? (x, y) => x + y : (x, y) => x - y;
                    return { const: Array.isArray(ca) || Array.isArray(cb) ? vec3(ca).map((x, i) => f(x, vec3(cb)[i])) : f(ca, cb) };
                }
                if (cat === 'add')
                {
                    const [x, c] = ca != null ? [b, ca] : [a, cb];
                    if (c != null && x)
                    {
                        // an offset position (of a pattern), or the last steps of the noise (+ 0.5) and marble patterns
                        if (x.pos) return { pos: x.pos, posOffset: vec3(c).map((v, i) => v + (x.posOffset ? x.posOffset[i] : 0)) };
                        if (x.uv3) { const v = vec3(c); return { uv3: { ...x.uv3, offset: [x.uv3.offset[0] + v[0], x.uv3.offset[1] + v[1]] }, z: (x.z || 0) + v[2] }; }
                        if (x.pat && x.pat.stage === 'fractal' && near(c, 0.5)) return { pat: { ...x.pat, stage: 'noise' } };
                        if (x.pat && x.pat.stage === 'halfwave' && near(c, 0.5)) return { pat: { ...x.pat, stage: 'final', pattern: 'marble' } };
                    }
                    // the marble's P.x + fractal
                    const px = [a, b].find(r => r && r.pat && r.pat.stage === 'px'), fr = [a, b].find(r => r && r.pat && r.pat.stage === 'fractal');
                    if (px && fr) return { pat: { ...fr.pat, stage: 'bent' } };
                }
                else if (a && a.pat && a.pat.stage === 'F2' && b && b.pat && b.pat.stage === 'F1') return { pat: { ...a.pat, stage: 'gap' } };
                // (a texture or a pattern less a constant: a displacement's height, whose mean the viewer subtracts anyway;
                // elsewhere the offset is dropped with a warning, see applyInput)
                else if (cb != null && !Array.isArray(cb) && a && (a.tex || (a.pat && a.pat.stage === 'final'))) return { ...a, offset: cb };
                this.warn(`unsupported <${cat}> (input left at its default)`);
                return null;
            }
            case 'clamp':
            {
                const r = this.input(I.in, scope), lo = val('low', 0), hi = val('high', 1);
                if (r && 'const' in r && !Array.isArray(r.const)) return { const: Math.min(Math.max(r.const, lo), hi) };
                if (r && r.pat && lo === 0 && hi === 1)
                {
                    if (r.pat.stage === 'noise') return { pat: { ...r.pat, stage: 'final', pattern: 'noise' } };
                    if (r.pat.stage === 'F1') return { pat: { ...r.pat, stage: 'final', pattern: 'cells' } };
                    if (r.pat.stage === 'final') return r;
                }
                this.warn('unsupported <clamp> (input left at its default)');
                return null;
            }
            case 'sin':
            {
                const r = this.input(I.in, scope);
                if (r && 'const' in r && !Array.isArray(r.const)) return { const: Math.sin(r.const) };
                if (r && r.pat && r.pat.stage === 'phase') return { pat: { ...r.pat, stage: 'wave' } };
                this.warn('unsupported <sin> (input left at its default)');
                return null;
            }
            case 'floor':
            {
                const r = this.input(I.in, scope);
                if (r && (r.pos || r.uv3)) return { pat: { stage: 'floor', P: patPosition(r), params: {} } };
                if (r && 'const' in r) return { const: Array.isArray(r.const) ? r.const.map(Math.floor) : Math.floor(r.const) };
                this.warn('unsupported <floor> (input left at its default)');
                return null;
            }
            case 'dotproduct':
            {
                const a = this.input(I.in1, scope), b = this.input(I.in2, scope);
                if (a && a.pat && a.pat.stage === 'floor' && b && 'const' in b && vec3(b.const).every(x => x === 1)) return { pat: { ...a.pat, stage: 'sum' } };
                this.warn('unsupported <dotproduct> (input left at its default)');
                return null;
            }
            case 'modulo':
            {
                const a = this.input(I.in1, scope), m = val('in2', 1);
                if (a && a.pat && a.pat.stage === 'sum' && m === 2) return { pat: { ...a.pat, stage: 'final', pattern: 'checker' } };
                this.warn('unsupported <modulo> (input left at its default)');
                return null;
            }
            case 'smoothstep':
            {
                const r = this.input(I.in, scope), lo = val('low', 0), hi = val('high', 1);
                if (r && r.pat && r.pat.stage === 'gap' && lo === 0) return { pat: { ...r.pat, stage: 'edge', params: { ...r.pat.params, width: hi } } };
                this.warn('unsupported <smoothstep> (input left at its default)');
                return null;
            }
            case 'mix':
            {
                // a pattern mixing two constant values; or a mix of constants
                const fg = this.input(I.fg, scope), bg = this.input(I.bg, scope), m = this.input(I.mix, scope);
                const cf = fg && 'const' in fg ? fg.const : null, cb = bg && 'const' in bg ? bg.const : null;
                if (m && m.pat && m.pat.stage === 'final' && cf != null && cb != null) return { tex: patternTex(m.pat, cb, cf) };
                if (m && 'const' in m && cf != null && cb != null)
                {
                    const t = Array.isArray(m.const) ? m.const[0] : m.const;
                    return { const: Array.isArray(cf) || Array.isArray(cb) ? vec3(cb).map((x, i) => x + (vec3(cf)[i] - x)*t) : cb + (cf - cb)*t };
                }
                this.warn(m && m.pat ? 'unrecognized procedural graph (a mix)' : 'unsupported <mix> (only a pattern or a constant mixing two constants; input left at its default)');
                return null;
            }
            default:
                this.warn(`unsupported node <${cat}> (input left at its default)`);
                return null;
        }
    }
}

function mul(a, b)
{
    if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => x*(b[i] ?? 1));
    if (Array.isArray(a)) return a.map(x => x*b);
    if (Array.isArray(b)) return b.map(x => x*a);
    return a*b;
}

function applyInput(name, r, params, bindings, warnings)
{
    const p = PARAM_BY_NAME[name];
    if (!p || !r) return;
    if ('const' in r)
    {
        let v = r.const;
        if (p.type === 'normal') return;
        if (p.type === 'bool') { params[name] = !!v; return; }
        if (p.type === 'color' || p.type === 'vector')
            params[name] = Array.isArray(v) ? v.slice(0, 3) : [v, v, v];
        else
            params[name] = Array.isArray(v) ? v[0] : v;
        return;
    }
    if (r.offset != null) warnings.push(`${name}: a texture less a constant is not supported (the offset is ignored)`);
    // (a pattern used directly, without a mix: from 0 to 1)
    if (r.pat && r.pat.stage === 'final') r = { tex: patternTex(r.pat, p.type === 'color' || p.type === 'vector' ? [0, 0, 0] : 0, p.type === 'color' || p.type === 'vector' ? [1, 1, 1] : 1) };
    else if (r.pat) { warnings.push(`${name}: unrecognized procedural graph (input left at its default)`); return; }
    if (r.tex)
    {
        if (p.type === 'bool') { warnings.push(`${name}: textures are not supported for a boolean`); return; }
        const t = r.tex;
        if (t.procedural)
        {
            // a procedural pattern (its values: for a scalar input, scalars)
            const f = t.factor;
            if (p.type !== 'normal')
                params[name] = p.type === 'color' || p.type === 'vector' ? (f == null ? [1, 1, 1] : vec3(f)) : (f == null ? 1 : (Array.isArray(f) ? f[0] : f));
            const pr = { ...t.procedural };
            if (p.type === 'float') for (const k of ['color1', 'color2']) if (Array.isArray(pr[k])) pr[k] = pr[k][0];
            if (p.type === 'color' || p.type === 'vector') for (const k of ['color1', 'color2']) pr[k] = vec3(pr[k]);
            bindings.push({ param: name, texture: null, procedural: pr, space: t.space, scale: t.scale, offset: t.offset, rotation: t.rotation,
                            normalScale: t.normalScale ?? 1, bumpUV: !!t.bumpUV, invert: !!t.invert, enabled: true });
            return;
        }
        // (MaterialX color management applies to color images only)
        const colorImage = t.imageType === 'color3' || t.imageType === 'color4';
        const [encoding, exact] = colorImage ? textureEncoding(t.colorspace || '') : ['linear', true];
        if (!exact) warnings.push(`${name}: texture color space "${t.colorspace}" approximated as ${encoding}`);
        if (p.type !== 'normal')
        {
            const f = t.factor;
            if (p.type === 'color' || p.type === 'vector')
                params[name] = f == null ? [1, 1, 1] : (Array.isArray(f) ? f.slice(0, 3) : [f, f, f]);
            else
                params[name] = f == null ? 1 : (Array.isArray(f) ? f[0] : f);
        }
        let channel = t.channel;
        if (p.type === 'float' && channel === 'rgb') channel = 'r';
        if (p.type === 'normal') channel = 'rgb';
        if (p.type === 'normal' && !t.normal) warnings.push(`${name}: an image without normalmap (read as a normal map)`);
        bindings.push({
            param: name, file: t.file, channel,
            colorspace: p.type === 'normal' ? 'linear' : encoding,
            scale: t.scale, offset: t.offset, rotation: t.rotation,
            normalScale: t.normalScale ?? 1, flipY: false, bump: p.type === 'normal' && !!t.bump,
            // (triplanar: the scale is the tiling per object-space unit, which the importer relates to the object's size)
            triplanar: !!t.triplanar, triplanarSharpness: t.triplanarSharpness ?? 4,
            invert: !!t.invert, cc: p.type !== 'normal' && t.cc ? { ...CC_DEFAULTS, ...t.cc } : { ...CC_DEFAULTS }, enabled: true,
        });
    }
}

// The material's displacement shader (a <displacement> of a height map or a pattern, as exportMaterialX writes it: the
// height less its mean, scaled; or of any image, scaled). The viewer displaces the object by the relief of the normal
// input (see displace.js), so it becomes the displacement of that binding if it's the same relief, or of a new one (a
// bump) if there is none. Its scale (object units per unit of the height) is converted to the binding's Height by the
// importer (App.importMaterialX), which knows the model.
function applyDisplacement(m, root, resolver, params, bindings, warnings)
{
    const ds = inputs(m).displacementshader;
    if (!ds) return;
    const ref = ds.getAttribute('nodename');
    const node = ref ? (childByName(m.parentNode, ref) || childByName(root, ref)) : null;
    if (!node || node.tagName !== 'displacement') { warnings.push('unsupported displacement shader (ignored)'); return; }
    const I = inputs(node);
    const sc = I.scale ? resolver.input(I.scale, node.parentNode) : { const: 1 };
    let r = resolver.input(I.displacement, node.parentNode);
    if (r && r.pat && r.pat.stage === 'final') r = { tex: patternTex(r.pat, 0, 1) };
    if (!r || !r.tex || !sc || typeof sc.const !== 'number' || (I.displacement && I.displacement.getAttribute('type') !== 'float'))
    {
        warnings.push('displacement: only a scalar height (an image or a pattern) is supported (ignored)');
        return;
    }
    const t = r.tex, scale = sc.const*(typeof t.factor === 'number' ? t.factor : 1);
    let b = bindings.find(x => x.param === 'geometry_normal');
    const same = b && (t.procedural ? !!b.procedural && b.procedural.pattern === t.procedural.pattern && b.space === t.space :
                                      !b.procedural && b.bump && b.file === t.file);
    if (b && !same) { warnings.push('displacement: by another relief than the normal input\'s, which the viewer doesn\'t support (ignored)'); return; }
    if (!b)
    {
        applyInput('geometry_normal', { tex: { ...t, normal: true, bump: true, imageType: 'vector3', normalScale: 1, factor: null } },
                   params, bindings, warnings);
        b = bindings.find(x => x.param === 'geometry_normal');
        if (!b) return;
    }
    b.displace = { on: true, height: 1, detail: 'medium' };
    b.displaceScale = scale;
}

// Parse a MaterialX document. Returns { materials: [{ name, params, bindings, warnings, source }], warnings }.
// Each binding refers to its image by the (prefixed) file path given in the document.
export function parseMaterialX(text)
{
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    const err = doc.querySelector('parsererror');
    if (err) throw new Error('Invalid MaterialX (XML parse error): ' + err.textContent.split('\n')[0]);
    const root = doc.documentElement;
    if (root.tagName !== 'materialx') throw new Error('Not a MaterialX document (root element is <' + root.tagName + '>)');

    const docWarnings = [];
    const materials = [];
    const shaderOf = new Map();
    for (const m of root.querySelectorAll('surfacematerial'))
    {
        const ss = inputs(m).surfaceshader;
        if (!ss) continue;
        let shader = null;
        if (ss.hasAttribute('nodename')) shader = childByName(m.parentNode, ss.getAttribute('nodename')) || childByName(root, ss.getAttribute('nodename'));
        if (shader && SHADER_NODES.includes(shader.tagName)) shaderOf.set(shader, { name: m.getAttribute('name'), matEl: m });
        else if (shader) docWarnings.push(`material "${m.getAttribute('name')}" uses an unsupported shader <${shader.tagName}>`);
    }
    if (shaderOf.size === 0)
        for (const tag of SHADER_NODES)
            for (const s of root.getElementsByTagName(tag)) shaderOf.set(s, { name: s.getAttribute('name'), matEl: null });

    for (const [shader, { name, matEl }] of shaderOf)
    {
        const warnings = [];
        const resolver = new Resolver(root, warnings);
        const params = defaultParams();
        const bindings = [];
        const I = inputs(shader);
        if (shader.tagName === 'open_pbr_surface')
        {
            for (const [iname, el] of Object.entries(I))
            {
                if (!PARAM_BY_NAME[iname])
                {
                    if (!['geometry_tangent', 'geometry_coat_tangent'].includes(iname)) warnings.push(`unknown input "${iname}"`);
                    continue;
                }
                applyInput(iname, resolver.input(el, shader.parentNode), params, bindings, warnings);
            }
            // (documents written for OpenPBR v1.0/1.1, which had no emission_weight, set only the luminance)
            if (!I.emission_weight && (I.emission_luminance || I.emission_color) && params.emission_luminance > 0)
                warnings.push('emission_luminance is set but emission_weight is not, and since OpenPBR v1.2 the weight ' +
                              'defaults to 0 (no emission): set the Emission weight to 1 to make it emit');
        }
        else
        {
            // standard_surface: start from its defaults, then map the inputs
            Object.assign(params, structuredClone(SS_DEFAULTS));
            params.coat_darkening = 0;
            let radius = [1, 1, 1], scale = 1;
            for (const [iname, el] of Object.entries(I))
            {
                const r = resolver.input(el, shader.parentNode);
                if (SS_MAP[iname]) { applyInput(SS_MAP[iname], r, params, bindings, warnings); continue; }
                const c = r && 'const' in r ? r.const : null;
                if (r && r.tex) { warnings.push(`standard_surface ${iname}: texture not mapped`); continue; }
                if (c == null) continue;
                switch (iname)
                {
                    case 'transmission_dispersion':
                        if (c > 0) { params.transmission_dispersion_scale = 1; params.transmission_dispersion_abbe_number = c; }
                        break;
                    case 'subsurface_radius': radius = Array.isArray(c) ? c : [c, c, c]; break;
                    case 'subsurface_scale': scale = c; break;
                    case 'thin_film_thickness': params.thin_film_thickness = c/1000; params.thin_film_weight = c > 0 ? 1 : 0; break;
                    case 'emission': params.emission_weight = c > 0 ? 1 : 0; params.emission_luminance = 1000*c; break;
                    case 'opacity': params.geometry_opacity = Array.isArray(c) ? (c[0] + c[1] + c[2])/3 : c; break;
                    case 'coat_affect_color': case 'coat_affect_roughness': case 'specular_rotation': case 'coat_rotation':
                    case 'subsurface_type': case 'transmission_extra_roughness': case 'tangent': case 'coat_normal':
                        if (c) warnings.push(`standard_surface ${iname} is not mapped`);
                        break;
                    default: warnings.push(`standard_surface input "${iname}" is not mapped`);
                }
            }
            const rmax = Math.max(...radius, 1e-6);
            params.subsurface_radius = rmax*scale;
            params.subsurface_radius_scale = radius.map(x => x/rmax);
            warnings.unshift('converted from standard_surface (approximate)');
        }
        if (matEl) applyDisplacement(matEl, root, resolver, params, bindings, warnings);
        materials.push({ name: name || shader.getAttribute('name') || 'Material', params, bindings, warnings,
                         shaderType: shader.tagName });
    }
    if (materials.length === 0) throw new Error('No open_pbr_surface or standard_surface material found' +
                                                (docWarnings.length ? ' (' + docWarnings.join('; ') + ')' : ''));
    return { materials, warnings: docWarnings };
}
