"""Build the textured material library (public/materials/textured): 2K maps processed from CC0 scans (Poly Haven,
ambientCG) and procedural maps, an OpenPBR MaterialX document per material, index.json and NOTICE.md.

    python tools/texlib/build.py <raw_dir> [--fetch] [id,id,...]

<raw_dir> holds the source texture sets (ph_<asset>/ and acg_<asset>/, 2K JPEG); --fetch downloads the missing ones
(about 1 GB for all of them). With ids, only those materials are rebuilt and the other index entries are kept. Needs
Python 3 with numpy and Pillow. The thumbnails (<id>/thumb.jpg) are renders from the viewer's pathtracer, and are kept.

Each material is a function that returns (params, maps): params are the OpenPBR constants, and maps are
{param: (array, kind[, tiling[, normal_scale[, resolution]]])}, kind being 'color' (linear RGB, written as sRGB),
'gray' or 'normal' (tangent space, OpenGL convention). A textured parameter's constant multiplies the texture.
"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)  # (core.py, next to this script)
import numpy as np
import core
from core import (color, gray, normal, ph, acg, lum, remap, normalize01, rot90, rot90_normal, blend_normals, blur,
                  tile_noise, flakes_normal, metal, N)

ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
if not ARGS: sys.exit(__doc__)
RAW, OUT = ARGS[0], os.path.join(ROOT, 'public', 'materials', 'textured')
FETCH = '--fetch' in sys.argv
ONLY = set(ARGS[1].split(',')) if len(ARGS) > 1 else None
core.RAW = RAW
core.TYPES = core.schema_types(os.path.join(ROOT, 'src', 'openpbr', 'schema.js'))

PH_URL = lambda a: f'https://polyhaven.com/a/{a}'
ACG_URL = lambda a: f'https://ambientcg.com/view?id={a}'
def PH(a): return ('Poly Haven', a, PH_URL(a))
def ACG(a): return ('ambientCG', a, ACG_URL(a))

MATS = []
def mat(id, name, cat, credits, tiling=1.0, blurb=''):
    """A material: id (its folder), name, library category, source texture sets, tiling (repeats per UV unit; on the
    shader ball one UV unit is about 25 cm) and a note on what of the model it shows (the library's tooltip)."""
    def deco(fn):
        MATS.append(dict(id=id, name=name, cat=cat, credits=credits, tiling=tiling, fn=fn, blurb=blurb)); return fn
    return deco

# (an array given for several parameters, the same object, is written once)

def ao_bake(c, ao, s=1.0):
    return c*np.power(np.clip(ao, 0, 1), s)[..., None]

def albedo(c, target, sat=1.0):
    """a color map scaled to a mean luminance (a plausible albedo for the material), optionally desaturated"""
    l = lum(c)[..., None]
    c = l + sat*(c - l)
    return np.clip(c*(target/max(float(np.mean(lum(c))), 1e-4)), 0, 1).astype(np.float32)

def fuzz_from(c, k=1.0, sat=1.0):
    """fuzz color from a fabric's color: the fibers' own color, a little lighter and less saturated"""
    l = lum(c)[..., None]
    return np.clip((l + sat*(c - l))*k, 0, 1)

STEEL_F0, STEEL_TINT = metal('Fe')
GOLD_F0, GOLD_TINT = metal('Au')
CU_F0, CU_TINT = metal('Cu')
AL_F0, AL_TINT = metal('Al')
BRASS_F0, BRASS_TINT = metal('CuZn')
TI_F0, TI_TINT = core.F0['Ti'], STEEL_TINT
ZN_F0 = core.F0['Zn']
AG_F0, AG_TINT = metal('Ag')

def match_mean(c, rgb):
    """a color map with its mean scaled per channel to a target color (corrects a scan's color cast, keeps its variation)"""
    return np.clip(c*(np.array(rgb, np.float32)/np.maximum(np.mean(c, axis=(0, 1)), 1e-4)), 0, 1).astype(np.float32)

# =========================================================================================== metals
@mat('brushed_stainless', 'Brushed Stainless Steel', 'Metals', [ACG('Metal009')], tiling=1.5,
     blurb='Anisotropic GGX (the grain along v), F82 tint of iron')
def _():
    c = color(acg('Metal009', 'Color')); r = gray(acg('Metal009', 'Roughness')); n = normal(acg('Metal009', 'NormalGL'))
    # the grain runs along u in the scan: turn it to run along v, so the rougher tangent direction is across it
    c, r, n = rot90(c), rot90(r), rot90_normal(n)
    var = np.clip(lum(c)/np.mean(lum(c)), 0.85, 1.12)[..., None]
    base = np.array(STEEL_F0, np.float32)*var
    return dict(base_metalness=1.0, specular_color=STEEL_TINT, specular_roughness_anisotropy=0.85), \
           dict(base_color=(base, 'color'), specular_roughness=(remap(normalize01(r), 0.22, 0.34), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('heat_tinted_titanium', 'Heat-Tinted Titanium', 'Metals', [ACG('Metal011')], tiling=1.5,
     blurb='Thin film: a titanium oxide layer (IOR 2.4) of varying thickness, over brushed titanium')
def _():
    c = color(acg('Metal011', 'Color')); r = gray(acg('Metal011', 'Roughness')); n = normal(acg('Metal011', 'NormalGL'))
    c, r, n = rot90(c), rot90(r), rot90_normal(n)
    var = np.clip(lum(c)/np.mean(lum(c)), 0.9, 1.08)[..., None]
    base = np.array(TI_F0, np.float32)*var
    t = tile_noise(N, 2, 7, octaves=3, persistence=0.45)
    t = normalize01(t, 0.5, 99.5)
    thick = remap(t, 0.12, 1.0)  # x 0.16 um: 20-160 nm of TiO2, straw to deep blue
    return dict(base_metalness=1.0, specular_color=TI_TINT, specular_roughness_anisotropy=0.7, thin_film_weight=1.0,
                thin_film_ior=2.4, thin_film_thickness=0.16), \
           dict(base_color=(base, 'color'), specular_roughness=(remap(normalize01(r), 0.18, 0.28), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0), thin_film_thickness=(thick, 'gray', 1.0))

@mat('polished_gold', 'Polished Gold (fingerprints)', 'Metals', [ACG('Fingerprints002')], tiling=1.5,
     blurb='Gold F0 and F82 tint from its complex IOR; fingerprints in the roughness')
def _():
    fp = gray(acg('Fingerprints002', 'Opacity'))
    rough = 0.06 + 0.22*np.power(normalize01(fp, 1, 99.8), 1.2)
    return dict(base_metalness=1.0, base_color=GOLD_F0, specular_color=GOLD_TINT), \
           dict(specular_roughness=(rough.astype(np.float32), 'gray'))

@mat('worn_brass', 'Worn Brass', 'Metals', [ACG('Metal048C')], tiling=1.5, blurb='Brass F82 tint; tarnish spots')
def _():
    c = color(acg('Metal048C', 'Color')); r = gray(acg('Metal048C', 'Roughness')); m = gray(acg('Metal048C', 'Metalness'))
    # the scan's color is the brass F0 with tarnish: keep its variation around measured brass
    l = lum(c)[..., None]
    base = np.clip(c/np.mean(c, axis=(0, 1))*np.array(BRASS_F0, np.float32), 0, 1)
    return dict(specular_color=BRASS_TINT), \
           dict(base_color=(base, 'color'), base_metalness=(m, 'gray'), specular_roughness=(remap(r, 0.12, 0.55), 'gray'))

@mat('hammered_copper', 'Hammered Copper', 'Metals', [ACG('Metal051A'), ACG('Smear002')], tiling=2.5,
     blurb='Copper F0 and F82 tint; hammer facets; handling smears in the roughness')
def _():
    n = normal(acg('Metal051A', 'NormalGL'))
    sm = normalize01(gray(acg('Smear002', 'Roughness')), 1, 99.5)
    rough = 0.12 + 0.2*sm
    tarn = tile_noise(N, 3, 11)
    base = np.array(CU_F0, np.float32)[None, None, :]*(0.8 + 0.25*tarn[..., None])*np.array([1.0, 0.93, 0.85], np.float32)
    return dict(base_metalness=1.0, specular_color=CU_TINT), \
           dict(base_color=(np.clip(base, 0, 1).astype(np.float32), 'color'), specular_roughness=(rough.astype(np.float32), 'gray'),
                geometry_normal=(n, 'normal', None, 1.3))

@mat('verdigris_copper', 'Verdigris Copper', 'Metals', [ACG('Metal058C')], tiling=1.2,
     blurb='Copper with a dielectric, rough patina (metalness mask)')
def _():
    c = color(acg('Metal058C', 'Color')); r = gray(acg('Metal058C', 'Roughness')); m = gray(acg('Metal058C', 'Metalness'))
    n = normal(acg('Metal058C', 'NormalGL'))
    m = np.clip((m - 0.1)/0.8, 0, 1)
    return dict(specular_color=CU_TINT, base_diffuse_roughness=0.8), \
           dict(base_color=(c, 'color'), base_metalness=(m, 'gray'), specular_roughness=(remap(r, 0.25, 0.75), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('rusty_steel', 'Rusty Steel', 'Metals', [PH('rusty_metal_04')], tiling=1.0,
     blurb='Scanned: bare steel (metalness from the scan) and iron oxide, a rough dielectric')
def _():
    c = color(ph('rusty_metal_04', 'Diffuse')); r = gray(ph('rusty_metal_04', 'Rough')); n = normal(ph('rusty_metal_04', 'nor_gl'))
    m = gray(ph('rusty_metal_04', 'Metal')); ao = gray(ph('rusty_metal_04', 'AO'))
    m = np.clip((m - 0.15)/0.7, 0, 1)
    # bare steel: the measured iron F0, with the scan's brightness variation
    l = lum(c); var = np.clip(l/np.maximum(np.mean(l[m > 0.5]) if np.any(m > 0.5) else 1, 1e-3), 0.6, 1.2)
    steel = np.array(STEEL_F0, np.float32)*var[..., None]
    base = c*(1 - m[..., None]) + steel*m[..., None]
    # the bare steel is worn smooth (it shows blurred reflections, as metal does); the oxide is rough
    rough = remap(r, 0.22, 0.5)*m + remap(r, 0.6, 0.95)*(1 - m)
    return dict(base_diffuse_roughness=0.8, specular_color=STEEL_TINT), \
           dict(base_color=(ao_bake(base, ao, 1.0), 'color'), base_metalness=(m, 'gray'), specular_roughness=(rough, 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('rusted_paint', 'Rusted Green Paint', 'Metals', [PH('green_metal_rust')], tiling=0.6, blurb='Chipped paint over rusting steel')
def _():
    c = color(ph('green_metal_rust', 'Diffuse')); r = gray(ph('green_metal_rust', 'Rough')); n = normal(ph('green_metal_rust', 'nor_gl'))
    ao = gray(ph('green_metal_rust', 'AO'))
    return dict(base_diffuse_roughness=0.6, specular_ior=1.5), \
           dict(base_color=(ao_bake(c, ao, 0.4)*1.25, 'color'), specular_roughness=(remap(r, 0.3, 0.85), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('yellow_paint', 'Scratched Yellow Paint', 'Metals', [ACG('PaintedMetal001')], tiling=1.0,
     blurb='Enamel over steel, scratched through to the bare metal (a metalness mask: the iron F0 and F82 tint there only)')
def _():
    c = color(acg('PaintedMetal001', 'Color')); r = gray(acg('PaintedMetal001', 'Roughness')); n = normal(acg('PaintedMetal001', 'NormalGL'))
    m = np.clip((gray(acg('PaintedMetal001', 'Metalness')) - 0.2)/0.6, 0, 1)
    # the scratches: measured iron, with the scan's brightness variation; the paint keeps the scan's color
    l = lum(c); var = np.clip(l/max(float(np.mean(l[m > 0.5])), 1e-3), 0.8, 1.15)
    base = c*(1 - m[..., None]) + np.array(STEEL_F0, np.float32)*var[..., None]*m[..., None]
    # semi-gloss enamel; the scratched steel is abraded (rougher than polished). The F82 tint is the steel's alone
    # (a constant specular_color would dim the paint's dielectric reflection too)
    rough = remap(normalize01(r), 0.22, 0.38)*(1 - m) + 0.3*m
    spec = (1 - m[..., None]) + np.array(STEEL_TINT, np.float32)*m[..., None]
    return dict(base_diffuse_roughness=0.3, specular_ior=1.5), \
           dict(base_color=(base.astype(np.float32), 'color'), base_metalness=(m.astype(np.float32), 'gray'),
                specular_roughness=(rough.astype(np.float32), 'gray'), specular_color=(spec.astype(np.float32), 'color'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('galvanized_steel', 'Galvanized Steel', 'Metals', [ACG('Metal038')], tiling=1.5, blurb='Zinc spangle crystals (roughness and color per grain)')
def _():
    c = color(acg('Metal038', 'Color')); r = gray(acg('Metal038', 'Roughness')); m = gray(acg('Metal038', 'Metalness'))
    n = normal(acg('Metal038', 'NormalGL'))
    base = np.clip(c/np.mean(c, axis=(0, 1))*np.array(ZN_F0, np.float32)*0.92, 0, 1)
    return dict(specular_color=STEEL_TINT), \
           dict(base_color=(base, 'color'), base_metalness=(m, 'gray'), specular_roughness=(remap(normalize01(r), 0.15, 0.45), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('gold_foil', 'Crumpled Gold Foil', 'Metals', [ACG('Foil002')], tiling=1.0, blurb='Gold over a crumpled normal map')
def _():
    n = normal(acg('Foil002', 'NormalGL')); r = gray(acg('Foil002', 'Roughness'))
    return dict(base_metalness=1.0, base_color=GOLD_F0, specular_color=GOLD_TINT), \
           dict(specular_roughness=(remap(normalize01(r), 0.04, 0.14), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

@mat('chainmail', 'Chainmail', 'Metals', [ACG('Chainmail004')], tiling=2.0, blurb='Cutout (geometry_opacity) steel rings')
def _():
    c = color(acg('Chainmail004', 'Color')); r = gray(acg('Chainmail004', 'Roughness')); n = normal(acg('Chainmail004', 'NormalGL'))
    o = gray(acg('Chainmail004', 'Opacity'))
    solid = o > 0.5
    base = np.clip(c/np.mean(c[solid], axis=0)*np.array(STEEL_F0, np.float32), 0, 1)
    return dict(base_metalness=1.0, specular_color=STEEL_TINT), \
           dict(base_color=(base, 'color'), specular_roughness=(remap(r, 0.15, 0.55), 'gray'), geometry_normal=(n, 'normal', None, 1.0),
                geometry_opacity=((o > 0.5).astype(np.float32), 'gray'))

@mat('scratched_aluminium', 'Scratched Aluminium', 'Metals', [ACG('Scratches002')], tiling=3.0,
     blurb='Aluminium F0 and F82 tint; scratches in the roughness and normal')
def _():
    s = gray(acg('Scratches002', 'Opacity')); n = normal(acg('Scratches002', 'NormalGL'))
    rough = 0.12 + 0.3*np.clip(s*1.5, 0, 1)
    return dict(base_metalness=1.0, base_color=AL_F0, specular_color=AL_TINT), \
           dict(specular_roughness=(rough.astype(np.float32), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

@mat('anodized_aluminium', 'Blue Anodized Aluminium', 'Metals', [ACG('Metal009')], tiling=1.5,
     blurb='Dyed oxide layer: a blue coat (coat_color, IOR 1.65) on brushed aluminium, following its grain (coat normal)')
def _():
    c = color(acg('Metal009', 'Color')); r = gray(acg('Metal009', 'Roughness')); n = normal(acg('Metal009', 'NormalGL'))
    c, r, n = rot90(c), rot90(r), rot90_normal(n)
    var = np.clip(lum(c)/np.mean(lum(c)), 0.9, 1.08)[..., None]
    base = np.array(AL_F0, np.float32)*var
    return dict(base_metalness=1.0, specular_color=AL_TINT, specular_roughness_anisotropy=0.6, coat_weight=1.0,
                coat_color=[0.05, 0.17, 0.62], coat_roughness=0.22, coat_ior=1.65), \
           dict(base_color=(base, 'color'), specular_roughness=(remap(normalize01(r), 0.2, 0.32), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0), geometry_coat_normal=(n, 'normal', None, 1.0))

@mat('polished_silver', 'Hand-Polished Silver', 'Metals', [ACG('Smear002')], tiling=1.0,
     blurb='Specular haze: a sharp highlight with a halo from the polishing swirls (haze from the smears)')
def _():
    sm = normalize01(gray(acg('Smear002', 'Roughness')), 1, 99.5)
    return dict(base_metalness=1.0, base_color=AG_F0, specular_color=AG_TINT, specular_roughness=0.035, specular_haze_spread=0.2), \
           dict(specular_haze=((0.12 + 0.6*np.power(sm, 1.2)).astype(np.float32), 'gray'))

# =========================================================================================== wood
@mat('lacquered_walnut', 'Lacquered Walnut', 'Wood', [PH('walnut_veneer')], tiling=0.7,
     blurb='A glossy coat (IOR 1.5) over the wood; the pores show in the base roughness')
def _():
    c = color(ph('walnut_veneer', 'Diffuse')); r = gray(ph('walnut_veneer', 'Rough')); n = normal(ph('walnut_veneer', 'nor_gl'))
    return dict(coat_weight=1.0, coat_roughness=0.03, coat_ior=1.5, base_diffuse_roughness=0.3), \
           dict(base_color=(c*0.9, 'color'), specular_roughness=(remap(r, 0.3, 0.6), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

@mat('oiled_oak', 'Oiled Oak', 'Wood', [PH('oak_veneer_01')], tiling=0.7, blurb='A thin, satin oil film (coat) over open-grain oak')
def _():
    c = color(ph('oak_veneer_01', 'Diffuse')); r = gray(ph('oak_veneer_01', 'Rough')); n = normal(ph('oak_veneer_01', 'nor_gl'))
    return dict(coat_weight=0.6, coat_roughness=0.25, coat_ior=1.48, base_diffuse_roughness=0.4), \
           dict(base_color=(c*0.85, 'color'), specular_roughness=(remap(r, 0.35, 0.7), 'gray'), geometry_normal=(n, 'normal', None, 1.5))

@mat('french_polished_rosewood', 'French-Polished Rosewood', 'Wood', [PH('rosewood_veneer_02')], tiling=0.7,
     blurb='Shellac: an amber coat (coat_color) of IOR 1.52')
def _():
    c = color(ph('rosewood_veneer_02', 'Diffuse')); r = gray(ph('rosewood_veneer_02', 'Rough')); n = normal(ph('rosewood_veneer_02', 'nor_gl'))
    return dict(coat_weight=1.0, coat_roughness=0.02, coat_ior=1.52, coat_color=[0.92, 0.78, 0.55], base_diffuse_roughness=0.3), \
           dict(base_color=(c, 'color'), specular_roughness=(remap(r, 0.3, 0.55), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

@mat('varnished_teak', 'Varnished Teak', 'Wood', [PH('teak_veneer')], tiling=0.7,
     blurb='Satin marine varnish: a warm-tinted coat (coat_color) of roughness 0.12')
def _():
    c = color(ph('teak_veneer', 'Diffuse')); r = gray(ph('teak_veneer', 'Rough')); n = normal(ph('teak_veneer', 'nor_gl'))
    return dict(coat_weight=1.0, coat_roughness=0.12, coat_ior=1.5, coat_color=[0.96, 0.88, 0.74], base_diffuse_roughness=0.4), \
           dict(base_color=(c*0.9, 'color'), specular_roughness=(remap(r, 0.35, 0.6), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

@mat('raw_plywood', 'Raw Plywood', 'Wood', [PH('plywood')], tiling=1.0, blurb='Unfinished: rough, matte (diffuse roughness 0.5)')
def _():
    c = color(ph('plywood', 'Diffuse')); r = gray(ph('plywood', 'Rough')); n = normal(ph('plywood', 'nor_gl')); ao = gray(ph('plywood', 'AO'))
    return dict(base_diffuse_roughness=0.5), \
           dict(base_color=(ao_bake(c, ao, 0.6), 'color'), specular_roughness=(remap(r, 0.5, 0.85), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('weathered_wood', 'Weathered Wood', 'Wood', [ACG('Wood062')], tiling=1.0, blurb='Sun-bleached, eroded grain')
def _():
    c = color(acg('Wood062', 'Color')); r = gray(acg('Wood062', 'Roughness')); n = normal(acg('Wood062', 'NormalGL'))
    ao = gray(acg('Wood062', 'AmbientOcclusion'))
    return dict(base_diffuse_roughness=0.6), \
           dict(base_color=(albedo(ao_bake(c, ao, 0.5), 0.22, sat=0.6), 'color'), specular_roughness=(remap(r, 0.55, 0.9), 'gray'),
                geometry_normal=(n, 'normal', None, 1.8))

@mat('cork', 'Cork', 'Wood', [ACG('Cork004')], tiling=1.5, blurb='Agglomerated cork granules')
def _():
    c = color(acg('Cork004', 'Color')); r = gray(acg('Cork004', 'Roughness')); n = normal(acg('Cork004', 'NormalGL'))
    d = gray(acg('Cork004', 'Displacement'))
    cav = np.clip(1.0 - 1.5*np.maximum(blur(d, 6) - d, 0), 0.4, 1)
    return dict(base_diffuse_roughness=0.7), \
           dict(base_color=(ao_bake(c, cav, 1.0), 'color'), specular_roughness=(remap(r, 0.55, 0.9), 'gray'),
                geometry_normal=(n, 'normal', None, 2.5))

@mat('pine_bark', 'Pine Bark', 'Wood', [PH('pine_bark')], tiling=1.2, blurb='Deep relief: normal map and cavity occlusion')
def _():
    c = color(ph('pine_bark', 'Diffuse')); r = gray(ph('pine_bark', 'Rough')); n = normal(ph('pine_bark', 'nor_gl')); ao = gray(ph('pine_bark', 'AO'))
    return dict(base_diffuse_roughness=0.8), \
           dict(base_color=(ao_bake(c, ao, 1.6), 'color'), specular_roughness=(remap(r, 0.6, 0.95), 'gray'),
                geometry_normal=(n, 'normal', None, 2.5))

@mat('wicker', 'Wicker', 'Wood', [ACG('Wicker009A')], tiling=2.0, blurb='Woven cane with cutout gaps (geometry_opacity)')
def _():
    c = color(acg('Wicker009A', 'Color')); r = gray(acg('Wicker009A', 'Roughness')); n = normal(acg('Wicker009A', 'NormalGL'))
    ao = gray(acg('Wicker009A', 'AmbientOcclusion')); o = gray(acg('Wicker009A', 'Opacity'))
    return dict(base_diffuse_roughness=0.4, coat_weight=0.4, coat_roughness=0.3), \
           dict(base_color=(ao_bake(c, ao, 1.5), 'color'), specular_roughness=(remap(r, 0.35, 0.7), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0), geometry_opacity=((o > 0.5).astype(np.float32), 'gray'))

@mat('worn_painted_wood', 'Worn Painted Wood', 'Wood', [ACG('PaintedWood007B')], tiling=1.0, blurb='Paint worn through to the grain')
def _():
    c = color(acg('PaintedWood007B', 'Color')); r = gray(acg('PaintedWood007B', 'Roughness')); n = normal(acg('PaintedWood007B', 'NormalGL'))
    ao = gray(acg('PaintedWood007B', 'AmbientOcclusion'))
    return dict(base_diffuse_roughness=0.5), \
           dict(base_color=(ao_bake(c, ao, 1.0), 'color'), specular_roughness=(remap(r, 0.35, 0.85), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

# =========================================================================================== stone
@mat('carrara_marble', 'Carrara Marble', 'Stone', [ACG('Marble012')], tiling=0.8,
     blurb='Subsurface scattering (calcite, IOR 1.57), polished')
def _():
    c = color(acg('Marble012', 'Color')); r = gray(acg('Marble012', 'Roughness'))
    c = np.clip(c/np.percentile(lum(c), 90)*0.88, 0, 1)
    return dict(subsurface_weight=1.0, subsurface_radius=0.4, subsurface_radius_scale=[1.0, 0.95, 0.85], specular_ior=1.57,
                base_color=[0.85, 0.85, 0.85]), \
           dict(subsurface_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.03, 0.12), 'gray'))

@mat('nero_marquina', 'Nero Marquina Marble', 'Stone', [ACG('Marble016')], tiling=0.8, blurb='Polished black marble, calcite veins')
def _():
    c = color(acg('Marble016', 'Color')); r = gray(acg('Marble016', 'Roughness'))
    return dict(specular_ior=1.57), \
           dict(base_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.03, 0.12), 'gray'))

@mat('honey_onyx', 'Honey Onyx', 'Stone', [ACG('Onyx007')], tiling=0.6,
     blurb='Translucent banded calcite: long, red-shifted subsurface radius')
def _():
    c = color(acg('Onyx007', 'Color')); r = gray(acg('Onyx007', 'Roughness'))
    return dict(subsurface_weight=1.0, subsurface_radius=1.5, subsurface_radius_scale=[1.0, 0.6, 0.3], specular_ior=1.57,
                base_color=[0.8, 0.6, 0.35]), \
           dict(subsurface_color=(np.clip(c*1.1, 0, 1), 'color'), specular_roughness=(remap(normalize01(r), 0.02, 0.08), 'gray'))

@mat('polished_granite', 'Polished Grey Granite', 'Stone', [ACG('Granite002A')], tiling=1.0,
     blurb='Quartz, feldspar and biotite grains, polished; pits at the grain boundaries are rougher')
def _():
    c = color(acg('Granite002A', 'Color')); r = gray(acg('Granite002A', 'Roughness'))
    return dict(specular_ior=1.54), dict(base_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.03, 0.2), 'gray'))

@mat('red_granite', 'Polished Red Granite', 'Stone', [ACG('Granite006A')], tiling=1.0, blurb='Pink feldspar and dark mica, polished')
def _():
    c = color(acg('Granite006A', 'Color')); r = gray(acg('Granite006A', 'Roughness'))
    return dict(specular_ior=1.54), dict(base_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.03, 0.2), 'gray'))

@mat('terrazzo', 'Terrazzo', 'Stone', [ACG('Terrazzo009')], tiling=2.0, blurb='Marble and glass chips in cement, polished')
def _():
    c = color(acg('Terrazzo009', 'Color')); r = gray(acg('Terrazzo009', 'Roughness'))
    return dict(specular_ior=1.5, base_diffuse_roughness=0.3), \
           dict(base_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.06, 0.3), 'gray'))

@mat('travertine', 'Honed Travertine', 'Stone', [ACG('Travertine004')], tiling=0.8, blurb='Banded limestone, honed (satin)')
def _():
    c = color(acg('Travertine004', 'Color'))
    rough = remap(tile_noise(N, 4, 21), 0.25, 0.4)
    return dict(specular_ior=1.55, base_diffuse_roughness=0.4, subsurface_weight=0.3, subsurface_radius=0.2), \
           dict(base_color=(c, 'color'), subsurface_color=(c, 'color'), specular_roughness=(rough, 'gray'))

@mat('worn_concrete', 'Worn Concrete', 'Stone', [PH('concrete_floor_worn_001')], tiling=1.0, blurb='Rough cement (diffuse roughness 0.8)')
def _():
    c = color(ph('concrete_floor_worn_001', 'Diffuse')); r = gray(ph('concrete_floor_worn_001', 'Rough'))
    n = normal(ph('concrete_floor_worn_001', 'nor_gl')); ao = gray(ph('concrete_floor_worn_001', 'AO'))
    return dict(base_diffuse_roughness=0.8), \
           dict(base_color=(albedo(ao_bake(c, ao, 1.0), 0.25), 'color'), specular_roughness=(remap(r, 0.45, 0.9), 'gray'),
                geometry_normal=(n, 'normal', None, 2.0))

@mat('lime_plaster', 'Lime Plaster', 'Stone', [ACG('Plaster003')], tiling=0.8,
     blurb='Trowelled lime: white and very matte (diffuse roughness 1 flattens the shading)')
def _():
    c = color(acg('Plaster003', 'Color')); r = gray(acg('Plaster003', 'Roughness')); n = normal(acg('Plaster003', 'NormalGL'))
    m = np.mean(c, axis=(0, 1))
    c = m + 0.45*(c - m)  # (a trowelled finish: softer speckle than the scan)
    return dict(base_diffuse_roughness=1.0, specular_ior=1.5), \
           dict(base_color=(albedo(c, 0.72), 'color'), specular_roughness=(remap(r, 0.5, 0.9), 'gray', None, None, 1024),
                geometry_normal=(n, 'normal', None, 0.8))

@mat('chipped_plaster', 'Chipped Painted Plaster', 'Stone', [ACG('PaintedPlaster013')], tiling=1.0, blurb='Paint flaking off plaster and brick')
def _():
    c = color(acg('PaintedPlaster013', 'Color')); r = gray(acg('PaintedPlaster013', 'Roughness')); n = normal(acg('PaintedPlaster013', 'NormalGL'))
    ao = gray(acg('PaintedPlaster013', 'AmbientOcclusion'))
    return dict(base_diffuse_roughness=1.0), \
           dict(base_color=(ao_bake(c, ao, 1.0), 'color'), specular_roughness=(remap(r, 0.45, 0.9), 'gray'),
                geometry_normal=(n, 'normal', None, 1.3))

@mat('sandstone', 'Weathered Sandstone', 'Stone', [PH('worn_rock_natural_01')], tiling=0.8, blurb='Very rough (diffuse roughness 1)')
def _():
    c = color(ph('worn_rock_natural_01', 'Diffuse')); r = gray(ph('worn_rock_natural_01', 'Rough'))
    n = normal(ph('worn_rock_natural_01', 'nor_gl')); ao = gray(ph('worn_rock_natural_01', 'AO'))
    return dict(base_diffuse_roughness=1.0), \
           dict(base_color=(match_mean(ao_bake(c, ao, 1.5), [0.36, 0.25, 0.14]), 'color'), specular_roughness=(remap(r, 0.7, 1.0), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('sculpting_clay', 'Sculpting Clay', 'Stone', [ACG('Clay006')], tiling=1.2, blurb='Oil-based clay with tool marks: soft subsurface scattering')
def _():
    c = color(acg('Clay006', 'Color')); r = gray(acg('Clay006', 'Roughness')); n = normal(acg('Clay006', 'NormalGL'))
    return dict(subsurface_weight=0.5, subsurface_radius=0.15, subsurface_radius_scale=[1.0, 0.6, 0.4], base_diffuse_roughness=0.5), \
           dict(base_color=(c, 'color'), subsurface_color=(c, 'color'), specular_roughness=(remap(r, 0.35, 0.6), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('lava', 'Cooling Lava', 'Stone', [], tiling=1.0,
     blurb='Procedural: a black basalt crust broken into plates, molten rock glowing in the cracks as a blackbody '
           '(1000-1450 K, emission in nits), its heat reddening the crust along them')
def _():
    # The crust: plates (a Voronoi diagram, its borders bent at two scales), split by cracks from hairlines to
    # channels a few millimeters wide, where the molten rock shows; in the wider ones, darker skin floats on the melt.
    # Within the plates, a second, finer network of hairline cracks glows dull red. The melt glows as a blackbody at its
    # temperature (hotter where the crack is wider: the interior is exposed), and its heat reaches into the crust along
    # the cracks (a rim that glows dull red and fades). The emission is physical: core.blackbody gives the luminance
    # in nits; 8-bit sRGB keeps it down to ~1000 K, where the glow fades out. (One tile is 25 cm: plates ~2 cm.)
    cells = 14
    warp = lambda f1, f2, s: (tile_noise(N, f1, s) - 0.5)*0.8 + (tile_noise(N, f2, s + 1) - 0.5)*0.3
    f1, f2, idx = core.voronoi(N, cells, 7, (warp(6, 28, 11), warp(6, 28, 13)))
    d = 0.5*(f2 - f1)                                       # distance to the plate's border, in cell units (146 px)
    opening = np.clip((tile_noise(N, 6, 15, octaves=3) - 0.42)/0.25, 0, 1)
    w = 0.009 + 0.05*opening**2                             # half-width of the crack: 1.3 to 8.6 px (0.15 to 1 mm)
    molten = np.clip(1.0 - d/w, 0, 1)
    molten = molten*molten*(3 - 2*molten)
    skin = np.clip((tile_noise(N, 48, 16, octaves=3) - 0.5)/0.15, 0, 1)*opening   # (darker skin on the wide melt)
    T_crack = 1150.0 + 300.0*opening - 220.0*skin           # K
    # the hairline network inside the plates: dimmer (cooler, narrower), where a mask lets it through
    g1, g2, _ = core.voronoi(N, 44, 8, (warp(12, 48, 17), warp(12, 48, 19)))
    d2 = 0.5*(g2 - g1)*(cells/44)                           # (in the plates' cell units)
    hair_on = np.clip((tile_noise(N, 10, 21, octaves=2) - 0.45)/0.15, 0, 1)*np.clip((d - 3*w)/0.05, 0, 1)
    hair = np.clip(1.0 - d2/0.012, 0, 1)*hair_on
    T_hair = 1050.0 + 150.0*hair_on
    # the heat in the crust: T falls from the crack's to ambient over the rim (0.3-0.8 mm)
    rim = 0.03*(0.6 + 0.8*tile_noise(N, 20, 22, octaves=2))
    T = 300.0 + (T_crack - 300.0)*np.exp(-np.maximum(d - w, 0)/rim)
    T = np.maximum(T, 300.0 + (T_hair - 300.0)*np.exp(-np.maximum(d2 - 0.006, 0)/0.01)*hair_on)
    T_REF = 1450.0
    Ts = np.arange(300.0, T_REF + 1.0, 1.0)
    bb = core.blackbody(Ts)                                 # (tabulated: 1 K steps)
    em = np.stack([np.interp(T, Ts, bb[:, c]) for c in range(3)], axis=-1).astype(np.float32)
    ref = bb[-1]
    em_map = np.clip(em/ref.max(), 0, 1)
    nits = float(ref.max())                                 # (emission_luminance x the map's luminance = nits)

    # crust relief: gently domed plates with lifted edges, ropy wrinkles (ridged noise at two scales), vesicles
    # (pits), fine grit; the cracks are trenches, the melt in them low and smooth
    plate = np.clip(d/0.3, 0, 1); plate = plate*plate*(3 - 2*plate)
    pid = np.random.default_rng(17).random(cells*cells).astype(np.float32)[idx]  # a random value per plate
    ridge = lambda f, sd: 1 - np.abs(2*tile_noise(N, f, sd, octaves=3) - 1)
    wr = 0.6*ridge(20, 23) + 0.4*ridge(56, 24)
    pits = np.clip((tile_noise(N, 160, 25, octaves=2) - 0.6)/0.12, 0, 1)
    grit = tile_noise(N, 400, 26, octaves=2)
    lip = np.exp(-np.maximum(d - w, 0)/0.04)*(1 - molten)    # (the plates' edges, curled up a little)
    h = 0.35*plate + 0.30*wr + 0.12*lip - 0.18*pits + 0.05*grit - 0.35*molten - 0.08*hair
    n = core.height_normal(blur(h, 0.8), 36.0)

    # color: black basalt (albedo ~0.03-0.05), a little brown; some plates oxidized reddish-brown; the pits darker;
    # the melt and its skin dark red-brown (its look is the emission)
    l = (0.028 + 0.02*pid + 0.012*wr)*(1 - 0.4*pits)
    ox = np.clip((pid - 0.75)/0.25, 0, 1)*tile_noise(N, 12, 27, octaves=3)
    crust = np.stack([l*(1.08 + 0.9*ox), l*(1.0 + 0.25*ox), l*(0.95 - 0.1*ox)], axis=-1)
    melt = np.array([0.09, 0.03, 0.015], np.float32)
    base = crust*(1 - molten[..., None]) + melt*molten[..., None]
    # roughness: rough crust, glassy (fresh) along the cracks and on the wrinkles' crests; the melt a smooth liquid
    fresh = np.exp(-np.maximum(d - w, 0)/0.08)
    rough = np.clip(0.8 - 0.25*fresh - 0.15*wr + 0.1*grit + 0.1*pits, 0.3, 0.95)*(1 - molten) + 0.15*molten
    return dict(emission_weight=1.0, emission_luminance=round(nits, -1), base_diffuse_roughness=0.8, specular_ior=1.55), \
           dict(base_color=(np.clip(base, 0, 1).astype(np.float32), 'color'), emission_color=(em_map, 'color'),
                specular_roughness=(rough.astype(np.float32), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

# =========================================================================================== nature
@mat('snow', 'Snow', 'Nature', [], tiling=1.0,
     blurb='Procedural: granular snow, grains of ice (IOR 1.31) about half a millimeter across, a few of them smooth '
           'crystal faces that glint; light diffuses centimeters deep (subsurface: a mean free path of 5 mm), the reds '
           'less deep (ice absorbs them: the albedo is a little blue)')
def _():
    # (procedural: the scanned snow surfaces vary over meters and are featureless at the scale of an object)
    # The grains: facets of random tilt in cells of 0.5 mm (4 texels at 25 cm per tile), over gentle undulations. Most
    # are rough (sintered, frosted ice); about one in eight is a smooth crystal face, and those glint, sparsely, as
    # snow sparkles in the sun
    fn, rv = core.flakes(N, 4, 0.5, 31)
    und = core.height_normal(blur(tile_noise(N, 6, 32, octaves=4), 3.0), 60.0)
    n = blend_normals(und, fn)
    rough = np.where(rv > 0.88, 0.03 + 0.4*(rv - 0.88), 0.45 + 0.2*rv).astype(np.float32)
    # the albedo (the multiple-scattering albedo of the medium: old snow, a little blue), lower where grains meet (the
    # necks between them shade each other) and varying a little from grain to grain and over centimeters
    edge = ((np.roll(rv, 1, 0) != rv) | (np.roll(rv, 1, 1) != rv)).astype(np.float32)
    shade = (1 - 0.14*blur(edge, 0.6))*(0.95 + 0.05*np.modf(rv*7.31)[0])*(0.97 + 0.06*tile_noise(N, 3, 35, octaves=3))
    sss = np.clip(np.array([0.9, 0.93, 0.955], np.float32)*shade[..., None], 0, 1).astype(np.float32)
    # (the grains scatter all colors alike: one mean free path, the transport one of granular snow; the albedo makes the
    # reds diffuse less deep)
    return dict(subsurface_weight=1.0, subsurface_radius=0.5, subsurface_radius_scale=[1.0, 1.0, 1.0], specular_ior=1.31,
                base_color=[0.9, 0.93, 0.955]), \
           dict(subsurface_color=(sss, 'color'), specular_roughness=(rough, 'gray'), geometry_normal=(n, 'normal', None, 1.0))

def gravel():
    # pea gravel: the scan's stones at ~6 mm (its texture is the same at any scale); a dry stone's albedo
    c = color(acg('Gravel008', 'Color')); r = gray(acg('Gravel008', 'Roughness')); n = normal(acg('Gravel008', 'NormalGL'))
    ao = gray(acg('Gravel008', 'AmbientOcclusion'))
    return albedo(ao_bake(c, ao, 1.0), 0.22), remap(r, 0.5, 0.85), n

@mat('dry_gravel', 'Dry Gravel', 'Nature', [ACG('Gravel008')], tiling=0.5,
     blurb='Pea gravel (stones of ~6 mm), dry: rough stone, diffuse roughness 0.8 (compare Wet Gravel: the same stones)')
def _():
    base, rough, n = gravel()
    return dict(base_diffuse_roughness=0.8, specular_ior=1.55), \
           dict(base_color=(base, 'color'), specular_roughness=(rough, 'gray'), geometry_normal=(n, 'normal', None, 1.5))

@mat('wet_gravel', 'Wet Gravel', 'Nature', [ACG('Gravel008')], tiling=0.5,
     blurb='Dry Gravel under a film of water: a smooth coat (IOR 1.33) that follows the stones. Nothing else changes: the '
           'light the film reflects back inside is absorbed by the stones (coat darkening), as wetting darkens them')
def _():
    base, rough, n = gravel()
    return dict(coat_weight=1.0, coat_ior=1.33, coat_roughness=0.03, base_diffuse_roughness=0.8, specular_ior=1.55), \
           dict(base_color=(base, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(n, 'normal', None, 1.5), geometry_coat_normal=(n, 'normal', None, 1.5))

# =========================================================================================== ceramics
@mat('glazed_ceramic', 'Glazed Ceramic', 'Ceramics', [ACG('GlazedTerracotta002')], tiling=1.0,
     blurb='Glossy glaze as a coat, its undulation as the coat normal')
def _():
    c = color(acg('GlazedTerracotta002', 'Color')); n = normal(acg('GlazedTerracotta002', 'NormalGL'))
    return dict(coat_weight=1.0, coat_roughness=0.02, coat_ior=1.5, specular_roughness=0.4, base_diffuse_roughness=0.3), \
           dict(base_color=(c, 'color'), geometry_coat_normal=(n, 'normal', None, 1.0))

@mat('terracotta', 'Terracotta', 'Ceramics', [ACG('Clay002')], tiling=1.0, blurb='Unglazed fired clay (diffuse roughness 1)')
def _():
    c = color(acg('Clay002', 'Color')); r = gray(acg('Clay002', 'Roughness')); n = normal(acg('Clay002', 'NormalGL'))
    ao = gray(acg('Clay002', 'AmbientOcclusion'))
    return dict(base_diffuse_roughness=1.0), \
           dict(base_color=(albedo(ao_bake(c, ao, 1.0), 0.23), 'color'), specular_roughness=(remap(r, 0.55, 0.85), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

def slope_scaled(h, rms_deg):
    """a periodic height map scaled so that its slopes (per texel, as core.height_normal(h, 1) reads them) have the
    given RMS angle in degrees"""
    dx = 0.5*(np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1))
    dy = 0.5*(np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0))
    return (h*np.tan(np.radians(rms_deg))/np.sqrt(np.mean(dx*dx + dy*dy))).astype(np.float32)

def dithered(n, seed):
    """a normal map with +-1/2 of an 8-bit step of noise in x and y: slopes of a degree or two span only a few steps
    of an 8-bit map (0.45 degrees each), which would show as contours in sharp reflections; dithered, as fine grain"""
    n = n.copy()
    n[..., :2] += (np.random.default_rng(seed).random(n.shape[:2] + (2,), dtype=np.float32) - 0.5)/127.5
    return n

@mat('porcelain', 'Porcelain', 'Ceramics', [ACG('Porcelain001')], tiling=1.0,
     blurb='Translucent body (subsurface), clear glaze (coat) with an orange-peel undulation (the coat normal)')
def _():
    r = gray(acg('Porcelain001', 'Roughness'))
    # The glaze's surface. The scan's normal map is flat but for its 8-bit steps (slopes under 1.3 degrees), but a fired
    # glaze isn't: it has an "orange peel" (wavelengths of 1-3 mm) and a slower waviness where it flowed and pooled
    # (2-3 cm), with slopes of half a degree (RMS). They don't show in diffuse light, but they make the reflections of the
    # lights and of the surroundings ripple, as on real porcelain. (One repeat is 25 cm: 100 cells are 2.5 mm.)
    peel = slope_scaled(tile_noise(N, 100, 41, octaves=2), 0.4)
    wave = slope_scaled(tile_noise(N, 10, 42, octaves=3), 0.5)
    n = dithered(core.height_normal(peel + wave, 1.0), 43)
    return dict(subsurface_weight=0.8, subsurface_color=[0.93, 0.93, 0.9], subsurface_radius=0.2, subsurface_radius_scale=[1.0, 0.9, 0.75],
                base_color=[0.9, 0.9, 0.88], coat_weight=1.0, coat_ior=1.5, specular_roughness=0.3), \
           dict(coat_roughness=(remap(normalize01(r), 0.01, 0.06), 'gray'), geometry_coat_normal=(n, 'normal', None, 1.0))

@mat('ivory', 'Ivory', 'Ceramics', [ACG('Ivory002A')], tiling=1.0, blurb='Dentine: subsurface scattering, growth bands')
def _():
    c = color(acg('Ivory002A', 'Color')); r = gray(acg('Ivory002A', 'Roughness')); n = normal(acg('Ivory002A', 'NormalGL'))
    c = match_mean(c, [0.74, 0.66, 0.49])  # (the scan is greenish: a warm cream, as ivory is)
    return dict(subsurface_weight=0.7, subsurface_radius=0.15, subsurface_radius_scale=[1.0, 0.8, 0.6], specular_ior=1.54), \
           dict(base_color=(c, 'color'), subsurface_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.12, 0.25), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('frosted_glass', 'Frosted Glass (fingerprints)', 'Glass & liquids', [ACG('Fingerprints002')], tiling=1.5,
     blurb='Acid-etched glass: rough transmission; fingerprints are smoother (oil fills the etch)')
def _():
    fp = normalize01(gray(acg('Fingerprints002', 'Opacity')), 1, 99.8)
    rough = 0.32 - 0.2*np.power(fp, 0.8)
    return dict(transmission_weight=1.0, specular_ior=1.52, transmission_color=[0.88, 0.95, 0.92], transmission_depth=4.0), \
           dict(specular_roughness=(rough.astype(np.float32), 'gray'))

@mat('hammered_glass', 'Hammered Glass', 'Glass & liquids', [ACG('Metal051A')], tiling=1.2, blurb='Clear glass with a dimpled surface')
def _():
    n = normal(acg('Metal051A', 'NormalGL'))
    return dict(transmission_weight=1.0, specular_ior=1.52, specular_roughness=0.02, transmission_color=[0.85, 0.95, 0.93],
                transmission_depth=4.0), \
           dict(geometry_normal=(n, 'normal', None, 1.5))

@mat('lead_crystal', 'Lead Crystal (dispersion)', 'Glass & liquids', [ACG('Smear002')], tiling=1.0,
     blurb='IOR 1.7 and Abbe number 30: dispersion (spectral rendering) splits the refraction; smudges in the roughness')
def _():
    sm = normalize01(gray(acg('Smear002', 'Roughness')), 1, 99.5)
    return dict(transmission_weight=1.0, specular_ior=1.7, transmission_dispersion_scale=1.0, transmission_dispersion_abbe_number=30.0), \
           dict(specular_roughness=((0.1*np.power(sm, 1.5)).astype(np.float32), 'gray'))

@mat('cracked_ice', 'Cracked Ice', 'Glass & liquids', [ACG('Ice002')], tiling=0.8,
     blurb='IOR 1.31; the cracks scatter (transmission_scatter from the scan)')
def _():
    c = color(acg('Ice002', 'Color')); r = gray(acg('Ice002', 'Roughness')); n = normal(acg('Ice002', 'NormalGL'))
    l = lum(c); cr = np.clip((l - np.percentile(l, 50))/(np.percentile(l, 99.5) - np.percentile(l, 50)), 0, 1)
    scatter = np.repeat((0.15 + 0.8*cr)[..., None], 3, -1)
    return dict(transmission_weight=1.0, specular_ior=1.31, transmission_color=[0.8, 0.93, 0.95], transmission_depth=3.0), \
           dict(transmission_scatter=(scatter.astype(np.float32), 'color'), specular_roughness=(remap(normalize01(r), 0.02, 0.2), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

# =========================================================================================== glass & liquids
# Clear dielectrics: transmission_weight 1 and the material's IOR. The medium inside: transmission_color is the
# transmittance over transmission_depth (in cm: the scenes are in cm), so the color deepens with the thickness, as in
# colored glass; transmission_scatter is the medium's single-scattering albedo (opal glass, smoke, jelly). Smooth or
# rough (specular_roughness, which roughens the refraction as much as the reflection), with or without a medium.
GLASS = dict(transmission_weight=1.0, specular_ior=1.52)

@mat('clear_glass', 'Clear Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Smooth soda-lime glass (IOR 1.52), its slight green tint (iron) only over long paths')
def _():
    return dict(GLASS, specular_roughness=0.0, transmission_color=[0.82, 0.94, 0.9], transmission_depth=30.0), {}

@mat('sandblasted_glass', 'Sandblasted Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Rough glass: the same roughness blurs the reflection and the refraction')
def _():
    r = 0.42 + 0.06*(tile_noise(N, 64, 51, octaves=3) - 0.5)/0.18   # (the blasting isn't perfectly even)
    return dict(GLASS, transmission_color=[0.82, 0.94, 0.9], transmission_depth=30.0), \
           dict(specular_roughness=(np.clip(r, 0.3, 0.55).astype(np.float32), 'gray', None, None, 1024))

@mat('sea_glass', 'Sea Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Rough and colored: glass frosted by sand and waves, a pale green, deeper where it is thicker')
def _():
    pits = np.clip((tile_noise(N, 120, 52, octaves=2) - 0.55)/0.15, 0, 1)
    r = 0.45 + 0.08*(tile_noise(N, 24, 53, octaves=3) - 0.5)/0.18 + 0.1*pits
    return dict(GLASS, transmission_color=[0.6, 0.85, 0.72], transmission_depth=2.0), \
           dict(specular_roughness=(np.clip(r, 0.3, 0.7).astype(np.float32), 'gray', None, None, 1024))

@mat('cobalt_glass', 'Cobalt Blue Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Colored glass: cobalt absorbs the greens and most reds (transmittance 0.2, 0.12, 0.75 over 5 mm)')
def _():
    return dict(GLASS, specular_roughness=0.0, transmission_color=[0.2, 0.12, 0.75], transmission_depth=0.5), {}

@mat('amber_glass', 'Amber Bottle Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Colored glass: iron-sulfur amber, which blocks the blues (transmittance over 5 mm)')
def _():
    return dict(GLASS, specular_roughness=0.0, transmission_color=[0.78, 0.38, 0.06], transmission_depth=0.5), {}

@mat('green_bottle_glass', 'Green Bottle Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Colored glass: the dark green of wine bottles (chromium and iron)')
def _():
    return dict(GLASS, specular_roughness=0.0, transmission_color=[0.25, 0.55, 0.18], transmission_depth=0.5), {}

@mat('cranberry_glass', 'Cranberry Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='Colored glass: gold ruby glass, the color of colloidal gold (it absorbs the greens)')
def _():
    return dict(GLASS, specular_roughness=0.0, transmission_color=[0.85, 0.1, 0.22], transmission_depth=0.5), {}

@mat('opalescent_glass', 'Opalescent Glass', 'Glass & liquids', [], tiling=1.0,
     blurb='A scattering medium (albedo 0.995) much denser in the blues, as fine particles scatter (mean free paths 2.5, '
           '1.1 and 0.55 mm): a bluish milky white, the light through it orange')
def _():
    # (the extinction 4, 9 and 18 per cm, steep in the wavelength, as Rayleigh scattering is: exp(-0.1 sigma_t))
    return dict(GLASS, specular_roughness=0.0, transmission_color=[0.67, 0.41, 0.165], transmission_depth=0.1,
                transmission_scatter=[0.995, 0.995, 0.995]), {}

@mat('diamond', 'Diamond (dispersion)', 'Glass & liquids', [], tiling=1.0,
     blurb='IOR 2.42 and Abbe number 55: total internal reflection and fire (spectral rendering)')
def _():
    return dict(transmission_weight=1.0, specular_ior=2.418, specular_roughness=0.0, transmission_dispersion_scale=1.0,
                transmission_dispersion_abbe_number=55.0), {}

@mat('smoky_quartz', 'Smoky Quartz', 'Glass & liquids', [], tiling=1.0,
     blurb='IOR 1.544, a brown-gray absorption over 2 cm, polished')
def _():
    return dict(transmission_weight=1.0, specular_ior=1.544, specular_roughness=0.0, transmission_color=[0.55, 0.45, 0.36],
                transmission_depth=2.0), {}

@mat('emerald', 'Emerald', 'Glass & liquids', [], tiling=1.0,
     blurb='IOR 1.577, green over 1 cm (chromium), a little dispersion (Abbe number 56)')
def _():
    return dict(transmission_weight=1.0, specular_ior=1.577, specular_roughness=0.0, transmission_color=[0.15, 0.68, 0.4],
                transmission_depth=1.0, transmission_dispersion_scale=1.0, transmission_dispersion_abbe_number=56.0), {}

@mat('water', 'Water', 'Glass & liquids', [], tiling=1.0,
     blurb='IOR 1.333; pure water absorbs the reds a little (transmittance 0.7, 0.95, 0.98 over 1 m)')
def _():
    return dict(transmission_weight=1.0, specular_ior=1.333, specular_roughness=0.0, transmission_color=[0.7, 0.95, 0.98],
                transmission_depth=100.0), {}

@mat('honey', 'Honey', 'Glass & liquids', [], tiling=1.0,
     blurb='IOR 1.49; amber absorption over 1.5 cm: golden where thin, deep orange where thick')
def _():
    return dict(transmission_weight=1.0, specular_ior=1.49, specular_roughness=0.0, transmission_color=[0.88, 0.5, 0.06],
                transmission_depth=1.5), {}

@mat('raspberry_jelly', 'Raspberry Jelly', 'Glass & liquids', [], tiling=1.0,
     blurb='IOR 1.36, red absorption and a light haze (a scattering albedo of 0.3)')
def _():
    return dict(transmission_weight=1.0, specular_ior=1.36, specular_roughness=0.05, transmission_color=[0.8, 0.1, 0.16],
                transmission_depth=1.0, transmission_scatter=[0.3, 0.3, 0.3]), {}

@mat('smoke', 'Smoke (index-matched)', 'Glass & liquids', [], tiling=1.0,
     blurb='A scattering medium with no surface: IOR 1 makes the boundary a null interface (no reflection or refraction)')
def _():
    return dict(transmission_weight=1.0, specular_ior=1.0, transmission_color=[0.3, 0.3, 0.3], transmission_depth=2.0,
                transmission_scatter=[0.9, 0.9, 0.9]), {}

# =========================================================================================== fabric & leather
def fabric(pid, fuzz=0.7, fuzz_r=0.6, ns=1.8, ao_s=1.0, spec_lo=0.55, spec_hi=0.9, dr=1.0, fuzzk=1.15, extra=None, tiling_note=None):
    c = color(ph(pid, 'Diffuse')); r = gray(ph(pid, 'Rough')); n = normal(ph(pid, 'nor_gl')); ao = gray(ph(pid, 'AO'))
    base = ao_bake(c, ao, ao_s)
    # (the fuzz is the fibers' single scattering: their color, lighter than the bulk's multiply-scattered color)
    p = dict(base_diffuse_roughness=dr, fuzz_weight=fuzz, fuzz_roughness=fuzz_r, fuzz_color=[fuzzk]*3, specular_ior=1.55)
    if extra: p.update(extra)
    return p, dict(base_color=(base, 'color'), fuzz_color=(base, 'color'),
                   specular_roughness=(remap(r, spec_lo, spec_hi), 'gray', None, None, 1024), geometry_normal=(n, 'normal', None, ns))

@mat('cotton_jersey', 'Cotton Jersey', 'Fabric & leather', [PH('cotton_jersey')], tiling=1.0,
     blurb='Fuzz (fiber sheen) in the fabric color, diffuse roughness 1')
def _(): return fabric('cotton_jersey', fuzz=0.6, fuzz_r=0.7, ns=2.5)

@mat('waffle_cotton', 'Waffle Piqué Cotton', 'Fabric & leather', [PH('waffle_pique_cotton')], tiling=1.0,
     blurb='Honeycomb weave: fuzz, diffuse roughness 1, deep cells')
def _(): return fabric('waffle_pique_cotton', fuzz=0.6, fuzz_r=0.7, ns=2.5, ao_s=1.3)

@mat('denim', 'Denim', 'Fabric & leather', [PH('denim_fabric_04')], tiling=1.0, blurb='Indigo twill with white weft fuzz')
def _():
    p, m = fabric('denim_fabric_04', fuzz=0.6, fuzz_r=0.6, ns=2.5)
    del m['fuzz_color']
    p['fuzz_color'] = [0.62, 0.66, 0.75]  # (the loose fibers are mostly the undyed weft)
    return p, m

@mat('linen', 'Rough Linen', 'Fabric & leather', [PH('rough_linen')], tiling=1.0, blurb='Slubby plain weave')
def _(): return fabric('rough_linen', fuzz=0.5, fuzz_r=0.7, ns=2.5)

@mat('wool_boucle', 'Wool Bouclé', 'Fabric & leather', [PH('wool_boucle')], tiling=1.0, blurb='Looped yarn: strong fuzz, deep relief')
def _(): return fabric('wool_boucle', fuzz=0.9, fuzz_r=0.75, ns=2.0, ao_s=1.3, spec_lo=0.6, spec_hi=0.95)

@mat('velvet', 'Velvet', 'Fabric & leather', [PH('velour_velvet')], tiling=1.0,
     blurb='Pile: full-weight fuzz in a lighter tint of the dye, over a darker base')
def _():
    p, m = fabric('velour_velvet', fuzz=1.0, fuzz_r=0.45, ns=1.2, spec_lo=0.6, spec_hi=0.9)
    p['base_color'] = [0.55, 0.55, 0.55]  # (the pile's fuzz has the full dye color; the base under it is darker)
    p['specular_weight'] = 0.5
    return p, m

@mat('satin', 'Satin', 'Fabric & leather', [PH('crepe_satin')], tiling=1.0,
     blurb='Long floating threads: anisotropic specular along the weave, tinted by the fiber (metalness 0.5)')
def _():
    c = color(ph('crepe_satin', 'Diffuse')); r = gray(ph('crepe_satin', 'Rough')); n = normal(ph('crepe_satin', 'nor_gl'))
    # the satin's floats run along v in the scan (its anisotropy rotation map is ~0.75 turn): no rotation needed
    return dict(base_metalness=0.35, specular_roughness_anisotropy=0.9, base_diffuse_roughness=0.6, specular_ior=1.6,
                fuzz_weight=0.3, fuzz_roughness=0.4), \
           dict(base_color=(c, 'color'), fuzz_color=(c, 'color'), specular_roughness=(remap(r, 0.3, 0.5), 'gray', None, None, 1024),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('corduroy', 'Corduroy', 'Fabric & leather', [PH('ribbed_corduroy')], tiling=1.0, blurb='Cut-pile ribs: fuzz and strong relief')
def _(): return fabric('ribbed_corduroy', fuzz=0.85, fuzz_r=0.5, ns=2.0, ao_s=1.2, fuzzk=1.3)

@mat('chunky_knit', 'Chunky Knit', 'Fabric & leather', [ACG('Fabric068')], tiling=1.0, blurb='Hand-knit wool: fuzz, deep stitches')
def _():
    c = color(acg('Fabric068', 'Color')); r = gray(acg('Fabric068', 'Roughness')); n = normal(acg('Fabric068', 'NormalGL'))
    d = gray(acg('Fabric068', 'Displacement'))
    cav = np.clip(0.35 + 0.65*normalize01(d, 1, 99), 0, 1)
    return dict(base_diffuse_roughness=1.0, fuzz_weight=0.9, fuzz_roughness=0.75, specular_ior=1.55), \
           dict(base_color=(ao_bake(c, cav, 1.0), 'color'), fuzz_color=None,
                specular_roughness=(remap(r, 0.6, 0.95), 'gray', None, None, 1024), geometry_normal=(n, 'normal', None, 2.0))

@mat('terry_cloth', 'Terry Cloth', 'Fabric & leather', [PH('terry_cloth')], tiling=1.0, blurb='Towel loops: fuzz, deep relief')
def _(): return fabric('terry_cloth', fuzz=0.9, fuzz_r=0.8, ns=2.0, ao_s=1.3, spec_lo=0.65, spec_hi=0.95, fuzzk=1.3)

@mat('herringbone_tweed', 'Herringbone Tweed', 'Fabric & leather', [PH('poly_wool_herringbone')], tiling=1.0, blurb='Wool twill')
def _(): return fabric('poly_wool_herringbone', fuzz=0.8, fuzz_r=0.7, ns=2.5, ao_s=1.2)

@mat('hessian', 'Hessian', 'Fabric & leather', [PH('hessian_230')], tiling=2.0,
     blurb='Coarse jute weave with see-through gaps (geometry_opacity)')
def _():
    p, m = fabric('hessian_230', fuzz=0.5, fuzz_r=0.8, ns=2.0, ao_s=1.2)
    mask = gray(ph('hessian_230', 'Mask'))
    m['geometry_opacity'] = ((mask > 0.2).astype(np.float32), 'gray')
    return p, m

@mat('suede', 'Suede', 'Fabric & leather', [PH('scuba_suede')], tiling=1.0, blurb='Napped surface: fuzz, very rough specular')
def _(): return fabric('scuba_suede', fuzz=0.9, fuzz_r=0.85, ns=1.5, spec_lo=0.7, spec_hi=0.95, fuzzk=1.35)

@mat('jacquard', 'Floral Jacquard', 'Fabric & leather', [PH('floral_jacquard')], tiling=1.0,
     blurb='Lustrous pattern threads: lower roughness and anisotropy where they float')
def _():
    p, m = fabric('floral_jacquard', fuzz=0.4, fuzz_r=0.6, ns=2.0, spec_lo=0.25, spec_hi=0.8)
    p['specular_roughness_anisotropy'] = 0.5
    return p, m

@mat('brown_leather', 'Brown Leather', 'Fabric & leather', [PH('brown_leather')], tiling=1.6,
     blurb='Grain leather with a thin satin finish (coat)')
def _():
    c = color(ph('brown_leather', 'Diffuse')); r = gray(ph('brown_leather', 'Rough')); n = normal(ph('brown_leather', 'nor_gl'))
    ao = gray(ph('brown_leather', 'AO'))
    return dict(base_diffuse_roughness=0.4, coat_weight=0.5, coat_roughness=0.35, coat_ior=1.5, specular_ior=1.5), \
           dict(base_color=(ao_bake(c, ao, 1.0), 'color'), specular_roughness=(remap(r, 0.3, 0.7), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('red_leather', 'Red Leather', 'Fabric & leather', [PH('leather_red_02')], tiling=2.0, blurb='Pebbled grain leather')
def _():
    c = color(ph('leather_red_02', 'coll1')); r = gray(ph('leather_red_02', 'Rough')); n = normal(ph('leather_red_02', 'nor_gl'))
    ao = gray(ph('leather_red_02', 'AO'))
    return dict(base_diffuse_roughness=0.4, coat_weight=0.4, coat_roughness=0.3, specular_ior=1.5), \
           dict(base_color=(ao_bake(c, ao, 1.0), 'color'), specular_roughness=(remap(r, 0.3, 0.65), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('cream_leather', 'Cream Nappa Leather', 'Fabric & leather', [PH('leather_white')], tiling=1.5,
     blurb='Fine-grain leather with a soft, satin finish (coat)')
def _():
    c = color(ph('leather_white', 'Diffuse')); r = gray(ph('leather_white', 'Rough')); n = normal(ph('leather_white', 'nor_gl'))
    ao = gray(ph('leather_white', 'AO'))
    base = match_mean(ao_bake(c, ao, 1.0), [0.62, 0.55, 0.44])
    return dict(base_diffuse_roughness=0.4, coat_weight=0.5, coat_roughness=0.35, coat_ior=1.5, specular_ior=1.5), \
           dict(base_color=(base, 'color'), specular_roughness=(remap(r, 0.35, 0.65), 'gray', None, None, 1024),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('quilted_leather', 'Quilted Leather', 'Fabric & leather', [ACG('Leather035A')], tiling=1.0, blurb='Padded diamond quilting, stitched seams')
def _():
    c = color(acg('Leather035A', 'Color')); r = gray(acg('Leather035A', 'Roughness')); n = normal(acg('Leather035A', 'NormalGL'))
    ao = gray(acg('Leather035A', 'AmbientOcclusion'))
    return dict(base_diffuse_roughness=0.4, coat_weight=0.4, coat_roughness=0.3), \
           dict(base_color=(ao_bake(c, ao, 1.5), 'color'), specular_roughness=(remap(r, 0.3, 0.7), 'gray'),
                geometry_normal=(n, 'normal', None, 2.5))

@mat('distressed_leather', 'Distressed Leather', 'Fabric & leather', [ACG('Leather033A')], tiling=1.0, blurb='Aged, cracked finish')
def _():
    c = color(acg('Leather033A', 'Color')); r = gray(acg('Leather033A', 'Roughness')); n = normal(acg('Leather033A', 'NormalGL'))
    return dict(base_diffuse_roughness=0.4, coat_weight=0.3, coat_roughness=0.4), \
           dict(base_color=(c, 'color'), specular_roughness=(remap(normalize01(r), 0.3, 0.7), 'gray'),
                geometry_normal=(n, 'normal', None, 2.0))

@mat('carpet', 'Carpet', 'Fabric & leather', [ACG('Carpet012')], tiling=1.5, blurb='Cut pile: full fuzz, cavity occlusion')
def _():
    c = color(acg('Carpet012', 'Color')); r = gray(acg('Carpet012', 'Roughness')); n = normal(acg('Carpet012', 'NormalGL'))
    ao = gray(acg('Carpet012', 'AmbientOcclusion'))
    return dict(base_diffuse_roughness=1.0, fuzz_weight=1.0, fuzz_roughness=0.8), \
           dict(base_color=(albedo(ao_bake(c, ao, 0.8), 0.1), 'color'), fuzz_color=None,
                specular_roughness=(remap(r, 0.7, 0.95), 'gray', None, None, 1024), geometry_normal=(n, 'normal', None, 1.5))

# =========================================================================================== other
@mat('metallic_car_paint', 'Metallic Car Paint', 'Paint & plastic', [], tiling=4.0,
     blurb='Aluminium flakes (a facet normal map) in a tinted base, under a smooth clear coat (its own normal)')
def _():
    fl = flakes_normal(N, 6, 0.35, 3)
    return dict(base_color=[0.5, 0.03, 0.04], base_metalness=0.75, specular_roughness=0.32, coat_weight=1.0, coat_roughness=0.0,
                coat_ior=1.5, specular_color=[1.0, 0.75, 0.75]), \
           dict(geometry_normal=(fl, 'normal', None, 1.0))

@mat('pearlescent_paint', 'Pearl White Paint', 'Paint & plastic', [], tiling=4.0,
     blurb='Mica platelets coated with titanium dioxide over a white base: a thin film (IOR 2.4, 125-140 nm, per flake) '
           'gives the specular reflection a violet-blue interference color; clear coat')
def _():
    fl, rv = core.flakes(N, 6, 0.15, 5)
    # (the film's interference color goes from bronze (110 nm) through violet (125 nm) to blue (140 nm) and cyan (150 nm))
    t = (0.125 + 0.015*rv)/0.16
    return dict(base_color=[0.86, 0.86, 0.85], specular_ior=1.5, specular_roughness=0.25, thin_film_weight=1.0, thin_film_ior=2.4,
                thin_film_thickness=0.16, coat_weight=1.0, coat_roughness=0.0, coat_ior=1.5), \
           dict(geometry_normal=(fl, 'normal', None, 1.0), thin_film_thickness=(t.astype(np.float32), 'gray', 1.0))

@mat('piano_black', 'Piano Black (smudged)', 'Paint & plastic', [ACG('Smear002')], tiling=1.0,
     blurb='Black lacquer: a perfectly smooth coat with smudges in its roughness')
def _():
    sm = normalize01(gray(acg('Smear002', 'Roughness')), 1, 99.5)
    return dict(base_color=[0.012, 0.012, 0.014], specular_roughness=0.2, coat_weight=1.0, coat_ior=1.5), \
           dict(coat_roughness=((0.015 + 0.18*np.power(sm, 1.5)).astype(np.float32), 'gray'))

@mat('carbon_fiber', 'Carbon Fiber', 'Paint & plastic', [ACG('Fabric004')], tiling=4.0,
     blurb='Graphite fibers (a dark metal, F0 0.2) in a twill weave, under epoxy (coat)')
def _():
    c = color(acg('Fabric004', 'Color')); r = gray(acg('Fabric004', 'Roughness')); n = normal(acg('Fabric004', 'NormalGL'))
    l = normalize01(lum(c), 1, 99)
    base = np.repeat((0.08 + 0.2*l)[..., None], 3, -1)
    return dict(base_metalness=1.0, specular_roughness_anisotropy=0.0, coat_weight=1.0, coat_roughness=0.0, coat_ior=1.55,
                coat_color=[0.95, 0.95, 0.92]), \
           dict(base_color=(base.astype(np.float32), 'color'), specular_roughness=(remap(normalize01(r), 0.2, 0.45), 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('rubber', 'Rubber', 'Paint & plastic', [ACG('Rubber004')], tiling=1.5, blurb='Matte black rubber (IOR 1.52)')
def _():
    c = color(acg('Rubber004', 'Color')); r = gray(acg('Rubber004', 'Roughness')); n = normal(acg('Rubber004', 'NormalGL'))
    return dict(base_diffuse_roughness=0.4, specular_ior=1.52), \
           dict(base_color=(c, 'color'), specular_roughness=(remap(r, 0.5, 0.8), 'gray'), geometry_normal=(n, 'normal', None, 1.0))

@mat('textured_plastic', 'Textured Plastic', 'Paint & plastic', [ACG('Plastic012A')], tiling=2.0,
     blurb='Injection-moulded texture; slight subsurface scattering')
def _():
    r = gray(acg('Plastic012A', 'Roughness')); n = normal(acg('Plastic012A', 'NormalGL'))
    return dict(base_color=[0.6, 0.08, 0.05], subsurface_weight=0.3, subsurface_color=[0.7, 0.15, 0.08], subsurface_radius=0.1,
                specular_ior=1.5), \
           dict(specular_roughness=(remap(normalize01(r), 0.3, 0.5), 'gray'), geometry_normal=(n, 'normal', None, 1.5))

@mat('kraft_paper', 'Crumpled Kraft Paper', 'Paint & plastic', [ACG('Paper005')], tiling=1.0, blurb='Cellulose fibers: matte, diffuse roughness 0.7')
def _():
    c = color(acg('Paper005', 'Color')); r = gray(acg('Paper005', 'Roughness')); n = normal(acg('Paper005', 'NormalGL'))
    return dict(base_diffuse_roughness=0.7, specular_ior=1.55), \
           dict(base_color=(c, 'color'), specular_roughness=(remap(r, 0.55, 0.75), 'gray'), geometry_normal=(n, 'normal', None, 2.0))

@mat('styrofoam', 'Styrofoam', 'Paint & plastic', [ACG('Styrofoam005')], tiling=1.5, blurb='Expanded polystyrene beads: dense subsurface scattering')
def _():
    c = color(acg('Styrofoam005', 'Color')); r = gray(acg('Styrofoam005', 'Roughness')); n = normal(acg('Styrofoam005', 'NormalGL'))
    return dict(subsurface_weight=1.0, subsurface_radius=0.25, subsurface_radius_scale=[1.0, 1.0, 1.0], base_diffuse_roughness=0.5), \
           dict(subsurface_color=(albedo(c, 0.85, sat=0.0), 'color'), specular_roughness=(remap(r, 0.45, 0.7), 'gray'),
                geometry_normal=(n, 'normal', None, 1.5))

@mat('foam_sponge', 'Foam Sponge', 'Paint & plastic', [ACG('Sponge003')], tiling=1.5,
     blurb='Open-cell foam: subsurface scattering in the cell walls, pores in the occlusion, diffuse roughness 1')
def _():
    c = color(acg('Sponge003', 'Color')); r = gray(acg('Sponge003', 'Roughness')); n = normal(acg('Sponge003', 'NormalGL'))
    ao = gray(acg('Sponge003', 'AmbientOcclusion'))
    base = ao_bake(c, ao, 1.5)
    return dict(subsurface_weight=0.6, subsurface_radius=0.3, subsurface_radius_scale=[0.6, 1.0, 0.5], base_diffuse_roughness=1.0,
                specular_ior=1.5), \
           dict(base_color=(base, 'color'), subsurface_color=(base, 'color'), specular_roughness=(remap(r, 0.6, 0.9), 'gray', None, None, 1024),
                geometry_normal=(n, 'normal', None, 2.0))

@mat('candle_wax', 'Candle Wax', 'Paint & plastic', [ACG('Fingerprints002')], tiling=1.5,
     blurb='Paraffin (IOR 1.44): long subsurface radius; fingerprints in the roughness')
def _():
    fp = normalize01(gray(acg('Fingerprints002', 'Opacity')), 1, 99.8)
    return dict(base_color=[0.92, 0.82, 0.6], subsurface_weight=1.0, subsurface_color=[0.94, 0.83, 0.6], subsurface_radius=0.5,
                subsurface_radius_scale=[1.0, 0.7, 0.45], specular_ior=1.44), \
           dict(specular_roughness=((0.25 + 0.2*fp).astype(np.float32), 'gray'))

@mat('jade', 'Jade', 'Paint & plastic', [ACG('Marble012')], tiling=0.8, blurb='Nephrite: green, translucent (subsurface), polished')
def _():
    c = color(acg('Marble012', 'Color'))
    l = normalize01(lum(c), 1, 99)
    tint = np.array([0.18, 0.55, 0.25], np.float32)
    col = (0.55 + 0.45*l)[..., None]*tint
    return dict(subsurface_weight=1.0, subsurface_radius=0.6, subsurface_radius_scale=[0.6, 1.0, 0.7], specular_ior=1.62,
                specular_roughness=0.06, base_color=[0.2, 0.5, 0.25]), \
           dict(subsurface_color=(col.astype(np.float32), 'color'))


# =========================================================================================== subsurface showcase
# Skin, food, plants, plastics and stones whose look is subsurface scattering, with physically grounded media. OpenPBR's
# subsurface_radius (times its scale) is the medium's mean free path, here the transport one (isotropic scattering), and
# subsurface_color the albedo the medium shows. Measured media (Jensen et al. 2001, "A Practical Model for Subsurface
# Light Transport": reduced scattering and absorption coefficients per mm for R, G and B, as tabulated in pbrt) give
# both: the albedo is their dipole's diffuse reflectance under the material's surface, which the viewer's dielectric
# subsurface boundary inverts to the measured reduced albedo within ~0.1% (by the fit of Chiang et al. 2016); its
# default diffuse boundary, index-matched, inverts it to a lower one, which diffuses about half as far. The other media
# take an albedo (the color they show) and an estimated reduced scattering coefficient, from which the mean free path
# follows. The maps are procedural, at the materials' real scale.
JENSEN = {  # (reduced scattering, absorption), per mm
    'skin1': ((0.74, 0.88, 1.01), (0.032, 0.17, 0.48)),
    'skin2': ((1.09, 1.59, 1.79), (0.013, 0.070, 0.145)),
    'apple': ((2.29, 2.39, 1.97), (0.0030, 0.0034, 0.046)),
    'wholemilk': ((2.55, 3.21, 3.77), (0.0011, 0.0024, 0.014)),
    'ketchup': ((0.18, 0.07, 0.03), (0.061, 0.97, 1.45)),
    'marble': ((2.19, 2.62, 3.00), (0.0021, 0.0041, 0.0071)),
}
JENSEN_CHICKEN_SS = (0.15, 0.21, 0.38)   # (Chicken1's reduced scattering: raw muscle)

def dipole_rd(alpha, eta):
    """the total diffuse reflectance of a half-space of reduced albedo alpha under a smooth boundary of IOR eta (the
    dipole of Jensen et al. 2001): the albedo the medium shows"""
    a = np.asarray(alpha, np.float64)
    Fdr = -1.440/eta**2 + 0.710/eta + 0.668 + 0.0636*eta     # (the boundary's average internal reflectance)
    A = (1 + Fdr)/(1 - Fdr)
    x = np.sqrt(3*(1 - a))
    return 0.5*a*(1 + np.exp(-4/3*A*x))*np.exp(-x)

def alpha_for_rd(rd, eta):
    """the reduced albedo whose dipole diffuse reflectance is rd (by bisection)"""
    rd = np.asarray(rd, np.float64); lo, hi = np.zeros_like(rd), np.ones_like(rd)
    for _ in range(60):
        mid = 0.5*(lo + hi); dark = dipole_rd(mid, eta) < rd
        lo, hi = np.where(dark, mid, lo), np.where(dark, hi, mid)
    return 0.5*(lo + hi)

def radius_of(mfp_mm):
    """subsurface_radius (cm) and subsurface_radius_scale for mean free paths in mm"""
    m = 0.1*np.asarray(mfp_mm, np.float64); r = float(m.max())
    return round(r, 4), [round(float(x), 3) for x in m/r]

def measured(name, eta):
    """(subsurface_color, subsurface_radius, subsurface_radius_scale) of one of Jensen's media, under a surface of IOR eta"""
    ss, sa = (np.asarray(x, np.float64) for x in JENSEN[name])
    return ([round(float(x), 4) for x in dipole_rd(ss/(ss + sa), eta)],) + radius_of(1.0/(ss + sa))

def radius_for(C, ss, eta):
    """subsurface_radius and its scale for a medium that shows the albedo C (as above) and has the reduced scattering
    coefficients ss (per mm): the transport mean free path alpha/ss, alpha the reduced albedo of that albedo"""
    return radius_of(alpha_for_rd(C, eta)/np.asarray(ss, np.float64))

def mfps(r, s):
    """the mean free paths in mm, for a note (one, if they're within 5%)"""
    if min(s) > 0.95: return f'{10*r*sum(s)/3:.2g} mm'
    v = [f'{10*r*x:.2g}' for x in s]
    return f'{v[0]}, {v[1]} and {v[2]} mm'

def rgb(c): return '(' + ', '.join(f'{x:.2g}' for x in c) + ')'

_CACHE = {}
def pblur(x, sigma):
    """a periodic Gaussian blur (float), sigma in texels"""
    if x.ndim == 3: return np.stack([pblur(x[..., i], sigma) for i in range(x.shape[-1])], axis=-1)
    f = np.fft.fftfreq(x.shape[0])
    g = np.exp(-2*(np.pi*sigma)**2*(f[:, None]**2 + f[None, :]**2))
    return np.real(np.fft.ifft2(np.fft.fft2(x)*g)).astype(np.float32)

def cells(nx, ny, seed, warp=None):
    """A periodic Voronoi diagram of nx x ny jittered points (nx across, ny down): per texel, the distances to the
    nearest and the second-nearest point (in tile widths) and the nearest's index. warp: (dy, dx) offsets of the
    texels, in tile widths (at most ~a third of a cell)."""
    rng = np.random.default_rng(seed)
    jit = rng.random((ny, nx, 2)).astype(np.float32)
    yy, xx = (np.mgrid[0:N, 0:N].astype(np.float32) + 0.5)/N
    if warp is not None: yy = yy + warp[0]; xx = xx + warp[1]
    iy, ix = np.floor(yy*ny).astype(np.int32), np.floor(xx*nx).astype(np.int32)
    f1 = np.full((N, N), 1e9, np.float32); f2 = f1.copy(); idx = np.zeros((N, N), np.int32)
    reach = 2 if max(nx, ny) > 1.25*min(nx, ny) else 1
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            jy, jx = (iy + dy) % ny, (ix + dx) % nx
            d = np.hypot(yy - (iy + dy + jit[jy, jx, 0])/ny, xx - (ix + dx + jit[jy, jx, 1])/nx)
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d)); idx = np.where(closer, jy*nx + jx, idx); f1 = np.where(closer, d, f1)
    return f1, f2, idx

def per_cell(n, seed, idx):
    """a uniform random value per cell of a diagram of n cells, at each texel"""
    return np.random.default_rng(seed).random(n).astype(np.float32)[idx]

def smooth01(x):
    x = np.clip(x, 0, 1); return (x*x*(3 - 2*x)).astype(np.float32)

def unit(x):
    """a field centered and scaled to unit standard deviation"""
    return ((x - x.mean())/(x.std() + 1e-9)).astype(np.float32)

def spectral_noise(fx, fy, seed):
    """periodic Gaussian noise of unit variance, its features about 1/fx of the tile across and 1/fy down"""
    rng = np.random.default_rng(seed)
    k = np.fft.fftfreq(N)*N
    amp = np.exp(-0.5*((k[None, :]/fx)**2 + (k[:, None]/fy)**2))
    return unit(np.real(np.fft.ifft2(amp*(rng.normal(size=(N, N)) + 1j*rng.normal(size=(N, N))))))

def warp(freq, mm, tile_mm, seed):
    """offsets of about mm (rms), in tile widths, varying over 1/freq of the tile"""
    return (unit(tile_noise(N, freq, seed, octaves=3))*(mm/tile_mm)).astype(np.float32)

def relief_normal(h_mm, tile_mm):
    """the normal map of a height field in mm on a tile of tile_mm (its slopes at their real size)"""
    return core.height_normal(h_mm*(N/tile_mm), 1.0)

def log_mix(a, b, t):
    """colors mixed geometrically (pigment concentrations mix linearly in optical density): a^(1 - t) b^t"""
    a, b = np.log(np.maximum(np.asarray(a, np.float32), 1e-4)), np.log(np.maximum(np.asarray(b, np.float32), 1e-4))
    return np.exp(a + (b - a)*np.asarray(t, np.float32)[..., None]).astype(np.float32)

# ------------------------------------------------------------------------------------------- skin
SKIN_MM = 50.0  # a tile: 5 cm of skin (tiling 5), 0.024 mm per texel
MELANIN = np.array([1.0, 1.75, 3.16], np.float32)     # melanin's optical density at 650, 550, 460 nm (lambda^-3.33)
HEMOGLOBIN = np.array([0.03, 1.0, 0.55], np.float32)  # oxyhemoglobin's, relative (its Q bands absorb the greens)

def skin_relief():
    """The microrelief of skin (a cheek), in mm, shared by the skin tones: plateaus between a network of furrows (the
    primary ones about 1 mm apart and up to 50 um deep, the plateaus longer across than down; secondary ones a third as
    far apart and 12 um deep), pores (about 0.8 per mm^2, 0.08-0.18 mm across and 0.05-0.08 mm deep) and undulations of
    a few hundredths of a mm. Returns the height and the masks of the primary and secondary furrows and the pores."""
    if 'skin' in _CACHE: return _CACHE['skin']
    T = SKIN_MM
    f1, f2, _ = cells(40, 58, 501, (warp(12, 0.12, T, 502), warp(12, 0.12, T, 503)))   # plateaus ~1.25 x 0.86 mm
    g1 = smooth01(1 - 0.5*(f2 - f1)*T/0.055)                                             # (a rounded V, 0.11 mm across)
    depth1 = 0.04*np.clip(0.8 + 0.35*unit(tile_noise(N, 10, 504, octaves=3)), 0.25, 1.3)
    f1, f2, _ = cells(130, 150, 505, (warp(24, 0.04, T, 506), warp(24, 0.04, T, 507)))  # ~0.38 x 0.33 mm
    # (shallow, and fading out along parts of their length: not every border of the small cells is a groove)
    g2 = smooth01(1 - 0.5*(f2 - f1)*T/0.03)*np.clip(0.55 + 0.6*unit(tile_noise(N, 40, 512, octaves=2)), 0, 1.4)
    pf, _, pidx = cells(56, 56, 508)                                                     # pores, 0.9 mm apart
    rv = per_cell(56*56, 509, pidx)
    pore = smooth01(1 - (pf*T/(0.04 + 0.05*rv))**2)*(per_cell(56*56, 510, pidx) < 0.65)
    und = 0.03*unit(tile_noise(N, 10, 511, octaves=4))
    h = und - depth1*g1 - 0.012*g2 - (0.05 + 0.03*rv)*pore
    _CACHE['skin'] = (h.astype(np.float32), g1, g2.astype(np.float32), pore.astype(np.float32))
    return _CACHE['skin']

def spots(n, seed, density, rmin, rmax):
    """spots of pigment, in n x n cells of the skin's tile: a spot in a cell with probability density (times a clustering
    over centimeters), of radius rmin-rmax mm, their edges irregular; strength in [0, 1]"""
    T = SKIN_MM
    f1, _, idx = cells(n, n, seed, (warp(30, 0.3*rmax, T, seed + 1), warp(30, 0.3*rmax, T, seed + 2)))
    r = (rmin + (rmax - rmin)*per_cell(n*n, seed + 3, idx))/T
    cluster = np.clip(0.5 + 0.4*unit(tile_noise(N, 3, seed + 4, octaves=3)), 0, 1)
    on = per_cell(n*n, seed + 5, idx) < density*cluster
    return (smooth01(1 - f1/r)*(0.5 + 0.5*per_cell(n*n, seed + 6, idx))*on).astype(np.float32)

def skin(albedo_rgb, km, kf, kb, freckle):
    """A skin's maps: its albedo (the subsurface color) of mean albedo_rgb, varied by melanin over centimeters (km), in
    freckles or spots (kf; freckle: (count, density, rmin, rmax)), and by hemoglobin (kb: blotches of redness and
    capillary mottling), darker in the pores and a little in the deep furrows (light trapped there, which a normal map
    doesn't shade); its roughness (oilier plateaus, rougher furrows and pores) and its normal map"""
    h, g1, g2, pore = skin_relief()
    m = unit(tile_noise(N, 3, 521, octaves=5))
    b = np.maximum(unit(0.6*unit(tile_noise(N, 4, 522, octaves=4)) + 0.4*unit(tile_noise(N, 16, 523, octaves=3))), 0)
    fr = spots(freckle[0], 551, *freckle[1:])
    od = (km*m + kf*fr)[..., None]*MELANIN + (kb*b)[..., None]*HEMOGLOBIN + (0.04*g1 + 0.25*pore)[..., None]
    c = match_mean(np.exp(-od).astype(np.float32), albedo_rgb)
    rough = np.clip(0.38 + 0.1*np.maximum(g1, 0.5*g2) + 0.2*pore + 0.03*unit(tile_noise(N, 4, 524, octaves=4)), 0.25, 0.65)
    return c, rough.astype(np.float32), relief_normal(h, SKIN_MM)

SKIN_IOR = 1.4
# the reflection in two lobes, as skin is often rendered: the sharper sheen of its oils (the roughness map) and the
# broad one of its microrelief, the haze (half of the reflection, its roughness 0.4 of the way to 1)
SKIN_SPEC = dict(specular_ior=SKIN_IOR, specular_haze=0.5, specular_haze_spread=0.4)
SKIN_LIGHT = measured('skin2', SKIN_IOR)
SKIN_MEDIUM = measured('skin1', SKIN_IOR)
DARK_SKIN = [0.16, 0.075, 0.045]
SKIN_DARK = (DARK_SKIN,) + radius_for(DARK_SKIN, JENSEN['skin1'][0], SKIN_IOR)
SKIN_NOTE = ('Procedural skin at its real scale (a 5 cm tile): furrows about 1 mm apart, pores, {}; {}; IOR 1.4, '
             'the reflection in two lobes: an oily sheen and the haze of the microrelief')

@mat('skin_light', 'Skin (light)', 'Skin', [], tiling=250/SKIN_MM,
     blurb=SKIN_NOTE.format('freckles and redness', f"the medium measured (Jensen et al. 2001, Skin2): mean free paths "
                            f"{mfps(*SKIN_LIGHT[1:])}, the albedo its dipole's {rgb(SKIN_LIGHT[0])}"))
def _():
    C, r, s = SKIN_LIGHT
    c, rough, n = skin(C, 0.035, 0.22, 0.07, (22, 0.4, 0.4, 1.1))
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, **SKIN_SPEC), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('skin_medium', 'Skin (medium)', 'Skin', [], tiling=250/SKIN_MM,
     blurb=SKIN_NOTE.format('uneven pigment', f"the medium measured (Jensen et al. 2001, Skin1): mean free paths "
                            f"{mfps(*SKIN_MEDIUM[1:])}, the albedo its dipole's {rgb(SKIN_MEDIUM[0])}"))
def _():
    C, r, s = SKIN_MEDIUM
    c, rough, n = skin(C, 0.04, 0.16, 0.05, (26, 0.2, 0.25, 0.8))
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, **SKIN_SPEC), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

@mat('skin_dark', 'Skin (dark)', 'Skin', [], tiling=250/SKIN_MM,
     blurb=SKIN_NOTE.format('uneven pigment', f"the medium of albedo {rgb(DARK_SKIN)}: more melanin, absorbing in the "
                            f"scattering of Skin1 (Jensen et al. 2001), mean free paths {mfps(*SKIN_DARK[1:])}"))
def _():
    _, r, s = SKIN_DARK
    c, rough, n = skin(DARK_SKIN, 0.04, 0.14, 0.02, (26, 0.2, 0.25, 0.8))
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, **SKIN_SPEC), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

# ------------------------------------------------------------------------------------------- food
WHOLE_MILK = measured('wholemilk', 1.35)
@mat('whole_milk', 'Whole Milk', 'Food', [], tiling=1.0,
     blurb=f'Measured (Jensen et al. 2001): fat globules and casein scatter strongly (mean free paths '
           f'{mfps(*WHOLE_MILK[1:])}) and absorb almost nothing, so light diffuses about a centimeter (the blue less); '
           f'albedo {rgb(WHOLE_MILK[0])}, IOR 1.35')
def _():
    C, r, s = WHOLE_MILK
    return dict(subsurface_weight=1.0, subsurface_color=C, base_color=C, subsurface_radius=r, subsurface_radius_scale=s,
                specular_ior=1.35, specular_roughness=0.02), {}

KETCHUP = measured('ketchup', 1.36)
@mat('ketchup', 'Ketchup', 'Food', [], tiling=1.0,
     blurb=f'Measured (Jensen et al. 2001): little scattering, and the greens and blues absorbed (mean free paths '
           f'{mfps(*KETCHUP[1:])}, albedo {rgb(KETCHUP[0])}), so only the red diffuses, millimeters; glossy, IOR 1.36')
def _():
    C, r, s = KETCHUP
    return dict(subsurface_weight=1.0, subsurface_color=C, base_color=C, subsurface_radius=r, subsurface_radius_scale=s,
                specular_ior=1.36, specular_roughness=0.05), {}

APPLE_MM = 50.0
APPLE = measured('apple', 1.45)
@mat('red_apple', 'Red Apple', 'Food', [], tiling=250/APPLE_MM,
     blurb=f'The flesh measured (Jensen et al. 2001: mean free paths {mfps(*APPLE[1:])}, albedo {rgb(APPLE[0])}) under '
           f'the peel as a coat: anthocyanin in the coat color, streaked over a yellow ground, with corky lenticels; the '
           f'wax cuticle (IOR 1.45) its gloss')
def _():
    T = APPLE_MM
    C, r, s = APPLE
    # the anthocyanin: streaks along v (the apple's meridians), 2-4 mm wide and centimeters long, in broader flames,
    # over a blush that varies over centimeters
    streak = unit(0.55*spectral_noise(18, 1.6, 531) + 0.3*spectral_noise(7, 1.0, 532) + 0.15*spectral_noise(55, 4, 530))
    a = np.clip(0.75 + 0.25*streak + 0.2*unit(tile_noise(N, 2, 533, octaves=3)), 0, 1)
    tint = log_mix([0.86, 0.62, 0.16], [0.5, 0.012, 0.03], a)     # (the coat's transmittance, in and out)
    # lenticels: corky dots ~0.3 mm, 1.4 mm apart
    lf, _, lidx = cells(36, 36, 534, (warp(40, 0.08, T, 535), warp(40, 0.08, T, 536)))
    len_ = smooth01(1.5*(1 - lf*T/(0.1 + 0.1*per_cell(36*36, 537, lidx))))*(per_cell(36*36, 538, lidx) < 0.75)
    tint = log_mix(tint, np.broadcast_to(np.array([0.75, 0.6, 0.35], np.float32), tint.shape), len_)
    rough = np.clip(0.16 + 0.05*unit(tile_noise(N, 6, 539, octaves=4)) + 0.4*len_, 0.08, 0.6)
    h = 0.03*unit(tile_noise(N, 8, 540, octaves=4)) + 0.008*len_
    n = relief_normal(h, T)
    return dict(coat_weight=1.0, coat_ior=1.45, specular_ior=1.45, specular_roughness=0.3, subsurface_weight=1.0,
                subsurface_color=C, base_color=C, subsurface_radius=r, subsurface_radius_scale=s), \
           dict(coat_color=(tint, 'color'), coat_roughness=(rough.astype(np.float32), 'gray'),
                geometry_coat_normal=(n, 'normal', None, 1.0), geometry_normal=(n, 'normal', None, 1.0))

SALMON_MM = 60.0
SALMON = [0.5, 0.16, 0.09]     # (raw Atlantic salmon: L* about 52, a* and b* about 25)
SALMON_R = radius_for(SALMON, JENSEN_CHICKEN_SS, 1.37)
@mat('salmon_fillet', 'Salmon Fillet', 'Food', [], tiling=250/SALMON_MM,
     blurb=f"Raw salmon: muscle segments colored by astaxanthin, between white seams of fat and connective tissue; "
           f"translucent (muscle scattering as measured for chicken by Jensen et al. 2001, so mean free paths "
           f"{mfps(*SALMON_R)}), moist (IOR 1.37)")
def _():
    T = SALMON_MM
    # the seams: lines along v, 8.6 mm apart, each a chevron (a triangle wave along v, its corners rounded), their
    # width varying
    yy, xx = (np.mgrid[0:N, 0:N].astype(np.float32) + 0.5)/N
    K, P = 7, 3
    tri = np.arcsin(0.97*np.sin(2*np.pi*yy*P))/np.arcsin(0.97)
    phase = xx*K - 0.8*tri + 0.22*spectral_noise(3, 2, 541) + 0.06*spectral_noise(12, 6, 545)
    d = np.abs(phase - np.round(phase))*(T/K)                                      # mm from the seam
    w = 0.45 + 0.2*spectral_noise(3, 8, 542)
    seam = smooth01(1.2*(1 - d/np.maximum(w, 0.08)))
    # muscle fibers across the segments (fine ridges, 0.2 mm), paler near the seams
    fib = spectral_noise(8, 250, 543)
    flesh = SALMON*np.exp(0.08*unit(tile_noise(N, 5, 544, octaves=4)))[..., None]
    near = np.exp(-d/1.2)
    c = log_mix(log_mix(flesh, np.broadcast_to(np.array([0.7, 0.3, 0.17], np.float32), flesh.shape), 0.5*near),
                np.broadcast_to(np.array([0.82, 0.7, 0.58], np.float32), flesh.shape), seam)
    c = (c*(1 + 0.04*fib[..., None])).astype(np.float32)
    rough = np.clip(0.22 + 0.08*seam + 0.03*fib, 0.12, 0.45).astype(np.float32)
    h = 0.06*smooth01(np.minimum(d, 3)/3) + 0.004*fib + 0.02*seam
    r, s = SALMON_R
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, specular_ior=1.37), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(relief_normal(h, T), 'normal', None, 1.0))

# ------------------------------------------------------------------------------------------- plants
LEAF_MM = 50.0
@mat('green_leaf', 'Green Leaf (thin-walled)', 'Nature', [], tiling=250/LEAF_MM,
     blurb='Thin-walled: a leaf blade as a sheet that scatters as much through as back (the subsurface color twice its '
           'reflectance, as measured for leaves: 5-13%, the green highest), so it glows when lit from behind; veins of '
           'three orders, paler and sunk into the waxy cuticle (IOR 1.45)')
def _():
    T = LEAF_MM
    f1, f2, _ = cells(8, 8, 601, (warp(6, 0.6, T, 602), warp(6, 0.6, T, 603)))
    v2 = smooth01(1 - 0.5*(f2 - f1)*T/0.22)
    f1, f2, _ = cells(33, 33, 604, (warp(20, 0.15, T, 605), warp(20, 0.15, T, 606)))
    v3 = smooth01(1 - 0.5*(f2 - f1)*T/0.08)
    f1, f2, _ = cells(100, 100, 607, (warp(60, 0.05, T, 608), warp(60, 0.05, T, 609)))
    d4 = 0.5*(f2 - f1)*T
    v4 = smooth01(1 - d4/0.035)
    vein = np.maximum.reduce([v2, 0.75*v3, 0.4*v4])
    lam = np.array([0.11, 0.26, 0.05], np.float32)*np.exp(0.1*unit(tile_noise(N, 4, 610, octaves=4)))[..., None]
    c = log_mix(lam, np.broadcast_to(np.array([0.24, 0.42, 0.09], np.float32), lam.shape), vein)
    rough = np.clip(0.3 + 0.1*vein + 0.03*unit(tile_noise(N, 8, 611, octaves=3)), 0.2, 0.5).astype(np.float32)
    h = -0.04*v2 - 0.02*v3 - 0.008*v4 + 0.006*smooth01(d4/0.2)
    return dict(geometry_thin_walled=True, subsurface_weight=1.0, specular_ior=1.45), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(relief_normal(h, T), 'normal', None, 1.0))

PETAL_MM = 20.0
@mat('rose_petal', 'Rose Petal (thin-walled)', 'Nature', [], tiling=250/PETAL_MM,
     blurb='Thin-walled: a red petal that lets as much light through as it reflects; its velvet (conical epidermal '
           'cells, 40 um) as fuzz, fine parallel veins')
def _():
    T = PETAL_MM
    pf, _, pidx = cells(500, 500, 701)
    pap = 0.012*(1 - np.clip(pf*T/0.028, 0, 1))
    phase = (np.mgrid[0:N, 0:N][1].astype(np.float32) + 0.5)/N*57 + 1.5*spectral_noise(2, 1.5, 702)
    d = np.abs(phase - np.round(phase))*(T/57)
    vein = smooth01(1 - d/0.03)*np.clip(0.6 + 0.4*spectral_noise(3, 10, 703), 0, 1)
    red = np.array([0.5, 0.025, 0.07], np.float32)*np.exp(0.12*unit(tile_noise(N, 3, 704, octaves=4)))[..., None]
    c = log_mix(red, np.broadcast_to(np.array([0.62, 0.09, 0.13], np.float32), red.shape), 0.6*vein)
    h = pap - 0.008*vein
    return dict(geometry_thin_walled=True, subsurface_weight=1.0, specular_ior=1.45, specular_roughness=0.5,
                fuzz_weight=0.7, fuzz_color=[0.75, 0.18, 0.22], fuzz_roughness=0.5), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), geometry_normal=(relief_normal(h, T), 'normal', None, 1.0))

SUCCULENT = [0.16, 0.34, 0.16]
SUCCULENT_R = radius_for(SUCCULENT, (0.4, 0.4, 0.4), 1.45)
@mat('succulent', 'Succulent Leaf', 'Nature', [], tiling=1.0,
     blurb=f'A thick, water-storing leaf: translucent green flesh (subsurface: mean free paths {mfps(*SUCCULENT_R)}), '
           f'its glossy cuticle under a bloom of wax crystals (fuzz, bluish white), rubbed off in places')
def _():
    T = 250.0
    lum_var = np.exp(0.1*unit(tile_noise(N, 6, 801, octaves=4)))[..., None]
    c = (np.array(SUCCULENT, np.float32)*lum_var).astype(np.float32)
    rub = smooth01((tile_noise(N, 5, 802, octaves=5) - 0.36)/0.12)
    smear = 0.5 + 0.5*smooth01((spectral_noise(30, 6, 803) + 0.3)/0.8)
    bloom = (0.15 + 0.85*rub*smear).astype(np.float32)
    h = 0.15*unit(tile_noise(N, 12, 804, octaves=4))
    r, s = SUCCULENT_R
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, specular_ior=1.45,
                fuzz_color=[0.78, 0.84, 0.9], fuzz_roughness=0.6), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), fuzz_weight=(bloom, 'gray'),
                specular_roughness=((0.18 + 0.5*bloom).astype(np.float32), 'gray'),
                geometry_normal=(relief_normal(h, T), 'normal', None, 1.0))

# ------------------------------------------------------------------------------------------- plastics, stones
PP_MM = 20.0
PP = [0.85, 0.86, 0.86]
PP_R = radius_for(PP, (1.0, 1.0, 1.0), 1.49)
@mat('milky_polypropylene', 'Milky Polypropylene', 'Paint & plastic', [], tiling=250/PP_MM,
     blurb=f'Unpigmented polypropylene (IOR 1.49): its crystallites scatter (mean free path {10*PP_R[0]:.2g} mm) and '
           f'it absorbs little, so light diffuses centimeters and it glows milky; a spark-eroded mould finish (craters '
           f'of 50-80 um)')
def _():
    T = PP_MM
    f1, _, idx = cells(300, 300, 901)
    rv = per_cell(300*300, 902, idx)
    crater = smooth01(1 - (f1*T/(0.025 + 0.015*rv))**2)
    h = -0.004*(0.6 + 0.4*rv)*crater + 0.0015*spectral_noise(400, 400, 903)
    rough = np.clip(0.36 + 0.06*crater + 0.02*unit(tile_noise(N, 6, 904, octaves=3)), 0.25, 0.5).astype(np.float32)
    r, s = PP_R
    return dict(subsurface_weight=1.0, subsurface_color=PP, base_color=PP, subsurface_radius=r, subsurface_radius_scale=s,
                specular_ior=1.49), \
           dict(specular_roughness=(rough, 'gray'), geometry_normal=(relief_normal(h, T), 'normal', None, 1.0))

SILICONE = [0.55, 0.78, 0.74]
SILICONE_R = radius_for(SILICONE, (0.2, 0.2, 0.2), 1.41)
@mat('translucent_silicone', 'Translucent Silicone', 'Paint & plastic', [], tiling=1.0,
     blurb=f'Tinted silicone rubber (IOR 1.41): lightly filled, so it scatters little (mean free path '
           f'{mfps(*SILICONE_R)}) and light diffuses deep; a satin, soft-touch finish')
def _():
    r, s = SILICONE_R
    return dict(subsurface_weight=1.0, subsurface_color=SILICONE, base_color=SILICONE, subsurface_radius=r,
                subsurface_radius_scale=s, specular_ior=1.41, specular_roughness=0.35), {}

STONE_MM = 250.0
def marble_veins(seed, freq, turb, width):
    """thin veins: the zero set of a sinusoid of a turbulent field (the classic marble function): freq veins across
    the tile, meandering by turb periods over the tile and a fifth of that over a ninth of it"""
    t = np.mgrid[0:N, 0:N][1].astype(np.float32)/N*freq + turb*unit(tile_noise(N, 2, seed, octaves=3))
    t = t + 0.2*turb*unit(tile_noise(N, 9, seed + 1, octaves=4))
    return np.exp(-(np.abs(np.sin(np.pi*t))/width)**2).astype(np.float32)

MARBLE = measured('marble', 1.57)
@mat('statuary_marble', 'Statuary Marble (measured)', 'Stone', [], tiling=1.0,
     blurb=f'Measured (Jensen et al. 2001): mean free paths {mfps(*MARBLE[1:])} and almost no absorption (albedo '
           f'{rgb(MARBLE[0])}), so light diffuses millimeters, the red furthest; faint gray veins, calcite grains '
           f'(IOR 1.57), honed')
def _():
    C, r, s = MARBLE
    vein = marble_veins(921, 5, 0.7, 0.045)*np.clip(0.6 + 0.35*unit(tile_noise(N, 4, 923, octaves=3)), 0, 1)
    vein = np.maximum(vein, 0.4*marble_veins(927, 11, 0.9, 0.02)*np.clip(0.5 + 0.4*unit(tile_noise(N, 6, 928)), 0, 1))
    n, gv = core.flakes(N, 5, 0.01, 926)                                   # calcite grains ~0.6 mm, facets of ~0.6 deg
    c = match_mean(log_mix(np.broadcast_to(np.array(C, np.float32), (N, N, 3)),
                           np.broadcast_to(np.array([0.45, 0.45, 0.46], np.float32), (N, N, 3)), 0.6*vein)
                   *(0.985 + 0.03*gv)[..., None], C)
    rough = np.clip(0.24 + 0.05*(gv - 0.5), 0.18, 0.32).astype(np.float32)
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, specular_ior=1.57), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'), specular_roughness=(rough, 'gray'),
                geometry_normal=(n, 'normal', None, 1.0))

ALABASTER = [0.86, 0.84, 0.79]
ALABASTER_R = radius_for(ALABASTER, (0.8, 0.8, 0.8), 1.52)
@mat('alabaster', 'Alabaster', 'Stone', [], tiling=1.0,
     blurb=f'Fine-grained gypsum (IOR 1.52): it scatters weakly (mean free path {10*ALABASTER_R[0]:.2g} mm) and absorbs '
           f'almost nothing, so light goes centimeters in, and thin parts glow; milky clouds and amber veins, polished')
def _():
    cloud = unit(tile_noise(N, 3, 931, octaves=6))
    vein = marble_veins(932, 2, 0.8, 0.1)*np.clip(0.45 + 0.35*unit(tile_noise(N, 5, 934, octaves=3)), 0, 1)
    base = np.array(ALABASTER, np.float32)*np.exp(0.05*cloud)[..., None]
    c = match_mean(log_mix(base, np.broadcast_to(np.array([0.78, 0.6, 0.38], np.float32), base.shape), 0.7*vein), ALABASTER)
    r, s = ALABASTER_R
    return dict(subsurface_weight=1.0, subsurface_radius=r, subsurface_radius_scale=s, specular_ior=1.52,
                specular_roughness=0.08), \
           dict(subsurface_color=(c, 'color'), base_color=(c, 'color'))


# =========================================================================================== build
# materials whose roughness maps carry little detail: written at 1K (the viewer upsamples them to the layer size)
HALF_ROUGH = {'rusty_steel', 'rusted_paint', 'verdigris_copper', 'raw_plywood', 'weathered_wood', 'cork', 'pine_bark',
              'worn_painted_wood', 'worn_concrete', 'chipped_plaster', 'sandstone', 'sculpting_clay', 'lava', 'terracotta',
              'brown_leather', 'red_leather', 'quilted_leather', 'distressed_leather', 'rubber', 'kraft_paper', 'styrofoam',
              'lacquered_walnut', 'oiled_oak', 'french_polished_rosewood', 'ivory', 'cracked_ice', 'textured_plastic'}

def write(m):
    d = os.path.join(OUT, m['id']); os.makedirs(d, exist_ok=True)
    params, maps = m['fn']()
    files, tex = {}, {}
    SUFFIX = {'base_color': 'color', 'specular_roughness': 'roughness', 'geometry_normal': 'normal', 'base_metalness': 'metalness',
              'geometry_opacity': 'opacity', 'geometry_coat_normal': 'coat_normal', 'coat_roughness': 'coat_roughness',
              'subsurface_color': 'subsurface', 'fuzz_color': 'fuzz', 'emission_color': 'emission',
              'thin_film_thickness': 'film_thickness', 'transmission_scatter': 'scatter'}
    written = {}
    if 'fuzz_color' in maps and maps['fuzz_color'] is None: maps['fuzz_color'] = maps['base_color']
    for p, spec in maps.items():
        arr, kind = spec[0], spec[1]
        til = spec[2] if len(spec) > 2 and spec[2] is not None else m['tiling']
        ns = spec[3] if len(spec) > 3 and spec[3] is not None else 1.0
        res = spec[4] if len(spec) > 4 else (1024 if p == 'specular_roughness' and m['id'] in HALF_ROUGH else N)
        key = id(arr)
        if key in written: fn = written[key]
        else:
            fn = f"{m['id']}_{SUFFIX.get(p, p)}.jpg"
            path = os.path.join(d, fn)
            if kind == 'color': core.save_color(arr, path, res)
            elif kind == 'gray': core.save_gray(arr, path, res)
            else: core.save_normal(arr, path, res)
            written[key] = fn
        tex[p] = (fn, til, ns)
        if p not in params and core.TYPES[p] != 'normal':
            params[p] = [1.0, 1.0, 1.0] if core.TYPES[p] in ('color', 'vector') else 1.0
    assert len(set(f for f, _, _ in tex.values())) <= 6, m['id'] + ': more than 6 textures (the viewer would drop to 1K)'
    srcs = '; '.join(f'{c[0]} {c[1]} ({c[2]})' for c in m['credits'])
    m['credit_text'] = (f'textures from {srcs}, CC0 1.0' if srcs else 'procedural textures made for the viewer') + '.'
    core.write_mtlx(dict(id=m['id'], name=m['name'], params=params, tex=tex, credit_text=m['credit_text']), d)
    return sorted(set(f for f, _, _ in tex.values())), params

os.makedirs(OUT, exist_ok=True)
unknown = ONLY - set(m['id'] for m in MATS) if ONLY else set()
if unknown: sys.exit(f'unknown material ids: {sorted(unknown)}')
if FETCH:
    for m in MATS:
        if ONLY and m['id'] not in ONLY: continue
        for src, asset, _ in m['credits']:
            if src == 'Poly Haven': core.fetch_polyhaven(asset)
            else: core.fetch_ambientcg(asset)
index_path = os.path.join(OUT, 'index.json')
old = {it['file']: it for it in json.load(open(index_path, encoding='utf-8'))['materials']} if os.path.exists(index_path) and ONLY else {}
index = {'source': 'Texture scans from Poly Haven (https://polyhaven.com) and ambientCG (https://ambientcg.com), CC0 1.0; '
                   'OpenPBR parameters and procedural maps authored for this viewer',
         'license': 'CC0-1.0', 'materials': []}
total = 0
for m in MATS:
    f = f"{m['id']}/{m['id']}.mtlx"
    if ONLY and m['id'] not in ONLY:
        if f in old: index['materials'].append(old[f])
        continue
    d = os.path.join(OUT, m['id'])
    if os.path.isdir(d):
        for x in os.listdir(d):
            if x != 'thumb.jpg': os.remove(os.path.join(d, x))
    files, params = write(m)
    size = sum(os.path.getsize(os.path.join(d, x)) for x in os.listdir(d))
    total += size
    it = {'file': f, 'name': m['name'], 'category': m['cat'], 'textures': files, 'thumb': f"{m['id']}/thumb.jpg",
          'credit': ', '.join(sorted(set(c[0] for c in m['credits']))) or 'procedural',
          'url': m['credits'][0][2] if m['credits'] else '', 'notes': m['blurb']}
    if len(m['credits']) > 1: it['urls'] = [c[2] for c in m['credits']]
    index['materials'].append(it)
    print(f"{m['id']:26s} {len(files)} maps {size/1e6:5.2f} MB", flush=True)
with open(index_path, 'w', encoding='utf-8', newline='\n') as fh:
    json.dump(index, fh, indent=1, ensure_ascii=False)
print(f'{len(index["materials"])} materials, built {total/1e6:.1f} MB')

# NOTICE.md: the sources of every material
L = ['# Textured materials', '',
     'Most textures in this folder are derived from photoscanned PBR texture sets from [Poly Haven](https://polyhaven.com)',
     'and [ambientCG](https://ambientcg.com), both published under the',
     '[Creative Commons CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) public domain dedication',
     '(no attribution is required; we credit the sources anyway). The maps were resized to 2048 pixels (some roughness maps',
     'to 1024), processed (roughness ranges remapped, ambient occlusion multiplied into the color, a few maps rotated, masks',
     'derived from the source maps) and re-encoded as JPEG. Some maps are procedural, made for this viewer (the paint flakes,',
     'the thin-film thickness of the titanium and the pearlescent paint, the tarnish of the hammered copper and the honing',
     'of the travertine), and so are all the maps of the materials marked procedural below (the snow, the lava, the skin,',
     'the food, the plants, two plastics and two stones).', '',
     "The OpenPBR `.mtlx` files, the procedural maps, the thumbnails (`thumb.jpg`, rendered with this viewer's pathtracer) and",
     "`index.json` were made for this viewer, and are covered by the viewer's license (see `LICENSE` at the root of the",
     'repository). Everything here except the thumbnails is generated by `tools/texlib/build.py`.', '',
     '| Material | Folder | Source texture sets (CC0) |', '|---|---|---|']
for m in MATS:
    srcs = ', '.join(f'{c[0]} [{c[1]}]({c[2]})' for c in m['credits']) or 'procedural (made for this viewer)'
    L.append(f"| {m['name']} | `{m['id']}/` | {srcs} |")
with open(os.path.join(OUT, 'NOTICE.md'), 'w', encoding='utf-8', newline='\n') as fh:
    fh.write('\n'.join(L) + '\n')

