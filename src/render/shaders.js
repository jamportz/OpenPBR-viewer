// Assembly of the GLSL programs from the shared OpenPBR library (glsl/openpbr) and the renderer-specific files.

import { glslDefines } from '../openpbr/schema.js';

import common          from '../../glsl/openpbr/common.glsl?raw';
import fresnel         from '../../glsl/openpbr/fresnel.glsl?raw';
import microfacet      from '../../glsl/openpbr/microfacet.glsl?raw';
import thin_film       from '../../glsl/openpbr/thin_film.glsl?raw';
import fuzz_diffuse    from '../../glsl/openpbr/fuzz_diffuse.glsl?raw';
import lut             from '../../glsl/openpbr/lut.glsl?raw';
import procedural      from '../../glsl/openpbr/procedural.glsl?raw';
import material        from '../../glsl/openpbr/material.glsl?raw';
import closure         from '../../glsl/openpbr/closure.glsl?raw';
import closure_sample  from '../../glsl/openpbr/closure_sample.glsl?raw';

import rng             from '../../glsl/pathtracer/rng.glsl?raw';
import bvh             from '../../glsl/pathtracer/bvh.glsl?raw';
import arealight       from '../../glsl/pathtracer/arealight.glsl?raw';
import kernel          from '../../glsl/pathtracer/kernel.glsl?raw';

import surface_vert    from '../../glsl/raster/surface.vert.glsl?raw';
import raster_common   from '../../glsl/raster/raster_common.glsl?raw';
import area_light      from '../../glsl/raster/area_light.glsl?raw';
import raster_openpbr  from '../../glsl/raster/openpbr.frag.glsl?raw';
import raster_neutral  from '../../glsl/raster/neutral.frag.glsl?raw';
import background      from '../../glsl/raster/background.frag.glsl?raw';

import fullscreen_vert from '../../glsl/util/fullscreen.vert.glsl?raw';
import display         from '../../glsl/util/display.glsl?raw';
import lut_gen         from '../../glsl/util/lut_gen.glsl?raw';
import denoise         from '../../glsl/util/denoise.glsl?raw';
import aov             from '../../glsl/util/aov.glsl?raw';

// The sources by path, for the code viewer (src/ui/code_view.js)
export const SOURCES = {
    'glsl/openpbr/common.glsl': common, 'glsl/openpbr/fresnel.glsl': fresnel, 'glsl/openpbr/microfacet.glsl': microfacet,
    'glsl/openpbr/thin_film.glsl': thin_film, 'glsl/openpbr/fuzz_diffuse.glsl': fuzz_diffuse, 'glsl/openpbr/lut.glsl': lut,
    'glsl/openpbr/procedural.glsl': procedural, 'glsl/openpbr/material.glsl': material, 'glsl/openpbr/closure.glsl': closure,
    'glsl/openpbr/closure_sample.glsl': closure_sample,
    'glsl/pathtracer/kernel.glsl': kernel, 'glsl/pathtracer/bvh.glsl': bvh, 'glsl/pathtracer/arealight.glsl': arealight,
    'glsl/pathtracer/rng.glsl': rng,
    'glsl/raster/openpbr.frag.glsl': raster_openpbr, 'glsl/raster/area_light.glsl': area_light,
    'glsl/raster/raster_common.glsl': raster_common, 'glsl/raster/surface.vert.glsl': surface_vert,
    'glsl/raster/neutral.frag.glsl': raster_neutral, 'glsl/raster/background.frag.glsl': background,
    'glsl/util/display.glsl': display, 'glsl/util/denoise.glsl': denoise, 'glsl/util/aov.glsl': aov,
    'glsl/util/lut_gen.glsl': lut_gen, 'glsl/util/fullscreen.vert.glsl': fullscreen_vert,
};

const PRECISION = `
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp usampler2D;
precision highp isampler2D;
precision highp sampler3D;
precision highp sampler2DArray;
`;

function defineBlock(defs)
{
    return Object.entries(defs).map(([k, v]) => `#define ${k} ${v}`).join('\n') + '\n';
}

const MATERIAL_DEFINES = defineBlock(glslDefines());

const THREE_LIGHTING = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <cube_uv_reflection_fragment>
`;

export const shaders = {
    pathtracer: {
        vertex: fullscreen_vert,
        fragment: PRECISION + '#define PATHTRACER\n' + MATERIAL_DEFINES +
            [common, fresnel, microfacet, thin_film, fuzz_diffuse, lut, procedural, material, closure, rng, closure_sample, bvh, aov, arealight, kernel].join('\n'),
    },
    rasterOpenPBR: {
        vertex: surface_vert,
        fragment: PRECISION + '#define RASTERIZER\n' + MATERIAL_DEFINES + THREE_LIGHTING + raster_common + area_light +
            [common, fresnel, microfacet, thin_film, fuzz_diffuse, lut, procedural, material, closure, raster_openpbr].join('\n'),
    },
    rasterNeutral: {
        vertex: surface_vert,
        fragment: PRECISION + THREE_LIGHTING + raster_common + area_light + raster_neutral,
    },
    background: {
        vertex: fullscreen_vert,
        fragment: PRECISION + '#include <common>\n' + background,
    },
    display: {
        vertex: fullscreen_vert,
        fragment: PRECISION + display,
    },
    denoise: {
        vertex: fullscreen_vert,
        fragment: PRECISION + aov + denoise,
    },
    lutGen: {
        vertex: fullscreen_vert,
        fragment: PRECISION + [common, fresnel, microfacet, lut, lut_gen].join('\n'),
    },
};
