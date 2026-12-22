"""TODESQUOTE modelling kit. Builds meshes with Blender (bpy/bmesh), bakes AO + edge wear into
vertex colours and writes a compact binary pack that the game loads directly."""
import bpy, bmesh, math, json, gzip, struct, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

PI = math.pi

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return np.array(c)

LAYERS = ['plain', 'fabric', 'leather', 'metal', 'paint', 'hexmesh', 'skin', 'concrete', 'rust', 'wood', 'panel', 'carbon', 'rubber']
BEV = [1.]
class M:
    """Material preset: colour (sRGB hex), roughness offset base, metalness, emission, PBR layer + tiles per metre.
    screen=n maps the part onto animated screen n (normalised uv)."""
    def __init__(s, col, rough=.7, metal=0., emis=0., col2=None, noise=.03, wear=.3, layer=None, t=None, screen=None, raw=False):
        s.c = hexc(col); s.c2 = hexc(col2) if col2 else None
        s.r, s.m, s.e, s.n, s.w = rough, metal, emis, noise, wear*.55
        if layer is None:
            layer = 'plain' if emis or rough < .3 else 'metal' if metal >= .7 else 'paint' if metal >= .15 or rough <= .56 else 'leather' if rough <= .68 else 'fabric' if rough <= .92 else 'concrete'
        s.t = t or {'fabric': 2.2, 'leather': 3., 'metal': 1.4, 'paint': 1.1, 'skin': 4, 'panel': 1.2, 'hexmesh': 3, 'carbon': 5, 'wood': .9, 'concrete': .7, 'rust': 1.2}.get(layer, 1.5)
        s.L = LAYERS.index(layer) if screen is None else 32+screen
        if not emis and not raw:   # realism pass: pull saturation + value down
            def g(c): l = (c*[.3, .59, .11]).sum(); return np.clip((l+(c-l)*.72)*.74, 0, 1)
            s.c = g(s.c); s.c2 = g(s.c2) if s.c2 is not None else None

def rotm(r): return Euler(r, 'XYZ').to_matrix()

class Model:
    def __init__(s, name, bones=None, ground=True, aodist=.6, aostr=.85, lod=1.):
        s.lod = lod
        s.name, s.parts, s.ground, s.aodist, s.aostr = name, [], ground, aodist, aostr
        s.bones = [('root', None, (0, 0, 0))]
        for b in (bones or []): s.bones.append(b)
        s.bi = {b[0]: i for i, b in enumerate(s.bones)}
        s.sockets = {}
    # ---- core: take a bmesh, bake into numpy part
    def add(s, bm, mat, bone='root', loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), angle=40, weights=None, mirror=False):
        me = bpy.data.meshes.new('t')
        S = Matrix.Diagonal((*scale, 1)); T = Matrix.Translation(loc) @ rotm(rot).to_4x4() @ S
        bm.transform(T)
        if np.prod(scale) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        for f in bm.faces: f.smooth = True
        bm.to_mesh(me); bm.free()
        s.addmesh(me, mat, bone, angle, weights)
        if mirror: s.mirror_last()
        return s
    def addmesh(s, me, mat, bone, angle, weights):
        me.set_sharp_from_angle(angle=math.radians(angle))
        n = len(me.loops); v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        li = np.empty(n, int); me.loops.foreach_get('vertex_index', li)
        cn = np.empty(n*3); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3)
        # curvature per vertex (convex > 0)
        vn = np.empty(len(v)*3); me.vertices.foreach_get('normal', vn); vn = vn.reshape(-1, 3)
        e = np.empty(len(me.edges)*2, int); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
        cur = np.zeros(len(v)); cnt = np.zeros(len(v))
        d = v[e[:, 1]]-v[e[:, 0]]; L = np.linalg.norm(d, axis=1)+1e-9
        a = -(d*vn[e[:, 0]]).sum(1)/L; b = (d*vn[e[:, 1]]).sum(1)/L
        np.add.at(cur, e[:, 0], a); np.add.at(cur, e[:, 1], b); np.add.at(cnt, e.ravel(), 1)
        cur = cur/np.maximum(cnt, 1)
        bpy.data.meshes.remove(me)
        if weights is None: W = [(s.bi[bone], s.bi[bone], 0.)]*len(v)
        else: W = [weights(p) for p in v]
        s.parts.append(dict(v=v, li=li.reshape(-1, 3), cn=cn, cur=cur, mat=mat, W=W))
    def mirror_last(s, k=1):
        """Mirror the last k parts over X; bones ending in L become R."""
        for p in s.parts[-k:]:
            sw = {}
            for i, b in enumerate(s.bones):
                nm = b[0]; sw[i] = s.bi.get(nm[:-1]+'R', i) if nm.endswith('L') else i
            f = np.array([-1, 1, 1]); li = p['li'][:, ::-1]
            cn = (p['cn']*f).reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3)
            s.parts.append(dict(v=p['v']*f, li=li, cn=cn, cur=p['cur'], mat=p['mat'], W=[(sw[a], sw[b], w) for a, b, w in p['W']]))
        return s
    # ---- primitives
    def box(s, loc, size, mat, bone='root', rot=(0, 0, 0), bevel=.02, seg=2, top=(1, 1), mirror=False, shift=(0, 0), angle=40):
        if s.lod < .7: seg = 1
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            if v.co.z > 0: v.co.x = v.co.x*top[0]+shift[0]; v.co.y = v.co.y*top[1]+shift[1]
            v.co = Vector((v.co.x*size[0], v.co.y*size[1], v.co.z*size[2]))
        if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel*BEV[0], min(size)*.45), segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
        return s.add(bm, mat, bone, loc, rot, mirror=mirror, angle=angle)
    def cyl(s, loc, r, h, mat, bone='root', rot=(0, 0, 0), r2=None, sides=16, bevel=.015, seg=2, scale=(1, 1, 1), mirror=False, angle=40):
        sides = max(6, int(sides*s.lod)) if s.lod < 1 else sides; seg = 1 if s.lod < .7 else seg
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=sides, radius1=r, radius2=r if r2 is None else r2, depth=h)
        if bevel:
            es = [e for e in bm.edges if len(e.link_faces) == 2 and any(len(f.verts) > 4 for f in e.link_faces)]
            bmesh.ops.bevel(bm, geom=es, offset=min(bevel, h*.4, r*.5), segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
        return s.add(bm, mat, bone, loc, rot, scale, mirror=mirror, angle=angle)
    def ball(s, loc, r, mat, bone='root', scale=(1, 1, 1), rot=(0, 0, 0), seg=16, mirror=False, cut=None):
        seg = max(8, int(seg*s.lod)) if s.lod < 1 else seg
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg*5//8), radius=r)
        if cut is not None:
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, cut*r), plane_no=(0, 0, 1), clear_inner=True)
            bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
        return s.add(bm, mat, bone, loc, rot, scale, mirror=mirror, angle=50)
    def torus(s, loc, r, r2, mat, bone='root', rot=(0, 0, 0), sides=20, tsides=8, arc=1., scale=(1, 1, 1), mirror=False):
        sides, tsides = (max(8, int(sides*s.lod)), max(5, int(tsides*s.lod))) if s.lod < 1 else (sides, tsides)
        n = max(4, int(sides*arc)); pts = [(r*math.cos(2*PI*arc*i/n), r*math.sin(2*PI*arc*i/n), 0) for i in range(n+1)]
        bm = _tube(pts, [r2]*(n+1), tsides, closed=arc >= 1, smooth=0)
        return s.add(bm, mat, bone, loc, rot, scale, mirror=mirror, angle=60)
    def tube(s, pts, rad, mat, bone='root', sides=12, smooth=2, bones=None, mirror=False, round_=True, angle=60, wr=0., blend=.18, loc=(0, 0, 0), rot=(0, 0, 0)):
        """Loft through pts with radii (number or (rx,ry)). bones=[(name,t),...] skins it along its length."""
        if s.lod < 1: sides, smooth = max(6, int(sides*s.lod)), int(round(smooth*s.lod))
        bm = _tube(pts, rad, sides, smooth=smooth, round_=round_, wr=wr, seed=len(s.parts))
        w = None
        if bones:
            P = [Vector(p) for p in pts]; L = [0]
            for a, b in zip(P, P[1:]): L.append(L[-1]+(b-a).length)
            T = L[-1]
            def w(p):
                p = Vector(p); best = (1e9, 0)
                for i in range(len(P)-1):
                    d = P[i+1]-P[i]; t = max(0, min(1, (p-P[i]).dot(d)/max(d.length_squared, 1e-9)))
                    q = (p-(P[i]+d*t)).length
                    if q < best[0]: best = (q, (L[i]+d.length*t)/T)
                t = best[1]; k = 0
                for i, (bn, bt) in enumerate(bones):
                    if t >= bt: k = i
                a = s.bi[bones[k][0]]
                if k+1 < len(bones) and bones[k+1][1]-t < blend/2:
                    return (a, s.bi[bones[k+1][0]], .5-(bones[k+1][1]-t)/blend)
                if k > 0 and t-bones[k][1] < blend/2:
                    return (a, s.bi[bones[k-1][0]], .5-(t-bones[k][1])/blend)
                return (a, a, 0.)
        return s.add(bm, mat, bone, loc, rot, mirror=mirror, angle=angle, weights=w)
    def shell(s, p0, p1, r0, r1, a0, a1, mat, bone='root', th=.018, cut=.25, bulge=.0, nu=10, nv=5, mirror=False, weights=None, a2=None):
        """Armour plate hugging an elliptical limb from p0 to p1. Angles: 0 = front (-Y), + = towards +X (degrees)."""
        if s.lod < 1: nu, nv = max(3, int(nu*s.lod)), max(2, int(round(nv*s.lod)))
        p0, p1 = np.array(p0, float), np.array(p1, float); r0 = r0 if hasattr(r0, '__len__') else (r0, r0); r1 = r1 if hasattr(r1, '__len__') else (r1, r1); bm = bmesh.new(); L = []
        a0_, a1_ = (a0, a1) if a2 is None else a2
        for lay, (off, ins) in enumerate(((0, 0), (th*.62, 0), (th, .035))):
            G = []
            for i in range(nv+1):
                v = i/nv; v = ins+(1-2*ins)*v; c = min(1, cut and min(v, 1-v)/.22); q = 1-cut*(1-c)*.5; lo, hi = np.radians(a0+(a0_-a0)*v), np.radians(a1+(a1_-a1)*v); mid, hw = (lo+hi)/2, (hi-lo)/2*q*(1-ins*1.4); row = []
                c0 = p0+(p1-p0)*v; r = np.array(r0)*(1-v)+np.array(r1)*v+bulge*math.sin(PI*v)+off
                for j in range(nu+1): a = mid+hw*(2*j/nu-1); row.append(bm.verts.new((c0[0]+r[0]*math.sin(a), c0[1]-r[1]*math.cos(a), c0[2])))
                G.append(row)
            L.append(G)
        def quad(*q): 
            try: bm.faces.new(q)
            except ValueError: pass
        for i in range(nv):
            for j in range(nu): quad(L[2][i][j], L[2][i][j+1], L[2][i+1][j+1], L[2][i+1][j]); quad(L[0][i][j], L[0][i+1][j], L[0][i+1][j+1], L[0][i][j+1])
        for A, B in ((L[0], L[1]), (L[1], L[2])):
            for j in range(nu): quad(A[0][j], A[0][j+1], B[0][j+1], B[0][j]); quad(A[nv][j], B[nv][j], B[nv][j+1], A[nv][j+1])
            for i in range(nv): quad(A[i][0], B[i][0], B[i+1][0], A[i+1][0]); quad(A[i][nu], A[i+1][nu], B[i+1][nu], B[i][nu])
        return s.add(bm, mat, bone, mirror=mirror, weights=weights, angle=30)
    def bolts(s, pts, r, mat, bone='root', rot=(PI/2, 0, 0), mirror=False):
        for p in pts: s.cyl(p, r, r*.9, mat, bone, rot=rot, sides=6, bevel=0, mirror=mirror)
        return s
    def greeble(s, loc, size, n, mats, bone='root', seed=1, axis='y', depth=(.01, .05), mn=.05, mx=.3):
        """Scatter machine boxes over a rectangle. axis = outward direction (y => -Y, x => +X, z => +Z)."""
        r = np.random.default_rng(seed)
        for _ in range(n):
            w, h = r.uniform(mn, mx)*size[0], r.uniform(mn, mx)*size[1]; d = r.uniform(*depth); u, v = r.uniform(-.5, .5)*(size[0]-w), r.uniform(-.5, .5)*(size[1]-h); m = mats[r.integers(len(mats))]
            if axis == 'y': s.box((loc[0]+u, loc[1]-d/2, loc[2]+v), (w, d, h), m, bone, bevel=.006, seg=1)
            elif axis == 'x': s.box((loc[0]+d/2, loc[1]+u, loc[2]+v), (d, w, h), m, bone, bevel=.006, seg=1)
            else: s.box((loc[0]+u, loc[1]+v, loc[2]+d/2), (w, h, d), m, bone, bevel=.006, seg=1)
        return s
    def lathe(s, loc, prof, mat, bone='root', rot=(0, 0, 0), sides=20, scale=(1, 1, 1), mirror=False, angle=35):
        """prof=[(r,z),...] revolved around Z."""
        bm = bmesh.new(); rings = []
        for r, z in prof:
            if r < 1e-5: rings.append([bm.verts.new((0, 0, z))]); continue
            rings.append([bm.verts.new((r*math.cos(2*PI*i/sides), r*math.sin(2*PI*i/sides), z)) for i in range(sides)])
        for a, b in zip(rings, rings[1:]):
            for i in range(sides):
                j = (i+1) % sides
                q = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]; u = []
                [u.append(x) for x in q if x not in u]
                if len(u) > 2: bm.faces.new(u)
        for g in (rings[0], rings[-1]):
            if len(g) > 2: bm.faces.new(g)
        return s.add(bm, mat, bone, loc, rot, scale, mirror=mirror, angle=angle)
    def blob(s, balls, mat, bone='root', voxel=.03, smooth=6, ratio=.35, noise=0., seed=0, weights=None, mirror=False, angle=70):
        """Organic shape: union of ellipsoids [(loc, r or (rx,ry,rz)),...], voxel-remeshed, smoothed, decimated."""
        if s.lod < 1: voxel *= 1+(1-s.lod)*1.1
        bm = bmesh.new()
        for loc, r in balls:
            r = (r, r, r) if not hasattr(r, '__len__') else r
            t = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
            bmesh.ops.transform(bm, matrix=Matrix.Translation(loc) @ Matrix.Diagonal((*r, 1)), verts=t['verts'])
        me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob)
        m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
        m = ob.modifiers.new('s', 'SMOOTH'); m.iterations = smooth; m.factor = .5
        if noise:
            tx = bpy.data.textures.new('n', 'CLOUDS'); tx.noise_scale = .12
            m = ob.modifiers.new('d', 'DISPLACE'); m.texture = tx; m.strength = noise; m.mid_level = .5
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = ratio
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me2 = bpy.data.meshes.new_from_object(ev)
        b2 = bmesh.new(); b2.from_mesh(me2); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me2)
        return s.add(b2, mat, bone, weights=weights, mirror=mirror, angle=angle)
    def socket(s, name, bone, loc): s.sockets[name] = (bone, loc); return s
    # ---- finalize
    def build(s, rays=40):
        rng = np.random.default_rng(abs(hash(s.name)) % 9999 if False else sum(map(ord, s.name)))
        V = np.concatenate([p['v'] for p in s.parts]); off = np.cumsum([0]+[len(p['v']) for p in s.parts])
        F = np.concatenate([p['li']+o for p, o in zip(s.parts, off)])
        N = np.concatenate([p['cn'] for p in s.parts]).reshape(-1, 3, 3)
        VN = np.zeros_like(V); np.add.at(VN, F.ravel(), N.reshape(-1, 3)); VN /= np.linalg.norm(VN, axis=1, keepdims=True)+1e-9
        gv = V; gf = F
        lo, hi = V.min(0), V.max(0)
        if s.ground:
            r = max(hi-lo)*3; q = np.array([[-r, -r, lo[2]-.004], [r, -r, lo[2]-.004], [r, r, lo[2]-.004], [-r, r, lo[2]-.004]])
            gv = np.concatenate([V, q]); n = len(V); gf = np.concatenate([F, [[n, n+1, n+2], [n, n+2, n+3]]])
        bvh = BVHTree.FromPolygons(gv.tolist(), gf.tolist())
        # cosine hemisphere
        i = np.arange(rays); ph = i*2.399963; z = np.sqrt(1-(i+.5)/rays); rr = np.sqrt((i+.5)/rays)
        H = np.stack([rr*np.cos(ph), rr*np.sin(ph), z], 1)
        up = np.where(np.abs(VN[:, 2:3]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); T = np.cross(up, VN); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-9; B = np.cross(VN, T)
        ao = np.zeros(len(V)); D = s.aodist
        for k in range(len(V)):
            o = Vector(V[k]+VN[k]*.004); dd = H@np.stack([T[k], B[k], VN[k]]); a = 0
            for d in dd:
                h = bvh.ray_cast(o, Vector(d), D)
                if h[0] is not None: a += 1-h[3]/D
            ao[k] = a/rays
        ao = np.clip(1-ao*1.25*s.aostr, .12, 1)
        hz = (V[:, 2]-lo[2])/max(hi[2]-lo[2], 1e-5)
        out = {}; vs = []; idx = []
        for pi, p in enumerate(s.parts):
            m = p['mat']; o = off[pi]; pv = p['v']; pl, ph_ = pv.min(0), pv.max(0)
            g = (pv[:, 2]-pl[2])/max(ph_[2]-pl[2], 1e-5)
            c = np.tile(m.c, (len(pv), 1))
            if m.c2 is not None: c = m.c2*(1-g[:, None])+m.c*g[:, None]
            sm = np.sin(pv*[9.1, 7.7, 8.3]).sum(1)*.33 + rng.normal(0, .35, len(pv))
            c = c*(1+m.n*sm)[:, None]
            w = np.clip(p['cur']*2.2, -1, 1)*m.w
            c = np.where(w[:, None] > 0, c+(1-c)*w[:, None]*.55*(.35+c), c*(1+w[:, None]*.6))
            c = np.clip(c, 0, 1)
            r = np.clip(m.r-np.clip(w, 0, 1)*.25, .04, 1); ofs = rng.random(2) if m.L < 32 else np.zeros(2); ext = np.maximum(ph_-pl, 1e-5); fl = np.concatenate([pl, ph_])
            fn = p['cn'].reshape(-1, 3, 3).sum(1); ax = np.abs(fn).argmax(1)
            for t in range(len(p['li'])):
                A = ax[t]; iu, iv = ((1, 2), (0, 2), (0, 1))[A]; sg = 1 if (A == 1 and fn[t][1] < 0) or (A == 0 and fn[t][0] > 0) or A == 2 else -1
                for q in range(3):
                    vi = p['li'][t, q]; n = p['cn'][t*3+q]
                    if m.L < 32: uv = (sg*pv[vi][iu]*m.t+ofs[0], pv[vi][iv]*m.t+ofs[1])
                    else: uv = ((pv[vi][iu]-pl[iu])/ext[iu], (pv[vi][iv]-pl[iv])/ext[iv]); uv = (uv[0] if sg > 0 else 1-uv[0], uv[1])
                    key = (pi, vi, round(n[0], 2), round(n[1], 2), round(n[2], 2), A*2+(sg > 0))
                    if key not in out:
                        out[key] = len(vs); a, b, ww = p['W'][vi]
                        vs.append((pv[vi], n, c[vi], ao[o+vi], r[vi], m.m, m.e, a, b, ww, uv, m.L))
                    idx.append(out[key])
        P = np.array([v[0] for v in vs]); NN = np.array([v[1] for v in vs])
        P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1); NN = np.stack([NN[:, 0], NN[:, 2], -NN[:, 1]], 1)
        s.data = dict(P=P, N=NN, C=np.array([v[2] for v in vs]), AO=np.array([v[3] for v in vs]),
                      R=np.array([(v[4], v[5], v[6]) for v in vs]), SI=np.array([(v[7], v[8]) for v in vs]), SW=np.array([v[9] for v in vs]), I=np.array(idx), UV=np.array([v[10] for v in vs]), L=np.array([v[11] for v in vs]))
        return s

def _cr(P, R, k):
    if k <= 0 or len(P) < 3: return P, R
    n = len(P); oP, oR = [], []
    for i in range(n-1):
        p = [P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, n-1)]]; r = [R[max(i-1, 0)], R[i], R[i+1], R[min(i+2, n-1)]]
        for j in range(k+1):
            t = j/(k+1); a = np.array([-.5*t+t*t-.5*t**3, 1-2.5*t*t+1.5*t**3, .5*t+2*t*t-1.5*t**3, -.5*t*t+.5*t**3])
            oP.append(sum(x*y for x, y in zip(a, p))); oR.append(np.maximum(sum(x*y for x, y in zip(a, r)), .0005))
    oP.append(P[-1]); oR.append(R[-1]); return oP, oR

def _tube(pts, rad, sides=12, closed=False, smooth=2, round_=True, wr=0., seed=0):
    P = [np.array(p, float) for p in pts]
    R = [np.array((r, r) if not hasattr(r, '__len__') else r, float) for r in rad]
    if closed: P, R = P[:-1], R[:-1]
    else: P, R = _cr(P, R, smooth)
    n = len(P); tang = []
    for i in range(n):
        a = P[i-1] if (i > 0 or closed) else P[i]; b = P[(i+1) % n] if (i < n-1 or closed) else P[i]
        d = b-a; tang.append(d/(np.linalg.norm(d)+1e-9))
    ref = np.array([1., 0, 0]) if abs(tang[0][0]) < .9 else np.array([0, 1., 0])
    u = ref-tang[0]*ref.dot(tang[0]); u /= np.linalg.norm(u)
    rows = []
    for i in range(n):
        u = u-tang[i]*u.dot(tang[i]); u /= np.linalg.norm(u)+1e-9
        rows.append((P[i], u.copy(), np.cross(tang[i], u), R[i], tang[i]))
    if not closed and round_:
        def cap(row, sg):
            p, a, b, r, t = row; h = min(r)*.8
            return [(p+sg*t*h*math.sin(x), a, b, r*math.cos(x), t) for x in (.5, 1.0, 1.35)]
        rows = cap(rows[0], -1)[::-1]+rows+cap(rows[-1], 1)
    bm = bmesh.new(); rings = []; rg = np.random.default_rng(seed+11); K = [(rg.uniform(28, 75), int(rg.integers(1, 4))*rg.choice([-1, 1]), rg.uniform(0, 7)) for _ in range(5)]; acc = 0; prev = None
    for p, a, b, r, t in rows:
        if prev is not None: acc += float(np.linalg.norm(p-prev))
        prev = p; q = []
        for j in range(sides):
            g = 2*PI*j/sides; k = 1.
            if wr: v = sum(math.sin(f*acc+n*g+ph) for f, n, ph in K)/2.2; k = 1+wr*(1-abs(v))*1.6-wr*.6
            q.append(bm.verts.new(p+(a*r[0]*math.cos(g)+b*r[1]*math.sin(g))*k))
        rings.append(q)
    m = len(rings)
    for i in range(m if closed else m-1):
        A, B = rings[i], rings[(i+1) % m]
        for j in range(sides): bm.faces.new((A[j], A[(j+1) % sides], B[(j+1) % sides], B[j]))
    if not closed: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return bm

def write_pack(path, models):
    """gzip( u32 headerLen | json header | binary ). Positions int16 quantised per model."""
    blob = bytearray(); hd = {}
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    for m in models:
        d = m.data; P = d['P']; c = (P.max(0)+P.min(0))/2; e = float(np.abs(P-c).max())+1e-6
        nv = len(P)
        pq = np.zeros((nv, 4), '<i2'); pq[:, :3] = np.round((P-c)/e*32767)
        nq = np.zeros((nv, 4), 'i1'); nq[:, :3] = np.round(np.clip(d['N'], -1, 1)*127)
        cq = np.concatenate([np.clip(d['C'], 0, 1), d['AO'][:, None]], 1); cq = np.round(cq*255).astype('u1')
        rq = np.zeros((nv, 4), 'u1'); rq[:, 0] = np.round(d['R'][:, 0]*255); rq[:, 1] = np.round(d['R'][:, 1]*255); rq[:, 2] = np.round(np.clip(d['R'][:, 2]/8, 0, 1)*255); rq[:, 3] = d['L']
        h = dict(nv=nv, ni=len(d['I']), c=[round(float(x), 5) for x in c], e=e, p=put(pq), n=put(nq), col=put(cq), r=put(rq), uv=put(d['UV'].astype('<f2')),
                 i=put(d['I'].astype('<u2' if nv < 65536 else '<u4')), lo=[round(float(x), 3) for x in P.min(0)], hi=[round(float(x), 3) for x in P.max(0)])
        if len(m.bones) > 1:
            sk = np.zeros((nv, 4), 'u1'); sk[:, 0] = d['SI'][:, 0]; sk[:, 1] = d['SI'][:, 1]; sk[:, 2] = np.round((1-d['SW'])*255); sk[:, 3] = 255-sk[:, 2]
            h['s'] = put(sk)
            h['bones'] = [[b[0], m.bi[b[1]] if b[1] else (-1 if i == 0 else 0), [round(b[2][0], 4), round(b[2][2], 4), round(-b[2][1], 4)]] for i, b in enumerate(m.bones)]
        if m.sockets: h['sock'] = {k: [m.bi[b], [round(l[0], 4), round(l[2], 4), round(-l[1], 4)]] for k, (b, l) in m.sockets.items()}
        hd[m.name] = h
    j = json.dumps(hd, separators=(',', ':')).encode(); j += b' '*((4-len(j) % 4) % 4)
    raw = struct.pack('<I', len(j))+j+bytes(blob)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with gzip.GzipFile(path, 'wb', 9, mtime=0) as f: f.write(raw)
    print(path, len(raw)//1024, 'KB raw', os.path.getsize(path)//1024, 'KB gz', {m.name: len(m.data['I'])//3 for m in models})

# ---- standard biped: joints with world-aligned rest pose, arms hanging down
def biped(h=1.8, sh=.21, hip=.1, arm=(.29, .27), leg=(.43, .42), foot=.08, neck=.27, extra=()):
    L = leg[0]+leg[1]+foot; top = h-neck; sp = (top-L)
    j = [('hips', 'root', (0, 0, L)), ('spine', 'hips', (0, 0, L+sp*.25)), ('chest', 'spine', (0, 0, L+sp*.6)), ('head', 'chest', (0, 0, top)),]
    for s_, x in (('L', 1), ('R', -1)):
        j += [('arm'+s_, 'chest', (x*sh, 0, top-.06)), ('fore'+s_, 'arm'+s_, (x*sh, 0, top-.06-arm[0])), ('hand'+s_, 'fore'+s_, (x*sh, 0, top-.06-arm[0]-arm[1])),
              ('leg'+s_, 'hips', (x*hip, 0, L)), ('shin'+s_, 'leg'+s_, (x*hip, 0, L-leg[0])), ('foot'+s_, 'shin'+s_, (x*hip, 0, foot))]
    return j+list(extra)
def J(bones): return {b[0]: b[2] for b in bones}
