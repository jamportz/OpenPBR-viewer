// Presets: the whole state of the viewer (the scene, the camera, the material and its textures, the lighting, and the
// render and display settings) in one file or one link, to share a view: "look at this effect", "is this right?".
//
// A preset file is a zip of preset.json (the state, below) and the files it refers to: the material's textures
// (textures/), and the environment map and the model if they were opened from files (environment/, model/).
// A link holds the state in its URL (#preset=<state>, deflated and base64url-encoded): it's possible when every file
// the state refers to comes with the viewer (its scenes and environments, the libraries' textures), so that the link
// can refer to them by path.
//
// preset.json: { format, version, mode, scene, camera, environment, lighting, render, display, material }, where a file
// is { file: <path in the zip> } or { path: <path in the viewer, relative to its base URL> }.

import { writeZip } from './materialx/zip.js';
import { defaultParams, PARAM_BY_NAME } from './openpbr/schema.js';
import { newBinding, newProceduralBinding, PATTERNS } from './render/textures.js';
import { DISPLACE_DEFAULTS, DISPLACE_DETAIL } from './render/displace.js';

const FORMAT = 'openpbr-viewer-preset';
const VERSION = 1;
const BASE = import.meta.env.BASE_URL;

class NotLinkable extends Error {}

// The viewer's own file at url (a path relative to its base URL), or null. (Not the local library's: the dev server
// alone has it, and its texture sets may not be redistributable, so a preset puts their textures in its zip)
function ownPath(url)
{
    if (!url) return null;
    const u = new URL(url, location.href);
    const base = new URL(BASE, location.href);
    if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return null;
    const path = u.pathname.slice(base.pathname.length);
    return path.startsWith('materials/local/') ? null : path;
}

// The state of the viewer (see above), and the files to put with it: [{ path, blob }]. link: refer to the viewer's
// own files by path, and throw NotLinkable if some file isn't one of them (else every texture is put in the zip, so
// that the preset doesn't depend on the library's contents).
export function presetState(app, { link = false } = {})
{
    const S = app.state, files = [], used = new Set();
    const put = (dir, name, blob, url = null) =>
    {
        const own = ownPath(url);
        if (link)
        {
            if (!own) throw new NotLinkable(name);
            return { path: own };
        }
        // (unique names in the zip)
        let n = name.replace(/[\\/:*?"<>|]/g, '_'), k = 1;
        const dot = n.lastIndexOf('.');
        while (used.has(`${dir}/${n}`.toLowerCase())) n = `${name.slice(0, dot)}_${k++}${name.slice(dot)}`;
        used.add(`${dir}/${n}`.toLowerCase());
        files.push({ path: `${dir}/${n}`, data: blob });
        return { file: `${dir}/${n}` };
    };

    // the scene: one of the viewer's, or a model opened from a file
    let scene;
    if (S.scene === '@custom')
    {
        if (!app.customModel) throw new Error('the model opened from a file is no longer available');
        scene = put('model', app.customModel.name, app.customModel);
    }
    else scene = S.scene;

    // the environment: a map of the viewer's, a constant one ('@white', '@black'), or a file
    const src = app.envSource;
    const environment = typeof src === 'string' ? (src.startsWith('@') ? src : { path: src }) :
                        put('environment', src.name, src);

    const cam = app.camera;
    const camera = { position: cam.position.toArray(), target: app.controls.target.toArray(), up: cam.up.toArray(), fov: cam.fov };

    const M = S.material;
    const refs = new Map();
    const bindings = M.bindings.map(b =>
    {
        if (b.procedural) return { ...b, texture: null }; // (a pattern: no file)
        if (!refs.has(b.texture))
        {
            const t = app.textures.textures.get(b.texture);
            refs.set(b.texture, t ? put('textures', t.name, t.blob, t.url) : null);
        }
        return { ...b, texture: refs.get(b.texture) };
    }).filter(b => b.procedural || b.texture);
    const material = { name: M.name, source: M.source, params: M.params, bindings, textureSize: M.textureSize ?? 1,
                       linkedPlacement: !!M.linkedPlacement };

    const { env, envName, ...lighting } = S.lighting;
    const state = { format: FORMAT, version: VERSION, mode: S.mode, scene, camera, environment, lighting,
                    render: S.render, display: S.display, material };
    return { state: JSON.parse(JSON.stringify(state)), files };
}

// A zip of the preset (preset.json and its files)
export async function presetZip(app)
{
    const { state, files } = presetState(app);
    return writeZip([{ path: 'preset.json', data: JSON.stringify(state, null, 1) }, ...files]);
}

// A link to the preset, or null if it refers to files that aren't the viewer's own (opened from files)
export async function presetLink(app)
{
    let state;
    try { ({ state } = presetState(app, { link: true })); }
    catch (e) { if (e instanceof NotLinkable) return null; throw e; }
    const url = new URL(location.href);
    url.hash = 'preset=' + await deflate(JSON.stringify(state));
    return url.toString();
}

// The state of a link's #preset=, or null
export async function linkedPreset()
{
    const m = /[#&]preset=([A-Za-z0-9_-]+)/.exec(location.hash);
    return m ? JSON.parse(await inflate(m[1])) : null;
}

export function isPreset(json) { return json && json.format === FORMAT; }

// Load a preset: its state, and resources (the files of its zip: [{ path, blob }])
export async function loadPreset(app, state, resources = [])
{
    if (!isPreset(state)) throw new Error('not a preset of this viewer');
    if (state.version > VERSION) throw new Error(`a preset of a newer version (${state.version}) of the viewer`);
    const S = app.state;
    const file = async ref =>
    {
        if (ref.file)
        {
            const r = resources.find(r => r.path.replace(/\\/g, '/').toLowerCase() === ref.file.toLowerCase());
            if (!r) throw new Error(`${ref.file} is missing from the preset`);
            return new File([r.blob], ref.file.split('/').pop());
        }
        // (only the viewer's own files: a relative path, without a scheme or ..)
        if (typeof ref.path !== 'string' || /^[a-z]+:|^\/|\.\./i.test(ref.path)) throw new Error(`invalid path ${ref.path}`);
        const res = await fetch(BASE + ref.path);
        if (!res.ok) throw new Error(`${ref.path}: ${res.status}`);
        return new File([await res.blob()], ref.path.split('/').pop());
    };

    // (only the known keys of dst, with values of the same types; numbers clamped to the given ranges)
    const assign = (dst, src, clamp = {}) =>
    {
        if (!src || typeof src !== 'object') return;
        for (const [k, v] of Object.entries(src))
        {
            const d = dst[k];
            if (!(k in dst) || typeof v !== typeof d || Array.isArray(v) !== Array.isArray(d)) continue;
            if (Array.isArray(v)) { if (v.length === d.length && v.every(Number.isFinite)) dst[k] = v.slice(); }
            else if (typeof v === 'number') { if (Number.isFinite(v)) dst[k] = clamp[k] ? Math.min(Math.max(v, clamp[k][0]), clamp[k][1]) : v; }
            else if (typeof v !== 'object') dst[k] = v;
        }
    };

    // (a binding's displacement settings, see displace.js: only of geometry_normal)
    const displacement = (binding, b) =>
    {
        if (binding.param !== 'geometry_normal' || !b.displace || typeof b.displace !== 'object') return;
        const D = { ...DISPLACE_DEFAULTS };
        assign(D, b.displace, { height: [0, 16] });
        if (!(D.detail in DISPLACE_DETAIL)) D.detail = DISPLACE_DEFAULTS.detail;
        binding.displace = D;
    };

    // the scene (which resets the camera), then the environment (without its menu entry's defaults: the lighting
    // follows; it's set before, for the extraction of the sun, and after, over the extracted sun's)
    if (typeof state.scene === 'string')
    {
        if (!app.sceneIds().includes(state.scene)) throw new Error(`unknown scene ${state.scene}`);
        if (state.scene !== S.scene) await app.loadScene(state.scene);
    }
    else await app.loadScene('@custom', await file(state.scene));
    const env = state.environment;
    const envSrc = typeof env === 'string' ? env : env.file ? await file(env) : env.path;
    if (typeof envSrc === 'string' && envSrc !== '@white' && envSrc !== '@black' && (/^[a-z]+:|^\/|\.\./i.test(envSrc)))
        throw new Error(`invalid environment ${envSrc}`);
    assign(S.lighting, state.lighting);
    if (envSrc !== app.envSource) await app.setEnvironment(envSrc, { defaults: false });

    // the settings (the render settings within the ranges of their sliders)
    assign(S.lighting, state.lighting);
    assign(S.render, state.render, { bounces: [0, 64], maxVolumeSteps: [0, 4096], renderScale: [0.25, 2], maxSamples: [1, 100000] });
    if (S.render.sssBoundary !== 'dielectric') S.render.sssBoundary = 'diffuse';
    assign(S.display, state.display);

    // the material, with its textures
    const m = state.material;
    if (m && typeof m === 'object')
    {
        const params = defaultParams();
        assign(params, m.params);
        const ids = new Map(), warnings = [];
        const bindings = [];
        for (const b of Array.isArray(m.bindings) ? m.bindings : [])
        {
            if (!b || !PARAM_BY_NAME[b.param]) continue;
            if (b.procedural && typeof b.procedural === 'object')
            {
                // a procedural pattern
                if (!PATTERNS[b.procedural.pattern]) { warnings.push(`unknown pattern ${b.procedural.pattern} (${b.param})`); continue; }
                const binding = newProceduralBinding(b.param, b.procedural.pattern);
                assign(binding, b);
                assign(binding.procedural, b.procedural, { octaves: [1, 8] });
                displacement(binding, b);
                bindings.push(binding);
                continue;
            }
            if (!b.texture || typeof b.texture !== 'object') continue;
            const key = JSON.stringify(b.texture);
            try
            {
                if (!ids.has(key))
                {
                    const f = await file(b.texture);
                    ids.set(key, await app.textures.add(f, f.name, b.texture.path ? BASE + b.texture.path : null));
                }
                const binding = newBinding(b.param, ids.get(key));
                assign(binding, b);
                assign(binding.cc, b.cc);
                if (typeof b.tilingLinked === 'boolean') binding.tilingLinked = b.tilingLinked;
                displacement(binding, b);
                bindings.push(binding);
            }
            catch (e) { warnings.push(`texture of ${b.param}: ${e.message}`); }
        }
        await app.setMaterial({ name: String(m.name || 'Material'), source: String(m.source || 'Preset'), params, bindings, warnings,
                                textureSize: Number.isFinite(m.textureSize) ? m.textureSize : 1, linkedPlacement: !!m.linkedPlacement });
    }

    // the camera
    const c = state.camera;
    if (c && [c.position, c.target, c.up].every(v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)))
    {
        app.camera.position.fromArray(c.position);
        app.camera.up.fromArray(c.up);
        if (Number.isFinite(c.fov)) app.camera.fov = Math.min(Math.max(c.fov, 1), 120);
        app.camera.updateProjectionMatrix();
        app.controls.target.fromArray(c.target);
        app.controls.update();
    }
    app.onSettingsLoaded();
    if (state.mode === 'raster' || state.mode === 'pathtrace') app.setMode(state.mode);
}

// deflate-raw and base64url
async function deflate(text)
{
    const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function inflate(b64)
{
    const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(s, ch => ch.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).text();
}
