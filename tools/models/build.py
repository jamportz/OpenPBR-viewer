"""Build the viewer's showcase scenes from CC0 models: public/<scene>/openpbr_objects.glb (the object that receives the
material: one mesh, one primitive with POSITION, NORMAL, TEXCOORD_0 (if the source has UVs) and uint32 indices, no
materials), public/<scene>/neutral_objects.glb (the props: a turntable plinth) and public/<scene>/NOTICE.md (source,
author, license, changes).

The sources: models from Poly Haven (with UVs, modeled at real size), and high-resolution scans from the Smithsonian's
Open Access 3D collection, Keenan Crane's model repository, the Thorvaldsens Museum (Copenhagen; scanned with Scan the
World) and SMK, the National Gallery of Denmark (its cast collection). The scans have no usable UVs (photogrammetry
atlases, cut into many small charts, which a tiling texture can't use; or none): the viewer projects textures triplanar
on models without UVs, at the same real size. The Thorvaldsen scans are structured-light scans of the marbles: crisp
detail in the geometry (the hair of a mane, feathers), where a photogrammetry mesh of the same triangle count (the
Smithsonian's) is soft, its detail in its photographic texture.

Usage, from the repository root (numpy and scipy, and Node.js for gltfpack, run by npx; the sources are cached in
<raw_dir>, about 1 GB):

    python -I tools/models/build.py <raw_dir> [scene,...]

The Thorvaldsen scans are on MyMiniFactory, whose downloads need a (free) account: put them in <raw_dir> by hand (the
error message says where). The glb files are compressed by gltfpack (meshopt; see core.compress_glb), which the viewer
decodes (GLTFLoader's MeshoptDecoder).

Conventions: Y up, 1 unit = 1 cm, objects at their real size (Poly Haven models are modeled at real size, in meters),
centered at x = z = 0, front towards +Z, standing on a plinth that stands on the ground plane (y = 0.01). The UVs are
rescaled so that one UV unit spans UV_CM cm of surface (as on the standard shader ball), so that the tiling of the
textured material library gives features their real size on every scene. Prints each scene's statistics as JSON.
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import core
from core import (Mesh, fetch_polyhaven, fetch_file, local_file, zip_member, read_gltf, read_stl, read_obj, merge,
                  transform, rot_y, translate, weld, vertex_normals, uv_density, plinth, write_glb, compress_glb, stats)

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PUBLIC = os.path.join(ROOT, 'public')
Y0 = 0.01     # the ground plane's height
UV_CM = 25.0  # cm of surface per UV unit

PH_LICENSE = ('[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (public domain dedication; see '
              'https://polyhaven.com/license)')
SI_LICENSE = ('[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (Smithsonian Open Access: the '
              'record\'s usage is "CC0"; see https://www.si.edu/openaccess)')
KC_LICENSE = ('[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (the archive\'s LICENSE.txt: "Keenan '
              'Crane has waived all copyright and related or neighboring rights to Inigo the Dragon and all material in '
              'this archive")')

TM_LICENSE = ('[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (the Thorvaldsens Museum: "The STL '
              'files can be downloaded for free, ready to 3D print and for the community to reuse under an open (CC0) '
              'license", https://artsandculture.google.com/story/gAUBgpUf20abkw; its photographs are CC0 too, see '
              'https://kataloget.thorvaldsensmuseum.dk/en/colophon/copyright)')
SMK_LICENSE = ('[Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) (SMK, the National Gallery of '
               'Denmark: the rights of the record and of its 3D files, in SMK\'s open API, https://api.smk.dk; "free of '
               'known copyright restrictions")')

def ph_source(asset):
    """(the .gltf path, Poly Haven info) of a Poly Haven model"""
    path = fetch_polyhaven(asset)
    info = json.load(open(os.path.join(os.path.dirname(path), 'info.json'), encoding='utf-8'))
    return path, info

def ph_parts(asset):
    """The model's primitives in cm (Poly Haven glTF files are Y up, in meters), and its info"""
    path, info = ph_source(asset)
    parts = read_gltf(path)
    for p in parts: p.P *= 100.0
    return parts, info

def part(parts, name):
    return next(p for p in parts if p.name.split('/')[0] == name)

def place(m, M):
    return transform(m, M)

def ph_credit(asset, info):
    authors = ', '.join(f'{a} ({r})' if r != 'All' else a for a, r in info['authors'].items())
    return f"[{info['name']}](https://polyhaven.com/a/{asset}) by {authors}, from [Poly Haven](https://polyhaven.com)"

# ---- the scenes ------------------------------------------------------------------------------------------------------
# Each returns (the object Mesh, the plinth options, the NOTICE text). The object is in cm, Y up, front towards +Z, at
# any height: finish() centers it (on `center`, else on the center of its bounding box) and stands it on the plinth
# (radius and height in cm).

def lion_head():
    parts, info = ph_parts('lion_head')
    obj = merge(parts)  # the head and its square base (two closed shells)
    return obj, dict(radius=16.5, height=1.4, center=(0.0, 0.0)), {
        'label': 'Lion Head',
        'what': 'a carved lion head with a flowing mane on a square base, 43.6 cm tall: deep concavities and overhangs '
                '(occlusion, interreflection, subsurface scattering in the mane), large smooth areas on the face',
        'source': [('lion_head', info)],
        'changes': 'geometry only (materials and textures removed); its two meshes merged; converted to cm; stood on a '
                   'turntable plinth (in neutral_objects.glb); UVs scaled to 25 cm per UV unit.'}

def zip_loops(m, A, B):
    """Triangles closing the gap between two boundary loops A and B (vertex index lists, each ordered along its
    boundary half-edges and facing each other: they run in opposite directions), consistently wound with the mesh:
    every new triangle traverses the loops' boundary edges in reverse. Advances along the shorter diagonal."""
    A = list(A); B = list(B)
    P = m.P
    # start at the closest pair; A is walked backwards, B forwards (the same direction around the gap)
    d = np.linalg.norm(P[A][:, None, :] - P[B][None, :, :], axis=2)
    i0, j0 = np.unravel_index(np.argmin(d), d.shape)
    na, nb = len(A), len(B)
    tris = []
    ia, jb = 0, 0  # steps taken
    while ia < na or jb < nb:
        a = A[(i0 - ia) % na]; a_next = A[(i0 - ia - 1) % na]
        b = B[(j0 + jb) % nb]; b_next = B[(j0 + jb + 1) % nb]
        adv_a = jb >= nb or (ia < na and np.linalg.norm(P[a_next] - P[b]) <= np.linalg.norm(P[a] - P[b_next]))
        if adv_a: tris.append((a, a_next, b)); ia += 1
        else: tris.append((b, a, b_next)); jb += 1
    return np.array(tris)

def boundary_loops(m):
    """The boundary loops of a mesh (over welded positions): lists of vertex indices, each in the direction of its
    boundary half-edges"""
    rep = core.weld_positions(m.P)
    F = rep[m.I]
    he = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    keys = set(map(tuple, he))
    bnd = [tuple(e) for e in he if (e[1], e[0]) not in keys]
    nxt = {a: b for a, b in bnd}
    # a representative original vertex of each welded position
    first = {}
    for v, r in enumerate(rep): first.setdefault(r, v)
    loops, seen = [], set()
    for a, _ in bnd:
        if a in seen: continue
        loop, v = [], a
        while v not in seen:
            seen.add(v); loop.append(first[v]); v = nxt[v]
        loops.append(loop)
    return loops

def horse_statue():
    parts, info = ph_parts('horse_statue_01')
    # the horse with the top of its base, and the base's side (open at the top): stitched into one closed surface
    obj = merge(parts)
    obj = weld(obj, 1e-6)
    loops = boundary_loops(obj)
    assert len(loops) == 2, len(loops)
    strip = zip_loops(obj, loops[0], loops[1])
    # (the strip, 0.3 mm wide, gets its own vertices, with the UVs of the nearest vertex of the first loop: its UVs
    # don't span the two loops' UV islands, nor affect the tangents of the surfaces it joins)
    vs, inv = np.unique(strip, return_inverse=True)
    A = np.array(loops[0])
    near = A[np.argmin(np.linalg.norm(obj.P[vs][:, None] - obj.P[A][None], axis=2), axis=1)]
    n0 = len(obj.P)
    obj = Mesh(np.concatenate([obj.P, obj.P[vs]]), np.concatenate([obj.I, n0 + inv.reshape(-1, 3)]),
               np.concatenate([obj.N, obj.N[vs]]), np.concatenate([obj.UV, obj.UV[near]]))
    assert not boundary_loops(obj), 'the horse is still open'
    # turned towards the camera (it rears towards -X): a three-quarter view from +Z
    obj = place(obj, rot_y(45))
    return obj, dict(radius=8.5, height=0.8, center=(0.0, 0.0)), {
        'label': 'Rearing Horse',
        'what': 'a porcelain figurine of a rearing horse on a round base, 22 cm tall: thin legs, ears and a flowing '
                'mane and tail (translucency, subsurface scattering, refraction), smooth muscular body',
        'source': [('horse_statue_01', info)],
        'changes': 'geometry only (materials and textures removed); the horse and its base merged and the seam between '
                   'them closed (a watertight surface); converted to cm; turned by 45 degrees about the vertical; '
                   'stood on a turntable plinth (in neutral_objects.glb); UVs scaled to 25 cm per UV unit.'}

def tea_set():
    parts, info = ph_parts('tea_set_01')
    P = lambda n: part(parts, 'tea_set_01_' + n)
    def center_xz(m):
        # the center of the foot (the vertices near the bottom): the axis of a turned piece, whatever its handles
        foot = m.P[m.P[:, 1] < m.bounds[0][1] + 0.3]
        lo, hi = foot.min(0), foot.max(0)
        return np.array([(lo[0] + hi[0])/2, 0, (lo[2] + hi[2])/2])
    # the teapot with its lid, the spout (+Z in the source) turned towards +X
    pot = merge([P('teapot_01'), P('teapot_01_lid')])
    pot = place(pot, rot_y(90) @ translate(-center_xz(P('teapot_01'))))
    pot = place(pot, translate([-6.0, -pot.bounds[0][1], -4.0]))
    # the sugar bowl with its lid
    bowl = merge([P('sugar_cup_01'), P('sugar_cup_01_lid')])
    bowl = place(bowl, rot_y(20) @ translate(-center_xz(P('sugar_cup_01'))))
    bowl = place(bowl, translate([-15.0, -bowl.bounds[0][1], 10.5]))
    # a cup on a saucer: the cup's foot on the saucer's surface; the handle towards the camera, on the right
    saucer = P('saucer_circular_04'); cup = P('cup_small_01')
    saucer = place(saucer, translate(-center_xz(saucer)))
    saucer = place(saucer, translate([0, -saucer.bounds[0][1], 0]))
    cup = place(cup, rot_y(-135) @ translate(-center_xz(cup)))
    # the saucer's top surface height by radius (upward-facing vertices), the cup's lowest points by radius
    rs = np.hypot(saucer.P[:, 0], saucer.P[:, 2]); up = saucer.N[:, 1] > 0.5
    bins = np.arange(0, 8.0, 0.1)
    top = np.array([saucer.P[up & (np.abs(rs - r) < 0.15), 1].max(initial=-1e9) for r in bins])
    rc = np.hypot(cup.P[:, 0], cup.P[:, 2])
    low = cup.P[:, 1] < cup.bounds[0][1] + 1.0
    h = max(np.interp(rc[k], bins, top) - cup.P[k, 1] for k in np.nonzero(low)[0])
    cup = place(cup, translate([0, h - 0.02, 0]))
    cs = merge([saucer, cup])
    cs = place(cs, translate([11.0, 0, 7.0]))
    obj = merge([pot, bowl, cs])
    return obj, dict(radius=23.0, height=1.0, center=None), {
        'label': 'Tea Set',
        'what': 'a Victorian porcelain tea set: a teapot, a sugar bowl and a cup on its saucer, 16.4 cm tall: thin '
                'walls, handles, a spout and lids (glazes, coats, glass, subsurface scattering, refraction)',
        'source': [('tea_set_01', info)],
        'changes': 'geometry only (materials and textures removed); the teapot, the sugar bowl, a cup and a saucer '
                   'chosen from the set and arranged (the cup set on the saucer), merged; converted to cm; stood on a '
                   'turntable plinth (in neutral_objects.glb); UVs scaled to 25 cm per UV unit.'}

def throw_pillows():
    parts, info = ph_parts('throw_pillows_01')
    obj = merge(parts)
    return obj, dict(radius=52.0, height=2.0, center=None), {
        'label': 'Throw Pillows',
        'what': 'two throw pillows leaning on each other, 45 cm tall: soft folds, wrinkles and creases (fabrics, '
                'fuzz/sheen, velvet, leather)',
        'source': [('throw_pillows_01', info)],
        'changes': 'geometry only (materials and textures removed); the two pillows merged; converted to cm; stood on '
                   'a plinth (in neutral_objects.glb); UVs scaled to 25 cm per UV unit.'}

def lambis_shell():
    parts, info = ph_parts('lambis_shell')
    obj = merge(parts)
    return obj, dict(radius=9.5, height=0.6, center=None), {
        'label': 'Spider Conch Shell',
        'what': 'a spider conch (Lambis) shell, 14 cm long: curved spines, ridges and a glossy aperture (nacre, thin '
                'film, subsurface scattering, ceramics)',
        'source': [('lambis_shell', info)],
        'changes': 'geometry only (materials and textures removed); converted to cm; stood on a turntable plinth (in '
                   'neutral_objects.glb); UVs scaled to 25 cm per UV unit.'}

def hurricane_lantern():
    parts, info = ph_parts('Lantern_01')
    obj = merge(parts)  # the frame, the burner, the tank and the glass globe
    return obj, dict(radius=8.0, height=0.8, center=(0.0, 0.0)), {
        'label': 'Hurricane Lantern',
        'what': 'a hurricane lantern, 29.4 cm tall: wire guards, a bail handle, a burner, a tank and a glass globe '
                '(metals, anisotropy, coats, glass; many thin parts)',
        'source': [('Lantern_01', info)],
        'changes': 'geometry only (materials and textures removed); its meshes (including the globe) merged; '
                   'converted to cm; stood on a turntable plinth (in neutral_objects.glb); UVs scaled to 25 cm per UV '
                   'unit.'}

# ---- high-resolution scans (no UVs: see the header) ---------------------------------------------------------------------
def rot_x(deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])
def scale(k):
    M = np.eye(4); M[:3, :3] *= k; return M

def scan(m):
    """A scan as an object: smooth vertex normals (area- and angle-weighted), no UVs"""
    m.N = vertex_normals(m)
    m.UV = None
    return m

SI_3D = 'https://3d.si.edu/object/3d/'
def si_credit(title, record, package, page):
    return (f'[{title}]({SI_3D}{page}) ({record}), Smithsonian Institution, from the Smithsonian\'s Open Access 3D '
            f'collection (package {package}, via https://3d-api.si.edu)')

def brain_coral():
    pkg = '87738412-3acd-45d1-bff4-3ab67093470e'
    z = fetch_file('si_brain_coral', f'https://3d-api.si.edu/content/document/3d_package:{pkg}/resources/usnm_74947-print_ready.zip')
    m = read_stl(zip_member(z, '.stl'))            # (in meters, the dome towards -Y)
    m = transform(m, rot_x(180) @ scale(100.0))    # cm, the dome up
    return scan(m), dict(radius=7.5, height=1.0, center=None, sink=0.3), {
        'label': 'Brain Coral',
        'what': 'a brain coral (Diploria labyrinthiformis) skeleton, 10.8 cm across: a dome covered in a maze of ridges '
                'and valleys, a scan of 1 million triangles (subsurface scattering, roughness, occlusion in the '
                'valleys)',
        'credits': [si_credit('Diploria labyrinthiformis', 'USNM 74947, National Museum of Natural History', pkg,
                              f'diploria-labyrinthiformis:{pkg}')],
        'license': SI_LICENSE,
        'changes': 'the print-ready STL (the geometry only); the duplicate vertices of its triangles welded; turned '
                   'upright (its dome up) and converted to cm; smooth vertex normals; no UVs; stood on a turntable '
                   'plinth (in neutral_objects.glb), sunk into it 3 mm (its underside isn\'t flat).'}

def to_height(m, cm):
    """Scale a mesh (Y up) to a height in cm (a catalog's), for scans whose units aren't the object's"""
    lo, hi = m.bounds
    return transform(m, scale(cm/(hi[1] - lo[1])))

def tm_credit(title, number, mmf):
    return (f'[{title}](https://kataloget.thorvaldsensmuseum.dk/en/{number}) ({number}), Bertel Thorvaldsen, Thorvaldsens '
            f'Museum, Copenhagen; the museum\'s scan with Scan the World, '
            f'[on MyMiniFactory](https://www.myminifactory.com/object/{mmf})')

def smk_credit(title, number):
    return (f'[{title}](https://open.smk.dk/artwork/image/{number}) ({number}), SMK, the National Gallery of Denmark (its '
            f'Royal Cast Collection), from SMK\'s open 3D files (https://api.smk.dk/api/v1/art/?object_number={number})')

def recumbent_lion():
    m = read_stl(local_file('tm_recumbent_lion', 'a121-lion.stl', 'https://www.myminifactory.com/object/3d-print-recumbent-lion-107911'))
    m = to_height(transform(m, rot_x(-90)), 88.0)    # (Z up, 130 units long: Y up, the catalog's height; facing +Z)
    return scan(m), dict(radius=100.0, height=4.0, center=None), {
        'label': 'Recumbent Lion',
        'what': 'Bertel Thorvaldsen\'s recumbent lion (for the monument to Karl Philipp von Schwarzenberg, 1825), marble, '
                '173 cm long and 88 cm high: the locks of the mane, the fur, the paws, on a slab; a structured-light '
                'scan of 4 million triangles (marble with subsurface scattering, bronze, plaster, stone)',
        'credits': [tm_credit('Recumbent lion', 'A121', '3d-print-recumbent-lion-107911')],
        'license': TM_LICENSE,
        'changes': 'the STL (4 million triangles, in arbitrary units); turned Y up and scaled to the catalog\'s height '
                   '(88 cm); smooth vertex normals; no UVs; stood on a turntable plinth (in neutral_objects.glb).'}

def ganymede():
    m = read_obj(local_file('tm_ganymede', 'a44-ganymede-and-jupiter.obj',
                            'https://www.myminifactory.com/object/3d-print-ganymede-with-jupiter-s-eagle-107780'))
    m = to_height(transform(m, rot_x(-90)), 93.3)    # (Z up: Y up, the catalog's height; facing +Z)
    return scan(m), dict(radius=72.0, height=3.0, center=None), {
        'label': 'Ganymede with Jupiter\'s Eagle',
        'what': 'Bertel Thorvaldsen\'s Ganymede with Jupiter\'s eagle (1817), marble, 93 cm high and 120 cm wide: the '
                'eagle\'s feathers, the boy\'s curls and his Phrygian cap, the cup and the jug; a structured-light scan of '
                '4 million triangles (marble with subsurface scattering, bronze, plaster)',
        'credits': [tm_credit('Ganymede with Jupiter\'s Eagle', 'A44', '3d-print-ganymede-with-jupiter-s-eagle-107780')],
        'license': TM_LICENSE,
        'changes': 'the OBJ (4 million triangles, in arbitrary units); turned Y up and scaled to the catalog\'s height '
                   '(93.3 cm; its width comes out 120 cm, the catalog\'s 118.3); smooth vertex normals; no UVs; stood on '
                   'a turntable plinth (in neutral_objects.glb).'}

def head_of_david():
    s = fetch_file('smk_head_of_david', 'https://api.smk.dk/api/v1/download-3d/ht24wq097_smk55-kas2232-head-of-david.stl')
    m = to_height(transform(read_stl(s), rot_x(-90)), 137.0)  # (Z up, 200 units high: Y up, the record's height)
    return scan(m), dict(radius=55.0, height=3.0, center=None), {
        'label': 'Head of David',
        'what': 'the head of Michelangelo\'s David, a plaster cast of 1890 from the statue (1501-04), 137 cm high: the '
                'curls, the eyes, the furrowed brow; a scan of 1.1 million triangles (marble, plaster, bronze, stone)',
        'credits': [smk_credit('Davids hoved (Head from the statue of David), after Michelangelo', 'KAS2232')],
        'license': SMK_LICENSE,
        'changes': 'the full STL (1.1 million triangles); turned Y up and scaled to the record\'s height (137 cm); smooth '
                   'vertex normals; no UVs; stood on a turntable plinth (in neutral_objects.glb).'}

def augustus():
    s = fetch_file('smk_augustus', 'https://api.smk.dk/api/v1/download-3d/6682x851h_smk-kas65-augustus-prima-porta.stl')
    m = transform(read_stl(s), rot_x(-90) @ scale(0.1))  # (in mm, Z up: cm, Y up; facing +Z)
    return scan(m), dict(radius=80.0, height=4.0, center=None, simplify=0.4), {
        'label': 'Augustus of Prima Porta',
        'what': 'the Augustus of Prima Porta (the marble of the 1st century in the Vatican Museums), a plaster cast, '
                '223 cm high: the reliefs of the cuirass (the return of the standards, a chariot, the sky god), the '
                'folds of the cloak, the fringes; a scan of 10 million triangles, simplified to 4 million (marble, '
                'bronze, plaster, painted polychromy)',
        'credits': [smk_credit('Augustus fra Prima Porta (Augustus of Prima Porta)', 'KAS65')],
        'license': SMK_LICENSE,
        'changes': 'the full STL (10 million triangles, in mm); turned Y up and converted to cm; smooth vertex normals '
                   '(from the full scan); simplified to 40% of its triangles (quadric simplification: gltfpack); no UVs; '
                   'stood on a turntable plinth (in neutral_objects.glb).'}

def washington_bust():
    pkg = 'd8c63fde-4ebc-11ea-b77f-2e728ce88125'
    g = fetch_file('si_washington_bust', f'https://3d-api.si.edu/content/document/3d_package:{pkg}/resources/gw_bust-150k-4096.glb')
    parts = read_gltf(g)                            # (the bust and its socle, in mm, Y up, facing -Z)
    for q in parts: q.UV = None
    obj = transform(merge(parts), rot_y(180) @ scale(0.1))
    obj.N = None
    return scan(obj), dict(radius=15.0, height=1.5, center=None), {
        'label': 'Marble Bust',
        'what': 'a marble bust of George Washington after Giuseppe Ceracchi, in a toga, on a round socle, 82 cm tall: '
                'curls, the folds of the drapery, smooth skin (subsurface scattering in marble and plaster, '
                'polished and weathered stone); a scan of 300,000 triangles',
        'credits': [si_credit('George Washington', 'NPG.70.4, National Portrait Gallery', pkg, f'george-washington:{pkg}')],
        'license': SI_LICENSE,
        'changes': 'the 150k-triangle glTF model of the bust and of its socle (the geometry only: its textures and '
                   'UVs left out); merged; turned to face +Z and converted to cm; smooth vertex normals; stood on a '
                   'turntable plinth (in neutral_objects.glb).'}

def dragon():
    z = fetch_file('kc_inigo', 'https://www.cs.cmu.edu/~kmcrane/Projects/ModelRepository/inigo.zip')
    m = read_obj(zip_member(z, 'dragon-meshed.obj'))  # (Y up, facing +Z, 5.58 units tall; vertex colors ignored)
    lo, hi = m.bounds
    m = transform(m, scale(24.0/(hi[1] - lo[1])))     # (a figurine 24 cm tall)
    return scan(m), dict(radius=12.0, height=1.0, center=None), {
        'label': 'Inigo the Dragon',
        'what': 'a cartoon dragon, made 24 cm tall: scales, plates, horns, claws and thin wings; a mesh of 500,000 '
                'triangles meshed from a signed distance function (skin with subsurface scattering, metals, thin '
                'film, translucent wings)',
        'credits': ['[Inigo the Dragon](https://www.cs.cmu.edu/~kmcrane/Projects/ModelRepository/) by Keenan Crane, '
                    'from his 3D model repository'],
        'license': KC_LICENSE,
        'changes': 'the meshed OBJ (dragon-meshed.obj: the geometry only, its vertex colors left out); scaled to 24 cm '
                   'tall (the model has no real size); smooth vertex normals; no UVs; stood on a turntable plinth (in '
                   'neutral_objects.glb).'}

SCENES = {
    'lion-head': lion_head,
    'horse-statue': horse_statue,
    'tea-set': tea_set,
    'throw-pillows': throw_pillows,
    'lambis-shell': lambis_shell,
    'hurricane-lantern': hurricane_lantern,
    'brain-coral': brain_coral,
    'marble-bust': washington_bust,
    'dragon': dragon,
    'recumbent-lion': recumbent_lion,
    'ganymede': ganymede,
    'head-of-david': head_of_david,
    'augustus': augustus,
}

# ---- output ----------------------------------------------------------------------------------------------------------
def finish(scene, obj, opts, notice):
    obj = weld(obj, 1e-7)
    lo, hi = obj.bounds
    c = opts.get('center')
    cx, cz = ((lo[0] + hi[0])/2, (lo[2] + hi[2])/2) if c is None else c
    height = hi[1] - lo[1]
    ph = opts['height']
    sink = opts.get('sink', max(0.02, 5e-4*height))  # (sunk into the plinth a little: no gap or coplanar faces)
    obj.P += [-cx, Y0 + ph - sink - lo[1], -cz]
    raw_density = None
    if obj.UV is not None:
        raw_density, _, _ = uv_density(obj)
        obj.UV *= raw_density/UV_CM
    assert np.isfinite(obj.N).all() and np.allclose(np.linalg.norm(obj.N, axis=1), 1, atol=1e-3)
    props = plinth(opts['radius'], ph, opts.get('bevel', min(0.3*ph, 0.5)), y0=Y0, uv_scale=UV_CM)

    d = os.path.join(PUBLIC, scene)
    os.makedirs(d, exist_ok=True)
    write_glb(os.path.join(d, 'openpbr_objects.glb'), obj, scene)
    write_glb(os.path.join(d, 'neutral_objects.glb'), props, 'plinth')
    s = stats(obj)
    s['triangles'], s['vertices'] = compress_glb(os.path.join(d, 'openpbr_objects.glb'), opts.get('simplify'))
    compress_glb(os.path.join(d, 'neutral_objects.glb'))
    if raw_density is not None: s['uv_cm_per_unit_source'] = round(raw_density, 2)
    s['plinth'] = {'radius': opts['radius'], 'height': ph, 'top_y': round(Y0 + ph, 3)}
    s['size_cm'] = [round(float(x), 1) for x in (obj.bounds[1] - obj.bounds[0])]
    s['bytes'] = {f: os.path.getsize(os.path.join(d, f)) for f in ('openpbr_objects.glb', 'neutral_objects.glb')}
    s['label'] = notice['label']

    credits = notice.get('credits') or [ph_credit(a, i) for a, i in notice['source']]
    src = '\n'.join(f'- {c}' for c in credits)
    md = (f"# {notice['label']}\n\n"
          f"{notice['what'][0].upper() + notice['what'][1:]}.\n\n"
          f"## Source\n\n{src}\n\n"
          f"License: {notice.get('license', PH_LICENSE)}. No attribution is required; we credit the source anyway.\n\n"
          f"## Changes\n\n{notice['changes'][0].upper() + notice['changes'][1:]}\n\n"
          f"`openpbr_objects.glb`: {s['triangles']} triangles, {s['vertices']} vertices, "
          f"{s['size_cm'][0]} x {s['size_cm'][1]} x {s['size_cm'][2]} cm (Y up, 1 unit = 1 cm). "
          f"`neutral_objects.glb`: a plinth {2*opts['radius']:g} cm across and {ph:g} cm high, made for this "
          f"viewer. Both are compressed (meshopt, with 16-bit positions and 12-bit normals: gltfpack).\n\n"
          f"Generated by `tools/models/build.py`.\n")
    open(os.path.join(d, 'NOTICE.md'), 'w', encoding='utf-8', newline='\n').write(md)
    return s

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    core.RAW = os.path.abspath(sys.argv[1])
    which = sys.argv[2].split(',') if len(sys.argv) > 2 else list(SCENES)
    out = {}
    for scene in which:
        obj, opts, notice = SCENES[scene]()
        out[scene] = finish(scene, obj, opts, notice)
        print(scene, json.dumps(out[scene]), flush=True)

if __name__ == '__main__':
    main()
