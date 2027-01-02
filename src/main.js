// OpenPBR viewer: application state, loading, rendering loop and user interface wiring.

import './ui/style.css';
import { WebGLRenderer, PerspectiveCamera, Matrix4, Vector3, Box3, Sphere, NoToneMapping, LinearSRGBColorSpace, PCFSoftShadowMap,
         TextureLoader, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { defaultParams, cloneParams, needsSpectral, materialFeatures, PARAM_BY_NAME } from './openpbr/schema.js';
import { createSharedUniforms, updateMaterialUniforms, updateLightingUniforms } from './render/uniforms.js';
import { generateLUT } from './render/lut.js';
import { loadEnvironment, constantEnvironment, buildSamplingTables, buildPMREM } from './render/envmap.js';
import { loadGLTFMeshes, mergeParts, buildPathtracerGeometry, refitPathtracerGeometry, MAT_OPENPBR, MAT_PROPS } from './render/geometry.js';
import { displacementSpec, runDisplacement, displacementExport, displacementHeight } from './render/displace.js';
import { TextureLibrary, newBinding, newProceduralBinding, samePlacement, SCALED_PARAMS } from './render/textures.js';
import { Pathtracer } from './render/pathtracer.js';
import { Rasterizer } from './render/rasterizer.js';
import { Display } from './render/display.js';
import { parseMaterialX } from './materialx/parse.js';
import { exportMaterialX, sanitizeName } from './materialx/export.js';
import { readZip, writeZip } from './materialx/zip.js';

import { h, button, icon, toast, modal, pickFiles, download } from './ui/controls.js';
import { MaterialPanel } from './ui/material_panel.js';
import { LightingPanel, RenderPanel, ENVIRONMENTS, DEFAULT_ENVIRONMENT } from './ui/settings_panels.js';
import { openLibrary, fetchLibraryMaterial, fetchLibraryTextures } from './ui/library.js';
import { LightWidget } from './ui/light_widget.js';
import { RegionWidget } from './ui/region_widget.js';
import { openCodeView } from './ui/code_view.js';
import { presetZip, presetLink, linkedPreset, loadPreset, isPreset } from './preset.js';

const BASE = import.meta.env.BASE_URL;

// Scenes, with their default cameras (world matrices, column-major). realSize: the scene is in centimeters, with one UV
// unit spanning 25 cm (as on the shader ball), so textures are shown at their real size (see App.textureFrame). The
// models from Poly Haven and the high-resolution scans (brain coral, marble bust: the Smithsonian's Open Access; the
// dragon: Keenan Crane's repository; the recumbent lion and Ganymede: the Thorvaldsens Museum; the head of David and
// the Augustus: SMK, the National Gallery of Denmark; CC0 or public domain, see their NOTICE.md) are built by
// tools/models. The scans have no UVs: textures are projected triplanar, at their real size.
const SCENES = {
    'standard-shader-ball': { label: 'Standard Shader Ball', realSize: true, camera: [
        0.9396926207859084, 0, -0.3420201433256687, 0, -0.2203032561704394, 0.7649214009184319, -0.6052782217606094, 0,
        0.26161852717499334, 0.6441236297613865, 0.7187909959242699, 0, 6.531538924716362, 19.5, 17.948521838355774, 1] },
    'lion-head': { label: 'Lion Head', realSize: true, camera: [
        0.965926, 0, -0.258819, 0, -0.053812, 0.978148, -0.200827, 0, 0.253163, 0.207912, 0.944818, 0,
        35.591052, 52.586554, 133.512799, 1] },
    'horse-statue': { label: 'Rearing Horse', realSize: true, camera: [
        0.939693, 0, -0.34202, 0, -0.07111, 0.978148, -0.195373, 0, 0.334546, 0.207912, 0.919158, 0,
        23.106244, 26.240656, 64.434587, 1] },
    'tea-set': { label: 'Tea Set', realSize: true, camera: [
        0.965926, 0, -0.258819, 0, -0.121508, 0.882948, -0.453475, 0, 0.228524, 0.469472, 0.852862, 0,
        27.090024, 64.8602, 101.101347, 1] },
    'throw-pillows': { label: 'Throw Pillows', realSize: true, camera: [
        0.965926, 0, -0.258819, 0, -0.079979, 0.951057, -0.298487, 0, 0.246152, 0.309017, 0.91865, 0,
        64.762961, 105.798442, 241.69866, 1] },
    'lambis-shell': { label: 'Spider Conch Shell', realSize: true, camera: [
        0.939693, 0, -0.34202, 0, -0.196175, 0.819152, -0.538986, 0, 0.280166, 0.573576, 0.769751, 0,
        10.696485, 24.814175, 29.388351, 1] },
    'hurricane-lantern': { label: 'Hurricane Lantern', realSize: true, camera: [
        0.939693, 0, -0.34202, 0, -0.07111, 0.978148, -0.195373, 0, 0.334546, 0.207912, 0.919158, 0,
        27.167104, 32.384124, 74.632825, 1] },
    'brain-coral': { label: 'Brain Coral (1M triangles)', realSize: true, camera: [
        0.939693, 0, -0.34202, 0, -0.17101, 0.866025, -0.469846, 0, 0.296198, 0.5, 0.813798, 0,
        12.263331, 26.446071, 33.693224, 1] },
    'marble-bust': { label: 'Marble Bust (300k triangles)', realSize: true, camera: [
        0.906308, 0, -0.422618, 0, -0.073387, 0.984808, -0.157379, 0, 0.416198, 0.173648, 0.892539, 0,
        107.107123, 87.389644, 229.691966, 1] },
    'dragon': { label: 'Inigo the Dragon (500k triangles)', realSize: true, camera: [
        0.939693, 0, -0.34202, 0, -0.059391, 0.984808, -0.163176, 0, 0.336824, 0.173648, 0.925417, 0,
        28.913224, 27.896086, 79.438431, 1] },
    'recumbent-lion': { label: 'Recumbent Lion (4M triangles)', realSize: true, camera: [
        0.906308, 0, -0.422618, 0, -0.087867, 0.978148, -0.188432, 0, 0.413383, 0.207912, 0.886503, 0,
        181.476588, 139.239953, 389.177799, 1] },
    'ganymede': { label: 'Ganymede with Jupiter\'s Eagle (4M triangles)', realSize: true, camera: [
        0.951057, 0, -0.309017, 0, -0.074758, 0.970296, -0.230081, 0, 0.299838, 0.241922, 0.922806, 0,
        94.5803, 125.924743, 291.088234, 1] },
    'head-of-david': { label: 'Head of David (1.1M triangles)', realSize: true, camera: [
        0.707107, 0, 0.707107, 0, 0.122788, 0.984808, -0.122788, 0, -0.696364, 0.173648, 0.696364, 0,
        -319.909364, 151.215381, 319.909364, 1] },
    'augustus': { label: 'Augustus of Prima Porta (4M triangles)', realSize: true, camera: [
        0.927184, 0, -0.374607, 0, -0.052135, 0.990268, -0.129039, 0, 0.370961, 0.139173, 0.918161, 0,
        251.963119, 210.077137, 623.630603, 1] },
    'glavenus': { label: 'Glavenus', camera: [
        0.4848291963218869, -6.938893903907228e-18, -0.8746088556571293, 0, -0.07533009256065425, 0.9962839037303908, -0.041758356319859954, 0,
        0.8713587249512548, 0.08613003638530015, 0.4830275243540376, 0, 23.076273094000275, 6.7653774216248, 14.822630983786677, 1] },
    'terrain': { label: 'Terrain', camera: [
        0.7242953632536803, -1.1102230246251565e-16, -0.6894898307946385, 0, -0.4511571209928634, 0.7562050657737049, -0.4739315886028461, 0,
        0.5213957028463604, 0.6543346991396579, 0.5477158228088388, 0, 8.561709328489492, 11.460860759783042, 8.95672568146927, 1] },
    'bearded-man': { label: 'Bearded Man', camera: [
        0.6586894440882616, -1.3877787807814457e-17, 0.752414922929295, 0, 0.13367205033823076, 0.9840924050751759, -0.11702102901499911, 0,
        -0.7404458111199431, 0.17765736200156684, 0.648211279230448, 0, -20.089277049402824, 9.131027464916848, 18.02162149148976, 1] },
};
// The material shown at startup (from the textured library: a coat over metallic flakes, so it shows layering)
let geometryCount = 0; // (ids of the loaded scene geometries)
const CAMERA_FOV = 23.6701655;
const TARGET_DISTANCE = 23.39613;
// The shader ball's texture scale (see App.textureFrame): the scene units spanned by one UV unit (texel density),
// and the radius of the bounding sphere of its OpenPBR objects (measured from standard-shader-ball/openpbr_objects.glb)
const BALL_UV_SPAN = 24.97;
const BALL_RADIUS = 7.414;

class App
{
    constructor()
    {
        this.state = {
            mode: 'pathtrace',
            scene: 'standard-shader-ball',
            material: { name: 'OpenPBR Default', params: defaultParams(), bindings: [], warnings: [], source: 'OpenPBR v1.2 defaults' },
            render: {
                bounces: 8, maxSamples: 4096, maxVolumeSteps: 1024, sssBoundary: 'diffuse', fireflyClamp: 0,
                smoothNormals: true,
                // (denoiseNoise: the noise below which the image is filtered, see Denoiser.noiseLimit)
                denoise: true, denoiseNoise: 0.3,
                fastInteraction: true, rasterGuide: true,
                renderScale: 1, aperture: 0, focusDistance: TARGET_DISTANCE, sssBlur: 0.6, rasterThickness: 0.1,
                lengthScale: 1, emissionNits: 1000,
            },
            display: { exposure: -1.5, tonemap: 3, contrast: 1, saturation: 1 },
            // The default lighting: a white light box, alone (the studio environment is loaded, at intensity 0; the
            // environment menu's entries set their own: a map's intensity, and the sun for maps without one)
            lighting: {
                env: DEFAULT_ENVIRONMENT[1], envName: DEFAULT_ENVIRONMENT[0], envIntensity: 0, envRotation: 0, envVisible: true,
                extractSun: true, backgroundColor: [0.02, 0.02, 0.02],
                // (sunFromMap: the sun was extracted from the environment map, and turns with its rotation)
                sunEnabled: false, sunIntensity: 2.5, sunColor: [1, 1, 1], sunElevation: 22, sunAzimuth: 40, sunAngularDiameter: 5,
                sunFromMap: false,
                // the light box (see arealight.glsl): its irradiance at the object (as the sun's), its size and its
                // distance from the object's center in radii of the object (its bounding sphere)
                areaEnabled: true, areaIntensity: 5.5, areaColor: [1, 1, 1], areaWidth: 2, areaHeight: 1.5,
                areaElevation: 35, areaAzimuth: 120, areaDistance: 4, areaVisible: true,
                groundEnabled: true, groundTint: [0.55, 0.55, 0.55], neutralColor: [0.8, 0.8, 0.8],
            },
        };
        this.paused = false;
        this.dirty = true;
        this.ptReady = false;
        this.ptBusy = null;
        this.merged = null;      // the scene's geometry (see geometry.js): the base one, or with the object displaced
        this.baseMerged = null;  // the scene's geometry as loaded
        this.displaced = null;   // the current geometry's displacement, { param, height } (see displace.js), or null
        this.dispKey = null;     // what the displacement in progress or done is of (displacementSpec's key)
        this.dispJob = null;
        this.ptGeomPromise = null;
        this.env = null;
        this.compileTimes = {};
        this.fps = 0;
        this.sps = 0;
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Setup
    // ---------------------------------------------------------------------------------------------------------------

    async init()
    {
        this.buildUI();
        // The landing: the material library, open while the viewer gets ready behind it (not with a link to a preset,
        // which is the view to show). A material chosen meanwhile is set once the scene is loaded (this.ready), and the
        // pathtracer waits for the choice, so that the first kernel it compiles is the chosen material's (endLanding)
        let resolveReady;
        this.ready = new Promise(r => { resolveReady = r; });
        this.landing = !/[#&]preset=/.test(location.hash);
        if (this.landing) this.openLibrary({ landing: true });
        const canvas = document.getElementById('canvas');
        let renderer;
        try
        {
            renderer = new WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
        }
        catch (e)
        {
            this.closeLibrary();
            this.showProgress('WebGL 2 is required but not available: ' + e.message);
            return;
        }
        canvas.addEventListener('webglcontextlost', e =>
        {
            e.preventDefault();
            console.error('WebGL context lost');
            this.contextLost = true;
            this.showProgress('The GPU context was lost (probably a GPU timeout). Reduce the bounces, volume steps or resolution, then reload the page.');
        });
        renderer.setPixelRatio(1);
        renderer.outputColorSpace = LinearSRGBColorSpace;
        renderer.toneMapping = NoToneMapping;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = PCFSoftShadowMap;
        this.renderer = renderer;

        this.U = createSharedUniforms();
        this.textures = new TextureLibrary();
        this.U.u_texArray.value = this.textures.texture;

        this.camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.05, 5000);
        this.controls = new OrbitControls(this.camera, canvas);
        this.controls.zoomSpeed = 1.5;
        this.controls.addEventListener('change', () => this.onCameraChanged());

        this.showProgress('Generating lookup tables…');
        await nextFrame();
        this.lut = generateLUT(renderer);
        this.U.u_lut.value = this.lut.texture;

        this.display = new Display(renderer);
        this.raster = new Rasterizer(renderer, this.U);
        this.pt = new Pathtracer(renderer, this.U);
        // (the guide of the pathtracer's previews: the rasterizer's image of the reflected light, see Denoiser.preview)
        this.pt.guideSource = (camera, w, h) => this.merged && this.env
            ? this.raster.renderGuide(camera, this.state.render, this.state.lighting, w, h) : null;

        // ground texture
        const gt = new TextureLoader().load(BASE + 'textures/ground.png', () => this.markDirty());
        gt.wrapS = gt.wrapT = RepeatWrapping;
        gt.colorSpace = SRGBColorSpace;
        gt.minFilter = LinearMipmapLinearFilter;
        gt.anisotropy = renderer.capabilities.getMaxAnisotropy();
        this.U.u_groundTexture.value = gt;
        this.U.u_groundHeight.value = 0.01;

        // (observing the canvas also catches layout changes, e.g. the sidebar or the UI being hidden)
        let resizePending = false;
        new ResizeObserver(() =>
        {
            if (resizePending) return;
            resizePending = true;
            requestAnimationFrame(() => { resizePending = false; this.resize(); });
        }).observe(canvas);
        this.resize();
        this.installInput();
        // (the region's first: see RegionWidget)
        this.regionWidget = new RegionWidget(this, document.getElementById('viewport'));
        this.lightWidget = new LightWidget(this, document.getElementById('viewport'));

        this.showProgress('Loading environment…');
        // (the default lighting is the state's, not the environment menu entry's: see the constructor)
        await this.setEnvironment(this.state.lighting.env, { silent: true, defaults: false });
        // a link to a preset (#preset=...: see preset.js), else the OpenPBR defaults, under the landing's library
        let preset = null;
        try { preset = await linkedPreset(); }
        catch (e) { console.error(e); toast('Could not read the preset in the link', 'error', 8000); }
        this.showProgress('Loading scene…');
        await this.loadScene(preset && SCENES[preset.scene] ? preset.scene : this.state.scene);
        this.showProgress('Loading material…');
        if (preset) await this.openPreset(preset, [], 'the link');
        // (the initial loads are done: a material, a scene or an environment can be loaded, while the rasterizer compiles)
        this.isReady = true;
        resolveReady();

        this.applyMaterial();
        this.showProgress('Compiling the rasterizer…');
        const t0 = performance.now();
        await this.display.compile();
        this.compileTimes.raster = await this.raster.compile(this.camera);
        this.compileTimes.rasterTotal = performance.now() - t0;
        console.log(`rasterizer compiled in ${(this.compileTimes.raster/1000).toFixed(2)} s`);
        this.hideProgress();
        this.loop();

        // compile the pathtracer in the background (non-blocking where KHR_parallel_shader_compile is supported)
        this.ensurePathtracer();
    }

    buildUI()
    {
        // toolbar
        const tb = document.getElementById('toolbar');
        this.modeButtons = {
            raster: h('button', { onclick: () => this.setMode('raster'), title: 'Rasterizer (R toggles)' }, 'Raster'),
            pathtrace: h('button', { onclick: () => this.setMode('pathtrace'), title: 'Pathtracer (R toggles)' }, 'Path trace', h('span', { class: 'dot' })),
        };
        this.modeButtons[this.state.mode].classList.add('active');
        const seg = h('div', { class: 'segmented' }, this.modeButtons.raster, this.modeButtons.pathtrace);
        const sceneSel = h('select', { class: 'tb-select', title: 'Scene' },
            Object.entries(SCENES).map(([id, s]) => h('option', { value: id }, s.label)));
        sceneSel.addEventListener('change', () => { if (sceneSel.value !== '@custom') this.loadScene(sceneSel.value); });
        this.sceneSelect = sceneSel;
        this.pauseBtn = button('', () => this.togglePause(), { cls: 'icon ghost', iconName: 'pause', title: 'Pause / resume the pathtracer (Space)' });
        this.regionBtn = button('', () => this.regionWidget.toggle(), { cls: 'icon ghost', iconName: 'region',
            title: 'Render region: drag a rectangle in the view, and the pathtracer renders only that part of it, much faster (B; again to clear it)' });
        tb.append(
            h('div', { class: 'brand' }, h('b', {}, 'OpenPBR Viewer'), h('span', { class: 'badge' }, 'Surface v1.2')),
            seg, this.pauseBtn, this.regionBtn, h('div', { class: 'tb-sep' }), sceneSel, h('div', { class: 'tb-sep' }),
            button('Library', () => this.openLibrary(), { iconName: 'library', title: 'Material library (L)' }),
            button('Open', () => this.openFiles(), { iconName: 'open', title: 'Open MaterialX (.mtlx, or .zip with textures), a preset, an environment, or a model (Ctrl+O)' }),
            button('Save .mtlx', () => this.saveMaterialX(), { iconName: 'save', title: 'Save the material as MaterialX (Ctrl+S)' }),
            button('Share', () => this.showShare(), { iconName: 'link', title: 'Save the whole view (scene, camera, material, lighting, settings) as a preset file or a link' }),
            h('div', { class: 'tb-spacer' }),
            button('', () => this.screenshot(), { cls: 'icon ghost', iconName: 'camera', title: 'Screenshot (P)' }),
            button('', () => this.resetCamera(), { cls: 'icon ghost', iconName: 'reset', title: 'Reset camera (F)' }),
            button('', () => this.toggleFullscreen(), { cls: 'icon ghost', iconName: 'fullscreen', title: 'Fullscreen' }),
            button('', () => this.toggleSidebar(), { cls: 'icon ghost', iconName: 'sidebar', title: 'Toggle the side panel (H hides all UI)' }),
            button('', () => this.showCode(), { cls: 'icon ghost', iconName: 'code', title: 'The shader code, explained (C)' }),
            button('', () => this.showHelp(), { cls: 'icon ghost', iconName: 'help', title: 'Help (?)' }));

        // sidebar
        const sb = document.getElementById('sidebar');
        this.materialPanel = new MaterialPanel(this);
        this.lightingPanel = new LightingPanel(this);
        this.renderPanel = new RenderPanel(this);
        const tabs = { Material: this.materialPanel.el, Lighting: this.lightingPanel.el, Render: this.renderPanel.el };
        const body = h('div', { class: 'tab-body' });
        const tabBar = h('div', { class: 'tabs' });
        const show = name =>
        {
            this.activeTab = name; // (the light box's handles are shown with the Lighting tab)
            body.innerHTML = '';
            body.append(tabs[name]);
            for (const b of tabBar.children) b.classList.toggle('active', b.textContent === name);
        };
        for (const name of Object.keys(tabs)) tabBar.append(h('button', { onclick: () => show(name) }, name));
        sb.append(tabBar, body);
        show('Material');

        // status bar
        this.status = {
            mode: h('span'), info: h('span', { class: 'grow' }), spp: h('div', { class: 'spp-bar' }, h('div')), right: h('span'),
        };
        document.getElementById('statusbar').append(this.status.mode, this.status.spp, this.status.info, this.status.right);
        this.materialPanel.refresh(true);
    }

    showProgress(text, frac = null)
    {
        const ov = document.getElementById('viewport-overlay');
        if (!this.progressEl)
        {
            this.progressText = h('div');
            this.progressBar = h('div', { class: 'bar indeterminate' }, h('div'));
            this.progressEl = h('div', { class: 'vp-progress' }, this.progressText, this.progressBar);
        }
        if (!this.progressEl.parentNode) ov.append(this.progressEl);
        this.progressText.textContent = text;
        this.progressBar.classList.toggle('indeterminate', frac == null);
        this.progressBar.firstChild.style.width = frac == null ? '' : (100*frac).toFixed(1) + '%';
    }

    hideProgress() { if (this.progressEl) this.progressEl.remove(); }

    resize()
    {
        const canvas = this.renderer.domElement;
        const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
        const key = `${w}x${h}@${this.state.render.renderScale}`;
        if (key === this.sizeKey) return;
        this.sizeKey = key;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w/h;
        this.camera.updateProjectionMatrix();
        const s = this.state.render.renderScale;
        const rw = Math.max(1, Math.round(w*s)), rh = Math.max(1, Math.round(h*s));
        this.pt.setSize(rw, rh);
        this.raster.setSize(rw, rh);
        this.markDirty();
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Scene, environment, pathtracer readiness
    // ---------------------------------------------------------------------------------------------------------------

    async loadScene(id, customFile = null)
    {
        const prevBusy = this.ptBusy;
        try
        {
            let parts;
            if (customFile)
            {
                this.showProgress(`Loading ${customFile.name}…`, 0);
                this.customModel = customFile; // (for presets)
                const url = URL.createObjectURL(customFile);
                const meshes = await loadGLTFMeshes(url, f => this.showProgress(`Loading ${customFile.name}…`, f));
                URL.revokeObjectURL(url);
                parts = [{ meshes: [], matId: MAT_PROPS }, { meshes, matId: MAT_OPENPBR }];
            }
            else
            {
                const label = SCENES[id].label;
                const props = await loadGLTFMeshes(BASE + id + '/neutral_objects.glb', f => this.showProgress(`Loading ${label} (props)…`, f));
                const obj = await loadGLTFMeshes(BASE + id + '/openpbr_objects.glb', f => this.showProgress(`Loading ${label}…`, f));
                parts = [{ meshes: props, matId: MAT_PROPS }, { meshes: obj, matId: MAT_OPENPBR }];
            }
            this.showProgress('Preparing geometry…');
            await nextFrame();
            const merged = mergeParts(parts);
            if (!merged.ranges[MAT_OPENPBR]) throw new Error('the model has no triangles');
            merged.id = ++geometryCount;
            this.cancelDisplacement();
            this.merged = this.baseMerged = merged;
            this.displaced = null;
            this.U.u_displaced.value = false;
            this.state.scene = customFile ? '@custom' : id;
            this.raster.setGeometry(merged);
            this.applyMaterial();
            if (customFile)
            {
                let opt = [...this.sceneSelect.options].find(o => o.value === '@custom');
                if (!opt) { opt = h('option', { value: '@custom' }); this.sceneSelect.append(opt); }
                opt.textContent = customFile.name;
                const b = merged.bounds[MAT_OPENPBR];
                this.U.u_groundHeight.value = b.min.y;
            }
            else this.U.u_groundHeight.value = 0.01;
            this.sceneSelect.value = this.state.scene;
            this.resetCamera();

            // the pathtracer BVH is (re)built on demand
            if (this.basePtGeom && this.basePtGeom !== this.ptGeom) this.basePtGeom.dispose();
            if (this.ptGeom) { this.ptGeom.dispose(); this.ptGeom = null; }
            this.basePtGeom = null;
            this.cancelBvhBuild();
            this.cancelBvhUpgrade();
            this.geomSeq = (this.geomSeq || 0) + 1;
            this.ptGeomPromise = null;
            this.ptReady = false;
            if (this.state.mode === 'pathtrace' || this.pt.compiled) this.ensurePathtracer();
            this.hideProgress();
            this.markDirty(true);
        }
        catch (e)
        {
            console.error(e);
            this.hideProgress();
            toast(`Could not load the scene: ${e.message}`, 'error', 8000);
            this.sceneSelect.value = this.state.scene;
        }
    }

    // Compile the pathtracer kernel and build the BVH (both once; in the background). At the landing, not before a
    // material is chosen (see endLanding)
    async ensurePathtracer()
    {
        if (this.ptReady || !this.merged || this.landing) return;
        const merged = this.merged;
        const jobs = [];
        if (!this.pt.compiled && !this.ptCompilePromise)
        {
            this.ptCompilePromise = this.pt.compile().then(ms =>
            {
                this.compileTimes.pathtracer = ms;
                console.log(`pathtracer compiled in ${(ms/1000).toFixed(2)} s`);
            }).catch(e => { console.error(e); toast('Pathtracer compilation failed (see the console)', 'error', 10000); throw e; });
        }
        if (this.ptCompilePromise) jobs.push(this.ptCompilePromise);
        if (!this.ptGeomPromise)
        {
            this.cancelBvhBuild();
            const job = this.bvhJob = { kind: 'pathtracer', topo: merged.topo, next: null, cancel: null };
            this.bvhProgress = 0;
            const t0 = performance.now(), fast = !!merged.displaced;
            this.ptGeomPromise = buildPathtracerGeometry(merged, p => { if (this.bvhJob === job) this.bvhProgress = p; }, job, fast).then(g =>
            {
                if (this.bvhJob === job) this.bvhJob = null;
                // (the same triangles moved while it was built, by a change of the Height: it's refitted to them)
                const now = this.merged;
                if (job.cancelled || (now !== merged && !(merged.topo && now?.topo === merged.topo))) { g.dispose(); return null; }
                this.compileTimes.bvh = performance.now() - t0;
                console.log(`BVH built in ${(this.compileTimes.bvh/1000).toFixed(2)} s (${merged.numTriangles} triangles)`);
                if (now !== merged) this.refitBvh(g, now);
                g.topo = now.topo;
                this.ptGeom = g;
                this.pt.setGeometry(g, now);
                if (fast) this.upgradeBvh();
                return g;
            }, e => { if (e.message === 'cancelled') return null; throw e; });
        }
        jobs.push(this.ptGeomPromise);
        this.updateModeDot();
        try
        {
            await Promise.all(jobs);
            if (this.merged === merged && this.ptGeom)
            {
                this.ptReady = true;
                this.markDirty(true);
            }
        }
        catch (e) { console.error(e); }
        this.updateModeDot();
    }

    updateModeDot()
    {
        const dot = this.modeButtons.pathtrace.querySelector('.dot');
        dot.className = 'dot ' + (this.ptReady ? 'ready' : 'busy');
        dot.title = this.ptReady ? 'ready' : 'preparing…';
    }

    // Load an environment (a path under the base URL, '@white', '@black', or a File). defaults: apply the menu entry's
    // settings (intensity, rotation, the sun for maps without one); a sun extracted from the map (see extractSun)
    // replaces the sun light in any case.
    async setEnvironment(src, { silent = false, defaults = true } = {})
    {
        const L = this.state.lighting;
        try
        {
            if (!silent) this.showProgress('Loading environment…');
            const token = this.envToken = (this.envToken || 0) + 1; // (the last request wins)
            let env;
            const opts = { extract: L.extractSun };
            if (src === '@white') env = constantEnvironment([1, 1, 1], 'Uniform white');
            else if (src === '@black') env = constantEnvironment([0, 0, 0], 'Black');
            else if (typeof src === 'string') env = await loadEnvironment(BASE + src, null, opts);
            else env = await loadEnvironment(src, src.name, opts);
            if (token !== this.envToken) { env.texture.dispose(); env.pmremSource.dispose(); return; }
            this.envSource = src;
            const entry = typeof src === 'string' ? ENVIRONMENTS.find(e => e[1] === src) : null;
            if (L.sunFromMap && !env.sun) L.sunEnabled = false; // (the sun of the previous map is gone)
            if (defaults)
            {
                const d = (entry && entry[2]) || {};
                L.envIntensity = d.intensity ?? 1;
                L.envRotation = d.rotation ?? 0;
                if (!env.sun && d.sun)
                {
                    const s = d.sun;
                    L.sunEnabled = s.enabled ?? L.sunEnabled;
                    if (s.elevation != null) L.sunElevation = s.elevation;
                    if (s.azimuth != null) L.sunAzimuth = s.azimuth;
                    if (s.intensity != null) L.sunIntensity = s.intensity;
                    L.sunColor = s.color ? s.color.slice() : [1, 1, 1];
                    L.sunAngularDiameter = s.angularDiameter ?? 5;
                }
            }
            L.sunFromMap = !!env.sun;
            if (env.sun)
            {
                // the light extracted from the map: its direction turns with the map's rotation (see onLightingChanged)
                const [x, y, z] = env.sun.dir, E = env.sun.irradiance, m = Math.max(...E);
                this.sunMapAzimuth = Math.atan2(z, x)*180/Math.PI;
                L.sunEnabled = true;
                L.sunElevation = +(Math.asin(Math.min(1, Math.max(-1, y)))*180/Math.PI).toFixed(2);
                L.sunAzimuth = this.linkedSunAzimuth();
                L.sunIntensity = +m.toPrecision(4);
                L.sunColor = E.map(v => +(v/m).toFixed(4));
                L.sunAngularDiameter = +env.sun.angularDiameter.toFixed(2);
                console.log(`sun extracted from the map: ${(100*env.sun.share).toFixed(0)}% of its power, ${env.sun.pixels} pixels, ` +
                            `elevation ${L.sunElevation}°, irradiance ${E.map(v => v.toFixed(2)).join(', ')}`);
            }
            const tables = buildSamplingTables(env.lum);
            const pmrem = buildPMREM(this.renderer, env.pmremSource);
            env.pmremSource.dispose();
            const old = this.env;
            this.env = env;
            this.env.tables = tables;
            this.env.pmrem = pmrem;
            this.raster.setPMREM(pmrem);
            this.pt.setEnvironment(tables);
            if (old)
            {
                old.texture.dispose(); old.pmrem.dispose(); old.tables.cdf.dispose(); old.tables.marginal.dispose();
            }
            L.env = typeof src === 'string' ? src : '@file:' + src.name;
            L.envName = typeof src === 'string' ? (entry || [src])[0] : src.name;
            this.lightingPanel.refresh();
            this.markDirty();
        }
        catch (e)
        {
            console.error(e);
            toast(`Could not load the environment: ${e.message}`, 'error', 8000);
            this.lightingPanel.refresh();
        }
        finally { if (!silent) this.hideProgress(); }
    }

    hasUV() { return !!(this.merged && this.merged.hasUV[MAT_OPENPBR]); }
    // Whether the scene is at its real size, in centimeters (see SCENES)
    isRealSize() { return !!SCENES[this.state.scene]?.realSize; }

    // A length in the scene, for the UI: in mm or cm in the real-size scenes, otherwise relative to the object's size
    // (short: "of R" for "of the radius")
    lengthText(x, short = false)
    {
        if (this.isRealSize()) return x >= 1 ? `${+x.toPrecision(2)} cm` : `${+(10*x).toPrecision(2)} mm`;
        const R = this.baseMerged?.bounds[MAT_OPENPBR]?.getBoundingSphere(new Sphere()).radius || 1;
        return `${+(100*x/R).toPrecision(2)}% of ${short ? 'R' : 'the radius'}`;
    }

    // The scale of the textures. The library's materials are made for the shader ball, where one UV unit spans
    // BALL_UV_SPAN = 25 cm, and their tilings (repeats per UV unit) give their features (weave, grain, chips) their
    // real size. On the real-size scenes (in centimeters), the UVs are scaled by the model's span of one UV unit
    // relative to the ball's (so a texture has the same size in centimeters), and triplanar projection (for models
    // without UVs) repeats every BALL_UV_SPAN. The other models have no real scale (a monster, a terrain): there the
    // textures cover the same fraction of the object as on the ball (of radius BALL_RADIUS, its bounding sphere).
    textureFrame()
    {
        const m = this.baseMerged; // (not the displaced geometry: the textures stay where they are)
        if (!m || !m.bounds[MAT_OPENPBR]) return { uv: 1, triplanar: 1/BALL_UV_SPAN };
        const span = m.uvDensity[MAT_OPENPBR];
        if (SCENES[this.state.scene]?.realSize)
            return { uv: span > 0 ? span/BALL_UV_SPAN : 1, triplanar: 1/BALL_UV_SPAN };
        const R = Math.max(m.bounds[MAT_OPENPBR].getBoundingSphere(new Sphere()).radius, 1e-6);
        const uv = span > 0 ? (span/R)/(BALL_UV_SPAN/BALL_RADIUS) : 1;
        return { uv, triplanar: BALL_RADIUS/(BALL_UV_SPAN*R) };
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Material
    // ---------------------------------------------------------------------------------------------------------------

    applyMaterial()
    {
        const M = this.state.material;
        // (the binding whose relief the geometry is displaced by shades with the Height of the geometry shown, which
        // follows a change of the Height a moment later: see displace.js)
        updateMaterialUniforms(this.U, M, this.textures, this.hasUV(), { ...this.textureFrame(), displaced: this.displaced });
        this.pt.setFeatures(materialFeatures(M.params, M.bindings));
        this.markDirty();
        this.updateDisplacement();
    }

    // ---- displacement (see displace.js)
    // When the material's displacement changes, the object is displaced again (in a worker), and the scene geometry
    // replaced: in the rasterizer at once, in the pathtracer once its BVH is rebuilt or refitted (the samples meanwhile
    // are of the previous geometry, all of it consistent). A change that needs the mesh refined again (the detail, the
    // model, or a texture's texels that set the edge length) waits for a pause in the changes (300 ms), since it takes a
    // second or more; one that keeps the refined mesh (the Height, most placements) starts at once, so that dragging the
    // Height slider updates the relief a few times a second. Its progress is shown in the view (paintTask).
    updateDisplacement()
    {
        const spec = displacementSpec(this), key = spec ? spec.key : null;
        if (key === this.dispKey) return;
        // (a job in progress on the same refined mesh is let finish, its relief shown, and the latest change run
        // after it: while the Height slider is dragged, the relief follows it a few times a second)
        if (spec && this.dispJob && this.dispJob.refineKey === spec.job.refineKey)
        {
            clearTimeout(this.dispTimer);
            this.dispKey = key;
            this.dispNext = spec;
            return;
        }
        this.cancelDisplacement();
        this.dispKey = key;
        if (!spec)
        {
            if (this.merged !== this.baseMerged) this.setSceneGeometry(this.baseMerged, null);
            this.paintTask();
            return;
        }
        const sameMesh = spec.job.refineKey === this.dispRefineKey;
        this.dispStatus = { busy: true, progress: 0, stage: 'waiting', sameMesh };
        this.materialPanel?.paintDisplacement?.();
        this.paintTask();
        this.dispTimer = setTimeout(() => this.startDisplacement(spec), sameMesh ? 0 : 300);
    }

    startDisplacement(spec)
    {
        const t0 = performance.now(), base = this.baseMerged;
        const sameMesh = spec.job.refineKey === this.dispRefineKey;
        // (a BVH being built for the previous refined mesh won't be used: this one has other triangles)
        if (!sameMesh && this.bvhJob?.kind === 'scene') this.cancelBvhBuild();
        const job = this.dispJob = runDisplacement(base, spec, (f, stage) =>
        {
            if (this.dispJob !== job) return;
            // (the last result stays shown while the same refined mesh is displaced again)
            const last = this.dispStatus?.triangles && job.refineKey === this.dispRefineKey ? this.dispStatus : {};
            this.dispStatus = { ...last, busy: true, progress: f, stage, sameMesh };
            this.materialPanel?.paintDisplacement?.();
            this.paintTask();
        });
        job.refineKey = spec.job.refineKey;
        const next = () =>
        {
            const n = this.dispNext;
            this.dispNext = null;
            if (n && n.key === this.dispKey && this.baseMerged === base) this.startDisplacement(n);
        };
        job.promise.then(merged =>
        {
            if (this.dispJob !== job || this.baseMerged !== base) return;
            this.dispJob = null;
            this.dispRefineKey = spec.job.refineKey;
            const ms = performance.now() - t0, st = merged.displaced;
            console.log(`displaced: ${st.triangles} triangles in ${(ms/1000).toFixed(2)} s (refinement ${(st.refineMs/1000).toFixed(2)} s)`);
            const [lo, hi] = st.range;
            this.dispStatus = { busy: !!this.dispNext, progress: 0, stage: 'heights', triangles: st.triangles, ms, upgrading: !!this.bvhUpgrade,
                                relief: `${this.lengthText(hi - lo)} deep`, edges: this.lengthText(st.edgeLength),
                                baseTriangles: base.ranges[MAT_OPENPBR][1]/3 };
            this.setSceneGeometry(merged, { param: spec.binding.param, height: spec.D.height });
            next();
        }).catch(e =>
        {
            if (this.dispJob !== job) return;
            this.dispJob = null;
            if (e.message === 'cancelled') { next(); return; }
            console.error(e);
            this.dispNext = null;
            this.dispStatus = { busy: false, error: e.message };
            this.materialPanel?.paintDisplacement?.();
            this.paintTask();
            toast(`Displacement failed: ${e.message}`, 'error');
        });
    }

    cancelDisplacement()
    {
        clearTimeout(this.dispTimer);
        this.dispNext = null;
        if (this.dispJob) { this.dispJob.cancel(); this.dispJob = null; }
        this.dispKey = null;
        this.dispStatus = null;
        this.paintTask();
    }

    // The progress of the displacement (and of its BVH), at the bottom left of the view
    paintTask()
    {
        const s = this.dispStatus;
        const show = s && (s.busy || s.bvh);
        if (!this.taskEl)
        {
            this.taskText = h('span');
            this.taskBar = h('div', { class: 'bar' }, h('div'));
            this.taskEl = h('div', { class: 'vp-task' }, this.taskText, this.taskBar);
        }
        if (!show) { this.taskEl.remove(); return; }
        if (!this.taskEl.parentNode) document.getElementById('viewport-overlay').append(this.taskEl);
        // (while the BVH of a newly refined mesh is built, the build stays shown: a change of the Height meanwhile
        // displaces the same mesh again in a fraction of a second, and the build is refitted to it, see setSceneGeometry)
        const building = this.bvhJob?.kind === 'scene' && (!s.busy || s.sameMesh);
        const displacing = s.busy && !building;
        const f = displacing ? (s.stage === 'waiting' ? null : s.progress || 0) : (this.bvhProgress || 0);
        this.taskText.textContent = displacing ? `Displacing${s.stage && s.stage !== 'waiting' && s.stage !== 'done' ? `: ${s.stage}` : '…'}` :
                                    s.refit && !building ? 'Updating the BVH…' : 'Building the BVH…';
        this.taskBar.classList.toggle('indeterminate', f == null || (!displacing && !building && s.refit));
        this.taskBar.firstChild.style.width = f == null ? '' : `${(100*f).toFixed(1)}%`;
    }

    // Replace the scene's geometry (the base one, or with the object displaced as 'displaced' says: { param, height }):
    // the rasterizer's meshes, the material's shading of that relief, and the pathtracer's BVH (built in
    // the background if the pathtracer is in use, and the swap made when it's ready, so that both renderers change
    // together). The base geometry's BVH is kept, for going back to it.
    async setSceneGeometry(merged, displaced)
    {
        const seq = this.geomSeq = (this.geomSeq || 0) + 1;
        if (!this.ptGeom)
        {
            // (the pathtracer's first BVH, of these triangles, may be being built: it's refitted to them when it's done)
            const job = this.bvhJob;
            this.swapSceneGeometry(null, merged, displaced, !!(job && job.kind === 'pathtracer' && merged.topo && job.topo === merged.topo));
            return;
        }
        if (this.merged === this.baseMerged) this.basePtGeom = this.ptGeom;
        let g = merged === this.baseMerged ? this.basePtGeom : null;
        // The BVH of these triangles is being built (the first of a newly refined mesh, and the Height changed
        // meanwhile): it's let finish, then refitted to these positions. (Built again for each change, the builds in
        // flight competed for the CPU, each taking seconds, and the progress shown jumped from one to another.)
        const job = this.bvhJob;
        if (!g && job && job.kind === 'scene' && merged.topo && job.topo === merged.topo)
        {
            job.next = { merged, displaced };
            if (this.dispStatus) { this.dispStatus.bvh = true; this.dispStatus.refit = false; this.paintTask(); }
            return;
        }
        this.cancelBvhBuild();
        // The same triangles as the current displaced geometry's, moved (a change of the Height, or of a placement that
        // kept the refined mesh): its BVH is refitted to them, which takes a fraction of the time of a build (its
        // splits stay those of the first build; a displacement moves the triangles by a little of the object's size)
        if (!g && merged.topo && this.ptGeom !== this.basePtGeom && this.ptGeom.topo === merged.topo)
        {
            if (this.dispStatus) { this.dispStatus.bvh = true; this.dispStatus.refit = true; this.paintTask(); }
            await nextFrame();
            if (seq !== this.geomSeq) return;
            this.refitBvh(this.ptGeom, merged);
            g = this.ptGeom;
        }
        const fast = !g && !!merged.displaced;
        if (!g)
        {
            // (a displaced object: a quick BVH first, then the best one in the background, see upgradeBvh)
            this.cancelBvhUpgrade();
            const job = this.bvhJob = { kind: 'scene', topo: merged.topo, next: null, cancel: null };
            this.bvhProgress = 0;
            if (this.dispStatus) { this.dispStatus.bvh = true; this.dispStatus.refit = false; this.materialPanel?.paintDisplacement?.(); this.paintTask(); }
            const t0 = performance.now();
            try { g = await buildPathtracerGeometry(merged, p => { if (this.bvhJob === job) { this.bvhProgress = p; this.paintTask(); } }, job, fast); }
            catch (e) { if (e.message === 'cancelled') return; throw e; }
            if (this.bvhJob !== job || merged.id !== this.baseMerged?.id) { g.dispose(); return; }
            this.bvhJob = null;
            this.compileTimes.bvh = performance.now() - t0;
            console.log(`BVH built in ${(this.compileTimes.bvh/1000).toFixed(2)} s (${merged.numTriangles} triangles)`);
            // (the triangles moved while it was built: to their latest positions)
            if (job.next) { ({ merged, displaced } = job.next); this.refitBvh(g, merged); }
        }
        this.swapSceneGeometry(g, merged, displaced);
        if (fast) this.upgradeBvh();
    }

    // The BVH of a displaced object is built first with quick splits (see buildPathtracerGeometry: for 4M triangles,
    // 3 s rather than 13 s, its samples ~20% slower), then here with the best ones (SAH), in the background. When it's
    // ready, it's refitted to the vertices' latest positions (the Height may have changed meanwhile) and swapped in at
    // the next sample, without restarting the accumulation: the triangles are the same.
    async upgradeBvh()
    {
        this.cancelBvhUpgrade();
        const merged = this.merged, topo = merged?.topo;
        if (!this.ptGeom || !topo) return;
        const job = this.bvhUpgrade = { topo, cancel: null };
        if (this.dispStatus) { this.dispStatus.upgrading = true; this.materialPanel?.paintDisplacement?.(); }
        const t0 = performance.now();
        let g;
        try { g = await buildPathtracerGeometry(merged, null, job); }
        catch (e) { if (e.message !== 'cancelled') console.warn('the BVH upgrade failed:', e); return; }
        if (this.bvhUpgrade !== job || !this.ptGeom || this.ptGeom.topo !== topo) { g.dispose(); return; }
        this.bvhUpgrade = null;
        if (this.merged !== merged) refitPathtracerGeometry(g, this.merged);
        g.topo = topo;
        const old = this.ptGeom;
        this.ptGeom = g;
        this.ptGeomPromise = Promise.resolve(g);
        this.pt.setGeometry(g, this.merged, true, () => { if (old !== this.basePtGeom) old.dispose(); });
        if (this.dispStatus) { this.dispStatus.upgrading = false; this.materialPanel?.paintDisplacement?.(); }
        console.log(`BVH upgraded (SAH) in ${((performance.now() - t0)/1000).toFixed(2)} s (${this.merged.numTriangles} triangles)`);
    }

    cancelBvhUpgrade()
    {
        const job = this.bvhUpgrade;
        this.bvhUpgrade = null;
        if (this.dispStatus) this.dispStatus.upgrading = false;
        job?.cancel?.();
    }

    // Both renderers take the geometry merged, the pathtracer with g, its BVH (null: built when the pathtracer needs it,
    // or keepBuild: by the build in flight)
    swapSceneGeometry(g, merged, displaced, keepBuild = false)
    {
        if (this.bvhUpgrade && this.bvhUpgrade.topo !== merged.topo) this.cancelBvhUpgrade();
        if (this.ptGeom && this.ptGeom !== g && this.ptGeom !== this.basePtGeom) this.ptGeom.dispose();
        if (g) g.topo = merged.topo;
        this.merged = merged;
        this.displaced = displaced;
        this.U.u_displaced.value = !!displaced;
        this.raster.setGeometry(merged);
        if (g) { this.ptGeom = g; this.pt.setGeometry(g, merged); this.ptGeomPromise = Promise.resolve(g); }
        else { this.ptGeom = null; if (!keepBuild) this.ptGeomPromise = null; this.ptReady = false; }
        const M = this.state.material;
        updateMaterialUniforms(this.U, M, this.textures, this.hasUV(), { ...this.textureFrame(), displaced: this.displaced });
        if (this.dispStatus) { this.dispStatus.bvh = false; this.dispStatus.refit = false; }
        this.materialPanel?.paintDisplacement?.();
        this.paintTask();
        this.markDirty(true);
        // (the pathtracer may have been waiting for the previous geometry's BVH: it's ready when this one is)
        if (!this.ptReady && (this.state.mode === 'pathtrace' || this.pt.compiled)) this.ensurePathtracer();
    }

    refitBvh(g, merged)
    {
        const t0 = performance.now();
        refitPathtracerGeometry(g, merged);
        console.log(`BVH refitted in ${((performance.now() - t0)/1000).toFixed(2)} s (${merged.numTriangles} triangles)`);
    }

    // Stop the BVH build in flight, if any (its worker is terminated: see buildPathtracerGeometry; one that has just
    // finished is discarded)
    cancelBvhBuild()
    {
        const job = this.bvhJob;
        this.bvhJob = null;
        if (job) job.cancelled = true;
        job?.cancel?.();
    }

    onParamChanged() { this.applyMaterial(); }
    onBindingChanged(name)
    {
        this.applyMaterial();
        this.materialPanel.paintRow(PARAM_BY_NAME[name]);
    }
    onTexturePlacementChanged() { this.applyMaterial(); }
    // a change of the image's interpretation (e.g. a height map for bump mapping): the texture array is rebuilt
    async onBindingImageChanged(name)
    {
        await this.textures.rebuild(this.state.material.bindings);
        this.applyMaterial();
        this.materialPanel.paintRow(PARAM_BY_NAME[name]);
    }
    onMaterialNameChanged() {}

    async bindTextureFile(param, file)
    {
        try
        {
            const id = await this.textures.add(file, file.name);
            const M = this.state.material;
            const existing = M.bindings.find(b => b.param === param);
            if (existing && !existing.procedural) existing.texture = id;
            else
            {
                // (with the placements linked, a new texture is placed as the others)
                const ref = M.linkedPlacement !== false ? M.bindings.find(b => !b.procedural) : null;
                const place = ref ? { scale: ref.scale.slice(), offset: ref.offset.slice(), rotation: ref.rotation || 0,
                                      triplanar: !!ref.triplanar, triplanarSharpness: ref.triplanarSharpness ?? 4 } : {};
                M.bindings = M.bindings.filter(b => b.param !== param);
                M.bindings.push(newBinding(param, id, place));
                this.textureMultipliesParam(param);
            }
            await this.textures.rebuild(M.bindings);
            this.applyMaterial();
            this.materialPanel.refresh();
            this.materialPanel.toggleEditor(param, true);
        }
        catch (e)
        {
            console.error(e);
            toast(`Could not load the image ${file.name}: ${e.message}`, 'error');
        }
    }

    // A texture or pattern multiplies the parameter's value: start from 1, so that it shows as it is
    textureMultipliesParam(param)
    {
        const M = this.state.material, p = PARAM_BY_NAME[param];
        if (p.type === 'color') M.params[param] = [1, 1, 1];
        else if (p.type === 'float' && !SCALED_PARAMS.includes(param)) M.params[param] = 1;
    }

    // Texture a parameter with a procedural pattern (see PATTERNS in textures.js), replacing its binding if any
    async bindProcedural(param, pattern)
    {
        const M = this.state.material;
        const existing = M.bindings.find(b => b.param === param);
        M.bindings = M.bindings.filter(b => b.param !== param);
        M.bindings.push(newProceduralBinding(param, pattern));
        if (!existing) this.textureMultipliesParam(param);
        await this.textures.rebuild(M.bindings);
        this.applyMaterial();
        this.materialPanel.refresh();
        this.materialPanel.toggleEditor(param, true);
    }

    // Texture a parameter with the image or the pattern that another parameter (from) uses, placed as it is there, so
    // that the two stay in register: e.g. the base color's image as the roughness's variation (its luminance) or as
    // a bump (a height map), or a pattern's cracks in the color, the roughness and the normal alike.
    async bindExistingTexture(param, from)
    {
        const M = this.state.material, src = M.bindings.find(b => b.param === from);
        if (!src || from === param || !PARAM_BY_NAME[param]) return;
        const p = PARAM_BY_NAME[param], pSrc = PARAM_BY_NAME[from];
        const existing = M.bindings.find(b => b.param === param);
        const place = { scale: (src.scale || [1, 1]).slice(), offset: (src.offset || [0, 0]).slice(), rotation: src.rotation || 0 };
        let b;
        if (src.procedural)
        {
            // the same pattern (and seed), mixing between this parameter's own two values
            const own = newProceduralBinding(param, src.procedural.pattern);
            b = { ...own, ...place, space: src.space,
                  procedural: { ...src.procedural, color1: own.procedural.color1, color2: own.procedural.color2 } };
        }
        else
        {
            const normalMap = pSrc.type === 'normal' && !src.bump; // (else the image is a color, a scalar or a height)
            b = newBinding(param, src.texture, { ...place, triplanar: !!src.triplanar, triplanarSharpness: src.triplanarSharpness ?? 4 });
            if (p.type === 'normal') { b.bump = !normalMap; b.flipY = normalMap && !!src.flipY; }
            else
            {
                b.colorspace = normalMap ? 'linear' : src.colorspace;
                // a color takes the image's color; a scalar its channel, or the luminance of its color
                b.channel = (p.type === 'color' || p.type === 'vector') ? 'rgb' : (src.channel && src.channel !== 'rgb') ? src.channel : 'lum';
            }
        }
        M.bindings = M.bindings.filter(x => x.param !== param);
        M.bindings.push(b);
        if (!existing) this.textureMultipliesParam(param);
        await this.textures.rebuild(M.bindings);
        this.applyMaterial();
        this.materialPanel.refresh();
        this.materialPanel.toggleEditor(param, true);
    }

    async removeBinding(param)
    {
        const M = this.state.material;
        M.bindings = M.bindings.filter(b => b.param !== param);
        await this.textures.rebuild(M.bindings);
        this.applyMaterial();
        this.materialPanel.refresh();
    }

    async setMaterial(mat)
    {
        // texture placements are edited together if they're all the same (as in the library's materials)
        mat.textureSize = mat.textureSize ?? 1;
        const images = mat.bindings.filter(b => !b.procedural);
        mat.linkedPlacement = mat.linkedPlacement ?? images.every(b => samePlacement(b, images[0]));
        this.state.material = mat;
        await this.textures.rebuild(mat.bindings);
        this.applyMaterial();
        this.materialPanel.refresh(true);
        this.markDirty(true);
        // (a material set otherwise than from the library's window, e.g. a file dropped on it, closes it; at the landing,
        // the pathtracer is prepared now, for this material)
        this.closeLibrary();
        this.endLanding();
    }

    async resetMaterial()
    {
        await this.setMaterial({ name: 'OpenPBR Default', params: defaultParams(), bindings: [], warnings: [], source: 'OpenPBR v1.2 defaults' });
    }

    // The material library (L); at the landing, it's open until a material is chosen (see init)
    openLibrary(options) { return openLibrary(this, options); }
    closeLibrary()
    {
        const m = this.libraryModal;
        this.libraryModal = null;
        m?.close();
    }
    // The end of the landing: a material was set, or the library closed without one (the OpenPBR defaults stay). The
    // pathtracer waited for it (ensurePathtracer): its first kernel is the material's, not the defaults' one, which a
    // choice would have replaced at once
    endLanding()
    {
        if (!this.landing) return;
        this.landing = false;
        this.ensurePathtracer();
    }

    async loadLibraryMaterial(item)
    {
        try
        {
            const { parsed, text } = await fetchLibraryMaterial(item);
            const m = parsed.materials[0];
            const source = `Library: ${item.file}`;
            if (m.bindings.length)
            {
                // a textured material: imported with its images
                const resources = await fetchLibraryTextures(item, m.bindings);
                await this.importMaterialX(text, item.file, resources, { source, quiet: true, name: item.name });
                return;
            }
            await this.setMaterial({ name: item.name || m.name, params: cloneParams(m.params), bindings: [], warnings: m.warnings.slice(),
                                     source });
        }
        catch (e)
        {
            console.error(e);
            toast(`Could not load ${item.file}: ${e.message}`, 'error');
        }
    }

    // Import a MaterialX document; resources: [{ path, blob }] for the referenced textures. Options: name (else the
    // document's), source (the description of the material's origin), quiet (no notification unless there are warnings).
    async importMaterialX(text, sourceName, resources = [], { name = null, source = null, quiet = false } = {})
    {
        let parsed;
        try { parsed = parseMaterialX(text); }
        catch (e) { toast(`${sourceName}: ${e.message}`, 'error', 8000); return; }
        const m = parsed.materials[0];
        const warnings = [...parsed.warnings, ...m.warnings];
        if (parsed.materials.length > 1)
            warnings.unshift(`${parsed.materials.length} materials in the document; loaded "${m.name}" (others: ${parsed.materials.slice(1).map(x => x.name).join(', ')})`);
        const norm = p => p.replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase();
        const base = p => norm(p).split('/').pop();
        const bindings = [];
        for (const b of m.bindings)
        {
            if (b.procedural)
            {
                const { bumpUV, ...rest } = b;
                if (rest.space !== 'uv')
                {
                    // (in object space, the document's tiling is per object-space unit, and a bump's scale is relative to
                    // the UVs (see proceduralBinding in export.js): here the tiling is relative to the object's size)
                    const span = this.merged?.uvDensity[MAT_OPENPBR] || 0;
                    if (bumpUV && span > 0) rest.normalScale *= rest.scale[0]*span;
                    rest.scale = rest.scale.map(x => x/this.textureFrame().triplanar);
                }
                bindings.push(rest);
                continue;
            }
            const want = norm(b.file);
            const res = resources.find(r => norm(r.path) === want) || resources.find(r => norm(r.path).endsWith('/' + want)) ||
                        resources.find(r => base(r.path) === base(b.file));
            if (!res) { warnings.push(`texture not found: ${b.file} (${b.param} left untextured)`); continue; }
            try
            {
                const id = await this.textures.add(res.blob, res.path, res.url);
                const { file, ...rest } = b;
                // (triplanar tiling is per object-space unit in the document; here it's relative to the object's size)
                if (rest.triplanar) rest.scale = rest.scale.map(x => x/this.textureFrame().triplanar);
                bindings.push({ ...rest, texture: id });
            }
            catch (e) { warnings.push(`could not decode ${b.file}: ${e.message}`); }
        }
        // (a displacement's scale, in object units per unit of the height, as the Height relative to the bump's relief)
        for (const b of bindings)
        {
            if (b.displaceScale == null) continue;
            const H = displacementHeight(this, b, b.displaceScale);
            if (H > 16) warnings.push(`the displacement is ${H.toPrecision(3)} times the bump's relief: limited to 16`);
            b.displace.height = Math.min(Math.max(H, 0), 16);
            delete b.displaceScale;
        }
        await this.setMaterial({ name: name || m.name, params: m.params, bindings, warnings, source: source || `${sourceName} (${m.shaderType})` });
        if (!quiet || warnings.length)
            toast(`Loaded "${m.name}" from ${sourceName}` + (warnings.length ? ` — ${warnings.length} note${warnings.length > 1 ? 's' : ''}` : ''),
                  warnings.length ? 'warn' : 'info');
    }

    async saveMaterialX()
    {
        const M = this.state.material;
        const name = sanitizeName(M.name);
        // unique file names for the textures
        const names = new Map(), used = new Set();
        for (const b of M.bindings)
        {
            const t = this.textures.textures.get(b.texture);
            if (!t || names.has(b.texture)) continue;
            let n = t.name, k = 1;
            while (used.has(n.toLowerCase())) { const dot = t.name.lastIndexOf('.'); n = `${t.name.slice(0, dot)}_${k++}${t.name.slice(dot)}`; }
            used.add(n.toLowerCase());
            names.set(b.texture, n);
        }
        const xml = exportMaterialX(M, b => names.get(b.texture) || null, { triplanarScale: this.textureFrame().triplanar,
                                                                            uvSpan: this.baseMerged?.uvDensity[MAT_OPENPBR] || 0,
                                                                            displacement: displacementExport(this) });
        if (names.size === 0)
            download(new Blob([xml], { type: 'application/xml' }), `${name}.mtlx`);
        else
        {
            const files = [{ path: `${name}.mtlx`, data: xml }];
            for (const [id, n] of names) files.push({ path: `textures/${n}`, data: this.textures.textures.get(id).blob });
            download(await writeZip(files), `${name}.zip`);
            toast(`Saved ${name}.zip (MaterialX document and ${names.size} texture${names.size > 1 ? 's' : ''})`);
        }
    }

    // Presets (see preset.js): the whole view, as a file or a link
    showShare()
    {
        const m = modal('Share this view');
        m.el.classList.add('share');
        const status = h('p', { class: 'hint' }, 'A preset holds the scene, the camera, the material and its textures, the lighting, ' +
            'and the render and display settings. Open a preset file with Open, or drop it on the viewer.');
        const linkBox = h('input', { type: 'text', readonly: true, class: 'share-link', placeholder: 'Making the link…' });
        const copyBtn = button('Copy link', async () =>
        {
            await navigator.clipboard.writeText(linkBox.value);
            toast('Link copied');
        }, { iconName: 'link' });
        copyBtn.disabled = true;
        const saveBtn = button('Save preset file', async () =>
        {
            try
            {
                const name = sanitizeName(this.state.material.name) + '_preset';
                download(await presetZip(this), `${name}.zip`);
                toast(`Saved ${name}.zip`);
            }
            catch (e) { console.error(e); toast(`Could not save the preset: ${e.message}`, 'error'); }
        }, { iconName: 'save' });
        const linkNote = h('p', { class: 'hint' });
        m.body.append(status, h('div', { class: 'share-row' }, linkBox, copyBtn), linkNote, h('div', { class: 'share-row' }, saveBtn));
        presetLink(this).then(url =>
        {
            if (url)
            {
                linkBox.value = url;
                copyBtn.disabled = false;
                linkNote.textContent = `The link holds the whole state (${url.length} characters): anyone opening it sees this view.`;
            }
            else
            {
                linkBox.value = '';
                linkBox.placeholder = 'No link: this view uses files you opened';
                linkNote.textContent = 'A link can only refer to the files that come with the viewer (its scenes, environments and ' +
                    'library textures). This view uses a texture, an environment or a model opened from a file: save a preset file instead.';
            }
        }).catch(e => { console.error(e); linkNote.textContent = `Could not make a link: ${e.message}`; });
    }

    async openPreset(state, resources, sourceName)
    {
        this.showProgress('Loading preset…');
        try
        {
            await loadPreset(this, state, resources);
            const w = this.state.material.warnings;
            toast(`Loaded the preset from ${sourceName}` + (w.length ? ` — ${w.length} note${w.length > 1 ? 's' : ''}` : ''), w.length ? 'warn' : 'info');
        }
        catch (e) { console.error(e); toast(`Could not load the preset: ${e.message}`, 'error', 8000); }
        finally { this.hideProgress(); }
    }

    sceneIds() { return Object.keys(SCENES); }
    // (for scripts: the preset of the current view as a link (null if it can't be one) or a zip)
    makePresetLink() { return presetLink(this); }
    makePresetZip() { return presetZip(this); }

    // after settings were replaced (by a preset)
    onSettingsLoaded()
    {
        this.resize();
        this.lightingPanel.refresh();
        this.renderPanel.refresh();
        this.displayDirty = true;
        this.markDirty(true);
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Files (open dialog and drag and drop)
    // ---------------------------------------------------------------------------------------------------------------

    async openFiles()
    {
        const files = await pickFiles({ accept: '.mtlx,.zip,.json,.glb,.gltf,.hdr,.exr,image/*', multiple: true });
        if (files.length) await this.handleFiles(files);
    }

    async handleFiles(files)
    {
        // (files dropped on the landing's library while the viewer gets ready are opened once it is: a scene, an
        // environment or a preset loaded meanwhile would race the ones it loads)
        if (!this.isReady)
        {
            const dismiss = toast(`Opening ${files[0].name} once the viewer is ready…`, 'info', Infinity);
            await this.ready;
            dismiss();
        }
        let resources = [];
        for (const f of files)
        {
            if (f.name.toLowerCase().endsWith('.zip'))
            {
                try { resources.push(...await readZip(f)); }
                catch (e) { toast(`${f.name}: ${e.message}`, 'error'); }
            }
            else resources.push({ path: f.webkitRelativePath || f.name, blob: f });
        }
        const ext = r => r.path.toLowerCase().split('.').pop();
        // a preset (preset.json, alone or in its zip with its files)
        const pj = resources.find(r => r.path.replace(/\\/g, '/').split('/').pop().toLowerCase() === 'preset.json') ||
                   resources.find(r => ext(r) === 'json');
        if (pj)
        {
            let state = null;
            try { state = JSON.parse(await pj.blob.text()); } catch (e) { /* not JSON */ }
            if (isPreset(state)) { await this.openPreset(state, resources, files[0].name); return; }
        }
        const mtlx = resources.filter(r => ext(r) === 'mtlx');
        if (mtlx.length)
        {
            const text = await mtlx[0].blob.text();
            await this.importMaterialX(text, mtlx[0].path.split('/').pop(), resources.filter(r => ext(r) !== 'mtlx'));
            return;
        }
        const model = resources.find(r => ['glb', 'gltf'].includes(ext(r)));
        if (model)
        {
            const file = model.blob instanceof File ? model.blob : new File([model.blob], model.path.split('/').pop());
            await this.loadScene('@custom', file);
            return;
        }
        const hdr = resources.find(r => ['hdr', 'exr'].includes(ext(r)));
        const img = resources.find(r => ['jpg', 'jpeg', 'png', 'webp', 'avif'].includes(ext(r)));
        const cand = hdr || img;
        if (cand)
        {
            const file = cand.blob instanceof File ? cand.blob : new File([cand.blob], cand.path.split('/').pop());
            if (!hdr)
            {
                const bmp = await createImageBitmap(file);
                const ratio = bmp.width/bmp.height;
                bmp.close();
                if (Math.abs(ratio - 2) > 0.05)
                {
                    toast('To texture a parameter, drop the image onto its texture slot (+) in the Material panel.', 'warn', 6000);
                    return;
                }
            }
            await this.setEnvironment(file);
            return;
        }
        toast('Nothing to open (expected .mtlx, .zip, .glb, .hdr, .exr or an equirectangular image).', 'warn');
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Modes, camera, settings
    // ---------------------------------------------------------------------------------------------------------------

    setMode(mode)
    {
        if (this.state.mode === mode) return;
        this.state.mode = mode;
        this.modeButtons.raster.classList.toggle('active', mode === 'raster');
        this.modeButtons.pathtrace.classList.toggle('active', mode === 'pathtrace');
        this.markDirty(mode === 'pathtrace');
        if (mode === 'pathtrace') this.ensurePathtracer();
        this.regionWidget?.layout();
    }

    // The render region (see RegionWidget and Pathtracer.setRegion): [x0, y0, x1, y1], fractions of the view from its
    // top left, or null
    setRegion(rect)
    {
        this.regionWidget.set(rect);
        this.pt?.setRegion(rect);
        this.updateRegionButton();
        this.displayDirty = true;
    }

    updateRegionButton() { this.regionBtn?.classList.toggle('on', !!this.regionWidget?.rect || !!this.regionWidget?.armed); }

    togglePause()
    {
        this.paused = !this.paused;
        this.pauseBtn.innerHTML = '';
        this.pauseBtn.append(icon(this.paused ? 'play' : 'pause'));
    }

    resetCamera()
    {
        const cam = this.camera;
        const sc = SCENES[this.state.scene];
        if (sc)
        {
            const m = new Matrix4().fromArray(sc.camera);
            m.decompose(cam.position, cam.quaternion, cam.scale);
            cam.near = 0.05; cam.far = 5000;
            cam.updateMatrixWorld();
            const dir = new Vector3();
            cam.getWorldDirection(dir);
            // orbit around the point of the view axis closest to the object's center (the view doesn't change)
            let dist = TARGET_DISTANCE;
            if (this.merged && this.merged.bounds[MAT_OPENPBR])
            {
                const c = this.merged.bounds[MAT_OPENPBR].getCenter(new Vector3());
                dist = Math.max(c.sub(cam.position).dot(dir), 1);
            }
            this.controls.target.copy(cam.position).addScaledVector(dir, dist);
            this.state.render.focusDistance = +dist.toFixed(3);
        }
        else if (this.merged)
        {
            const s = new Sphere();
            this.merged.bounds[MAT_OPENPBR].getBoundingSphere(s);
            const dir = new Vector3(-0.26161852717499334, -0.6441236297613865, -0.7187909959242699).normalize();
            const dist = s.radius/Math.sin(0.5*CAMERA_FOV*Math.PI/180)*1.1;
            cam.position.copy(s.center).addScaledVector(dir, -dist);
            cam.near = Math.max(1e-4, dist*0.002); cam.far = dist*200;
            cam.up.set(0, 1, 0);
            cam.lookAt(s.center);
            this.controls.target.copy(s.center);
            this.state.render.focusDistance = dist;
        }
        cam.updateProjectionMatrix();
        this.controls.update();
        this.renderPanel.refresh();
        this.onCameraChanged();
    }

    onCameraChanged() { this.markDirty(false, true); }
    // cautious: for discrete changes that may make samples much more expensive; cameraOnly: only the camera changed,
    // so the previous image, reprojected, can be reused (see Pathtracer.reset)
    markDirty(cautious = false, cameraOnly = false)
    {
        this.dirty = true;
        this.lastChange = performance.now();
        if (this.pt) this.pt.reset(cautious, cameraOnly);
    }

    // world azimuth of the sun extracted from the map (map azimuth minus the map's rotation), in [0, 360)
    linkedSunAzimuth()
    {
        const a = (this.sunMapAzimuth ?? 0) - this.state.lighting.envRotation;
        return +(((a % 360) + 360) % 360).toFixed(2);
    }

    onLightingChanged(key)
    {
        const L = this.state.lighting;
        if (key === 'envRotation' && L.sunFromMap)
        {
            L.sunAzimuth = this.linkedSunAzimuth();
            this.lightingPanel.refresh();
        }
        // (a sun moved by hand no longer follows the map)
        if ((key === 'sunAzimuth' || key === 'sunElevation') && L.sunFromMap) { L.sunFromMap = false; this.lightingPanel.refresh(); }
        if (key === 'extractSun' && this.envSource) { this.setEnvironment(this.envSource, { defaults: false }); return; }
        this.markDirty();
    }
    onDisplayChanged() { this.displayDirty = true; }
    onRenderChanged(key)
    {
        if (key === 'renderScale') this.resize();
        if (key === 'maxSamples' || key === 'fastInteraction' || key === 'rasterGuide') { this.displayDirty = true; return; }
        // (display only)
        if (key === 'denoise' || key === 'denoiseNoise') { this.pt.resolvePending = this.pt.samples > 0; return; }
        this.markDirty();
    }

    // per-frame uniforms
    syncUniforms()
    {
        const U = this.U, L = this.state.lighting, R = this.state.render;
        updateLightingUniforms(U, L, this.env, this.raster.focus);
        U.u_lengthScale.value = R.lengthScale;
        U.u_emissionScale.value = 1/R.emissionNits;
        const P = this.pt.live; // (latched by the pathtracer at the start of each sample)
        P.groundEnabled = L.groundEnabled;
        P.spectral = needsSpectral(this.state.material.params, this.state.material.bindings);
        P.spectralFilm = needsSpectral(this.state.material.params, this.state.material.bindings, true);
        // light sampling: the probabilities of the sun, the environment and the light box, in proportion to the
        // irradiance each gives (at least 0.1 for each light that's on)
        const E = [(L.sunEnabled ? L.sunIntensity : 0)*Math.max(...L.sunColor),
                   this.env ? Math.PI*this.env.tables.meanRadiance*L.envIntensity : 0,
                   U.u_areaEnabled.value ? L.areaIntensity*Math.max(...L.areaColor) : 0];
        const sum = E[0] + E[1] + E[2];
        let p = E.map(e => sum > 0 ? e/sum : 0);
        if (E.filter(e => e > 0).length > 1)
        {
            p = p.map((x, i) => E[i] > 0 ? Math.max(x, 0.1) : 0);
            const s = p[0] + p[1] + p[2];
            p = p.map(x => x/s);
        }
        P.lightSelect = p;
        const F = this.raster.focus;
        P.focus = [F.center.x, F.center.y, F.center.z, F.radius];
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Render loop
    // ---------------------------------------------------------------------------------------------------------------

    loop()
    {
        let last = performance.now(), frames = 0, samples = 0, acc = 0;
        let statusT = 0;
        const R = this.state.render, D = this.state.display;
        const tick = () =>
        {
            requestAnimationFrame(tick);
            const now = performance.now();
            const dt = now - last; last = now;
            this.keyboardFly(dt);
            const pathtrace = this.state.mode === 'pathtrace' && this.ptReady;
            if (this.dirty || this.displayDirty || pathtrace) this.syncUniforms();

            if (pathtrace)
            {
                const pt = this.pt;
                // while the view (or anything else) is changing, a frame per display frame, of the latest state: a
                // preview (paths at one pixel in k x k, see Pathtracer.interactiveFrame), or (fast interaction off)
                // a full-resolution sample; and once it stops, more previews if the samples are slow (see
                // Pathtracer.settling)
                const interacting = now - this.lastChange < 150;
                const settle = !interacting && R.fastInteraction && !this.paused && pt.settling();
                const k = (interacting || settle) && R.fastInteraction ? pt.chooseScale(this.camera) : 1;
                if (!this.paused && !this.contextLost)
                {
                    if (k > 1)
                    {
                        if (pt.readyInteractive()) { pt.interactiveFrame(this.camera, R, k, pt.previewSpp, settle); samples++; }
                    }
                    else if (!pt.finished(R.maxSamples))
                    {
                        // submit as much work as the GPU queue budget allows (see Pathtracer): while the view is
                        // changing, one sample per display frame (so each shows the latest state), else bands and
                        // samples back to back
                        for (let n = 0; n < 32 && !pt.finished(R.maxSamples) && pt.ready(interacting); ++n)
                        {
                            if (pt.step(this.camera, R) !== 'sample') continue;
                            samples++;
                            if (pt.samples === R.maxSamples) this.ptTime = now - pt.startTime;
                            if (interacting) break;
                        }
                    }
                }
                // (only complete samples are shown: else the canvas keeps the last image)
                pt.denoiser.noiseLimit = R.denoiseNoise < 1 ? Math.max(R.denoiseNoise, 1.0e-3) : 0;
                const shown = !this.contextLost && pt.resolve(R.denoise);
                if ((shown || this.displayDirty) && !this.contextLost)
                {
                    const tex = pt.displayTexture;
                    if (tex) this.display.render(tex, D, pt.displayRegion);
                    this.dirty = false; this.displayDirty = false;
                }
            }
            else if ((this.dirty || this.displayDirty || this.state.mode === 'pathtrace') && !this.contextLost)
            {
                if (this.merged && this.env)
                {
                    const P = this.state.material.params;
                    const transmission = P.transmission_weight > 0 && P.base_metalness < 1;
                    this.raster.render(this.camera, R, this.state.lighting,
                                       { transmission, medium: transmission && P.transmission_depth > 0 && !P.geometry_thin_walled });
                    this.display.render(this.raster.texture, D);
                }
                this.dirty = false; this.displayDirty = false;
            }
            frames++; acc += dt;
            if (acc > 500)
            {
                this.fps = 1000*frames/acc; this.sps = 1000*samples/acc;
                frames = 0; samples = 0; acc = 0;
            }
            this.lightWidget.update();
            if (now - statusT > 200) { statusT = now; this.updateStatus(); }
            if (this.state.mode === 'pathtrace' && !this.ptReady) this.showPtProgress();
            else if (this.ptOverlay) { this.ptOverlay = false; this.hideProgress(); }
        };
        tick();
    }

    showPtProgress()
    {
        this.ptOverlay = true;
        const compiling = !this.pt.compiled;
        const bvh = !this.ptGeom;
        const parts = [];
        if (compiling) parts.push('compiling the kernel');
        if (bvh) parts.push(`building the BVH${this.bvhProgress ? ` (${Math.round(100*this.bvhProgress)}%)` : ''}`);
        this.showProgress('Preparing the pathtracer: ' + parts.join(', ') + '…', !compiling && bvh ? this.bvhProgress : null);
    }

    updateStatus()
    {
        const R = this.state.render;
        const s = this.status;
        const W = this.pt.target.width, H = this.pt.target.height;
        if (this.state.mode === 'pathtrace' && this.ptReady)
        {
            const n = this.pt.samples;
            const done = n >= R.maxSamples;
            s.mode.textContent = `PATH TRACE  ${n}/${R.maxSamples} spp`;
            s.spp.style.display = '';
            s.spp.firstChild.style.width = (100*Math.min(1, n/R.maxSamples)).toFixed(1) + '%';
            const k = this.pt.interactive ? this.pt.lowScale : 1, kspp = this.pt.lowSpp, rg = this.pt.region;
            s.info.textContent = `${W}×${H}` + (rg ? ` (region ${Math.round((rg[2] - rg[0])*W)}×${Math.round((rg[3] - rg[1])*H)})` : '') +
                                 (done ? `  ·  done in ${((this.ptTime || 0)/1000).toFixed(1)} s` :
                                 this.paused ? '  ·  paused' :
                                 k > 1 ? `  ·  preview: ${kspp > 1 ? kspp + ' paths' : '1 path'} per ${k}×${k} pixels, ${this.sps.toFixed(0)} fps` :
                                 `  ·  ${this.sps.toFixed(1)} spp/s`) +
                                 (this.pt.live.spectral ? '  ·  spectral' : '') +
                                 (R.denoise ? '  ·  denoised' : '') +
                                 ({ specializing: '  ·  optimizing the kernel…', compiling: '  ·  compiling the kernel…' }[this.pt.kernelStatus] || '');
        }
        else
        {
            s.mode.textContent = this.state.mode === 'pathtrace' ? 'PATH TRACE (preparing…)' : 'RASTER';
            s.spp.style.display = 'none';
            s.info.textContent = `${W}×${H}`;
        }
        const ct = this.compileTimes;
        const parts = [];
        if (this.merged) parts.push(`${(this.merged.numTriangles/1000).toFixed(0)}k tris`);
        if (ct.raster != null) parts.push(`raster compile ${(ct.raster/1000).toFixed(2)} s`);
        if (ct.pathtracer != null) parts.push(`PT compile ${(ct.pathtracer/1000).toFixed(2)} s`);
        if (ct.bvh != null) parts.push(`BVH ${(ct.bvh/1000).toFixed(2)} s`);
        s.right.textContent = parts.join('  ·  ');
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Input
    // ---------------------------------------------------------------------------------------------------------------

    installInput()
    {
        this.keys = new Set();
        const typing = e => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA'); };
        window.addEventListener('keydown', e =>
        {
            if (typing(e) || document.querySelector('.modal-backdrop')) return;
            const k = e.key.toLowerCase();
            if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); this.saveMaterialX(); return; }
            if ((e.ctrlKey || e.metaKey) && k === 'o') { e.preventDefault(); this.openFiles(); return; }
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            switch (k)
            {
                case 'r': this.setMode(this.state.mode === 'raster' ? 'pathtrace' : 'raster'); break;
                case 'f': this.resetCamera(); break;
                case 'h': document.getElementById('app').classList.toggle('ui-hidden'); this.resize(); break;
                case 'p': this.screenshot(); break;
                case 'l': this.openLibrary(); break;
                case ' ': e.preventDefault(); this.togglePause(); break;
                case '?': this.showHelp(); break;
                case 'c': this.showCode(); break;
                case 'b': this.regionWidget.toggle(); break;
                case 'escape': if (this.regionWidget.armed) this.regionWidget.arm(false); break;
                case 'w': case 'a': case 's': case 'd': case 'q': case 'e': this.keys.add(k); break;
            }
        });
        window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
        window.addEventListener('blur', () => this.keys.clear());

        // drag and drop
        let depth = 0;
        window.addEventListener('dragenter', e => { if (e.dataTransfer.types.includes('Files')) { depth++; document.body.classList.add('dragging'); } });
        window.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; document.body.classList.remove('dragging'); } });
        window.addEventListener('dragover', e => e.preventDefault());
        window.addEventListener('drop', e =>
        {
            e.preventDefault();
            depth = 0;
            document.body.classList.remove('dragging');
            const files = [...e.dataTransfer.files];
            if (files.length) this.handleFiles(files);
        });
    }

    keyboardFly(dt)
    {
        if (!this.keys || this.keys.size === 0) return;
        const cam = this.camera, ctl = this.controls;
        const toTarget = ctl.target.clone().sub(cam.position);
        const dist = toTarget.length();
        const fwd = toTarget.normalize();
        const right = new Vector3().crossVectors(fwd, cam.up).normalize();
        const v = new Vector3();
        const speed = 0.6*dist*dt/1000;
        if (this.keys.has('w')) v.addScaledVector(fwd, speed);
        if (this.keys.has('s')) v.addScaledVector(fwd, -speed);
        if (this.keys.has('d')) v.addScaledVector(right, speed);
        if (this.keys.has('a')) v.addScaledVector(right, -speed);
        if (this.keys.has('e')) v.addScaledVector(cam.up, speed);
        if (this.keys.has('q')) v.addScaledVector(cam.up, -speed);
        cam.position.add(v);
        ctl.target.add(v);
        ctl.update();
    }

    // Average linear radiance (before the display transform) over an n x n block at (fx, fy) in the view (from the top left)
    readCenter(n = 8, fx = 0.5, fy = 0.5)
    {
        const pt = this.state.mode === 'pathtrace' && this.ptReady;
        const t = pt ? this.pt.target : this.raster.target;
        const x = Math.floor(t.width*fx - n/2), y = Math.floor(t.height*(1 - fy) - n/2);
        let buf;
        if (pt) { buf = new Float32Array(4*n*n); this.pt.readPixels(x, y, n, n, buf); }
        else { buf = new Uint16Array(4*n*n); this.renderer.readRenderTargetPixels(t, x, y, n, n, buf); }
        const half = v => { const s = (v & 0x8000) ? -1 : 1, e = (v >> 10) & 0x1f, f = v & 0x3ff;
                            return e === 0 ? s*Math.pow(2, -14)*(f/1024) : e === 31 ? (f ? NaN : s*Infinity) : s*Math.pow(2, e - 15)*(1 + f/1024); };
        const sum = [0, 0, 0];
        for (let i = 0; i < n*n; ++i) for (let c = 0; c < 3; ++c) sum[c] += pt ? buf[4*i + c] : half(buf[4*i + c]);
        return sum.map(v => v/(n*n));
    }

    screenshot()
    {
        const name = sanitizeName(this.state.material.name);
        const suffix = this.state.mode === 'pathtrace' ? `pt${this.pt.samples}spp` : 'raster';
        this.renderer.domElement.toBlob(b => download(b, `openpbr-${name}-${suffix}.png`), 'image/png');
    }

    toggleFullscreen()
    {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
    }

    toggleSidebar()
    {
        document.getElementById('app').classList.toggle('sidebar-hidden');
        this.resize();
    }

    // The shader code, explained (src/ui/code_view.js): opts { topic, param }
    showCode(opts = {})
    {
        openCodeView(opts);
    }

    showHelp()
    {
        const m = modal('OpenPBR Viewer');
        const k = (keys, desc) => [h('div', {}, keys.map(x => h('span', { class: 'kbd' }, x)).reduce((a, x) => a.length ? [...a, ' ', x] : [x], [])), h('div', {}, desc)];
        m.body.append(
            h('p', {}, 'A viewer for the ', h('a', { href: 'https://academysoftwarefoundation.github.io/OpenPBR/', target: '_blank', style: { color: 'var(--accent-2)' } }, 'OpenPBR Surface'),
              ' shading model (v1.2), with a progressive pathtracer (the reference) and a real-time rasterizer sharing the same BSDF code.'),
            h('div', { class: 'help-grid' },
                ...k(['R'], 'Toggle rasterizer / pathtracer'),
                ...k(['Space'], 'Pause / resume the pathtracer'),
                ...k(['B'], 'Render region: drag a rectangle in the view, and the pathtracer renders only that part (much faster, to refine a detail); B again clears it'),
                ...k(['L'], 'Material library'),
                ...k(['Ctrl', 'O'], 'Open MaterialX (.mtlx or .zip with textures), an environment (.hdr, .exr, equirectangular image) or a model (.glb)'),
                ...k(['Ctrl', 'S'], 'Save the material as MaterialX (a .zip including the textures, if any)'),
                ...k(['W', 'A', 'S', 'D', 'Q', 'E'], 'Fly the camera'),
                ...k(['F'], 'Reset the camera'),
                ...k(['P'], 'Screenshot'),
                ...k(['H'], 'Hide / show the user interface'),
                ...k(['C'], 'The shader code, explained: how each part of the model is implemented'),
                ...k(['?'], 'This help')),
            h('p', { class: 'hint' }, 'Mouse: left-drag orbits, right-drag pans, wheel zooms. Drop files anywhere; drop an image on a parameter\'s texture slot to texture it, or click the slot for a procedural pattern.'),
            h('p', { class: 'hint' }, 'The </> button of a material section shows the code that implements it, explained; right-click a parameter for the lines of code that use it.'),
            h('p', { class: 'hint' }, 'Lighting tab: double-click on the object to put the highlight of the light box (or of the sun, when the light box is off) there, or Shift+drag to move it. The light box has handles in the view: drag its center to move it around the object, its corners and edges to resize it, and scroll over it for its distance; drags elsewhere move the camera.'));
    }
}

function nextFrame() { return new Promise(r => requestAnimationFrame(() => r())); }

const app = new App();
window.openpbrViewer = app; // (for debugging and automated tests)
app.init().catch(e =>
{
    console.error(e);
    toast('Initialization failed: ' + e.message, 'error', 20000);
});
