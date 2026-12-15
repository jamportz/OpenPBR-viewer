"""Convert texture sets on this computer into OpenPBR materials for the viewer's local library: <repo>/local/materials
(index.json, and per material <id>/<id>.mtlx, its 2K maps and meta.json). It's for texture sets that can't be published
with the viewer (Megascans and other licensed assets) and for any others you have. The dev server serves that folder at
materials/local/ (vite.config.js), and the library window shows its materials ("Local" categories). It's outside
public/, so it's never part of the build, never deployed, and .gitignore keeps it out of the repository.

    python tools/texlib/local.py <source_dir> [--only id,...] [--force] [--real-size] [--jobs n] [--index-only]

<source_dir> is searched recursively for texture sets laid out in one of three ways:
  - Megascans surfaces (Bridge's downloads): <id>.json (name, scan area, categories, tags) and <id>_<res>_<Map>.jpg
    (Albedo, Roughness, Gloss, Normal, AO, Specular, Displacement, ...);
  - ambientCG sets: <Asset>_<res>[-JPG|-PNG]_<Map>.jpg|png (Color, Roughness, NormalGL, NormalDX or Normal,
    AmbientOcclusion, Metalness, Displacement);
  - other sets: <name>_<MAP>[_<res>] (DIFFUSE or COLOR, NRM, OCC, DISP, ROUGH, GLOSS).
Masks meant to be layered over other materials (fingerprints, scratches, smudges, decals, imperfections), non-square
sets, archives (unzip them first) and ambientCG sets that the textured library already uses are skipped, and so are the
materials converted already (by this version of the conversion; --force converts them again, --only converts just
those materials). --jobs: conversions in parallel (8 by default). --index-only rewrites index.json from the materials'
meta.json (after adding thumbnails).

The conversion is automatic: from the maps, and from what the set is (its folder, name, categories and tags):
  - base_color: the albedo (sRGB), with the ambient occlusion multiplied in (a softened power: the scans' albedos have
    none, and the viewer has no other occlusion at this scale);
  - specular_roughness: the roughness map (perceptual roughness, as OpenPBR's), or 1 - gloss;
  - geometry_normal: the normal map, its convention (OpenGL or DirectX) found from the displacement map where there is
    one (the sign of the correlation of its green channel with the height's slope), else from the file name;
  - metals: base_metalness from the metalness map, or from Megascans' specular map (its F0: 0.04 for dielectrics,
    above 0.5 for metals);
  - subsurface scattering for skin, marble, wax, snow and clay; fuzz for fabrics; diffuse roughness for rough
    dielectrics (stone, concrete, plaster, ground, bark);
  - tiling: the scan's real size (a Megascans scan area; one UV unit is 25 cm of surface on the shader ball), else
    a typical size for the kind of material, but at most 50 cm per tile: a 2K map of a 2 m scan has texels of 1 mm,
    which the shader ball (its sphere is 7.5 cm across) shows blurred, and a wall's bricks would be larger than the
    sphere. So larger scans are shown smaller than life, which their notes say (convert with --real-size, or set the
    texture scale in the viewer, for a large model).
The thumbnails (thumb.jpg, renders of the material) aren't made here: until there's one, the library's card shows a
swatch of the color map (swatch.jpg).
Needs Python 3 with numpy and Pillow.
"""
import sys, os, re, json, argparse
os.environ.setdefault('OPENBLAS_NUM_THREADS', '4')  # (the conversions run in parallel: not 64 BLAS threads each)
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)  # (core.py, next to this script)
import numpy as np
from PIL import Image
import core
from core import srgb2lin, lum, blur, N

ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'local', 'materials')
UV_CM = 25.0  # (cm of surface per UV unit on the shader ball)
MAX_TILE_CM = 50.0  # (the largest tile, unless --real-size: see above)
VERSION = 3  # (of the conversion: the materials an older one converted are converted again)
Image.MAX_IMAGE_PIXELS = None
core.TYPES = core.schema_types(os.path.join(ROOT, 'src', 'openpbr', 'schema.js'))

SKIP = re.compile(r'fingerprint|scratch|smudge|smear|decal|imperfection|grunge|atlas', re.I)

# ---- finding the texture sets
MS_MAPS = {'albedo': 'color', 'roughness': 'roughness', 'gloss': 'gloss', 'normal': 'normal', 'ao': 'ao',
           'specular': 'specular', 'displacement': 'height', 'metalness': 'metalness'}
ACG_MAPS = {'color': 'color', 'roughness': 'roughness', 'normalgl': 'normal', 'normaldx': 'normal_dx', 'normal': 'normal_any',
            'ambientocclusion': 'ao', 'metalness': 'metalness', 'displacement': 'height'}
GEN_MAPS = {'diffuse': 'color', 'color': 'color', 'albedo': 'color', 'nrm': 'normal_any', 'normal': 'normal_any',
            'occ': 'ao', 'ao': 'ao', 'disp': 'height', 'rough': 'roughness', 'roughness': 'roughness', 'gloss': 'gloss'}
RES = r'(?:\d+K|\d+k)'
RE_MS = re.compile(r'^([A-Za-z0-9]{5,10})_' + RES + r'_([A-Za-z]+)\.(jpg|jpeg|png)$')
RE_ACG = re.compile(r'^([A-Z][A-Za-z]+\d{3}[A-Z]?)_' + RES + r'(?:-(?:JPG|PNG))?_([A-Za-z]+)\.(jpg|jpeg|png)$')
RE_GEN = re.compile(r'^(.+?)[ _](?:' + RES + r'_)?(DIFFUSE|COLOR|NRM|OCC|DISP|ROUGH|GLOSS)(?:_' + RES + r')?\.(jpg|jpeg|png)$', re.I)

def resolution(f):
    m = re.search(r'(\d+)[Kk]', os.path.basename(f))
    return int(m.group(1)) if m else 0

def find_sets(src):
    sets = {}
    def add(key, kind, name, folder, slot, path, **extra):
        s = sets.setdefault(key, dict(kind=kind, name=name, folder=folder, maps={}, **extra))
        if slot not in s['maps'] or resolution(path) > resolution(s['maps'][slot]): s['maps'][slot] = path
    for dirpath, dirs, files in os.walk(src):
        dirs.sort(); rel = os.path.relpath(dirpath, src).replace('\\', '/')
        folder = rel.split('/')[0] if rel != '.' else ''
        jsons = {f[:-5].rstrip('0'): os.path.join(dirpath, f) for f in files if f.endswith('.json')}
        zips = {}
        for f in files:  # (Megascans' archives and previews carry the asset's name: <Name>_<id>_<res>_surface_ms.zip,
            # <Name>_<id>_surface_Preview.png)
            m = re.match(r'^(.+)_([A-Za-z0-9]{5,10})_(?:' + RES + r'_surface_ms\.zip|surface_Preview\.png)$', f)
            if m: zips[m.group(2)] = m.group(1).replace('_', ' ')
        for f in sorted(files):
            p = os.path.join(dirpath, f)
            # (ambientCG's names first: "Rock035_4K_Roughness" would also pass for a Megascans id)
            m = RE_ACG.match(f)
            if m and m.group(2).lower() in ACG_MAPS:
                add(('acg', m.group(1)), 'ambientcg', m.group(1), folder, ACG_MAPS[m.group(2).lower()], p, asset=m.group(1))
                continue
            m = RE_MS.match(f)
            if m and m.group(2).lower() in MS_MAPS:
                i = m.group(1)
                add(('ms', dirpath, i), 'megascans', zips.get(i, i), folder, MS_MAPS[m.group(2).lower()], p, asset=i,
                    meta=jsons.get(i.rstrip('0')) or jsons.get(i))
                continue
            m = RE_GEN.match(f)
            if m and m.group(2).lower() in GEN_MAPS:
                add(('gen', dirpath, m.group(1).strip()), 'other', m.group(1).strip(), folder, GEN_MAPS[m.group(2).lower()], p)
    return [s for s in sets.values() if 'color' in s['maps']]

# ---- loading (to N x N float arrays; 8K sources are reduced while decoding)
def load(path, mode):
    im = Image.open(path)
    if im.format == 'JPEG': im.draft(mode, (2*N, 2*N))
    if im.mode in ('I;16', 'I;16B', 'I', 'F'):
        a = np.asarray(im, dtype=np.float32)
        a = a/(65535.0 if a.max() > 255 else 255.0)
        k = max(1, max(a.shape)//(2*N))
        if k > 1: a = a[:a.shape[0]//k*k, :a.shape[1]//k*k].reshape(a.shape[0]//k, k, a.shape[1]//k, k).mean(axis=(1, 3))
        a = np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((N, N), Image.LANCZOS), dtype=np.float32)
        return np.clip(a, 0, 1) if mode == 'L' else np.repeat(np.clip(a, 0, 1)[..., None], 3, axis=-1)
    im = im.convert(mode)
    k = max(1, max(im.size)//(2*N))
    if k > 1: im = im.reduce(k)
    if im.size != (N, N): im = im.resize((N, N), Image.LANCZOS)
    return np.asarray(im, dtype=np.float32)/255.0

def square(path):
    w, h = Image.open(path).size
    return abs(w - h) <= 0.01*max(w, h)

def gl_sign(n, h):
    """+1 if the normal map is OpenGL-style (+y up in the image), -1 if DirectX-style, 0 if it can't be told: the sign of
    the correlation of its green channel with the slope of the height along the rows (rows go down, v up: an OpenGL map's
    green is +dh/drow, see core.height_normal), made relative to that of its red channel with -dh/dcolumn (positive, unless
    the map is of depth rather than height)"""
    hs = blur(h, 2.0)
    dy = 0.5*(np.roll(hs, -1, 0) - np.roll(hs, 1, 0)); dx = 0.5*(np.roll(hs, -1, 1) - np.roll(hs, 1, 1))
    cy = np.corrcoef(n[..., 1].ravel(), dy.ravel())[0, 1]; cx = np.corrcoef(n[..., 0].ravel(), -dx.ravel())[0, 1]
    if not (abs(cx) > 0.1 and abs(cy) > 0.1): return 0
    return int(np.sign(cy)*np.sign(cx))

# ---- what a set is: the OpenPBR parameters that its kind calls for
def words(s):
    meta = {}
    if s.get('meta'):
        try: meta = json.load(open(s['meta'], encoding='utf-8'))
        except Exception: meta = {}
    tags = [s['folder'], title(s['name'])] + list(meta.get('categories') or []) + list(meta.get('tags') or [])
    if meta.get('name'): tags.append(meta['name'])
    return ' '.join(str(t) for t in tags).lower(), meta

def scan_size_cm(meta):
    for kv in meta.get('meta') or []:
        if kv.get('key') == 'scanArea':
            m = re.match(r'\s*([\d.]+)\s*x\s*([\d.]+)\s*m', str(kv.get('value')))
            if m: return 100.0*float(m.group(1))
    return None

KINDS = [  # (keywords, which start words; kind; typical size in cm when the set doesn't give one)
    (r'skin|creature|flesh', 'skin', 30), (r'marble|onyx', 'marble', 100), (r'snow|ice\b', 'snow', 100), (r'wax\b', 'wax', 25),
    (r'soil|mud\b|dirt', 'rough', 200),  # (before the sculpting clay: "soil clay")
    (r'clay\b|sculpt|rake\b', 'clay', 25), (r'fabric|carpet|cloth|textile|wool|velvet|knit', 'fabric', 50),
    (r'metal|steel|iron|rust|alumin|copper|brass', 'metal', 100), (r'wood|plank|timber', 'wood', 100),
    (r'concrete|plaster|brick|asphalt|rock|stone|ground|soil|sand|gravel|wall|cement|bark|grass|leaves|forest|moss|dirt|'
     r'mud|lava', 'rough', 200)]

def kind_of(w):
    for kw, k, size in KINDS:
        if re.search(r'\b(?:' + kw + ')', w): return k, size
    return 'plain', 100

def slug(s): return re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')

def title(s):
    s = re.sub(r'\s+\d+(\.\d+)?\s*x\s*\d+(\.\d+)?\s*m\b', '', s, flags=re.I)  # ("Brick Facade 2x2 M")
    s = re.sub(r'(?<=[a-z])(?=[A-Z0-9])', ' ', s.replace('_', ' ')).strip()   # ("PaintedPlaster006")
    return s[:1].upper() + s[1:]

def display_name(s, meta):
    # (a Megascans set without its JSON or archive has only its id: named after its folder)
    name = meta.get('name') or s['name']
    return title(name) if name != s.get('asset') or s['kind'] != 'megascans' else f"{title(s['folder'] or 'Surface')} {name}"

def convert(s, d, src, real_size=False):
    w, meta = words(s)
    kind, size = kind_of(w)
    scan = scan_size_cm(meta)
    size = scan or size
    tile = size if real_size else min(size, MAX_TILE_CM)
    M = s['maps']
    c = srgb2lin(load(M['color'], 'RGB'))
    if 'ao' in M: c = c*np.power(load(M['ao'], 'L'), 0.8)[..., None]
    P, maps, feats = {}, {}, []
    if 'roughness' in M: maps['specular_roughness'] = (load(M['roughness'], 'L'), 'gray')
    elif 'gloss' in M: maps['specular_roughness'] = (1 - load(M['gloss'], 'L'), 'gray')
    else: P['specular_roughness'] = 0.5
    # the normal map: its convention from the height map, else from its name
    slot = next((k for k in ('normal', 'normal_dx', 'normal_any') if k in M), None)
    if slot:
        n = load(M[slot], 'RGB')*2 - 1
        sign = gl_sign(n, load(M['height'], 'L')) if 'height' in M else 0
        if sign == 0: sign = -1 if slot == 'normal_dx' else 1
        if sign < 0: n[..., 1] = -n[..., 1]
        maps['geometry_normal'] = (n.astype(np.float32), 'normal')
        feats.append('normal map' + (' (DirectX, converted)' if sign < 0 else ''))
    # metals: the metalness map, or the F0 of Megascans' specular map
    m = None
    if 'metalness' in M: m = load(M['metalness'], 'L')
    elif kind == 'metal' and 'specular' in M:
        f0 = lum(srgb2lin(load(M['specular'], 'RGB')))
        m = np.clip((f0 - 0.1)/0.4, 0, 1)
    if m is not None and float(np.mean(m > 0.5)) > 0.005:
        maps['base_metalness'] = (m.astype(np.float32), 'gray'); feats.append(f'metalness ({100*float(np.mean(m > 0.5)):.0f}% metal)')
    # subsurface: the radius is OpenPBR's mean free path (1/sigma_t), and subsurface_color the albedo of the whole medium,
    # inverted to the single-scattering albedo alpha: a channel diffuses about mfp/sqrt(3 (1 - alpha)), so its albedo alone
    # makes it go further (a light skin's red, of albedo 0.75, 4.6 mean free paths; its blue, of 0.26, one). The radii
    # are transport mean free paths as measured (Jensen et al. 2001 for skin and marble), which differ between the
    # channels only where the scattering or the absorption by itself does (not for snow: its grains scatter all alike)
    if kind == 'skin':
        P.update(subsurface_weight=1.0, subsurface_radius=0.1, subsurface_radius_scale=[1.0, 0.8, 0.6], specular_ior=1.4)
        feats.append('subsurface scattering (skin: mean free paths of 1, 0.8 and 0.6 mm)')
    elif kind == 'marble':
        P.update(subsurface_weight=1.0, subsurface_radius=0.05, subsurface_radius_scale=[1.0, 0.85, 0.75], specular_ior=1.57)
        feats.append('subsurface scattering (calcite, IOR 1.57: mean free path 0.5 mm, as measured for marble)')
    elif kind == 'snow':
        P.update(subsurface_weight=1.0, subsurface_radius=0.5, subsurface_radius_scale=[1.0, 1.0, 1.0], specular_ior=1.31)
        feats.append('subsurface scattering (grains of ice, IOR 1.31: mean free path 5 mm, light diffuses centimeters deep)')
    elif kind == 'wax':
        P.update(subsurface_weight=1.0, subsurface_radius=0.15, subsurface_radius_scale=[1.0, 1.0, 1.0], specular_ior=1.44)
        feats.append('subsurface scattering (wax: mean free path 1.5 mm, light diffuses centimeters deep)')
    elif kind == 'clay':
        P.update(subsurface_weight=0.5, subsurface_radius=0.1, subsurface_radius_scale=[1.0, 1.0, 1.0], base_diffuse_roughness=0.5)
        feats.append('soft subsurface scattering (oil-based clay: mean free path 1 mm)')
    elif kind == 'fabric':
        l = lum(c)[..., None]
        maps['fuzz_color'] = (np.clip((l + 0.8*(c - l))*1.15, 0, 1).astype(np.float32), 'color')
        P.update(fuzz_weight=0.7, fuzz_roughness=0.6, base_diffuse_roughness=1.0)
        feats.append('fuzz (fiber sheen), diffuse roughness 1')
    elif kind == 'rough':
        P['base_diffuse_roughness'] = 0.8; feats.append('diffuse roughness 0.8')
    elif kind == 'wood':
        P['base_diffuse_roughness'] = 0.4
    maps['base_color'] = (np.clip(c, 0, 1).astype(np.float32), 'color')
    if P.get('subsurface_weight', 0) > 0: maps['subsurface_color'] = maps['base_color']
    tiling = UV_CM/tile
    # write: the maps (2K JPEG), the MaterialX document, meta.json
    os.makedirs(d, exist_ok=True)
    for x in os.listdir(d):
        if x != 'thumb.jpg': os.remove(os.path.join(d, x))
    i = os.path.basename(d)
    SUFFIX = {'base_color': 'color', 'specular_roughness': 'roughness', 'geometry_normal': 'normal', 'base_metalness': 'metalness',
              'fuzz_color': 'fuzz'}
    tex, written = {}, {}
    for p, (arr, kindm) in maps.items():
        if id(arr) not in written:
            fn = f'{i}_{SUFFIX.get(p, p)}.jpg'
            {'color': core.save_color, 'gray': core.save_gray, 'normal': core.save_normal}[kindm](arr, os.path.join(d, fn))
            written[id(arr)] = fn
        tex[p] = (written[id(arr)], tiling, 1.0)
        if p not in P and core.TYPES[p] != 'normal': P[p] = [1.0, 1.0, 1.0] if core.TYPES[p] in ('color', 'vector') else 1.0
    sw = Image.fromarray((core.lin2srgb(maps['base_color'][0][:N*2//3])*255 + 0.5).astype(np.uint8), 'RGB')
    sw.resize((300, 200), Image.LANCZOS).save(os.path.join(d, 'swatch.jpg'), quality=85)
    credit, lic = {'megascans': ('Quixel Megascans', 'Megascans license: not to be redistributed'),
                   'ambientcg': ('ambientCG', 'CC0')}.get(s['kind'], ('Unknown source', 'license unknown: kept local'))
    name = display_name(s, meta)
    credit_text = f'converted from {credit} texture set {s.get("asset") or s["name"]} ({lic}) by tools/texlib/local.py.'
    core.write_mtlx(dict(id=i, name=name, params=P, tex=tex, credit_text=credit_text), d)
    if scan and tile < scan: where = f'a {scan/100:g} m scan at {tile/100:g} m per tile ({100*tile/scan:.0f}% of its real size)'
    elif scan: where = f'{tile/100:g} m per tile (its real size)'
    else: where = f'{tile/100:g} m per tile'
    notes = f'{credit}, {where}' + (': ' + ', '.join(feats) if feats else '')
    info = {'file': f'{i}/{i}.mtlx', 'name': name, 'category': title(s['folder'] or 'Other'), 'textures': sorted(set(written.values())),
            'credit': credit, 'license': lic, 'notes': notes, 'source': os.path.relpath(M['color'], src).replace('\\', '/'),
            'converter': VERSION, 'real_size': real_size}
    with open(os.path.join(d, 'meta.json'), 'w', encoding='utf-8') as fh: json.dump(info, fh, indent=1, ensure_ascii=False)
    return info

def convert_job(job):
    s, d, src, real_size = job
    try: return convert(s, d, src, real_size), None
    except Exception as e: return None, f'{type(e).__name__}: {e}'

def up_to_date(d, real_size):
    try:
        with open(os.path.join(d, 'meta.json'), encoding='utf-8') as fh: m = json.load(fh)
        return m.get('converter') == VERSION and m.get('real_size', False) == real_size
    except (OSError, ValueError): return False

def write_index():
    items = []
    for i in sorted(os.listdir(OUT)):
        p = os.path.join(OUT, i, 'meta.json')
        if not os.path.exists(p): continue
        it = json.load(open(p, encoding='utf-8'))
        it['thumb'] = f'{i}/thumb.jpg' if os.path.exists(os.path.join(OUT, i, 'thumb.jpg')) else f'{i}/swatch.jpg'
        items.append(it)
    items.sort(key=lambda it: (it['category'], it['name']))
    index = {'source': 'texture sets on this computer, converted by tools/texlib/local.py (not for redistribution: see each '
                       "material's license)", 'materials': items}
    with open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(index, fh, indent=1, ensure_ascii=False)
    print(f'{len(items)} materials in {OUT}')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('src')
    ap.add_argument('--only', default='', help='convert these materials (ids, comma-separated), and no others')
    ap.add_argument('--force', action='store_true', help='convert again the materials that are up to date')
    ap.add_argument('--real-size', action='store_true', help="tile at the scans' real size, however large")
    ap.add_argument('--jobs', type=int, default=8, help='conversions in parallel')
    ap.add_argument('--index-only', action='store_true', help='only write index.json')
    a = ap.parse_args()
    src = os.path.abspath(a.src)
    os.makedirs(OUT, exist_ok=True)
    if not a.index_only:
        # (the ambientCG sets that the textured library already uses: its materials are curated)
        with open(os.path.join(ROOT, 'public', 'materials', 'textured', 'index.json'), encoding='utf-8') as fh: lib = json.load(fh)
        used = {u.split('id=')[-1] for it in lib['materials'] for u in (it.get('urls') or [it.get('url', '')]) if 'ambientcg' in u}
        only = set(x for x in a.only.split(',') if x)
        jobs, ids, current = [], set(), 0
        for s in find_sets(src):
            label = f"{s['folder']}/{s.get('asset') or s['name']}"
            if SKIP.search(s['name'] + ' ' + s['folder'] + ' ' + os.path.basename(s['maps']['color'])):
                print('skipped (a mask, not a material):', label); continue
            if s['kind'] == 'ambientcg' and s['asset'] in used:
                print('skipped (in the textured library):', label); continue
            if not square(s['maps']['color']):
                print('skipped (not square):', label); continue
            w, meta = words(s)
            name = display_name(s, meta)
            i = slug(name) + (f"_{s['asset']}" if s['kind'] == 'megascans' and not name.endswith(s['asset']) else '')
            if i in ids: i += '_' + slug(os.path.basename(os.path.dirname(s['maps']['color'])))  # (same name, other folder)
            ids.add(i)
            if only and i not in only: continue
            d = os.path.join(OUT, i)
            if not only and not a.force and up_to_date(d, a.real_size):
                current += 1; continue
            jobs.append((s, d, src, a.real_size))
        print(f'{len(jobs)} to convert' + (f' ({current} up to date)' if current else ''), flush=True)
        if jobs:
            from concurrent.futures import ProcessPoolExecutor, as_completed
            with ProcessPoolExecutor(max(1, min(a.jobs, len(jobs)))) as ex:
                futures = {ex.submit(convert_job, j): os.path.basename(j[1]) for j in jobs}
                for f in as_completed(futures):
                    info, err = f.result()
                    print(f"{futures[f]:40s} {info['category']:10s} {info['notes']}" if info else f'{futures[f]}: failed ({err})',
                          flush=True)
    write_index()
