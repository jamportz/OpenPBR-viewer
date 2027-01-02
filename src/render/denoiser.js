// Reconstruction of the displayed pathtraced image (glsl/util/denoise.glsl).
//
// While the view is still: after a change (of the camera, the material, the lighting, ...), the previous image is
// reprojected and reused as a history of a few samples, and an edge-avoiding filter, guided by the albedo, normal and
// distance of the first visible surface (the AOVs: see glsl/util/aov.glsl), removes the noise below a few standard
// deviations of the estimate. It only affects what is displayed: the accumulation stays unbiased, and the displayed
// image converges to it (the history is faded out over the first samples, and the filter vanishes as the standard
// deviation does). Before the filter, fireflies (a few rare bright samples, which the filter would keep apart as
// detail) are clamped, their excess shared among their neighbors; the clamp, too, vanishes as the image converges.
// The filter is delayed, region by region, until the noise has fallen below a limit (noiseLimit): above it, the image
// shows the samples as they are, since the filter would turn their noise into blotches (see NOISE in denoise.glsl).
//
// While it changes, the pathtracer renders preview frames (see Pathtracer.interactiveFrame): paths at one pixel in
// k x k, and the AOVs at full resolution. preview() accumulates the paths at their resolution over the past frames
// (reprojected: a long history, which is what makes the preview clean), filters them there, and upsamples them to
// full resolution, guided by the AOVs. With the rasterizer's guide (its image of the light the surfaces reflect, at
// full resolution: see Rasterizer.renderGuide), it reconstructs only the paths' difference from the guide, and adds
// the guide: reflections and highlights keep the guide's full-resolution detail (a control variate; see GUIDE in
// denoise.glsl).
//
// During an edit (a slider dragged, the camera still), a history of the past frames would show their noise moving
// as each new frame replaced part of it: the image shimmers. Instead the paths of each frame use the seeds of a slot
// of a ring of RING_SIZE frames, so the seeds repeat every RING_SIZE frames, and the preview is the mean of the ring.
// Since each vertex of a path draws its random numbers from its own stream (see rng_vertex in rng.glsl), the paths of
// a slot change little when the material changes a little: the noise holds still, and the image changes smoothly.

import {
    ShaderMaterial, WebGLRenderTarget, WebGLMultipleRenderTargets, WebGLArrayRenderTarget, FloatType, HalfFloatType,
    RGBAFormat, NearestFilter, Matrix4, Vector2, Vector4, NoBlending, OrthographicCamera
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { shaders } from './shaders.js';

export const MAX_HISTORY = 8; // sample count of the history reused after a change (more: less noise, more lag)
const FADE_FACTOR = 4;        // the history is faded out over this many times its sample count (a preview's, clean,
                              // over 64 samples: over 16, subsurface scattering showed as mottled filtered noise)
const CLIP = 2;               // the history is clipped to the current samples' mean +- CLIP standard deviations
// The still filter's iterations (holes of 1, 2, 4, 8 pixels): fewer as the samples accumulate, STILL_A - STILL_B
// log2(n) of them after n samples, from 4 (up to 4 samples) to 2 (from about 160), a fractional count making the last
// iteration's filtering partial (blended with its input), so that it changes smoothly. The wide iterations average out
// the noise of the first samples, but on heavy-tailed noise (light through rough glass and caustics, subsurface
// scattering) their edge-stopping keeps apart the clusters that the noise makes, and these stay as blotches of their
// size: it compares neighborhoods that the earlier iterations averaged as if their noise were independent, and it's
// correlated (on independent noise, the variance at the input of the 3rd, 4th and 5th iterations is 2.7, 8.7 and 29
// times the propagated estimate). With 5 throughout, the blotches of rough glass were 16-32 pixels wide, and stayed for
// minutes. The low-frequency error at 64/256 spp (8-bit, the error blurred by a Gaussian of 3 pixels) with 5, and now:
// water 3.87/3.45 and 3.08/2.42, diamond 3.39/2.99 and 2.79/2.07, frosted glass 2.96/1.50 and 2.75/1.30, the default
// material 0.27/0.15 and 0.24/0.12, skin 0.67/0.44 and 0.46/0.23 (the per-pixel error at 4-64 spp is up 0.1-0.7 for
// the glasses, the same for the default material, and lower for skin).
function stillIterations(n) { return Math.min(Math.max(STILL_A - STILL_B*Math.log2(Math.max(n, 1)), 2), 4); }
const STILL_A = 4.75, STILL_B = 0.375;
const NOISE_BLOCK = 16;       // pixels across a block of the noise map (as in denoise.glsl: see NOISE there)
const PREVIEW_ITERATIONS = 4; // filter iterations of a preview, at its resolution
const PREVIEW_CLIP = 2.5;     // ... and its history's clipping
export const RING_SIZE = 16;  // preview frames in the ring of an edit (see preview): more, less noise but more lag
                              // (16: ~0.3 s at 55 fps; with 8, the previews of subsurface scattering and smoke were
                              // blotchy)
const PREVIEW_FOOTPRINT = 16; // a preview's image counts, as the history of the full-resolution samples that follow it,
                              // as its paths per preview pixel times this many over the k x k pixels each stands for
                              // (the filtering averages about this many preview pixels): a coarse preview of few
                              // frames is a weak history. (As a fixed 4 or 16 samples, the colored blotches of a
                              // preview of subsurface scattering at k = 12, of a few frames, outweighed the first
                              // samples, which took seconds each.)

// A render target of layers, of half floats (rgba)
function arrayTarget(w, h, layers)
{
    const t = new WebGLArrayRenderTarget(w, h, layers, { depthBuffer: false });
    Object.assign(t.texture, { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter });
    return t;
}

// The camera of an image (copies of its matrices)
export function cameraState(camera)
{
    camera.updateMatrixWorld();
    const world = camera.matrixWorld.clone();
    const invProj = camera.projectionMatrixInverse.clone();
    const viewProj = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
    return { world, invProj, viewProj };
}

export class Denoiser
{
    constructor(renderer)
    {
        this.renderer = renderer;
        const opts = { type: FloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter };
        this.history  = new WebGLMultipleRenderTargets(1, 1, 2, opts); // color (a: sample count), luminance moments
        this.resolved = new WebGLMultipleRenderTargets(1, 1, 3, opts); // color (a: sample count), moments + distance, normal
        this.ping = [new WebGLRenderTarget(1, 1, opts), new WebGLRenderTarget(1, 1, opts)];
        // The noise of the resolved image, per block of pixels, and the noise (the standard error relative to the mean)
        // below which the image is filtered, region by region: the denoising is delayed until the samples give it
        // something to work with (see NOISE in denoise.glsl; 0: no limit). Set by the application.
        this.noise = new WebGLRenderTarget(1, 1, opts);
        this.noiseLimit = 0;
        // a preview's accumulation (ping-pong), at its resolution (in the lower-left part): illumination (a: sample
        // count), moments + distance, normal; and its filtering
        this.low = [new WebGLMultipleRenderTargets(1, 1, 3, opts), new WebGLMultipleRenderTargets(1, 1, 3, opts)];
        this.lowPing = [new WebGLRenderTarget(1, 1, opts), new WebGLRenderTarget(1, 1, opts)];
        // ... with the guide: the difference from it, and the guide and the fit (see PASS 8)
        this.lowPing2 = [new WebGLMultipleRenderTargets(1, 1, 2, opts), new WebGLMultipleRenderTargets(1, 1, 2, opts)];
        // a preview frame's paths, outliers clamped, and the shares of their excess (see PASS 7)
        this.outliers = new WebGLMultipleRenderTargets(1, 1, 2, opts);
        // with the guide, the fit of the paths to it (see PASS 8)
        this.fit = new WebGLRenderTarget(1, 1, opts);
        this.lowIndex = 0;            // the last preview's accumulation is low[lowIndex],
        this.lowSize = [1, 1];        // ... of this size,
        this.lowCam = null;           // ... and camera (it's illumination)
        this.lowGuided = [false, false]; // whether each accumulation in low is of the difference from the guide
        // the ring of the frames of an edit: the illumination of each one's paths (as PASS 6 writes it), one per layer
        this.ring = arrayTarget(1, 1, RING_SIZE);
        this.ringBase = -1;           // the ring's base: the index in low of its first frame's accumulation (-1: none)
        this.ringBaseCam = null;
        this.previewLast = false;     // whether the last image was a preview (else the resolved image is newer)
        this.resolvedDemodulated = true; // whether the resolved image is illumination (else color)
        this.historyDemodulated = true;  // ... and the history
        this.common = {
            u_size:          { value: new Vector2(1, 1) },
            u_cameraWorld:   { value: new Matrix4() },
            u_invProjection: { value: new Matrix4() },
        };
        const prevCamera = () => ({
            u_prevCameraWorld: { value: new Matrix4() }, u_prevInvProjection: { value: new Matrix4() },
            u_prevViewProjection: { value: new Matrix4() },
        });
        this.temporalPass = this.pass(1, {
            u_prevColor: { value: null }, u_prevMoments: { value: null }, u_prevNormal: { value: null },
            u_curAov: { value: null }, ...prevCamera(),
            u_historyValid: { value: false }, u_maxHistory: { value: MAX_HISTORY },
        });
        this.resolvePass = this.pass(2, {
            u_accColor: { value: null }, u_accAov: { value: null }, u_histColor: { value: null }, u_histMoments: { value: null },
            u_samples: { value: 1 }, u_fadeSamples: { value: FADE_FACTOR*MAX_HISTORY }, u_clip: { value: CLIP },
            u_histDemodulated: { value: true },
        });
        const filterUniforms = () => ({
            u_size: { value: new Vector2(1, 1) }, // (its own: the preview's size, or the full resolution)
            u_input: { value: null }, u_moments: { value: null }, u_normal: { value: null }, u_aov: { value: null },
            u_step: { value: 1 }, u_iteration: { value: 0 }, u_last: { value: 4 }, u_lastWeight: { value: 1 },
            u_sigmaL: { value: 4 }, u_sigmaN: { value: 64 }, u_sigmaZ: { value: 1 }, u_demodulate: { value: true },
            u_chroma: { value: 30 }, u_chromaN: { value: 1 }, u_outliers: { value: false }, u_excess: { value: null },
            u_aovSize: { value: new Vector2(1, 1) },
            u_noiseLimit: { value: 0 }, u_noise: { value: null }, u_unfiltered: { value: null },
        });
        // (the noise of the resolved image: see NOISE)
        this.noisePass = this.pass(11, { u_input: { value: null }, u_moments: { value: null }, u_aov: { value: null } });
        // (the outliers of the resolved image, before its filtering: see OUTLIERS)
        this.excessPass = this.pass(9, { u_input: { value: null }, u_moments: { value: null }, u_normal: { value: null },
                                         u_aov: { value: null } });
        this.filterPass = this.pass(3, filterUniforms());
        // (with a second signal filtered with the same weights: with the guide, see PASS 8)
        this.filterPass2 = this.pass(3, { ...filterUniforms(), u_second: { value: null } }, { SECOND: 1 });
        const guide = () => ({ u_guided: { value: false }, u_guide: { value: null } });
        this.upsamplePass = this.pass(4, {
            u_aov: { value: null }, u_lowIllum: { value: null }, u_lowHist: { value: null }, u_lowMoments: { value: null },
            u_lowNormal: { value: null }, u_lowSize: { value: new Vector2(1, 1) }, ...guide(),
            u_fitted: { value: false }, u_fit: { value: null }, u_countScale: { value: 1 },
        });
        const lowPaths = () => ({
            u_lowIllum: { value: this.outliers.texture[0] }, u_lowShare: { value: this.outliers.texture[1] },
            u_lowSize: { value: new Vector2(1, 1) }, u_aov: { value: null },
        });
        this.outlierPass = this.pass(7, {
            u_lowColor: { value: null }, u_lowSize: { value: new Vector2(1, 1) }, u_aov: { value: null }, ...guide(),
        });
        this.previewPass = this.pass(5, {
            ...lowPaths(), ...guide(), u_spp: { value: 1 },
            u_prevColor: { value: null }, u_prevMoments: { value: null }, u_prevNormal: { value: null },
            u_prevSize: { value: new Vector2(1, 1) }, u_prevDemodulated: { value: true }, u_prevMomentsColor: { value: true },
            u_prevResidual: { value: false },
            ...prevCamera(), u_historyValid: { value: false }, u_maxHistory: { value: 0 }, u_clip: { value: PREVIEW_CLIP },
            u_ringMode: { value: false }, u_ring: { value: this.ring.texture }, u_ringCount: { value: 0 },
            u_ringSpp: { value: new Float32Array(RING_SIZE) },
        });
        this.ringWritePass = this.pass(6, lowPaths());
        this.fitPass = this.pass(8, {
            u_lowAcc: { value: null }, u_lowAccMoments: { value: null }, u_lowSize: { value: new Vector2(1, 1) },
            u_aov: { value: null }, ...guide(),
        });
        // (the image around the render region: see Pathtracer.setRegion)
        this.compositePass = this.pass(10, { u_input: { value: null }, u_frozen: { value: null }, u_rect: { value: new Vector4() } });
    }

    // Compile the passes (in the background, where KHR_parallel_shader_compile is available), then draw each once into
    // a small target with as many attachments as its own: ANGLE compiles a program's pixel shader again, synchronously,
    // for the first draw into more than one render target, which would otherwise stall the first frames that use them
    // (~0.3 s at the first preview).
    async compile()
    {
        const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
        // (0: the ring write pass, into a layer)
        const passes = [[this.temporalPass, 2], [this.resolvePass, 3], [this.excessPass, 1], [this.filterPass, 1],
                        [this.noisePass, 1],
                        [this.upsamplePass, 3], [this.outlierPass, 2], [this.previewPass, 3], [this.ringWritePass, 0],
                        [this.fitPass, 1], [this.filterPass2, 2], [this.compositePass, 1]];
        await Promise.all(passes.map(([q]) => this.renderer.compileAsync(q._mesh, camera)));
        const opts = { type: FloatType, format: RGBAFormat, depthBuffer: false };
        const targets = [arrayTarget(1, 1, 1), new WebGLRenderTarget(1, 1, opts),
                         new WebGLMultipleRenderTargets(1, 1, 2, opts), new WebGLMultipleRenderTargets(1, 1, 3, opts)];
        const prev = this.renderer.getRenderTarget();
        for (const [q, n] of passes)
        {
            this.renderer.setRenderTarget(targets[n]);
            q.render(this.renderer);
        }
        this.renderer.setRenderTarget(prev);
        for (const t of targets) t?.dispose();
    }

    pass(n, uniforms, defines = {})
    {
        const material = new ShaderMaterial({
            vertexShader: shaders.denoise.vertex,
            fragmentShader: shaders.denoise.fragment,
            defines: { PASS: n, RING_SIZE, ...defines },
            uniforms: { ...this.common, ...uniforms },
            blending: NoBlending, depthTest: false, depthWrite: false,
        });
        return new FullScreenQuad(material);
    }

    setSize(w, h)
    {
        for (const t of [this.history, this.resolved, ...this.ping]) t.setSize(w, h);
        this.noise.setSize(Math.ceil(w/NOISE_BLOCK), Math.ceil(h/NOISE_BLOCK));
        // (a preview is at most half the resolution in each dimension: see Pathtracer.interactiveFrame)
        for (const t of [...this.low, ...this.lowPing, ...this.lowPing2, this.outliers, this.fit]) t.setSize(Math.ceil(w/2), Math.ceil(h/2));
        this.ring.setSize(Math.ceil(w/2), Math.ceil(h/2), RING_SIZE);
        this.common.u_size.value.set(w, h);
        this.previewLast = false;
        this.ringBase = -1;
    }

    setCamera(cam)
    {
        this.common.u_cameraWorld.value.copy(cam.world);
        this.common.u_invProjection.value.copy(cam.invProj);
    }

    static setPrevCamera(U, cam)
    {
        U.u_prevCameraWorld.value.copy(cam.world);
        U.u_prevInvProjection.value.copy(cam.invProj);
        U.u_prevViewProjection.value.copy(cam.viewProj);
    }

    // Render the pass into the target (into its lower-left w x h pixels, if given; into a layer of an array target)
    render(quad, target, w = target.width, h = target.height, layer = 0)
    {
        const prev = this.renderer.getRenderTarget();
        target.viewport.set(0, 0, w, h);
        this.renderer.setRenderTarget(target, layer);
        quad.render(this.renderer);
        this.renderer.setRenderTarget(prev);
    }

    // The image around the render region (see Pathtracer.setRegion), into target: the texture input inside rect ({ x0,
    // y0, x1, y1 } in pixels; null: all of it), the texture frozen outside
    composite(input, frozen, rect, target)
    {
        const U = this.compositePass.material.uniforms;
        U.u_input.value = input;
        U.u_frozen.value = frozen;
        if (rect) U.u_rect.value.set(rect.x0, rect.y0, rect.x1, rect.y1); else U.u_rect.value.set(0, 0, target.width, target.height);
        this.render(this.compositePass, target);
    }

    // The history for the current samples (acc: the textures of the accumulation and of its AOVs, cam: its camera): the
    // previous resolved image (of camera prevCam) reprojected, as at most maxHistory samples, or nothing (valid false)
    temporal(acc, cam, prevCam, valid, maxHistory = MAX_HISTORY)
    {
        this.setCamera(cam);
        const U = this.temporalPass.material.uniforms;
        const [c, m, n] = this.resolved.texture;
        U.u_prevColor.value = c; U.u_prevMoments.value = m; U.u_prevNormal.value = n;
        U.u_curAov.value = acc[1];
        U.u_maxHistory.value = maxHistory;
        U.u_historyValid.value = valid && !!prevCam && maxHistory > 0;
        this.resolvePass.material.uniforms.u_fadeSamples.value = Math.max(1, FADE_FACTOR*maxHistory);
        this.historyDemodulated = this.resolvedDemodulated;
        if (prevCam) Denoiser.setPrevCamera(U, prevCam);
        this.render(this.temporalPass, this.history);
    }

    // The resolved image: the history and the accumulation of the given number of samples, as illumination
    resolve(acc, samples)
    {
        const U = this.resolvePass.material.uniforms;
        U.u_accColor.value = acc[0]; U.u_accAov.value = acc[1];
        U.u_histDemodulated.value = this.historyDemodulated;
        U.u_histColor.value = this.history.texture[0]; U.u_histMoments.value = this.history.texture[1];
        U.u_samples.value = samples;
        this.render(this.resolvePass, this.resolved);
        this.resolvedDemodulated = true;
        this.previewLast = false;
    }

    // An edge-avoiding filtering of the image (input: its color, a: sample count; moments: luminance moments +
    // distance; normal), of size w x h, into the given ping-pong targets. demodulate: the input is illumination, to be
    // remodulated by the albedo of the AOVs aov (else it's filtered and returned as it is). (The AOVs, at full
    // resolution, also give the albedo edges where the light comes from beneath the surface: see SIGMA_A in
    // denoise.glsl.) Returns the texture.
    // second: the input is a difference from the guide, and this the texture of the guide and the fit (see preview),
    // filtered with the same weights into the second targets of ping (which then has two): returns both textures.
    // excess: the texture of the outliers' excess, which the first iteration moves to their neighbors (see OUTLIERS in
    // denoise.glsl), or null.
    // noiseLimit: filter only where the noise (this.noise, of the input) is below it (0: everywhere).
    atrous(input, moments, normal, aov, w, h, iterations, demodulate, ping, second = null, excess = null, noiseLimit = 0)
    {
        const q = second ? this.filterPass2 : this.filterPass;
        const U = q.material.uniforms;
        // (a fractional count: the last iteration's filtering is partial, see stillIterations)
        const f = iterations;
        iterations = Math.ceil(f - 1.0e-6);
        U.u_lastWeight.value = f - (iterations - 1);
        U.u_size.value.set(w, h);
        U.u_moments.value = moments; U.u_normal.value = normal; U.u_aov.value = aov;
        U.u_demodulate.value = demodulate;
        // (the AOVs are at full resolution: a preview's pixels are at the centers of full-resolution pixels)
        U.u_aovSize.value.copy(this.common.u_size.value);
        U.u_last.value = iterations;
        U.u_noiseLimit.value = noiseLimit; U.u_noise.value = this.noise.texture; U.u_unfiltered.value = input;
        let src = input, src2 = second, k = 0;
        for (let i = 0; i <= iterations; ++i)
        {
            U.u_input.value = src;
            if (second) U.u_second.value = src2;
            U.u_iteration.value = i;
            U.u_step.value = i > 0 ? 1 << (i - 1) : 1;
            // (unbound after the first iteration: its texture may be a target of the next ones)
            U.u_outliers.value = i === 0 && !!excess;
            U.u_excess.value = i === 0 ? excess : null;
            this.render(q, ping[k], w, h);
            if (second) [src, src2] = ping[k].texture;
            else src = ping[k].texture;
            k = 1 - k;
        }
        return second ? [src, src2] : src;
    }

    // The filtered resolved image (a texture). acc: the textures of the accumulation and of its AOVs; samples: its
    // sample count. Where its noise is above noiseLimit, the resolved image as it is.
    filter(acc, cam, samples = 1)
    {
        this.setCamera(cam);
        const [c, m, n] = this.resolved.texture;
        const s = this.common.u_size.value;
        // the outliers' excess (see OUTLIERS), into ping[1]: the filter's first iteration reads it, and writes ping[0]
        const U = this.excessPass.material.uniforms;
        U.u_input.value = c; U.u_moments.value = m; U.u_normal.value = n; U.u_aov.value = acc[1];
        this.render(this.excessPass, this.ping[1]);
        if (this.noiseLimit > 0)
        {
            const V = this.noisePass.material.uniforms;
            V.u_input.value = c; V.u_moments.value = m; V.u_aov.value = acc[1];
            this.render(this.noisePass, this.noise);
        }
        return this.atrous(c, m, n, acc[1], s.x, s.y, stillIterations(samples), true, this.ping, null,
                           this.ping[1].texture, this.noiseLimit);
    }

    // The image of a preview frame: low, the texture of its paths (radiance; a: squared luminance; the mean of spp
    // paths per pixel), of size w x h (in its lower-left part); aov, the texture of the full-resolution AOVs; cam, its
    // camera. The paths' illumination (their radiance less the emission of the AOVs, divided by their albedo, which are
    // RGB even when the paths are spectral) is accumulated at their resolution over the history (the
    // last preview's accumulation, or the resolved image if newer, of camera resolvedCam) reprojected, as at most
    // maxHistory samples (0: none); filtered (if filter); and upsampled into the resolved image (as color), whose
    // texture is returned.
    // ring: a frame of an edit, { slot, count, spp } (see Pathtracer.nextRing): its paths are written into layer slot
    // of the ring, which holds count frames (spp[i] paths per pixel in layer i). The ring's first frame is accumulated
    // as above (its accumulation, which holds the history from before the edit, is the ring's base); then the paths
    // are the mean of the ring, and the base is their history, faded out as the ring fills (RING_SIZE*spp samples,
    // less those of the ring).
    // guide: the texture of the rasterizer's guide, at full resolution, or null (see Rasterizer.renderGuide): the paths
    // are then accumulated as their difference from it (from the outliers' pass on), and the image is the guide plus
    // that difference reconstructed, less the guide's detail where the paths don't follow it (see GUIDE in
    // denoise.glsl).
    preview(low, w, h, aov, cam, { spp = 1, maxHistory = 0, filter = true, resolvedCam = null, ring = null, guide = null } = {})
    {
        this.setCamera(cam);
        const s = this.common.u_size.value;
        const U = this.previewPass.material.uniforms;
        const guided = !!guide;
        // the paths, outliers clamped (their excess shared among their neighbors), less the guide
        const O = this.outlierPass.material.uniforms;
        O.u_lowColor.value = low; O.u_lowSize.value.set(w, h); O.u_aov.value = aov;
        O.u_guided.value = guided; O.u_guide.value = guide;
        this.render(this.outlierPass, this.outliers, w, h);
        U.u_lowSize.value.set(w, h); U.u_spp.value = spp; U.u_aov.value = aov;
        U.u_guided.value = guided; U.u_guide.value = guide;
        if (ring)
        {
            const R = this.ringWritePass.material.uniforms;
            R.u_lowSize.value.set(w, h); R.u_aov.value = aov;
            this.render(this.ringWritePass, this.ring, w, h, ring.slot);
        }
        // (a ring goes on with the same kind of accumulation: the frames' paths, or their differences from the guide)
        const ringMode = !!ring && ring.count > 1 && this.ringBase >= 0 && this.lowGuided[this.ringBase] === guided;
        let next = 1 - this.lowIndex;
        if (ringMode)
        {
            [U.u_prevColor.value, U.u_prevMoments.value, U.u_prevNormal.value] = this.low[this.ringBase].texture;
            U.u_prevSize.value.set(w, h);
            U.u_prevDemodulated.value = true;
            U.u_prevMomentsColor.value = false;
            U.u_prevResidual.value = guided;
            U.u_historyValid.value = true;
            Denoiser.setPrevCamera(U, this.ringBaseCam);
            U.u_maxHistory.value = RING_SIZE*spp;
            U.u_ringCount.value = ring.count;
            for (let i = 0; i < RING_SIZE; ++i) U.u_ringSpp.value[i] = i < ring.count ? ring.spp[i] : 0;
            next = 1 - this.ringBase; // (the base is kept)
        }
        else
        {
            const fromLow = this.previewLast;
            const prev = fromLow ? this.low[this.lowIndex] : this.resolved;
            const prevCam = fromLow ? this.lowCam : resolvedCam;
            [U.u_prevColor.value, U.u_prevMoments.value, U.u_prevNormal.value] = prev.texture;
            if (fromLow) U.u_prevSize.value.set(this.lowSize[0], this.lowSize[1]);
            else U.u_prevSize.value.copy(s);
            U.u_prevDemodulated.value = fromLow || this.resolvedDemodulated;
            U.u_prevMomentsColor.value = !fromLow;
            // (a history of differences from the guide can't serve a frame without it)
            const residual = fromLow && this.lowGuided[this.lowIndex];
            U.u_prevResidual.value = residual;
            U.u_historyValid.value = maxHistory > 0 && !!prevCam && (guided || !residual);
            if (prevCam) Denoiser.setPrevCamera(U, prevCam);
            U.u_maxHistory.value = maxHistory;
        }
        U.u_ringMode.value = ringMode;
        this.render(this.previewPass, this.low[next], w, h);
        if (!ring) this.ringBase = -1;
        else if (!ringMode) { this.ringBase = next; this.ringBaseCam = cam; }
        this.lowIndex = next; this.lowSize = [w, h]; this.lowCam = cam;
        this.lowGuided[next] = guided;
        this.previewLast = true;

        const [lc, lm, ln] = this.low[next].texture;
        // (the fit of the paths to the guide: it's applied by the filter, so without it the guide is taken as it is)
        const fitted = guided && filter;
        if (fitted)
        {
            const F = this.fitPass.material.uniforms;
            F.u_lowAcc.value = lc; F.u_lowAccMoments.value = lm; F.u_lowSize.value.set(w, h); F.u_aov.value = aov;
            F.u_guided.value = true; F.u_guide.value = guide;
            this.render(this.fitPass, this.fit, w, h);
        }
        let illum = lc, fit = null;
        if (fitted) [illum, fit] = this.atrous(lc, lm, ln, aov, w, h, PREVIEW_ITERATIONS, false, this.lowPing2, this.fit.texture);
        else if (filter) illum = this.atrous(lc, lm, ln, aov, w, h, PREVIEW_ITERATIONS, false, this.lowPing);
        const V = this.upsamplePass.material.uniforms;
        V.u_aov.value = aov; V.u_lowIllum.value = illum; V.u_lowHist.value = lc; V.u_lowMoments.value = lm;
        V.u_lowNormal.value = ln; V.u_lowSize.value.set(w, h);
        V.u_guided.value = guided; V.u_guide.value = guide; V.u_fitted.value = fitted; V.u_fit.value = fit;
        V.u_countScale.value = Math.min(1, PREVIEW_FOOTPRINT*w*h/(s.x*s.y));
        this.render(this.upsamplePass, this.resolved);
        this.resolvedDemodulated = false;
        return this.resolved.texture[0];
    }
}
