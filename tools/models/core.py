"""Helpers for building the viewer's showcase scenes (see build.py): fetching the source models, readers for glTF (node
transforms baked into the vertices), binary STL and OBJ, mesh processing (transforms, welding, normals, UV statistics),
the plinth, a minimal glb writer (one mesh, one primitive: POSITION, NORMAL, TEXCOORD_0 if the mesh has UVs, uint32
indices, no materials) and its compression (gltfpack)."""
import os, json, time, struct, base64, shutil, subprocess, urllib.request, urllib.parse, zipfile
import numpy as np

RAW = None  # the source models' folder (set by build.py)

# ---- fetching --------------------------------------------------------------------------------------------------------
_UA = {'User-Agent': 'openpbr-viewer-models/1.0'}
def _get(url):
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=_UA), timeout=300) as r: return r.read()
        except Exception as e:
            print('retrying', url, e, flush=True); time.sleep(3)
    raise RuntimeError('download failed: ' + url)

def fetch_polyhaven(asset):
    """The geometry of a Poly Haven model (its 1k glTF: the .gltf and .bin, not the textures) into RAW/<asset>/.
    Returns the .gltf path."""
    d = os.path.join(RAW, asset)
    done = os.path.join(d, 'done')
    if not os.path.exists(done):
        os.makedirs(d, exist_ok=True)
        files = json.loads(_get(f'https://api.polyhaven.com/files/{asset}'))
        e = files['gltf']['1k']['gltf']
        open(os.path.join(d, os.path.basename(e['url'])), 'wb').write(_get(e['url']))
        for rel, inc in e.get('include', {}).items():
            if rel.endswith('.bin'): open(os.path.join(d, os.path.basename(rel)), 'wb').write(_get(inc['url']))
        info = json.loads(_get(f'https://api.polyhaven.com/info/{asset}'))
        json.dump(info, open(os.path.join(d, 'info.json'), 'w'), indent=1)
        open(done, 'w').write('ok')
        print('fetched Poly Haven', asset, flush=True)
    return next(os.path.join(d, f) for f in os.listdir(d) if f.endswith('.gltf'))

def fetch_file(name, url):
    """A source file into RAW/<name>/ (once). Returns its path."""
    d = os.path.join(RAW, name)
    os.makedirs(d, exist_ok=True)
    path = os.path.join(d, os.path.basename(urllib.parse.unquote(urllib.parse.urlparse(url).path)))
    if not os.path.exists(path):
        open(path + '.part', 'wb').write(_get(url))
        os.replace(path + '.part', path)
        print('fetched', url, flush=True)
    return path

def local_file(name, filename, where):
    """A source file that can't be fetched by a script (its site wants an account): RAW/<name>/<filename>, put there by
    hand from where (a page). Returns its path."""
    path = os.path.join(RAW, name, filename)
    if not os.path.exists(path):
        raise RuntimeError(f'{path} is missing: download {filename} from {where} (a free account) and put it there')
    return path

def zip_member(zpath, suffix):
    """The largest member of a zip whose name ends with suffix, extracted (once) next to the zip under its base name
    (the zip's folders are not recreated). Returns its path."""
    with zipfile.ZipFile(zpath) as z:
        ms = [m for m in z.infolist() if not m.is_dir() and m.filename.lower().endswith(suffix)]
        if not ms: raise RuntimeError(f'no {suffix} in {zpath}')
        m = max(ms, key=lambda m: m.file_size)
        out = os.path.join(os.path.dirname(zpath), os.path.basename(m.filename))
        if not os.path.exists(out):
            with z.open(m) as src, open(out + '.part', 'wb') as dst: shutil.copyfileobj(src, dst)
            os.replace(out + '.part', out)
    return out

# ---- meshes ----------------------------------------------------------------------------------------------------------
class Mesh:
    """Triangles: P (n,3), N (n,3) or None, UV (n,2) or None (glTF convention: v = 0 at the top), I (m,3)"""
    def __init__(self, P, I, N=None, UV=None, name=''):
        self.P = np.asarray(P, np.float64); self.I = np.asarray(I, np.int64).reshape(-1, 3)
        self.N = None if N is None else np.asarray(N, np.float64)
        self.UV = None if UV is None else np.asarray(UV, np.float64)
        self.name = name
    def copy(self):
        return Mesh(self.P.copy(), self.I.copy(), None if self.N is None else self.N.copy(),
                    None if self.UV is None else self.UV.copy(), self.name)
    @property
    def bounds(self): return self.P.min(0), self.P.max(0)

def merge(meshes):
    P, N, UV, I, off = [], [], [], [], 0
    for m in meshes:
        P.append(m.P); I.append(m.I + off); off += len(m.P)
        N.append(m.N if m.N is not None else vertex_normals(m))
        UV.append(m.UV if m.UV is not None else np.zeros((len(m.P), 2)))
    return Mesh(np.concatenate(P), np.concatenate(I), np.concatenate(N), np.concatenate(UV))

def transform(m, M):
    """Apply a 4x4 matrix (the normals by its inverse transpose; the winding is kept outward under mirroring)"""
    m = m.copy()
    m.P = m.P @ M[:3, :3].T + M[:3, 3]
    if m.N is not None:
        n = m.N @ np.linalg.inv(M[:3, :3])
        m.N = n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-30)
    if np.linalg.det(M[:3, :3]) < 0: m.I = m.I[:, ::-1].copy()
    return m

def rot_y(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1.0]])
def translate(t):
    M = np.eye(4); M[:3, 3] = t; return M

def face_normals(m, unit=True):
    a, b, c = (m.P[m.I[:, k]] for k in range(3))
    n = np.cross(b - a, c - a)
    return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-30) if unit else n

def weld_positions(P, tol=0.0):
    """Index of a representative for each position (identical positions, or within tol)"""
    key = np.round(P/tol).astype(np.int64) if tol > 0 else P
    _, inv = np.unique(key, axis=0, return_inverse=True)
    return inv.reshape(-1)

def vertex_normals(m, weld=True):
    """Smooth vertex normals: face normals weighted by area and corner angle, shared across UV seams (vertices at
    the same position) when weld"""
    a, b, c = (m.P[m.I[:, k]] for k in range(3))
    fn = np.cross(b - a, c - a)  # (area-weighted)
    fnu = fn/np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-30)
    def ang(u, v):
        u = u/np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-30)
        v = v/np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-30)
        return np.arccos(np.clip((u*v).sum(1), -1, 1))
    w = [ang(b - a, c - a), ang(c - b, a - b), ang(a - c, b - c)]
    rep = weld_positions(m.P) if weld else np.arange(len(m.P))
    acc = np.zeros((rep.max() + 1, 3))
    for k in range(3): np.add.at(acc, rep[m.I[:, k]], fnu*w[k][:, None])
    n = acc[rep]
    l = np.linalg.norm(n, axis=1, keepdims=True)
    bad = l[:, 0] < 1e-9
    if bad.any():
        # (the faces around a vertex can cancel: a fin of a scan, where its two sides meet, or a triangle doubled with
        # the opposite winding; one vertex in the 2 million of a scan) the normal of one of its faces instead
        f = np.zeros((len(m.P), 3))
        for k in range(3): f[m.I[:, k]] = fnu
        n[bad] = f[bad]
        l[bad] = 1
    return n/np.maximum(l, 1e-30)

def weld(m, tol=1e-7):
    """Merge the vertices with the same position, normal and UV (quantized); drop unused vertices and degenerate
    triangles"""
    cols = [m.P]
    if m.N is not None: cols.append(m.N)
    if m.UV is not None: cols.append(m.UV)
    A = np.concatenate(cols, axis=1)
    key = np.round(A/tol).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    I = inv[m.I]
    I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 2] != I[:, 0])]
    used = np.unique(I)
    remap = -np.ones(len(first), np.int64); remap[used] = np.arange(len(used))
    src = first[used]
    return Mesh(m.P[src], remap[I], None if m.N is None else m.N[src], None if m.UV is None else m.UV[src], m.name)

# ---- statistics ------------------------------------------------------------------------------------------------------
def uv_density(m):
    """World units per UV unit: sqrt(sum of the triangles' world areas / sum of their UV areas)"""
    a, b, c = (m.P[m.I[:, k]] for k in range(3))
    aw = 0.5*np.linalg.norm(np.cross(b - a, c - a), axis=1)
    ua, ub, uc = (m.UV[m.I[:, k]] for k in range(3))
    d1, d2 = ub - ua, uc - ua
    au = 0.5*np.abs(d1[:, 0]*d2[:, 1] - d1[:, 1]*d2[:, 0])
    return float(np.sqrt(aw.sum()/au.sum())), aw, au

def uv_islands(m):
    """Number of UV islands (triangles connected through shared UV vertices: same position and same UV)"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    key = np.concatenate([m.P, m.UV], axis=1)
    _, inv = np.unique(np.round(key*1e6).astype(np.int64), axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    I = inv[m.I]
    n = inv.max() + 1
    r = np.concatenate([I[:, 0], I[:, 1]]); c = np.concatenate([I[:, 1], I[:, 2]])
    g = coo_matrix((np.ones(len(r)), (r, c)), shape=(n, n))
    k, lab = connected_components(g, directed=False)
    return k, lab[I[:, 0]]

def stats(m):
    lo, hi = m.bounds
    s = {'triangles': int(len(m.I)), 'vertices': int(len(m.P)),
         'bbox_min': [round(float(x), 3) for x in lo], 'bbox_max': [round(float(x), 3) for x in hi]}
    if m.UV is not None:
        dens, aw, au = uv_density(m)
        s['uv_cm_per_unit'] = round(dens, 3)
        s['uv_range'] = [[round(float(x), 3) for x in m.UV.min(0)], [round(float(x), 3) for x in m.UV.max(0)]]
        s['uv_degenerate_area_frac'] = round(float(aw[au < 1e-12].sum()/aw.sum()), 5)
        s['uv_islands'] = int(uv_islands(m)[0])
    return s

# ---- the plinth ------------------------------------------------------------------------------------------------------
def plinth(radius, height, bevel, y0=0.01, segments=128, bevel_segments=6, uv_scale=25.0):
    """A disc standing on y = y0: flat top and bottom, a vertical side, quarter-round bevels at both edges (smooth
    normals throughout). UVs: planar on the caps, cylindrical on the side and bevels, in units of uv_scale (cm per UV
    unit). Returns a Mesh."""
    # profile from the top center to the bottom center: (r, y, nr, ny)
    prof = [(0.0, height, 0.0, 1.0)]
    for k in range(bevel_segments + 1):  # top bevel: normal from up to outward
        t = 0.5*np.pi*k/bevel_segments
        prof.append((radius - bevel + bevel*np.sin(t), height - bevel + bevel*np.cos(t), np.sin(t), np.cos(t)))
    for k in range(bevel_segments + 1):  # bottom bevel: normal from outward to down
        t = 0.5*np.pi*k/bevel_segments
        prof.append((radius - bevel + bevel*np.cos(t), bevel - bevel*np.sin(t), np.cos(t), -np.sin(t)))
    prof.append((0.0, 0.0, 0.0, -1.0))
    prof = np.array(prof)
    # the caps (planar UVs) and the rim (the bevels and the side: u around, v the arclength down the profile) have
    # their own vertices, at the same positions where they meet
    th = np.linspace(0, 2*np.pi, segments + 1)
    cs, sn = np.cos(th), np.sin(th)
    cs[-1], sn[-1] = cs[0], sn[0]  # (the seam's two columns of vertices at exactly the same positions)
    P, N, UV, I = [], [], [], []
    def add_vertex(p, n, uv):
        P.append(p); N.append(n); UV.append(uv); return len(P) - 1
    # caps: center + ring
    for cap, (ri, rr) in (('top', (0, 1)), ('bottom', (len(prof) - 1, len(prof) - 2))):
        r, y, nr, ny = prof[rr]
        yc = prof[ri][1]
        ny_cap = 1.0 if cap == 'top' else -1.0
        c = add_vertex((0, y0 + yc, 0), (0, ny_cap, 0), (0.5, 0.5))
        ring = [add_vertex((r*c_, y0 + y, -r*s_), (0, ny_cap, 0), (0.5 + r*c_/uv_scale, 0.5 + r*s_/uv_scale))
                for c_, s_ in zip(cs, sn)]
        for k in range(segments):
            I.append((c, ring[k], ring[k + 1]) if cap == 'top' else (c, ring[k + 1], ring[k]))
    # rim: profile rings 1 .. len-2
    rim = prof[1:-1]
    seg_len = np.r_[0, np.cumsum(np.hypot(np.diff(rim[:, 0]), np.diff(rim[:, 1])))]
    rows = []
    for j, (r, y, nr, ny) in enumerate(rim):
        rows.append([add_vertex((r*c_, y0 + y, -r*s_), (nr*c_, ny, -nr*s_), (t*radius/uv_scale, seg_len[j]/uv_scale))
                     for t, c_, s_ in zip(th, cs, sn)])
    for j in range(len(rows) - 1):
        for k in range(segments):
            a, b, c, d = rows[j][k], rows[j][k + 1], rows[j + 1][k], rows[j + 1][k + 1]
            I.append((a, c, b)); I.append((b, c, d))
    m = Mesh(np.array(P), np.array(I), np.array(N), np.array(UV), 'plinth')
    assert (face_normals(m)[:segments, 1] > 0).all(), 'plinth winding'  # (the top cap's triangles face up)
    return m

# ---- glb writer ------------------------------------------------------------------------------------------------------
def write_glb(path, m, name='mesh', generator='OpenPBR-viewer tools/models'):
    """One mesh with one primitive (POSITION, NORMAL, TEXCOORD_0 if m has UVs, uint32 indices), no materials or
    textures"""
    P = m.P.astype(np.float32); N = m.N.astype(np.float32); UV = None if m.UV is None else m.UV.astype(np.float32)
    I = m.I.astype(np.uint32).reshape(-1)
    chunks, views, accs = [], [], []
    off = 0
    def add(arr, target, comp, typ, count, minmax=False):
        nonlocal off
        b = arr.tobytes()
        pad = (-len(b)) % 4
        views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(b), 'target': target})
        acc = {'bufferView': len(views) - 1, 'componentType': comp, 'count': count, 'type': typ}
        if minmax: acc['min'] = [float(x) for x in arr.min(0)]; acc['max'] = [float(x) for x in arr.max(0)]
        accs.append(acc)
        chunks.append(b + b'\0'*pad); off += len(b) + pad
        return len(accs) - 1
    ip = add(P, 34962, 5126, 'VEC3', len(P), True)
    inn = add(N, 34962, 5126, 'VEC3', len(N))
    iuv = None if UV is None else add(UV, 34962, 5126, 'VEC2', len(UV))
    ii = add(I, 34963, 5125, 'SCALAR', len(I))
    gltf = {'asset': {'version': '2.0', 'generator': generator},
            'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': name}],
            'meshes': [{'name': name, 'primitives': [{'attributes': {'POSITION': ip, 'NORMAL': inn,
                                                                      **({} if iuv is None else {'TEXCOORD_0': iuv})},
                                                       'indices': ii, 'mode': 4}]}],
            'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': off}]}
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' '*((-len(js)) % 4)
    binb = b''.join(chunks)
    total = 12 + 8 + len(js) + 8 + len(binb)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(binb), 0x004E4942)); f.write(binb)

# ---- compression -----------------------------------------------------------------------------------------------------
GLTFPACK = 'gltfpack@1.3.0'  # (meshoptimizer's glTF optimizer, run by npx)

def compress_glb(path, simplify=None):
    """Compress a glb in place with gltfpack: EXT_meshopt_compression, with the positions quantized to 16 bits (a step of
    1/65535 of the model's extent: 0.03 mm for a 2 m statue) and the normals to 12 bits (KHR_mesh_quantization); UVs stay
    floats (quantized UVs would need a texture transform in a material, and these meshes have none). A scan of 4 million
    triangles takes 96 MB uncompressed, 17 MB compressed. simplify: the ratio of triangles to keep (quadric
    simplification, before the compression). Returns the triangle and vertex counts of the result."""
    npx = shutil.which('npx')
    if not npx: raise RuntimeError('npx (Node.js) is needed to run gltfpack')
    tmp = path + '.tmp.glb'
    cmd = [npx, '--yes', GLTFPACK, '-i', path, '-o', tmp, '-cc', '-vp', '16', '-vn', '12', '-vtf']
    if simplify: cmd += ['-si', str(simplify), '-sv']
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(tmp): raise RuntimeError(f'gltfpack failed on {path}: {r.stderr or r.stdout}')
    os.replace(tmp, path)
    return glb_counts(path)

def glb_counts(path):
    """The triangle and vertex counts of a glb's meshes (from its accessors)"""
    data = open(path, 'rb').read()
    n = struct.unpack_from('<I', data, 12)[0]
    g = json.loads(data[20:20 + n])
    tris = verts = 0
    for mesh in g['meshes']:
        for p in mesh['primitives']:
            tris += g['accessors'][p['indices']]['count']//3
            verts += g['accessors'][p['attributes']['POSITION']]['count']
    return tris, verts

# ---- STL and OBJ readers ---------------------------------------------------------------------------------------------
def read_stl(path):
    """A binary STL: a Mesh with its corners welded where their positions are identical (STL stores each triangle's
    own copies), without normals or UVs"""
    data = open(path, 'rb').read()
    n = struct.unpack_from('<I', data, 80)[0]
    if 84 + 50*n != len(data): raise RuntimeError(f'{path}: not a binary STL')
    rec = np.frombuffer(data, dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), count=n, offset=84)
    P, inv = np.unique(rec['v'].reshape(-1, 3), axis=0, return_inverse=True)
    return Mesh(P.astype(np.float64), inv.reshape(-1, 3), name=os.path.basename(path))

def read_obj(path):
    """The positions and faces of an OBJ (polygons fanned into triangles; texture coordinates, normals, vertex colors,
    groups and materials ignored), as a Mesh without normals or UVs"""
    V, F = [], []
    with open(path, 'r', encoding='utf-8', errors='replace') as f:
        for line in f:
            if line.startswith('v '):
                V.append(line.split()[1:4])
            elif line.startswith('f '):
                ids = [int(t.split('/')[0]) for t in line.split()[1:]]
                ids = [i - 1 if i > 0 else len(V) + i for i in ids]  # (1-based, or negative: relative to the end)
                for k in range(1, len(ids) - 1): F.append((ids[0], ids[k], ids[k + 1]))
    return Mesh(np.array(V, np.float64), np.array(F, np.int64), name=os.path.basename(path))

# ---- glTF reader -----------------------------------------------------------------------------------------------------
_COMP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
_NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT2': 4, 'MAT3': 9, 'MAT4': 16}

def read_gltf(path):
    """The triangle primitives of the default scene of a .gltf/.glb, in world space: a list of Mesh (named after their
    node), with node transforms applied (normals by the inverse transpose, the winding flipped under mirroring)"""
    data = open(path, 'rb').read()
    bin_chunk = None
    if data[:4] == b'glTF':
        _, _, length = struct.unpack_from('<III', data, 0)
        o = 12; gltf = None
        while o < length:
            clen, ctype = struct.unpack_from('<II', data, o); o += 8
            if ctype == 0x4E4F534A: gltf = json.loads(data[o:o + clen])
            elif ctype == 0x004E4942: bin_chunk = data[o:o + clen]
            o += clen
    else:
        gltf = json.loads(data)
    if gltf.get('extensionsRequired'): raise RuntimeError(f'unsupported glTF extensions: {gltf["extensionsRequired"]}')
    base = os.path.dirname(path)
    bufs = []
    for b in gltf.get('buffers', []):
        uri = b.get('uri')
        if uri is None: bufs.append(bin_chunk)
        elif uri.startswith('data:'): bufs.append(base64.b64decode(uri.split(',', 1)[1]))
        else:
            from urllib.parse import unquote
            p = os.path.normpath(os.path.join(base, unquote(uri)))
            if os.path.dirname(p) != os.path.normpath(base) and not p.startswith(os.path.normpath(base) + os.sep):
                raise RuntimeError('buffer outside the model folder: ' + uri)
            bufs.append(open(p, 'rb').read())

    def accessor(i):
        a = gltf['accessors'][i]
        dt = np.dtype(_COMP[a['componentType']]); nc = _NCOMP[a['type']]; cnt = a['count']
        if 'bufferView' in a:
            bv = gltf['bufferViews'][a['bufferView']]
            buf = bufs[bv['buffer']]
            start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
            stride = bv.get('byteStride') or dt.itemsize*nc
            if stride == dt.itemsize*nc:
                arr = np.frombuffer(buf, dt, cnt*nc, start).reshape(cnt, nc)
            else:
                rows = np.frombuffer(buf, np.uint8, stride*(cnt - 1) + dt.itemsize*nc, start)
                arr = np.lib.stride_tricks.as_strided(rows, (cnt, dt.itemsize*nc), (stride, 1)).copy()
                arr = arr.view(dt).reshape(cnt, nc)
            arr = arr.astype(np.float64) if dt != np.uint32 else arr.astype(np.int64)
        else:
            arr = np.zeros((cnt, nc))
        if 'sparse' in a: raise RuntimeError('sparse accessors are not supported')
        if a.get('normalized'):
            arr = {np.int8: lambda x: np.maximum(x/127.0, -1), np.uint8: lambda x: x/255.0,
                   np.int16: lambda x: np.maximum(x/32767.0, -1), np.uint16: lambda x: x/65535.0}[dt.type](arr)
        return arr

    def local(node):
        if 'matrix' in node: return np.array(node['matrix'], np.float64).reshape(4, 4).T
        T = np.eye(4); R = np.eye(4); S = np.eye(4)
        if 'translation' in node: T[:3, 3] = node['translation']
        if 'rotation' in node:
            x, y, z, w = node['rotation']
            R[:3, :3] = [[1 - 2*(y*y + z*z), 2*(x*y - z*w), 2*(x*z + y*w)],
                         [2*(x*y + z*w), 1 - 2*(x*x + z*z), 2*(y*z - x*w)],
                         [2*(x*z - y*w), 2*(y*z + x*w), 1 - 2*(x*x + y*y)]]
        if 'scale' in node: S[:3, :3] = np.diag(node['scale'])
        return T @ R @ S

    out = []
    def visit(ni, parent):
        node = gltf['nodes'][ni]
        M = parent @ local(node)
        if 'mesh' in node:
            for pi, prim in enumerate(gltf['meshes'][node['mesh']]['primitives']):
                mode = prim.get('mode', 4)
                if mode != 4: raise RuntimeError(f'primitive mode {mode} is not supported')
                at = prim['attributes']
                P = accessor(at['POSITION'])
                N = accessor(at['NORMAL']) if 'NORMAL' in at else None
                UV = accessor(at['TEXCOORD_0']) if 'TEXCOORD_0' in at else None
                I = accessor(prim['indices']).reshape(-1, 3) if 'indices' in prim else np.arange(len(P)).reshape(-1, 3)
                m = Mesh(P, I.astype(np.int64), N, UV, f"{node.get('name', ni)}/{pi}")
                out.append(transform(m, M))
        for c in node.get('children', []): visit(c, M)
    sc = gltf['scenes'][gltf.get('scene', 0)] if 'scenes' in gltf else {'nodes': list(range(len(gltf['nodes'])))}
    for r in sc['nodes']: visit(r, np.eye(4))
    return out
