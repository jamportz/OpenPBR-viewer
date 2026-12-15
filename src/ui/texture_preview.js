// A texture's preview (from its editor: the thumbnail, or the magnifier button): the image or the pattern at a larger
// size, as stored or as the material uses it, optionally tiled (2 x 2, to show its seams), with its statistics: its
// size and format, how it's read, its placement and the size of a repeat and of a texel on the object, and the values
// it gives the parameter (the texture's values after the channel selection, inversion and color correction, times the
// parameter's value, clamped to its range as the shader clamps it: see openpbr_resolve), with their histogram.

import { h, modal } from './controls.js';
import { PARAM_BY_NAME } from '../openpbr/schema.js';
import { CC_DEFAULTS, ccIsIdentity, colorCorrect, BUMP_DEPTH, imagePixels, PATTERNS, PROCEDURAL_DEFAULTS, SEED_STEP,
         LATTICE_SHIFT } from '../render/textures.js';
import { patternValue } from '../render/procedural.js';
import { reliefFrame } from '../render/displace.js';
import { MAT_OPENPBR } from '../render/geometry.js';
import { Sphere } from 'three';

const VIEW = 512;      // the preview's size (CSS pixels)
const STATS_SIZE = 512; // the image is analyzed at up to this size
const LUM = [0.2126, 0.7152, 0.0722];

const srgbDecode = new Float32Array(256).map((_, i) => { const c = i/255; return c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4); });
const enc8 = c => Math.round(255*Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92*c : 1.055*Math.pow(c, 1/2.4) - 0.055)));

// A number with 3 significant digits
const num = x => !Number.isFinite(x) ? String(x) : Math.abs(x) >= 1000 ? x.toFixed(0) : (+x.toPrecision(3)).toString();

export async function openTexturePreview(app, param, title)
{
    const M = app.state.material, b = M.bindings.find(x => x.param === param);
    if (!b) return;
    const p = PARAM_BY_NAME[param];
    const t = b.procedural ? null : app.textures.textures.get(b.texture);
    if (!b.procedural && !t) return;
    const normal = p.type === 'normal', color = p.type === 'color' || p.type === 'vector';
    const kind = b.procedural ? (normal ? 'pattern-bump' : 'pattern') : normal ? (b.bump ? 'height' : 'normal') : 'value';

    // ---- the pixels: raw (as stored, 8-bit RGBA) and as used (the parameter's values, linear floats)
    let W, H, raw, used = null, usedRange = null;
    const value = M.params[param];
    const pv = Array.isArray(value) ? value : [value, value, value];
    const clampP = x => Math.min(Math.max(x, p.min ?? -Infinity), p.max ?? Infinity);
    if (t)
    {
        const img = await imagePixels(t.source, STATS_SIZE);
        W = img.width; H = img.height; raw = img.data;
        if (kind === 'value')
        {
            used = new Float32Array(3*W*H);
            const srgb = t.forceSrgb || b.colorspace === 'srgb', cc = ccIsIdentity(b.cc) ? null : { ...CC_DEFAULTS, ...b.cc };
            const ch = b.channel || (color ? 'rgb' : 'r');
            const dec = srgb ? i => srgbDecode[i] : i => i/255;
            for (let i = 0; i < W*H; ++i)
            {
                const r = dec(raw[4*i]), g = dec(raw[4*i + 1]), bl = dec(raw[4*i + 2]), a = raw[4*i + 3]/255;
                let v;
                if (ch === 'rgb') v = [r, g, bl];
                else if (ch === 'lum') { const l = LUM[0]*r + LUM[1]*g + LUM[2]*bl; v = [l, l, l]; }
                else { const x = ch === 'g' ? g : ch === 'b' ? bl : ch === 'a' ? a : r; v = [x, x, x]; }
                if (b.invert) v = v.map(x => 1 - x);
                if (cc) v = colorCorrect(v, cc);
                for (let k = 0; k < 3; ++k) used[3*i + k] = clampP(v[k]*pv[k]);
            }
        }
        else if (kind === 'normal')
        {
            // the slope of the normal, in degrees, at the binding's strength
            used = new Float32Array(3*W*H);
            const s = b.normalScale ?? 1;
            for (let i = 0; i < W*H; ++i)
            {
                const x = raw[4*i]/127.5 - 1, y = raw[4*i + 1]/127.5 - 1, z = Math.max(raw[4*i + 2]/127.5 - 1, 1e-3);
                used[3*i] = used[3*i + 1] = used[3*i + 2] = Math.atan2(s*Math.hypot(x, y), z)*180/Math.PI;
            }
        }
    }
    else
    {
        // a pattern: a square of its 2D slice (as the thumbnails), 3 cells across (marble 2, checker 4)
        const pr = { ...PROCEDURAL_DEFAULTS, ...b.procedural };
        const across = pr.pattern === 'checker' ? 4 : pr.pattern === 'marble' ? 2 : 3;
        W = H = 256;
        raw = new Uint8ClampedArray(4*W*H);
        const s = new Float32Array(W*H);
        const z = LATTICE_SHIFT + (Math.round(pr.seed) || 0)*SEED_STEP;
        for (let j = 0; j < H; ++j)
            for (let i = 0; i < W; ++i)
            {
                let v = patternValue(pr, (i + 0.5)/W*across, (H - j - 0.5)/H*across, z);
                if (b.invert) v = 1 - v;
                s[j*W + i] = v;
                const o = 4*(j*W + i);
                raw[o] = raw[o + 1] = raw[o + 2] = Math.round(255*Math.min(1, Math.max(0, v))); raw[o + 3] = 255;
            }
        if (!normal)
        {
            const rgb = c => Array.isArray(c) ? [c[0], c[1] ?? c[0], c[2] ?? c[0]] : [c, c, c];
            const c1 = rgb(pr.color1), c2 = rgb(pr.color2);
            used = new Float32Array(3*W*H);
            for (let i = 0; i < W*H; ++i)
                for (let k = 0; k < 3; ++k) used[3*i + k] = clampP((c1[k] + (c2[k] - c1[k])*s[i])*pv[k]);
        }
    }

    // ---- statistics of the values as used: per channel (colors) or of the one value
    const n = W*H;
    let stats = null;
    if (used)
    {
        const chans = color && kind !== 'normal' ? 3 : 1;
        const per = [];
        for (let k = 0; k < chans; ++k)
        {
            const a = new Float32Array(n);
            for (let i = 0; i < n; ++i) a[i] = used[3*i + k];
            per.push(summary(a));
        }
        let lum = null;
        if (chans === 3)
        {
            const a = new Float32Array(n);
            for (let i = 0; i < n; ++i) a[i] = LUM[0]*used[3*i] + LUM[1]*used[3*i + 1] + LUM[2]*used[3*i + 2];
            lum = summary(a);
        }
        stats = { per, lum };
        // the range shown (the histogram's, and the gray scale of a scalar): the parameter's own [0, 1], else the values'
        const unitRange = kind === 'value' && (p.min ?? 0) === 0 && (p.max === 1 || color);
        const lo = Math.min(...per.map(s => s.p01)), hi = Math.max(...per.map(s => s.p99));
        usedRange = kind === 'normal' ? [0, Math.max(10, Math.ceil(hi/5)*5)] :
                    unitRange && hi <= 1 ? [0, 1] : [Math.min(0, lo), hi > lo ? hi : lo + 1];
    }

    // ---- the dialog
    const name = t ? t.name : `${PATTERNS[b.procedural.pattern]?.label ?? b.procedural.pattern} pattern`;
    const dlg = modal(`${title}: ${name}`);
    dlg.el.classList.add('tex-preview');
    const canvas = h('canvas', { class: 'tp-canvas' });
    const modes = kind === 'value' ? [['Image', 'raw'], ['As used', 'used']] :
                  kind === 'normal' ? [['Image', 'raw'], ['Slope', 'used']] :
                  kind === 'pattern' ? [['Pattern', 'raw'], ['As used', 'used']] : [['Image', 'raw']];
    let mode = used && kind !== 'normal' ? 'used' : 'raw', tiled = false;
    const legend = h('div', { class: 'tp-legend' });
    const seg = h('div', { class: 'segmented small' });
    const segButtons = modes.map(([label, m]) =>
    {
        const btn = h('button', { onclick: () => { mode = m; draw(); } }, label);
        seg.append(btn);
        return [btn, m];
    });
    const tileBox = h('input', { type: 'checkbox' });
    tileBox.addEventListener('change', () => { tiled = tileBox.checked; draw(); });
    const controls = h('div', { class: 'tp-controls' }, modes.length > 1 ? seg : null,
                       h('label', { class: 'tp-tile', title: 'Four repeats side by side: the seams show if it doesn\'t tile' }, tileBox, 'Tiled'));
    const left = h('div', { class: 'tp-left' }, controls, canvas, legend);
    const right = h('div', { class: 'tp-right' });
    dlg.body.append(h('div', { class: 'tp' }, left, right));

    // the images of the two modes, at the analyzed size
    const rawCanvas = new OffscreenCanvas(W, H);
    rawCanvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw), W, H), 0, 0);
    let usedCanvas = null;
    if (used)
    {
        const d = new Uint8ClampedArray(4*n);
        const [lo, hi] = usedRange;
        const scalar = !color || kind === 'normal';
        for (let i = 0; i < n; ++i)
        {
            for (let k = 0; k < 3; ++k)
            {
                const v = used[3*i + (scalar ? 0 : k)];
                // (a color as it looks; a scalar's value as a gray level, linearly from lo to hi)
                d[4*i + k] = scalar ? Math.round(255*Math.min(1, Math.max(0, (v - lo)/(hi - lo)))) : enc8(v);
            }
            d[4*i + 3] = 255;
        }
        usedCanvas = new OffscreenCanvas(W, H);
        usedCanvas.getContext('2d').putImageData(new ImageData(d, W, H), 0, 0);
    }

    const draw = () =>
    {
        for (const [btn, m] of segButtons) btn.classList.toggle('active', m === mode);
        const dpr = window.devicePixelRatio || 1, k = Math.min(VIEW/W, VIEW/H);
        const cw = Math.round(W*k), ch = Math.round(H*k);
        canvas.style.width = `${cw}px`; canvas.style.height = `${ch}px`;
        canvas.width = Math.round(cw*dpr); canvas.height = Math.round(ch*dpr);
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        const src = mode === 'used' && usedCanvas ? usedCanvas : rawCanvas;
        if (!tiled) ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
        else for (let j = 0; j < 2; ++j) for (let i = 0; i < 2; ++i)
            ctx.drawImage(src, i*canvas.width/2, j*canvas.height/2, canvas.width/2, canvas.height/2);
        legend.textContent = mode !== 'used' ? (kind === 'normal' ? 'The normal map\'s colors: x in red, y in green, z in blue.' :
                                                 kind === 'height' ? 'Height: black is low, white is high.' :
                                                 b.procedural ? 'The pattern, 0 (black) to 1 (white).' : 'The image as stored.') :
                         kind === 'normal' ? `The slope of the surface: black 0°, white ${usedRange[1]}° (at Strength ${num(b.normalScale ?? 1)}).` :
                         color ? 'The parameter\'s color, as it is used (linear values, shown in sRGB).' :
                         `The parameter's value as a gray level: black ${num(usedRange[0])}, white ${num(usedRange[1])}.`;
    };
    draw();

    // ---- the statistics
    const rows = [];
    const row = (k, v) => rows.push(h('tr', {}, h('th', {}, k), h('td', {}, v)));
    const base = app.baseMerged, real = app.isRealSize?.() ?? false;
    const R = base?.bounds[MAT_OPENPBR] ? base.bounds[MAT_OPENPBR].getBoundingSphere(new Sphere()).radius : 1;
    const len = x => !Number.isFinite(x) ? '–' : real ? (x >= 1 ? `${num(x)} cm` : `${num(10*x)} mm`) : `${num(100*x/R)}% of the object's radius`;
    let frame = null;
    try { frame = base ? reliefFrame(base, b, app.textureFrame(), M.textureSize ?? 1, app.hasUV()) : null; } catch (e) { frame = null; }
    if (t)
    {
        const ext = (t.name.split('.').pop() || '').toUpperCase();
        row('Image', `${t.width} × ${t.height}, ${ext}${t.blob ? `, ${(t.blob.size/1048576).toFixed(2)} MB` : ''}`);
        row('Stored', t.forceSrgb ? 'a float image, stored as 8 bits per channel (sRGB-encoded)' : '8 bits per channel');
        const layers = app.textures.array ? app.textures.array.image.depth : 0;
        row('On the GPU', `${app.textures.layerSize} × ${app.textures.layerSize}, mipmapped (one layer of ${layers}: all the material's images ` +
                          'share one size)');
        if (kind === 'value')
            row('Read as', `${b.colorspace === 'srgb' || t.forceSrgb ? 'sRGB (decoded to linear)' : 'linear (raw)'}, ` +
                           `${{ rgb: 'RGB', lum: 'luminance', r: 'R', g: 'G', b: 'B', a: 'A' }[b.channel || (color ? 'rgb' : 'r')]}` +
                           `${b.invert ? ', inverted' : ''}${ccIsIdentity(b.cc) ? '' : ', color corrected'}`);
        else if (kind === 'normal') row('Read as', `a tangent-space normal map (${b.flipY ? 'DirectX: green flipped' : 'OpenGL: +y up'}), strength ${num(b.normalScale ?? 1)}`);
        else row('Read as', `a height map (a bump: its normal map is derived from the slopes), depth ${num(b.normalScale ?? 1)}`);
    }
    else
    {
        row('Pattern', `${PATTERNS[b.procedural.pattern]?.label ?? b.procedural.pattern}: ${PATTERNS[b.procedural.pattern]?.doc ?? ''}`);
        row('Space', b.space === 'uv' && app.hasUV() ? 'UV (2D)' : 'object (3D: the slice shown is z = its variation)');
    }
    if (frame)
    {
        const s = b.scale || [1, 1];
        if (frame.kind === 'pattern')
        {
            row('Tiling', `${num(s[0])} cells per ${frame.objectSpace ? '25 cm' : 'UV unit'}${(M.textureSize ?? 1) !== 1 ? ` (texture size ${num(M.textureSize)})` : ''}`);
            row('On the object', `a cell is ${len(frame.perUnit)}`);
        }
        else
        {
            row('Tiling', `${num(s[0])}${Math.abs(s[0] - s[1]) > 1e-6 ? ` × ${num(s[1])}` : ''} repeats per UV unit` +
                          `${b.rotation ? `, rotated ${num(b.rotation)}°` : ''}${frame.triplanar ? ', triplanar' : ''}` +
                          `${(M.textureSize ?? 1) !== 1 ? ` (texture size ${num(M.textureSize)})` : ''}`);
            row('On the object', `a repeat is ${len(frame.repeat)}, a texel ${len(frame.repeat/t.width)}`);
            if (kind === 'height')
            {
                // the relief's depth: the image's height range is BUMP_DEPTH x strength of a repeat
                let lo = 1, hi = 0;
                for (let i = 0; i < n; ++i) { const v = (raw[4*i] + raw[4*i + 1] + raw[4*i + 2])/765; if (v < lo) lo = v; if (v > hi) hi = v; }
                row('Relief', `${len((hi - lo)*BUMP_DEPTH*(b.normalScale ?? 1)*frame.repeat)} deep (the image's black to white is ` +
                              `${num(BUMP_DEPTH*(b.normalScale ?? 1))} of a repeat)`);
            }
        }
        if (kind === 'pattern-bump')
            row('Relief', `${len((b.normalScale ?? 1)/16*frame.perUnit)} high (strength/16 of a cell)`);
    }
    if (stats)
    {
        const fmt = s => `${num(s.min)} – ${num(s.max)}, mean ${num(s.mean)} (1% ${num(s.p01)}, 99% ${num(s.p99)})`;
        if (kind === 'normal') row('Slope', `mean ${num(stats.per[0].mean)}°, median ${num(stats.per[0].p50)}°, 99% ${num(stats.per[0].p99)}°, max ${num(stats.per[0].max)}°`);
        else if (stats.per.length === 3)
        {
            row('Values', 'the parameter\'s color: the texture\'s, after its channel, inversion and color correction, ' +
                          `times the color ${pv.map(num).join(', ')}, clamped to [${p.min ?? '–∞'}, ${p.max ?? '∞'}]`);
            row('Mean', h('span', {}, h('span', { class: 'tp-swatch', style: { background: `rgb(${stats.per.map(s => enc8(s.mean)).join(',')})` } }),
                          `${stats.per.map(s => num(s.mean)).join(', ')} (linear)`));
            for (const [k, s] of stats.per.entries()) row('RGB'[k], fmt(s));
            row('Luminance', fmt(stats.lum));
        }
        else
        {
            row('Values', `the parameter's value: the texture's, after its channel, inversion and color correction, times ${num(pv[0])}, ` +
                          `clamped to [${p.min ?? '–∞'}, ${p.max ?? '∞'}]`);
            row('Range', fmt(stats.per[0]));
        }
    }
    right.append(h('table', { class: 'tp-stats' }, rows));
    if (stats) right.append(histogram(used, n, stats.per.length === 3 && kind !== 'normal', usedRange));
}

// min, max, mean and percentiles of an array
function summary(a)
{
    const s = Float32Array.from(a).sort();
    let sum = 0;
    for (let i = 0; i < s.length; ++i) sum += s[i];
    const q = f => s[Math.min(s.length - 1, Math.max(0, Math.round(f*(s.length - 1))))];
    return { min: s[0], max: s[s.length - 1], mean: sum/s.length, p01: q(0.01), p50: q(0.5), p99: q(0.99) };
}

// The histogram of the values over [lo, hi] (128 bins; the channels of a color as three outlines)
function histogram(used, n, rgb, [lo, hi])
{
    const B = 128, w = 300, ht = 72, dpr = window.devicePixelRatio || 1;
    const c = h('canvas', { class: 'tp-hist', style: { width: `${w}px`, height: `${ht}px` } });
    c.width = w*dpr; c.height = ht*dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    const chans = rgb ? [0, 1, 2] : [0];
    const counts = chans.map(k =>
    {
        const hist = new Float32Array(B);
        for (let i = 0; i < n; ++i)
        {
            const x = (used[3*i + k] - lo)/(hi - lo);
            hist[Math.min(B - 1, Math.max(0, Math.floor(x*B)))]++;
        }
        return hist;
    });
    // (the scale: the second-highest bin, so that a spike at 0 or 1 doesn't flatten the rest)
    const all = counts.flatMap(x => [...x]).sort((a, b) => b - a);
    const top = Math.max(all[Math.min(all.length - 1, 1)], 1);
    ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(0, 0, w, ht);
    const colors = rgb ? ['rgba(255,90,90,0.9)', 'rgba(90,220,90,0.9)', 'rgba(110,150,255,0.9)'] : ['rgba(220,226,232,0.9)'];
    counts.forEach((hist, k) =>
    {
        ctx.beginPath();
        ctx.moveTo(0, ht);
        for (let i = 0; i < B; ++i) { const y = ht - 2 - (ht - 6)*Math.min(1, hist[i]/top); ctx.lineTo(i*w/B, y); ctx.lineTo((i + 1)*w/B, y); }
        ctx.lineTo(w, ht);
        if (!rgb) { ctx.fillStyle = 'rgba(220,226,232,0.35)'; ctx.fill(); }
        ctx.strokeStyle = colors[k]; ctx.lineWidth = 1; ctx.stroke();
    });
    return h('div', { class: 'tp-histbox' }, c, h('div', { class: 'tp-axis' }, h('span', {}, num(lo)), h('span', {}, num((lo + hi)/2)), h('span', {}, num(hi))));
}
