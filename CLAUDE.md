# OpenPBR Viewer

A WebGL 2 viewer for the OpenPBR Surface v1.2 shading model: a progressive pathtracer (the reference) and a
real-time rasterizer, which both use the same GLSL closure library. It's built on three.js r159 and three-mesh-bvh
0.6.8, with Vite. There's no UI framework: the UI is plain DOM (`src/ui/`).

- Dev server: `npx vite`, then http://localhost:5173/OpenPBR-viewer/ (the base path is `/OpenPBR-viewer/`, see `vite.config.js`).
- Build: `npm run build`, then `npm run preview` (port 8080). Deploy to GitHub Pages: `npm run deploy`.
- Spec reference: https://academysoftwarefoundation.github.io/OpenPBR/ and the nodedef in the OpenPBR repo
  (`OpenPBR/` in the working tree is an untracked checkout. Don't commit it.)
- Physics references: `~/dev/light_transport/s2025_openpbr/arxiv/course_notes.tex` and `.../arxiv/code/`
  (coat darkening: `coat_darkening.cpp`). Thin film: Kutz & Portsmouth, "Thin-Film Iridescence via Complex Arithmetic".

## Layout

```
index.html                  app shell (toolbar, viewport, sidebar, status bar), loads src/main.js
src/main.js                 App: state, UI wiring, scene/env/material loading, render loop, input, file handling;
                            SCENES (the scenes, their cameras, realSize). It opens in the pathtracer, on the material
                            library ("Choose a material": the landing, while the viewer gets ready behind it; App.ready)
                            with the OpenPBR defaults on the ball, unless a link carries a preset; the pathtracer waits
                            for the choice (App.endLanding), so that its first kernel is the chosen material's
src/preset.js               presets: the whole state (scene, camera, material and textures, lighting, settings) as a
                            zip (preset.json + files) or a link (#preset=, deflated, when every file is the viewer's)
src/openpbr/schema.js       THE parameter list (names, types, defaults, ranges, slot order), GLSL #defines, packing
src/openpbr/docs.js         parameter tooltips (generated from the v1.2 nodedef doc strings)
src/render/shaders.js       assembles the GLSL programs from the glsl/ files (imported with ?raw)
src/render/pathtracer.js    pathtracer: kernels (general/specialized), GPU scheduling, latching, accumulation, previews
src/render/denoiser.js      display reconstruction: previews (accumulated at their resolution, upsampled), temporal
                            reprojection, edge-avoiding filter (glsl/util/denoise.glsl)
src/render/rasterizer.js    rasterizer: three.js Scene with ShaderMaterials, sun shadow map, background, HDR MSAA target
src/render/display.js       display pass: exposure, tonemapping, sRGB
src/render/uniforms.js      shared uniforms (material, textures, lighting) used by both renderers
src/render/textures.js      TextureLibrary: all textures in one sampler2DArray; texture bindings (images and
                            procedural patterns: PATTERNS, packing into the binding uniforms)
src/render/procedural.js    the patterns in JS (the same hash, bit for bit), for the panel's thumbnails
src/render/geometry.js      glTF loading (with the meshopt decoder: the generated scenes are compressed), merging into
                            one geometry, BVH (in a worker) and data textures
src/render/displace.js      displacement of the object by the normal input's relief (the spec, the height's scale, the
                            swap of the scene geometry); displace_worker.js: the refinement, heights and normals
src/render/envmap.js        environment loading, importance-sampling tables, PMREM
src/render/lut.js           GPU generation of the 3D GGX albedo LUT
src/materialx/              MaterialX parse (incl. node graphs and standard_surface conversion), export, zip, color spaces
src/ui/                     controls, material panel, lighting/render panels, material library, CSS, light_widget.js
                            (the light box's handles in the view, and double-click / Shift+drag highlight placement),
                            lighting_presets.js (the Lighting tab's presets: placed relative to the view, fitted to the
                            object), region_widget.js (the render region's rectangle and handles in the view; B),
                            texture_preview.js (a binding's image or pattern, as stored and as used, with statistics and
                            a histogram), code_view.js (the shader code, explained: a page per part of the model, linked
                            to the bundled GLSL)
glsl/openpbr/               shared closure library (common, fresnel, microfacet, thin_film, fuzz_diffuse, lut,
                            procedural (MaterialX's noise and the patterns), material, closure, closure_sample)
glsl/pathtracer/            kernel.glsl (the pathtracer), bvh.glsl (adapted from three-mesh-bvh), rng.glsl,
                            arealight.glsl (the light box: intersection, spherical-rectangle sampling)
glsl/raster/                rasterizer shaders (OpenPBR surface, neutral props/ground, background), area_light.glsl
                            (the light box: LTC lighting, soft shadow)
glsl/util/                  fullscreen vertex shader, display, LUT generation, denoiser passes, AOV packing (aov.glsl)
public/materials/openpbr/   the 83 OpenPBR example .mtlx files (Apache-2.0) and index.json for the library
public/materials/textured/  109 materials (2K JPEG maps, .mtlx, thumb.jpg), index.json (name, category, notes: what of
                            the model it shows), NOTICE.md (sources). Generated by tools/texlib (see below). The "Glass &
                            liquids" category: smooth and rough, clear, absorbing and scattering media, dispersion, an
                            index-matched smoke (most without textures). The subsurface showcase: the "Skin" and "Food"
                            categories, and plants (two thin-walled), plastics and stones in theirs: procedural maps at
                            real scale, measured media where there are measurements (see Textured library). The library
                            modal shows both libraries (src/ui/library.js)
public/<scene>/             openpbr_objects.glb (the material's object) and neutral_objects.glb (the props) per scene;
                            the Poly Haven scenes (lion-head, horse-statue, tea-set, throw-pillows, lambis-shell,
                            hurricane-lantern) and the high-resolution scans also have a NOTICE.md, and are generated
                            by tools/models. The scans: brain-coral 1M triangles and marble-bust 300k (the
                            Smithsonian's Open Access, CC0), dragon 500k (Keenan Crane's repository, CC0),
                            recumbent-lion and ganymede 4M (the Thorvaldsens Museum's structured-light scans of his
                            marbles, CC0), head-of-david 1.1M and augustus 4M (plaster casts scanned by SMK, the
                            National Gallery of Denmark: public domain). A photogrammetry scan keeps its fine detail in
                            its photographic texture, which is dropped (an incense burner of 607k triangles looked plain
                            without it, and was replaced); a structured-light scan has it in the geometry
tools/models/               Python (numpy, scipy) build of those scenes from CC0 and public-domain models: real size in
                            cm, one UV unit = 25 cm of surface (as on the ball), standing on a plinth (the props). The
                            scans (STL, OBJ, glb) have no UVs (their photogrammetry atlases are dropped): textures go
                            triplanar. The glbs are compressed by gltfpack (Node.js, `npx`; meshopt with 16-bit
                            positions, 12-bit normals and float UVs: 4M triangles in ~17 MB; the positions within 1e-5
                            of the model's size, the normals within 0.06 degrees). The Thorvaldsens Museum's files come
                            from MyMiniFactory, which wants an account: they're put in the raw dir by hand
                            (`core.local_file` says where from)
tools/texlib/               Python (numpy, Pillow) build of the textured library from CC0 scans (Poly Haven, ambientCG):
                            build.py (one function per material) and core.py (fetch, image processing, metal F0/F82,
                            procedural maps, MaterialX writer); local.py, the local library's converter (below)
local/materials/            the local library (gitignored): texture sets on this computer converted by local.py, served
                            by the dev server alone (vite.config.js's middleware, at materials/local/)
```

## Key design decisions

- **Material = uniforms, never defines.** Every parameter is a `vec4` slot of `u_mat[NUM_MAT_PARAMS]` (indices
  `P_<NAME>` are `#define`d from `schema.js`). Texture bindings are processed in a runtime loop over
  `u_texBind[MAX_TEX_BINDINGS]` and sample one `sampler2DArray`. So material, texture, light and render-setting
  changes never recompile. To add a parameter, edit `schema.js` (and `docs.js`), then use `P_<NAME>` in GLSL.
- **Fast pathtracer compile.** `kernel.glsl` is a single loop in which each iteration casts one ray (path or
  shadow), so the BVH traversal, material resolve, BSDF sample and BSDF eval each have a single call site. Loop
  bounds are uniforms (`u_bounces`, `u_maxVolumeSteps`, `u_maxIterations` = 4 (bounces + maxVolumeSteps) + 64, as
  each step of a walk can take a light sample). Keep it this way: a second call site of
  `openpbr_eval` or the BVH traversal roughly doubles the compile time (the old viewer's kernel took ~50 s). The same
  holds within: the procedural patterns are evaluated at one call site (with six, the rasterizer took 32 s to compile
  instead of 7). Measured on Windows/ANGLE (RTX 2080 Ti, Dec 2026; rendering paused, a fresh kernel with a unique
  define, so nothing is cached): the default material's specialized kernel 6-8 s (~8.5 s with a pattern), a
  subsurface material's ~7.5 s, the general kernel 26-35 s, in the background (an earlier measurement gave ~10 s;
  the kernel has grown with the features).
- **Specialized kernels.** `materialFeatures` (schema.js) gives the features a material uses (coat, fuzz,
  transmission, subsurface, thin film, haze/retro/anisotropy, dispersion, emission, opacity, thin-walled, textures,
  procedural patterns, and null boundaries: the kernel's code for index-matched transmission, `PT_NULLS`, which
  slowed the subsurface kernel by ~35% and glass and smoke by 4-8% even where unused).
  A kernel compiled with `OPENPBR_SPECIALIZE` and `OPENPBR_<FEATURE>` 0/1 forces the unused inputs to constants at
  the end of `openpbr_resolve` (and `PT_VOLUMES`/`PT_SPECTRAL` gate the kernel's volume and hero-wavelength code), so
  the compiler drops their code: ~3x faster to compile, 20-40% faster to run. `Pathtracer.compile` compiles the
  kernel for the current material first (at the landing, once one is chosen), then the general kernel (no defines) in
  the background; a feature change uses the general kernel until a specialized one is compiled
  (`KHR_parallel_shader_compile` only; without it there's only the general kernel). New material inputs that switch
  on code must be covered by a feature, or a specialized kernel will silently ignore them.
- **Pathtracer integrator.** Next-event estimation (one of the sun, the environment and the light box, chosen in
  proportion to the irradiance each gives, at least 0.1 each: `u_lightSelect`, set in `App.syncUniforms`) at every
  surface vertex, including the interior side of dielectric boundaries (the light sample is transmitted out, which lights the exits
  of refracted and random-walk paths), combined with BSDF sampling by MIS (power heuristic). A narrow reflection lobe
  (a coat or a gloss of roughness up to 0.17) whose mirror direction sees the light box, the sun's disk or a bright
  part of the environment (`light_gap` in kernel.glsl) gets that highlight only from its own sampling: there it's
  chosen at least half of the time (`openpbr_light_aware`, decided per vertex, so that the sampling and its density
  agree), in closures that transmit nothing (car paint under the light box: its highlights' variance x0.16, the
  image's x0.48, the mean within 0.001%; smooth water's highlights got 1.2x the variance: the caustic it transmits is
  the heavy-tailed part, and it lost paths). The light that reaches the props and the ground through a transmissive
  object (the inner sphere through the ball's shell, the ground under it) can't be light-sampled: the object refracts,
  and blocks the shadow ray. There the light sample's direction is also a candidate continuation (`LIGHT_GUIDE` in
  kernel.glsl): if its shadow ray's nearest hit is the object, the path goes on in that direction with the probability
  1/4, otherwise in the BSDF sample's, and the BSDF sample's continuation ends where it meets the object towards the
  light box or the sun. A split of the integral, with a Russian roulette between its parts: unbiased (image means
  within 0.06% of the unguided ones for water, thin-walled water, diamond and frosted glass at 1024 spp, no 16x16 tile
  beyond 2.8 standard errors). The variance over the image: thin-walled water x0.33, water x0.83, diamond and frosted
  glass about x1 (refraction and roughness deflect the guided paths off the light), at 3-11% more time per sample;
  with the probability 1/2, water's was x0.99. Compiled only into the specialized kernels of materials with transmission
  (`PT_LIGHT_GUIDE`): it adds ~30% to their compile time (a glass's took 18 s rather than 14 on a loaded machine); the
  general kernel, used until the specialized one is ready, goes without it (the same estimate, noisier). At volume
  scattering events, NEE only in a medium entered through a null boundary (below): through a refracting one a
  straight shadow ray can't reach a light, so a walk there is lit where it reaches the boundary. The first vertex's
  BSDF and light samples
  (and the wavelength, and the first walk's hero channel) take Kronecker sequences over the pixel's samples, shifted
  per pixel (Cranley-Patterson; `qmc` in rng.glsl): unbiased, and nearer 1/n convergence where the integrand is smooth.
  Random walks (`k_medium` in code_view.js) sample their distances in one "hero" channel, chosen once per walk
  (`walk_q`: in proportion to the throughput times the medium's multiple-scattering albedo, mixed with 10% uniform;
  the path's first walk takes it from a low-discrepancy sequence, `qmc_hero`), and weight each channel by the balance
  heuristic over the three channels' PDFs of the whole walk (hero wavelength sampling over RGB, Wilkie et al. 2014).
  Walks are guided (Dwivedi sampling, Krivanek and d'Eon 2014, `walk_setup`/`walk_scatter`): half of the
  directions (fewer as |g| grows) are drawn towards the boundary where the walk entered, with steps stretched towards
  it, combined with the classic steps by one-sample MIS, so it's unbiased (means within 0.3% of unguided walks;
  `state.render.walkGuiding = false` turns it off, for comparisons). It doesn't change the variance per sample; it
  shortens the walks: samples up to 1.6x faster for dense bright media (C 0.8, radius 0.2), with either boundary,
  and about as fast for translucent ones. A walk's hits of its own boundary are volume steps,
  not bounces: the walk is one bounce of the path (counted as bounces, the ~60% of internal reflections cut one
  subsurface path in ten short at 8 bounces). A walk stops after `maxVolumeSteps` steps (1024 by default), which
  darkens media of very high albedo and short mean free path (C = 1, radius 0.05: 0.3%). The subsurface boundary
  (Render panel, `u_sssDiffuse`, closure.glsl's header): diffuse by default, as the spec allows "for efficiency and
  improved convergence": the light the gloss doesn't reflect enters through a diffuse transmission lobe, a walk
  leaves at its first boundary hit through a Lambertian one (`cl_diffuse_exit`), and subsurface_color is inverted by
  van de Hulst's half-space albedo. The dielectric boundary is the model's own (rough refraction in and out, internal
  reflection; Chiang et al. 2016's inversion), but each exit is a narrow refraction lobe, so the sun seen through it
  is a caustic: on the ball in the default lighting it has 9-18x more variance per sample and 2-9x slower samples.
  For dense media (radius 0.05) the two are within 2.5% of each other; the diffuse one is up to ~10% brighter for
  translucent ones. White furnace (C = 1, on the ball's sphere): gray radii -0.03% (diffuse) and +0.03% (dielectric);
  chromatic radii within 0.2%, but blue (the shortest mean free path) -0.3% and -1% from the step limit. The sun's
  radiance is the same for NEE and for BSDF-sampled hits (the old viewer's BSDF hits saw it ~42x too dim, which hid
  sun caustics). Shadow rays are any-hit queries, except with cutouts or null boundaries
  (`geometry_opacity` < 1, `u_cutouts`; `u_nullBoundaries`; `PT_PROBE`): then a shadow ray finds its nearest hit, the
  material is resolved there (at the single resolve site), and the light sample is attenuated by 1 - opacity and goes
  on past the surface (path rays pass through with probability 1 - opacity), so cutouts cast the right shadows (NEE+MIS
  and BSDF-only agree to 0.6%). Null boundaries (closure.glsl's header): an index-matched transmission (specular_ior 1,
  not thin-walled) is a delta lobe straight through, which no light sample can be in, so it's taken out of the closure
  as a null event: a path passes unchanged with probability `cl_p_null` (weighted `cl_T_null`/`cl_p_null`; not a
  bounce, and the MIS state is kept), the rest of the closure is sampled as usual, and a shadow ray passes through
  attenuated by `cl_T_null` (and by the medium's transmittance inside), which lights the medium within (NEE at its
  scattering events, `med_null`, MIS against the walk's sampling). A clear transmissive object of IOR 1 is invisible
  (it reflects nothing at IOR 1): it renders as geometry_opacity 0 does (image means within
  0.01%); media behind null boundaries cost ~2x per sample (a shadow ray per step). Known limitation: a thin wall's
  straight-through transmission isn't a null event (only an index-matched bulk boundary without a thin film is), so it
  blocks light samples: what it encloses, and its shadow, are lit only by the paths that pass through it (the sun
  through it is a caustic), and over specular_ior 1 a thin film's reflection is never sampled (the reflection
  probability uses the film-free Fresnel, 0 there). So a soap bubble (thin-walled, IOR 1, a film of IOR 1.34) renders
  dark, with colored fireflies (Dec 2026: it was left out of the library for that).
  **Don't add bias** (a project requirement): the firefly
  clamp is off by default (0); when set, it limits each indirect contribution (light reaching the camera after 2+
  scatterings) and the throughput weight of each scattering after the first. There's no path regularization (the
  old "filter glossy" was removed); noise is handled by the denoiser, which only affects the display. Spectral
  rendering picks the wavelength at the path's first vertex on the material (nothing else depends on it), stratified
  per pixel (golden-ratio sequence) and offset per pixel by the R2 sequence of its coordinates, so neighboring pixels
  span the spectrum (the color noise averages out in the upsampling and filtering).
- **Ray origins and the shadow terminator.** Each surface vertex computes two ray origins, `ro_out` (on the side of
  Ng) and `ro_in`, and on a mesh with smooth normals lifts them onto the smooth surface that the vertex normals
  describe (Hanika, "Hacking the Shadow Terminator", RTG II): rays that leave at grazing angles over the interpolated
  normal then clear the flat triangle, so the terminator doesn't follow the triangles. The side of a ray is decided
  in the shading frame, as the BSDF decides reflection or transmission: the light sample's (`below = dL.z <= 0`) and
  the continuation's (`refl != inside`), so light and BSDF sampling agree on every direction (consistent MIS) and
  the medium tracking matches the side the ray leaves from.
- **Medium tracking.** A path's medium (`in_dielectric`, `med_*`) changes at each crossing of the object's bulk
  surface, and is resynchronized with the geometry at each hit: for a material with an interior (`u_bulk`:
  transmission or subsurface), the side of a bulk surface the ray comes from is the geometry's (the vertex normals
  point to the air: out of the object, and into a bubble inside it), as in production renderers. A crossing can be
  missed where another surface touches the object closer than a ray's offset: the shader ball's base fits around its
  plinth (its bottom 0.004 above the plinth's step, the plinth's 36-sided cylinder poking into its hole), and a ray
  leaving the plinth, lifted onto its smooth surface (up to 0.011 there), can start on the far side of the base's
  surface. A toggle alone then stayed inverted for the rest of the path (1.6% of the paths of a smoke's pixels: the
  smoke filling the air, the air inside the object): the white furnace of a scattering medium read 0.990 (0.984
  with the shadow rays' medium attenuation, which zeroed the light samples of the inverted paths), now 1.00.
  Materials without an interior stay two-sided (a back face is shaded as a front face). A medium resynchronized
  behind a null boundary (below) counts as entered through it (`med_null`: its walks take light samples).
- **Light box** (`arealight.glsl`, `area_light.glsl`, `light_widget.js`, `areaLightGeometry` in uniforms.js). A
  one-sided rectangle facing the object's center, placed like the sun (azimuth, elevation) at a distance, and sized,
  in radii of the object's bounding sphere (`raster.focus`). Its intensity is the irradiance it gives at the object's
  center on a surface facing it (radiance = intensity x color / its form factor there, by Lambert's polygon formula,
  `polygonIrradiance`), so moving or resizing it changes the shading, not the exposure. Pathtracer: intersected
  analytically in `trace_scene` (no second traversal site); sampled by solid angle as a spherical rectangle (Urena et
  al. 2013; by area below 1e-3 sr), with MIS. It blocks every ray but a shadow ray towards it; camera rays see only
  its emitting front, and only if `u_areaVisible`, so it never hides the object (the rasterizer's quad is FrontSide).
  Verified unbiased (MIS, BSDF-only and light-only estimates agree to 0.2%). Rasterizer: LTC per lobe (Heitz et al.
  2016, three's tables), the form factor for diffuse lobes, and a PCSS-style soft shadow from a SpotLight's shadow map
  (always in the scene, so no recompiles); within 1-2.5% of the pathtracer at directly lit points. The default
  lighting is the light box alone (white, irradiance 5.5, 2 x 1.5 radii at 4 radii, elevation 35, azimuth 120): the
  studio environment is loaded at intensity 0, and the sun is off. Presets (`lighting_presets.js`, the Lighting tab:
  light box, studio, three-point, overhead, backlight, raking, environment, outdoors) are placed relative to the view
  (the lights' azimuths from the camera's: the key light to its left, as the default's is from the default camera)
  and fitted to the object (the box's proportions follow its bounding box's, at the same area, as far as the box
  stands upright, and it's kept above the ground; the outdoor sky is turned so that its extracted sun is in front, to
  the left). The widget (Lighting tab): outline with corner and edge handles (resize), the center handle to move it
  on the sphere of its distance, wheel over it for the distance, a marker at the edge of the view when it's out of
  view; drags elsewhere (inside the outline too) orbit the camera. A double-click on a surface
  (or Shift+drag) puts the highlight of the light box (or of the sun, when the box is off) under the pointer: the light
  goes to the mirror direction of the view there (picked with a BVH over the object and the props, built on first use,
  `indirect` so the merged index isn't reordered).
- **One closure, two renderers.** `openpbr_prepare(wi, inside)` computes the lobe weights and probabilities into
  `cl_*` globals; `openpbr_eval(wi, wo, pdf)` evaluates the whole BSDF and its one-sample MIS PDF;
  `openpbr_sample` (pathtracer only) picks a lobe and a direction. The rasterizer evaluates the exact BSDF for the
  sun (with a PCSS soft shadow of the sun's angular size, `sun_shadow`), except that the narrow glossy lobes (the
  coat's and the base's specular reflections: `cl_f_coat`, `cl_f_spec`) take, in part w = theta_s^2/(theta_s^2 +
  0.1 alpha^2), the lobe's integral over the sun's disk (a regular 16-gon of the same solid angle, `u_sunCorners`, by
  LTC as for the light box), so a smooth surface shows the disk's highlight, as in the pathtracer. All the LTC
  integrals (the sun's and the light box's, per lobe) are in one loop that isn't unrolled, so `lobe_ltc` has one call
  site (inlined at 13 sites, the shader took 11.5 s to compile; now 7-9 s). The environment is split-sum prefiltered
  lighting per lobe (PMREM + the GGX LUT). Transmission samples a mipmapped render of the scene without the object (`Rasterizer.opaqueTarget`) along the
  refracted ray, offset by an assumed thickness (Render panel, as a fraction of the object radius). A medium inside
  takes the object's thickness along the view ray (`Rasterizer.thicknessTarget`: the distances to its back faces less
  those to its front faces, by additive blending, so a cavity's or a bubble's air doesn't count): what's behind is
  seen through exp(-sigma_t d), and the light the medium scatters is a slab's of that thickness, lit from the front
  and from behind (`slab_kubelka_munk`: Kubelka-Munk with van de Hulst's R_inf, as for the pathtracer's media). The
  raster SSS (wrap lighting, no translucency) and transmission terms are approximations. `cl_albedo` (the directional
  albedo of the whole closure, from the lobe albedos, with the transmission into the bulk tinted by the medium's
  color, so that marble veins show) is the kernel's albedo AOV for the denoiser.
- **Metal multiple scattering (Kulla-Conty).** The metal lobe adds f_ms = F_ms (1-E(mu_i))(1-E(mu_o)) / (pi (1-E_avg))
  (`kulla_conty` in lut.glsl), with E from the GGX LUT, E_avg(r) a polynomial fit (`E_ggx_avg`, error < 1e-4) and
  F_avg of the F82 Fresnel in closed form (F0 + (1-F0)/21 - b/126). It's sampled from a cosine distribution with
  probability `cl_q_ms`; the rasterizer adds `cl_E_ms * irradiance`. Anisotropic lobes use the isotropic-equivalent
  roughness. The rough dielectric (the specular lobe: reflection and transmission) is compensated as in Cycles
  (Turquin 2019, `openpbr_diel_compensation`): from its single-scattering albedos E_R and E_T (the LUT's dielectric
  slices: exact Fresnel, eta > 1 and eta < 1), the transmission is scaled by 1/E (E = E_R + E_T) and the reflection by
  1 + wT (1/E - 1), so rough glass doesn't darken and a white glossy-diffuse material keeps an albedo of 1. The coat
  is still single-scattering. The LUT (glsl/openpbr/lut.glsl, generated by lut_gen.glsl) is a 32x32x65 3D texture:
  the Schlick/F82 GGX integrals in slice 0, then E_R and E_T for 32 values of sqrt(F0), for eta > 1 and eta < 1.
- **The tonemapped display is separate.** Both renderers write linear HDR into float targets; `display.js` applies
  exposure, the tonemap and sRGB.
- **No recompiles from three.js.** The openpbr raster material stays `transparent: true` (that flag is in three's
  program key), the PMREM source has a fixed size (2048×1024) so the CubeUV defines never change, and the lights stay
  in the scene when they're off (the sun's and the light box's shadow-casting lights: the defines count the lights and
  their shadows; off, only their shadow maps' updates stop). The sun used to be hidden when off (the default), so the
  first raster draw compiled the surfaces' programs again, synchronously: a 6 s freeze at startup or at the first
  preview's raster guide, and longer while a kernel compiled. Check `renderer.info.programs` after a change.
- **GPU scheduling.** Browsers don't reliably throttle requestAnimationFrame to the GPU, so without care work queues
  up until Windows resets the GPU (TDR). Each submission (a band of rows of a full-resolution sample) is followed
  by a fence and a `gl.flush()` (back-to-back heavy draws without a flush run ~1.8x slower in Chrome), and work is
  submitted only while the predicted GPU time of the queued submissions is under a budget (`Pathtracer.ready`). The
  cost per megapixel-sample is measured from the fences (`Pathtracer.poll`) and sets the band count. Discrete changes
  that may make samples much more expensive (mode switch, new material, new scene) call `markDirty(true)`, which
  starts again with small bands (and a new `generation`: older measurements are ignored). Where
  `EXT_disjoint_timer_query_webgl2` exists, the passes are also timed on the GPU (`GpuTimer`): this sets the scale
  of interactive frames. The fences overestimate (completion is only seen once per display frame).
- **Interactive frames while changing, full-resolution samples when still; only complete images displayed.** The
  scene (shared uniforms, `pt.live` values, render settings, camera) is latched at the start of each sample
  (`Pathtracer.latch`), so all bands of a sample render the same state and nothing tears; a change during a sample
  takes effect at the next one (`reset()` defers the restart to the end of the sample in progress; `reset(true)`
  abandons it, for changes such as a resize). While the camera or anything else changes (`lastChange` < 150 ms),
  each display frame is a preview (`Pathtracer.interactiveFrame`, Render panel "Fast interaction", on by default):
  the AOV pass (below) at full resolution, ~2 ms/Mpixel (with smooth glass, ~17 ms/Mpixel for water: its chains,
  below), the raster guide (see below), ~1.7 ms/Mpixel, and paths
  at one pixel in k x k (into `lowTarget`; k in
  `SCALES` = {2,3,4,6,8,12}, up to 4 per pixel at k = 2) through the centers of the full-resolution pixels they
  stand for (so they hit the AOVs' surfaces; the pixel under the preview pixel's center, computed in integers,
  `center_pixel` in aov.glsl, so that the kernel and the denoiser's passes agree: at an even k, (q + 0.5) k is an
  integer, whose floor in floating point can be the pixel before it, depending on how it's computed; below half
  resolution, it's the center of the half-resolution pixel it's in: see the AOVs' chains below), without the
  emission seen directly (the AOVs have it). That pixel isn't at the preview pixel's center (1.5 pixels off at k = 4,
  and the preview's size is ceil(W/k), so even at an odd k the offset drifts across the view, up to half a pixel):
  the upsampling's tent and the reprojection of the previews' history take the paths at their pixel
  (`path_position` in denoise.glsl). As though they were at the centers, the history drifted by the offset in every
  frame, up to 32 times over: the default material's previews in an orbit (1600x1000, k = 3) were twice as far from
  the converged image at low frequencies (2.5/3.4 of 255 at frames 15/29, the error blurred by a Gaussian of 3
  pixels; now 1.3/1.7), the edge of a shadow smeared by ~10 pixels. `chooseScale`
  picks the finest k whose frame fits `INTERACTIVE_MS` (30 ms of GPU time): the AOV and guide passes and the
  post-processing (per Mpixel) plus the paths, where a draw of N Mpixels of paths takes a*N + b (b, a few ms: a small draw doesn't
  fill the GPU and its longest paths set its time), a from large draws and b from the last frame. Where the
  full-resolution passes (F) take over half of it, the budget is 2F, up to `PREVIEW_MAX_MS` = 60 ms: the paths get at
  least as long as they do, and the frame rate drops instead (Glavenus, 1.2M overlapping triangles: its AOV and
  guide passes took 21 ms at 1600x1000, which left the paths k = 12, whose previews flickered twice as much as at
  k = 4, now its frames at 40 ms of GPU time rather than 27). The margin to go finer applies to the paths' share. During an edit the
  ring (below) keeps its k (a change of k restarts it), but not against a finer one that fits: the first frames of an
  edit can overestimate the cost (an AOV pass timed at 40 ms/Mpixel just after a kernel switch), and the ring kept
  k = 12 to the end of the edit (the SSS and smoke edit previews were blocky). At 2200x1240 on
  an RTX 2080 Ti: 45-50 fps for the default material, velvet and brushed steel (k=3), frosted glass (k=6), marble
  35-40 fps (k=8); a full-resolution sample is 130-630 ms. Fast interaction off: one full-resolution sample per
  frame. Once the changes stop, the accumulation restarts at full resolution (unbiased), with the last preview as
  the history it fades in from. When a full-resolution sample would take long (over `SETTLE_SAMPLE_MS` = 400 ms: a
  dense subsurface medium in a 4M-triangle scan takes seconds), the previews first go on (`Pathtracer.settling`), up
  to `SETTLE_FRAMES` = 32 frames since the last change and for at most a quarter of a sample's time, through the
  ring's slots, then with new seeds: otherwise the preview shown during the first sample is that of the change's
  first 150 ms, a few frames whose filtered paths are blotches of color (subsurface radius 0.05 on the Augustus
  close-up: green, red and blue for the 4-16 s of the first sample; clean after ~1 s of settling). A first sample
  begun before the cost of the paths was known is abandoned for them.
- **Single-output kernel (ANGLE).** On Windows (ANGLE on D3D11) a program's pixel shader is compiled at link time
  (in the background, with `KHR_parallel_shader_compile`) for one render target; the first draw into more targets
  recompiles it synchronously, which froze the browser for 3-12 s per kernel. So the kernel has a single output: the
  accumulation is vec4(radiance, luminance^2), blended with a constant alpha (`material.blendAlpha` = 1/(n+1), the
  running mean), and the AOVs of the first visible surface (albedo, normal, distance, and the emission seen directly
  or the background) are packed into one RGBA32F texel (`aov.glsl`) by a separate draw of the kernel (`u_aov`,
  `u_bounces = 0`, rays through pixel centers) at each restart. For the same reason, `Denoiser.compile` compiles the
  denoiser's passes in the background and draws each once into a small target of its kind before first use.
- **Denoiser (display only; the accumulation stays unbiased).** Still: `temporal` reprojects the previous resolved
  image into the new camera (validated by plane distance and normal), as a history of up to 8 samples after a camera
  change, 4 after any other change (`HISTORY_CONTENT`), 16 after a preview (`FROM_PREVIEW`; a preview's image counts as
  its paths per preview pixel times 16/k^2, `PREVIEW_FOOTPRINT`: the filter averages about 16 preview pixels, each
  standing for k x k pixels; counted as 16 samples, a coarse preview's blotches outweighed the first samples, which
  can take seconds each). `resolve` blends it
  with the new samples, as illumination (radiance / AOV albedo, so the history is remodulated by the current albedo:
  color and texture edits show at once), clipped to the new samples' mean +- 2 standard deviations, a clipped
  history counting as fewer samples (no ghosting or lag where a change exceeds the noise); the history fades out
  over 4 times its sample count (`FADE_FACTOR`: 64 samples after a preview; faded over 16, its clean image gave way
  to the filtered noise of 16 samples, which in subsurface scattering is mottled). `filter` runs an SVGF-style
  a-trous filter (on the illumination, 4 iterations at first and 2 from about 160 samples: `stillIterations`, 4.75 -
  0.375 log2(n), a fractional count blending the last iteration in part; with 5 throughout, the edge-stopping kept the
  clusters of heavy-tailed noise as blotches for minutes: the low-frequency error at 64/256 spp (8-bit, the error
  blurred by a Gaussian of 3 pixels) of water was 3.87/3.45, now 3.08/2.42, diamond 3.39/2.99, now 2.79/2.07, frosted
  glass 2.96/1.50, now 2.75/1.30, and the filtered image's dark bias at 256 spp, -0.3 to -1.0 of 255, is gone; the
  per-pixel error at 4-64 spp is up 0.1-0.7; the default material's errors are the same, and skin's are lower (its
  low-frequency error at 64/256 spp was 0.67/0.44, now 0.46/0.23);
  normal/depth-gradient/brightness weights, with the brightness sigma = 4 x the standard deviation of the mean, of
  the luminance converted by the ratio of the mean brightness to the mean luminance), so
  the filtering vanishes as the image converges. The variance of a sample is pooled over the 7x7 same-surface
  neighborhood (`initial_variance`): a pixel's own estimate, from a few samples of heavy-tailed noise (SSS, media,
  caustics), is mostly too small, and the filter kept the noise apart as mottling. Before the filter, fireflies
  (PASS 9 `OUTLIERS`: a pixel brighter than its second-brightest same-surface neighbor by more than `OUTLIER_SD` =
  0.5 standard deviations of the neighbors' estimates (pooled, without the pixel's own) is lowered to that, by at most
  2 standard errors of its own estimate, so the clamp fades as the image converges) have their excess moved to those
  neighbors, in Gaussian-weighted shares that sum to it (the filter's first iteration gathers them; equal shares
  made squares). The filter's edge-stopping keeps a rare bright sample apart and loses part of its energy (the
  neighbors reject it, it's pulled down), so heavy-tailed noise filters dark until it converges: a smoke behind a
  refracting boundary at 32 spp reads 3% dark (6% with the old bar of twice the brightest neighbor, which also left
  0.8% of its pixels as dots, now 0.06%). Against the mean of the neighbors instead of the second brightest, the
  smoke did better still (2%), but the flakes of the metallic car paint were flattened (+13% per-pixel error at
  32 spp). The outlier tests and the edge-stopping compare the brightness, the mean of the channels (`brightness`),
  not the luminance: a random walk carries its light mostly in its hero channel (and a spectral path in the color of
  its wavelength), and by luminance a green path is 3.4x as bright as a red one of the same strength and 10x a blue
  one, so the green paths were clamped as fireflies and the filter kept the paths of each color apart, as blotches of
  green, red and blue (in the previews of subsurface scattering, and in the first samples after them). The chroma
  (the color relative to the luminance) is filtered more
  widely where the luminance is noisy (relative noise above 1/`u_chroma`): its weights drop the luminance edge-stop
  and loosen the normal's (`u_chromaN` = 1, the exponent of the normals' cosine, 64 for the luminance; with 8,
  rainbow speckles remained along the rims of subsurface previews), which clears colored speckles (spectral paths,
  rims) without blurring edges. Demodulation assumes that the illumination is smooth across the albedo's edges; light
  that comes out from beneath the surface (subsurface scattering, a scattering medium) went in through the
  neighbors' albedo, and isn't: at a salmon's thin white seams in the orange flesh, the flesh's light divided by white,
  filtered with the seams', made them lime. So the AOVs mark the pixels whose light comes mostly from beneath the
  surface (the kernel's `aov_in_bulk`: the light that the closure sends into the bulk is over a quarter of its
  albedo; the sign of the packed albedo, `aov_bulk` in aov.glsl), and there the filters weigh a neighbor by the
  similarity of its albedo (`SIGMA_A` = 0.5: exp(-(d/0.5)^2), d the largest absolute log-ratio of the channels; a
  ratio of 1.3 weighs 0.75, of 2, 0.15): the a-trous filter (luminance and chroma), the upsampling, and the pixels of
  the histories that `temporal` and `preview` reproject (a history keeps its albedo, packed, in the w of its
  normals); and the outliers share their excess only among neighbors of a similar albedo (`same_albedo`). Each side
  of an edge is then filtered on its own; as the image converges, it's the same. There the normal edge-stopping is
  looser too (`BULK_N_*`: cos^8 in the a-trous filter rather than cos^64, cos^2 in the upsampling rather than cos^8,
  normals within 60 degrees in the previews' neighborhoods rather than 37): the light from beneath the surface
  follows its orientation less closely, and a high-resolution scan's normals change from pixel to pixel, so the
  previews' few paths were filtered in small groups, which flickered (skin on the Head of David, k = 12: 33% less
  change from frame to frame; on the ball, k = 6: 21%). Previews (`Denoiser.preview`): the
  paths' illumination (radiance /
  the AOV albedo, which is RGB also for spectral paths) is accumulated at their resolution over the past previews
  (reprojected and validated as above, but with a normal within 60 degrees, not 26: on a normal map's steep ridges the
  history's pixels, a preview pixel apart, are often on another side of a ridge, and with 26 the ridges kept no
  history: those of a sculpting clay's strokes glinted on and off while the view moved, 6x more pixels flickering;
  clipped to the range of the 5x5 same-surface neighborhood +- 2.5 standard
  deviations: a 3x3 range missed the tail of heavy-tailed noise, which darkened glass), as up to 32 samples while only the camera moves, 8 while anything else changes; a path brighter than
  twice all but one of its same-surface neighbors (at one path per pixel, fireflies often come in pairs) is clamped
  to that, and its excess shared among the 7x7 neighbors (a Gaussian of 2.5 preview pixels; narrower bumps showed as
  glitter in smoke) (PASS 7: fireflies would linger in the long history as blobs). While the camera moves (and while
  its previews settle), a material that's spectral only for its dispersion is traced in RGB, at 550 nm
  (`interactiveFrame`): at a path or two per preview pixel, the wavelengths' colors (`spectral_weight`: a negative
  channel at every wavelength, per channel 4.4-7x the second moment of an RGB weight) came out as blotches of color,
  which the long history kept, and then the first samples (`FROM_PREVIEW`); the chroma error of an orbit's previews
  is a third lower for water and half for diamond. An edit's frames stay spectral, so a change of the dispersion
  shows. A camera move that starts from a still of few samples takes its spectral noise as its history, as up to 32
  samples (worth about a sixth of that in RGB), and it's still half of the image after 32 paths per preview pixel (a
  water still of 16 spp left an orange blotch in the ball's shadow for 30 frames). During an edit (anything but the
  camera changes), the paths of each preview reuse the seeds of a slot of a ring of `RING_SIZE` = 16
  (`Pathtracer.nextRing`), and the preview is the mean of the ring: since each path vertex draws from its own random
  stream (`rng_vertex`), a slot's paths change little when the material changes a little, so the noise holds still
  instead of shimmering (2.4x less frame-to-frame change in SSS edits). (With 8, SSS and smoke edits were blotchy;
  16 lags by ~0.15 s on average at 55 fps.) It's filtered at that resolution (4 a-trous iterations), then upsampled (the 4x4 nearest preview pixels,
  weighted by a tent and the similarity of normal and distance) and multiplied by the full-resolution albedo, plus
  the AOV emission: textures and edges stay sharp, only the lighting is at the lower resolution. The AOVs are of the
  first surface, or behind smooth glass of the surface seen through it ("primary surface replacement"): the AOV ray
  follows the glass's smooth transmission (and its total internal reflection inside) where most paths do
  (`openpbr_specular_chain`), through at most `AOV_CHAIN` surfaces, deterministically (the paths' own chains vary from
  sample to sample, and made the guides too noisy), with the albedo tinted by the chain, plus the albedo of the
  glass's own reflection (`aov_own`: the albedo is that of all the pixel shows; divided by the chain's tint alone, the
  untinted reflection took the tint's complement, a yellow fringe around cobalt glass that the filter spread onto the
  ground), and the distance along the chain (a chain that leaves the scene ends at `AOV_FAR`, the environment as its
  emission). In a preview, the chains are traced at half resolution, and the AOV pass at full resolution takes them
  from there (`u_aovChains`, `Pathtracer.drawAov`): followed at each pixel, they made that pass, which runs in every
  preview frame, 10x as long as an opaque material's (water at 1600x1000: 39.5 ms/Mpixel; a warp waits for its
  longest chain, and the total internal reflections bounce along the shell's wall, up to `AOV_CHAIN` surfaces), which
  left the paths k = 12 in every frame of an orbit, at 12 fps. Now the pass takes 17 ms/Mpixel, k is 3-4 at 15-20 fps,
  and the orbit's previews are closer to the converged image (the low-frequency error at frames 15/29: water's
  14.1/13.9 of 255, now 11.3/11.4; diamond's at frame 15, 13.7, now 9.9).
  The paths go through the pixels whose chains were traced (see `center_pixel`), so that their AOVs are their own (with
  a neighbor's, a path demodulated by another chain's albedo and emission came out black or white where the chains
  change from pixel to pixel). The other pixels take a neighbor's chain, so those parts (the total internal
  reflections, diamond's facets) show at half resolution, with dark and bright specks. (Without the total internal
  reflections, the pass took 11.7 ms/Mpixel, but the shell's wall, guided by its own smooth surface there, was a gray
  haze.) The emission of the AOVs is subtracted before the radiance is divided by the albedo (demodulation), and
  added back after. Toggle: Render panel, Denoise.
- **The still filter is delayed until the noise is low enough** (PASS 11 NOISE, `Denoiser.noiseLimit`; Render panel,
  Denoise below, 0.3; 1: filter everywhere from the first sample). The noise is the sum of the pixels' standard errors
  over the sum of their luminances, in blocks of 16x16 pixels interpolated by a cubic B-spline (`noise_at`); the last
  a-trous iteration shows the filtered image where it's below 0.67 of the limit, the resolved image (the samples and
  the fading history) where it's above 1.33 of it, and a blend between. Filtered too soon, heavy-tailed noise becomes
  blotches, and detail that the eye makes out in the grain is smeared: at 64 spp the light box on the inner sphere,
  seen through water, is plain in the samples and was a smudge in the filtered image. This is a judgment by eye, and
  the error metrics say the opposite (in display space the filtered image had the lower per-pixel and low-frequency
  errors up to ~128 spp, in part since the tonemap darkens the mean of noisy pixels): don't tune it by them. Standard
  errors rather than variances: a single firefly made the pooled variance large for 16 pixels around it, a round hole
  in the filtering of a clean surface. After a camera move, the preview's smooth image (a history of 16 samples, less
  from a coarse preview) keeps the grain of the first samples to about that of 50 spp. The previews are always
  filtered: unfiltered and upsampled, a path per k x k pixels is soft clouds, not grain, and looked worse.
- **A still's image as the history of the first preview** is averaged over each preview pixel's footprint (`fine`,
  PASS 5), not taken at its 4 nearest pixels, whose noise, k x k times fewer samples', then counted as up to 32
  samples: from a still of 16 spp, diamond's spectral noise stayed as patches of color on the inner sphere through a
  30-frame orbit (the chroma error, blurred by a Gaussian of 8 pixels, at frames 3/29: 5.3/2.4 of 255, now 2.9/1.3).
  When judging such an image's brightness, use a reference of ~1000 spp: at 128 spp the noise of diamond's dark parts,
  tonemapped, reads far too dark.
- **Raster guide of the previews (a control variate).** Upsampled path lighting blurs highlights, reflections and
  normal-map shading while the view moves. So in a preview the rasterizer also renders, at full resolution and at the
  pixel centers, the light that the visible surfaces reflect and its approximation of their subsurface scattering
  (`Rasterizer.renderGuide`, `u_guide`: no transmission through the object or emission; textures at LOD 0, as the
  pathtracer samples them; the subsurface term lit at the interpolated normal, since at LOD 0 a normal map's detail made
  specks of a skin's pores), and the preview reconstructs at its resolution only the paths' difference from it
  (accumulated, cleared of outliers and filtered as above), then adds the guide back: where the rasterizer is right, the
  detail is sharp. Where the guide shows detail that the paths don't (the environment reflected where the object hides
  it from itself), only the part a of its detail that the paths follow is kept: the slope of a guided filter (He et al.
  2010) over the 5x5 neighborhood, a = clamp(1 + cov(d, g)/(var(g) + the noise's variance), 0, 1) (PASS 8 FIT), filtered
  with the same a-trous weights as the paths, as is the guide at the preview's resolution, whose upsampling gives the
  guide's detail (one MRT pass, `filterPass2`; with different filters, a's noise showed). A positive difference is
  added; a negative one (occlusion) scales the guide down instead (added, it made dark pixels black). Two clamps avoid
  black blobs: a floor on the variance, from the 5x5 spread of the new differences (the heavy-tailed noise of rarely
  sampled lobes, a smooth coat), and the stale history clamped so that the accumulated paths aren't negative. The filter
  takes the chromaticity of the paths (difference + guide, as a ratio, as without the guide), not of the difference (an
  offset from its luminance, which in dark pixels left negative channels). The denoise.glsl header (GUIDE) explains it.
  The guide's soft shadows are smooth functions of the surface point (a fixed spiral of bilinear tests, tapered; the
  raster image's spiral is rotated per pixel, a dither tied to the screen, which crawled over the surfaces while the
  view moved: the plinth shimmered in the previews, 7% of the props' pixels changing by over 6/255 from one frame to the
  next of an orbit, beyond the motion, now 0.25%), and left out where the penumbra is wider than 16 texels, where the
  spiral's bands would show (the paths have it; the soft shadows' taps in raster_common.glsl). Cost at 1600x1000 on an
  RTX 2080 Ti: the guide pass ~1.7 ms/Mpixel, the post-processing +0.4-0.7 ms/Mpixel, so k is 6-9% coarser. Not used
  with depth of field (the rasterizer has none) or cutouts (the AOVs see one surface, the rasterizer blends two);
  transmission comes from the paths alone, so frosted glass previews are as without it. (A guide of what's seen through
  smooth glass was tried: the rasterizer's image of the scene without the object, looked up where the AOVs' chains end
  on a prop or the ground, tinted by the chain. It sharpened the props seen through water and diamond, but didn't bring
  the previews closer to the converged image: an orbit's low-frequency error at k = 6 was 13.4/14.3 for water against
  12.2/12.4 without it, and 14.6/13.3 for diamond against 11.2/11.0; with the object's shadows, 13.0/13.4 and
  11.0/11.4. The light that reaches the props through the glass is focused or shadowed by it, which the rasterizer
  doesn't know.) Without the subsurface term, the
  previews of skin on a high-resolution scan were flat (the Head of David, at k = 12, lost the shading of its forms);
  with it (and the looser normal weights, see the denoiser), they're 16% closer to the converged image, and the ball's
  (k = 6) 15%. Display only. Toggle: Render panel, Raster guide.
- **Render region** (`Pathtracer.setRegion`, `region_widget.js`; B, or the toolbar's button, then a rectangle dragged
  in the view; B again clears it). The pathtracer renders only the region's pixels and a margin of `REGION_MARGIN` =
  16 pixels (the reach of the filters' first iterations): the samples, the AOV pass and the previews of edits, so
  their time is in proportion to its area (a region of a fifteenth of the view: ~15x the samples per second). Around
  it the display shows the last image of the whole view (`Pathtracer.freeze`: a HalfFloat copy, two targets used in
  turn, composited by `Denoiser.composite`, PASS 10, from the displayed image where it was rendered and the frozen one
  elsewhere), dimmed (`REGION_DIM` in display.glsl). The region applies only while the camera is the frozen image's
  (`regionRect`): while the camera moves, the whole view is rendered (previews, or samples without fast interaction),
  each full image is frozen again, and the region is rendered once the camera stops. Setting a region keeps the
  accumulation (its pixels go on from their samples); changing or clearing it restarts it (the pixels that were
  outside have fewer samples, perhaps of an older state). Pathtracer only. The widget's listeners are registered
  before the light box's (capture phase), so its handles take the pointer first.
- **Conventions.** UVs follow MaterialX/OpenGL (v = 0 at the bottom); glTF UVs are flipped on load (and the
  tangent handedness negated). Textures are uploaded flipped to match. Texture scale (`App.textureFrame`): the
  library's tilings are for the shader ball (one UV unit = 25 cm); real-size scenes (`realSize`, in cm) scale the UVs
  by their own span of a UV unit, so textures keep their real size; other models get the same coverage relative to
  their bounding sphere as on the ball. Each texture binding has a color correction (the inputs of MaterialX
  `<colorcorrect>`: hue, saturation, gamma, lift, gain, contrast, pivot, exposure; `openpbr_colorcorrect`), exported
  as that node, and a normal input can take a height map as a bump map (the normal map derived from its slopes,
  `deriveBumpNormalMap`; exported as `<heighttonormal>`). Lengths (transmission depth, subsurface
  radius) are in scene units times `lengthScale`. Emission is in nits; the renderers scale it by 1/`emissionNits`.
- **Procedural patterns** (`procedural.glsl`, `openpbr_procedural_binding` in material.glsl, PATTERNS in textures.js).
  A binding can be a pattern instead of an image: noise (fBm), marble, cells (Worley F1), tiles (Worley "solid"),
  cracks (1 - smoothstep(0, width, F2 - F1)) or checker, mixed between two values (multiplying the parameter, as a
  texture does), or on a normal input a bump (the relief is strength/16 cells high; its slopes by finite differences).
  It lives in the binding uniforms (no new uniforms: see the comment in material.glsl), and the feature
  `OPENPBR_PROCEDURAL` compiles it out of specialized kernels. The noise is a port of MaterialX's `mx_noise.glsl`
  (the same hash), so the export (`patternNodes` in export.js: position or texcoord, `fractal3d`, `worleynoise3d`,
  arithmetic, `mix`, `heighttonormal`) renders the same pattern in other MaterialX renderers, and the import
  recognizes those graphs (the `pat` stages in parse.js). Object space (the default) is a 3D pattern of the
  object-space position (tiling per 25 cm, as triplanar textures); UV space is the slice z = 0.37 of it. The
  lattice is shifted 0.37 cells from the origin (models' planes of symmetry would lie on the checker's boundaries,
  and Perlin noise is 0 at the lattice points), and the "variation" seed moves the pattern 7.31 cells along z. The
  bump of an object-space pattern exports as `heighttonormal` on the UVs, its scale converted with the model's span
  of a UV unit (MaterialX has no 3D bump node).
- **Displacement** (`displace.js`, `displace_worker.js`; Displace in geometry_normal's editor). The relief of the
  normal input (a height map, a normal map or a procedural bump) made geometry. The object's mesh is refined (red-green
  edge splits, decided on the flat mesh's lengths so both sides of a hard edge or a UV seam split alike; Phong
  midpoints with alpha 1/2, so silhouettes stay round) to the edge length of a triangle budget (Detail: 250k to 8M),
  but no finer than the texels; each vertex moves along its normal by the height less its mean; the copies of a
  vertex (seams, hard edges) are averaged (no cracks); the normals come from the displaced triangles. Height 1 is the
  relief the bump's shading implies: a height map's range is normalScale/16 of a repeat (BUMP_DEPTH), a pattern's
  strength/16 cells, and a normal map is integrated (Frankot-Chellappa, by FFT) with its wavelengths longer than the
  object's radius faded out (a normal map determines them poorly, and they'd bend the object: a bark scan's integral
  swings a centimeter over its repeat). The heights are prefiltered at the mesh's resolution (a Gaussian of half the
  edge length; for patterns, 4 taps, evaluated in parallel sub-workers). It runs in a persistent worker that caches
  its stages (the refined mesh, by `refineKey`: base mesh, edge length, budget; the heights at its vertices; the images
  and normal-map spectra it was sent), so a change of the Height or the Strength only moves the vertices (~0.2 s for
  1M triangles) and a placement change keeps the refined mesh. A change that needs a new refinement waits for a 300 ms
  pause; one on the same refined mesh starts at once, and while one is in flight the latest change is queued
  (`dispNext`), so dragging the Height updates the relief a few times a second. Both renderers swap together
  (`App.setSceneGeometry`, which keeps the base geometry's BVH); the same triangles moved (`topo`) refit the BVH
  (`refitPathtracerGeometry`: MeshBVH.refit + the uniform struct's update, ~0.13 s for 1M triangles, 0.55 s for 4M)
  instead of rebuilding it. A new refined mesh's BVH is built first with CENTER splits (4M triangles in 3 s rather
  than 13 s with SAH; its samples ~20% slower; AVERAGE gave 2.7x slower samples), then with SAH in the background
  (`App.upgradeBvh`), refitted to the latest Height and swapped in at the next sample without restarting the
  accumulation (`Pathtracer.setGeometry(..., keep)`). One BVH build at a time (`bvhJob`; a superseded build's worker is terminated): a Height
  change during the build of a new refined mesh's BVH is taken by that build (refitted to it when it's done), and
  the pill keeps showing the build. Progress: a pill at the bottom left of the view (`App.paintTask`: the stage, the
  BVH) and the editor's status (triangles, the equivalent levels of subdivision, edge length, relief depth). Detail is an
  absolute budget, not a subdivision level (its options show the triangle count and the edge length). Shading
  ("autobump"): the binding still shades the displaced object, in the frame of the undisplaced surface (the displaced
  mesh keeps its base normals, `baseNormal`, and tangents; `u_displaced`, `u_attrBaseNormal`), with its slopes times
  the Height, so the shading has the slopes of the whole relief, its detail finer than the mesh included (pores, grain:
  the mesh's edges are 0.2-0.4 mm on the ball, a millimeter or two on a large scan), and the geometry the part the
  mesh resolves (silhouette, shadows, occlusion); in the displaced frame the resolved slopes would count twice (an A/B
  render showed it). The coat lies on the displaced surface: its normal is the relief's, tilted by its own normal
  input (`openpbr_shading_normals`), so a coated material's highlights follow the relief once displaced (a smooth
  coat over the bump before). The displaced normals still describe the geometry (the side of Ng, the lifting of the
  ray origins). The library's normal strengths are exaggerated
  for the ball's scale: pine bark at Height 1 is 9 mm deep and goes through the 1 cm shell; 0.25-0.5 looks right.
  MaterialX: a `<displacement>` shader (the height map or the pattern, less the mean, times the scale in object units)
  in place of the bump; a normal map's integral can't be written (a comment says so). Known limitation: object-space
  projections (triplanar, patterns) are looked up at the displaced positions.
- **Material panel.** A textured parameter's slider stays live as a multiplier of the texture (as the shader applies
  it: `P[slot] *= t`), marked x, with its range opened to [0, 2] (typed values unbounded); the SCALED_PARAMS (IOR,
  lengths, luminance, Abbe number, film thickness) keep their physical value. Sliders can be logarithmic (`log`: each
  quarter a decade, for lengths, luminance and irradiances) or geometric; neither rounds typed values (a subsurface
  radius of 0.0004 stays). A binding's editor shows Exposure, Contrast and Saturation (colors only) at the top, the
  rest of the color correction (hue, gamma, lift, gain, pivot) in a rollout; its thumbnail (or the zoom button, or a
  right-click on the Textures strip) opens the texture preview (`texture_preview.js`).
- **Reusing textures.** A binding can take another binding's image or pattern (the + menu's "This material's
  textures", or a thumbnail of the Textures strip dragged onto a +; `App.bindExistingTexture`): it copies the
  placement; a scalar input takes a color image's luminance, a normal input takes an image that isn't a normal map as a
  height map (a bump), and a pattern keeps its seed with the target's own two values.
- **Shader ball.** `public/standard-shader-ball/openpbr_objects.glb` was regenerated from the official usd-wg
  StandardShaderBall (`triangulated.usda`), whose UVs are continuous (an older OBJ export had its UVs cut into
  hundreds of offset strips, which showed as seams in every textured material). 1 unit = 1 cm, sphere 7.5 cm across;
  one UV unit spans about 25 cm on the ball. The shell's wall (radii 2.79-3.76 about (0, 4.45, 0)) holds 36 air
  bubbles: closed spheres with inward normals, which point to the air, as the medium tracking expects (see Medium
  tracking). One of them crossed the wall's inner surface (a bubble open to the cavity, where the two surfaces
  disagree on which side is the air): it was moved 3 mm outward along its radius, into the wall (by the generalized
  winding number, every bubble now lies inside it, 0.08-0.38 from its surfaces). Two neutral plates (props) are
  embedded in the wall, and the base fits around the plinth (see Medium tracking). The props' plinth is a disk 17.7
  cm across whose top (y = 0.0021) lies 0.08 mm under the ground plane (`u_groundHeight` = 0.01), which hides it. The
  rasterizer's ground is a polar grid graded about the object (`groundGeometry` in rasterizer.js): as one 200 m quad
  (two triangles), its depth near the camera was interpolated so coarsely that the disk won the depth test in patches
  that came and went as the view moved, the plinth flashing in the raster view and, through the raster guide, in the
  previews (its whole disk 2.4x as bright as the ground, in 17 frames of a 60-frame orbit; the polygon offset that the
  ground has, for a model's flat bottom, didn't help).
- **The code is meant to be read** (a goal of the project: it shows how to implement OpenPBR). Comments explain the
  physics and cite the spec's sections and the papers; the header of closure.glsl writes down the layering formula
  that the `cl_*` weights implement. The in-app viewer (`src/ui/code_view.js`, C or a section's </> button) has a
  page per part of the model, whose links resolve at run time by function name or by a `// ---- title` section
  marker (`REFS`): renaming a function or a marker can break a link, and `checkRefs()` (import the module in the dev
  server) lists those that no longer resolve. A parameter's uses are found by searching for `M.<name>`. Keep the
  GLSL ASCII.

## Textured library (tools/texlib)

- Rebuild: `python tools/texlib/build.py <raw_dir> --fetch [id,...]` (sources cached in `<raw_dir>`, ~1 GB). The
  output in `public/materials/textured/` is generated: change `build.py`, not the files. Thumbnails are 300x200
  crops of pathtraced renders of the default view (UI hidden; a 1100x800 view, 256 spp or more, denoised; the crop is
  3:2, from 14% to 86% of the width and from 2% of the height, resized with Lanczos, JPEG quality 85); re-render them
  when a material changes, with the thumbnails' lighting (the studio environment at 1, the sun at 2.5 from elevation
  22, azimuth 40, no light box: the viewer's earlier default), not the current default, so that they stay
  comparable, and the default display (exposure -1.5, PBR Neutral). All 109 were rendered so (Dec 5-7 2026).
- Sources are CC0 only (Poly Haven, ambientCG), credited in NOTICE.md; Megascans, freepbr and similar can't be
  redistributed. Every map must tile (users change the tiling), so no crops of non-tiling scans.
- Scale matters: `tiling` is repeats per UV unit (25 cm on the ball), chosen so features have their real size (weave,
  grain, chips). Maps are 2K (about 0.12 mm per texel at tiling 1, the default view's pixel size), at most 6 distinct
  maps per material (more would drop the TextureLibrary to 1K for all), JPEG capped per file (~1.3 MB color).
- The local library (`python tools/texlib/local.py <source_dir>`): the user's own texture sets (Megascans' Bridge
  downloads with their JSON, ambientCG sets, others named <name>_DIFFUSE/NRM/OCC/DISP), converted automatically, from
  what each is (keywords of its folder, name, categories and tags: subsurface for skin, marble, snow, wax and sculpting
  clay; fuzz for fabrics; diffuse roughness for stone, concrete and ground), its scan area (the tiling, but at most
  50 cm per tile: a 2K map of a 2 m scan has 1 mm texels, blurred on the ball, where a wall showed a brick or two; so
  large scans are smaller than life, as their notes say, unless `--real-size`), its normal map's convention (OpenGL or
  DirectX, from the correlation with the height map's slopes: the old ambientCG `_Normal` maps are DirectX) and its
  metalness (the map, or Megascans' specular F0), with AO baked into the color. Masks, non-square sets, ambientCG sets
  the textured library uses and materials converted by the current `VERSION` (`--force`) are skipped; conversions run
  in parallel (`--jobs`). Until a material has a thumbnail, its card shows a swatch of its color map (swatch.jpg).
  Megascans and the other commercial or unknown-license sets may not be redistributed: they
  stay out of public/ and the build. The dev server serves local/materials (`localLibrary` in vite.config.js, `apply:
  'serve'`); the library window loads it as an optional library in the dev server only (`import.meta.env.DEV`; its
  categories "Local · ..."); preset links can't refer to its files (`ownPath` in preset.js), so a preset zips them.
  Thumbnails as for the textured library (in local/materials/<id>/thumb.jpg), then `local.py <source_dir> --index-only`.
- Physically grounded parameters: metals use measured F0 and the F82 tint from their complex IOR (`core.metal`);
  scanned colors are rescaled to plausible albedos (`albedo`, `match_mean`); ambient occlusion is baked into the color
  for relief. Use the model: diffuse roughness for rough dielectrics (fabric, plaster, stone 0.8-1), fuzz for
  fabrics (fuzz_color from the color map), coats for finishes (with coat_color for shellac/varnish/anodizing),
  subsurface for translucent solids, thin film, haze, dispersion, anisotropy, opacity cutouts, emission.
- Subsurface radii are mean free paths (the kernel's sigma_t = 1/(radius x scale)), and subsurface_color is inverted
  to the single-scattering albedo alpha, so the albedo alone makes a channel diffuse further: about
  mfp/sqrt(3 (1 - alpha)), 4.6 mean free paths for a light skin's red (albedo 0.75), one for its blue (0.26). So the
  radius and its scale should be measured transport mean free paths (skin about 1, 0.8, 0.6 mm and marble 0.5 mm,
  after Jensen et al. 2001; snow 5 mm and gray: its grains scatter all colors alike), not the distance light diffuses
  ("red goes further" counts the albedo twice). local.py, the snow and the subsurface showcase (`measured` and
  `radius_for` in build.py) follow this. A measured medium (Jensen et al.'s table: skin, milk, ketchup, apple, marble)
  takes as its albedo its dipole's diffuse reflectance under its surface, which the dielectric subsurface boundary
  inverts to the measured albedo within ~0.1% (Chiang's fit); the default diffuse boundary, index-matched, inverts it
  to a lower one, whose light diffuses about half as far. The others take an albedo and an estimated reduced
  scattering coefficient, from which the mean free path follows (the dark skin: Skin1's scattering, more melanin).
  The curated library's other
  radii (marble 0.4 cm, onyx 1.5 cm, candle wax 0.5 cm, jade 0.6 cm, the clay's scale) predate it: their media are
  several times more translucent than measured (the Carrara marble's red diffuses 2-5 cm, a real marble's 4-9 mm).
- Normal maps are tangent space, OpenGL (+y up). UV rotation doesn't rotate normal vectors, so a rotation is baked
  into the image (`rot90_normal`). Anisotropy follows the UV tangent (u is the rougher direction): brushed grooves
  and satin floats must run along v. The coat normal is smooth unless `geometry_coat_normal` is given.

## OpenPBR v1.2 notes

- v1.2 PRs implemented: haze #254, retroreflectivity #255, F82 metals #316, emission_weight #231, decoupled
  specular_weight #247, input clamping #277, transmission_scatter as albedo #286, coat darkening #253, non-negative
  F82 #256, plus #330 and #321.
- Defaults follow the v1.2 nodedef (`specular_roughness` 0.3, `subsurface_radius` 1, `thin_film_thickness` 0.5 µm,
  `emission_weight` 0). `specular_retroreflectivity` isn't in the nodedef, so export writes it only when nonzero.
- Haze (`dielectric_reflection_with_haze` in the nodedef) is mix(core lobe, haze lobe, `specular_haze`), so at haze 1
  there's no core highlight. It affects only the reflection (the dielectric reflection and the metal); transmission
  uses the core roughness, attenuated by 1 - E_R of the hazy reflection (the nodedef layers the reflection over it).
  Our transmission is the core's microfacet BTDF, whose (1 - F) already accounts for 1 - E_R,core, so it's scaled by
  `cl_T_scale` = (1 - E_R,mix)/(1 - E_R,core) (`openpbr_haze_T_scale`); without it R + T exceeded 1 near TIR (glass
  furnace 1.15, now 0.95-0.99). The haze also enters the reflection's sampling probability (`cl_haze_diel`).
- `coat_color` is the square of the coat transmittance at normal incidence: the absorption tint is
  `pow(coat_color, 0.5*(1/mu_i + 1/mu_o))`.
- Spectral rendering (hero wavelength) turns on automatically when dispersion or thin film is active (`needsSpectral`),
  except in the previews of a camera move of a material without a thin film (see the denoiser's previews).

## Testing

There's no test suite. Verify changes in the browser, in both renderers. A white-furnace check is useful: set the
`@white` environment at intensity 1, sun, light box (on by default) and ground off, neutral color 1, firefly clamp 0,
then compare the radiance at a point on the object (`openpbrViewer.readCenter(n, fx, fy)`, which reads the raw
accumulation, not the denoised display) between the rasterizer and the pathtracer (wait for `pt.finished(spp)`).
`window.openpbrViewer` exposes the App for scripted tests (`setMode`, `setEnvironment`, `state`, `applyMaterial`, `pt.samples`, `compileTimes`).
The landing's library window stays open (over the view) until a material is set (`setMaterial`, `loadLibraryMaterial`)
or `closeLibrary()` is called, and the pathtracer isn't compiled until then. A scripted camera move that steps once per
displayed frame should keep the interaction live, as a drag's pointer events do (they refresh `lastChange` before each
frame): otherwise a frame slower than 150 ms (a loaded GPU) ends the interaction, and the next previews are settling
frames (see Pathtracer.settling), not those of a drag.

Furnace reference (pathtracer, 512 spp, 64 bounces, on the shader ball, whose paths cross many interfaces): rough
glass r0.3/r0.5/r1 1.000/0.998/0.978, thin glass r0.3/r0.7 1.000/0.993, glass r0.5 with haze 1.003, glass r0.5 at
IOR 2.4 0.988, white diffuse + specular r0.3/r1 0.999/1.000, half glass r0.5 1.000; the rasterizer 0.997-0.998.
(Before the dielectric compensation, glass r0.5 read ~0.65 and thin glass r0.3 ~0.91.) Metals have Kulla-Conty
compensation (~1.00 up to roughness 1). Known limitation: the coat is single-scattering.

Null boundaries: a clear transmissive object of IOR 1 (transmission_weight 1) must render as geometry_opacity 0 does
(image means within 0.01%).

Those are points on the outer surfaces. Over the whole image (every pixel should read 1, so the mean of value - 1
over the pixels measures a bias without picking a point), a white diffuse reads -0.4% at 64 bounces: the light in
the cavity between the shell and the inner sphere, seen through the opening, needs more bounces (-0.2% at 512, the
rest in thin lines along the opening's rim and at the base). Subsurface (C = 1) is measured that way (see the
integrator bullet). Means over the object's pixels (found from a render of a black object), 64 spp, 64 bounces,
1024 volume steps, on the shader ball (Dec 2026): clear glass r0.3 at IOR 1.33/1.5 1.0013/1.0012; a gray smoke
(transmission_depth 2, transmission_color 0.35, scatter 1, IOR 1.33) with a rough boundary (r0.3) 1.0010, with a
smooth one 0.9993; a chromatic smoke (color 0.6/0.35/0.2) 1.0009-1.0011; subsurface C = 1 at radius 1 (chromatic
by the radius scale) 0.9983-0.9985; the props around 0.9996-0.9999. The ~+0.1% comes with the rough boundary
(its energy compensation), not the media: the smooth boundary has none. (Not the LUT's interpolation: against the
exact albedo, its trilinear interpolation errs by +0.003% (eta > 1) to +0.03% (eta < 1) on average at r0.3, at
most +-0.5% at grazing angles.) (Before the medium tracking was resynchronized with the geometry, the media read 0.984-0.993:
see Medium tracking.)
