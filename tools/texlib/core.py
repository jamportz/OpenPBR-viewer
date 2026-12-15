"""Helpers for building the textured material library (see build.py): fetching the source texture sets, image
loading/processing (2K, linear float arrays), metal Fresnel data (F0 and the F82 tint of OpenPBR from complex IORs),
procedural maps, and the MaterialX writer."""
import os, io, re, json, time, zipfile, urllib.request
import numpy as np
from PIL import Image, ImageFile
ImageFile.MAXBLOCK = 1 << 26  # (large optimized JPEGs need a big encoder buffer)

N = 2048
RAW = None  # the source texture sets' folder (set by build.py)

def schema_types(path):
    """{parameter: type} from the viewer's schema (src/openpbr/schema.js), e.g. 'float', 'color', 'normal', 'bool'"""
    src = open(path, encoding='utf-8').read()
    return {m[0]: m[1] for m in re.findall(r"""P\(\s*'(\w+)',\s*'\w+',\s*'(\w+)'""", src)}

# ---- fetching the source texture sets (2K JPEG), into RAW/ph_<asset>/<map>.jpg and RAW/acg_<asset>/<asset>_2K-JPG_<map>.jpg
_UA = {'User-Agent': 'openpbr-viewer-texlib/1.0'}
def _get(url):
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=_UA), timeout=180) as r: return r.read()
        except Exception as e:
            print('retrying', url, e, flush=True); time.sleep(3)
    raise RuntimeError('download failed: ' + url)

def fetch_polyhaven(asset):
    d = os.path.join(RAW, 'ph_' + asset)
    if os.path.exists(os.path.join(d, 'done')): return
    os.makedirs(d, exist_ok=True)
    files = json.loads(_get(f'https://api.polyhaven.com/files/{asset}'))
    for key in ('Diffuse', 'coll1', 'nor_gl', 'Rough', 'AO', 'Metal', 'Mask'):
        e = files.get(key, {}).get('2k', {})
        e = e.get('jpg') or e.get('png')
        if not e: continue
        ext = e['url'].rsplit('.', 1)[1].lower()
        if ext not in ('jpg', 'png'): continue
        open(os.path.join(d, f'{key}.{ext}'), 'wb').write(_get(e['url']))
    open(os.path.join(d, 'done'), 'w').write('ok')
    print('fetched Poly Haven', asset, flush=True)

def fetch_ambientcg(asset):
    d = os.path.join(RAW, 'acg_' + asset)
    if os.path.exists(os.path.join(d, 'done')): return
    os.makedirs(d, exist_ok=True)
    keep = ('_Color.jpg', '_NormalGL.jpg', '_Roughness.jpg', '_Metalness.jpg', '_Opacity.jpg', '_AmbientOcclusion.jpg',
            '_Emission.jpg', '_Displacement.jpg', '_Scattering.jpg')
    with zipfile.ZipFile(io.BytesIO(_get(f'https://ambientcg.com/get?file={asset}_2K-JPG.zip'))) as z:
        for name in z.namelist():
            base = os.path.basename(name)
            if base.endswith(keep) and base.startswith(asset + '_'):
                open(os.path.join(d, base), 'wb').write(z.read(name))
    open(os.path.join(d, 'done'), 'w').write('ok')
    print('fetched ambientCG', asset, flush=True)

def srgb2lin(x): return np.where(x <= 0.04045, x/12.92, ((x + 0.055)/1.055)**2.4).astype(np.float32)
def lin2srgb(x):
    x = np.clip(x, 0.0, 1.0)
    return np.where(x <= 0.0031308, 12.92*x, 1.055*np.power(x, 1/2.4) - 0.055).astype(np.float32)

_cache = {}
def _find(rel):
    p = os.path.join(RAW, rel)
    if os.path.exists(p): return p
    base, _ = os.path.splitext(p)
    for ext in ('.jpg', '.png', '.jpeg'):
        if os.path.exists(base + ext): return base + ext
    raise FileNotFoundError(p)

def _load(rel, mode):
    key = (rel, mode)
    if key not in _cache:
        im = Image.open(_find(rel))
        if mode == 'L' and im.mode in ('I;16', 'I', 'F'):
            a = np.asarray(im, dtype=np.float32); a = a/(65535.0 if a.max() > 255 else 255.0)
            im = Image.fromarray((np.clip(a, 0, 1)*65535).astype(np.uint16))
            a = np.asarray(im.resize((N, N), Image.LANCZOS), dtype=np.float32)/65535.0
        else:
            im = im.convert(mode)
            if im.size != (N, N): im = im.resize((N, N), Image.LANCZOS)
            a = np.asarray(im, dtype=np.float32)/255.0
        _cache[key] = a
    return _cache[key].copy()

def ph(pid, key): return f'ph_{pid}/{key}.jpg'
def acg(aid, kind): return f'acg_{aid}/{aid}_2K-JPG_{kind}.jpg'

def color(rel):  # linear RGB
    return srgb2lin(_load(rel, 'RGB'))
def gray(rel):   # [0,1] single channel (data)
    return _load(rel, 'L')
def normal(rel):  # tangent-space vectors in [-1,1] (OpenGL convention: +y up in the image)
    n = _load(rel, 'RGB')*2.0 - 1.0
    return n

def lum(c): return 0.2126*c[..., 0] + 0.7152*c[..., 1] + 0.0722*c[..., 2]

def remap(x, lo, hi, gamma=1.0):
    return (lo + (hi - lo)*np.power(np.clip(x, 0, 1), gamma)).astype(np.float32)

def normalize01(x, plo=1.0, phi=99.0):
    a, b = np.percentile(x, plo), np.percentile(x, phi)
    return np.clip((x - a)/max(b - a, 1e-6), 0, 1).astype(np.float32)

def rot90(a, k=1):
    """Rotate an image by k quarter turns counterclockwise (as seen)."""
    return np.ascontiguousarray(np.rot90(a, k))

def rot90_normal(n, k=1):
    """Rotate a tangent-space normal map by k quarter turns counterclockwise: the image and its vectors."""
    n = rot90(n, k)
    for _ in range(k % 4):
        n = np.stack([-n[..., 1], n[..., 0], n[..., 2]], axis=-1)
    return n

def blend_normals(a, b, wb=1.0):
    """Reoriented normal mapping of detail b over base a (both tangent space)."""
    b = b.copy(); b[..., :2] *= wb
    t = a + np.array([0, 0, 1], np.float32); u = b*np.array([-1, -1, 1], np.float32)
    r = t*np.sum(t*u, axis=-1, keepdims=True)/np.maximum(t[..., 2:3], 1e-4) - u
    return r/np.linalg.norm(r, axis=-1, keepdims=True)

def blur(x, sigma):
    from PIL import ImageFilter
    if x.ndim == 2:
        im = Image.fromarray((np.clip(x, 0, 1)*255 + 0.5).astype(np.uint8))
        return np.asarray(im.filter(ImageFilter.GaussianBlur(sigma)), dtype=np.float32)/255.0
    return np.stack([blur(x[..., i], sigma) for i in range(x.shape[-1])], axis=-1)

def tile_noise(size, freq, seed, octaves=4, persistence=0.5):
    """Tileable fractal value noise in [0,1] (periodic on the image)."""
    rng = np.random.default_rng(seed)
    out = np.zeros((size, size), np.float32); amp, tot = 1.0, 0.0
    for o in range(octaves):
        f = freq*(2**o)
        g = rng.random((f, f)).astype(np.float32)
        # bicubic-ish periodic upsampling via FFT zero-padding (smooth, exactly periodic)
        G = np.fft.fft2(g)
        H = np.zeros((size, size), np.complex64)
        h = f//2
        H[:h, :h] = G[:h, :h]; H[:h, -h:] = G[:h, -h:]; H[-h:, :h] = G[-h:, :h]; H[-h:, -h:] = G[-h:, -h:]
        up = np.real(np.fft.ifft2(H))*(size*size)/(f*f)
        up = (up - up.mean())/(up.std() + 1e-6)
        out += amp*up; tot += amp; amp *= persistence
    out /= tot
    return np.clip(0.5 + 0.18*out, 0, 1).astype(np.float32)

def flakes_normal(size, cell, tilt, seed):
    """Metallic-paint flakes: a Voronoi-like cell pattern (periodic), each cell a flat facet with a random tilt."""
    return flakes(size, cell, tilt, seed)[0]

def flakes(size, cell, tilt, seed):
    """Paint flakes: a Voronoi-like cell pattern (periodic), each cell a flat facet with a random tilt.
    Returns (normals, a uniform random value per flake)."""
    rng = np.random.default_rng(seed)
    nc = size//cell
    jitter = rng.random((nc, nc, 2)).astype(np.float32)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    cy, cx = yy/cell, xx/cell
    iy, ix = np.floor(cy).astype(int), np.floor(cx).astype(int)
    best = np.full((size, size), 1e9, np.float32); bid = np.zeros((size, size, 2), int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            jy, jx = (iy + dy) % nc, (ix + dx) % nc
            py = iy + dy + jitter[jy, jx, 0]; px = ix + dx + jitter[jy, jx, 1]
            d = (cy - py)**2 + (cx - px)**2
            m = d < best
            best[m] = d[m]; bid[m, 0] = jy[m]; bid[m, 1] = jx[m]
    # random facet normal per cell: tilt angle ~ |N(0, tilt)|, uniform azimuth
    th = np.abs(rng.normal(0, tilt, (nc, nc))).astype(np.float32); ph = rng.random((nc, nc)).astype(np.float32)*2*np.pi
    t, p = th[bid[..., 0], bid[..., 1]], ph[bid[..., 0], bid[..., 1]]
    rv = rng.random((nc, nc)).astype(np.float32)[bid[..., 0], bid[..., 1]]
    return np.stack([np.sin(t)*np.cos(p), np.sin(t)*np.sin(p), np.cos(t)], axis=-1).astype(np.float32), rv

def voronoi(size, cells, seed, warp=None):
    """Periodic Voronoi diagram of cells x cells jittered feature points: per pixel, the distances (in cell units) to
    the nearest and the second-nearest point, and the nearest's index. warp: (dy, dx) offsets of the pixels, in cell
    units (at most ~0.35, the search being over the 3x3 neighboring cells), to bend the borders."""
    rng = np.random.default_rng(seed)
    jit = rng.random((cells, cells, 2)).astype(np.float32)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)*(cells/size)
    if warp is not None: yy = yy + warp[0]; xx = xx + warp[1]
    iy, ix = np.floor(yy).astype(np.int32), np.floor(xx).astype(np.int32)
    f1 = np.full((size, size), 1e9, np.float32); f2 = f1.copy(); idx = np.zeros((size, size), np.int32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            jy, jx = (iy + dy) % cells, (ix + dx) % cells
            d = np.sqrt((yy - (iy + dy + jit[jy, jx, 0]))**2 + (xx - (ix + dx + jit[jy, jx, 1]))**2)
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d))
            idx = np.where(closer, jy*cells + jx, idx)
            f1 = np.where(closer, d, f1)
    return f1, f2, idx

def height_normal(h, strength):
    """Tangent-space normals (OpenGL: +y up in the image) of a periodic height map h (strength: height per texel
    of slope 1 is strength*h): n = normalize(-dh/du, -dh/dv, 1), v up (image rows go down)."""
    dx = 0.5*(np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1))
    dy = 0.5*(np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0))
    n = np.stack([-strength*dx, strength*dy, np.ones_like(h)], axis=-1)
    return (n/np.linalg.norm(n, axis=-1, keepdims=True)).astype(np.float32)

# ---- blackbody emission: Planck's law integrated against the CIE 1931 color matching functions (the multi-lobe fit
# of Wyman, Sloan and Shirley 2013), as linear Rec.709 and luminance (cd/m^2)
def _cie_xyz_bar(lam):
    g = lambda x, mu, s1, s2: np.exp(-0.5*((x - mu)/np.where(x < mu, s1, s2))**2)
    x = 1.056*g(lam, 599.8, 37.9, 31.0) + 0.362*g(lam, 442.0, 16.0, 26.7) - 0.065*g(lam, 501.1, 20.4, 26.2)
    y = 0.821*g(lam, 568.8, 46.9, 40.5) + 0.286*g(lam, 530.9, 16.3, 31.1)
    z = 1.217*g(lam, 437.0, 11.8, 36.0) + 0.681*g(lam, 459.0, 26.0, 13.8)
    return x, y, z

def blackbody(T):
    """For temperatures T (K, an array): the emitted color as linear Rec.709 radiance in cd/m^2 units of luminance
    (so lum(result) is the luminance in nits)."""
    T = np.asarray(T, np.float64)
    lam = np.arange(380.0, 781.0, 5.0)
    xb, yb, zb = _cie_xyz_bar(lam)
    l = lam*1e-9
    B = 2*6.62607e-34*2.99792e8**2/l**5/np.expm1(0.0143878/(l*T[..., None]))  # W/(m^2 sr m)
    dl = 5e-9
    X, Y, Z = (683.0*np.sum(B*c, axis=-1)*dl for c in (xb, yb, zb))
    r = 3.2406*X - 1.5372*Y - 0.4986*Z
    g = -0.9689*X + 1.8758*Y + 0.0415*Z
    b = 0.0557*X - 0.2040*Y + 1.0570*Z
    return np.maximum(np.stack([r, g, b], axis=-1), 0.0)

# ---- metal Fresnel: F0 and the F82 tint (OpenPBR's specular_color for metals) from complex IORs at ~(630, 532, 465) nm
NK = {
    'Au':    ((0.183, 0.421, 1.373), (3.424, 2.346, 1.770)),
    'Ag':    ((0.159, 0.145, 0.135), (3.929, 3.190, 2.381)),
    'Cu':    ((0.270, 1.040, 1.180), (3.410, 2.590, 2.400)),
    'Al':    ((1.346, 0.965, 0.617), (7.475, 6.400, 5.303)),
    'Fe':    ((2.911, 2.950, 2.585), (3.089, 2.932, 2.767)),
    'Cr':    ((3.107, 3.181, 2.323), (3.331, 3.329, 3.135)),
    'CuZn':  ((0.444, 0.527, 1.094), (3.695, 2.765, 1.829)),
}
def fresnel_conductor(mu, n, k):
    eta = complex(n, k); s2 = 1 - mu*mu
    ct = np.sqrt(1 - s2/(eta*eta))
    rs = (mu - eta*ct)/(mu + eta*ct); rp = (eta*mu - ct)/(eta*mu + ct)
    return 0.5*(abs(rs)**2 + abs(rp)**2)

# F0 of metals (linear Rec.709, integrated over the primaries' bands; Hoffman, "Physics and Math of Shading", 2015)
F0 = {'Au': [1.0, 0.766, 0.336], 'Cu': [0.955, 0.638, 0.538], 'Al': [0.913, 0.922, 0.924], 'Ag': [0.972, 0.960, 0.915],
      'Fe': [0.562, 0.565, 0.578], 'Cr': [0.549, 0.556, 0.554], 'Ti': [0.542, 0.497, 0.449], 'Ni': [0.660, 0.609, 0.526],
      'Zn': [0.664, 0.824, 0.850], 'CuZn': [0.910, 0.778, 0.423], 'Pt': [0.673, 0.637, 0.585]}

def metal(name):
    """(F0, F82 tint) of a metal: the base_color and specular_color of OpenPBR's F82-tint model."""
    n3, k3 = NK[name]; mub = 1/7
    F0_, tint = [], []
    for n, k in zip(n3, k3):
        f0 = fresnel_conductor(1.0, n, k)
        fs = f0 + (1 - f0)*(1 - mub)**5
        F0_.append(f0); tint.append(min(1.0, fresnel_conductor(mub, n, k)/fs))
    return [round(float(x), 4) for x in F0.get(name, F0_)], [round(float(x), 4) for x in tint]

# ---- writing (JPEG, the quality lowered until the file is under a size cap)
def _save_capped(im, path, cap, q0, qmin, subsampling):
    for q in range(q0, qmin - 1, -2):
        b = io.BytesIO()
        kw = dict(format='JPEG', quality=q, optimize=True)
        if im.mode == 'RGB': kw['subsampling'] = subsampling
        im.save(b, **kw)
        if b.tell() <= cap or q <= qmin: break
    open(path, 'wb').write(b.getvalue())

def save_color(a_lin, path, size=N):
    im = Image.fromarray((lin2srgb(a_lin)*255 + 0.5).astype(np.uint8), 'RGB')
    if size != N: im = im.resize((size, size), Image.LANCZOS)
    _save_capped(im, path, 1.3e6*(size/N)**2, 90, 80, 2)
def save_gray(a, path, size=N):
    im = Image.fromarray((np.clip(a, 0, 1)*255 + 0.5).astype(np.uint8), 'L')
    if size != N: im = im.resize((size, size), Image.LANCZOS)
    _save_capped(im, path, 0.7e6*(size/N)**2, 90, 80, 0)
def save_normal(n, path, size=N):
    n = n/np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
    n[..., 2] = np.maximum(n[..., 2], 0.0)
    im = Image.fromarray((np.clip(n*0.5 + 0.5, 0, 1)*255 + 0.5).astype(np.uint8), 'RGB')
    if size != N: im = im.resize((size, size), Image.LANCZOS)
    _save_capped(im, path, 1.6e6*(size/N)**2, 92, 76, 0)

TYPES = None  # {parameter: type}, from schema_types (set by build.py)
def mxtype(p):
    t = TYPES[p]
    return {'float': 'float', 'color': 'color3', 'vector': 'vector3', 'normal': 'vector3'}[t]

def fmt(v):
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (list, tuple)): return ', '.join(fmt(x) for x in v)
    s = f'{v:.4f}'.rstrip('0').rstrip('.')
    return s if s not in ('-0', '') else '0'

def write_mtlx(m, d):
    """m: id, name, src (credit text), params {name: value}, tex {param: (file, tiling, normal_scale)}"""
    i = m['id']
    L = ['<?xml version="1.0"?>', '<materialx version="1.39" colorspace="lin_rec709">',
         f"  <!-- {m['name']}: {m['credit_text']}",
         '       OpenPBR parameters authored for the OpenPBR viewer. Colors are linear Rec.709; color textures are sRGB-encoded. -->',
         f'  <open_pbr_surface name="SR_{i}" type="surfacesshader">'.replace('surfacesshader', 'surfaceshader')]
    for p, v in m['params'].items():
        if p in m['tex'] and TYPES.get(p) == 'normal': continue
        if p in m['tex']: continue
        if p == 'geometry_thin_walled': L.append(f'    <input name="{p}" type="boolean" value="{fmt(bool(v))}" />'); continue
        L.append(f'    <input name="{p}" type="{mxtype(p)}" value="{fmt(v)}" />')
    for p in m['tex']:
        L.append(f'    <input name="{p}" type="{mxtype(p)}" nodegraph="NG_{i}" output="out_{p}" />')
    L += ['  </open_pbr_surface>', f'  <surfacematerial name="{i}" type="material">',
          f'    <input name="surfaceshader" type="surfaceshader" nodename="SR_{i}" />', '  </surfacematerial>']
    if m['tex']:
        L += [f'  <nodegraph name="NG_{i}">', '    <texcoord name="texcoord" type="vector2" />']
        places = {}
        for p, (file, t, ns) in m['tex'].items():
            if t != 1 and t not in places:
                nm = f'place{len(places) + 1}' if len(set(x[1] for x in m['tex'].values()) - {1}) > 1 else 'place'
                places[t] = nm
                L += [f'    <place2d name="{nm}" type="vector2">', '      <input name="texcoord" type="vector2" nodename="texcoord" />',
                      f'      <input name="scale" type="vector2" value="{fmt(1/t)}, {fmt(1/t)}" />', '    </place2d>']
        for p, (file, t, ns) in m['tex'].items():
            tc = places.get(t, 'texcoord')
            ty = mxtype(p)
            factor = m['params'].get(p)
            if TYPES[p] == 'normal':
                L += [f'    <image name="tex_{p}" type="vector3">', f'      <input name="file" type="filename" value="{file}" />',
                      f'      <input name="texcoord" type="vector2" nodename="{tc}" />', '    </image>',
                      f'    <normalmap name="nmap_{p}" type="vector3">', f'      <input name="in" type="vector3" nodename="tex_{p}" />']
                if ns != 1: L.append(f'      <input name="scale" type="float" value="{fmt(ns)}" />')
                L += ['    </normalmap>', f'    <output name="out_{p}" type="vector3" nodename="nmap_{p}" />']
                continue
            cs = ' colorspace="srgb_texture"' if ty == 'color3' else ''
            L += [f'    <image name="tex_{p}" type="{ty}">', f'      <input name="file" type="filename" value="{file}"{cs} />',
                  f'      <input name="texcoord" type="vector2" nodename="{tc}" />', '    </image>']
            node = f'tex_{p}'
            unit = (factor is None or factor == 1 or (isinstance(factor, (list, tuple)) and all(x == 1 for x in factor)))
            if not unit:
                L += [f'    <multiply name="mul_{p}" type="{ty}">', f'      <input name="in1" type="{ty}" nodename="tex_{p}" />',
                      f'      <input name="in2" type="{ty}" value="{fmt(factor)}" />', '    </multiply>']
                node = f'mul_{p}'
            L.append(f'    <output name="out_{p}" type="{ty}" nodename="{node}" />')
        L.append('  </nodegraph>')
    L += ['</materialx>', '']
    with open(os.path.join(d, f'{i}.mtlx'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('\n'.join(L))
