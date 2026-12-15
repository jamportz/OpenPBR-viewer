// MaterialX export of the current material: an open_pbr_surface with its inputs in lin_rec709, and a nodegraph
// for the textured inputs: for each, image (or triplanarprojection) with place2d -> channel selection (extract,
// luminance) -> invert -> colorcorrect -> multiply by the parameter's value, and for the normal inputs, normalmap
// (after heighttonormal for a height map used as a bump map). A procedural pattern is written as the MaterialX nodes
// that compute it (patternNodes) -> mix of its two values -> multiply by the parameter's value. A displacement (of the
// normal input's relief, see displace.js) is a <displacement> shader on the material, in place of the bump.

import { PARAMS, PARAM_BY_NAME } from '../openpbr/schema.js';
import { CC_DEFAULTS, ccIsIdentity, PATTERNS, PROCEDURAL_DEFAULTS, SEED_STEP, LATTICE_SHIFT } from '../render/textures.js';

const fmt = x => { const s = (+x).toPrecision(6); return String(parseFloat(s)); };
const fmtv = v => v.map(fmt).join(', ');

function esc(s)
{
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function sanitizeName(name)
{
    let n = String(name || 'Material').replace(/[^A-Za-z0-9_]/g, '_');
    if (!/^[A-Za-z_]/.test(n)) n = '_' + n;
    return n;
}

function isDefault(p, v)
{
    const d = p.default;
    if (Array.isArray(d)) return d.every((x, i) => Math.abs(x - v[i]) < 1e-7);
    return d === v;
}

function mxType(p) { return p.type === 'color' ? 'color3' : p.type === 'float' ? 'float' : p.type === 'bool' ? 'boolean' : 'vector3'; }

// A node: inputs are [name, type, value], where the value is a number, an array, a string, or { ref: a node's name }.
// Returns { ref: its name }.
function node(L, kind, name, type, inputs = [])
{
    const val = v => v && v.ref ? `nodename="${v.ref}"` : `value="${Array.isArray(v) ? fmtv(v) : typeof v === 'number' ? fmt(v) : esc(v)}"`;
    if (!inputs.length) L.push(`    <${kind} name="${name}" type="${type}" />`);
    else
    {
        L.push(`    <${kind} name="${name}" type="${type}">`);
        for (const [n, t, v] of inputs) L.push(`      <input name="${n}" type="${t}" ${val(v)} />`);
        L.push(`    </${kind}>`);
    }
    return { ref: name };
}

// The nodes of a procedural pattern. The viewer's patterns (glsl/openpbr/procedural.glsl) use MaterialX's own noise
// functions, so these nodes give the same pattern in any MaterialX renderer. s: the tiling (divided by the material's
// texture size). Returns the float node of the pattern's value in [0, 1] (inverted if the binding is), and the texture
// coordinates of a pattern in UV space (in cells: those of its heighttonormal).
function patternNodes(L, b, id, s, triplanarScale)
{
    const pr = { ...PROCEDURAL_DEFAULTS, ...b.procedural };
    const o = b.offset || [0, 0], r = b.rotation || 0;
    const seedZ = (Math.round(pr.seed) || 0)*SEED_STEP;
    // the position in the pattern's space, P: in object space, the object-space position times the tiling (in cells per
    // object unit) plus the offset; in UV space, the texture coordinates placed as an image's, at z = LATTICE_SHIFT (+ the
    // variation's offset, and in object space the lattice's shift along each axis: see LATTICE_SHIFT)
    let P, tc = null;
    if (b.space === 'uv')
    {
        let uv = { ref: 'texcoord' };
        if (s[0] !== 1 || s[1] !== 1 || o[0] || o[1] || r)
        {
            // (viewer: uv' = rotate(uv*scale, r) + offset;  MaterialX place2d: uv' = rotate(uv/scale, -rotate) - offset)
            const ins = [['texcoord', 'vector2', uv], ['scale', 'vector2', [1/s[0], 1/s[1]]]];
            if (r) ins.push(['rotate', 'float', -r]);
            if (o[0] || o[1]) ins.push(['offset', 'vector2', [-o[0], -o[1]]]);
            uv = node(L, 'place2d', `place_${id}`, 'vector2', ins);
        }
        tc = uv.ref;
        const p2 = node(L, 'convert', `uv3_${id}`, 'vector3', [['in', 'vector2', uv]]);
        P = node(L, 'add', `ppos_${id}`, 'vector3', [['in1', 'vector3', p2], ['in2', 'vector3', [0, 0, LATTICE_SHIFT + seedZ]]]);
    }
    else
    {
        P = node(L, 'position', `pos_${id}`, 'vector3', [['space', 'string', 'object']]);
        const k = s[0]*triplanarScale;
        if (Math.abs(k - 1) > 1e-9) P = node(L, 'multiply', `spos_${id}`, 'vector3', [['in1', 'vector3', P], ['in2', 'float', k]]);
        P = node(L, 'add', `ppos_${id}`, 'vector3', [['in1', 'vector3', P], ['in2', 'vector3', [o[0] + LATTICE_SHIFT, o[1] + LATTICE_SHIFT, seedZ + LATTICE_SHIFT]]]);
    }
    const fractal = () => node(L, 'fractal3d', `fractal_${id}`, 'float', [['amplitude', 'float', pr.amplitude],
        ['octaves', 'integer', String(Math.max(1, Math.min(8, Math.round(pr.octaves))))], ['lacunarity', 'float', pr.lacunarity],
        ['diminish', 'float', pr.diminish], ['position', 'vector3', P]]);
    const clamp01 = (x, name) => node(L, 'clamp', name, 'float', [['in', 'float', x], ['low', 'float', 0], ['high', 'float', 1]]);
    let v;
    switch (pr.pattern)
    {
        case 'noise': // clamp(0.5 + fractal, 0, 1)
            v = clamp01(node(L, 'add', `noise_${id}`, 'float', [['in1', 'float', fractal()], ['in2', 'float', 0.5]]), `pattern_${id}`);
            break;
        case 'marble': // 0.5 + 0.5 sin(2 pi (P.x + fractal))
        {
            const x = node(L, 'extract', `px_${id}`, 'float', [['in', 'vector3', P], ['index', 'integer', '0']]);
            const a = node(L, 'add', `bent_${id}`, 'float', [['in1', 'float', x], ['in2', 'float', fractal()]]);
            const w = node(L, 'sin', `wave_${id}`, 'float', [['in', 'float', node(L, 'multiply', `phase_${id}`, 'float', [['in1', 'float', a], ['in2', 'float', 2*Math.PI]])]]);
            v = node(L, 'add', `pattern_${id}`, 'float', [['in1', 'float', node(L, 'multiply', `half_${id}`, 'float', [['in1', 'float', w], ['in2', 'float', 0.5]])], ['in2', 'float', 0.5]]);
            break;
        }
        case 'cells': // the distance to the nearest point, F1
            v = clamp01(node(L, 'worleynoise3d', `worley_${id}`, 'float', [['position', 'vector3', P], ['jitter', 'float', pr.jitter], ['style', 'integer', '0']]), `pattern_${id}`);
            break;
        case 'tiles': // the nearest point's cell value
            v = node(L, 'worleynoise3d', `pattern_${id}`, 'float', [['position', 'vector3', P], ['jitter', 'float', pr.jitter], ['style', 'integer', '1']]);
            break;
        case 'cracks': // 1 - smoothstep(0, width, F2 - F1)
        {
            const f = node(L, 'worleynoise3d', `worley_${id}`, 'vector2', [['position', 'vector3', P], ['jitter', 'float', pr.jitter], ['style', 'integer', '0']]);
            const f1 = node(L, 'extract', `f1_${id}`, 'float', [['in', 'vector2', f], ['index', 'integer', '0']]);
            const f2 = node(L, 'extract', `f2_${id}`, 'float', [['in', 'vector2', f], ['index', 'integer', '1']]);
            const d = node(L, 'subtract', `gap_${id}`, 'float', [['in1', 'float', f2], ['in2', 'float', f1]]);
            const e = node(L, 'smoothstep', `edge_${id}`, 'float', [['in', 'float', d], ['low', 'float', 0], ['high', 'float', Math.max(pr.width, 1e-4)]]);
            v = node(L, 'invert', `pattern_${id}`, 'float', [['in', 'float', e]]);
            break;
        }
        default: // checker: (floor(P.x) + floor(P.y) + floor(P.z)) mod 2
        {
            const f = node(L, 'floor', `cell_${id}`, 'vector3', [['in', 'vector3', P]]);
            const sum = node(L, 'dotproduct', `sum_${id}`, 'float', [['in1', 'vector3', f], ['in2', 'vector3', [1, 1, 1]]]);
            v = node(L, 'modulo', `pattern_${id}`, 'float', [['in1', 'float', sum], ['in2', 'float', 2]]);
        }
    }
    if (b.invert) v = node(L, 'invert', `inv_${id}`, 'float', [['in', 'float', v]]);
    return { v, tc };
}
function mxValue(p, v)
{
    if (p.type === 'bool') return v ? 'true' : 'false';
    return Array.isArray(v) ? fmtv(v) : fmt(v);
}

// material: { name, params, bindings, textureSize }, textureName(binding) -> the file name of its image (or null).
// triplanarScale: the object-space scale of triplanar projection and of patterns in object space (App.textureFrame),
// written into their position (MaterialX's triplanarprojection projects the object-space position as is). uvSpan: the
// model's object-space length of one UV unit (for the bump of a pattern in object space, see below). displacement: the
// displacement of the object by the relief of a normal input, from displacementExport (displace.js), or null: it's
// written as a <displacement> shader of the height value less mid, times scale, instead of the input's bump (which the
// displaced surface's normals carry, as in the viewer). Returns the text.
export function exportMaterialX(material, textureName, { texturePrefix = 'textures/', triplanarScale = 1, uvSpan = 0, displacement = null } = {})
{
    const size = material.textureSize ?? 1;
    const name = sanitizeName(material.name);
    const params = material.params;
    const bindings = (material.bindings || []).filter(b => b.enabled !== false && (b.procedural ? PATTERNS[b.procedural.pattern] : textureName(b)));
    const textured = new Map(bindings.map(b => [b.param, b]));
    const D = displacement && !displacement.unsupported && textured.has(displacement.param) ? displacement : null;
    const L = [];
    L.push('<?xml version="1.0"?>');
    L.push('<materialx version="1.39" colorspace="lin_rec709">');
    L.push(`  <!-- Exported by the OpenPBR viewer (OpenPBR Surface v1.2). Colors are linear Rec.709. -->`);
    const ng = `NG_${name}`;
    L.push(`  <open_pbr_surface name="SR_${name}" type="surfaceshader">`);
    for (const p of PARAMS)
    {
        if (textured.has(p.name))
        {
            if (D && D.param === p.name) continue; // (the relief is the displacement's)
            L.push(`    <input name="${p.name}" type="${mxType(p)}" nodegraph="${ng}" output="out_${p.name}" />`);
            continue;
        }
        if (p.type === 'normal') continue;
        const v = params[p.name];
        // (emission_luminance is always written, since the reference nodedef's default differs from the specification's)
        if (p.name !== 'emission_luminance' && isDefault(p, v)) continue;
        if (p.name === 'emission_luminance' && !(params.emission_weight > 0) && v === p.default) continue;
        L.push(`    <input name="${p.name}" type="${mxType(p)}" value="${mxValue(p, v)}" />`);
    }
    L.push('  </open_pbr_surface>');
    if (D)
    {
        // (along the normal, in object units; the height less the mean the viewer displaced by, so the surface keeps its place)
        L.push(`  <displacement name="DS_${name}" type="displacementshader">`);
        L.push(`    <input name="displacement" type="float" nodegraph="${ng}" output="out_displacement" />`);
        L.push(`    <input name="scale" type="float" value="${fmt(D.scale)}" />`);
        L.push('  </displacement>');
    }
    L.push(`  <surfacematerial name="${name}" type="material">`);
    L.push(`    <input name="surfaceshader" type="surfaceshader" nodename="SR_${name}" />`);
    if (D) L.push(`    <input name="displacementshader" type="displacementshader" nodename="DS_${name}" />`);
    L.push('  </surfacematerial>');
    if (displacement && displacement.unsupported)
        L.push(`  <!-- In the viewer, the object is displaced by the height whose slopes ${displacement.param}'s normal map gives (its ` +
               'integral): MaterialX has no node for that, so only the normal map is written. -->');

    if (bindings.length)
    {
        L.push(`  <nodegraph name="${ng}">`);
        L.push('    <texcoord name="texcoord" type="vector2" />');
        for (const b of bindings)
        {
            const p = PARAM_BY_NAME[b.param];
            const id = b.param;
            const disp = D && D.param === b.param ? D : null;
            if (b.procedural) { proceduralBinding(L, b, p, params[b.param], size, triplanarScale, uvSpan, disp); continue; }
            const file = texturePrefix + textureName(b);
            const normal = p.type === 'normal';
            const bump = normal && !!b.bump;
            const type = mxType(p);
            let src;
            const single = ['r', 'g', 'b', 'a'].includes(b.channel);
            let imgType;
            let tc = null; // the texture coordinates of the image (also those of heighttonormal)
            const s = (b.scale || [1, 1]).map(x => x/size), o = b.offset || [0, 0], r = b.rotation || 0;
            if (b.triplanar)
            {
                // (triplanarprojection has no placement inputs: the tiling scales its position; offset and rotation are dropped)
                imgType = bump ? 'float' : normal ? 'vector3' : single ? 'color4' : 'color3';
                const k = Math.sqrt(s[0]*s[1])*triplanarScale;
                let pos = null;
                if (Math.abs(k - 1) > 1e-6)
                {
                    L.push(`    <position name="pos_${id}" type="vector3">`);
                    L.push('      <input name="space" type="string" value="object" />');
                    L.push('    </position>');
                    L.push(`    <multiply name="tpos_${id}" type="vector3">`);
                    L.push(`      <input name="in1" type="vector3" nodename="pos_${id}" />`);
                    L.push(`      <input name="in2" type="float" value="${fmt(k)}" />`);
                    L.push('    </multiply>');
                    pos = `tpos_${id}`;
                }
                L.push(`    <triplanarprojection name="tex_${id}" type="${imgType}">`);
                for (const ax of ['x', 'y', 'z'])
                    L.push(`      <input name="file${ax}" type="filename" value="${esc(file)}"${!normal && b.colorspace === 'srgb' && imgType !== 'float' ? ' colorspace="srgb_texture"' : ''} />`);
                if (pos) L.push(`      <input name="position" type="vector3" nodename="${pos}" />`);
                L.push(`      <input name="blend" type="float" value="${fmt(Math.min(1, Math.max(0, 1 - ((b.triplanarSharpness ?? 4) - 1)/8)))}" />`);
                L.push('    </triplanarprojection>');
                src = `tex_${id}`;
            }
            else
            {
                tc = 'texcoord';
                if (s[0] !== 1 || s[1] !== 1 || o[0] !== 0 || o[1] !== 0 || r !== 0)
                {
                    // viewer: uv' = rotate(uv*scale, r) + offset;  MaterialX place2d: uv' = rotate(uv/scale, -rotate) - offset
                    L.push(`    <place2d name="place_${id}" type="vector2">`);
                    L.push(`      <input name="texcoord" type="vector2" nodename="texcoord" />`);
                    L.push(`      <input name="scale" type="vector2" value="${fmt(1/s[0])}, ${fmt(1/s[1])}" />`);
                    if (r !== 0) L.push(`      <input name="rotate" type="float" value="${fmt(-r)}" />`);
                    if (o[0] !== 0 || o[1] !== 0) L.push(`      <input name="offset" type="vector2" value="${fmt(-o[0])}, ${fmt(-o[1])}" />`);
                    L.push('    </place2d>');
                    tc = `place_${id}`;
                }
                imgType = bump ? 'float' : normal ? 'vector3' : single ? (b.channel === 'r' ? 'float' : 'color4') : 'color3';
                L.push(`    <image name="tex_${id}" type="${imgType}">`);
                L.push(`      <input name="file" type="filename" value="${esc(file)}"${!normal && b.colorspace === 'srgb' && imgType !== 'float' ? ' colorspace="srgb_texture"' : ''} />`);
                L.push(`      <input name="texcoord" type="vector2" nodename="${tc}" />`);
                L.push('    </image>');
                src = `tex_${id}`;
            }
            if (disp && bump)
            {
                // the displacement's height: the image's value less the mean (see the <displacement> above)
                node(L, 'subtract', `dheight_${id}`, 'float', [['in1', 'float', { ref: src }], ['in2', 'float', disp.mid]]);
                L.push(`    <output name="out_displacement" type="float" nodename="dheight_${id}" />`);
                continue;
            }
            if (normal)
            {
                let nsrc = src, nscale = b.normalScale ?? 1;
                if (bump)
                {
                    // the relief's depth is scale/16 of one repeat of the texture, in the texture coordinates given
                    // (those of the image, so that the depth doesn't depend on the tiling)
                    L.push(`    <heighttonormal name="h2n_${id}" type="vector3">`);
                    L.push(`      <input name="in" type="float" nodename="${src}" />`);
                    if (nscale !== 1) L.push(`      <input name="scale" type="float" value="${fmt(nscale)}" />`);
                    if (tc) L.push(`      <input name="texcoord" type="vector2" nodename="${tc}" />`);
                    L.push('    </heighttonormal>');
                    nsrc = `h2n_${id}`; nscale = 1;
                }
                L.push(`    <normalmap name="nmap_${id}" type="vector3">`);
                L.push(`      <input name="in" type="vector3" nodename="${nsrc}" />`);
                if (nscale !== 1) L.push(`      <input name="scale" type="float" value="${fmt(nscale)}" />`);
                L.push('    </normalmap>');
                L.push(`    <output name="out_${id}" type="vector3" nodename="nmap_${id}" />`);
                continue;
            }
            // channel selection
            let cur = src, curType = null;
            if (imgType === 'color4')
            {
                L.push(`    <extract name="ch_${id}" type="float">`);
                L.push(`      <input name="in" type="color4" nodename="${cur}" />`);
                L.push(`      <input name="index" type="integer" value="${'rgba'.indexOf(b.channel)}" />`);
                L.push('    </extract>');
                cur = `ch_${id}`; curType = 'float';
            }
            else if (b.channel === 'lum')
            {
                L.push(`    <luminance name="lum_${id}" type="color3">`);
                L.push(`      <input name="in" type="color3" nodename="${cur}" />`);
                L.push('      <input name="lumacoeffs" type="color3" value="0.2126, 0.7152, 0.0722" />');
                L.push('    </luminance>');
                cur = `lum_${id}`; curType = 'color3';
            }
            else curType = imgType;
            if (b.invert)
            {
                L.push(`    <invert name="inv_${id}" type="${curType}">`);
                L.push(`      <input name="in" type="${curType}" nodename="${cur}" />`);
                L.push('    </invert>');
                cur = `inv_${id}`;
            }
            if (!ccIsIdentity(b.cc))
            {
                if (curType === 'float')
                {
                    L.push(`    <convert name="ccin_${id}" type="color3">`);
                    L.push(`      <input name="in" type="float" nodename="${cur}" />`);
                    L.push('    </convert>');
                    cur = `ccin_${id}`; curType = 'color3';
                }
                const cc = { ...CC_DEFAULTS, ...b.cc };
                L.push(`    <colorcorrect name="cc_${id}" type="color3">`);
                L.push(`      <input name="in" type="color3" nodename="${cur}" />`);
                for (const [k, mxName] of [['hue', 'hue'], ['saturation', 'saturation'], ['gamma', 'gamma'], ['lift', 'lift'], ['gain', 'gain'],
                                           ['contrast', 'contrast'], ['pivot', 'contrastpivot'], ['exposure', 'exposure']])
                    if (cc[k] !== CC_DEFAULTS[k]) L.push(`      <input name="${mxName}" type="float" value="${fmt(cc[k])}" />`);
                L.push('    </colorcorrect>');
                cur = `cc_${id}`;
            }
            // conversion to the parameter's type
            if (curType === 'color3' && type === 'float')
            {
                // (convert does not support color3 -> float: take the first channel)
                L.push(`    <extract name="cv_${id}" type="float">`);
                L.push(`      <input name="in" type="color3" nodename="${cur}" />`);
                L.push('      <input name="index" type="integer" value="0" />');
                L.push('    </extract>');
                cur = `cv_${id}`;
            }
            else if (curType !== type)
            {
                L.push(`    <convert name="cv_${id}" type="${type}">`);
                L.push(`      <input name="in" type="${curType}" nodename="${cur}" />`);
                L.push('    </convert>');
                cur = `cv_${id}`;
            }
            const v = params[b.param];
            const unit = Array.isArray(v) ? v.every(x => x === 1) : v === 1;
            if (!unit)
            {
                L.push(`    <multiply name="mul_${id}" type="${type}">`);
                L.push(`      <input name="in1" type="${type}" nodename="${cur}" />`);
                L.push(`      <input name="in2" type="${type}" value="${mxValue(p, v)}" />`);
                L.push('    </multiply>');
                cur = `mul_${id}`;
            }
            L.push(`    <output name="out_${id}" type="${type}" nodename="${cur}" />`);
        }
        L.push('  </nodegraph>');
    }
    L.push('</materialx>');
    return L.join('\n') + '\n';
}

// A procedural binding: the pattern's nodes, then for a normal input heighttonormal -> normalmap (a bump), or the
// displacement's height (disp: see exportMaterialX), and for the others the mix of its two values, times the
// parameter's value v
function proceduralBinding(L, b, p, v, size, triplanarScale, uvSpan, disp)
{
    const id = b.param, type = mxType(p);
    const s = (b.scale || [1, 1]).map(x => x/size);
    const pr = { ...PROCEDURAL_DEFAULTS, ...b.procedural };
    L.push(`    <!-- ${id}: ${PATTERNS[pr.pattern].label.toLowerCase()} pattern (${b.space === 'uv' ? 'UV' : 'object'} space) -->`);
    const { v: pat, tc } = patternNodes(L, b, id, s, triplanarScale);
    if (p.type === 'normal' && disp)
    {
        node(L, 'subtract', `dheight_${id}`, 'float', [['in1', 'float', pat], ['in2', 'float', disp.mid]]);
        L.push(`    <output name="out_displacement" type="float" nodename="dheight_${id}" />`);
        return;
    }
    if (p.type === 'normal')
    {
        // The viewer's relief is strength/16 cells high. heighttonormal's is scale/16 units of its texture coordinates: in UV
        // space those are the pattern's (in cells); in object space (MaterialX has no 3D bump) the UVs, whose unit spans
        // uvSpan object units, i.e. k uvSpan cells for k cells per object unit.
        let scale = b.normalScale ?? 1;
        if (b.space !== 'uv' && uvSpan > 0) scale /= s[0]*triplanarScale*uvSpan;
        const ins = [['in', 'float', pat]];
        if (scale !== 1) ins.push(['scale', 'float', scale]);
        if (tc) ins.push(['texcoord', 'vector2', { ref: tc }]);
        const n = node(L, 'heighttonormal', `h2n_${id}`, 'vector3', ins);
        node(L, 'normalmap', `nmap_${id}`, 'vector3', [['in', 'vector3', n]]);
        L.push(`    <output name="out_${id}" type="vector3" nodename="nmap_${id}" />`);
        return;
    }
    const color = type !== 'float';
    const val = c => color ? (Array.isArray(c) ? [c[0], c[1] ?? c[0], c[2] ?? c[0]] : [c, c, c]) : (Array.isArray(c) ? c[0] : c);
    // (mix: bg where the pattern is 0, fg where it's 1)
    let cur = node(L, 'mix', `mix_${id}`, type, [['fg', type, val(pr.color2)], ['bg', type, val(pr.color1)], ['mix', 'float', pat]]);
    const unit = Array.isArray(v) ? v.every(x => x === 1) : v === 1;
    if (!unit) cur = node(L, 'multiply', `mul_${id}`, type, [['in1', type, cur], ['in2', type, v]]);
    L.push(`    <output name="out_${id}" type="${type}" nodename="${cur.ref}" />`);
}
