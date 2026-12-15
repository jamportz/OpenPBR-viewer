// Material tab: the OpenPBR parameters grouped by layer, each with an optional texture binding: an image, or a
// procedural pattern (glsl/openpbr/procedural.glsl).

import { PARAMS, SECTIONS, PARAM_BY_NAME } from '../openpbr/schema.js';
import { DOCS } from '../openpbr/docs.js';
import { CC_DEFAULTS, PATTERNS, PROCEDURAL_DEFAULTS, SCALED_PARAMS } from '../render/textures.js';
import { proceduralThumb } from '../render/procedural.js';
import { DISPLACE_DEFAULTS, DISPLACE_DETAIL, detailEdgeLength } from '../render/displace.js';
import { h, slider, colorControl, toggle, select, field, section, button, pickFiles, toast, popupMenu, icon } from './controls.js';
import { openTexturePreview } from './texture_preview.js';

const SECTION_WEIGHT = {
    specular: 'specular_weight', transmission: 'transmission_weight', subsurface: 'subsurface_weight', coat: 'coat_weight',
    fuzz: 'fuzz_weight', thin_film: 'thin_film_weight', emission: 'emission_weight',
};

const IMAGE_ACCEPT = 'image/*,.exr,.hdr,.tga,.tif,.tiff';
const DRAG_BINDING = 'application/x-openpbr-binding'; // (a texture dragged from the Textures section: its parameter)

// A parameter's label with its layer's (the labels are per section: "Weight" is the coat's weight in the Coat section)
function paramTitle(p)
{
    const s = SECTIONS.find(x => x.id === p.section);
    if (!s || p.section === 'geometry') return p.label;
    return `${s.label} ${/^[A-Z][a-z]/.test(p.label) ? p.label[0].toLowerCase() + p.label.slice(1) : p.label}`;
}

function isDefault(p, v)
{
    if (Array.isArray(p.default)) return p.default.every((x, i) => Math.abs(x - v[i]) < 1e-6);
    return p.default === v;
}

export class MaterialPanel
{
    constructor(app)
    {
        this.app = app;
        this.controls = {};
        this.rows = {};
        this.sections = {};
        this.editors = {};
        this.procThumbs = new WeakMap();
        this.el = h('div');
        this.build();
    }

    get material() { return this.app.state.material; }

    build()
    {
        const nameInput = h('input', { class: 'mat-name', type: 'text', spellcheck: 'false', title: 'Material name' });
        nameInput.addEventListener('change', () => { this.material.name = nameInput.value.trim() || 'Material'; this.app.onMaterialNameChanged(); });
        nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') nameInput.blur(); e.stopPropagation(); });
        this.nameInput = nameInput;
        this.subline = h('div', { class: 'mat-sub' });
        this.warnBox = h('div', { class: 'warnings', style: { display: 'none' } });
        const header = h('div', { class: 'mat-header' },
            h('div', { class: 'row1' }, nameInput,
                button('', () => this.app.openLibrary(), { cls: 'icon ghost', iconName: 'library', title: 'Material library (L)' }),
                button('', () => this.app.resetMaterial(), { cls: 'icon ghost', iconName: 'undo', title: 'Reset to the OpenPBR defaults' })),
            this.subline, this.warnBox);
        this.el.append(header);
        this.buildTexturesSection();

        for (const s of SECTIONS)
        {
            const sec = section(s.label, { open: s.id === 'base' || s.id === 'specular' });
            this.sections[s.id] = sec;
            sec.summary.append(this.codeButton(s.id));
            for (const p of PARAMS.filter(q => q.section === s.id))
                this.buildRow(p, sec.body);
            this.el.append(sec.el);
        }
        this.el.append(h('div', { class: 'hint', style: { padding: '8px 12px' } },
            'Double-click a label to reset it. Click ', h('b', {}, '+'), ' to texture a parameter with an image or a procedural ',
            'pattern (or drop an image on it). Colors are linear Rec.709.'));
    }

    // A section's </> button: the shader code that implements it, explained (src/ui/code_view.js)
    codeButton(topic)
    {
        const b = h('button', { class: 'sum-code', title: 'The shader code that implements this, explained' }, icon('code'));
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); this.app.showCode({ topic }); });
        return b;
    }

    buildRow(p, container)
    {
        const set = v => { this.material.params[p.name] = v; this.app.onParamChanged(p.name); this.paintRow(p); };
        let ctl;
        if (p.type === 'float')
        {
            const unit = p.unit === 'length' ? '' : (p.unit ? ` (${p.unit})` : '');
            ctl = slider({ min: p.min, max: p.max, softMin: p.softMin, softMax: p.softMax, log: p.log, value: this.material.params[p.name],
                           step: p.name.includes('abbe') ? 0.1 : undefined, onInput: set });
            ctl.unit = unit;
        }
        else if (p.type === 'color' || p.type === 'vector')
            ctl = colorControl({ value: this.material.params[p.name], min: p.min, max: p.max, onInput: set });
        else if (p.type === 'bool')
            ctl = toggle({ value: this.material.params[p.name], onChange: set });
        else
        {
            const info = h('span', { class: 'hint', style: { margin: 0 } }, 'none');
            ctl = { el: h('div', { class: 'ctl' }, info), set() {}, info };
        }
        const slot = p.type === 'bool' ? h('span', { class: 'texslot-spacer' }) : this.textureSlot(p);
        let label = p.label + (p.unit && p.unit !== 'length' ? ` (${p.unit})` : '');
        const doc = (DOCS[p.name] || '') + `\n\n${p.name}` + (p.since ? ` (OpenPBR ${p.since})` : '') +
                    '\nRight-click: the lines of the shader code that use it';
        const f = field(label, ctl, slot, doc);
        f.label.addEventListener('contextmenu', e => { e.preventDefault(); this.app.showCode({ topic: p.section, param: p.name }); });
        f.label.addEventListener('dblclick', () =>
        {
            if (p.type === 'normal') return;
            // (a textured parameter multiplies its texture: reset to 1, the texture as it is, unless the parameter has
            // physical units, see SCALED_PARAMS)
            const mult = this.multiplies(p) && !SCALED_PARAMS.includes(p.name);
            const d = mult ? (Array.isArray(p.default) ? [1, 1, 1] : 1) : Array.isArray(p.default) ? p.default.slice() : p.default;
            this.material.params[p.name] = d;
            ctl.set(d);
            this.app.onParamChanged(p.name);
            this.paintRow(p);
        });
        const editor = h('div', { class: 'binding', style: { display: 'none' } });
        container.append(f.row, editor);
        this.controls[p.name] = ctl;
        this.rows[p.name] = { row: f.row, label: f.label, slot, editor };
    }

    textureSlot(p)
    {
        const slot = h('button', { class: 'texslot', title: 'Texture…' }, '+');
        slot.addEventListener('click', () =>
        {
            const b = this.binding(p.name);
            if (b) this.toggleEditor(p.name);
            else this.sourceMenu(slot, p.name);
        });
        slot.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); slot.classList.add('dragover'); });
        slot.addEventListener('dragleave', () => slot.classList.remove('dragover'));
        slot.addEventListener('drop', async e =>
        {
            e.preventDefault(); e.stopPropagation();
            slot.classList.remove('dragover');
            document.body.classList.remove('dragging');
            // (one of the material's textures, dragged from the Textures section; or an image file)
            const from = e.dataTransfer.getData(DRAG_BINDING);
            if (from) { await this.app.bindExistingTexture(p.name, from); return; }
            const f = [...e.dataTransfer.files][0];
            if (f) await this.app.bindTextureFile(p.name, f);
        });
        return slot;
    }

    // What can texture a parameter: an image file, one of the material's own textures (the image or the pattern of
    // another parameter, placed as it is there, so that the two stay in register), or one of the procedural patterns
    sourceMenu(anchor, name)
    {
        const normal = PARAM_BY_NAME[name].type === 'normal';
        const pickImage = async () =>
        {
            const files = await pickFiles({ accept: IMAGE_ACCEPT, multiple: false });
            if (files.length) await this.app.bindTextureFile(name, files[0]);
        };
        const items = [{ label: 'Image file…', title: normal ? 'A normal map, or a height map (bump)' : 'Or drop an image on the + button', onClick: pickImage }];
        const own = this.material.bindings.filter(b => b.param !== name && PARAM_BY_NAME[b.param]);
        if (own.length) items.push('-', { header: 'This material\'s textures' });
        for (const b of own)
        {
            const from = PARAM_BY_NAME[b.param];
            const asBump = normal && !b.procedural && !(from.type === 'normal' && !b.bump);
            items.push({ label: `${paramTitle(from)}: ${this.bindingName(b)}`, icon: this.thumbOf(b),
                         title: `The ${b.procedural ? 'pattern' : 'image'} of ${paramTitle(from)}, placed as it is there, so that the two stay in register` +
                                (asBump ? ' (its luminance as a height map: a bump)' : !normal && !b.procedural && from.type === 'color' &&
                                          PARAM_BY_NAME[name].type !== 'color' ? ' (its luminance)' : '') +
                                '.\nOr drag a texture from the Textures section onto the + button.',
                         onClick: () => this.app.bindExistingTexture(name, b.param) });
        }
        items.push('-', { header: 'Patterns' });
        for (const [key, P] of Object.entries(PATTERNS))
            items.push({ label: P.label + (normal ? ' (bump)' : ''), title: P.doc, icon: proceduralThumb({ procedural: { pattern: key } }),
                         onClick: () => this.app.bindProcedural(name, key) });
        popupMenu(anchor, items);
    }

    binding(name) { return this.material.bindings.find(b => b.param === name); }

    // A binding's name, and its thumbnail (an image's, or its pattern's, recomputed at most every 100 ms while it's edited)
    bindingName(b)
    {
        if (b.procedural) return `${PATTERNS[b.procedural.pattern]?.label ?? b.procedural.pattern} pattern`;
        const t = this.app.textures.textures.get(b.texture);
        return t ? t.name : '(missing image)';
    }
    thumbOf(b)
    {
        if (!b.procedural) { const t = this.app.textures.textures.get(b.texture); return t ? t.thumb : null; }
        let e = this.procThumbs.get(b);
        if (!e) this.procThumbs.set(b, e = { url: proceduralThumb(b), timer: 0 });
        else if (!e.timer)
            e.timer = setTimeout(() =>
            {
                e.timer = 0;
                const url = proceduralThumb(b);
                if (url === e.url) return;
                e.url = url;
                const r = this.rows[b.param];
                if (r && r.thumb) r.thumb.src = url;
                this.paintRow(PARAM_BY_NAME[b.param]);
                this.paintTextures();
            }, 100);
        return e.url;
    }

    toggleEditor(name, show)
    {
        const ed = this.rows[name].editor;
        const vis = show ?? ed.style.display === 'none';
        ed.style.display = vis ? '' : 'none';
        if (vis) this.buildEditor(name);
    }

    // The "Textures" section: the material's textures at a glance, and the controls that act on all of them
    buildTexturesSection()
    {
        const sec = section('Textures', { open: true });
        sec.summary.append(this.codeButton('textures'));
        const strip = h('div', { class: 'tex-strip' });
        const size = slider({ geometric: true, min: 1/256, max: 256, softMin: 1/16, softMax: 16, value: 1,
                              onInput: v => { this.material.textureSize = v; this.app.onTexturePlacementChanged(); } });
        const sizeF = field('Size', size, null,
            'Makes all the textures of the material larger (> 1) or smaller (< 1), keeping their placements relative to ' +
            'each other. Saved in the MaterialX export (in each texture\'s place2d). Double-click to reset.\n\n' +
            'On every model, textures are shown at the same size relative to the object as on the shader ball, which the ' +
            'library materials are made for.');
        sizeF.label.addEventListener('dblclick', () => { this.material.textureSize = 1; size.set(1); this.app.onTexturePlacementChanged(); });
        const link = toggle({ value: true, onChange: v => { this.material.linkedPlacement = v; } });
        const linkF = field('Place together', link, null,
            'Edit the placement of all the textures together: changing the tiling, offset, rotation or projection of one ' +
            'texture changes the others alike (tilings in proportion, so a detail map keeps its finer tiling).');
        sec.body.append(strip, sizeF.row, linkF.row);
        this.el.append(sec.el);
        this.tex = { sec, strip, size, link };
    }

    paintTextures()
    {
        const m = this.material, T = this.tex;
        T.sec.el.style.display = m.bindings.length ? '' : 'none';
        T.size.set(m.textureSize ?? 1);
        T.link.set(m.linkedPlacement !== false);
        T.strip.innerHTML = '';
        // (a label shared by two of the textured parameters, such as two layers' Weight, is given its layer)
        const labels = m.bindings.map(b => PARAM_BY_NAME[b.param]?.label);
        for (const b of m.bindings)
        {
            const p = PARAM_BY_NAME[b.param];
            if (!p) continue;
            const url = this.thumbOf(b);
            const short = labels.filter(l => l === p.label).length > 1 ? paramTitle(p) : p.label;
            const btn = h('button', { class: 'tex-thumb' + (b.enabled === false ? ' off' : ''), draggable: 'true',
                                      title: `${paramTitle(p)}: ${this.bindingName(b)}\nClick to edit; right-click to preview; drag onto another parameter's + button to use it there too` },
                          url ? h('img', { src: url, alt: '' }) : null, h('span', {}, short));
            btn.addEventListener('dragstart', e => { e.dataTransfer.setData(DRAG_BINDING, b.param); e.dataTransfer.effectAllowed = 'copy'; });
            btn.addEventListener('contextmenu', e => { e.preventDefault(); openTexturePreview(this.app, p.name, paramTitle(p)); });
            btn.addEventListener('click', () =>
            {
                const sec = this.sections[p.section];
                if (sec) sec.el.open = true;
                this.toggleEditor(p.name, true);
                this.rows[p.name].row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            });
            T.strip.append(btn);
        }
    }

    buildEditor(name)
    {
        const p = PARAM_BY_NAME[name];
        const ed = this.rows[name].editor;
        const b = this.binding(name);
        ed.innerHTML = '';
        if (!b) { ed.style.display = 'none'; return; }
        if (b.procedural) { this.proceduralEditor(ed, b, name); return; }
        const t = this.app.textures.textures.get(b.texture);
        const changed = () => this.app.onBindingChanged(name);
        const normal = p.type === 'normal';
        const replace = button('', () => this.sourceMenu(replace, name),
                               { cls: 'small', iconName: 'open', title: 'Replace: an image file, another of the material\'s textures, or a pattern' });
        const preview = () => openTexturePreview(this.app, name, paramTitle(p));
        const head = h('div', { class: 'bhead' },
            t ? h('img', { src: t.thumb, alt: '', class: 'zoomable', title: 'Preview, with statistics', onclick: preview }) : null,
            h('div', { class: 'fname' }, t ? t.name : '(missing image)', h('small', {}, t ? `${t.width}×${t.height}${t.forceSrgb ? ', float' : ''}` : '')),
            t ? button('', preview, { cls: 'small', iconName: 'zoom', title: 'Preview the texture, as stored and as used, with its statistics' }) : null,
            replace,
            button('', () => this.app.removeBinding(name), { cls: 'small', iconName: 'trash', title: 'Remove texture' }));
        ed.append(head);

        const en = toggle({ value: b.enabled !== false, onChange: v => { b.enabled = v; changed(); this.paintTextures(); } });
        ed.append(field('Enabled', en).row);
        if (!normal)
        {
            const chans = [['RGB', 'rgb'], ['R', 'r'], ['G', 'g'], ['B', 'b'], ['A', 'a'], ['Luminance', 'lum']];
            ed.append(field('Channel', select({ options: chans, value: b.channel, onChange: v => { b.channel = v; changed(); } })).row);
            ed.append(field('Color space', select({ options: [['sRGB', 'srgb'], ['Linear / raw', 'linear']], value: b.colorspace,
                                                     onChange: v => { b.colorspace = v; changed(); } })).row);
            ed.append(field('Invert', toggle({ value: b.invert, onChange: v => { b.invert = v; changed(); } }), null,
                            'Use 1 - the value (e.g. a gloss map as roughness). Applied before the color correction.').row);
            ed.append(this.colorCorrection(b, p, changed));
        }
        else
        {
            ed.append(field('Image', select({ options: [['Normal map', 'normal'], ['Height map (bump)', 'height']], value: b.bump ? 'height' : 'normal',
                                              onChange: async v => { b.bump = v === 'height'; await this.app.onBindingImageChanged(name); this.buildEditor(name); } }), null,
                            'Normal map: a tangent-space normal map (OpenGL convention, +y up, unless Flip green is on).\n' +
                            'Height map: a bump map; the normal is derived from the slopes of the height (the image\'s mean of R, G and B).').row);
            const strength = slider({ min: 0, max: 32, softMax: 4, value: b.normalScale ?? 1, onInput: v => { b.normalScale = v; changed(); } });
            ed.append(field(b.bump ? 'Depth' : 'Strength', strength, null, b.bump ?
                'The depth of the relief: at 1, the image\'s range from black to white is a relief 1/16 of the size of one ' +
                'repeat of the texture deep (MaterialX <heighttonormal> scale 1).' :
                'Scales the slopes of the normal map (MaterialX <normalmap> scale).').row);
            if (!b.bump) ed.append(field('Flip green (DX)', toggle({ value: b.flipY, onChange: v => { b.flipY = v; changed(); } }), null,
                                         'For DirectX-convention normal maps (+y down)').row);
            this.displacementControls(ed, b, name);
        }
        this.placementControls(ed, b, name);
    }

    // Displacement (of geometry_normal's relief; see displace.js): the relief made into geometry
    displacementControls(ed, b, name)
    {
        if (name !== 'geometry_normal') return;
        const D = { ...DISPLACE_DEFAULTS, ...b.displace };
        const changed = () => { b.displace = { ...D }; this.app.onBindingChanged(name); };
        ed.append(h('div', { class: 'subhead' }, 'Displacement'));
        ed.append(field('Displace', toggle({ value: D.on, onChange: v => { D.on = v; changed(); this.buildEditor(name); } }), null,
            'Make the relief geometry: the object\'s mesh is subdivided and each vertex moved along its normal by the height of ' +
            'the relief there, so that it has its own silhouette, shadows and occlusion, where a bump only tilts the shading ' +
            'normal. It\'s computed in the background, with its progress at the bottom left of the view: refining the mesh ' +
            'takes a second or two for a million triangles (after a pause in the changes), and a change of the Height or of ' +
            'the Strength only moves the vertices of the refined mesh (a fraction of a second). The relief finer than the ' +
            'mesh (pores, grain) still shades, as the bump did: the shading has the slopes of the whole relief, the ' +
            'geometry the part of it that its triangles resolve.').row);
        if (!D.on) return;
        ed.append(field('Height', slider({ min: 0, max: 16, softMax: 4, value: D.height, onInput: v => { D.height = v; changed(); } }), null,
            'The height of the displacement relative to the relief that the bump shows: at 1, the displaced surface has the ' +
            'slopes the bump gave the shading (a normal map is integrated into the height field whose slopes it gives), so ' +
            'the Strength (or Depth) above scales it too. The mean height is 0, so the surface stays in place on average.').row);
        // (each level's edge length, for triangles of equal size; a texture's texels may set a longer one)
        const count = n => n >= 1e6 ? `${+(n/1e6).toPrecision(3)}M` : `${+(n/1e3).toPrecision(3)}k`;
        const base = this.app.baseMerged;
        ed.append(field('Detail', select({ options: Object.entries(DISPLACE_DETAIL).map(([k, n]) =>
                                               [`${k[0].toUpperCase()}${k.slice(1)} · ${count(n)} · ${this.app.lengthText(detailEdgeLength(base, k), true)}`, k]),
                                           value: D.detail, onChange: v => { D.detail = v; changed(); } }), null,
            'The most triangles of the displaced object (each level gives its count and its edge length), an absolute ' +
            'resolution, not a level of subdivision. The mesh is ' +
            'refined until its edges are about the length this budget allows (the large triangles split more than the small ' +
            'ones), but no shorter than the texture\'s texels (or 1/256 of a pattern\'s cell), so the relief is resolved alike ' +
            'on every model: a subdivision level multiplies each triangle by 4, too many on a dense scan, too few on a ' +
            'low-poly model. The status below gives the equivalent number of levels. More triangles resolve finer relief, ' +
            'and take longer to displace and to render.').row);
        this.dispStatusEl = h('div', { class: 'hint' });
        this.dispCount = count;
        ed.append(this.dispStatusEl);
        this.paintDisplacement();
    }

    // The progress or result of the displacement (App.dispStatus)
    paintDisplacement()
    {
        const el = this.dispStatusEl;
        if (!el || !el.isConnected) return;
        const s = this.app.dispStatus;
        if (!s) { el.textContent = ''; return; }
        if (s.error) { el.textContent = `Displacement failed: ${s.error}`; return; }
        const progress = s.stage === 'waiting' ? 'displacing…' : `displacing: ${s.stage} (${Math.round(100*(s.progress || 0))}%)`;
        if (!s.triangles) { el.textContent = progress[0].toUpperCase() + progress.slice(1); return; }
        // (the result, or the last one while the next is computed)
        const levels = Math.log(s.triangles/s.baseTriangles)/Math.log(4);
        el.textContent = `${this.dispCount(s.triangles)} triangles (about ${Math.max(levels, 0).toFixed(1)} levels of subdivision of the ` +
                         `model's ${this.dispCount(s.baseTriangles)}), edges ${s.edges}; the relief is ${s.relief}` +
                         (s.busy ? `; ${progress}` : s.bvh ? (s.refit ? '; updating the BVH…' : '; building the BVH…') :
                          ` (${(s.ms/1000).toFixed(1)} s)${s.upgrading ? '; optimizing the BVH in the background' : ''}`);
    }

    // The editor of a procedural binding (glsl/openpbr/procedural.glsl): the pattern and its parameters, the two values
    // it mixes between (or, for a normal, the strength of the bump), and its placement: in object space (a 3D pattern of
    // the position on the object: no UVs needed, no seams, no stretching) or in UV space.
    proceduralEditor(ed, b, name)
    {
        const p = PARAM_BY_NAME[name];
        const pr = b.procedural = { ...PROCEDURAL_DEFAULTS, ...b.procedural };
        const normal = p.type === 'normal', color = p.type === 'color' || p.type === 'vector';
        const changed = () => this.app.onBindingChanged(name);
        const rebuild = () => { changed(); this.buildEditor(name); };
        const preview = () => openTexturePreview(this.app, name, paramTitle(p));
        const img = h('img', { src: this.thumbOf(b), alt: '', class: 'zoomable', title: 'Preview, with statistics', onclick: preview });
        this.rows[name].thumb = img;
        const replace = button('', () => this.sourceMenu(replace, name),
                               { cls: 'small', iconName: 'open', title: 'Replace: an image file, another of the material\'s textures, or a pattern' });
        ed.append(h('div', { class: 'bhead' }, img,
            h('div', { class: 'fname' }, this.bindingName(b), h('small', {}, 'procedural' + (normal ? ' bump' : ''))),
            button('', preview, { cls: 'small', iconName: 'zoom', title: 'Preview the pattern, with its statistics' }),
            replace,
            button('', () => this.app.removeBinding(name), { cls: 'small', iconName: 'trash', title: 'Remove the pattern' })));
        ed.append(field('Enabled', toggle({ value: b.enabled !== false, onChange: v => { b.enabled = v; changed(); this.paintTextures(); } })).row);
        ed.append(field('Pattern', select({ options: Object.entries(PATTERNS).map(([k, P]) => [P.label, k]), value: pr.pattern, onChange: v =>
        {
            // (the tiling keeps its ratio to the pattern's default: its features keep their size relative to the default's)
            const f = PATTERNS[v].scale/(PATTERNS[pr.pattern]?.scale ?? PATTERNS[v].scale);
            b.scale = (b.scale || [1, 1]).map(x => x*f);
            // (the patterns' own defaults follow, for the parameters left at their defaults)
            const was = { ...PROCEDURAL_DEFAULTS, ...PATTERNS[pr.pattern]?.params }, next = { ...PROCEDURAL_DEFAULTS, ...PATTERNS[v].params };
            for (const k of Object.keys(next)) if (k !== 'pattern' && !k.startsWith('color') && pr[k] === was[k]) pr[k] = next[k];
            pr.pattern = v;
            rebuild();
        } })).row);
        ed.append(h('div', { class: 'hint' }, PATTERNS[pr.pattern]?.doc ?? ''));

        const num = (key, label, opts, tip) =>
        {
            const c = slider({ ...opts, value: pr[key], onInput: v => { pr[key] = v; changed(); } });
            const f = field(label, c, null, tip + '\n\nDouble-click to reset.');
            f.label.addEventListener('dblclick', () => { pr[key] = { ...PROCEDURAL_DEFAULTS, ...PATTERNS[pr.pattern]?.params }[key]; c.set(pr[key]); changed(); });
            ed.append(f.row);
        };
        if (pr.pattern === 'noise' || pr.pattern === 'marble')
        {
            num('octaves', 'Octaves', { min: 1, max: 8, step: 1 }, 'The number of layers of noise, each finer than the one before: more octaves add finer detail (MaterialX fractal3d octaves).');
            num('lacunarity', 'Lacunarity', { min: 1, max: 8, softMax: 4 }, 'How much finer each octave is than the one before (fractal3d lacunarity).');
            num('diminish', 'Diminish', { min: 0, max: 1 }, 'How much weaker each octave is than the one before (fractal3d diminish): lower is smoother.');
            if (pr.pattern === 'noise')
                num('amplitude', 'Contrast', { min: 0, max: 16, softMax: 2 }, 'The strength of the noise (fractal3d amplitude): at 0, an even mix of the two values; larger values reach them more often (the noise is clipped to [0, 1]).');
            else
                num('amplitude', 'Turbulence', { min: 0, max: 16, softMax: 4 }, 'How far the noise bends the veins, in periods of the veins.');
        }
        if (pr.pattern === 'cells' || pr.pattern === 'tiles' || pr.pattern === 'cracks')
            num('jitter', 'Jitter', { min: 0, max: 1 }, 'How randomly the points of the cells are placed: 0 is a regular grid of cubes, 1 fully random (MaterialX worleynoise3d jitter).');
        if (pr.pattern === 'cracks')
            num('width', 'Width', { min: 0, max: 1, softMax: 0.3, log: true }, 'The width of the cracks, in cells (where the distances to the two nearest points differ by less than this).');
        if (pr.pattern !== 'checker')
            num('seed', 'Variation', { min: 0, max: 1000, softMax: 100, step: 1 }, 'Another pattern of the same kind (the slice of the 3D pattern further along z): so that two parameters with the same pattern don\'t follow each other.');

        if (!normal)
        {
            const scaled = SCALED_PARAMS.includes(name);
            const tip = i => `The ${color ? 'color' : 'value'} where the pattern is ${i}: the pattern mixes from the first to the second ` +
                              `(MaterialX mix). It multiplies the parameter's value` + (scaled ? '.' : ', which binding the pattern set to 1.');
            for (const [i, key] of [[0, 'color1'], [1, 'color2']])
            {
                const label = `${color ? 'Color' : 'Value'} ${i ? 'at 1' : 'at 0'}`;
                const v = pr[key];
                const c = color ? colorControl({ value: Array.isArray(v) ? v.slice() : [v, v, v], min: 0, max: p.max, onInput: x => { pr[key] = x; changed(); } }) :
                    slider({ ...(scaled ? { min: 0, max: 1e3, softMax: 2 } : { min: Math.min(p.min ?? 0, 0), max: p.max ?? 1e3, softMin: p.softMin ?? p.min ?? 0, softMax: p.softMax ?? p.max ?? 1 }),
                             value: Array.isArray(v) ? v[0] : v, onInput: x => { pr[key] = x; changed(); } });
                ed.append(field(label, c, null, tip(i)).row);
            }
            ed.append(field('Invert', toggle({ value: !!b.invert, onChange: v => { b.invert = v; changed(); } }), null, 'Use 1 - the pattern (swaps the two values).').row);
        }
        else
        {
            const c = slider({ min: 0, max: 64, softMax: 4, value: b.normalScale ?? 1, onInput: v => { b.normalScale = v; changed(); } });
            ed.append(field('Strength', c, null, 'The pattern is a height (a bump map): the normal follows its slopes. At strength 1, its range from 0 ' +
                            'to 1 is a relief 1/16 of a cell high (MaterialX <heighttonormal> scale 1).').row);
            ed.append(field('Invert', toggle({ value: !!b.invert, onChange: v => { b.invert = v; changed(); } }), null, 'Swaps bumps and dents (the height is 1 - the pattern).').row);
            this.displacementControls(ed, b, name);
        }

        ed.append(h('div', { class: 'subhead' }, 'Placement'));
        const noUV = !this.app.hasUV();
        const objectSpace = b.space !== 'uv' || noUV;
        ed.append(field('Space', select({ options: [['Object (3D)', 'object'], ['UV', 'uv']], value: objectSpace ? 'object' : 'uv', onChange: v => { b.space = v; rebuild(); } }), null,
                        'Object: a 3D pattern of the position on the object (in the object\'s frame, so it moves with it), as if carved from a ' +
                        'solid block: it needs no UVs, and has no seams or stretching. UV: a 2D pattern of the texture coordinates, like an image.').row);
        if (noUV) ed.append(h('div', { class: 'hint' }, 'This model has no UVs: patterns are in object space.'));
        b.scale = (b.scale || [1, 1]).slice(); b.offset = (b.offset || [0, 0]).slice();
        const tilingTip = objectSpace ?
            'Cells (or periods) of the pattern per 25 cm, as a texture\'s repeats per UV unit on the shader ball, where a UV unit ' +
            'spans 25 cm (on models without a real size, relative to the object\'s size as on the ball). Larger values make it finer.' :
            'Cells (or periods) of the pattern per unit of the texture coordinates. Larger values make it finer.';
        ed.append(field('Tiling', slider({ geometric: true, min: 1e-3, max: 1e4, softMin: 0.1, softMax: 100, value: b.scale[0],
                                           onInput: v => { b.scale = [v, b.scale[1]*v/b.scale[0]]; changed(); } }), null, tilingTip).row);
        const axes = objectSpace ? ['X', 'Y'] : ['U', 'V'];
        for (const i of [0, 1])
            ed.append(field(`Offset ${axes[i]}`, slider({ min: -1e4, max: 1e4, softMin: -1, softMax: 1, value: b.offset[i], onInput: v => { b.offset[i] = v; changed(); } }),
                            null, 'Shifts the pattern, in cells').row);
        if (!objectSpace)
            ed.append(field('Rotation (°)', slider({ min: -360, max: 360, softMin: -180, softMax: 180, step: 1, value: b.rotation || 0,
                                                     onInput: v => { b.rotation = v; changed(); } })).row);
    }

    // Tiling, offset, rotation and projection. With "Place together" on, a change applies to every texture.
    placementControls(ed, b, name)
    {
        const linked = () => this.material.linkedPlacement !== false;
        const others = () => linked() ? this.material.bindings.filter(o => o !== b && !o.procedural) : []; // (patterns are placed on their own)
        const changed = () =>
        {
            this.app.onBindingChanged(name);
            if (linked()) for (const o of others()) if (this.rows[o.param] && this.rows[o.param].editor.style.display !== 'none') this.buildEditor(o.param);
        };
        b.scale = (b.scale || [1, 1]).slice(); b.offset = (b.offset || [0, 0]).slice();
        const setTiling = (u, v) =>
        {
            const fu = u/b.scale[0], fv = v/b.scale[1];
            b.scale = [u, v];
            for (const o of others()) o.scale = [o.scale[0]*fu, o.scale[1]*fv];
            changed();
        };
        const noUV = !this.app.hasUV();
        const triplanar = b.triplanar || noUV;
        ed.append(h('div', { class: 'subhead' }, 'Placement'));
        ed.append(field('Triplanar', toggle({ value: triplanar, onChange: v =>
        {
            b.triplanar = v;
            for (const o of others()) o.triplanar = v;
            changed(); this.buildEditor(name);
        } }), null, 'Project the texture along the three axes of the object, blended by the normal (for models without UVs)').row);
        if (noUV) ed.append(h('div', { class: 'hint' }, 'This model has no UVs: textures use triplanar projection.'));
        if (triplanar)
            ed.append(field('Blend sharpness', slider({ min: 1, softMax: 16, value: b.triplanarSharpness ?? 4, onInput: v =>
            {
                b.triplanarSharpness = v;
                for (const o of others()) o.triplanarSharpness = v;
                changed();
            } })).row);
        const tilingTip = 'Repeats of the texture per unit of the texture coordinates (on the shader ball, a UV unit spans ' +
                          'about 25 cm on a 7.5 cm sphere). Larger values make the texture smaller.';
        const tilingOpts = { geometric: true, min: 1e-3, max: 1e4, softMin: 0.1, softMax: 40 };
        const uvLinked = b.tilingLinked ?? (Math.abs(b.scale[0] - b.scale[1]) < 1e-6);
        const linkBtn = button('', () => { b.tilingLinked = !uvLinked; this.buildEditor(name); },
                               { cls: 'small icon ghost', iconName: uvLinked ? 'link' : 'unlink',
                                 title: uvLinked ? 'U and V are linked (click to set them separately)' : 'Link U and V' });
        if (uvLinked)
        {
            // one slider: scales both directions by the same factor (keeping their ratio)
            ed.append(field('Tiling', slider({ ...tilingOpts, value: b.scale[0], onInput: v => setTiling(v, b.scale[1]*v/b.scale[0]) }), linkBtn, tilingTip).row);
        }
        else
        {
            ed.append(field('Tiling U', slider({ ...tilingOpts, value: b.scale[0], onInput: v => setTiling(v, b.scale[1]) }), linkBtn, tilingTip).row);
            ed.append(field('Tiling V', slider({ ...tilingOpts, value: b.scale[1], onInput: v => setTiling(b.scale[0], v) }), null, tilingTip).row);
        }
        const offs = [0, 1].map(i => slider({ min: -1e4, max: 1e4, softMin: -1, softMax: 1, value: b.offset[i], onInput: v =>
        {
            const d = v - b.offset[i];
            b.offset[i] = v;
            for (const o of others()) { o.offset = (o.offset || [0, 0]).slice(); o.offset[i] += d; }
            changed();
        } }));
        ed.append(field('Offset U', offs[0], null, 'Shifts the texture, in repeats').row);
        ed.append(field('Offset V', offs[1], null, 'Shifts the texture, in repeats').row);
        ed.append(field('Rotation (°)', slider({ min: -360, max: 360, softMin: -180, softMax: 180, step: 1, value: b.rotation || 0, onInput: v =>
        {
            const d = v - (b.rotation || 0);
            b.rotation = v;
            for (const o of others()) o.rotation = (o.rotation || 0) + d;
            changed();
        } })).row);
    }

    // Color correction of a texture (MaterialX <colorcorrect>, see openpbr_colorcorrect in glsl/openpbr/material.glsl):
    // exposure, contrast and (for colors) saturation in the editor, the rest (hue, gamma, lift, gain and the contrast's
    // pivot) in a rollout. Saturation and hue apply to colors only: a scalar texture's value has none.
    colorCorrection(b, p, changed)
    {
        const color = p.type === 'color' || p.type === 'vector';
        b.cc = { ...CC_DEFAULTS, ...(b.cc || {}) };
        const out = h('div');
        const ctls = {};
        const order = '\n\nThe steps apply in the order of MaterialX colorcorrect: hue, saturation, gamma, lift, gain, contrast, ' +
                      'exposure. Double-click to reset.';
        const row = (k, label, opts, tip) =>
        {
            const toUI = v => k === 'hue' ? v*360 : v, fromUI = v => k === 'hue' ? v/360 : v;
            const c = slider({ ...opts, value: toUI(b.cc[k]), onInput: v => { b.cc[k] = fromUI(v); changed(); } });
            ctls[k] = { set: v => c.set(toUI(v)) };
            const f = field(label, c, null, tip + order);
            f.label.addEventListener('dblclick', () => { b.cc[k] = CC_DEFAULTS[k]; c.set(toUI(CC_DEFAULTS[k])); changed(); });
            return f.row;
        };
        const reset = button('Reset', () =>
        {
            b.cc = { ...CC_DEFAULTS };
            for (const [k, c] of Object.entries(ctls)) c.set(CC_DEFAULTS[k]);
            changed();
        }, { cls: 'small ghost', title: 'Reset the color correction (all of it)' });
        out.append(h('div', { class: 'subhead cc-head' }, h('span', {}, 'Adjust'), reset));
        out.append(row('exposure', 'Exposure', { min: -16, max: 16, softMin: -3, softMax: 3, step: 0.01 },
                       'Multiplies the value by 2^exposure (in stops): boosts (> 0) or darkens (< 0).'));
        out.append(row('contrast', 'Contrast', { min: 0, max: 16, softMax: 3 }, 'Scales the value about the pivot: (x - pivot) contrast + pivot.'));
        if (color)
            out.append(row('saturation', 'Saturation', { min: 0, max: 16, softMax: 2 },
                           'Mixes between the luminance (0, gray) and the color (1), or beyond (more saturated).'));
        const det = h('details', { class: 'cc' });
        const more = ['gamma', 'lift', 'gain', 'pivot', ...(color ? ['hue'] : [])];
        det.open = more.some(k => k !== 'pivot' && b.cc[k] !== CC_DEFAULTS[k]);
        det.append(h('summary', {}, h('span', {}, color ? 'Hue, gamma, lift, gain' : 'Gamma, lift, gain')));
        if (color) det.append(row('hue', 'Hue shift (°)', { min: -180, max: 180, step: 1 }, 'Rotates the hue (MaterialX hsvadjust; a full turn is 360°).'));
        det.append(row('gamma', 'Gamma', { geometric: true, min: 0.01, max: 100, softMin: 0.2, softMax: 5 }, 'x -> x^(1/gamma): > 1 brightens the midtones, < 1 darkens them.'));
        det.append(row('lift', 'Lift', { min: -1, max: 1, softMin: 0, softMax: 1 }, 'Raises the darks, keeping white: x -> x (1 - lift) + lift.'));
        det.append(row('gain', 'Gain', { min: 0, max: 100, softMax: 3 }, 'Scales the value, keeping black: x -> x gain.'));
        det.append(row('pivot', 'Contrast pivot', { min: 0, max: 1 }, 'The value that the contrast leaves unchanged.'));
        out.append(det);
        return out;
    }

    paintRow(p)
    {
        const r = this.rows[p.name];
        if (!r) return;
        const b = this.binding(p.name);
        const v = this.material.params[p.name];
        r.label.classList.toggle('modified', p.type !== 'normal' && v !== undefined && !isDefault(p, v));
        r.row.classList.toggle('textured', !!b);
        this.paintMultiplier(p);
        if (r.slot && r.slot.classList.contains('texslot'))
        {
            const url = b ? this.thumbOf(b) : null;
            r.slot.classList.toggle('bound', !!b);
            r.slot.textContent = b ? '' : '+';
            r.slot.style.backgroundImage = url ? `url(${url})` : '';
            r.slot.title = b ? `${this.bindingName(b)} (click to edit)` : 'Texture with an image or a pattern…';
        }
        if (p.type === 'normal')
            this.controls[p.name].info.textContent = !b ? 'none' :
                (b.procedural ? `${this.bindingName(b).toLowerCase()} (bump)` : b.bump ? 'height map (bump)' : 'normal map') +
                (b.displace?.on && b.enabled !== false && p.name === 'geometry_normal' ? ', displaced' : '');
        this.paintSections();
    }

    // Whether parameter p's value multiplies an (enabled) texture or pattern (see openpbr_resolve)
    multiplies(p)
    {
        const b = this.binding(p.name);
        return !!b && b.enabled !== false && p.type !== 'normal' && p.type !== 'bool';
    }

    // A textured parameter's control is the factor that multiplies its texture: it's marked with a x, and a scalar's
    // slider then spans factors from 0 to 2 (the number box takes any factor; the product is clamped to the parameter's
    // range in the shader). The parameters with physical units (SCALED_PARAMS: an IOR, a length) keep their slider: the
    // texture scales their value.
    paintMultiplier(p)
    {
        const ctl = this.controls[p.name];
        if (!ctl || !ctl.el || p.type === 'normal' || p.type === 'bool') return;
        const mult = this.multiplies(p);
        if (ctl.el.classList.contains('mult') === mult) return;
        ctl.el.classList.toggle('mult', mult);
        const what = this.binding(p.name)?.procedural ? 'pattern' : 'texture';
        ctl.el.title = mult ? `Multiplies the ${what}: the parameter is this ${p.type === 'float' ? 'value' : 'color'} times the ${what}'s` : '';
        if (p.type === 'float' && ctl.setRange && !SCALED_PARAMS.includes(p.name))
            ctl.setRange(mult ? { min: Math.min(p.min ?? 0, 0), max: Infinity, softMin: Math.min(p.softMin ?? p.min ?? 0, 0), softMax: 2 }
                              : { min: p.min, max: p.max, softMin: p.softMin, softMax: p.softMax });
    }

    paintSections()
    {
        const P = this.material.params;
        const bound = name => this.material.bindings.some(b => b.param === name);
        for (const [id, sec] of Object.entries(this.sections))
        {
            let inUse;
            if (id === 'base') inUse = true;
            else if (id === 'geometry') inUse = P.geometry_opacity < 1 || P.geometry_thin_walled || bound('geometry_opacity') || bound('geometry_normal') || bound('geometry_coat_normal');
            else inUse = P[SECTION_WEIGHT[id]] > 0 || bound(SECTION_WEIGHT[id]);
            sec.el.classList.toggle('in-use', !!inUse);
            const w = SECTION_WEIGHT[id];
            sec.summary.querySelector('.sum-right').textContent = w ? (bound(w) ? 'textured' : (+P[w]).toFixed(2)) : '';
        }
    }

    // Refresh all controls from the state (after loading a material). openUsed: expand the sections in use.
    refresh(openUsed = false)
    {
        const m = this.material;
        this.paintTextures();
        this.nameInput.value = m.name;
        this.subline.textContent = m.source ? m.source : '';
        if (m.warnings && m.warnings.length)
        {
            this.warnBox.style.display = '';
            this.warnBox.innerHTML = '';
            this.warnBox.append(h('b', {}, 'Import notes'), h('ul', {}, m.warnings.slice(0, 12).map(w => h('li', {}, w))));
        }
        else this.warnBox.style.display = 'none';
        for (const p of PARAMS)
        {
            if (p.type !== 'normal') this.controls[p.name].set(m.params[p.name]);
            this.paintRow(p);
            const ed = this.rows[p.name].editor;
            if (!this.binding(p.name)) ed.style.display = 'none';
            else if (ed.style.display !== 'none') this.buildEditor(p.name);
        }
        if (openUsed)
            for (const [id, sec] of Object.entries(this.sections))
                sec.el.open = id === 'base' || id === 'specular' || sec.el.classList.contains('in-use');
    }
}
