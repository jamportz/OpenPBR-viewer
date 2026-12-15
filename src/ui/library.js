// Material library, with search: textured materials made from CC0 texture scans (public/materials/textured), the
// OpenPBR v1.2 example materials (public/materials/openpbr), and in the dev server, if there is one, the local library:
// texture sets on this computer converted by tools/texlib/local.py (local/materials, served by vite.config.js only).

import { h, modal, toast } from './controls.js';
import { parseMaterialX } from '../materialx/parse.js';

const ROOT = import.meta.env.BASE_URL + 'materials/';
export const LIBRARIES = ['textured', 'openpbr']; // (in display order; items carry their library in item.lib)
const OPTIONAL = import.meta.env.DEV ? ['local'] : []; // (shown after them, if they load)
const PREFIX = { textured: 'Textured · ', local: 'Local · ' }; // (of their categories)
const indexCache = new Map();
const parsedCache = new Map();

async function fetchOk(url)
{
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status} ${r.statusText}`);
    return r;
}

export async function loadLibraryIndex(lib)
{
    if (!indexCache.has(lib))
    {
        const index = await (await fetchOk(ROOT + lib + '/index.json')).json();
        for (const it of index.materials) it.lib = lib;
        indexCache.set(lib, index);
    }
    return indexCache.get(lib);
}

// URL of a file of a library item (relative to its document)
export function libraryUrl(item, file)
{
    const dir = item.file.includes('/') ? item.file.slice(0, item.file.lastIndexOf('/') + 1) : '';
    return ROOT + (item.lib || 'openpbr') + '/' + dir + file;
}

// The parsed document of a library item ({ file, lib }; lib defaults to the OpenPBR examples)
export async function fetchLibraryMaterial(item)
{
    const url = ROOT + (item.lib || 'openpbr') + '/' + item.file;
    if (parsedCache.has(url)) return parsedCache.get(url);
    const text = await (await fetchOk(url)).text();
    const parsed = parseMaterialX(text);
    parsedCache.set(url, { parsed, text });
    return parsedCache.get(url);
}

// The textures of a library item, as resources for App.importMaterialX: [{ path, blob }]
export async function fetchLibraryTextures(item, bindings)
{
    const files = [...new Set(bindings.filter(b => b.file).map(b => b.file))]; // (procedural patterns have no file)
    return Promise.all(files.map(async f => ({ path: f, url: libraryUrl(item, f), blob: await (await fetchOk(libraryUrl(item, f))).blob() })));
}

const lin2srgb = c => { c = Math.min(Math.max(c, 0), 1); return c <= 0.0031308 ? 12.92*c : 1.055*Math.pow(c, 1/2.4) - 0.055; };
const css = (rgb, k = 1) => `rgb(${rgb.map(c => Math.round(lin2srgb(c*k)*255)).join(',')})`;

// A cheap shaded-ball impression of a material (for the library cards)
function ballStyle(P)
{
    let col = P.base_color.map(c => c*P.base_weight);
    if (P.transmission_weight > 0.5 && P.base_metalness < 0.5) col = P.transmission_color.map(c => 0.35 + 0.5*c);
    else if (P.subsurface_weight > 0.5 && P.base_metalness < 0.5) col = P.subsurface_color;
    if (P.coat_weight > 0) col = col.map((c, i) => c*Math.pow(P.coat_color[i], 0.5*P.coat_weight + 0.5*(1 - P.coat_weight)*0));
    const emissive = P.emission_weight > 0;
    if (emissive) col = P.emission_color.map(c => Math.min(1, c*1.2));
    const metal = P.base_metalness;
    const rough = Math.min(P.specular_roughness, P.coat_weight > 0 ? P.coat_roughness : 1);
    const hi = metal > 0.5 ? css(P.specular_color.map((s, i) => Math.min(1, 0.5*s + 0.6*col[i])), 1.6) : `rgba(255,255,255,${(0.85*(1 - rough)).toFixed(2)})`;
    const spot = (4 + 30*rough).toFixed(0);
    return {
        background: `radial-gradient(circle at 34% 30%, ${hi} 0%, transparent ${spot}%),
                     radial-gradient(circle at 45% 40%, ${css(col, emissive ? 1.2 : 1.05)} 0%, ${css(col, emissive ? 1 : 0.55)} 55%, ${css(col, emissive ? 0.7 : 0.18)} 100%)`,
    };
}

// The library's window (one at a time: app.libraryModal while it's open). landing: the window the viewer opens with,
// while it gets ready behind it (a material chosen meanwhile is set once the scene is loaded: app.ready); closed
// without a choice, it ends the landing (app.endLanding: a material set ends it too).
export async function openLibrary(app, { landing = false } = {})
{
    if (app.libraryModal) return;
    app.libraryModal = { close() {} }; // (taken while the indexes load)
    const items = [];
    for (const lib of [...LIBRARIES, ...OPTIONAL])
    {
        try { items.push(...(await loadLibraryIndex(lib)).materials); }
        catch (e) { if (!OPTIONAL.includes(lib)) toast(`Could not load the material library (${lib}): ${e.message}`, 'error'); }
    }
    const closed = app.libraryModal === null; // (closed while the indexes loaded: a material was set meanwhile)
    app.libraryModal = null;
    if (!items.length || closed)
    {
        if (landing) app.endLanding();
        return;
    }

    const link = (href, text) => h('a', { href, target: '_blank', style: { color: 'inherit' } }, text);
    const search = h('input', { class: 'search', type: 'search', placeholder: 'Search materials…', spellcheck: 'false' });
    let chosen = false; // (a card was clicked: its material, once set, ends the landing)
    const m = modal(landing ? 'Choose a material' : 'Material library', {
        headerExtra: search,
        onClose: () =>
        {
            if (app.libraryModal === m) app.libraryModal = null;
            if (landing && !chosen) app.endLanding();
        },
        footer: h('span', {}, 'Textured: CC0 texture scans from ', link('https://ambientcg.com', 'ambientCG'), ' and ',
                  link('https://polyhaven.com', 'Poly Haven'), '. Examples: the OpenPBR v1.2 example materials (Apache-2.0, ',
                  link('https://github.com/AcademySoftwareFoundation/OpenPBR', 'AcademySoftwareFoundation/OpenPBR'),
                  '). ', items.some(it => it.lib === 'local') ? 'Local: texture sets on this computer (tools/texlib/local.py), ' +
                  'in the dev server only. ' : '', 'You can also open or drop your own .mtlx files.'),
    });
    app.libraryModal = m;
    search.addEventListener('keydown', e => e.stopPropagation());

    const cards = [];
    const byCat = new Map();
    for (const it of items)
    {
        const cat = (PREFIX[it.lib] || '') + it.category;
        if (!byCat.has(cat)) byCat.set(cat, []);
        byCat.get(cat).push(it);
    }
    const catEls = [];
    for (const [cat, items] of byCat)
    {
        const grid = h('div', { class: 'lib-grid' });
        const head = h('div', { class: 'lib-cat' }, cat);
        catEls.push({ head, grid, items: [] });
        for (const it of items)
        {
            // (backgroundColor, not the background shorthand: that would set background-size and -position inline,
            // overriding the thumbnail's cover/center from the stylesheet)
            const ball = h('div', { class: 'ball', style: { backgroundColor: 'var(--panel-3)' } });
            if (it.thumb)
            {
                ball.classList.add('thumb');
                ball.style.backgroundImage = `url("${libraryUrl({ ...it, file: it.thumb }, it.thumb.split('/').pop())}")`;
            }
            const title = it.credit ? [it.name, it.notes, it.credit === 'procedural' ? 'Procedural textures' :
                                       `Textures: ${it.credit} (${it.license || 'CC0'})`].filter(Boolean).join('\n') : it.file;
            const card = h('button', { class: 'lib-card', title }, ball, h('div', { class: 'nm' }, it.name));
            card.addEventListener('click', async () =>
            {
                chosen = true;
                m.close();
                await app.ready;
                await app.loadLibraryMaterial(it);
                app.endLanding(); // (also if it couldn't be loaded)
            });
            grid.append(card);
            cards.push({ it, card, ball });
            catEls[catEls.length - 1].items.push(card);
        }
        m.body.append(head, grid);
    }
    const filter = () =>
    {
        const q = search.value.trim().toLowerCase();
        const match = it => [it.name, it.category, it.notes || '', PREFIX[it.lib] ? it.lib : ''].some(x => x.toLowerCase().includes(q));
        for (const c of cards) c.card.style.display = !q || match(c.it) ? '' : 'none';
        for (const ce of catEls)
        {
            const any = ce.items.some(c => c.style.display !== 'none');
            ce.head.style.display = any ? '' : 'none';
            ce.grid.style.display = any ? '' : 'none';
        }
    };
    search.addEventListener('input', filter);
    setTimeout(() => search.focus(), 0);

    // fill in the previews
    await Promise.all(cards.filter(c => !c.it.thumb).map(async c =>
    {
        try { const { parsed } = await fetchLibraryMaterial(c.it); Object.assign(c.ball.style, ballStyle(parsed.materials[0].params)); }
        catch (e) { /* leave the placeholder */ }
    }));
}
