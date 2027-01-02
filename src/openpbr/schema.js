// OpenPBR v1.2 parameter schema: the single source of truth for the parameter list, defaults, ranges, UI grouping,
// the GLSL slot #defines (glsl/openpbr/material.glsl) and the packing of the material uniforms.
//
// Defaults and hard ranges follow the reference MaterialX nodedef of OpenPBR v1.2 (open_pbr_surface.mtlx) and the
// specification. Exceptions, from the specification text:
//  - specular_retroreflectivity (PR #255) is not yet in the reference nodedef.
//  - emission_luminance defaults to 1000 nits (PR #231, with emission_weight = 0 switching emission off), whereas
//    the reference nodedef still has 0.

export const SECTIONS = [
    { id: 'base',         label: 'Base' },
    { id: 'specular',     label: 'Specular' },
    { id: 'transmission', label: 'Transmission' },
    { id: 'subsurface',   label: 'Subsurface' },
    { id: 'coat',         label: 'Coat' },
    { id: 'fuzz',         label: 'Fuzz' },
    { id: 'thin_film',    label: 'Thin Film' },
    { id: 'emission',     label: 'Emission' },
    { id: 'geometry',     label: 'Geometry' },
];

// type: 'float' | 'color' | 'vector' (a non-color float3) | 'normal' (texture-only) | 'bool' (uniform only)
// min/max: hard range (as clamped by the shader); softMin/softMax: UI slider range; log: a logarithmic slider (each
// quarter a decade, for the quantities that span orders of magnitude: lengths, luminance)
// unit: shown in the UI
const P = (name, section, type, def, opts = {}) => ({ name, section, type, default: def, ...opts });

export const PARAMS = [
    P('base_weight',                         'base',         'float',  1.0,              { min: 0, max: 1, label: 'Weight' }),
    P('base_color',                          'base',         'color',  [0.8, 0.8, 0.8],  { min: 0, max: 1, label: 'Color' }),
    P('base_diffuse_roughness',              'base',         'float',  0.0,              { min: 0, max: 1, label: 'Diffuse roughness' }),
    P('base_metalness',                      'base',         'float',  0.0,              { min: 0, max: 1, label: 'Metalness' }),

    P('specular_weight',                     'specular',     'float',  1.0,              { min: 0, softMax: 2, label: 'Weight' }),
    P('specular_color',                      'specular',     'color',  [1, 1, 1],        { min: 0, max: 1, label: 'Color' }),
    P('specular_roughness',                  'specular',     'float',  0.3,              { min: 0, max: 1, label: 'Roughness' }),
    P('specular_roughness_anisotropy',       'specular',     'float',  0.0,              { min: 0, max: 1, label: 'Anisotropy' }),
    P('specular_ior',                        'specular',     'float',  1.5,              { min: 0, softMin: 1, softMax: 3, label: 'IOR' }),
    P('specular_haze',                       'specular',     'float',  0.0,              { min: 0, max: 1, label: 'Haze', since: '1.2' }),
    P('specular_haze_spread',                'specular',     'float',  0.3,              { min: 0, max: 1, label: 'Haze spread', since: '1.2' }),
    P('specular_retroreflectivity',          'specular',     'float',  0.0,              { min: 0, max: 1, label: 'Retroreflectivity', since: '1.2', notInNodedef: true }),

    P('transmission_weight',                 'transmission', 'float',  0.0,              { min: 0, max: 1, label: 'Weight' }),
    P('transmission_color',                  'transmission', 'color',  [1, 1, 1],        { min: 0, max: 1, label: 'Color' }),
    P('transmission_depth',                  'transmission', 'float',  0.0,              { min: 0, softMax: 10, log: true, label: 'Depth', unit: 'length' }),
    P('transmission_scatter',                'transmission', 'color',  [0, 0, 0],        { min: 0, max: 1, label: 'Scatter' }),
    P('transmission_scatter_anisotropy',     'transmission', 'float',  0.0,              { min: -1, max: 1, label: 'Scatter anisotropy' }),
    P('transmission_dispersion_scale',       'transmission', 'float',  0.0,              { min: 0, max: 1, label: 'Dispersion scale' }),
    P('transmission_dispersion_abbe_number', 'transmission', 'float',  20.0,             { min: 0, softMin: 9, softMax: 91, label: 'Abbe number' }),

    P('subsurface_weight',                   'subsurface',   'float',  0.0,              { min: 0, max: 1, label: 'Weight' }),
    P('subsurface_color',                    'subsurface',   'color',  [0.8, 0.8, 0.8],  { min: 0, max: 1, label: 'Color' }),
    P('subsurface_radius',                   'subsurface',   'float',  1.0,              { min: 0, softMax: 10, log: true, label: 'Radius', unit: 'length' }),
    P('subsurface_radius_scale',             'subsurface',   'color',  [1.0, 0.5, 0.25], { min: 0, max: 1, label: 'Radius scale' }),
    P('subsurface_scatter_anisotropy',       'subsurface',   'float',  0.0,              { min: -1, max: 1, label: 'Scatter anisotropy' }),

    P('fuzz_weight',                         'fuzz',         'float',  0.0,              { min: 0, max: 1, label: 'Weight' }),
    P('fuzz_color',                          'fuzz',         'color',  [1, 1, 1],        { min: 0, max: 1, label: 'Color' }),
    P('fuzz_roughness',                      'fuzz',         'float',  0.5,              { min: 0, max: 1, label: 'Roughness' }),

    P('coat_weight',                         'coat',         'float',  0.0,              { min: 0, max: 1, label: 'Weight' }),
    P('coat_color',                          'coat',         'color',  [1, 1, 1],        { min: 0, max: 1, label: 'Color' }),
    P('coat_roughness',                      'coat',         'float',  0.0,              { min: 0, max: 1, label: 'Roughness' }),
    P('coat_roughness_anisotropy',           'coat',         'float',  0.0,              { min: 0, max: 1, label: 'Anisotropy' }),
    P('coat_ior',                            'coat',         'float',  1.6,              { min: 0, softMin: 1, softMax: 3, label: 'IOR' }),
    P('coat_darkening',                      'coat',         'float',  1.0,              { min: 0, max: 1, label: 'Darkening', since: '1.1' }),

    P('thin_film_weight',                    'thin_film',    'float',  0.0,              { min: 0, max: 1, label: 'Weight' }),
    P('thin_film_thickness',                 'thin_film',    'float',  0.5,              { min: 0, softMax: 1, label: 'Thickness', unit: 'µm' }),
    P('thin_film_ior',                       'thin_film',    'float',  1.4,              { min: 0, softMin: 1, softMax: 3, label: 'IOR' }),

    P('emission_weight',                     'emission',     'float',  0.0,              { min: 0, max: 1, label: 'Weight', since: '1.2' }),
    P('emission_luminance',                  'emission',     'float',  1000.0,           { min: 0, softMax: 10000, label: 'Luminance', unit: 'nits', log: true }),
    P('emission_color',                      'emission',     'color',  [1, 1, 1],        { min: 0, max: 1, label: 'Color' }),

    P('geometry_opacity',                    'geometry',     'float',  1.0,              { min: 0, max: 1, label: 'Opacity' }),
    P('geometry_normal',                     'geometry',     'normal', null,             { label: 'Normal map' }),
    P('geometry_coat_normal',                'geometry',     'normal', null,             { label: 'Coat normal map' }),
    P('geometry_thin_walled',                'geometry',     'bool',   false,            { label: 'Thin-walled' }),
];

export const PARAM_BY_NAME = Object.fromEntries(PARAMS.map(p => [p.name, p]));

// The parameters occupying a vec4 slot of u_mat (everything but the boolean)
export const SLOT_PARAMS = PARAMS.filter(p => p.type !== 'bool');
export const SLOT_INDEX = Object.fromEntries(SLOT_PARAMS.map((p, i) => [p.name, i]));
export const NUM_MAT_PARAMS = SLOT_PARAMS.length;
export const MAX_TEX_BINDINGS = 16;

// Parameters that can carry a texture binding (all but the boolean)
export const TEXTURABLE = new Set(SLOT_PARAMS.map(p => p.name));

export function isColorLike(p) { return p.type === 'color' || p.type === 'vector'; }

export function defaultParams()
{
    const out = {};
    for (const p of PARAMS)
        if (p.type !== 'normal')
            out[p.name] = Array.isArray(p.default) ? p.default.slice() : p.default;
    return out;
}

export function cloneParams(params)
{
    const out = {};
    for (const [k, v] of Object.entries(params))
        out[k] = Array.isArray(v) ? v.slice() : v;
    return out;
}

// GLSL #defines of the slot indices
export function glslDefines()
{
    const d = { NUM_MAT_PARAMS: NUM_MAT_PARAMS, MAX_TEX_BINDINGS: MAX_TEX_BINDINGS };
    for (const p of SLOT_PARAMS)
        d['P_' + p.name.toUpperCase()] = SLOT_INDEX[p.name];
    return d;
}

// Pack the parameter values into the Float32Array backing the u_mat uniform (4 floats per slot)
export function packParams(params, out)
{
    for (const p of SLOT_PARAMS)
    {
        const i = 4*SLOT_INDEX[p.name];
        const v = params[p.name];
        if (p.type === 'normal') { out[i] = 0; out[i + 1] = 0; out[i + 2] = 1; out[i + 3] = 0; }
        else if (Array.isArray(v)) { out[i] = v[0]; out[i + 1] = v[1]; out[i + 2] = v[2]; out[i + 3] = 0; }
        else { out[i] = v; out[i + 1] = v; out[i + 2] = v; out[i + 3] = 0; }
    }
    return out;
}

// Whether the material needs spectral (hero wavelength) rendering in the pathtracer: for its dispersion or its thin
// film; with filmOnly, for its thin film (whose colors are interference at each wavelength: a path at a single one has
// none, while without dispersion each wavelength only bends a little less or more)
export function needsSpectral(params, bindings = [], filmOnly = false)
{
    const textured = name => bindings.some(b => b.param === name);
    const disp = !filmOnly && (params.transmission_dispersion_scale > 0 || textured('transmission_dispersion_scale')) &&
                 (params.transmission_weight > 0 || textured('transmission_weight'));
    const film = params.thin_film_weight > 0 || textured('thin_film_weight');
    return disp || film;
}

// Whether the material may have null boundaries: an index-matched transmission (specular_ior = 1), which passes the
// light straight through (see closure.glsl). The pathtracer's shadow rays then go through the material (PT_PROBE in
// kernel.glsl).
export function mayHaveNullBoundaries(params, bindings = [])
{
    const textured = name => bindings.some(b => b.param === name);
    const T = params.transmission_weight > 0 || textured('transmission_weight');
    const matched = Math.abs(params.specular_ior - 1) < 1e-3 || textured('specular_ior');
    return T && matched && !params.geometry_thin_walled;
}

// The material features that a specialized pathtracer kernel compiles out when they're unused (see
// glsl/openpbr/material.glsl). A textured parameter counts as used. NULL_BOUNDARIES is the pathtracer's code for
// them (PT_NULLS in kernel.glsl), which slows a kernel down even where it's unused (a subsurface kernel by ~35%).
export const MATERIAL_FEATURES = ['COAT', 'FUZZ', 'TRANSMISSION', 'SUBSURFACE', 'THIN_FILM', 'SPECULAR_EXTRAS',
                                  'DISPERSION', 'EMISSION', 'OPACITY', 'THIN_WALLED', 'TEXTURES', 'PROCEDURAL',
                                  'NULL_BOUNDARIES'];
export const ALL_FEATURES = (1 << MATERIAL_FEATURES.length) - 1;

// The features the material uses, as a bit mask (bit i: MATERIAL_FEATURES[i])
export function materialFeatures(params, bindings = [])
{
    const textured = new Set(bindings.map(b => b.param));
    const on = name => params[name] > 0 || textured.has(name);
    const used = {
        COAT:            on('coat_weight'),
        FUZZ:            on('fuzz_weight'),
        TRANSMISSION:    on('transmission_weight'),
        SUBSURFACE:      on('subsurface_weight'),
        THIN_FILM:       on('thin_film_weight'),
        SPECULAR_EXTRAS: on('specular_haze') || on('specular_retroreflectivity') ||
                         on('specular_roughness_anisotropy') || on('coat_roughness_anisotropy'),
        DISPERSION:      on('transmission_dispersion_scale'),
        EMISSION:        on('emission_weight') && on('emission_luminance'),
        OPACITY:         params.geometry_opacity < 1 || textured.has('geometry_opacity'),
        THIN_WALLED:     !!params.geometry_thin_walled,
        TEXTURES:        bindings.length > 0,
        PROCEDURAL:      bindings.some(b => b.procedural),
        NULL_BOUNDARIES: mayHaveNullBoundaries(params, bindings),
    };
    return MATERIAL_FEATURES.reduce((mask, f, i) => used[f] ? mask | (1 << i) : mask, 0);
}

// The #defines of a kernel specialized to the given features
export function featureDefines(mask)
{
    if (mask === ALL_FEATURES) return {};
    const d = { OPENPBR_SPECIALIZE: 1 };
    MATERIAL_FEATURES.forEach((f, i) => { d['OPENPBR_' + f] = (mask >> i) & 1; });
    return d;
}
