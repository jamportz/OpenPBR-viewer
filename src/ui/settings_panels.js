// Lighting and Render tabs.

import { h, slider, colorControl, toggle, select, field, section, button, pickFiles } from './controls.js';
import { TONEMAPS } from '../render/display.js';
import { LIGHTING_PRESETS, applyLightingPreset } from './lighting_presets.js';

// The environments: [label, url, defaults applied when it's chosen in the menu]. The HDR maps (Poly Haven, CC0: see
// public/textures/hdri/NOTICE.md) have the real dynamic range of the scene, so bright light sources reflect and light
// as they should; a sun or spotlight in a map is extracted into the analytic sun light (see extractSun in envmap.js).
// The LDR maps (8-bit JPEG, clipped highlights) are kept from the original viewer. sun: the analytic sun, for maps
// without one (a key light).
const HDRI = name => `textures/hdri/${name}_2k.hdr`;
export const ENVIRONMENTS = [
    ['Studio, softboxes',        HDRI('studio_small_09'),        { sun: { enabled: true, elevation: 22, azimuth: 40, intensity: 2.5 } }],
    ['Photo studio loft',        HDRI('photo_studio_loft_hall'), { sun: { enabled: true, elevation: 22, azimuth: 40, intensity: 2 } }],
    ['Brown photo studio',       HDRI('brown_photostudio_02'),   { sun: { enabled: false } }],
    ['Cyclorama, hard light',    HDRI('cyclorama_hard_light'),   {}],
    ['Empty warehouse',          HDRI('empty_warehouse_01'),     { sun: { enabled: false } }],
    ['Ballroom',                 HDRI('royal_esplanade'),        {}],
    ['Partly cloudy sky',        HDRI('kloofendal_48d_partly_cloudy_puresky'), {}],
    ['Venice sunset',            HDRI('venice_sunset'),          { sun: { enabled: false } }],
    ['Shanghai at night',        HDRI('shanghai_bund'),          {}],
    ['Forest (LDR)',             'textures/envmaps/etzwihl_16k.jpg', { sun: { enabled: true, elevation: 25, azimuth: 315, intensity: 2 } }],
    ['Metro station (LDR)',      'textures/envmaps/metro_vijzelgracht_16k.jpg', { sun: { enabled: false } }],
    ["Apartment (LDR)",          'textures/envmaps/Alexs_Apt_8k.jpg', { sun: { enabled: false } }],
    ['Malibu overlook (LDR)',    'textures/envmaps/Malibu_Overlook_8k.jpg', { sun: { enabled: true, elevation: 25, azimuth: 315, intensity: 2 } }],
    ['River road (LDR)',         'textures/envmaps/HDR_112_River_Road_2_Bg.jpg', { sun: { enabled: true, elevation: 25, azimuth: 315, intensity: 2 } }],
    ['Fin 4 (LDR)',              'textures/envmaps/fin4_Bg.jpg', { sun: { enabled: true, elevation: 25, azimuth: 315, intensity: 2 } }],
    ['Sky (LDR)',                'textures/envmaps/9bece62299e5da5ddda7ab10b15e23f7.jpg', { sun: { enabled: true, elevation: 25, azimuth: 315, intensity: 2 } }],
    ['Equirectangular test',     'textures/envmaps/equi-rectangular.jpg', {}],
    ['Uniform white (furnace)',  '@white', { sun: { enabled: false } }],
    ['Black (sun only)',         '@black', { sun: { enabled: true } }],
];
export const DEFAULT_ENVIRONMENT = ENVIRONMENTS[0];

export class LightingPanel
{
    constructor(app)
    {
        this.app = app;
        this.el = h('div');
        this.c = {};
        const L = app.state.lighting;
        const on = key => v => { L[key] = v; app.onLightingChanged(key); };

        const presets = section('Presets', { open: true });
        presets.body.append(h('div', { class: 'presets' }, ...LIGHTING_PRESETS.map(p =>
            button(p.name, () => applyLightingPreset(app, p), { cls: 'small', title: p.title }))));
        presets.body.append(h('div', { class: 'hint' }, 'Placed relative to the view (the key light to its left) and fitted to the object’s size and proportions; adjust them below.'));
        this.el.append(presets.el);

        const env = section('Environment', { open: true });
        this.envSelect = select({ options: [...ENVIRONMENTS, ['Custom file…', '@custom']], value: L.env,
            onChange: async v =>
            {
                if (v === '@custom')
                {
                    const fs = await pickFiles({ accept: '.hdr,.exr,image/*', multiple: false });
                    if (fs.length) await app.setEnvironment(fs[0]);
                    else this.envSelect.set(L.env);
                }
                else await app.setEnvironment(v);
            } });
        env.body.append(field('Map', this.envSelect).row);
        this.c.envIntensity = slider({ min: 0, softMax: 10, log: true, value: L.envIntensity, onInput: on('envIntensity') });
        env.body.append(field('Intensity', this.c.envIntensity).row);
        this.c.envRotation = slider({ min: -360, max: 360, softMin: -180, softMax: 180, step: 1, value: L.envRotation, onInput: on('envRotation') });
        env.body.append(field('Rotation (°)', this.c.envRotation).row);
        this.c.envVisible = toggle({ value: L.envVisible, onChange: on('envVisible') });
        env.body.append(field('Visible to camera', this.c.envVisible).row);
        this.c.extractSun = toggle({ value: L.extractSun, onChange: on('extractSun') });
        env.body.append(field('Extract the sun', this.c.extractSun, null, 'A sun or spotlight in an HDR map (a small region holding a large share of its light) is taken out of the map and becomes the sun light, with the same power: the pathtracer then samples it directly (less noise), and the rasterizer shades it exactly and casts its shadow').row);
        this.c.backgroundColor = colorControl({ value: L.backgroundColor, min: 0, onInput: on('backgroundColor') });
        env.body.append(field('Background', this.c.backgroundColor, null, 'Background color when the environment is hidden').row);
        this.el.append(env.el);

        const sun = section('Sun', { open: true });
        this.c.sunEnabled = toggle({ value: L.sunEnabled, onChange: on('sunEnabled') });
        sun.body.append(field('Enabled', this.c.sunEnabled).row);
        this.sunNote = h('div', { class: 'hint', style: { display: 'none' } }, 'Extracted from the environment map: it turns with the map\'s rotation.');
        sun.body.append(this.sunNote);
        this.c.sunIntensity = slider({ min: 0, softMax: 100, log: true, value: L.sunIntensity, onInput: on('sunIntensity') });
        sun.body.append(field('Irradiance', this.c.sunIntensity, null, 'Irradiance of the sun on a surface facing it, in the units of the environment radiance').row);
        this.c.sunColor = colorControl({ value: L.sunColor, min: 0, onInput: on('sunColor') });
        sun.body.append(field('Color', this.c.sunColor).row);
        this.c.sunElevation = slider({ min: -90, max: 90, softMin: 0, softMax: 90, step: 0.5, value: L.sunElevation, onInput: on('sunElevation') });
        sun.body.append(field('Elevation (°)', this.c.sunElevation, null, 'With the light box off, double-click (or Shift+drag) on the object puts the sun’s highlight there').row);
        this.c.sunAzimuth = slider({ min: 0, max: 360, step: 1, value: L.sunAzimuth, onInput: on('sunAzimuth') });
        sun.body.append(field('Azimuth (°)', this.c.sunAzimuth).row);
        this.c.sunAngularDiameter = slider({ min: 0.1, max: 30, softMax: 15, value: L.sunAngularDiameter, onInput: on('sunAngularDiameter') });
        sun.body.append(field('Angular size (°)', this.c.sunAngularDiameter, null, 'Angular diameter of the sun disk (0.53° for the real sun)').row);
        this.el.append(sun.el);

        const box = section('Light box', { open: true });
        this.c.areaEnabled = toggle({ value: L.areaEnabled, onChange: on('areaEnabled') });
        box.body.append(field('Enabled', this.c.areaEnabled, null, 'A rectangular area light (a softbox) facing the object. With this tab open, it has handles in the view: drag its center handle to move it around the object, drag its corners and edges to resize it, and scroll over it to move it closer or farther (elsewhere, drags move the camera). When it’s out of view, a marker at the edge of the view points to it: drag the marker to bring it into view').row);
        box.body.append(h('div', { class: 'hint' }, 'Double-click on the object to put the highlight of the light box (or, when it’s off, of the sun) there; Shift+drag to move it around. The light stays where it is when the camera moves.'));
        this.c.areaIntensity = slider({ min: 0, softMax: 100, log: true, value: L.areaIntensity, onInput: on('areaIntensity') });
        box.body.append(field('Irradiance', this.c.areaIntensity, null, 'Irradiance of the light at the center of the object, on a surface facing it (as the sun’s): moving or resizing the light changes the shading (the size of its highlights, the softness of its shadows), not the exposure').row);
        this.c.areaColor = colorControl({ value: L.areaColor, min: 0, onInput: on('areaColor') });
        box.body.append(field('Color', this.c.areaColor).row);
        this.c.areaWidth = slider({ min: 0.05, max: 20, softMax: 6, value: L.areaWidth, onInput: on('areaWidth') });
        box.body.append(field('Width', this.c.areaWidth, null, 'In radii of the object (of its bounding sphere)').row);
        this.c.areaHeight = slider({ min: 0.05, max: 20, softMax: 6, value: L.areaHeight, onInput: on('areaHeight') });
        box.body.append(field('Height', this.c.areaHeight, null, 'In radii of the object').row);
        this.c.areaDistance = slider({ min: 1.1, max: 50, softMax: 10, value: L.areaDistance, onInput: on('areaDistance') });
        box.body.append(field('Distance', this.c.areaDistance, null, 'From the center of the object, in radii of the object').row);
        this.c.areaElevation = slider({ min: -90, max: 90, step: 0.5, value: L.areaElevation, onInput: on('areaElevation') });
        box.body.append(field('Elevation (°)', this.c.areaElevation).row);
        this.c.areaAzimuth = slider({ min: 0, max: 360, step: 1, value: L.areaAzimuth, onInput: on('areaAzimuth') });
        box.body.append(field('Azimuth (°)', this.c.areaAzimuth).row);
        this.c.areaVisible = toggle({ value: L.areaVisible, onChange: on('areaVisible') });
        box.body.append(field('Visible to camera', this.c.areaVisible, null, 'Whether the camera sees the light’s glowing front directly (its back never hides the object). It’s always seen in reflections, and blocks the light behind it').row);
        this.el.append(box.el);

        const scene = section('Scene', { open: true });
        this.c.groundEnabled = toggle({ value: L.groundEnabled, onChange: on('groundEnabled') });
        scene.body.append(field('Ground plane', this.c.groundEnabled).row);
        this.c.groundTint = colorControl({ value: L.groundTint, min: 0, max: 1, onInput: on('groundTint') });
        scene.body.append(field('Ground tint', this.c.groundTint).row);
        this.c.neutralColor = colorControl({ value: L.neutralColor, min: 0, max: 1, onInput: on('neutralColor') });
        scene.body.append(field('Props albedo', this.c.neutralColor, null, 'Albedo of the neutral (Lambertian) props').row);
        this.el.append(scene.el);
    }

    refresh()
    {
        const L = this.app.state.lighting;
        for (const [k, c] of Object.entries(this.c)) c.set(L[k]);
        this.sunNote.style.display = L.sunFromMap ? '' : 'none';
        const known = ENVIRONMENTS.some(e => e[1] === L.env);
        if (!known)
        {
            const s = this.envSelect.select;
            let opt = [...s.options].find(o => o.value === L.env);
            if (!opt) { opt = h('option', { value: L.env }, L.envName || L.env); s.insertBefore(opt, s.lastChild); }
        }
        this.envSelect.set(L.env);
    }
}

export class RenderPanel
{
    constructor(app)
    {
        this.app = app;
        this.el = h('div');
        this.c = {};
        const R = app.state.render, D = app.state.display;
        const onR = key => v => { R[key] = v; app.onRenderChanged(key); };
        const onD = key => v => { D[key] = v; app.onDisplayChanged(key); };

        const disp = section('Display', { open: true });
        this.c.exposure = slider({ min: -10, max: 10, softMin: -5, softMax: 5, value: D.exposure, step: 0.01, onInput: onD('exposure') });
        disp.body.append(field('Exposure (EV)', this.c.exposure).row);
        this.c.tonemap = select({ options: Object.entries(TONEMAPS), value: D.tonemap, parse: Number, onChange: onD('tonemap') });
        disp.body.append(field('Tone mapping', this.c.tonemap).row);
        this.c.contrast = slider({ min: 0.5, max: 2, value: D.contrast, onInput: onD('contrast') });
        disp.body.append(field('Contrast', this.c.contrast).row);
        this.c.saturation = slider({ min: 0, max: 2, value: D.saturation, onInput: onD('saturation') });
        disp.body.append(field('Saturation', this.c.saturation).row);
        this.el.append(disp.el);

        const pt = section('Pathtracer', { open: true });
        this.c.maxSamples = slider({ min: 1, max: 100000, softMin: 1, softMax: 16384, log: true, step: 1, value: R.maxSamples, onInput: v => onR('maxSamples')(Math.round(v)) });
        pt.body.append(field('Max samples', this.c.maxSamples).row);
        this.c.bounces = slider({ min: 0, max: 64, softMax: 32, step: 1, value: R.bounces, onInput: onR('bounces') });
        pt.body.append(field('Bounces', this.c.bounces).row);
        this.c.maxVolumeSteps = slider({ min: 0, max: 4096, softMax: 1024, step: 1, value: R.maxVolumeSteps, onInput: onR('maxVolumeSteps') });
        pt.body.append(field('Volume steps', this.c.maxVolumeSteps, null, 'Maximum number of steps of a random walk in a subsurface or scattering translucent medium (its scattering events, and its hits of the boundary from inside; the walk counts as one bounce of the path). A walk that reaches it is cut short, which darkens media of very high albedo and short mean free path (white subsurface of radius 0.05 on the shader ball: 0.3% darker at 1024 steps); media that absorb a little end their walks well before.').row);
        this.c.sssBoundary = select({ options: [['Diffuse (fast)', 'diffuse'], ['Dielectric (exact)', 'dielectric']], value: R.sssBoundary, onChange: onR('sssBoundary') });
        pt.body.append(field('Subsurface boundary', this.c.sssBoundary, null, 'How light crosses the boundary of the subsurface medium. Diffuse (the default): the light that the specular reflection does not reflect enters through a diffuse transmission lobe, and a walk leaves the medium at its first hit of the boundary through a Lambertian lobe, with the albedo of the medium fitted to that boundary, as the specification allows "for efficiency and improved convergence". Dielectric: as the model defines it, by the rough refraction of the specular interface, which also reflects part of the light back in each time a walk reaches it. Exact, but noisy: each path leaves through a narrow refracted lobe, so a small bright light such as the sun, seen through it, is a caustic. On the shader ball in the default lighting, the diffuse boundary has 5 to 17 times less variance per sample, and its samples are 1.7 to 11 times faster (the walks are shorter). Both conserve energy; for dense media they are about as bright (within a few percent), for translucent ones the diffuse boundary is up to 10% brighter').row);
        this.c.fireflyClamp = slider({ min: 0, softMax: 100, value: R.fireflyClamp, onInput: onR('fireflyClamp') });
        pt.body.append(field('Firefly clamp', this.c.fireflyClamp, null, 'Maximum (per color channel) of each contribution of indirect light, i.e. light reaching the camera after two or more scattering events, and of the throughput weight of each scattering after the first (0: off, the default). Removes fireflies, but biased: it loses some energy in bright caustics').row);
        this.c.denoise = toggle({ value: R.denoise, onChange: onR('denoise') });
        pt.body.append(field('Denoise', this.c.denoise, null, 'Reconstruct the displayed image from the samples: after a change, the previous image is reprojected and reused for the first samples, and an edge-avoiding filter (guided by the albedo, normal and depth of the visible surface) smooths the noise below a few standard deviations, where the noise has fallen below the limit under it. Display only: the accumulation itself is unbiased, and the displayed image converges to it, as the filter fades out with the noise').row);
        this.c.denoiseNoise = slider({ min: 0, max: 1, step: 0.01, value: R.denoiseNoise, onInput: onR('denoiseNoise') });
        pt.body.append(field('Denoise below', this.c.denoiseNoise, null, 'The noise level (the standard error of the pixels relative to their brightness, around each point of the image) below which the still image is filtered. Noisier parts show their samples as they are until enough have accumulated: filtered too soon, the noise of light through glass or of caustics turns into blotches, and hides detail that shows in the grain. Lower: the filter waits for more samples. 1: the whole image is filtered from the first sample. While the view or the material changes, the previews are always filtered').row);
        this.c.fastInteraction = toggle({ value: R.fastInteraction, onChange: onR('fastInteraction') });
        pt.body.append(field('Fast interaction', this.c.fastInteraction, null, 'While the view or the material changes, trace paths at only one pixel in 2×2 to 12×12 (as few as keep a frame within about 30 ms of GPU time), and reconstruct the full-resolution image from them, guided by a full-resolution pass of the first visible surfaces: textures, edges and the background stay sharp, only the lighting is coarser. Off: every frame is a full-resolution sample (slow at large sizes). Either way, once the changes stop, the image converges at full resolution, unbiased').row);
        this.c.rasterGuide = toggle({ value: R.rasterGuide, onChange: onR('rasterGuide') });
        pt.body.append(field('Raster guide', this.c.rasterGuide, null, 'In fast interaction, the rasterizer renders the light that the visible surfaces reflect (from the sun, the light box and the environment, without interreflections) at full resolution, and only the difference between the paths and that image is filtered and upsampled: reflections and highlights stay sharp while the view or the material changes. Display only: the samples that accumulate once the changes stop do not use it. Off: the lighting of the paths alone is filtered and upsampled').row);
        this.c.renderScale = slider({ min: 0.25, max: 2, value: R.renderScale, onInput: onR('renderScale') });
        pt.body.append(field('Resolution scale', this.c.renderScale).row);
        this.c.aperture = slider({ min: 0, softMax: 1, value: R.aperture, onInput: onR('aperture') });
        pt.body.append(field('Aperture radius', this.c.aperture, null, 'Thin-lens depth of field (scene units)').row);
        this.c.focusDistance = slider({ min: 0.01, softMax: 100, value: R.focusDistance, onInput: onR('focusDistance') });
        pt.body.append(field('Focus distance', this.c.focusDistance).row);
        this.c.smoothNormals = toggle({ value: R.smoothNormals, onChange: onR('smoothNormals') });
        pt.body.append(field('Smooth normals', this.c.smoothNormals).row);
        pt.body.append(h('div', { class: 'hint' }, 'Spectral (hero wavelength) rendering is enabled automatically for dispersion and thin-film.'));
        this.el.append(pt.el);

        const rs = section('Rasterizer', { open: true });
        this.c.sssBlur = slider({ min: 0, max: 1, value: R.sssBlur, onInput: onR('sssBlur') });
        rs.body.append(field('SSS softness', this.c.sssBlur, null, 'Wrap-lighting approximation of subsurface light diffusion (rasterizer only)').row);
        this.c.rasterThickness = slider({ min: 0, max: 2, softMax: 1, value: R.rasterThickness, onInput: onR('rasterThickness') });
        rs.body.append(field('Thickness', this.c.rasterThickness, null, 'Assumed path length through transmissive objects, as a fraction of the object radius: the offset of the refracted view (rasterizer only; a medium inside takes the object\'s thickness along the view)').row);
        rs.body.append(h('div', { class: 'hint' }, 'The rasterizer approximates transmission, subsurface scattering and the coat/base interreflections; the pathtracer is the reference.'));
        this.el.append(rs.el);

        const units = section('Units', { open: false });
        this.c.lengthScale = slider({ min: 0.0001, softMax: 10, log: true, value: R.lengthScale, onInput: onR('lengthScale') });
        units.body.append(field('Length scale', this.c.lengthScale, null, 'Scene units per unit of transmission_depth and subsurface_radius').row);
        this.c.emissionNits = slider({ min: 1, softMax: 100000, log: true, value: R.emissionNits, onInput: onR('emissionNits') });
        units.body.append(field('Nits per unit', this.c.emissionNits, null, 'Emission luminance (nits) that maps to unit radiance in the renderer').row);
        this.el.append(units.el);
    }

    refresh()
    {
        const R = this.app.state.render, D = this.app.state.display;
        for (const [k, c] of Object.entries(this.c)) c.set(k in D ? D[k] : R[k]);
    }
}
