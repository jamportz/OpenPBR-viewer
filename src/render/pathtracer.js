// Progressive pathtracer.
//
// Scheduling: every submission (a band of rows of a sample) is followed by a fence, and work is submitted only while
// the predicted GPU time of the queued submissions is below a budget. So the GPU is kept busy (several cheap samples
// per frame, or one band queued behind another) without ever accumulating work (browsers don't reliably throttle
// requestAnimationFrame to the GPU, and a long queue triggers the GPU watchdog). The cost of a sample is measured from
// the fences, and sets the number of bands per sample.
//
// Display: only complete full-resolution samples are shown, so there's no tearing. The scene (the uniforms and the
// camera) is latched at the start of each sample, so all its bands render the same scene; a change during a sample
// takes effect at the next one, so the sample in progress is never wasted, and while the view keeps changing each
// sample shows the latest state. The displayed image is reconstructed from the samples by the Denoiser (temporal
// reuse of the previous image after a change, and an edge-avoiding filter), or is the accumulation itself.
//
// Interaction: while the view (or the material, ...) keeps changing, each display frame is a preview of the latest
// state (interactiveFrame): paths at one pixel in k x k (and a few per pixel, when there's time), with k chosen from
// the measured costs to keep the frame within INTERACTIVE_MS (or longer, where the full-resolution passes take most
// of it: see chooseScale), and the AOVs of the first visible surfaces at full resolution (the kernel without
// bounces). The Denoiser accumulates the paths at their resolution over the past frames (reprojected), filters them
// there, and upsamples them guided by the AOVs, so only the lighting is at the
// lower resolution; with the rasterizer's guide (its image of the light that the surfaces reflect, see guideSource),
// only the paths' difference from it, so reflections and highlights stay sharp. (A full-resolution sample per frame
// would be too slow, and too noisy: ~120 ms at 2.7 Mpixels on an RTX 2080 Ti.) During an edit (the camera still), the frames' paths reuse the seeds of a ring of RING_SIZE
// frames, whose mean is the preview, so the noise holds still while the image changes (see nextRing). Once the
// changes stop, the accumulation of full-resolution samples restarts, unbiased, with the last preview as the history
// it fades in from.
//
// Output: the kernel has a single output (see glsl/util/aov.glsl: with more, ANGLE recompiles it synchronously at its
// first draw, which froze the browser for seconds after each kernel compile). Samples are accumulated by blending
// with a constant weight (their running mean): the radiance and its squared luminance; the AOVs come from a separate
// draw of the kernel (u_aov), at each restart.
//
// Kernels: the general kernel handles any material. A kernel specialized to the features the material uses (coat,
// transmission, ...: see materialFeatures) lacks the code of the others, so it compiles about 3x faster, and runs
// 20-40% faster. The kernel for the current material is compiled first, then the general one, in the background;
// after a change of features, the general kernel is used while a specialized one is compiled for them. A few
// specialized kernels are kept.

import {
    ShaderMaterial, WebGLRenderTarget, FloatType, HalfFloatType, RGBAFormat, NearestFilter, Vector2, Vector3, Vector4,
    Matrix4,
    CustomBlending, AddEquation, ConstantAlphaFactor, OneMinusConstantAlphaFactor, OrthographicCamera
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { MeshBVHUniformStruct } from 'three-mesh-bvh';
import { shaders } from './shaders.js';
import { Denoiser, cameraState, MAX_HISTORY, RING_SIZE } from './denoiser.js';
import { ALL_FEATURES, MATERIAL_FEATURES, featureDefines } from '../openpbr/schema.js';

const BAND_MS = 25;              // target GPU time of a band of a full-resolution sample
const QUEUE_MS = 40;             // GPU time that may be queued (while the view is still)
const QUEUE_MS_INTERACTIVE = 20; // ... and while it is changing (less latency)
const INTERACTIVE_MS = 30;       // target GPU time of a preview frame
const PREVIEW_MAX_MS = 60;       // ... up to which it's longer when its full-resolution passes take over half of it
const SCALES = [2, 3, 4, 6, 8, 12]; // preview frames: paths at one pixel in k x k
const MAX_PREVIEW_SPP = 4;       // ... and at most this many per pixel
const LARGE_MPIX = 0.15;         // a draw of fewer paths (Mpixels) doesn't fill the GPU: see chooseScale
const HISTORY_CONTENT = 4;       // history reused after a change of the material, lighting or settings (it shows the
                                 // previous state, clipped to the new samples' range: more would make edits lag), vs
                                 // MAX_HISTORY after a camera change
const PREVIEW_HISTORY = 32;      // a preview's history (samples of its paths) while only the camera moves,
const PREVIEW_HISTORY_CONTENT = 8; // ... and while anything else changes (it lags the edits, where within the noise)
const FROM_PREVIEW = 16;         // the history of the first full-resolution samples after a preview (it's clean),
const FROM_EDIT = 4;             // ... and after the preview of an edit (it lags the edit, and its noise is frozen)
const RING_SEED = 1 << 30;       // the seeds (u_frame) of the ring's frames: RING_SEED + slot*MAX_PREVIEW_SPP + path
const AOV_SEED = RING_SEED - 1;  // ... and of the AOV pass (the same at every frame: its stochastic choices, of the
                                 // first surface seen through a cutout, hold still)
const MAX_VARIANTS = 6;          // specialized kernels kept
const SPECIALIZE_DELAY_MS = 500; // the material's features must be unchanged for this long before a kernel is compiled
const REGION_MARGIN = 16;        // pixels rendered around the render region (the reach of the filters' first iterations)
const SETTLE_SAMPLE_MS = 400;    // when a full-resolution sample would take longer than this, the previews go on once
                                 // the changes stop (see settling) ...
const SETTLE_FRAMES = 32;        // ... up to this many frames since the last change,
const SETTLE_SHARE = 0.25;       // ... for at most this share of a sample's time
const sameCamera = (a, b) => !!a && !!b && a.world.equals(b.world) && a.invProj.equals(b.invProj);

const popcount = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
const smooth = (avg, x, a = 0.3) => avg > 0 ? avg + a*(x - avg) : x;

// GPU time of passes (EXT_disjoint_timer_query_webgl2, where available), read back a few frames later
class GpuTimer
{
    constructor(gl)
    {
        this.gl = gl;
        this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
        this.pending = [];
        this.active = null;
    }

    begin(tag, mpix, gen, draws = 1)
    {
        if (!this.ext || this.active) return;
        const q = this.gl.createQuery();
        this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q);
        this.active = { q, tag, mpix, gen, draws };
    }

    end()
    {
        if (!this.active) return;
        this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
        this.pending.push(this.active);
        this.active = null;
    }

    // the completed measurements: [{ tag, mpix, gen, draws, ms }]
    poll()
    {
        const gl = this.gl, out = [];
        if (!this.ext || !this.pending.length) return out;
        const disjoint = gl.getParameter(this.ext.GPU_DISJOINT_EXT);
        while (this.pending.length && gl.getQueryParameter(this.pending[0].q, gl.QUERY_RESULT_AVAILABLE))
        {
            const e = this.pending.shift();
            if (!disjoint) out.push({ tag: e.tag, mpix: e.mpix, gen: e.gen, draws: e.draws, ms: gl.getQueryParameter(e.q, gl.QUERY_RESULT)/1e6 });
            gl.deleteQuery(e.q);
        }
        return out;
    }
}

// A copy of a uniform value (typed arrays and math objects are copied, textures and scalars are not)
const isCopyable = v => v && typeof v === 'object' && !v.isTexture && (ArrayBuffer.isView(v) || typeof v.copy === 'function');
const cloneValue = v => !isCopyable(v) ? v : ArrayBuffer.isView(v) ? v.slice() : v.clone();

export class Pathtracer
{
    constructor(renderer, shared)
    {
        this.renderer = renderer;
        // The uniforms shared with the rasterizer (material, lighting, ...) are copied at the start of each sample
        // (see latch), from the live values in shared, as are these values set by the application:
        this.shared = shared;
        // (spectral: whether the material needs spectral rendering, and spectralFilm whether for its thin film (see
        // interactiveFrame); lightSelect: the probabilities of sampling the sun, the environment and the light box;
        // cutouts: whether the material has cutouts, and nullBoundaries: whether it may have null boundaries, an
        // index-matched transmission (see PT_PROBE in kernel.glsl); bulk: whether it has an interior (transmission or
        // subsurface: see the medium tracking in kernel.glsl); guide: whether the continuations are guided towards
        // the lights at the props and the ground (for a transmission, see LIGHT_GUIDE in kernel.glsl); chains: whether
        // the AOV pass may follow chains through smooth glass (a transmission, see drawAov; the last five set by
        // setFeatures), and focus the object's bounding sphere)
        this.live = { groundEnabled: true, spectral: false, spectralFilm: false, lightSelect: [0.5, 0.5, 0],
                      cutouts: false, nullBoundaries: false, bulk: false, guide: false, chains: false,
                      focus: [0, 0, 0, 1] };
        this.uniforms = {};
        for (const [k, u] of Object.entries(shared)) this.uniforms[k] = { value: cloneValue(u.value) };
        Object.assign(this.uniforms, {
            u_cameraWorldMatrix:   { value: new Matrix4() },
            u_invProjectionMatrix: { value: new Matrix4() },
            u_resolution:          { value: new Vector2(1, 1) },
            u_frame:               { value: 0 },
            u_apertureRadius:      { value: 0 },
            u_focusDistance:       { value: 10 },
            u_bounces:             { value: 8 },
            u_maxIterations:       { value: 64 },
            u_maxVolumeSteps:      { value: 64 },
            u_walkGuiding:         { value: true },
            u_sssDiffuse:          { value: false },
            u_fireflyClamp:        { value: 10 },
            u_spectral:            { value: false },
            u_smoothNormals:       { value: true },
            u_cutouts:             { value: false },
            u_nullBoundaries:      { value: false },
            u_bulk:                { value: false },
            u_lightGuide:          { value: new Vector4() },
            u_aov:                 { value: false },
            u_aovChains:           { value: 0 },
            u_aovChainTex:         { value: null },
            u_preview:             { value: false },
            u_fullResolution:      { value: new Vector2(1, 1) },
            u_bvh:                 { value: new MeshBVHUniformStruct() },
            u_attrNormalMat:       { value: null },
            u_attrUV:              { value: null },
            u_attrTangent:         { value: null },
            u_attrBaseNormal:      { value: null },
            u_hasTangents:         { value: false },
            u_groundEnabled:       { value: true },
            u_envCdf:              { value: null },
            u_envMarginal:         { value: null },
            u_envCdfSize:          { value: new Vector2(1, 1) },
            u_lightSelect:         { value: new Vector3(0.5, 0.5, 0) },
        });
        this.general = this.makeKernel(ALL_FEATURES); // for any material
        this.kernel = null;                           // the kernel in use (null: none for the material is ready)
        this.variants = new Map();                    // specialized kernels, by feature mask
        this.features = ALL_FEATURES;                 // the features of the current material
        this.specializing = null;                     // the kernel being compiled
        this.specializeTimer = 0;
        this.generalPromise = null;
        this._specialize = true;
        const opts = { type: FloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter };
        this.scratch = new WebGLRenderTarget(1, 1, opts);
        this.target = new WebGLRenderTarget(1, 1, opts);    // the accumulation: radiance (rgb), squared luminance (a)
        this.aovTarget = new WebGLRenderTarget(1, 1, opts); // the AOVs of its first visible surfaces (see aov.glsl)
        this.aovChainTarget = new WebGLRenderTarget(1, 1, opts); // (a preview's, at half resolution: see drawAov)
        // the paths of a preview frame (in the lower-left part: it's sized for the finest scale, k = 2)
        this.lowTarget = new WebGLRenderTarget(1, 1, opts);
        this.lowSize = [1, 1];
        this.lowScale = 1;
        this.lowSpp = 1;
        this.lowRing = null;      // the ring slot of the last preview frame (see nextRing)
        this.ring = null;         // the ring of the frames of an edit: { slot, count, k, cam, spp }
        this.ringEnabled = true;  // (for comparisons)
        this.previewSpp = 1;      // paths per pixel of the next preview frame (see chooseScale)
        // (camera, w, h) => the texture of the rasterizer's guide of a preview frame, at full resolution, or null (see
        // Denoiser.preview); set by the application
        this.guideSource = null;
        this.lowGuide = null;     // the guide of the last preview frame (null: none)
        this.denoiser = new Denoiser(renderer);
        this.timer = new GpuTimer(renderer.getContext());
        this.scale = 4;           // scale of the interactive frames (paths at one pixel in scale x scale)
        this.interactive = false; // whether the samples to resolve are an interactive frame (else the accumulation)
        this.pathMsPerMpix = 0;   // GPU times per megapixel measured by the timer (0: unknown): of the paths (in
        this.pathGen = -1;        //   large draws, as of this generation),
        this.aovMsPerMpix = 0;    // ... the AOV pass of a restart,
        this.guideMsPerMpix = 0;  // ... the first-hit pass of an interactive frame,
        this.rasterMsPerMpix = 0; // ... the rasterizer's guide,
        this.postMsPerMpix = 0;   // ... and the reconstruction (upsampling, denoising)
        this.lowMs = 0;           // GPU time of the paths of the last preview frame(s), for lowMpix Mpixels of paths
        this.lowMpix = 0;         //   in lowDraws draws
        this.lowDraws = 1;
        this.lowGen = -1;
        this.lowByMpix = new Map(); // ... and of the last frame of each size: Mpixels -> { ms, t, gen }
        this.previewCount = 0;    // preview frames since the last change (see settling)
        this.contentChanged = false; // a change since the last restart that isn't only of the camera
        this.lastEdit = false;       // whether the last change wasn't only of the camera (see interactiveFrame)
        this.sampleContent = false;  // ... as of the current samples' restart: the history is of another state
        this.samples = 0;         // complete samples of the current state, in the accumulation
        this.row = 0;             // first row of the next band of the current sample
        this.tiles = 1;           // bands per sample (for the status display)
        this.restart = true;      // the state has changed: restart the accumulation at the next sample
        this.newState = false;    // the accumulation holds the first samples of a new state (not resolved yet)
        this.resolvePending = false; // samples were completed since the last resolve
        this.historyValid = false;   // whether the last resolved image can be reprojected (no discrete change since)
        this.sampleCam = null;    // camera of the current samples
        this.resolvedCam = null;  // camera of the resolved image
        this.displayTex = null;   // texture of the displayed image (null: nothing complete yet)
        this.displayCam = null;   // ... its camera
        this.displayRect = null;  // ... the pixels that were rendered for it (see regionRect; null: all)
        // The render region (see setRegion): [x0, y0, x1, y1], fractions of the view from its top left (null: none);
        // the image around it (frozen[frozenIndex], valid if frozenValid) and that image's camera
        this.region = null;
        this.frozen = null;
        this.frozenIndex = 0;
        this.frozenValid = false;
        this.regionCam = null;
        this.sampleRect = null;   // the pixels of the sample in progress (see regionRect; null: all),
        this.doneRect = null;     // ... of the last complete sample,
        this.lowRect = null;      // ... and of the last preview frame (at its scale)
        this.startTime = 0;       // when the accumulation was restarted
        this.settings = null;     // render settings of the current sample
        this.frame = 0;
        this.sampleFrame = 0;
        this.queue = [];          // submitted work: { fence, t (submission time), mpix, ms (predicted) }
        this.lastDone = 0;        // when the last completion was observed
        this.lastPoll = 0;
        this.msPerMpix = 0;       // measured GPU time of one sample per megapixel (0: unknown)
        this.frameMs = 30;        // predicted GPU time of an interactive frame
        this.cautious = true;     // the cost may have changed (new material, scene, ...): small bands until measured
        this.generation = 0;      // incremented when the cost may have changed (measurements of older work are ignored)
        this.compiled = false;
        this.geometry = null;
    }

    // A kernel for the given material features
    makeKernel(mask)
    {
        // (blending with a constant weight, set per draw: the running mean of the samples)
        const material = new ShaderMaterial({
            vertexShader: shaders.pathtracer.vertex,
            fragmentShader: shaders.pathtracer.fragment,
            uniforms: this.uniforms,
            defines: featureDefines(mask),
            depthTest: false, depthWrite: false, transparent: true,
            blending: CustomBlending, blendEquation: AddEquation,
            blendSrc: ConstantAlphaFactor, blendDst: OneMinusConstantAlphaFactor,
            blendSrcAlpha: ConstantAlphaFactor, blendDstAlpha: OneMinusConstantAlphaFactor,
        });
        material.blendAlpha = 1;
        return { mask, material, quad: new FullScreenQuad(material), ready: false, failed: false, used: 0, ms: 0 };
    }

    // Compile a kernel (asynchronously where KHR_parallel_shader_compile is available). Returns the time in ms.
    async compileKernel(k)
    {
        const t0 = performance.now();
        await this.renderer.compileAsync(k.quad._mesh, new OrthographicCamera(-1, 1, 1, -1, 0, 1));
        const gl = this.renderer.getContext();
        const program = this.renderer.properties.get(k.material).currentProgram;
        if (!program || !gl.getProgramParameter(program.program, gl.LINK_STATUS))
        {
            k.failed = true;
            throw new Error('the pathtracer kernel failed to compile');
        }
        // first use, into a scratch target (forces the driver to finish any deferred work)
        if (this.geometry)
        {
            const U = this.uniforms, bounces = U.u_bounces.value;
            U.u_bounces.value = 0;
            const prev = this.renderer.getRenderTarget();
            this.renderer.setRenderTarget(this.scratch);
            k.material.blendAlpha = 1;
            k.quad.render(this.renderer);
            this.renderer.setRenderTarget(prev);
            U.u_bounces.value = bounces;
        }
        k.ready = true;
        k.ms = performance.now() - t0;
        return k.ms;
    }

    // Whether specialized kernels are used (they are by default, where shaders compile in the background)
    get specialize() { return this._specialize && this.parallelCompile; }
    set specialize(on)
    {
        this._specialize = on;
        if (!this.compiled) return;
        if (!on) this.compileGeneral();
        this.selectKernel();
        this.scheduleSpecialization();
    }

    get parallelCompile() { return this.renderer.extensions.has('KHR_parallel_shader_compile'); }

    // 'specialized' or 'general': the kernel in use; 'specializing': the general kernel is in use while a specialized
    // one is compiled; 'compiling': no kernel for the material is ready yet
    get kernelStatus()
    {
        if (!this.kernel) return 'compiling';
        return this.kernel !== this.general ? 'specialized' : this.specializing ? 'specializing' : 'general';
    }

    // Set the features of the current material (a mask from materialFeatures): this selects the kernel
    setFeatures(mask)
    {
        const has = f => !!(mask & (1 << MATERIAL_FEATURES.indexOf(f)));
        this.live.cutouts = has('OPACITY');
        this.live.nullBoundaries = has('NULL_BOUNDARIES');
        this.live.bulk = has('TRANSMISSION') || has('SUBSURFACE');
        this.live.chains = has('TRANSMISSION');
        // (not with cutouts or an index-matched transmission, which the light samples pass through)
        this.live.guide = has('TRANSMISSION') && !this.live.cutouts && !this.live.nullBoundaries;
        if (mask === this.features) return;
        this.features = mask;
        if (!this.compiled) return;
        this.selectKernel();
        this.scheduleSpecialization();
    }

    // Use the compiled kernel with the fewest features that covers the material's (or none, if none is ready yet).
    // Switching kernels doesn't restart the accumulation: they compute the same estimate.
    selectKernel()
    {
        let best = this.general.ready ? this.general : null;
        if (this.specialize)
            for (const k of this.variants.values())
                if (k.ready && (k.mask & this.features) === this.features && (!best || popcount(k.mask) < popcount(best.mask)))
                    best = k;
        this.kernel = best;
        if (best) best.used = performance.now();
    }

    // Compile a kernel specialized to the material's features, once they have been stable for a moment (at once if
    // no kernel can render the material meanwhile)
    scheduleSpecialization()
    {
        clearTimeout(this.specializeTimer);
        const mask = this.features;
        if (!this.specialize || !this.compiled || this.specializing || mask === ALL_FEATURES || this.variants.has(mask)) return;
        this.specializeTimer = setTimeout(() => this.specializeTo(mask), this.kernel ? SPECIALIZE_DELAY_MS : 0);
    }

    async specializeTo(mask)
    {
        if (this.specializing || mask !== this.features || this.variants.has(mask)) return;
        const k = this.variant(mask);
        this.specializing = k;
        try
        {
            const ms = await this.compileKernel(k);
            console.log(`specialized pathtracer kernel compiled in ${(ms/1000).toFixed(2)} s`);
        }
        catch (e)
        {
            console.error(e);
            this.compileGeneral();
        }
        this.specializing = null;
        this.selectKernel();
        this.scheduleSpecialization(); // (the features may have changed meanwhile)
    }

    // A new specialized kernel (not compiled yet), in the cache of kernels
    variant(mask)
    {
        // make room: remove the least recently used kernels (except the one in use)
        while (this.variants.size >= MAX_VARIANTS)
        {
            let lru = null;
            for (const k of this.variants.values())
                if (k !== this.kernel && (!lru || k.used < lru.used)) lru = k;
            if (!lru) break;
            this.variants.delete(lru.mask);
            lru.material.dispose();
        }
        const k = this.makeKernel(mask);
        this.variants.set(mask, k); // (a kernel that fails to compile stays in the cache, so it isn't compiled again)
        return k;
    }

    // Compile the general kernel, in the background
    compileGeneral()
    {
        if (!this.generalPromise)
        {
            this.generalPromise = this.compileKernel(this.general).then(ms =>
            {
                console.log(`general pathtracer kernel compiled in ${(ms/1000).toFixed(2)} s`);
                if (this.compiled) this.selectKernel();
            });
            this.generalPromise.catch(e => console.error(e));
        }
        return this.generalPromise;
    }

    // The texture to display (null: nothing complete to show yet, so the display keeps its last image)
    get displayTexture() { return this.displayTex; }

    // Whether the accumulation is complete (holds the given number of samples of the current state)
    finished(maxSamples) { return !this.restart && this.samples >= maxSamples; }

    setSize(w, h)
    {
        if (this.target.width !== w || this.target.height !== h)
        {
            this.target.setSize(w, h);
            this.aovTarget.setSize(w, h);
            this.aovChainTarget.setSize(Math.ceil(w/2), Math.ceil(h/2));
            this.lowTarget.setSize(Math.ceil(w/2), Math.ceil(h/2));
            this.lowByMpix.clear();
            this.denoiser.setSize(w, h);
            this.reset(true);
            this.displayTex = null;
            if (this.frozen) for (const t of this.frozen) t.setSize(w, h);
            this.frozenValid = false;
        }
    }

    // Restart the accumulation, at the next sample (the sample in progress is completed, in the state latched at its
    // start). cautious: a discrete change (new material, scene, mode switch): the cost of a sample may have jumped, so
    // use small bands until it has been measured again, and the previous image isn't reused; the sample in progress
    // is abandoned. cameraOnly: only the camera changed (the previous image, reprojected, is of the same state).
    reset(cautious = false, cameraOnly = false)
    {
        this.restart = true;
        this.previewCount = 0;
        if (!cameraOnly) this.contentChanged = true;
        this.lastEdit = !cameraOnly;
        if (cautious)
        {
            this.cautious = true;
            this.generation++;
            this.historyValid = false;
            this.row = 0;
        }
    }

    // Read pixels of the accumulation (rgb: radiance, a: squared luminance), or of its AOVs (packed: see aov.glsl)
    readPixels(x, y, w, h, buffer, aov = false)
    {
        this.renderer.readRenderTargetPixels(aov ? this.aovTarget : this.target, x, y, w, h, buffer);
    }

    // predicted GPU time (ms) of one full-resolution sample
    get sampleMs()
    {
        return this.msPerMpix > 0 ? this.msPerMpix*this.target.width*this.target.height/1e6 : Infinity;
    }

    // Collect the completed submissions, and update the measured cost from them. (Completion is observed when this
    // is called, once per display frame, so the time of a single short submission is overestimated; the estimate
    // is averaged, and submissions completing together are measured together.) Where available, the GPU timer also
    // measures the passes themselves, for the scale of interactive frames (see chooseScale).
    poll()
    {
        const gl = this.renderer.getContext();
        const now = performance.now();
        const stale = now - this.lastPoll > 1000; // (not polled meanwhile: paused, or the rasterizer shown)
        this.lastPoll = now;
        let mpix = 0, start = Infinity, done = 0, other = false;
        while (this.queue.length && gl.clientWaitSync(this.queue[0].fence, 0, 0) !== gl.TIMEOUT_EXPIRED)
        {
            const e = this.queue.shift();
            gl.deleteSync(e.fence);
            start = Math.min(start, Math.max(e.t, this.lastDone));
            mpix += e.mpix;
            done++;
            // (interactive frames, and work from before a change of the cost, aren't measured by the fences)
            if (e.mpix === 0 || e.gen !== this.generation) other = true;
        }
        if (done)
        {
            if (mpix > 0 && !other && !stale && now > start) this.measured((now - start)/mpix);
            this.lastDone = now;
        }
        const gen = this.generation;
        for (const r of this.timer.poll())
        {
            if (!(r.mpix > 0)) continue;
            const m = r.ms/r.mpix;
            if (r.tag === 'guide') this.guideMsPerMpix = smooth(this.guideMsPerMpix, m);
            else if (r.tag === 'aov') this.aovMsPerMpix = smooth(this.aovMsPerMpix, m);
            else if (r.tag === 'raster') this.rasterMsPerMpix = smooth(this.rasterMsPerMpix, m);
            else if (r.tag === 'post') this.postMsPerMpix = smooth(this.postMsPerMpix, m);
            if (r.gen !== gen) continue;
            if (r.tag === 'low')
            {
                // (the same size: a jump up is taken at once, otherwise the estimate is smoothed)
                const same = this.lowGen === gen && this.lowMpix === r.mpix && r.ms < 2*this.lowMs;
                this.lowMs = same ? smooth(this.lowMs, r.ms) : r.ms;
                this.lowMpix = r.mpix;
                this.lowDraws = r.draws || 1;
                this.lowGen = gen;
                this.lowByMpix.set(r.mpix, { ms: this.lowMs, t: now, gen });
            }
            if ((r.tag === 'path' || r.tag === 'low') && r.mpix >= LARGE_MPIX)
            {
                this.pathMsPerMpix = this.pathGen !== gen ? m : smooth(this.pathMsPerMpix, m);
                this.pathGen = gen;
            }
        }
    }

    // a measurement of the GPU time of the paths, per megapixel
    measured(m)
    {
        // (a jump up is taken at once, for safety; otherwise the estimate is smoothed)
        if (this.cautious || this.msPerMpix === 0 || m > 2*this.msPerMpix) this.msPerMpix = m;
        else this.msPerMpix += 0.25*(m - this.msPerMpix);
        this.cautious = false;
    }

    // GPU time (ms) of the queued submissions, as predicted
    get queuedMs() { return this.queue.reduce((s, e) => s + e.ms, 0); }

    // Whether more work can be submitted now
    ready(interacting = false)
    {
        this.poll();
        return this.kernel !== null && this.queuedMs < (interacting ? QUEUE_MS_INTERACTIVE : QUEUE_MS);
    }

    // Whether an interactive frame can be submitted now: when nothing is queued, or behind a single frame predicted
    // to complete within QUEUE_MS_INTERACTIVE (so the GPU stays busy, with about a frame of latency; at most two
    // frames are queued, whatever the predictions, and one until the cost has been measured)
    readyInteractive()
    {
        this.poll();
        if (this.kernel === null) return false;
        if (!this.queue.length) return true;
        if (this.queue.length > 1 || !this.costKnown) return false;
        const e = this.queue[0];
        return e.ms - (performance.now() - Math.max(e.t, this.lastDone)) < QUEUE_MS_INTERACTIVE;
    }

    submitted(mpix, ms = this.msPerMpix > 0 ? this.msPerMpix*mpix : 30)
    {
        const gl = this.renderer.getContext();
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        this.queue.push({ fence, t: performance.now(), mpix, ms, gen: this.generation });
    }

    // Whether the cost of the paths is known (measured since the last change that may have changed it)
    get costKnown()
    {
        const gen = this.generation;
        return this.pathGen === gen || this.lowGen === gen || (!this.cautious && this.msPerMpix > 0);
    }

    // The GPU time of a draw of N Mpixels of paths, a*N + b, as known for the current state (see chooseScale): [a, b],
    // a = 0 while it isn't known
    pathCost()
    {
        const gen = this.generation;
        let a = this.pathGen === gen ? this.pathMsPerMpix : !this.cautious ? this.msPerMpix : 0, b = 0;
        if (this.lowGen === gen)
        {
            const m = this.lowMs/this.lowMpix; // (an upper bound of a: b is included)
            a = a > 0 ? Math.min(a, m) : m;
            b = (this.lowMs - a*this.lowMpix)/this.lowDraws;
        }
        return [a, b];
    }

    // Whether the previews go on once the changes stop, before the full-resolution samples (see the application's
    // loop). The preview stays on the screen until the first sample is done, which can take seconds (a dense
    // subsurface medium in a large scan), and after a discrete change (a new material) it has only the frames of the
    // change's first 150 ms: their few paths per pixel, filtered, are blotches of color (a random walk's light is in
    // its hero channel: see walk_q). So when a sample would take longer than SETTLE_SAMPLE_MS, the previews go on, for
    // up to SETTLE_FRAMES frames since the last change and at most SETTLE_SHARE of a sample's time: they take the
    // ring's slots until it holds only frames of the current state, then new seeds (see interactiveFrame), and the
    // samples start from their image (see FROM_PREVIEW). A first sample in progress (begun before the cost of the paths
    // was known) is abandoned.
    settling()
    {
        if ((!this.interactive && this.samples > 0) || !this.costKnown) return false;
        const [a] = this.pathCost(), r = this.region && this.regionRect(this.sampleCam);
        const ms = a*(r ? (r.x1 - r.x0)*(r.y1 - r.y0) : this.target.width*this.target.height)/1e6;
        return ms > SETTLE_SAMPLE_MS &&
               this.previewCount < Math.min(SETTLE_FRAMES, SETTLE_SHARE*ms/Math.max(this.frameMs, 10));
    }

    // The scale of the next preview frame (see interactiveFrame): the smallest k (paths at one pixel in k x k) whose
    // predicted GPU time fits the frame's budget; at the finest, as many paths per pixel as fit (previewSpp). The AOV
    // pass, the rasterizer's guide and the reconstruction (F) take a time proportional to the pixels, measured per
    // megapixel by the GPU timer (or estimated, without it). A draw of the paths of N Mpixels takes a*N + b: a draw of few paths doesn't fill the
    // GPU, and its time is that of its longest paths (b, a few ms). a is measured from large draws (bands of samples,
    // fine frames; else by the fences), b from the last preview frame (which also bounds a); a size whose last frame
    // (in the last 2 s) took longer than predicted is predicted to take as long. Until the cost of the paths is
    // known, k is at least 4.
    // The budget is INTERACTIVE_MS, or 2F up to PREVIEW_MAX_MS: the paths get at least as long as the full-resolution
    // passes, and the frame rate drops rather than the paths. (Within INTERACTIVE_MS alone, a model of 1.2M
    // overlapping triangles, whose AOV and guide passes took 21 ms at 1.6 Mpixels, left the paths 6 ms: k = 12, and
    // its previews flickered twice as much as at k = 4, whose frames take 40 ms rather than 27.) The margins (to go
    // finer, or to keep the ring's scale) are of the paths' share.
    chooseScale(camera = null)
    {
        const gen = this.generation, W = this.target.width, H = this.target.height, mpix = W*H/1e6;
        // (with a render region, the AOVs and the paths are of its pixels: see regionRect)
        const rect = camera && this.region ? this.regionRect(cameraState(camera)) : null;
        const pw = rect ? rect.x1 - rect.x0 : W, ph = rect ? rect.y1 - rect.y0 : H;
        const [a, b] = this.pathCost();
        if (!(a > 0))
        {
            this.previewSpp = 1;
            return this.scale = Math.max(this.scale, 4);
        }
        const G = (this.guideMsPerMpix || 0.08*a)*pw*ph/1e6 + (this.lowGuide ? this.rasterMsPerMpix : 0)*mpix;
        const Q = (this.postMsPerMpix || 1.5)*mpix;
        const F = G + Q, budget = Math.max(INTERACTIVE_MS, Math.min(2*F, PREVIEW_MAX_MS));
        const fits = (t, margin) => t - F <= margin*(budget - F);
        const now = performance.now();
        const T = (k, spp) =>
        {
            const n = spp*Math.ceil(pw/k)*Math.ceil(ph/k)/1e6, e = this.lowByMpix.get(n);
            const ms = a*n + spp*b;
            return F + (e && e.gen === gen && now - e.t < 2000 ? Math.max(e.ms, ms) : ms);
        };
        // (a finer scale, or more paths, need a margin; during an edit, a coarser scale than the ring's isn't taken
        // while its frames fit with a larger margin, since a change of scale restarts the ring (see nextRing), but a
        // finer one is: the cost of the first frames of an edit is often overestimated, and the ring would otherwise
        // keep their coarse scale to the end of the edit)
        let k = SCALES[SCALES.length - 1];
        for (const s of SCALES)
            if (fits(T(s, 1), s < this.scale ? 0.8 : 1)) { k = s; break; }
        if (this.ring && k > this.ring.k && fits(T(this.ring.k, 1), 1.5)) k = this.ring.k;
        let spp = 1;
        if (k === SCALES[0])
            while (spp < MAX_PREVIEW_SPP && fits(T(k, spp + 1), spp + 1 > this.previewSpp ? 0.8 : 1)) spp++;
        this.scale = k;
        this.previewSpp = spp;
        this.frameMs = T(k, spp);
        return k;
    }

    // (the App owns the geometry: it may keep the previous one, see App.setSceneGeometry). keep: the same triangles in
    // another BVH (see App.upgradeBvh): the accumulation goes on, and the swap waits for the next sample (the bands of
    // the one in progress use the current BVH), then done() is called: the previous geometry is no longer used.
    setGeometry(ptGeom, merged, keep = false, done = null)
    {
        if (this.pendingGeometry) { const p = this.pendingGeometry; this.pendingGeometry = null; p.done?.(); }
        if (keep && this.geometry) { this.pendingGeometry = { ptGeom, merged, done }; return; }
        this.bindGeometry(ptGeom, merged);
        done?.();
        this.reset(true);
    }

    bindGeometry(ptGeom, merged)
    {
        this.geometry = ptGeom;
        const U = this.uniforms;
        U.u_bvh.value = ptGeom.bvhUniform;
        U.u_attrNormalMat.value = ptGeom.normalMat;
        U.u_attrUV.value = ptGeom.uvTex;
        U.u_attrTangent.value = ptGeom.tangentTex;
        // (read only for a displaced object, see u_displaced; else a texture of the same size)
        U.u_attrBaseNormal.value = ptGeom.baseNormalTex || ptGeom.normalMat;
        U.u_hasTangents.value = merged.hasTangents;
    }

    setEnvironment(tables)
    {
        const U = this.uniforms;
        U.u_envCdf.value = tables.cdf;
        U.u_envMarginal.value = tables.marginal;
        U.u_envCdfSize.value.set(tables.size[0], tables.size[1]);
        this.reset(true); // (the sample in progress is abandoned: these tables aren't latched)
    }

    // Compile the first kernel: the one specialized to the current material, since it compiles several times faster
    // than the general kernel, which follows in the background (as the fallback for materials with other features).
    // Where shaders can't compile in the background, there's only the general kernel. Returns the time in ms.
    async compile()
    {
        const denoiser = this.denoiser.compile().catch(e => console.error(e));
        let ms;
        if (this.specialize && this.features !== ALL_FEATURES)
        {
            try { ms = await this.compileKernel(this.variant(this.features)); }
            catch (e) { console.error(e); }
        }
        if (ms === undefined) ms = await this.compileGeneral().then(() => this.general.ms);
        await denoiser;
        this.compiled = true;
        this.selectKernel();
        this.reset(true);
        this.compileGeneral();
        this.scheduleSpecialization();
        return ms;
    }

    // Submit the next band of the current sample. Returns 'sample' when a sample was completed, else 'band'.
    step(camera, settings)
    {
        const W = this.target.width, H = this.target.height;
        let aovMs = 0;
        if (this.row === 0)
        {
            if (this.restart)
            {
                // (the image of the previous state is resolved first, for its reuse after the change)
                if (this.resolvePending && this.historyValid && this.settings?.denoise) this.resolve(true);
                this.resolvePending = false;
                this.interactive = false;
                this.restart = false;
                this.samples = 0;
                this.newState = true;
                this.sampleContent = this.contentChanged;
                this.contentChanged = false;
                this.startTime = performance.now();
            }
            this.latch(camera, settings);
            this.sampleFrame = this.frame++;
            // (the pixels of the sample: the render region's, if it applies, else all)
            this.sampleRect = this.regionRect(this.sampleCam);
            // the AOVs of a new state
            if (this.samples === 0)
            {
                const r = this.sampleRect || { x0: 0, y0: 0, x1: W, y1: H };
                this.drawAov(r);
                const m = this.aovMsPerMpix || this.guideMsPerMpix || 0.1*this.msPerMpix || 3;
                aovMs = m*(r.x1 - r.x0)*(r.y1 - r.y0)/1e6;
            }
        }
        // bands sized from the measured cost (the count may change between bands; they are rows of the target, or of
        // the render region)
        const r = this.sampleRect || { x0: 0, y0: 0, x1: W, y1: H }, rw = r.x1 - r.x0, rh = r.y1 - r.y0;
        const sampleMs = this.msPerMpix > 0 ? this.msPerMpix*rw*rh/1e6 : Infinity;
        const maxTiles = Math.min(256, Math.max(1, rh >> 2));
        let tiles = Number.isFinite(sampleMs) ? Math.ceil(sampleMs/BAND_MS) : 8;
        if (this.cautious) tiles *= 4;
        this.tiles = Math.min(maxTiles, Math.max(1, tiles));
        const y0 = r.y0 + this.row, y1 = Math.min(r.y1, y0 + Math.ceil(rh/this.tiles));
        const mpix = rw*(y1 - y0)/1e6;
        this.setSampleUniforms(W, H, this.sampleFrame);
        this.timer.begin('path', mpix, this.generation);
        this.draw(this.target, r.x0, y0, r.x1, y1, 1/(this.samples + 1));
        this.timer.end();
        this.submitted(mpix, aovMs + (this.msPerMpix > 0 ? this.msPerMpix*mpix : 30));
        this.row = y1 - r.y0;
        if (y1 < r.y1) return 'band';
        this.row = 0;
        this.samples++;
        this.doneRect = this.sampleRect;
        this.resolvePending = true;
        return 'sample';
    }

    // The AOVs of the first visible surfaces (see aov.glsl), at full resolution, into aovTarget (the pixels of rect, as
    // regionRect gives them; null: all). In a preview (of a material with a transmission), the chains through smooth
    // glass (see aov_pending in kernel.glsl) are traced at half resolution, into aovChainTarget, and the AOV pass at
    // full resolution takes them from there (see u_aovChains). Followed at each pixel, they made the pass, which runs
    // in every preview frame, 10 times as long as an opaque material's (water at 1600 x 1000: 39.5 ms per Mpixel,
    // against ~4): a warp's pixels wait for its longest chain, and the total internal reflections inside the shader
    // ball's shell bounce along it, up to AOV_CHAIN surfaces. That left the paths a few milliseconds of a frame: k = 12
    // in every frame of an orbit, at 12 fps; now 17 ms per Mpixel, k = 3-4, at 15-20 fps. (Without the total internal
    // reflections, the pass took 11.7 ms per Mpixel, but the shell's wall, guided by its own smooth surface there, was
    // a gray haze.)
    drawAov(rect = null, preview = false)
    {
        const U = this.uniforms, W = this.target.width, H = this.target.height;
        const r = rect || { x0: 0, y0: 0, x1: W, y1: H };
        const spectral = U.u_spectral.value;
        U.u_aov.value = true;
        U.u_spectral.value = false;
        this.timer.begin(preview ? 'guide' : 'aov', (r.x1 - r.x0)*(r.y1 - r.y0)/1e6, this.generation);
        if (preview && this.live.chains)
        {
            const t = this.aovChainTarget, w = t.width, h = t.height;
            U.u_aovChains.value = 1;
            this.setSampleUniforms(w, h, AOV_SEED);
            U.u_bounces.value = 0;
            this.draw(t, Math.max(0, (r.x0 >> 1) - 1), Math.max(0, (r.y0 >> 1) - 1),
                      Math.min(w, (r.x1 >> 1) + 2), Math.min(h, (r.y1 >> 1) + 2), 1);
            U.u_aovChains.value = 2;
            U.u_aovChainTex.value = t.texture;
        }
        this.setSampleUniforms(W, H, AOV_SEED);
        U.u_bounces.value = 0;
        this.draw(this.aovTarget, r.x0, r.y0, r.x1, r.y1, 1);
        this.timer.end();
        U.u_aovChains.value = 0;
        U.u_aovChainTex.value = null;
        U.u_aov.value = false;
        U.u_spectral.value = spectral;
        this.renderer.getContext().flush();
    }

    // While the view (or anything else) keeps changing, a preview frame of the latest state, at the scale k > 1 from
    // chooseScale: spp paths at one pixel in k x k (through the centers of full-resolution pixels), and the AOVs and
    // the rasterizer's guide at full resolution, from which resolve() reconstructs the image (Denoiser.preview). The
    // accumulation restarts at the next full-resolution sample. settle: a frame after the changes stopped (see
    // settling).
    interactiveFrame(camera, settings, k, spp = 1, settle = false)
    {
        const W = this.target.width, H = this.target.height;
        const w = Math.ceil(W/k), h = Math.ceil(H/k);
        // (the full-resolution samples of the previous state are resolved first, for their reuse)
        if (this.resolvePending && this.historyValid && this.settings?.denoise) this.resolve(true);
        this.resolvePending = false;
        this.restart = true;
        this.row = 0;
        this.sampleContent = this.contentChanged;
        this.contentChanged = false;
        this.latch(camera, settings);
        this.sampleFrame = this.frame++;
        // (the pixels of the frame: the render region's, if it applies, and the paths of those, at the frame's scale)
        const rect = this.regionRect(this.sampleCam);
        const lr = rect && { x0: Math.max(0, Math.floor(rect.x0/k) - 2), y0: Math.max(0, Math.floor(rect.y0/k) - 2),
                             x1: Math.min(w, Math.ceil(rect.x1/k) + 2), y1: Math.min(h, Math.ceil(rect.y1/k) + 2) };
        this.drawAov(rect, true);
        // the rasterizer's guide, of the same state (unless the setting is off; or with depth of field, which the
        // rasterizer doesn't render; or cutouts, where the AOVs see one surface and the rasterizer blends two)
        this.lowGuide = null;
        if (this.guideSource && this.settings.rasterGuide !== false && !(this.settings.aperture > 0) && !this.live.cutouts)
        {
            this.timer.begin('raster', W*H/1e6, this.generation);
            this.lowGuide = this.guideSource(camera, W, H);
            this.timer.end();
        }
        // the paths, in the lower-left w x h pixels of lowTarget (during an edit, with the seeds of their ring slot;
        // settling, once the ring holds only frames of the current state, with new seeds)
        const ring = settle && this.previewCount >= RING_SIZE ? (this.ring = null) : this.nextRing(k, spp, !!this.lowGuide);
        this.previewCount++;
        const U = this.uniforms;
        U.u_preview.value = true;
        // While the camera moves, and while the previews settle after it stops, the paths of a material that's
        // spectral only for its dispersion are traced in RGB (at 550 nm; display only, as the previews are): at a path
        // or two per preview pixel, the wavelengths' colors (spectral_weight: a negative channel at every wavelength,
        // and 4.4-7 times the second moment of an RGB path's weight per channel) came out as blotches of color, which
        // the reprojected history kept for many frames, and then the full-resolution samples (see FROM_PREVIEW). In
        // RGB, the chroma error of an orbit's previews (of the opponent channels, blurred by a Gaussian of 8 pixels)
        // is a third lower for water and half for diamond. Its colored fringes come with those samples, and during an
        // edit and its settling (the ring's frames), so that a change of the dispersion shows.
        U.u_spectral.value = this.live.spectral && (!!ring || (settle && this.lastEdit) || this.live.spectralFilm);
        this.timer.begin('low', spp*(lr ? (lr.x1 - lr.x0)*(lr.y1 - lr.y0) : w*h)/1e6, this.generation, spp);
        for (let i = 0; i < spp; ++i)
        {
            this.setSampleUniforms(w, h, ring ? RING_SEED + ring.slot*MAX_PREVIEW_SPP + i : i === 0 ? this.sampleFrame : this.frame++);
            this.drawRect(this.lowTarget, w, h, 1/(i + 1), lr);
        }
        this.timer.end();
        this.lowRect = rect;
        U.u_preview.value = false;
        this.submitted(0, this.frameMs);
        this.lowSize = [w, h];
        this.lowScale = k;
        this.lowSpp = spp;
        this.lowRing = ring && { slot: ring.slot, count: ring.count, spp: ring.spp };
        this.samples = 1;
        this.newState = true;
        this.interactive = true;
        this.resolvePending = true;
    }

    // The ring slot of the next preview frame, or null. An edit (a change of anything but the camera) starts a ring;
    // it goes on while previews follow each other with the camera still, at the same scale and with no discrete change
    // (whether or not the next frames change anything). The frames take the ring's slots in turn: the paths of a slot
    // use the same seeds each time (see interactiveFrame), and the preview is the mean of the ring (Denoiser.preview).
    // So the noise of the preview is that of the same RING_SIZE*spp paths per pixel, which change little when the
    // material does (each vertex draws its random numbers from its own stream: see rng_vertex in rng.glsl): it holds
    // still while the image changes, instead of shimmering. (While the camera moves, a long reprojected history of
    // frames with new seeds is better: the noise moves with the view anyway.)
    nextRing(k, spp, guided)
    {
        const r = this.ring, cam = this.sampleCam;
        if (!this.ringEnabled) return this.ring = null;
        if (r && this.denoiser.previewLast && this.historyValid && r.k === k && r.guided === guided &&
            r.cam.world.equals(cam.world) && r.cam.invProj.equals(cam.invProj))
        {
            r.slot = (r.slot + 1) % RING_SIZE;
            r.count = Math.min(r.count + 1, RING_SIZE);
        }
        else if (this.sampleContent) this.ring = { slot: 0, count: 1, k, cam, guided, spp: new Float32Array(RING_SIZE) };
        else return this.ring = null;
        this.ring.spp[this.ring.slot] = spp;
        return this.ring;
    }

    // Latch the scene for the next sample: the camera, the settings, and the uniforms shared with the rasterizer
    latch(camera, settings)
    {
        const U = this.uniforms;
        if (this.pendingGeometry)
        {
            const p = this.pendingGeometry;
            this.pendingGeometry = null;
            this.bindGeometry(p.ptGeom, p.merged);
            p.done?.();
        }
        for (const [k, u] of Object.entries(this.shared))
        {
            const v = u.value;
            if (isCopyable(v) && U[k].value && U[k].value !== v)
            {
                if (ArrayBuffer.isView(v)) U[k].value.set(v); else U[k].value.copy(v);
            }
            else U[k].value = cloneValue(v);
        }
        U.u_groundEnabled.value = this.live.groundEnabled;
        U.u_spectral.value = this.live.spectral;
        U.u_cutouts.value = this.live.cutouts;
        U.u_nullBoundaries.value = this.live.nullBoundaries;
        U.u_bulk.value = this.live.bulk;
        U.u_lightGuide.value.fromArray(this.live.focus);
        if (!this.live.guide) U.u_lightGuide.value.w = 0;
        U.u_lightSelect.value.fromArray(this.live.lightSelect);
        this.settings = { ...settings };
        this.setCamera(camera);
        this.sampleCam = cameraState(camera);
    }

    // Update the displayed image from the samples completed since the last call. Returns whether it changed.
    // denoise: reconstruct the image with the Denoiser (else the accumulation is displayed as it is, and a preview is
    // accumulated and upsampled, but not filtered).
    resolve(denoise)
    {
        if (!this.resolvePending) return false;
        this.resolvePending = false;
        const D = this.denoiser;
        if (this.interactive)
        {
            // a preview: its paths accumulated over the past frames, filtered (unless denoise is off) and upsampled
            this.timer.begin('post', this.target.width*this.target.height/1e6, this.generation);
            this.displayTex = D.preview(this.lowTarget.texture, this.lowSize[0], this.lowSize[1], this.aovTarget.texture,
                this.sampleCam, { spp: this.lowSpp, filter: denoise,
                                  maxHistory: this.historyValid ? (this.sampleContent ? PREVIEW_HISTORY_CONTENT : PREVIEW_HISTORY) : 0,
                                  resolvedCam: this.resolvedCam, ring: this.lowRing, guide: this.lowGuide });
            this.timer.end();
            this.resolvedCam = this.sampleCam;
            this.historyValid = true;
            this.newState = false;
            this.displayed(this.lowRect);
            return true;
        }
        const acc = [this.target.texture, this.aovTarget.texture];
        if (!denoise)
        {
            this.displayTex = acc[0];
            this.historyValid = false;
            this.newState = false;
            this.displayed(this.doneRect);
            return true;
        }
        if (this.newState || !this.historyValid)
        {
            // (after the preview of an edit, a short history: it lags the edit, and its noise is frozen)
            const fromPreview = D.previewLast, fromEdit = fromPreview && (this.lowRing || this.sampleContent);
            D.temporal(acc, this.sampleCam, this.resolvedCam, this.historyValid && this.newState,
                       fromEdit ? FROM_EDIT : fromPreview ? FROM_PREVIEW : this.sampleContent ? HISTORY_CONTENT : MAX_HISTORY);
            this.newState = false;
            this.historyValid = true;
        }
        D.resolve(acc, this.samples);
        this.resolvedCam = this.sampleCam;
        this.displayTex = D.filter(acc, this.sampleCam, this.samples);
        this.displayed(this.doneRect);
        return true;
    }

    // The new displayed image is of the latched camera, rendered in the pixels of rect (as regionRect gives them; null:
    // all). An image of the whole view becomes the image around the render region, if there's one.
    displayed(rect)
    {
        this.displayCam = this.sampleCam;
        this.displayRect = rect;
        if (this.region && !rect) this.freeze();
    }

    // The render region: the pathtracer renders only the pixels of rect ([x0, y0, x1, y1], fractions of the view from
    // its top left; null: none), and a margin around them for the filters. Its samples and the previews of edits take
    // a time in proportion to its area, so a detail can be refined much faster than the whole view. Around it, the
    // display shows the image from before, dimmed (see Display.render); when the camera moves, the whole view is
    // rendered (the previews, or the samples without fast interaction), and the region again once it stops, around it
    // the last image of the whole view. Setting a region keeps the accumulation (its pixels go on from the samples they
    // have); changing or clearing it restarts it (the pixels that were outside have fewer samples, perhaps of an older
    // state).
    setRegion(rect)
    {
        const had = !!this.region;
        // (the image around the new region: the displayed image where it was rendered, the frozen one elsewhere)
        if (rect && this.displayTex) this.freeze(this.displayRect ? this.pixels(this.displayRect.region, 0) : null);
        this.region = rect ? rect.slice() : null;
        if (had)
        {
            this.ring = null; // (its frames hold the pixels of the previous region)
            this.reset();
        }
    }

    // The pixels of a region ([x0, y0, x1, y1], fractions of the view from its top left) in the target (from its
    // bottom left), with a margin
    pixels(region, margin = REGION_MARGIN)
    {
        const W = this.target.width, H = this.target.height, [x0, y0, x1, y1] = region;
        return { x0: Math.max(0, Math.floor(x0*W) - margin), x1: Math.min(W, Math.ceil(x1*W) + margin),
                 y0: Math.max(0, Math.floor((1 - y1)*H) - margin), y1: Math.min(H, Math.ceil((1 - y0)*H) + margin), region };
    }

    // The pixels to render for camera cam (a cameraState): the render region's, with a margin, if there's a region and
    // the image around it is of that camera; else null (all of them)
    regionRect(cam)
    {
        return this.region && this.frozenValid && sameCamera(cam, this.regionCam) ? this.pixels(this.region) : null;
    }

    // Make the displayed image the image around the render region (where it was rendered: in the pixels of rect, null:
    // all; the previous one elsewhere)
    freeze(rect = null)
    {
        const W = this.target.width, H = this.target.height;
        if (!this.frozen)
        {
            const opts = { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter };
            this.frozen = [new WebGLRenderTarget(W, H, opts), new WebGLRenderTarget(W, H, opts)];
        }
        if (rect && !this.frozenValid) return; // (nothing to keep around rect)
        const i = 1 - this.frozenIndex;
        this.denoiser.composite(this.displayTex, this.frozen[this.frozenIndex].texture, rect, this.frozen[i]);
        this.frozenIndex = i;
        this.frozenValid = true;
        this.regionCam = this.displayCam;
    }

    // What the display shows around the render region (see Display.render), or null: the region (dimmed around it),
    // the part of the displayed image that was rendered (the image around the region elsewhere, as after the region
    // changed, until the samples of the new one are displayed) and the texture of that image
    get displayRegion()
    {
        if (!this.frozenValid || (!this.region && !this.displayRect)) return null;
        const uv = ([x0, y0, x1, y1]) => [x0, 1 - y1, x1, 1 - y0];
        return { rect: this.region ? uv(this.region) : null, live: this.displayRect ? uv(this.displayRect.region) : null,
                 texture: this.frozen[this.frozenIndex].texture };
    }

    // Draw the kernel into columns x0..x1 of rows y0..y1 of the target, blended with the given weight (1: overwrite)
    draw(target, x0, y0, x1, y1, weight)
    {
        target.viewport.set(0, 0, target.width, target.height);
        target.scissor.set(x0, y0, x1 - x0, y1 - y0);
        target.scissorTest = x0 > 0 || y0 > 0 || x1 < target.width || y1 < target.height;
        this.render(target, weight);
    }

    // Draw the kernel into the lower-left w x h pixels of the target (only those of rect, if given), blended with the
    // given weight
    drawRect(target, w, h, weight, rect = null)
    {
        target.viewport.set(0, 0, w, h);
        if (rect) target.scissor.set(rect.x0, rect.y0, rect.x1 - rect.x0, rect.y1 - rect.y0);
        else target.scissor.set(0, 0, w, h);
        target.scissorTest = true;
        this.render(target, weight);
    }

    render(target, weight)
    {
        const prev = this.renderer.getRenderTarget();
        const prevAuto = this.renderer.autoClear;
        this.renderer.autoClear = false;
        this.renderer.setRenderTarget(target);
        this.kernel.material.blendAlpha = weight;
        this.kernel.quad.render(this.renderer);
        this.renderer.setRenderTarget(prev);
        this.renderer.autoClear = prevAuto;
    }

    setCamera(camera)
    {
        const U = this.uniforms;
        camera.updateMatrixWorld();
        U.u_cameraWorldMatrix.value.copy(camera.matrixWorld);
        U.u_invProjectionMatrix.value.copy(camera.projectionMatrixInverse);
    }

    setSampleUniforms(w, h, frame)
    {
        const U = this.uniforms, settings = this.settings;
        U.u_resolution.value.set(w, h);
        U.u_fullResolution.value.set(this.target.width, this.target.height);
        U.u_frame.value = frame;
        U.u_bounces.value = settings.bounces;
        U.u_maxVolumeSteps.value = settings.maxVolumeSteps;
        U.u_walkGuiding.value = settings.walkGuiding !== false;
        // (a safety bound: each vertex takes a path and a shadow iteration, and more for the surfaces that the rays
        // pass through, see PT_PROBE)
        U.u_maxIterations.value = 4*(settings.bounces + settings.maxVolumeSteps) + 64;
        U.u_sssDiffuse.value = settings.sssBoundary === 'diffuse';
        U.u_fireflyClamp.value = settings.fireflyClamp > 0 ? settings.fireflyClamp : 1e30;
        U.u_smoothNormals.value = settings.smoothNormals;
        U.u_apertureRadius.value = settings.aperture;
        U.u_focusDistance.value = settings.focusDistance;
    }
}
