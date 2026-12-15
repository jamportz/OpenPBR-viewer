// The shader code, explained: the GLSL the app runs (bundled with it), with a short explanation of each part of the
// model, linked to the functions and the marked sections of the code that implement it, and for each parameter, the
// lines that use it. Opened from the toolbar (C), from the </> button of a section of the material panel, or by
// right-clicking a parameter's label.
//
// The links are resolved in the sources at run time, by a function's name or by a section marker ("// ---- title"),
// so they follow the code as it changes (checkRefs() lists any that no longer resolve).

import { SOURCES } from '../render/shaders.js';
import { PARAMS } from '../openpbr/schema.js';
import { h, modal } from './controls.js';

const SPEC = 'https://academysoftwarefoundation.github.io/OpenPBR/#';

const CL = 'glsl/openpbr/closure.glsl', CS = 'glsl/openpbr/closure_sample.glsl', MA = 'glsl/openpbr/material.glsl',
      FR = 'glsl/openpbr/fresnel.glsl', MF = 'glsl/openpbr/microfacet.glsl', FD = 'glsl/openpbr/fuzz_diffuse.glsl',
      TF = 'glsl/openpbr/thin_film.glsl', LU = 'glsl/openpbr/lut.glsl', PR = 'glsl/openpbr/procedural.glsl',
      KE = 'glsl/pathtracer/kernel.glsl', RA = 'glsl/raster/openpbr.frag.glsl', AL = 'glsl/raster/area_light.glsl';
const IN_PREPARE = 'void openpbr_prepare', IN_EVAL = 'vec3 openpbr_eval';

// The places the explanations link to. fn: a function (with the comment above it); marker: a "// ---- title"
// section, up to the next marker of its block; at: from the line containing this text (and the comment above it)
// to the end of its statement or block, or to the line containing `until` (then to the end of the block it's in);
// after: start the search after the line containing this text; top: the file's header comment.
const REFS = {
    closure_header:  { file: CL, top: true, label: 'the closure library' },
    resolve:         { file: MA, fn: 'openpbr_resolve' },
    prepare:         { file: CL, fn: 'openpbr_prepare' },
    eval:            { file: CL, fn: 'openpbr_eval' },
    sample:          { file: CS, fn: 'openpbr_sample' },
    lut_header:      { file: LU, top: true, label: 'the table of GGX albedos' },
    prep_ior:        { file: CL, marker: 'IOR ratios' },
    prep_metal:      { file: CL, marker: 'metal Fresnel colors' },
    prep_inside:     { file: CL, at: 'if (cl_inside)', after: IN_PREPARE, label: 'inside the bulk' },
    prep_fuzz:       { file: CL, marker: 'fuzz layer' },
    prep_coat:       { file: CL, marker: 'coat layer' },
    prep_emission:   { file: CL, marker: 'emission' },
    prep_base:       { file: CL, marker: 'base substrate' },
    prep_probs:      { file: CL, marker: 'lobe sampling probabilities' },
    eval_outer:      { file: CL, marker: 'outer layers' },
    eval_config:     { file: CL, marker: 'base: microfacet configuration' },
    eval_refraction: { file: CL, at: 'else if (cl_p_diel > 0.0)', after: IN_EVAL, label: 'refraction' },
    eval_fresnel:    { file: CL, marker: 'Fresnel factors' },
    eval_metal:      { file: CL, marker: 'metal', after: IN_EVAL },
    eval_diel:       { file: CL, marker: 'dielectric', after: IN_EVAL },
    eval_diffuse:    { file: CL, marker: 'diffuse', after: IN_EVAL },
    base_att:        { file: CL, fn: 'openpbr_base_attenuation' },
    reflect_prob:    { file: CL, fn: 'openpbr_reflect_prob' },
    haze_T:          { file: CL, fn: 'openpbr_haze_T_scale' },
    diel_comp:       { file: CL, fn: 'openpbr_diel_compensation' },
    film_R:          { file: CL, fn: 'openpbr_film_R' },
    spec_ior:        { file: CL, fn: 'openpbr_specular_ior' },
    fresnel_diel:    { file: FR, fn: 'FresnelDielectricReflectance' },
    fresnel_mod:     { file: FR, fn: 'FresnelDielectricReflectanceModulated' },
    f82:             { file: FR, fn: 'FresnelF82' },
    f82b:            { file: FR, fn: 'F82TintCoeff' },
    ggx_alpha:       { file: MF, fn: 'ggx_alpha' },
    coat_rough:      { file: MF, fn: 'coat_roughened' },
    ggx_terms:       { file: MF, fn: 'ggx_terms' },
    vndf:            { file: MF, fn: 'ggx_sample_vndf' },
    fuzz_albedo:     { file: FD, fn: 'fuzz_albedo' },
    fuzz_pdf:        { file: FD, fn: 'fuzz_pdf' },
    fuzz_sample:     { file: FD, fn: 'fuzz_sample' },
    EON_shapes:      { file: FD, fn: 'EON_shapes' },
    EON_sample:      { file: FD, fn: 'EON_sample' },
    thin_film_R:     { file: TF, fn: 'thin_film_R' },
    gulbrandsen:     { file: TF, fn: 'GulbrandsenMapping' },
    conductor_lambda:{ file: TF, fn: 'conductor_ior_at_wavelength' },
    kulla_conty:     { file: LU, fn: 'kulla_conty' },
    E_metal:         { file: LU, fn: 'E_metal' },
    E_dielectric_RT: { file: LU, fn: 'E_dielectric_RT' },
    fetch_binding:   { file: MA, fn: 'openpbr_fetch_binding' },
    proc_binding:    { file: MA, fn: 'openpbr_procedural_binding' },
    colorcorrect:    { file: MA, fn: 'openpbr_colorcorrect' },
    pattern:         { file: PR, fn: 'openpbr_pattern' },
    fractal:         { file: PR, fn: 'mx_fractal3d_noise_float' },
    worley:          { file: PR, fn: 'openpbr_worley' },
    kernel_main:     { file: KE, fn: 'main' },
    power_heuristic: { file: KE, fn: 'power_heuristic' },
    medium_translucent: { file: KE, fn: 'set_medium_translucent' },
    medium_subsurface:  { file: KE, fn: 'set_medium_subsurface' },
    sample_hg:       { file: KE, fn: 'sample_hg' },
    walk_guide:      { file: KE, at: '// ---- the guided random walk', until: 'bool  walk_guided;', label: 'the guided random walk' },
    walk_setup:      { file: KE, fn: 'walk_setup' },
    walk_scatter:    { file: KE, fn: 'walk_scatter' },
    k_walk_steps:    { file: KE, at: "// (A random walk's hits of its medium's boundary", until: 'bounce++;', label: 'the steps of a walk' },
    sss_boundary:    { file: CL, at: '// The subsurface boundary.', until: 'caustic: the noise of the exact boundary.', label: 'the subsurface boundary' },
    null_boundaries: { file: CL, at: '// Null boundaries.', until: "see the pathtracer's PT_PROBE.", label: 'null boundaries' },
    med_null:        { file: KE, at: '// A medium entered through a null boundary', until: 'bool  med_null;', label: 'media behind null boundaries' },
    walk_dir_pdf:    { file: KE, fn: 'walk_dir_pdf' },
    k_probe:         { file: KE, at: '// Shadow rays through surfaces.', until: '#define PT_PROBE', label: 'shadow rays through surfaces' },
    k_null:          { file: KE, marker: 'a null boundary (see closure.glsl)' },
    k_null_shadow:   { file: KE, at: 'if (kind == RAY_SHADOW)', after: 'closure (the only prepare site)', label: 'shadow rays through null boundaries' },
    k_vol_nee:       { file: KE, at: '// (at a scattering event: the phase function', until: 'pdf_cont = walk_dir_pdf(rd, woW);', label: 'a light sample at a scattering event' },
    k_medium:        { file: KE, at: '-- path ray: the medium along it', until: '#endif', label: 'the medium along a path ray' },
    k_material:      { file: KE, at: '-- material (the only resolve site)', until: 'openpbr_set_lambertian(u_neutralColor)', label: 'the material' },
    k_closure:       { file: KE, marker: 'closure (the only prepare site)' },
    k_bsdf_sample:   { file: KE, marker: 'BSDF sample' },
    k_nee:           { file: KE, marker: 'light sample for next-event estimation' },
    k_eval:          { file: KE, marker: 'evaluate the BSDF' },
    k_cont:          { file: KE, marker: 'continuation' },
    k_wavelength:    { file: KE, at: '// The wavelength, for dispersion', until: '#endif', label: 'the wavelength of a path' },
    k_opacity:       { file: KE, at: '// stochastic opacity', label: 'stochastic opacity' },
    k_cutout_shadow: { file: KE, at: 'if (kind == RAY_SHADOW && !nulls)', label: 'shadow rays through cutouts' },
    k_normals:       { file: MA, fn: 'openpbr_shading_normals' },
    k_orientation:   { file: KE, at: '// Orientation: z towards', until: 'walk_vertex = inside && med_scattering;', label: 'the orientation of the frame' },
    k_terminator:    { file: KE, at: '// Origins of the rays that leave', until: 'ro_in  -= hit_bary', label: 'the ray origins' },
    k_emission:      { file: KE, at: 'if (!inside)', after: 'closure (the only prepare site)', label: 'adding the emission' },
    k_enter_medium:  { file: KE, at: 'bool transmitted = woL.z*wiL.z < 0.0;', until: 'in_dielectric = !in_dielectric;', label: 'entering a medium' },
    raster_main:     { file: RA, fn: 'main' },
    r_sun:           { file: RA, marker: 'sun' },
    r_env:           { file: RA, marker: 'environment (split-sum, per lobe)' },
    r_transmitted:   { file: RA, fn: 'transmitted' },
    r_transmission:  { file: RA, at: '// dielectric transmission', label: 'transmission' },
    r_sss:           { file: RA, at: '// bulk subsurface', label: 'bulk subsurface' },
    area_ltc:        { file: AL, fn: 'lobe_ltc' },
};

// The pages. Markup: paragraphs separated by blank lines; lines starting with "- " or "1. " are list items;
// `code`, **bold**, *italic*; [text](target), where the target is a key of REFS, topic:<id>, spec:<anchor> (a section
// of the OpenPBR specification) or a URL. Pages with a `section` list that section's parameters, with their uses.
const TOPICS = [
{ id: 'overview', title: 'How the shader works', nav: 'Overview', main: 'closure_header', text: `
OpenPBR describes a surface as a stack of layers: **fuzz** over a **coat** over a **base**, which mixes a metal with a dielectric (a glossy-diffuse, translucent or subsurface substrate under an interface that reflects and refracts). The specification reduces the stack to a mixture of lobes by *albedo scaling*: a layer passes on to the layers below it the energy it doesn't reflect, 1 − E(μ), where E is its directional albedo.

The code follows that reduction, in four functions that both renderers share:
1. [openpbr_resolve](resolve) reads the parameters at the shading point (the uniforms, times their textures or patterns), and clamps them to their ranges.
2. [openpbr_prepare](prepare) computes, once per shading point, the weight and the shape of every lobe, and the probability of sampling it, in proportion to the lobe's estimated albedo. The results are in \`cl_*\` globals, so nothing is copied around.
3. [openpbr_eval](eval) evaluates the whole BSDF for a pair of directions, and the total probability of sampling the second (one-sample MIS over the lobes).
4. [openpbr_sample](sample) (pathtracer only) picks a lobe with those probabilities, and samples a direction from it.

The directional albedos come from fits, and from a table of GGX integrals computed on the GPU at startup ([lut.glsl](lut_header)). Directions are in the frame of the base's shading normal, with z towards the exterior (or towards the incident ray, if thin-walled); the coat has its own frame.

The [pathtracer](topic:pathtracer) calls these at every vertex of a path; the [rasterizer](topic:rasterizer) evaluates the sun with \`openpbr_eval\`, and lights the lobes with prefiltered environment maps. Each part of the model has a page here: the </> button of a section of the material panel opens it, and right-clicking a parameter shows the lines that use it.

Specification: [Formalism](spec:formalism), [Reduction to a mixture of lobes](spec:model/reductiontoamixtureoflobes).
` },
{ id: 'base', section: 'base', title: 'Base: metal and glossy-diffuse', main: 'prep_base', text: `
The base mixes a **metal**, with weight \`base_metalness\`, and a **dielectric** (the rest). \`base_weight\` × \`base_color\` is the color of both.

**Metal.** A GGX conductor with the *F82-tint* Fresnel factor ([FresnelF82](f82)): the color is the reflectance at normal incidence, F0, and \`specular_color\` sets the reflectance at about 82° (μ = 1/7) as a fraction of Schlick's, which tints the edges ([F82TintCoeff](f82b)). \`specular_weight\` below 1 scales the metal's reflection, and above 1 brightens F0 and the edge tint ([the metal's colors](prep_metal)). Single-scattering GGX loses the light that bounces between microfacets more than once, which would make rough metals too dark: the Kulla-Conty term adds it back, as a smooth lobe whose albedo fills the gap 1 − E(μ) ([kulla_conty](kulla_conty), [evaluation](eval_metal)).

**Glossy-diffuse.** The dielectric's specular reflection (see [Specular](topic:specular)) lies over a diffuse substrate, which gets the energy that the gloss doesn't reflect: its weight is 1 − E_R(μ), from the table of GGX albedos ([the base substrate](prep_base)). The diffuse lobe is **EON**, the energy-preserving Oren-Nayar model ([EON_shapes](EON_shapes)): at \`base_diffuse_roughness\` 0 it's Lambertian; rougher, it looks flatter (it scatters back towards the light, like the moon), and its multiple-scattering term keeps the albedo of a white surface at 1. It's sampled by a clamped LTC mixed with uniform sampling ([EON_sample](EON_sample), [evaluation](eval_diffuse)).

Specification: [Metal](spec:model/basesubstrate/metal), [Glossy-diffuse](spec:model/basesubstrate/glossy-diffuse).
` },
{ id: 'specular', section: 'specular', title: 'Specular: the dielectric interface', main: 'eval_diel', text: `
The specular layer is the dielectric's interface, which reflects and refracts: a GGX microfacet surface ([ggx_terms](ggx_terms)). \`specular_roughness\` r gives α = r² ([ggx_alpha](ggx_alpha)); \`specular_roughness_anisotropy\` makes it rougher along the tangent than along the bitangent. Directions are sampled from the distribution of visible normals ([ggx_sample_vndf](vndf)).

- \`specular_ior\` gives the exact dielectric Fresnel factor ([FresnelDielectricReflectance](fresnel_diel)). Under a coat, the IOR ratio is n_base/n_coat ([IOR ratios](prep_ior)).
- \`specular_weight\` scales the reflectance at normal incidence, by modulating the IOR ratio in the Fresnel factor only, not in the refraction (v1.2, PR #247: [FresnelDielectricReflectanceModulated](fresnel_mod)).
- \`specular_color\` tints the reflection, not the transmission.
- \`specular_haze\` (v1.2) mixes the core lobe with a wider haze lobe (\`specular_haze_spread\`), in the reflection only. The transmission keeps the core roughness, scaled so that reflection and transmission don't exceed 1 together ([openpbr_haze_T_scale](haze_T)).
- \`specular_retroreflectivity\` evaluates the reflection with the incident direction mirrored about the normal, which turns the highlight back towards the light ([the microfacet configuration](eval_config)).

**Energy compensation.** A rough interface also loses the light that scatters between its microfacets, so rough glass, crossed at several interfaces, darkens. As in Cycles (after Turquin 2019), the lobe is scaled to restore it ([openpbr_diel_compensation](diel_comp)): the transmission by 1/E, where E = E_R + E_T is the albedo of the whole lobe, and the reflection likewise in proportion to the part of the base that transmits (over an opaque base, the diffuse below already gets 1 − E_R).

Specification: [Glossy-diffuse](spec:model/basesubstrate/glossy-diffuse), [Microfacet model](spec:model/microfacetmodel).
` },
{ id: 'transmission', section: 'transmission', title: 'Transmission: refraction and volumes', main: 'eval_refraction', text: `
\`transmission_weight\` makes the dielectric base transparent: light refracts through the rough interface, by the GGX BTDF with the generalized half vector ([refraction in openpbr_eval](eval_refraction)). Reflection and refraction are one lobe: sampling picks one or the other with probabilities in proportion to F and 1 − F, times their weights ([openpbr_reflect_prob](reflect_prob)). Seen from inside ([the closure inside the bulk](prep_inside)), the same lobe refracts the light out, or reflects it totally.

- With \`transmission_depth\` 0, \`transmission_color\` tints the interface.
- With a depth, the interior is a homogeneous medium: the light that crosses that depth unscattered has the color \`transmission_color\` (σ_t = −ln(color)/depth). \`transmission_scatter\` is the medium's single-scattering albedo (v1.2, PR #286), and \`transmission_scatter_anisotropy\` the g of its Henyey-Greenstein phase function ([set_medium_translucent](medium_translucent)). The pathtracer samples distances along the path in it ([the medium](k_medium)).
- With \`specular_ior\` 1 the interface is index-matched: it doesn't refract, so whatever its roughness, the transmission is straight through, a delta distribution. The pathtracer makes it a **null boundary** ([null boundaries](null_boundaries)): a path passes through unchanged with some probability ([a null boundary](k_null)), or else meets the rest of the closure, and a shadow ray passes with the transmission's weight, taking the transmittance of the medium inside ([shadow rays through null boundaries](k_null_shadow)). So the light behind the object, and the light that reaches a volume inside it, is sampled directly, and in such a volume each scattering event takes a light sample ([media behind null boundaries](med_null), [a light sample at a scattering event](k_vol_nee)): a smoke or a cloud of IOR 1 is much less noisy than a volume behind a refracting surface, which only the paths that leave it can bring light to.
- \`transmission_dispersion_scale\` and \`transmission_dispersion_abbe_number\` make the IOR depend on the wavelength, by Cauchy's formula ([openpbr_specular_ior](spec_ior)). Each path then carries one wavelength ([the wavelength of a path](k_wavelength)).

The rasterizer approximates transmission: it looks up a render of the scene without the object along the refracted ray, blurred by the roughness ([transmitted](r_transmitted), [transmission](r_transmission)).

Specification: [Translucent base](spec:model/basesubstrate/translucentbase).
` },
{ id: 'subsurface', section: 'subsurface', title: 'Subsurface: a random walk', main: 'medium_subsurface', text: `
\`subsurface_weight\` makes the dielectric base a dense scattering volume, under the same interface as transmission: the two share the light that the dielectric lobe transmits, and a path that enters goes into one medium or the other in proportion to their weights ([entering a medium](k_enter_medium)). Inside, the pathtracer follows the light by a **random walk** ([the medium](k_medium)):

- \`subsurface_radius\` × \`subsurface_radius_scale\` is the mean free path, per channel: a larger red radius lets red bleed further, as in skin. Each step's length is sampled from one channel's exponential distribution and weighted for all three by one-sample MIS over the channels.
- \`subsurface_color\` is the color the surface should have: the albedo of the whole volume (of a half-space of it). It's inverted to the medium's single-scattering albedo, for the boundary in use (below), and corrected for the anisotropy by the similarity relation ([set_medium_subsurface](medium_subsurface)).
- \`subsurface_scatter_anisotropy\` is the g of the Henyey-Greenstein phase function ([sample_hg](sample_hg)).

**The boundary** (Render panel, Subsurface boundary; [the subsurface boundary](sss_boundary)). In the model, light enters and leaves the medium by the rough refraction of the dielectric interface, which also reflects part of it back in each time a walk reaches it from inside. This **dielectric** boundary is exact (subsurface_color is inverted by a fit that includes it, Chiang et al. 2016), but noisy: each exit is a refraction of the direction the walk arrived in, a narrow lobe, so a small bright light such as the sun, seen through it, is a caustic. The specification allows a **diffuse** boundary instead, "for efficiency and improved convergence", and it's the default: the light that the gloss doesn't reflect enters through a diffuse transmission lobe, a walk leaves at its first hit of the boundary through a Lambertian lobe, and subsurface_color is inverted by van de Hulst's albedo of a half-space, as the specification gives it. Much less noise per sample, and faster samples (the walks are shorter).

**The guided walk** ([the guided random walk](walk_guide), [walk_scatter](walk_scatter)). In a bright medium a classic walk wanders: many walks come out only after hundreds of steps, which makes both the noise and the cost. So some of the directions (half, for isotropic scattering: [walk_setup](walk_setup)) are instead drawn towards the surface, from the asymptotic importance of a half-space (Dwivedi sampling, Křivánek and d'Eon 2014), with longer steps towards the surface and shorter ones away from it ([the medium](k_medium)). The two strategies are combined by one-sample MIS, so the estimate stays unbiased. It hardly changes the noise of a sample, but it shortens the walks: samples are up to 1.6 times faster in dense, bright media.

Where the walk reaches the boundary, next-event estimation samples a light through it (there's none at the scattering events inside). A walk is one bounce of the path: its scattering events and its hits of the boundary are **Volume steps** ([the steps of a walk](k_walk_steps)), and a walk stops after that many (Render panel, 1024 by default), which slightly darkens very white media.

Thin-walled, the subsurface is a sheet: a diffuse reflection and a diffuse transmission (EON, and EON mirrored below), split by the anisotropy ([the base substrate](prep_base)). The rasterizer approximates subsurface by wrap lighting ([bulk subsurface](r_sss)).

Specification: [Subsurface](spec:model/basesubstrate/subsurface).
` },
{ id: 'coat', section: 'coat', title: 'Coat: a clear layer on top', main: 'prep_coat', text: `
The coat is a clear dielectric layer over the base, of coverage \`coat_weight\`: a GGX reflection with its own \`coat_ior\`, \`coat_roughness\` (and anisotropy), and normal \`geometry_coat_normal\` ([the coat lobe](eval_outer)). What it doesn't reflect, 1 − E_coat(μ), passes on to the base ([the coat layer](prep_coat)), where:

- **Absorption.** \`coat_color\` is the coat's transmittance at normal incidence, in and out: the base is tinted by coat_color^(½ (1/μ_i + 1/μ_o)), where μ are the cosines of the directions refracted into the coat ([openpbr_base_attenuation](base_att)).
- **Darkening** (v1.2, PR #253). Light that the base sends back up is partly reflected down again by the coat's underside, and meets the base again: a coated base is darker and more saturated, as wet stone is. The base is scaled by Δ = (1 − K) / (1 − E_base K coat_color), with K the coat's internal reflectance (between the Fresnel factor at the view angle and its hemispherical average, by how rough the base is), and \`coat_darkening\` mixes it in.
- **Roughening.** A rough coat blurs the base's highlight: the base roughness becomes min(1, r_b⁴ + 2 r_c⁴)^¼ ([coat_roughened](coat_rough)).
- The base's Fresnel factor uses the IOR ratio n_base/n_coat, inverted where it's below 1, which avoids total internal reflection under the coat ([IOR ratios](prep_ior)).

The coat lobe is single-scattering, without energy compensation.

Specification: [Coat](spec:model/coat), [Darkening](spec:model/coat/darkening).
` },
{ id: 'fuzz', section: 'fuzz', title: 'Fuzz: dust and fibers', main: 'prep_fuzz', text: `
Fuzz is the top layer: a sheen of fibers or dust, for velvet, felt, peach skin or a dusty surface. Its lobe is Zeltner et al.'s model (2022) of the light scattered, many times, in a volumetric layer of fibers, fitted for each angle and \`fuzz_roughness\` by a *linearly transformed cosine* (LTC) ([fuzz_pdf](fuzz_pdf)).

- Its directional albedo E_fuzz(μ) is a fit too ([fuzz_albedo](fuzz_albedo)); \`fuzz_color\` and \`fuzz_weight\` scale it.
- The layers below get 1 − fuzz_weight × E_fuzz(μ) of the energy ([the fuzz layer](prep_fuzz)): the sheen takes its energy from the surface below, so the whole conserves energy.
- An LTC is a cosine distribution under a linear transform, so it's sampled exactly: sample a cosine, and transform the direction ([fuzz_sample](fuzz_sample)). The lobe is then its albedo times its PDF: f cos θ = E_fuzz × pdf ([the fuzz lobe](eval_outer)).

Specification: [Fuzz](spec:model/fuzz).
` },
{ id: 'thin_film', section: 'thin_film', title: 'Thin film: iridescence', main: 'thin_film_R', text: `
A film of thickness \`thin_film_thickness\` (µm) and index \`thin_film_ior\` between the coat (or the air) and the base: oil on water, a soap bubble, the oxide on heated metal. The light reflected at its two interfaces interferes, so the reflectance depends on the wavelength, the angle and the thickness: iridescence.

[thin_film_R](thin_film_R) sums all the reflections inside the film (the Airy summation) with complex amplitudes, for both polarizations (Kutz & Portsmouth, "Thin-Film Iridescence via Complex Arithmetic"). Complex arithmetic handles metallic substrates (whose IOR is complex) and total internal reflection without special cases. A metal's complex IOR comes from its F0 and edge tint by Gulbrandsen's mapping ([GulbrandsenMapping](gulbrandsen)), per RGB channel, interpolated to the wavelength ([conductor_ior_at_wavelength](conductor_lambda)).

The film's reflectance replaces the Fresnel factor of the base's reflection, mixed by \`thin_film_weight\` ([the Fresnel factors](eval_fresnel)). The pathtracer evaluates it at the path's wavelength ([the wavelength of a path](k_wavelength)), the rasterizer at three wavelengths, for R, G and B ([openpbr_film_R](film_R)).

Specification: [Thin-film iridescence](spec:model/thin-filmiridescence).
` },
{ id: 'emission', section: 'emission', title: 'Emission', main: 'prep_emission', text: `
The surface emits a radiance of \`emission_luminance\` (in nits, cd/m²) × \`emission_color\`, scaled by \`emission_weight\` (v1.2, PR #231). The emitter is under the coat, so the coat's absorption tints the emission, along the exit direction ([the emission](prep_emission)).

The pathtracer adds the emission where a path meets the surface ([adding the emission](k_emission)). Emissive surfaces aren't sampled as lights: they light the scene through the paths that happen to reach them, so a small, bright emitter lights its surroundings with noise. The renderers divide the radiance by **Nits per unit** (Render panel, 1000 by default): the luminance shown as unit radiance.

Specification: [Emission](spec:model/emission).
` },
{ id: 'geometry', section: 'geometry', title: 'Geometry: normals, opacity, thin walls', main: 'k_normals', text: `
- \`geometry_normal\` perturbs the base's shading normal: a tangent-space normal map, or a bump from a height map or a pattern. \`geometry_coat_normal\` perturbs the coat's ([perturbed normals](k_normals)). The closure works in the base's frame, and \`cl_toCoat\` rotates directions into the coat's. On a displaced object (the relief of \`geometry_normal\` made geometry), the normal map shades in the frame of the undisplaced surface, so it gives the normal of the whole relief, its detail finer than the mesh included, and the coat lies on that relief.
- \`geometry_opacity\` cuts the surface out: the pathtracer lets a path through with probability 1 − opacity ([stochastic opacity](k_opacity)), and attenuates a shadow ray that crosses it by 1 − opacity, so cutouts cast the right shadows ([shadow rays through cutouts](k_cutout_shadow)).
- \`geometry_thin_walled\` makes the surface a sheet with no interior: refraction becomes straight-through transmission (the reflection lobe mirrored below the surface), and subsurface a diffuse transmission ([the microfacet configuration](eval_config)).

At a bulk dielectric, the shading frame's z points to the exterior; otherwise (a thin wall, or a material with no interior) it points to where the ray came from. Which side of a bulk surface a ray comes from is the geometry's: the vertex normals point to the air (out of the object, and into a bubble inside it). The path's medium, tracked from crossing to crossing, is resynchronized with it at each hit, so a crossing missed where another surface touches the object costs one segment, not the rest of the path ([the orientation of the frame](k_orientation)). Rays leave from points lifted onto the smooth surface that the vertex normals describe, so the shadow terminator doesn't follow the triangles ([the ray origins](k_terminator)).

Specification: [Normal maps](spec:model/normalmaps), [Thin-walled case](spec:model/thin-walledcase).
` },
{ id: 'textures', title: 'Textures and patterns', nav: 'Textures', main: 'resolve', text: `
Any parameter can be bound to an image or a procedural pattern. [openpbr_resolve](resolve) applies the bindings in one loop over \`u_texBind\`, so the texture code is compiled once, however many parameters are textured: a binding multiplies its parameter (on a normal input, it gives the normal). Then the inputs are clamped to their ranges (v1.2, PR #277).

- **Images** are layers of one \`sampler2DArray\`. [openpbr_fetch_binding](fetch_binding) places the UVs (scale, rotation and offset, as MaterialX's \`place2d\`) or projects the image triplanar in object space, decodes sRGB, picks the channel, and applies the color correction of MaterialX's \`colorcorrect\` node ([openpbr_colorcorrect](colorcorrect)).
- **Patterns** ([openpbr_procedural_binding](proc_binding)) evaluate noise, marble, cells, tiles, cracks or a checker ([openpbr_pattern](pattern)) at the object-space position or the UVs, and mix two values. The noise is MaterialX's, with the same hash ([fractal noise](fractal), [Worley noise](worley)), so the exported node graph renders the same pattern in other MaterialX renderers. On a normal input the pattern is a height, whose slopes, by finite differences, tilt the normal: a bump map.

The pattern is evaluated at a single call site, in a loop over the finite-difference points: a GLSL compiler inlines every call, and six call sites made the rasterizer take 32 s to compile instead of 7.
` },
{ id: 'pathtracer', title: 'The pathtracer', nav: 'Pathtracer', main: 'kernel_main', text: `
The kernel ([main](kernel_main)) is a single loop in which each iteration casts one ray, a path ray or a shadow ray. So the BVH traversal, the material, the BSDF sampling and the BSDF evaluation each have a single call site: a GLSL compiler inlines every call, and a second call site would double the compile time. At each vertex of a path:

1. [resolve the material](k_material) and [prepare the closure](k_closure);
2. [sample the BSDF](k_bsdf_sample) for the continuation, and [sample a light](k_nee): the sun, the environment or the light box, picked in proportion to the irradiance each gives;
3. [evaluate the BSDF](k_eval) for both directions (in a loop, at one call site);
4. weight the light sample by multiple importance sampling against the BSDF ([power_heuristic](power_heuristic)), and cast its shadow ray in the next iteration; then [continue the path](k_cont), with Russian roulette after three bounces.

Inside a dielectric the path crosses a medium, absorbing, or scattering, with free-flight sampling ([the medium](k_medium)). Shadow rays pass through the surfaces that paths pass through, cutouts and index-matched (null) boundaries ([shadow rays through surfaces](k_probe)).

The estimate is unbiased: nothing is clamped (unless the firefly clamp is set), and the denoiser changes only what's displayed, not the accumulated image.
` },
{ id: 'rasterizer', title: 'The rasterizer', nav: 'Rasterizer', main: 'raster_main', text: `
The rasterizer runs the same closure ([main](raster_main)): \`openpbr_resolve\` and \`openpbr_prepare\` at each pixel. Then it gathers:

- **the sun** as a disk ([the sun](r_sun)): the exact BSDF at its center, \`openpbr_eval\`, for the lobes much wider than the disk, and for the narrow glossy lobes, the fraction of the lobe on the disk (as below for the light box), with a soft shadow map;
- **the environment** by a split sum per lobe ([the environment](r_env)): the environment prefiltered for the lobe's roughness (three.js's PMREM), looked up in the lobe's main direction, times the lobe's directional albedo from the table of GGX albedos ([E_metal](E_metal), [E_dielectric_RT](E_dielectric_RT));
- **the light box** by linearly transformed cosines (Heitz et al. 2016): the fraction of each lobe it covers ([area_ltc](area_ltc)), with a soft shadow.

Transmission (the scene behind the object, looked up along the refracted ray: [transmitted](r_transmitted)) and subsurface (wrap lighting: [bulk subsurface](r_sss)) are approximations. The pathtracer is the reference.

The rasterizer also guides the pathtracer's previews: while the view or the material changes, it renders the light that the surfaces reflect, at full resolution, and the paths, traced at fewer pixels, only correct it, so that reflections and highlights stay sharp.
` },
];

const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const NAV = ['overview', '-', 'base', 'specular', 'transmission', 'subsurface', 'coat', 'fuzz', 'thin_film', 'emission',
             'geometry', 'textures', '-', 'pathtracer', 'rasterizer'];
const NAV_LABEL = { base: 'Base', specular: 'Specular', transmission: 'Transmission', subsurface: 'Subsurface', coat: 'Coat',
                    fuzz: 'Fuzz', thin_film: 'Thin Film', emission: 'Emission', geometry: 'Geometry' };

// the parameters whose field in the shader has another name
const ALIASES = { geometry_normal: ['M.normal_ts'], geometry_coat_normal: ['M.coat_normal_ts'] };
// the files searched for the uses of a parameter, in the order they're listed (the clamping in material.glsl last)
const USE_FILES = [CL, CS, KE, RA, MA];

// ---------------------------------------------------------------------------------------------------------------
// Locating the code
// ---------------------------------------------------------------------------------------------------------------

const linesCache = {};
const lines = file => linesCache[file] ??= (SOURCES[file] ?? '').split('\n');
const code = s => { const i = s.indexOf('//'); return (i < 0 ? s : s.slice(0, i)).trim(); };
const isComment = s => /^\s*\/\//.test(s);
const indentOf = s => s.search(/\S/);
const markerTitle = s => isComment(s) && /^\s*\/\/\s*-{4,}/.test(s) ? s.replace(/^\s*\/\/[-\s]*/, '') : null;
const DEF = name => new RegExp(`^[A-Za-z_][\\w\\s]*\\b${name}\\s*\\(`);

function findLine(L, text, start = 0)
{
    for (let i = Math.max(start, 0); i < L.length; ++i) if (L[i].includes(text)) return i;
    return -1;
}

// From line i to the end of the statement or block that starts there, or (until >= 0) to the line `until`, then on
// to the end of the blocks still open
function rangeEnd(L, i, until = -1)
{
    let depth = 0, opened = false;
    for (let j = i; j < L.length; ++j)
    {
        const c = code(L[j]);
        for (const ch of c) { if (ch === '{') { ++depth; opened = true; } else if (ch === '}') --depth; }
        if (depth < 0) return j - 1; // (the end of the enclosing block)
        if (until >= 0) { if (j >= until && depth === 0) return j; continue; }
        if (depth === 0 && (opened || c.endsWith(';'))) return j;
    }
    return L.length - 1;
}

// the comment lines right above line i (not a //// banner)
function commentAbove(L, i)
{
    while (i > 0 && isComment(L[i - 1]) && !/^\s*\/\/\/\//.test(L[i - 1])) --i;
    return i;
}

// the function that contains line i
function enclosingFunction(L, i)
{
    for (let j = i; j >= 0; --j)
    {
        const m = /^[A-Za-z_][\w\s]*\b(\w+)\s*\(/.exec(L[j]);
        if (m && !L[j].trim().endsWith(';')) return rangeEnd(L, j) >= i ? m[1] : null;
    }
    return null;
}

const resolved = {};

// A reference's lines: { file, from, to, label } (0-based, inclusive), or null if it isn't found
export function locate(key)
{
    if (key in resolved) return resolved[key];
    const r = REFS[key];
    let out = null;
    if (r && SOURCES[r.file])
    {
        const L = lines(r.file);
        const start = r.after ? findLine(L, r.after) : 0;
        if (r.fn)
        {
            const re = DEF(r.fn);
            const i = L.findIndex((s, k) => k >= start && re.test(s));
            if (i >= 0) out = { from: commentAbove(L, i), to: rangeEnd(L, i), label: r.label ?? `${r.fn}()` };
        }
        else if (r.marker)
        {
            const i = L.findIndex((s, k) => { const t = k >= start && markerTitle(s); return t && t.startsWith(r.marker) && !/\w/.test(t[r.marker.length] ?? ''); });
            if (i >= 0)
            {
                // to the next marker of the same indentation in the same block, or the end of the block
                let depth = 0, to = L.length - 1;
                for (let j = i + 1; j < L.length; ++j)
                {
                    if (depth === 0 && markerTitle(L[j]) != null && indentOf(L[j]) === indentOf(L[i])) { to = j - 1; break; }
                    for (const ch of code(L[j])) { if (ch === '{') ++depth; else if (ch === '}') --depth; }
                    if (depth < 0) { to = j - 1; break; }
                }
                while (to > i && !L[to].trim()) --to;
                const fn = enclosingFunction(L, i);
                out = { from: i, to, label: r.label ?? (fn ? `${fn}(): ${r.marker}` : r.marker) };
            }
        }
        else if (r.at)
        {
            const i = findLine(L, r.at, start);
            const u = r.until ? findLine(L, r.until, i) : -1;
            if (i >= 0 && (!r.until || u >= 0))
            {
                const from = isComment(L[i]) ? i : commentAbove(L, i);
                const fn = enclosingFunction(L, i);
                out = { from, to: rangeEnd(L, i, u), label: (fn && fn !== 'main' ? `${fn}(): ` : '') + (r.label ?? r.at) };
            }
        }
        else if (r.top)
        {
            let i = 0;
            while (i < L.length && !L[i].trim()) ++i;
            let j = i;
            while (j + 1 < L.length && isComment(L[j + 1])) ++j;
            out = { from: i, to: j, label: r.label ?? 'header' };
        }
        if (out) out.file = r.file;
    }
    return (resolved[key] = out);
}

// The references that don't resolve (for testing): [key, ...]
export function checkRefs()
{
    const used = new Set(TOPICS.flatMap(t => [t.main, ...[...t.text.matchAll(/\]\(([\w]+)\)/g)].map(m => m[1])]));
    return [...new Set([...Object.keys(REFS), ...used])].filter(k => !locate(k) || locate(k).to < locate(k).from);
}

// The lines that use a parameter: [{ file, line }]
export function paramUses(name)
{
    const pats = (ALIASES[name] ?? [`M.${name}`]).map(p => new RegExp('\\b' + p.replace('.', '\\.') + '\\b'));
    const out = [];
    for (const file of USE_FILES)
    {
        const L = lines(file);
        let skip = [-1, -1];
        if (file === MA) { const i = L.findIndex(s => DEF('openpbr_set_lambertian').test(s)); if (i >= 0) skip = [i, rangeEnd(L, i)]; }
        L.forEach((s, i) => { if ((i < skip[0] || i > skip[1]) && pats.some(p => p.test(code(s)))) out.push({ file, line: i }); });
    }
    return out;
}

// ---------------------------------------------------------------------------------------------------------------
// GLSL highlighting
// ---------------------------------------------------------------------------------------------------------------

const KEYWORDS = new Set(('if else for while do return break continue discard const uniform in out inout struct precision ' +
                          'highp mediump lowp true false switch case default').split(' '));
const TYPES = new Set(('void bool int uint float vec2 vec3 vec4 ivec2 ivec3 ivec4 uvec2 uvec3 uvec4 bvec2 bvec3 bvec4 ' +
                       'mat2 mat3 mat4 sampler2D sampler3D sampler2DArray isampler2D usampler2D Basis SphQuad').split(' '));
const TOKEN = /0[xX][\da-fA-F]+u?|(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?u?|[A-Za-z_]\w*|\s+|./g;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const span = (cls, s) => `<span class="${cls}">${esc(s)}</span>`;

function highlight(line)
{
    if (/^\s*#/.test(line)) return span('p', line);
    const ci = line.indexOf('//');
    const src = ci < 0 ? line : line.slice(0, ci);
    const toks = src.match(TOKEN) ?? [];
    let out = '';
    for (let k = 0; k < toks.length; ++k)
    {
        const t = toks[k];
        if (/^[A-Za-z_]/.test(t))
        {
            if (t === 'M' && toks[k + 1] === '.' && /^\w/.test(toks[k + 2] ?? '')) { out += span('v', 'M.' + toks[k + 2]); k += 2; }
            else if (KEYWORDS.has(t)) out += span('k', t);
            else if (TYPES.has(t)) out += span('t', t);
            else if (t.startsWith('cl_')) out += span('v', t);
            else if (t.startsWith('u_')) out += span('u', t);
            else if (/^[A-Z][A-Z\d_]+$/.test(t)) out += span('n', t);
            else
            {
                let n = k + 1;
                while (n < toks.length && /^\s+$/.test(toks[n])) ++n;
                out += toks[n] === '(' ? span('f', t) : esc(t);
            }
        }
        else if (/^[\d.]/.test(t) && t !== '.') out += span('n', t);
        else out += esc(t);
    }
    if (ci >= 0) out += span('c', line.slice(ci));
    return out;
}

const htmlCache = {};
const fileHTML = file => htmlCache[file] ??=
    lines(file).map((s, i) => `<span class="ln"><span class="no">${i + 1}</span>${highlight(s)}</span>`).join('');

// ---------------------------------------------------------------------------------------------------------------
// The page text
// ---------------------------------------------------------------------------------------------------------------

function inline(s)
{
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, target) =>
    {
        const label = text.replace(/`([^`]+)`/g, '<code>$1</code>');
        if (target.startsWith('topic:')) return `<a class="tref" data-topic="${target.slice(6)}">${label}</a>`;
        if (target.startsWith('spec:')) return `<a class="ext" href="${SPEC}${target.slice(5)}" target="_blank" rel="noopener">${label}</a>`;
        if (/^https?:/.test(target)) return `<a class="ext" href="${target}" target="_blank" rel="noopener">${label}</a>`;
        return `<a class="cref" data-ref="${target}">${label}</a>`;
    });
    return s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>');
}

function render(text)
{
    return text.trim().split(/\n\s*\n/).map(p =>
    {
        const L = p.split('\n');
        if (L.every(l => /^- /.test(l))) return '<ul>' + L.map(l => `<li>${inline(l.slice(2))}</li>`).join('') + '</ul>';
        const lead = L.findIndex(l => /^\d+\. /.test(l));
        if (lead >= 0 && L.slice(lead).every(l => /^\d+\. /.test(l)))
            return (lead > 0 ? `<p>${inline(L.slice(0, lead).join(' '))}</p>` : '') +
                   '<ol>' + L.slice(lead).map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('') + '</ol>';
        return `<p>${inline(L.join(' '))}</p>`;
    }).join('');
}

// ---------------------------------------------------------------------------------------------------------------
// The viewer
// ---------------------------------------------------------------------------------------------------------------

const short = file => file.split('/').pop();

// Open the viewer at a page (a topic id, or a section of the material panel), optionally showing a parameter's uses
export function openCodeView({ topic = 'overview', param = null } = {})
{
    if (!TOPIC[topic]) topic = 'overview';
    const m = modal('The shader code, explained', { headerExtra: h('span', { class: 'cv-sub' }, 'the GLSL that this page runs') });
    m.el.classList.add('code-modal');

    const nav = h('nav', { class: 'cv-nav' });
    const text = h('div', { class: 'cv-text' });
    const fileSel = h('select', { class: 'tb-select', title: 'Show a file' },
        Object.keys(SOURCES).map(f => h('option', { value: f }, f.replace(/^glsl\//, ''))));
    const where = h('span', { class: 'where' });
    const pre = h('pre', {});
    const codePane = h('div', { class: 'cv-code' }, h('div', { class: 'head' }, fileSel, where), pre);
    m.body.classList.add('cv-body');
    m.body.append(nav, text, codePane);

    let shownFile = null;
    const showFile = file =>
    {
        if (shownFile === file) return;
        shownFile = file;
        fileSel.value = file;
        pre.innerHTML = fileHTML(file);
    };
    // show lines [from, to] of a file, highlighted (and the lines `hits` marked), scrolled into view
    const show = (file, from, to, label, hits = []) =>
    {
        showFile(file);
        for (const el of pre.querySelectorAll('.ln.hl, .ln.hit')) el.classList.remove('hl', 'hit');
        const rows = pre.children;
        for (let i = from; i <= to && i < rows.length; ++i) if (i >= 0) rows[i].classList.add('hl');
        for (const i of hits) rows[i]?.classList.add('hit');
        where.textContent = (label ? label + '  ·  ' : '') + (from >= 0 ? (to > from ? `lines ${from + 1}–${to + 1}` : `line ${from + 1}`) : '');
        const first = rows[Math.max(from, 0)];
        if (first) pre.scrollTop = Math.max(0, first.offsetTop - 3*first.offsetHeight);
    };
    const showRef = key =>
    {
        const r = locate(key);
        if (!r) { where.textContent = `(${key}: not found in the code)`; return; }
        show(r.file, r.from, r.to, r.label);
        for (const a of text.querySelectorAll('a.cref')) a.classList.toggle('active', a.dataset.ref === key);
    };
    fileSel.addEventListener('change', () => { show(fileSel.value, -1, -1, ''); pre.scrollTop = 0; });

    const usesBox = h('div', { class: 'cv-uses' });
    const showParam = (name, chips) =>
    {
        for (const c of chips) c.classList.toggle('active', c.dataset.param === name);
        const uses = paramUses(name);
        usesBox.innerHTML = '';
        if (!uses.length) { usesBox.append(h('div', { class: 'none' }, 'Not used directly by the shader code.')); return; }
        for (const u of uses)
        {
            const row = h('div', { title: 'Show this line' }, h('b', {}, `${short(u.file)}:${u.line + 1}`), ' ', lines(u.file)[u.line].trim());
            row.addEventListener('click', () =>
            {
                for (const r of usesBox.children) r.classList.toggle('active', r === row);
                show(u.file, u.line, u.line, `uses of ${name}`, uses.filter(v => v.file === u.file).map(v => v.line));
            });
            usesBox.append(row);
        }
        usesBox.firstChild.click();
    };

    const navButtons = {};
    const showTopic = (id, param = null) =>
    {
        const t = TOPIC[id];
        for (const [k, b] of Object.entries(navButtons)) b.classList.toggle('active', k === id);
        text.innerHTML = `<h3>${esc(t.title)}</h3>` + render(t.text);
        text.scrollTop = 0;
        for (const a of text.querySelectorAll('a.cref')) a.addEventListener('click', () => showRef(a.dataset.ref));
        for (const a of text.querySelectorAll('a.tref')) a.addEventListener('click', () => showTopic(a.dataset.topic));
        const params = t.section ? PARAMS.filter(p => p.section === t.section) : [];
        if (params.length)
        {
            const chips = params.map(p => h('button', { class: 'chip', 'data-param': p.name, title: `The lines of the shader code that use ${p.name}` }, p.name));
            chips.forEach(c => c.addEventListener('click', () => showParam(c.dataset.param, chips)));
            usesBox.innerHTML = '';
            const box = h('div', { class: 'cv-params' },
                h('div', { class: 'subhead' }, 'Parameters: where the code uses them'), h('div', { class: 'chips' }, chips), usesBox);
            text.append(box);
            if (param && params.some(p => p.name === param))
            {
                showParam(param, chips);
                text.scrollTop = Math.max(0, box.offsetTop - 40);
                return;
            }
        }
        showRef(t.main);
    };

    for (const id of NAV)
    {
        if (id === '-') { nav.append(h('div', { class: 'sep' })); continue; }
        const t = TOPIC[id];
        const b = h('button', { title: t.title }, t.nav ?? NAV_LABEL[id] ?? t.title);
        b.addEventListener('click', () => showTopic(id));
        navButtons[id] = b;
        nav.append(b);
    }
    showTopic(topic, param);
    return m;
}
