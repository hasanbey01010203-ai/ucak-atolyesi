# Yanık Lastik — uçaklar (bpy, başsız). X ileri, Y sol, Z yukarı; metre. Orijin: ağırlık merkezi.
# Dış gövde tek yüzlü çizilir: içeriden bakınca kaplama görünmez, kokpit ve kabin ayrı modeldir.
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from mathutils.bvhtree import BVHTree
import ayrinti
reset(); M = std_mats(); P2 = math.pi * 2
for n, c, m, r in [('lens', '#20242a', .6, .12), ('disc', '#8d8a86', .85, .32), ('carbon', '#1c1d20', .4, .35), ('belly', '#b9bec4', .25, .4), ('p_steel', '#9aa0a6', .8, .3), ('p_lip', '#d5d9dd', .9, .18),
                   ('i_panel', '#2b2f34', .1, .7), ('i_dark', '#15171a', .1, .8), ('i_wall', '#c9c5bc', 0, .75), ('i_trim', '#6f7277', .1, .6), ('i_seat', '#1f3f78', 0, .85), ('i_seat2', '#b9a07c', 0, .7), ('i_head', '#e9e6df', 0, .9),
                   ('i_floor', '#3c4148', 0, .95), ('i_knob', '#e6e6e2', .1, .4), ('i_red', '#c4281e', .1, .5), ('i_grey', '#8b929a', .1, .6), ('i_sheep', '#d9cfbb', 0, 1),
                   ('pw', '#c3c8cd', .15, .38), ('pt', '#ffffff', .1, .35), ('pn', '#ffffff', .1, .35), ('cglass', '#8fa3ad', .0, .04), ('duct', '#33363b', .3, .5), ('ti', '#8f877c', .85, .36), ('strut', '#d3d6d9', .25, .34), ('hub', '#c4c8cc', .6, .34), ('alu', '#a7abb0', .9, .28), ('msl', '#cfd2d3', .1, .4), ('nozz', '#4d4a47', .8, .42), ('p_navy', '#1d2738', 0, .85), ('vest', '#d9e022', 0, .7), ('skin', '#b98463', 0, .6), ('g_suit', '#565d42', 0, .9), ('fanb', '#6d7076', .85, .3), ('rig', '#a9adb1', .2, .5), ('boot', '#141517', .05, .55), ('form', '#b9d98a', 0, .5), ('yel', '#e3b51c', .05, .5), ('whit', '#eef0f1', .05, .4)]: M[n] = mat(n, c, m, r)
M['i_light'] = mat('i_light', '#ffffff', 0, .5, '#fff4e0', 1); M['i_door'] = mat('i_door', '#241c16', 0, .9, '#ffcf96', .55)
L_ = lambda a, b, t: a + (b - a) * t


def cat(T, x):   # T: x'e göre artan [(x, a, b, ...)] ; Catmull benzeri yumuşak ara değer
    n = len(T)
    if x <= T[0][0]: return T[0][1:]
    if x >= T[-1][0]: return T[-1][1:]
    i = next(k for k in range(n - 1) if T[k + 1][0] >= x); a, b = T[i], T[i + 1]; h = b[0] - a[0]; t = (x - a[0]) / h
    def sl(k, j):
        if k == 0 or k == n - 1: q = 0 if k == 0 else n - 2; return (T[q + 1][j] - T[q][j]) / (T[q + 1][0] - T[q][0])
        d0 = (T[k][j] - T[k - 1][j]) / (T[k][0] - T[k - 1][0]); d1 = (T[k + 1][j] - T[k][j]) / (T[k + 1][0] - T[k][0])
        return 0 if d0 * d1 <= 0 else 2 * d0 * d1 / (d0 + d1)
    t2, t3 = t * t, t ** 3
    return [(2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * h * sl(i, j) + (-2 * t3 + 3 * t2) * b[j] + (t3 - t2) * h * sl(i + 1, j) for j in range(1, len(a))]


def beam(p, q, w, h, m, up=(0, 0, 1), name='bm'):   # iki nokta arasında kutu
    p, q = Vector(p), Vector(q); d = (q - p); L = d.length; d.normalize(); u = Vector(up)
    if abs(d.dot(u)) > .95: u = Vector((1, 0, 0))
    s = d.cross(u).normalized(); u = s.cross(d); bm = bmesh.new()
    V = [bm.verts.new(c + s * a * w / 2 + u * b * h / 2) for c in (p, q) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for f in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): bm.faces.new([V[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj_from_bm(bm, name, m)


def rbeam(p, q, w, h, m, up=(0, 0, 1), e=4., n=12):   # yumuşak köşeli kiriş
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); u = Vector(up); a = d.cross(u); a = (a if a.length > 1e-3 else d.cross(Vector((0, 1, 0)))).normalized(); b = a.cross(d).normalized(); S = []
    for c in (p, q):
        S.append([tuple(c + a * (w / 2 * math.copysign(abs(math.cos(P2 * k / n)) ** (2 / e), math.cos(P2 * k / n))) + b * (h / 2 * math.copysign(abs(math.sin(P2 * k / n)) ** (2 / e), math.sin(P2 * k / n)))) for k in range(n)])
    o = loft('rb', S, m); sharp_auto(o, 70); return o
def tube(P, r, m, n=10, sub=5, flat=1.):   # noktalardan geçen kıvrımlı boru
    P = [Vector(p) for p in P]; Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(sub): t = k / sub; Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q.append(P[-1]); S = []; pa = None
    for i, c in enumerate(Q):
        d = (Q[min(i + 1, len(Q) - 1)] - Q[max(0, i - 1)]).normalized(); a = (pa - d * pa.dot(d)).normalized() if pa else d.cross(Vector((1, 0, 0)) if abs(d.x) < .9 else Vector((0, 1, 0))).normalized(); pa = a; b = d.cross(a); rr = r(i / (len(Q) - 1)) if callable(r) else r
        S.append([tuple(c + a * rr * math.cos(P2 * k / n) + b * rr * flat * math.sin(P2 * k / n)) for k in range(n)])
    o = loft('tb', S, m); sharp_auto(o, 60); return o


def slab(pts, t, m, name='sl', ref=None):   # köşeleri verilen levha; kalınlık t; ref noktasına bakan yüz önde
    P = [Vector(p) for p in pts]; n = (P[1] - P[0]).cross(P[2] - P[0]).normalized(); c = sum(P, Vector()) / len(P)
    if ref is not None and n.dot(Vector(ref) - c) < 0: n = -n
    bm = bmesh.new(); A = [bm.verts.new(p) for p in P]; B = [bm.verts.new(p - n * t) for p in P]; k = len(P)
    bm.faces.new(A); bm.faces.new(B[::-1])
    for i in range(k): bm.faces.new((A[i], A[(i + 1) % k], B[(i + 1) % k], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj_from_bm(bm, name, m)


def rev(prof, m, seg=32, flip=False, name='rv', ang=40):   # dönel yüzey: önden arkaya çizilen profil dışa bakar (yön tahmin edilmez)
    bm = bmesh.new(); R = []
    for a, r in prof: R.append([bm.verts.new((a, r * math.cos(P2 * k / seg), r * math.sin(P2 * k / seg))) for k in range(seg)] if r > 1e-5 else [bm.verts.new((a, 0, 0))])
    for A, B in zip(R, R[1:]):
        for k in range(seg):
            j = (k + 1) % seg; q = []
            for v in (A[k % len(A)], B[k % len(B)], B[j % len(B)], A[j % len(A)]):
                if v not in q: q.append(v)
            if len(q) > 2: bm.faces.new(q[::-1] if flip else q)
    o = obj_from_bm(bm, name, m); sharp_auto(o, ang); return o


class Plane:
    def __init__(s, **v): s.v = v; s.parts = []; s.bvhs = []; s.out = []; s.kan = []; s.gov = []; s.nas = []; s.hat = []; s.spec = dict(id=v['id'], gh=v['gh'], eye=v['eye'], span=v['span'], len=v.get('len', 0), gl=[round(v['F'][0][0], 2), round(v['F'][-1][0], 2)] if v['F'][0][0] < v['F'][-1][0] else [round(v['F'][-1][0], 2), round(v['F'][0][0], 2)], hg=v.get('hg', 0), surf=[], gear=[], prop=[], jet=[], lights=[])

    @property
    def ncl(s):
        if not hasattr(s, '_nac'): s._nac = []
        return s._nac

    def add(s, *o): s.parts += [x for x in o if x]
    def yer(s, k, nm, h, ax, *e): s.spec['surf'].append([nm, k, 1 if h[1] >= 0 else -1, [round(float(v), 4) for v in h], [round(float(v), 4) for v in ax], *e])
    def tree(s, ob): bm = bmesh.new(); bm.from_mesh(ob.data); t = BVHTree.FromBMesh(bm); bm.free(); return t

    def fus(s, n=44, dx=.22, F=None, name='f', mats=None):
        F = sorted(F or s.v['F']); x0, x1 = F[0][0], F[-1][0]; N = max(24, int((x1 - x0) / dx)); S = []; XX = [x0 + (x1 - x0) * (.5 * u + .5 * (.5 - .5 * math.cos(math.pi * u))) for u in [i / N for i in range(N + 1)]]
        if name == 'f' and s.v.get('bn'):
            A, B, E = F[-3], F[-4], F[-1]; dl = E[0] - A[0]; pp = (B[1] - A[1]) / (A[0] - B[0]) * dl / A[1]; pt = ((B[2 + 1] - B[2]) - (A[3] - A[2])) / (A[0] - B[0]) * dl / (A[3] - A[2]); pc = ((A[2] + A[3]) - (B[2] + B[3])) / 2 / (A[0] - B[0]); T = [.12, .25, .4, .55, .68, .79, .87, .93, .97, .99, .998]; Q = []
            for t in T: h = (A[3] - A[2]) / 2 * (1 - t) ** pt; zc_ = (A[2] + A[3]) / 2 + pc * dl * (t - t * t / 2); Q.append((A[0] + dl * t, A[1] * (1 - t) ** pp, zc_ - h, zc_ + h, 2))
            F = F[:-2] + Q; s.v['F'] = F; XX = [x for x in XX if x < A[0]] + [A[0]] + [q[0] for q in Q]
        for x in XX:
            hw, zb, zt, e = cat(F, x); R = []
            zm = s.v.get('zm', .5) if name == 'f' else .5; zc = zb + (zt - zb) * zm
            if 'zc' in s.v and name == 'f': zc = min(max(s.v['zc'], zb + .38 * (zt - zb)), zb + .62 * (zt - zb))
            for k in range(n):
                a = P2 * k / n; ca, sa = math.cos(a), math.sin(a); y = hw * math.copysign(abs(ca) ** (2 / e), ca); z = math.copysign(abs(sa) ** (2 / e), sa)
                R.append((x, y, zc + z * ((zt - zc) if z > 0 else (zc - zb))))
            S.append(R)
        ob = loft(name, S, M['paint'])
        ml = s.v.get('mats') if mats is None else mats
        if ml:
            nm = ['paint'] + [m for m in ('stripe', 'belly', 'trim', 'carbon') if any(q[0] == m for q in ml)]
            for q in nm[1:]: ob.data.materials.append(M[q])
            for p in ob.data.polygons:
                c = p.center; hw, zb, zt, e = cat(F, c.x); z = (c.z - zb) / max(.01, zt - zb)
                for m, xa, xb, za, zb2 in ml:
                    if xa <= c.x <= xb and za <= z <= zb2: p.material_index = nm.index(m)
        sharp_auto(ob, 50); s.parts.append(ob); s.bvhs.append(s.tree(ob)); s.gov.append((name, F, s.bvhs[-1], ob)); return ob

    def hit(s, axis, a, b, sg):
        best = None
        for t in s.bvhs:
            if axis == 'x': o, d = Vector((sg * 60, a, b)), Vector((-sg, 0, 0))
            elif axis == 'y': o, d = Vector((a, sg * 12, b)), Vector((0, -sg, 0))
            else: o, d = Vector((a, b, 12 * sg)), Vector((0, 0, -sg))
            p, nn, i, ds = t.ray_cast(o, d)
            if p and (best is None or ds < best[1]): best = ((p, nn), ds)
        return best[0] if best else None

    def decal(s, axis, sg, P, m, off=.008, mir=False, nr=2, sub=3, lim=1.2):
        Q = []
        for i, p in enumerate(P):
            q = P[(i + 1) % len(P)]
            for k in range(sub): Q.append((L_(p[0], q[0], k / sub), L_(p[1], q[1], k / sub)))
        cx = sum(p[0] for p in Q) / len(Q); cy = sum(p[1] for p in Q) / len(Q)
        for side in ((1, -1) if mir else (1,)):
            bm = bmesh.new()
            def V(a, b):
                h = s.hit('y', a, b, sg * side) if axis == 'y' else s.hit(axis, a * (side if axis == 'x' else 1), b * (side if axis == 'z' else 1), sg)
                return bm.verts.new(h[0] + h[1] * off) if h else None
            R = [[V(L_(cx, p[0], j / nr), L_(cy, p[1], j / nr)) for p in Q] if j else [V(cx, cy)] for j in range(nr + 1)]; nq = len(Q)
            for j in range(nr):
                for k in range(nq):
                    f = [R[j][k], R[j][(k + 1) % nq], R[j + 1][(k + 1) % nq], R[j + 1][k]] if j else [R[0][0], R[1][(k + 1) % nq], R[1][k]]
                    if None in f or max((a.co - b.co).length for a in f for b in f) > lim: continue
                    try: bm.faces.new(f)
                    except ValueError: pass
            for f in bm.faces:
                f.normal_update(); n = f.normal; w = n.x * sg if axis == 'x' else n.y * sg * side if axis == 'y' else n.z * sg
                if w < 0: f.normal_flip()
            ob = obj_from_bm(bm, 'dc', m); sharp_auto(ob, 50 if m is not M['glass'] else 175); s.parts.append(ob)

    def rr(s, cx, cz, w, h, e=4, n=14): return [(cx + w / 2 * math.copysign(abs(math.cos(P2 * k / n)) ** (2 / e), math.cos(P2 * k / n)), cz + h / 2 * math.copysign(abs(math.sin(P2 * k / n)) ** (2 / e), math.sin(P2 * k / n))) for k in range(n)]

    # kanat: ana parça + firar kenarında oynar yüzeyler. st: [(y, x_hücum, veter, z)]
    def wing(s, st, th=.13, hc=.74, surf=(), vert=False, m='paint', tip=None, off=(0, 0, 0), sides=(1, -1), cap='stripe', le=False, sl=(), sp=(), nn=13, slm='p_lip'):
        def at(y):
            for a, b in zip(st, st[1:]):
                if y <= b[0] + 1e-6: t = (y - a[0]) / (b[0] - a[0]); return [L_(a[k], b[k], t) for k in range(1, 4)]
            return list(st[-1][1:])
        yt = lambda u: 5 * th * (.2969 * math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4)
        def ring(y, a, b, sg, round_=False):
            x, c, z = at(y); tk = 1 if not vert else .8; R = []; n = nn if a == 0 else 6
            U = [a + (b - a) * ((1 - math.cos(math.pi * k / n)) / 2 if a == 0 else k / n) for k in range(n + 1)]
            for u in U[::-1]: R.append((x - u * c, yt(u) * c * tk * 1.15))
            for u in (U[1:] if a == 0 else U): R.append((x - u * c, -yt(u) * c * tk * (.75 if not vert else 1.15)))
            return [(off[0] + px, off[1] + (pz if vert else sg * y), off[2] + (y if vert else z + pz)) for px, pz in R]
        def yz(y, u, top, sg, o=0.):   # kanat yüzeyinde bir nokta (o: yüzeyden dışarı)
            x, c, z = at(y); tk = 1 if not vert else .8; k = (1.15 if top or vert else .75) * tk; h = yt(max(u, 1e-5)) * c * k + o; h = h if top else -h
            return (off[0] + x - u * c, off[1] + (h if vert else sg * y), off[2] + (y if vert else z + h))
        K_ = dict(st=st, at=at, yt=yt, yz=yz, hc=hc, vert=vert, off=off, sides=(1,) if vert else sides, surf=surf, sl=sl, sp=sp, m=m, tr={}, nd=[], tip=None); s.kan.append(K_)
        ys = sorted(set([p[0] for p in st] + [y for q in surf for y in (q[1], q[2])]))
        for sg in ((1,) if vert else sides):
            zone = []
            for a, b in zip(ys, ys[1:]):
                md = (a + b) / 2; q = next((q for q in surf if q[1] - 1e-6 <= md <= q[2] + 1e-6), None); k = hc if q else 1.0
                if zone and zone[-1][2] == k: zone[-1][1].append(b)
                else: zone.append([a, [a, b], k])
            for _, Y, k in zone:
                YY = [L_(a, b, j / 3) for a, b in zip(Y, Y[1:]) for j in range(3)] + [Y[-1]]
                o = loft('w', [ring(y, 0, k, sg) for y in YY], M[m]); sharp_auto(o, 40); s.parts.append(o); K_['tr'].setdefault(sg, []).append(s.tree(o))
                if le:
                    o.data.materials.append(M['p_lip'])
                    for pp in o.data.polygons:
                        c_ = pp.center; yy = c_.z - off[2] if vert else abs(c_.y - off[1]); x, c, z = at(min(max(yy, ys[0]), ys[-1])); pp.material_index = 1 if (off[0] + x - c_.x) / c < .045 else 0
            for q in surf:   # oynar yüzey: menteşe başlangıç noktasında
                A = ring(q[1] + .02, hc + .012, 1, sg); B = ring(q[2] - .02, hc + .012, 1, sg)
                def hg(y): x, c, z = at(y); return Vector((off[0] + x - hc * c, off[1] + (0 if vert else sg * y), off[2] + (y if vert else z)))
                h0, h1 = hg(q[1]), hg(q[2]); ob = loft('s', [ring(q[1] + .02 + (q[2] - q[1] - .04) * j_ / 3, hc + .012, 1, sg) for j_ in range(4)], M[q[3] if len(q) > 3 else m]); sharp_auto(ob, 40)
                nm = 'pl_%s_%s%s%d' % (s.v['id'], q[0], 'l' if sg > 0 else 'r', len(s.spec['surf'])); ob.name = ob.data.name = nm; s.out.append(ob); K_['nd'].append((nm, sg, q[1], q[2], s.tree(ob)))
                ax = (h1 - h0).normalized(); ax = ax * (1 if (vert or ax.y > 0) else -1); s.spec['surf'].append([nm, q[0], sg, [round(v, 4) for v in h0], [round(v, 4) for v in ax]])
            for ya, yb in sl:   # slat: hücum kenarına oturan kabuk, öne ve aşağı açılır
                U = [.115, .085, .06, .035, .016, .005, 0.0]; V = [.004, .014, .03, .05]; S = []
                for j in range(7):
                    y = L_(ya + .015, yb - .015, j / 6); c = at(y)[1]; R = [yz(y, u, True, sg, .005 + .0008 * c) for u in U[:-1]] + [(yz(y, 0, True, sg)[0] + .006 + .0008 * c, *yz(y, 0, True, sg)[1:])] + [yz(y, u, False, sg, .005 + .0008 * c) for u in V]
                    R += [yz(y, u, False, sg, -.01 - .004 * c) for u in V[::-1]][:-1] + [yz(y, u, True, sg, -.01 - .004 * c) for u in (.02, .05, .085)]; S.append(R)
                o = loft('sl', S, M[slm]); sharp_auto(o, 40); nm = 'pl_%s_sl%s%d' % (s.v['id'], 'l' if sg > 0 else 'r', len(s.spec['surf'])); o.name = o.data.name = nm; s.out.append(o); h0, h1 = Vector(yz(ya, .1, True, sg)), Vector(yz(yb, .1, True, sg)); ax = (h1 - h0).normalized(); s.yer('sl', nm, h0, ax if ax.y > 0 else -ax, round(at((ya + yb) / 2)[1], 3)); K_['nd'].append((nm, sg, ya, yb, s.tree(o)))
            for ya, yb, ua, ub in sp:   # spoiler: üst yüzeyde öne menteşeli levha, altı koyu
                N_ = 4; T_ = [[yz(L_(ya + .012, yb - .012, j / N_), L_(ua, ub, i / 4), True, sg, .009 if i < 4 else .007) for i in range(5)] + [yz(L_(ya + .012, yb - .012, j / N_), L_(ua, ub, i / 4), True, sg, -.018) for i in range(4, -1, -1)] for j in range(N_ + 1)]
                o = loft('sp', T_, M[m]); sharp_auto(o, 40); nm = 'pl_%s_sp%s%d' % (s.v['id'], 'l' if sg > 0 else 'r', len(s.spec['surf'])); o.name = o.data.name = nm; s.out.append(o); h0, h1 = Vector(yz(ya, ua, True, sg)), Vector(yz(yb, ua, True, sg)); ax = (h1 - h0).normalized(); s.yer('sp', nm, h0, ax if ax.y > 0 else -ax); K_['nd'].append((nm, sg, ya, yb, s.tree(o)))
                bm = bmesh.new(); G = [[bm.verts.new(yz(L_(ya + .03, yb - .03, j / N_), L_(ua + .006, ub - .004, i / 3), True, sg, .002)) for i in range(4)] for j in range(N_ + 1)]
                for j in range(N_):
                    for i in range(3): f = bm.faces.new((G[j][i], G[j + 1][i], G[j + 1][i + 1], G[j][i + 1])); f.normal_update(); (f.normal_flip() if f.normal.z < 0 else None)
                s.parts.append(obj_from_bm(bm, 'spk', M['duct']))
            if tip and not vert:   # kıvrık kanat ucu
                y, (x, c, z) = st[-1][0], at(st[-1][0]); h, sw = tip; S = []
                for j in range(8):
                    t = j / 7; a = t * 1.35; yy = y + math.sin(a) * h * .45; zz = z + (1 - math.cos(a)) * h * .55 + t * h * .45; cc = c * (1 - .62 * t); xx = x - sw * t ** 1.3; R = []
                    for u in [((1 - math.cos(math.pi * k / 7)) / 2) for k in range(8)][::-1]: R.append((xx - u * cc, yt(u) * cc * .8))
                    for u in [((1 - math.cos(math.pi * k / 7)) / 2) for k in range(1, 8)]: R.append((xx - u * cc, -yt(u) * cc * .8))
                    S.append([(off[0] + px, off[1] + sg * (yy - pz * math.sin(a)), off[2] + zz + pz * math.cos(a)) for px, pz in R])
                o = loft('tp', S, M[cap]); sharp_auto(o, 45); s.parts.append(o); K_['tip'] = K_['tip'] or {}; K_['tip'][sg] = (S, s.tree(o))

    def ucluk(s, y, le, c, z, d, h, c1, sw, m='pw', th=.09, nm='wl', n=5, base=0.):   # düz kanat ucu levhası: d açıklık yönü (y,z), sw uçta geriye kayma
        for sg in (1, -1):
            S = []
            for j in range(n + 1):
                t = j / n; cc = L_(c, c1, t); xx = le - sw * t; q = Vector((0, sg * d[0], d[1])).normalized(); nn = Vector((0, -q.z, q.y)); o0 = Vector((xx, sg * y, z)) + q * (base + h * t); U = [(1 - math.cos(math.pi * k / 9)) / 2 for k in range(10)]; f = lambda u: 5 * th * (.2969 * math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4) * cc
                S.append([tuple(o0 + Vector((-u * cc, 0, 0)) + nn * f(u)) for u in U[::-1]] + [tuple(o0 + Vector((-u * cc, 0, 0)) - nn * f(u)) for u in U[1:]])
            o = loft(nm, S, M[m]); sharp_auto(o, 45); s.parts.append(o); s.nas.append(('uc', S, s.tree(o), 'pl_' + s.v['id']))

    def kuyu(s, P, m='i_dark', mir=False, lim=3., off=.007): s.decal('z', -1, P, M[m], off, mir, 9, 8, lim)   # iniş takımı yuvası: koyu taban

    def kapak(s, P, i, j, m='paint', ac=1.45, lim=3., off=.017, tr=None):   # yuva kapağı: gövdeye oturan levha; P[i]-P[j] kenarından aşağı açılır
        keep, kb = s.parts, s.bvhs; s.parts = []; s.bvhs = tr or s.bvhs; h0, h1 = [s.hit('z', *P[k], -1) for k in (i, j)]
        if h0 and h1:
            s.decal('z', -1, P, M[m], off, False, 6, 6, lim); o = s.parts[0]; q = o.copy(); q.data = o.data.copy(); q.data.flip_normals(); bpy.context.scene.collection.objects.link(q); set_mat(q, M['i_grey'])
            for v in q.data.vertices: v.co.z += .010
            nm = 'pl_%s_gk%d' % (s.v['id'], len(s.spec['surf'])); T_ = s.tree(o); o = join([o, q], nm); s.out.append(o); a, b = h0[0], h1[0]; ax = (b - a).normalized(); c = Vector((sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P), a.z)) - a
            if ax.cross(c).z > 0: ax = -ax
            s.yer('gk', nm, a, ax, ac); s.nas.append(('kp', P, T_, nm))
        s.parts, s.bvhs = keep, kb

    def nac(s, x, y, z, L, r, m='paint', jet=True, tail=.62, both=True):   # motor kaportası
        for sg in ((1, -1) if both else (1,)):
            P = [(x, r * .80), (x + .03 * L, r * .86), (x + .02 * L, r * .95), (x - .06 * L, r * 1.02), (x - .3 * L, r * 1.05), (x - .6 * L, r * .96), (x - .82 * L, r * .78), (x - .82 * L, r * .7)]
            o = lathe('nc', P, 30, M[m]); move(o, 0, sg * y, z); s.add(o); s.bvhs.append(s.tree(o))
            if jet:
                li = lathe('lp', [(x - .1 * L, r * .78), (x + .0 * L, r * .81), (x + .035 * L, r * .87), (x + .02 * L, r * .955), (x - .05 * L, r * 1.022)], 30, M['p_lip']); du = lathe('du', [(x - .01 * L, r * .8), (x - .22 * L, r * .76)], 30, M['i_dark']); du.data.flip_normals()
                hub = lathe('hb', [(x - .1 * L, 0), (x - .12 * L, r * .1), (x - .2 * L, r * .24)], 18, M['p_steel']); B = []
                for k in range(22):
                    a = P2 * k / 22; ca, sa = math.cos(a), math.sin(a); f = lambda rr, t, xx: (xx, rr * math.cos(a + t), rr * math.sin(a + t)); B.append(slab([f(r * .2, -.10, x - .16 * L), f(r * .77, -.05, x - .15 * L), f(r * .77, .16, x - .2 * L), f(r * .2, .12, x - .2 * L)], .008, M['p_steel'], ref=(x + 5, 0, 0)))
                bk = cyl('bk', r * .77, r * .77, .02, 24, M['i_dark'], loc=(x - .23 * L, 0, 0), rot=(0, math.pi / 2, 0)); core = lathe('cr', [(x - .8 * L, r * .55), (x - 1.0 * L, r * .42), (x - 1.0 * L, r * .3), (x - .97 * L, r * .25), (x - 1.16 * L, .02)], 24, M['p_steel'])
                g = join([li, du, hub, bk, core] + B, 'jt'); move(g, 0, sg * y, z); s.ncl.append(g); s.spec['jet'].append([round(x - L, 3), round(sg * y, 3), round(z, 3), round(r * .5, 3)])

    def prop(s, x, y, z, R, nb=3, m='carbon', hub=.16):   # pervane göbeği orijinde
        nm = 'pr_%s' % s.v['id']
        if not s.spec['prop']:
            o = [lathe('sp', [(.34 * hub / .16, 0), (.30 * hub / .16, hub * .35), (.18 * hub / .16, hub * .75), (0, hub), (-.06, hub)], 22, M['stripe'])] if 0 else [rev([(.36 * hub / .16 * math.cos(a) - .02 * hub / .16 + 0 * a, hub * math.sin(a) ** .82) for a in [math.pi / 2 * i / 16 for i in range(17)]] + [(-.06, hub), (-.07, hub * .9)], M['stripe'], 40)]
            for k in range(nb):
                S = []
                for j in range(15):
                    t = j / 14; r = hub * .6 + (R - hub * .6) * t; c = R * (.055 + .085 * math.sin(min(1, t * 1.15 + .12) * math.pi) ** .7); tw = math.radians(58 - 44 * t); th = .012 * R * (1.6 - t); ring = []
                    for u, v in ((-.5, 0), (-.42, .55), (-.25, 1), (-.02, 1.1), (.22, .8), (.5, 0), (.22, -.3), (-.02, -.5), (-.25, -.5), (-.42, -.35)): ring.append((u * c * math.sin(tw) + v * th * math.cos(tw), u * c * math.cos(tw) - v * th * math.sin(tw), r))
                    S.append(ring)
                b = loft('bl', S, M[m]); sharp_auto(b, 50); b.data.materials.append(M['whit']); b.data.materials.append(M['boot'])
                for pp in b.data.polygons: rr_ = pp.center.z / R; pp.material_index = 1 if rr_ > .93 else 2 if (rr_ < .42 and pp.center.y * 1 < 0 and nb > 2) else 0
                cf = cyl('cu', hub * (.22 if nb > 2 else .13), hub * (.17 if nb > 2 else .11), hub * .5, 18, M['p_steel'], loc=(0, 0, hub * .90)); xform(cf, Matrix.Rotation(P2 * k / nb, 4, 'X')); o.append(cf); tpp = box('tp', 0, 0, R - .05 * R, .03, .11 * R, .06 * R, M['stripe']); xform(tpp, Matrix.Rotation(math.radians(0), 4, 'Z')); xform(b, Matrix.Rotation(P2 * k / nb, 4, 'X')); bpy.data.objects.remove(tpp); o.append(b)
            s.out.append(join(o, nm))
        s.spec['prop'].append([round(x, 3), round(y, 3), round(z, 3), R])

    def leg(s, x, y, z, r, w, n=1, ax='x', fair=False, tr=.0, gap=.0, truck=False):   # iniş takımı: orijin bağlantı noktasında
        H = s.v['gh'] + z - r; nm = 'gr_%s%d' % (s.v['id'], len(s.spec['gear'])); o = []; W = []
        sg = 1 if y >= 0 else -1; yo = sg * tr
        o.append(beam((0, 0, .1), (0, yo, -H * .55), r * .34, r * .34, M['p_steel'])); o.append(beam((0, yo * .8, -H * .45), (0, yo, -H), r * .2, r * .2, M['chrome'])); o.append(beam((r * .7 + .1, 0, 0), (0, yo * .7, -H * .5), r * .1, r * .1, M['p_steel']))
        xs = [0] if not truck else [r * 1.15, -r * 1.15]
        if truck: o.append(beam((xs[0], yo, -H), (xs[1], yo, -H), r * .3, r * .3, M['p_steel']))
        for xx in xs:
            ys = [yo] if n == 1 else [yo - gap / 2, yo + gap / 2]
            o.append(cyl('ax', r * .09, r * .09, max(w * 1.2, gap), 10, M['p_steel'], loc=(xx, yo, -H), rot=(math.pi / 2, 0, 0)))
            for yy in ys:
                t = lathe('ty', [(-w / 2, r * .58), (-w / 2, r * .84), (-w * .36, r * .96), (-w * .15, r), (w * .15, r), (w * .36, r * .96), (w / 2, r * .84), (w / 2, r * .58)], 26, M['rubber'], axis='Y'); move(t, xx, yy, -H)
                h = lathe('hu', [(-w * .4, .001), (-w * .42, r * .3), (-w * .48, r * .56), (w * .48, r * .56), (w * .42, r * .3), (w * .4, .001)], 18, M['p_lip'], axis='Y'); move(h, xx, yy, -H); o += [t, h]
        if fair:
            S = []
            for i in range(13):
                u = i / 12; xx = r * 1.35 - u * r * 3.6; k = math.sqrt(max(0, math.sin(math.pi * min(1, u ** .75)))) ; hh = r * .62 * k + .01; ww = (w * .75 + .02) * k + .005; S.append([(xx, yo + ww * math.cos(P2 * q / 14), -H + r * .22 + hh * math.sin(P2 * q / 14)) for q in range(14)])
            f = loft('fr', S, M['paint']); sharp_auto(f, 60); o.append(f)
        s.out.append(join(o, nm)); s.spec['gear'].append([nm, [x, y, z], ax, round(r, 3), sg])

    def halka(s, D, W, m, off, n=72, nr=5):   # penceresi açık kapı: dış çizgi D, boşluk W (iki çizgi de aynı ışınlarla kesilir)
        cx = sum(p[0] for p in W) / len(W); cy = sum(p[1] for p in W) / len(W)
        def isin(P, a):
            dx, dy = math.cos(a), math.sin(a); r = 0
            for p, q in zip(P, P[1:] + P[:1]):
                ex, ey = q[0] - p[0], q[1] - p[1]; k = dx * ey - dy * ex
                if abs(k) < 1e-9: continue
                t = ((p[0] - cx) * ey - (p[1] - cy) * ex) / k; u = ((p[0] - cx) * dy - (p[1] - cy) * dx) / k
                if t > 0 and -1e-6 <= u <= 1 + 1e-6: r = max(r, t)
            return r
        bm = bmesh.new(); R = []; AA = sorted([P2 * i / n for i in range(n)] + [math.atan2(p[1] - cy, p[0] - cx) % P2 for p in list(W) + list(D)])
        for a in AA:
            r1 = isin(D, a); r0 = isin(W, a); q = []
            if r0 > r1 - .012: R.append(None); continue   # pencere kapı çizgisini aşıyor: orada kapı sacı yok
            for j in range(nr + 1):
                r = L_(r0, r1, j / nr); h = s.hit('y', cx + r * math.cos(a), cy + r * math.sin(a), 1); q.append(bm.verts.new(h[0] + h[1] * off) if h else None)
            R.append(q)
        for A, B in zip(R, R[1:] + R[:1]):
            if A is None or B is None: continue
            for j in range(nr):
                f = [A[j], A[j + 1], B[j + 1], B[j]]
                if None in f or max((a.co - b.co).length for a in f for b in f) > 1.2: continue
                fc = bm.faces.new(f); fc.normal_update(); (fc.normal.y < 0) and fc.normal_flip()
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); ob = obj_from_bm(bm, 'dc', m); sharp_auto(ob, 50); s.parts.append(ob)

    def door(s, x, z, w, h, win=None):   # sol kapı: menteşe önde
        A = s.rr(x, z, w + (.012 if w != .92 else -.03), h + (.012 if w != .92 else -.03), 6, 20); B = s.rr(x, z, w - .01, h - .01, 6, 20); cut = bool(s.spec.get('cut')) and bool(win); GW = None
        if cut: mx = sum(p[0] for p in win) / len(win); GW = min((q[1] for q in s.spec['cut'] if q[0] == 'y'), key=lambda P: abs(sum(p[0] for p in P) / len(P) - mx))   # kapı penceresi gövde penceresiyle aynı çizgide
        s.halka(A, GW, M['i_door'], .010) if cut else s.decal('y', 1, A, M['i_door'], .010, False, 6, 3)
        keep = s.parts; s.parts = []; hp = s.hit('y', x + w / 2, z, 1)[0]
        s.halka(B, GW, M['paint'], .020) if cut else s.decal('y', 1, B, M['paint'], .020, False, 6, 3); s.decal('y', 1, win or s.rr(x, z + h * .22, w * .3, h * .16, 3, 12), M['cglass' if cut else 'glass'], .024 if cut else .027, False, 5 if cut else 3, 6 if cut else 2) if win != 0 else None; s.decal('y', 1, s.rr(x - w * .3, z - .05, .16, .04, 4, 8), M['chrome'], .033, False, 1, 1)
        d = join(s.parts, 'dr_' + s.v['id']); s.parts = keep
        bk = d.copy(); bk.data = d.data.copy(); bk.data.flip_normals(); bpy.context.scene.collection.objects.link(bk); d = join([d, bk], 'dr_' + s.v['id'])
        s.out.append(d); s.spec['door'] = dict(p=[round(v, 3) for v in hp], c=[x, round(hp.y, 3), z], w=w, h=h, fl=round(z - h / 2, 3))

    def canopy(s, F, bows, hole, gm='glass'):   # açılır kanopi: menteşe arkada
        s.kanF = F; s.cat = cat; body = s.parts[-1]; bm = bmesh.new(); bm.from_mesh(body.data); x0, x1, w = hole; bt = s.tree(body)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z > .25 and x0 < f.calc_center_median().x < x1 and max(abs(v.co.y) for v in f.verts) < min(w, cat(sorted(F), f.calc_center_median().x)[0] + .012)], context='FACES')
        SF = sorted(F)   # kesik kenar cam tabanının çizgisine çekilir: basamak basamak diş kalmaz
        for v in {v for e in bm.edges if e.is_boundary for v in e.verts if x0 - .4 < v.co.x < x1 + .4}:
            t_ = min(w, cat(SF, min(max(v.co.x, SF[0][0]), SF[-1][0]))[0] - .010)
            if t_ > .03 and abs(v.co.y) > .55 * t_:
                h = bt.ray_cast(Vector((v.co.x, math.copysign(t_, v.co.y), 9)), Vector((0, 0, -1)))[0]
                if h: v.co = h
        bm.to_mesh(body.data); bm.free(); sharp_auto(body, 50)
        keep = s.parts; s.parts = []; s.fus(30, .11, F, 'cn', []); s.parts[-1].data.materials[0] = M[gm]
        for x, h, z0, z1 in bows: R = [(x, h * math.cos(a), z0 + (z1 - z0) * math.sin(a)) for a in [math.pi * k / 14 for k in range(15)]]; s.add(*[rbeam(a, b, .055, .03, M['i_dark'], (1, 0, 0), n=8) for a, b in zip(R, R[1:])])
        R = [(x, hw, zb) for x, hw, zb, *_ in sorted(F)]; Q = [(L_(R[0][0], R[-1][0], i / 26), *cat(R, L_(R[0][0], R[-1][0], i / 26))) for i in range(27)]
        for sg in (1, -1): s.add(tube([(x, sg * y, z + .006) for x, y, z in Q], .017, M['i_dark'], 8, 1, .8)); s.add(tube([(x, sg * (y + .012), z - .012) for x, y, z in Q[1:-1]], .012, M['rig'], 6, 1))
        # kanopi eşiği: camın altından gövde yüzeyine inen düzgün pervaz (kesik kenarın dişleri görünmesin)
        for sg in (1, -1):
            bm = bmesh.new(); G = []
            for x, y, z in Q:
                h = bt.ray_cast(Vector((x, sg * (y + .075), z + 1.2)), Vector((0, 0, -1)))[0]; zz = h.z + .004 if h else z - .03
                G.append([bm.verts.new((x, sg * (y - .015), z + .016)), bm.verts.new((x, sg * (y + .020), max(z + .014, zz))), bm.verts.new((x, sg * (y + .075), zz))])
            for a_, b_ in zip(G, G[1:]):
                for j in range(2): q_ = bm.faces.new((a_[j], b_[j], b_[j + 1], a_[j + 1])); q_.normal_update(); q_.normal_flip() if q_.normal.z < 0 else None
            o = obj_from_bm(bm, 'pv', M['paint']); sharp_auto(o, 50); keep.append(o)
        c = join(s.parts, 'cn_' + s.v['id']); s.parts = keep; hx, hz = min(q[0] for q in F), min(q[2] for q in F); move(c, -hx, 0, -hz); s.out.append(c); s.spec['canopy'] = [hx, 0, hz]

    def light(s, k, x, y, z):   # seyir ışığı
        if k != 'l':   # en yakın yüzeye otur
            b = min((t.find_nearest(Vector((x, y, z))) for t in [s.tree(o) for o in s.parts if o.name[:2] != 'li']), key=lambda h: h[3] if h[0] else 1e9)
            if b[0]: x, y, z = b[0]
        s.add(sphere('li', .032 + .0009 * s.v['span'], loc=(x, y, z), seg=8, rings=5, material=M['tail' if k == 'r' else 'head'])); s.spec['lights'].append([k, round(x, 3), round(y, 3), round(z, 3)])

    def done(s):
        if s.spec.get('canopy') or s.spec.get('cut'): s.spec['sec'] = [[round(float(v), 3) for v in q[:5]] for q in (sorted(s.gov[0][1]) if s.gov else sorted(s.v['F']))]   # gövde kesitleri: oyun, iç parçaları dıştan bakarken bunun içinde tutar
        if hasattr(s, 'kanF'): s.spec['kn'] = [[round(float(v), 3) for v in q[:5]] for q in sorted(s.kanF)]
        s.out.append(join(s.parts, 'pl_' + s.v['id']))
        if s.ncl: s.out.append(join(s.ncl, 'nc_' + s.v['id']))   # sökülebilir motor kaportaları
        return s


def kano(p, X, bows, hole):   # cam: (x, yarı en, tepe, köşelilik); tabanı gövdenin üstüne kendi oturur, arkası sırta karışır
    B = sorted(p.gov[0][1]) if p.gov else sorted(p.v['F']); F = []
    for x, w, zt, e in X:
        W, zb, zu, k = cat(B, x)[:4]; F.append((x, w, (zb + zu) / 2 + (zu - zb) / 2 * max(0, 1 - min(1, w / W) ** k) ** (1 / k) - .035, zt, e))
    G = sorted(F); p.kano_ = (X, bows); p.canopy(F, [(x, cat(G, x)[0] + .003, cat(G, x)[1], cat(G, x)[2] + .006) for x in bows], hole, 'cglass')


# ===================== GERÇEK UÇAKLAR: gerçek boy, kanat açıklığı, yükseklik =====================
def turbofan(s, x, y, z, L, R, flat=.0, nb=24, both=True, swirl=True, rs=(.44, .13), stk=False):   # kaporta, dudak, fan, çıkış kanatçıkları, ters itki kovanı, iç gövde, lüle
    q = [(.035, .945), (.055, .960), (.08, .973), (.12, .986), (.16, .995), (.22, 1.), (.28, 1.), (.35, .995), (.42, .985), (.48, .968), (.55, .943), (.61, .914), (.66, .885), (.70, .855), (.74, .825)]; ri = lambda a: next(L_(p[1], n[1], (a - p[0]) / (n[0] - p[0])) for p, n in zip(q, q[1:]) if n[0] >= a - 1e-9)
    def sq(g):   # alttan basık kaporta (737)
        if flat:
            for v in g.data.vertices:
                k = max(0., min(1., (x - v.co.x) / L / .5)); fl = flat * (1 - k ** 2)
                if v.co.z < -R * (1 - fl) * .9 and fl > 0: v.co.z = -R * .9 * (1 - fl) + (v.co.z + R * .9 * (1 - fl)) * max(.25, 1 - 2.6 * fl)
        return g
    for sg in ((1, -1) if both else (1,)):
        o = rev([(x - a * L, r * R) for a, r in q if a < rs[0]] + [(x - rs[0] * L, R * ri(rs[0])), (x - rs[0] * L, R * .90)], M['pn'], 56)
        sl = rev([(x - rs[0] * L - .004 * L, R * .90), (x - rs[0] * L - .004 * L, R * ri(rs[0]) * 1.001)] + [(x - a * L, r * R) for a, r in q if a > rs[0]] + [(x - .743 * L, R * .80), (x - .62 * L, R * .845), (x - rs[0] * L, R * .87)], M['pn'], 56)
        cas = rev([(x - .36 * L, R * .895), (x - .64 * L, R * .80)], M['duct'], 44); cv = [rbeam((x - .45 * L, R * .905 * math.cos(a), R * .905 * math.sin(a)), (x - .60 * L, R * .835 * math.cos(a), R * .835 * math.sin(a)), .018 * R, .03 * R, M['p_steel'], (0, math.cos(a), math.sin(a)), n=6) for a in [P2 * (k + .5) / 32 for k in range(32)]]
        lip = rev([(x - .10 * L, R * .80), (x - .065 * L, R * .795), (x - .04 * L, R * .795), (x - .022 * L, R * .803), (x - .010 * L, R * .818), (x - .003 * L, R * .835), (x, R * .853), (x - .002 * L, R * .872), (x - .008 * L, R * .893), (x - .018 * L, R * .918), (x - .0355 * L, R * .9458)], M['p_lip'], 56, ang=70)
        du = rev([(x - .0992 * L, R * .8002), (x - .165 * L, R * .80), (x - .165 * L, R * .806), (x - .235 * L, R * .806), (x - .235 * L, R * .80), (x - .33 * L, R * .78)], M['duct'], 56, True); d2 = rev([(x - .74 * L, R * .80), (x - .60 * L, R * .84), (x - .50 * L, R * .84)], M['i_dark'], 40)
        bk = cyl('bk', R * .79, R * .79, .02, 30, M['i_dark'], loc=(x - .335 * L, 0, 0), rot=(0, math.pi / 2, 0)); og = []
        for k in range(36):   # fan arkası sabit kanatçıklar
            a = P2 * k / 36; f = lambda r, t, xx: (xx, r * math.cos(a + t), r * math.sin(a + t)); og.append(slab([f(R * .30, 0, x - .275 * L), f(R * .795, 0, x - .275 * L), f(R * .795, .05, x - .32 * L), f(R * .30, .05, x - .32 * L)], .012 * R, M['ti'], ref=(x + 9, 0, 0)))
        co = rev([(x - .50 * L, R * .60), (x - .60 * L, R * .62), (x - .72 * L, R * .59), (x - .80 * L, R * .52), (x - .86 * L, R * .455), (x - .90 * L, R * .415), (x - .905 * L, R * .39), (x - .86 * L, R * .37), (x - .80 * L, R * .37)], M['ti'], 44); pg = rev([(x - .80 * L, R * .28), (x - .84 * L, R * .27), (x - .92 * L, R * .235), (x - .97 * L, R * .175), (x - 1.0 * L, R * .13), (x - 1.05 * L, .012), (x - 1.052 * L, 0)], M['ti'], 32)
        tb = [cyl('tb', R * .37, R * .37, .02, 24, M['i_dark'], loc=(x - .81 * L, 0, 0), rot=(0, math.pi / 2, 0))] + [slab([(x - .83 * L, R * .27 * math.cos(a), R * .27 * math.sin(a)), (x - .83 * L, R * .37 * math.cos(a), R * .37 * math.sin(a)), (x - .862 * L, R * .37 * math.cos(a + .06), R * .37 * math.sin(a + .06)), (x - .862 * L, R * .27 * math.cos(a + .06), R * .27 * math.sin(a + .06))], .008 * R, M['ti'], ref=(x - 9 * L, 0, 0)) for a in [P2 * k / 24 for k in range(24)]]
        g = sq(join([o, lip, du, d2, cas, bk, co, pg] + cv + og + tb, 'nc')); sq(sl)
        for ob in (g, sl): move(ob, 0, sg * y, z)
        if stk:   # iç yandaki dikme
            t0 = s.tree(g); [g for g in ()]; A = [];
            for xx, h in ((x - .16 * L, .0), (x - .22 * L, .10), (x - .38 * L, .17), (x - .40 * L, .0)): c, d = -sg * math.cos(.75), math.sin(.75); A.append((xx, sg * y + c * (R * .985 + h * R * 1.2), z + d * (R * .985 + h * R * 1.2)))
            g = join([g, slab(A, .02, M['pn'], ref=(0, 0, 99)), slab(A, .001, M['pn'], ref=(0, 0, -99))], 'nc')
        nm = 'pl_%s_rv%d' % (s.v['id'], len(s.spec['surf'])); sl.name = sl.data.name = nm; s.out.append(sl); s.yer('rv', nm, (x - rs[0] * L, sg * y, z), (1, 0, 0), round(rs[1] * L, 3))
        s.nas.append(('nc', x, sg * y, z, L, R, s.tree(g), s.tree(sl), nm, rs[0], flat)); s.ncl.append(g); s.spec['jet'].append([round(x - .9 * L, 3), round(sg * y, 3), round(z, 3), round(R * .4, 3)]); s.spec.setdefault('fan', []).append([round(x - .20 * L, 3), round(sg * y, 3), round(z, 3)])
    if not any(o.name == 'fn_' + s.v['id'] for o in s.out):
        B = [rev([(.16 * R * 1.6, 0), (.155 * R * 1.6, R * .03), (.12 * R * 1.6, R * .09), (.075 * R * 1.6, R * .145), (.03 * R, R * .2), (-.05 * R, R * .245), (-.12 * R, R * .25)], M['duct'], 28)]; cw = 5.6 / nb
        for k in range(nb):
            a = P2 * k / nb; S = []
            for j in range(9):
                t = j / 8; r = R * (.22 + .567 * t); c = R * (.17 + .13 * math.sin(min(1, t * 1.15) * 1.57)) * (1.35 * cw / (5.6 / 24) * .74); tw = math.radians(24 + 40 * t); aa = a + t * .10 - .07 * math.sin(t * math.pi); ring = []
                for u, v in ((-.5, 0), (-.3, .045), (0, .06), (.3, .04), (.5, 0), (.3, -.005), (0, -.012), (-.3, -.005)): ax = u * c * math.cos(tw) + v * c * math.sin(tw); tg = u * c * math.sin(tw) - v * c * math.cos(tw); rr = r + (-.012 * R * abs(u) if j == 8 else 0); ring.append((-ax - .05 * R * math.sin(t * 3), rr * math.cos(aa + tg / rr), rr * math.sin(aa + tg / rr)))
                S.append(ring)
            b = loft('bl', S, M['fanb']); sharp_auto(b, 60); B.append(b)
        if swirl: P = [(.155 * R * (1 - t) + .02, R * (.03 + .16 * t) * math.cos(t * 4.6), R * (.03 + .16 * t) * math.sin(t * 4.6)) for t in [i / 9 for i in range(10)]]; B.append(tube([(p[0] + .085 * R * (1 - t * .55), p[1], p[2]) for t, p in zip([i / 9 for i in range(10)], P)], .016 * R, M['i_head'], 5, 2))
        s.out.append(join(B, 'fn_' + s.v['id']))


def pylon(s, y, pts, w=.13, both=True, m='pw'):   # pts: [(x, z_alt, z_üst)], önden arkaya; yuvarlak hücum kenarlı askı
    Q = sorted((p[0], p[1], p[2]) for p in pts); x0, x1 = Q[0][0], Q[-1][0]; n = 22
    for sg in ((1, -1) if both else (1,)):
        S = []
        for i in range(n + 1):
            u = i / n; x = x1 - (x1 - x0) * u; a, b = cat(Q, x); k = w * (min(1, (u * 5 + .03)) ** .55) * (1 if u < .45 else max(.05, 1 - ((u - .45) / .55) ** 1.6)); z0, z1 = a, b
            S.append([(x, sg * y + k * math.copysign(abs(math.cos(P2 * q / 20)) ** .45, math.cos(P2 * q / 20)), (z0 + z1) / 2 + (z1 - z0) / 2 * math.copysign(abs(math.sin(P2 * q / 20)) ** .6, math.sin(P2 * q / 20))) for q in range(20)])
        o = loft('py', S, M[m]); sharp_auto(o, 50); s.ncl.append(o); s.nas.append(('uc', S, s.tree(o), 'nc_' + s.v['id']))


def canoe(s, x0, x1, y, z0, z1, w, h, m='pw'):   # flap rayı kaportası
    for sg in (1, -1):
        S = []
        for i in range(13): t = i / 12; k = math.sin(math.pi * t ** .8) ** .6 if 0 < t < 1 else .03; S.append([(L_(x0, x1, t), sg * y + w * k * math.cos(P2 * q / 12), L_(z0, z1, t) + h * k * math.sin(P2 * q / 12)) for q in range(12)])
        o = loft('ca', S, M[m]); sharp_auto(o, 60); s.add(o)


def fairing(s, F, m='paint', n=36, dx=.3, e=2.4):   # gövde altı kanat kaplaması
    s.fus(n, dx, F, 'ff', []); s.parts[-1].data.materials[0] = M[m]


def lastik(w, r, m='rubber', seg=34):   # kanallı lastik
    P = [(-.46, .55), (-.485, .60), (-.5, .68), (-.5, .79), (-.475, .865), (-.43, .915), (-.37, .953)]; T = [(-.31, .976), (-.305, .960), (-.265, .963), (-.26, .985), (-.12, .997), (-.115, .978), (-.07, .978), (-.065, 1.)]
    P = P + T; P = P + [(-a, b) for a, b in P[::-1]]; o = lathe('ty', [(a * w, b * r) for a, b in P], seg, M[m], axis='Y'); sharp_auto(o, 38); return o


def jant(w, r, out=1, nh=9, az=0):   # jant, fren diskleri, bijonlar
    o = [lathe('hu', [(-w * .30, .001), (-w * .30, r * .15), (-w * .27, r * .17), (-w * .16, r * .20), (-w * .20, r * .42), (-w * .40, r * .47), (-w * .44, r * .50), (-w * .47, r * .57), (w * .47, r * .57), (w * .44, r * .50), (w * .40, r * .47), (w * .20, r * .42), (w * .16, r * .20), (w * .27, r * .17), (w * .30, r * .15), (w * .30, .001)], 20 if az else 28, M['hub'], axis='Y')]
    for q in range(nh): c, d = math.cos(P2 * q / nh), math.sin(P2 * q / nh); o.append(cyl('hl', r * .052, r * .052, w * .43, 6 if az else 8, M['i_dark'], loc=(c * r * .335, 0, d * r * .335), rot=(math.pi / 2, 0, 0)))
    for q in range(0 if az else nh * 2): c, d = math.cos(P2 * (q + .5) / nh / 2), math.sin(P2 * (q + .5) / nh / 2); o.append(cyl('bj', r * .016, r * .016, w * .90, 6, M['p_steel'], loc=(c * r * .485, 0, d * r * .485), rot=(math.pi / 2, 0, 0)))
    o.append(cyl('gb', r * .11, r * .09, w * .66, 14, M['p_steel'], loc=(0, 0, 0), rot=(math.pi / 2, 0, 0))); return o


def fren(w, r, side, az=0):   # fren: disk paketi, baskı halkası, pistonlar; iç yanda
    o = [cyl('ds', r * k, r * k, w * .055, 26, M['disc' if i % 2 else 'carbon'], loc=(0, side * (w * .22 + i * w * .07), 0), rot=(math.pi / 2, 0, 0)) for i, k in enumerate((.46, .44, .46, .44, .42)[:3 if az else 5])]; o.append(cyl('bk', r * .40, r * .34, w * .10, 22, M['p_steel'], loc=(0, side * w * .60, 0), rot=(math.pi / 2, 0, 0)))
    for q in range(7): c, d = math.cos(P2 * q / 7), math.sin(P2 * q / 7); o.append(cyl('pi', r * .062, r * .062, w * .13, 6 if az else 10, M['strut'], loc=(c * r * .29, side * w * .64, d * r * .29), rot=(math.pi / 2, 0, 0)))
    return o


def gear(s, x, y, z, r, w, n=2, gap=0., axles=1, sp=0., lean=0., ax='y', doors=True, thick=1., lamp=False, ust=.15):   # iniş takımı: amortisör, makas, çeki ve yan kollar, hortumlar, fren, jant, kapak
    H = s.v['gh'] + z - r; nm = 'gr_%s%d' % (s.v['id'], len(s.spec['gear'])); o = []; sg = 1 if y > 0 else -1; a = r * .24 * thick; T = Vector((0, 0, ust)); Bt = Vector((0, sg * lean, -H)); at = lambda t: tuple(T.lerp(Bt, t)); cy = lambda p, q, rr, m, nn=18: o.append(tube([p, q], rr, M[m], nn, 1)); V = Vector
    cy(at(0), at(.60), a, 'strut', 22); cy(at(.585), at(.64), a * 1.2, 'strut', 22); cy(at(.555), at(.57), a * 1.1, 'p_steel', 22); cy(at(.30), at(.33), a * 1.12, 'strut', 22); cy(at(.08), at(.12), a * 1.2, 'strut', 22); t1 = 1. if n > 1 or lean else (H + ust - r * 1.08) / (H + ust); cy(at(.6), at(t1), a * .66, 'chrome', 22); cy(at(t1 - .10 if t1 < 1 else .90), at(t1 if t1 < 1 else 1.03), a * .92, 'strut', 20)
    k = r * .62; m1, m2 = V(at(.60)), V(at(.96 if n > 1 or lean else max(.70, (H + ust - r * 1.10) / (H + ust)))); mid = (m1 + m2) / 2 + V((-k, 0, 0))
    for q in (1, -1): d = V((0, q * a * .55, 0)); o += [rbeam(tuple(m1 + d * 1.5), tuple(mid + d * .5), a * .34, a * .42, M['strut'], n=8), rbeam(tuple(mid + d * .5), tuple(m2 + d * 1.5), a * .34, a * .42, M['strut'], n=8)]   # makas kolları
    o += [cyl('pm', a * .22, a * .22, a * 2.1, 10, M['p_steel'], loc=tuple(p), rot=(math.pi / 2, 0, 0)) for p in (m1, mid, m2)]
    cy((H * .42, 0, ust - .07), at(.45), a * .42, 'strut', 14); cy((H * .42, -a * 1.2, ust - .07), (H * .42, a * 1.2, ust - .07), a * .5, 'p_steel', 12); cy(tuple(V((H * .42, 0, ust - .07)).lerp(V(at(.45)), .42)), tuple(V((H * .42, 0, ust - .07)).lerp(V(at(.45)), .52)), a * .58, 'p_steel', 14)
    if y: cy((0, -sg * H * .38, ust - .07), at(.40), a * .40, 'strut', 14); e0 = V((0, -sg * H * .38, ust - .07)).lerp(V(at(.40)), .5); cy(tuple(e0), tuple(e0 + V((0, -sg * a * .3, H * .16))), a * .2, 'p_steel', 10); cy(tuple(V((0, -sg * H * .38, ust - .07)).lerp(V(at(.40)), .46)), tuple(V((0, -sg * H * .38, ust - .07)).lerp(V(at(.40)), .54)), a * .55, 'p_steel', 14)
    else: o += [cyl('sa', a * .34, a * .34, a * 3.2, 12, M['strut'], loc=(a * 1.1, 0, V(at(.52)).z), rot=(math.pi / 2, 0, 0))] + [cyl('sc', a * .2, a * .2, a * 4.4, 10, M['chrome'], loc=(a * 1.1, 0, V(at(.52)).z), rot=(math.pi / 2, 0, 0))]   # burun direksiyon silindiri
    for q, (dx, dy, rr) in enumerate(((1.12, .5, .10), (1.05, -.62, .075), (-1.1, .7, .07))): o.append(tube([tuple(V(at(.08)) + V((a * dx, a * dy, 0))), tuple(V(at(.36)) + V((a * dx * 1.05, a * dy, 0))), tuple(V(at(.62)) + V((a * dx * 1.3, a * dy, 0))), tuple(V(at(.78)) + V((a * (dx * 2.1), a * dy * 1.6, 0))), tuple(V(at(.94)) + V((a * dx * 1.0, a * dy * 1.6, 0)))], a * rr, M['rubber'], 7, 3))
    for t in (.16, .30, .45): o += [box('kl', *(V(at(t)) + V((a * 1.08, 0, 0))), a * .5, a * 1.5, a * .16, M['p_steel'])]
    if lamp:
        for q in ((1, -1) if n > 1 or not y else (0,)): c = V(at(.40)) + V((a * 1.7, q * a * 1.5, 0)); o += [lathe('lm', [(-.055, .01), (-.05, .045), (-.01, .066), (.006, .070), (.01, .062)], 18, M['p_steel']), lathe('ln', [(.004, 0), (.004, .062)], 16, M['lens'])]; move(o[-1], *c); move(o[-2], *c); o.append(rbeam(tuple(c - V((.05, 0, 0))), at(.41), a * .35, a * .35, M['strut'], n=6))
    X = [0] if axles == 1 else [sp / 2, -sp / 2]; y0 = sg * lean
    if axles > 1: o += [rbeam((sp / 2 + a, y0, -H), (-sp / 2 - a, y0, -H), a * 1.5, a * 1.7, M['strut']), tube([(sp / 2 - a, y0 - a, -H - a * 1.3), (-sp / 2 + a, y0 - a, -H - a * 1.3)], a * .22, M['p_steel'], 8, 1), tube([(sp / 2 - a, y0 + a, -H - a * 1.3), (-sp / 2 + a, y0 + a, -H - a * 1.3)], a * .22, M['p_steel'], 8, 1), tube([(sp / 2, y0, -H + a), tuple(V(at(.72)) + V((a, 0, 0)))], a * .3, M['strut'], 10, 1)]
    for xx in X:
        Y = [y0] if n == 1 else [y0 - gap / 2, y0 + gap / 2]
        if n > 1 or lean == 0: o.append(cyl('ax', a * .55, a * .55, max(w * 1.15, gap), 14, M['strut'], loc=(xx, y0, -H), rot=(math.pi / 2, 0, 0)))
        if n == 1 and lean == 0: o += [rbeam((xx, y0 + q * w * .62, -H), (xx, y0 + q * w * .62, -H + r * 1.10), a * .5, a * .9, M['strut']) for q in ((1, -1) if not y else (-sg,))] + [rbeam((xx, y0 + (w * .62 if not y else a * .4), -H + r * 1.10), (xx, y0 - (w * .62 if not y else sg * 0 + a * .4), -H + r * 1.10), a * .9, a * .7, M['strut'], (1, 0, 0))]
        for yy in Y:
            side = (1 if yy < y0 else -1) if n > 1 else -sg; az = axles > 1; q = [lastik(w, r, seg=26 if az else 34)] + jant(w, r, az=az) + (fren(w, r, side, az) if y else []); [move(b_, xx, yy, -H) for b_ in q]; o += q
            if y: o.append(tube([(xx + a * .5, yy + side * w * .7, -H + r * .2), (xx + a * 1.2, y0 + (yy - y0) * .3, -H + r * .5), tuple(V(at(.80)) + V((xx * .4 + a * .9, 0, 0)))], a * .09, M['rubber'], 6, 3))
    if doors and y:
        P = [(r * .75, sg * (a * 1.6), ust - .05), (-r * .75, sg * (a * 1.6), ust - .05), (-r * .62, sg * (a * 1.6 + lean * .55), -H * .62), (r * .62, sg * (a * 1.6 + lean * .55), -H * .62)]; o += [slab(P, .025, M['pw'], ref=(0, sg * 9, 0)), rbeam((0, sg * a * 1.5, -H * .12), at(.18), a * .3, a * .3, M['p_steel'], n=6), rbeam((0, sg * (a * 1.5 + lean * .3), -H * .45), at(.45), a * .3, a * .3, M['p_steel'], n=6)]
    s.nas.append(('gr', nm, x, y, z, r, w, H, [(xx, yy) for xx in X for yy in ([y0] if n == 1 else [y0 - gap / 2, y0 + gap / 2])], [i.copy() for i in ()], o_tree(o))); s.out.append(join(o, nm)); s.spec['gear'].append([nm, [x, y, z], ax, round(r, 3), sg])


def o_tree(L):   # birkaç nesnenin ortak ağacı
    bm = bmesh.new()
    for o in L: bm.from_mesh(o.data)
    t = BVHTree.FromBMesh(bm); bm.free(); return t


def pane(s, axis, P, mir=True, m='glass', gr=.05, nr=3, sub=5, off=.012, lim=1.2):   # cam: koyu fitil + cam
    cx = sum(p[0] for p in P) / len(P); cy_ = sum(p[1] for p in P) / len(P); G = []
    for a, b in P: d = math.hypot(a - cx, b - cy_); G.append((cx + (a - cx) * (1 + gr / d), cy_ + (b - cy_) * (1 + gr / d)))
    if m == 'glass': s.decal(axis, 1, G, M['i_dark'], off * .5, mir, nr, sub, lim)
    s.decal(axis, 1, P, M[m], off, mir, nr, sub, lim)
    if m != 'glass': s.spec.setdefault('cut', []).append([axis, [[round(a, 3), round(b, 3)] for a, b in P]])


def bicak(s, x, h, c, up=1, y=0., m='pw', sw=.35, tp=.55, w=.13, z=None):   # bıçak anten: yüzeye oturur
    q = s.hit('z', x - c * .5, y, up); z0 = (q[0].z if q else 0) if z is None else z; S = []
    for t in (-.12, 0, .5, .9, 1): cc = c * (1 - (1 - tp) * max(0, t)) * (.86 if t == 1 else 1) * (1.15 if t < 0 else 1); xx = x - c * sw * max(0, t); S.append([(xx - cc * (.5 - .5 * math.cos(P2 * k / 14)), y + cc * w * .5 * math.sin(P2 * k / 14) * (1 - .3 * max(0, t)), z0 + up * h * t) for k in range(14)])
    o = loft('an', S, M[m]); sharp_auto(o, 50); s.add(o); s.add(box('at', x - c * .5, y, z0 + up * .004, c * 1.25, c * .34, .012, M[m], bev=.004))
def sonda(s, x, z, L, sgs=(1, -1), r=.012):   # pitot borusu
    for sg in sgs:
        q = s.hit('y', x, z, sg)
        if not q: continue
        p = q[0]; h = L * .30; s.add(tube([(x, p.y - sg * .01, z), (x + L * .04, p.y + sg * h * .8, z), (x + L * .20, p.y + sg * h, z), (x + L, p.y + sg * h, z)], lambda t: r * (1.5 - .5 * t), M['p_steel'], 9, 4), box('pt', x, p.y, z, L * .5, .012, L * .22, M['p_steel'], bev=.004))
def okac(s, x, z, k=1., sgs=(1, -1)):   # hücum açısı oku
    for sg in sgs:
        q = s.hit('y', x, z, sg)
        if q: p = q[0]; s.add(cyl('oa', .045 * k, .045 * k, .014, 18, M['p_steel'], loc=(x, p.y, z), rot=(math.pi / 2, 0, 0)), slab([(x + .02 * k, p.y + sg * .01, z), (x - .10 * k, p.y + sg * .015, z + .012 * k), (x - .10 * k, p.y + sg * .085 * k, z + .012 * k), (x - .02 * k, p.y + sg * .085 * k, z)], .008, M['p_steel'], ref=(x, p.y, 99)))
def silecek(s, A, B, r=.012):   # cam sileceği: ön cam üzerinde (y, z) noktaları
    for sg in (1, -1):
        P = []
        for i in range(6): t = i / 5; q = s.hit('x', sg * L_(A[0], B[0], t), L_(A[1], B[1], t), 1); P.append(tuple(q[0] + q[1] * .028)) if q else None
        if len(P) > 3: s.add(tube(P, r, M['i_dark'], 6, 1), tube([P[0], tuple(Vector(P[0]) + Vector((.02, 0, -.09)))], r * 1.3, M['p_steel'], 6, 1), rbeam(P[2], P[-1], r * 3.4, r * 1.2, M['rubber'], n=6))
def fener(s, x, y, z, r=.05, m='red', up=1):   # çakar lamba
    q = s.hit('z', x, y, up); z = q[0].z if q else z; o = lathe('fn', [(0, r * 1.25), (.012, r * 1.25), (.014, r), (r * 1.0, r * .92), (r * 1.7, r * .5), (r * 1.85, 0)], 18, M['tail' if m == 'red' else 'head'], axis='Z')
    if up < 0: xform(o, Matrix.Rotation(math.pi, 4, 'X'))
    move(o, x, y, z - up * .004); s.add(o); b = lathe('fb', [(0, r * 1.5), (.012, r * 1.5), (.018, r * 1.2)], 18, M['p_steel'], axis='Z'); xform(b, Matrix.Rotation(math.pi if up < 0 else 0, 4, 'X')); move(b, x, y, z - up * .006); s.add(b)
def naca(s, x, y, w, L, axis='z', sg=1):   # gömme hava girişi
    P = [(x + L * .5, y + .05 * w), (x, y + w * .22), (x - L * .5, y + w * .5), (x - L * .5, y - w * .5), (x, y - w * .22), (x + L * .5, y - .05 * w)]; s.decal(axis, sg, P, M['i_dark'], .004, False, 2, 3)
    if axis == 'z': q = s.hit('z', x - L * .5, y, sg); s.add(rbeam((x - L * .5, y - w * .55, q[0].z + sg * .008), (x - L * .5, y + w * .55, q[0].z + sg * .008), .02, .02, M['paint'], n=8)) if q else None


def antenna(s, x, z, h, c, up=1, y=0): s.add(slab([(x, y - .0, z), (x - c, y, z), (x - c * 1.15, y, z + up * h), (x - c * .55, y, z + up * h)], .03, M['pw'])); s.add(slab([(x, y - .03, z), (x - c, y - .03, z), (x - c * 1.15, y - .03, z + up * h), (x - c * .55, y - .03, z + up * h)], .002, M['pw'], ref=(x, -99, z)))
def wick(s, st, n=5, ln=.22):   # statik püskül
    (y0, x0, z0), (y1, x1, z1) = st
    for sg in (1, -1):
        for i in range(n): t = i / max(1, n - 1); p = (L_(x0, x1, t), sg * L_(y0, y1, t), L_(z0, z1, t)); s.add(tube([p, (p[0] - ln, p[1], p[2] - ln * .1)], .006, M['i_dark'], 4, 1))


def c172():   # Cessna 172 Skyhawk: boy 8,28  kanat 11,0  yükseklik 2,72
    p = Plane(id='c172', hg=2.72, gh=1.24, eye=(.10, .27, .34), span=11, len=8.28, zm=.5, F=[(-5.62, .03, .14, .27, 2.2), (-5.45, .07, .08, .31, 2.2), (-4.2, .19, -.10, .37, 2.4), (-2.7, .36, -.30, .48, 2.7), (-1.75, .49, -.48, .66, 3.2), (-1.0, .545, -.58, .83, 4), (.32, .555, -.64, .84, 4.2), (.52, .555, -.64, .72, 4), (.98, .545, -.64, .26, 3.6), (1.5, .52, -.62, .185, 3.4), (1.95, .465, -.56, .10, 3.1), (2.08, .41, -.50, .04, 2.9), (2.13, .32, -.42, -.03, 2.6)])
    p.fus(64, .075); W = 'cglass'
    pane(p, 'y', [(.50, .27), (.335, .70), (-.40, .70), (-.40, .25), (-.10, .23)], m=W, nr=4, sub=7); pane(p, 'y', [(-.52, .26), (-.52, .69), (-1.02, .69), (-1.32, .52), (-1.36, .33)], m=W, nr=4, sub=7)
    pane(p, 'x', [(-.50, .338), (-.432, .752), (0, .785), (.432, .752), (.50, .338), (.25, .332), (0, .330), (-.25, .332)], False, W, nr=7, sub=9); pane(p, 'y', [(.775, .336), (.47, .715), (.415, .715), (.585, .305)], m=W, nr=4, sub=7)
    p.decal('z', 1, [(-1.22, -.40), (-1.22, .40), (-1.86, .33), (-1.86, -.33)], M['glass'], .01, False, 4, 6)
    p.wing([(0, .60, 1.63, .84), (2.6, .60, 1.63, .92), (5.3, .37, 1.13, 1.005), (5.5, .22, .85, 1.02)], .125, .72, [('fl', .60, 2.55), ('ai', 2.62, 5.15)], m='pw'); p.wing([(0, -4.40, 1.42, .22), (1.55, -4.72, .92, .22), (1.72, -4.92, .62, .22)], .09, .58, [('el', .10, 1.6)], m='pw')
    p.wing([(.24, -2.95, 2.60, 0), (.50, -3.95, 1.68, 0), (1.36, -4.86, .98, 0), (1.48, -5.05, .72, 0)], .085, .62, [('ru', .30, 1.36)], True, m='pt')
    for sg in (1, -1):
        S = [[(L_(.18, .30, t) + a * .085, L_(sg * .52, sg * 2.45, t), L_(-.50, .86, t) + b * .021) for a, b in [(math.copysign(abs(math.cos(P2 * k / 16)) ** .8, math.cos(P2 * k / 16)), math.sin(P2 * k / 16)) for k in range(16)]] for t in [i / 8 for i in range(9)]]; o = loft('st', S, M['pw']); sharp_auto(o, 70); p.add(o); p.nas.append(('uc', S, p.tree(o), 'pl_c172'))
        for t0, t1, k in ((-.01, .035, 1.35), (.955, 1.0, 1.4)):   # dikme uç kaplamaları
            C = [[(L_(.18, .30, t) + math.cos(P2 * k_ / 16) * .085 * k, L_(sg * .52, sg * 2.45, t), L_(-.50, .86, t) + math.sin(P2 * k_ / 16) * .021 * k * 1.7) for k_ in range(16)] for t in (t0, (t0 + t1) / 2, t1)]; o = loft('sk', C, M['pw']); sharp_auto(o, 50); p.add(o)
        g_ = lathe('gi', [(0, .096), (.014, .099), (.024, .108), (.014, .120), (-.03, .124)], 28, M['paint']); xform(g_, Matrix.Diagonal((1, 1.22, .86, 1))); move(g_, 2.095, sg * .262, -.185); p.add(g_); g_ = cyl('gk', .098, .098, .01, 28, M['i_dark'], rot=(0, math.pi / 2, 0)); xform(g_, Matrix.Diagonal((1, 1.22, .86, 1))); move(g_, 2.104, sg * .262, -.185); p.add(g_)
        p.add(tube([(-1.35, sg * .12, .70), (-1.75, sg * .50, 1.10)], .005, M['i_dark'], 5, 1), cyl('ta', .022, .026, .03, 10, M['p_steel'], loc=(-1.33, sg * .11, .705))); p.add(tube([(-5.05, sg * .02, 1.44), (-5.32, sg * .36, 1.47)], .006, M['p_steel'], 6, 1))   # telsiz ve VOR antenleri
        for yy in (2.40,): p.add(tube([(.25, sg * yy, .83), (.25, sg * yy, .79), (.27, sg * (yy + .02), .765), (.23, sg * (yy + .02), .765), (.25, sg * yy, .79)], .006, M['p_steel'], 6, 3))   # bağlama halkası
        p.add(cyl('dp', .036, .036, .02, 16, M['p_steel'], loc=(-.18, sg * 1.05, 1.075)), box('dt', -.18, sg * 1.05, 1.088, .05, .012, .012, M['i_red'], bev=.003), tube([(-.62, sg * 5.38, .95), (-.74, sg * 5.40, .94)], .006, M['p_steel'], 5, 1))   # depo kapağı
        for yy in (3.2, 3.9, 4.6): p.add(box('kh', -.38 - (yy - 3) * .02, sg * yy, .885 + (yy - 3) * .033, .09, .02, .05, M['pw'], bev=.006))   # kanatçık menteşeleri
        p.add(slab([(1.46, sg * .555, -.30), (1.16, sg * .565, -.30), (1.16, sg * .565, -.40), (1.46, sg * .555, -.40)], .01, M['i_dark'], ref=(0, sg * 9, 0)) if 0 else None)
    p.add(box('la', 2.12, 0, -.36, .03, .19, .11, M['p_steel'], bev=.02), box('lb', 2.134, 0, -.36, .012, .15, .08, M['lens'], bev=.012), tube([(1.25, .17, -.60), (1.22, .18, -.72), (1.10, .18, -.77), (1.02, .18, -.775)], .034, M['ti'], 16, 5), cyl('eg', .029, .029, .01, 14, M['i_dark'], loc=(1.016, .18, -.776), rot=(0, math.pi / 2, 0)))
    p.add(tube([(.42, 2.05, .83), (.42, 2.05, .74), (.50, 2.05, .725), (.66, 2.05, .725)], .010, M['p_steel'], 8, 4), box('pm', .42, 2.05, .80, .07, .02, .06, M['pw'], bev=.006), box('sw', .575, 3.1, .955, .02, .06, .014, M['p_steel'], bev=.003), tube([(.45, 0, .74), (.66, 0, .80)], .006, M['p_steel'], 6, 1))
    bicak(p, -2.2, .10, .10, -1); bicak(p, -.3, .10, .09, 1, .28, z=.955); fener(p, -5.2, 0, 1.5, .034); p.add(tube([(-5.3, 0, .11), (-5.42, 0, -.06), (-5.50, 0, .06)], .009, M['p_steel'], 8, 4))
    p.prop(2.17, 0, -.17, .965, 2, hub=.15, m='alu')
    # yaylı çelik bacaklar ve çorap kaportalar
    for x, y, r, w in ((1.20, 0, .185, .13), (-.46, .5, .215, .15), (-.46, -.5, .215, .15)):
        sg = 1 if y > 0 else -1; z = -.52 if y else -.56; H = p.v['gh'] + z - r; yo = sg * .77 if y else 0; o = []
        if y: o += [tube([(0, 0, .04), (.0, sg * .30, -.13), (0, sg * .60, -H * .70), (0, yo - sg * .09, -H)], lambda t: .062 - .022 * t, M['paint'], 16, 7, .42), tube([(-.05, sg * .02, .02), (-.05, sg * .30, -.155), (-.045, sg * .60, -H * .74), (-.03, yo - sg * .10, -H)], .006, M['rubber'], 6, 6), loft('gc', [[(k_ * .10 * math.cos(P2 * i / 14), sg * yy, zz + k_ * .055 * math.sin(P2 * i / 14)) for i in range(14)] for yy, zz, k_ in ((.0, .03, 1.15), (.06, .0, 1.0), (.12, -.035, .8))], M['paint']), box('bs', .09, sg * .40, -.235, .13, .12, .014, M['boot'], bev=.004), rbeam((.02, sg * .40, -.225), (.12, sg * .40, -.243), .02, .012, M['p_steel'])]
        else: o += [tube([(0, 0, .1), (.03, 0, -H * .55)], .035, M['p_steel'], 16, 1), tube([(.03, 0, -H * .5), (.05, 0, -H * .8)], .024, M['chrome'], 14, 1), rbeam((-.05, 0, -H * .30), (-.09, 0, -H * .52), .05, .02, M['p_steel']), rbeam((-.09, 0, -H * .52), (.0, 0, -H * .74), .05, .02, M['p_steel']), cyl('sd', .018, .018, .16, 10, M['i_red'], loc=(.05, .05, -H * .33), rot=(math.pi / 2, 0, 0))] + [tube([(.05, q * .085, -H), (.04, q * .075, -H * .72)], .018, M['p_steel'], 8, 1) for q in (1, -1)]
        t = lastik(w, r); move(t, 0, yo, -H); q_ = jant(w, r, 1, 6); [move(b_, 0, yo, -H) for b_ in q_]; o += [t] + q_; S = []
        for i in range(25): u = i / 24; k = math.sin(math.pi * min(1, .03 + u ** .62 * .97)) ** .55; S.append([(r * 1.55 - u * r * 4.1, yo + (w * .72 * k + .004) * math.cos(P2 * q / 26), -H + r * .22 + (r * .70 * k + .006) * math.sin(P2 * q / 26) + u * .03) for q in range(26)])
        f = loft('fr', S, M['paint']); sharp_auto(f, 70); o.append(f); nm = 'gr_c172%d' % len(p.spec['gear']); p.nas.append(('uc', [[(a + x, b + y, c + z) for a, b, c in q] for q in S], None, nm, (x, y, z), p.tree(f))); p.out.append(join(o, nm)); p.spec['gear'].append([nm, [x, y, z], 'x', r, sg])
    p.door(.02, .02, .92, 1.10, [(.445, .29), (.30, .60), (-.375, .60), (-.375, .27)]); p.light('r', .1, 5.5, 1.03); p.light('g', .1, -5.5, 1.03); p.light('s', -5.75, 0, 1.52); p.light('l', 2.16, 0, -.36); return p.done()


def hurkus():   # TUSAŞ Hürkuş: boy 11,17  kanat 9,96  yükseklik 3,70
    p = Plane(id='hurkus', hg=3.7, gh=1.55, eye=(.35, 0, .98), span=9.96, len=11.17, F=[(-6.75, .03, .24, .38, 2), (-6.4, .08, .16, .43, 2), (-4.6, .22, -.16, .52, 2.2), (-3.0, .36, -.44, .58, 2.4), (-1.6, .455, -.64, .60, 2.6), (0, .50, -.74, .58, 2.7), (1.4, .505, -.74, .50, 2.7), (2.2, .49, -.70, .40, 2.6), (3.0, .43, -.62, .28, 2.4), (3.5, .345, -.50, .19, 2.2), (3.72, .27, -.39, .12, 2.05)])
    p.fus(60, .10); kano(p, [(-3.1, .20, .60, 2), (-2.6, .30, .90, 2.1), (-1.9, .385, 1.24, 2.2), (-1.0, .415, 1.42, 2.3), (-.2, .41, 1.39, 2.3), (.5, .37, 1.20, 2.2), (1.1, .25, .86, 2.1), (1.55, .06, .52, 2)], [.56, -.72, -2.0], (-2.6, 1.3, .37))
    p.wing([(0, 1.30, 2.45, -.58), (.5, 1.22, 2.35, -.56), (4.75, .74, 1.22, -.17), (4.98, .52, .86, -.14)], .14, .74, [('fl', .62, 2.7), ('ai', 2.78, 4.65)], m='pw'); p.wing([(0, -5.05, 1.42, .33), (1.85, -5.45, .86, .36), (2.0, -5.66, .58, .36)], .10, .6, [('el', .16, 1.86)], m='pw')
    p.wing([(.40, -2.9, 3.35, 0), (.72, -4.35, 2.0, 0), (2.02, -5.60, 1.20, 0), (2.15, -5.85, .86, 0)], .10, .64, [('ru', .50, 2.0)], True, m='pt'); p.wing([(-.15, -4.2, 1.5, 0), (-.42, -4.75, .8, 0)][::-1], .05, m='paint', vert=True)
    p.prop(3.78, 0, -.13, 1.2, 5, hub=.27, m='carbon')
    for sg in (1, -1):   # egzoz: ince ağızlı, geriye kıvrılan boru
        p.add(tube([(3.18, sg * .33, -.02), (3.08, sg * .46, -.03), (2.86, sg * .565, -.06), (2.58, sg * .60, -.09), (2.36, sg * .605, -.105)], lambda t: .082 + .022 * t, M['ti'], 22, 6, 1.0), rev([(2.44, .1045), (2.355, .106), (2.355, .094), (2.52, .088)], M['ti'], 22), cyl('ex', .088, .088, .01, 18, M['i_dark'], loc=(2.50, sg * .60, -.095), rot=(0, math.pi / 2, 0))); move(p.parts[-2], 0, sg * .605, -.105)
        p.decal('y', sg, p.rr(3.12, -.02, .42, .30, 3, 18), M['ti'], .006, False, 2, 2)
        p.add(slab([(1.02, sg * 4.70, -.15), (.36, sg * 4.70, -.15), (.30, sg * 4.70, .0), (.80, sg * 4.70, .0)], .012, M['pw'], ref=(0, 99 * sg, 0)), slab([(1.02, sg * 4.70, -.15), (.36, sg * 4.70, -.15), (.30, sg * 4.70, .0), (.80, sg * 4.70, .0)], .001, M['pw'], ref=(0, -99 * sg, 0))) if 0 else None
        p.add(tube([(1.02, sg * .43, .30), (1.02, sg * .52, .30)], .012, M['p_steel'], 6, 1), tube([(-.9, sg * .47, -.46), (-.9, sg * .57, -.58), (-1.12, sg * .57, -.58), (-1.12, sg * .47, -.46)], .012, M['p_steel'], 7, 1))   # ayak yeri
        for yy in (3.2, 4.2): p.add(box('kh', -.42 + (yy - 3) * .02, sg * yy, -.42 + (yy - 3) * .09, .12, .022, .07, M['pw'], bev=.006))
    p.add(loft('in', [[(x, a * w, -.60 - h * (.5 - b)) for a, b in ((1, 0), (1, .8), (.7, 1), (-.7, 1), (-1, .8), (-1, 0), (-.7, -.2), (.7, -.2))] for x, w, h in ((3.42, .17, .20), (3.1, .21, .30), (2.2, .24, .24), (1.4, .2, .04))], M['paint'])); p.add(box('ii', 3.425, 0, -.62, .02, .28, .13, M['i_dark'], bev=.01)); [p.add(box('iz', 3.437, q * .045, -.62, .008, .008, .12, M['p_steel'])) for q in (-2, -1, 0, 1, 2)]; p.add(tube([(.5, 4.2, -.23), (1.25, 4.2, -.23)], .014, M['p_steel'], 9, 1), tube([(1.1, 4.2, -.23), (1.42, 4.2, -.23)], .008, M['p_steel'], 8, 1))
    for sg in (1, -1):   # yuvalar ve kapaklar
        q = [(-.10, sg * .52), (-.76, sg * .52), (-.76, sg * 1.62), (-.10, sg * 1.62)]; p.kuyu(q); p.kapak([(-.12, sg * .54), (-.74, sg * .54), (-.74, sg * 1.02), (-.12, sg * 1.02)], 0, 1, 'pw')
        p.kuyu([(2.62, 0), (1.52, 0), (1.52, sg * .19), (2.62, sg * .19)]) if sg > 0 else p.kuyu([(2.62, 0), (1.52, 0), (1.52, -.19), (2.62, -.19)]); p.kapak([(2.6, sg * .006), (1.54, sg * .006), (1.54, sg * .19), (2.6, sg * .19)], 2, 3)
    gear(p, 2.35, 0, -.45, .21, .16, 1, lamp=True); gear(p, -.42, 1.45, -.40, .27, .20, 1, ax='x', lean=.0, ust=-.10, thick=.85); gear(p, -.42, -1.45, -.40, .27, .20, 1, ax='x', lean=.0, ust=-.10, thick=.85)
    bicak(p, -3.1, .22, .20); bicak(p, -3.9, .16, .16, -1); bicak(p, -2.0, .10, .12, -1); fener(p, -4.0, 0, .5, .04); fener(p, -.2, 0, -.7, .04, 'red', -1); okac(p, 2.75, -.02, .7, (1,)); wick(p, ((3.0, -.32, -.32), (4.6, -.40, -.18)), 3, .14); wick(p, ((.6, -6.42, .33), (1.7, -6.32, .36)), 3, .12)
    p.light('r', .3, 4.97, -.13); p.light('g', .3, -4.97, -.13); p.light('s', -6.7, 0, 2.18); p.light('l', .95, 2.1, -.40); return p.done()


def canoe1(s, x0, x1, y, z0, z1, w, h, m='pw'):
    S = []
    for i in range(17): t = i / 16; k = math.sin(math.pi * t ** .8) ** .6 if 0 < t < 1 else .03; S.append([(L_(x0, x1, t), y + w * k * math.cos(P2 * q / 14), L_(z0, z1, t) + h * k * math.sin(P2 * q / 14)) for q in range(14)])
    o = loft('ca', S, M[m]); sharp_auto(o, 60); s.add(o); s.nas.append(('uc', S, s.tree(o), 'pl_' + s.v['id']))


def b350():   # Beechcraft King Air 350: boy 14,22  kanat 17,65  yükseklik 4,37
    p = Plane(id='b350', hg=4.37, gh=1.78, eye=(3.02, .34, .44), span=17.65, len=14.22, ls=1.2, bn=1, F=[(-7.7, .04, .42, .60, 2), (-7.2, .12, .30, .66, 2), (-5.4, .36, -.08, .76, 2.1), (-3.6, .61, -.50, .81, 2.2), (-1.9, .735, -.74, .82, 2.35), (-.4, .755, -.78, .82, 2.4), (2.95, .755, -.78, .82, 2.4), (3.35, .75, -.78, .775, 2.35), (3.95, .715, -.765, .39, 2.3), (4.5, .645, -.725, .255, 2.25), (5.0, .54, -.655, .14, 2.15), (5.4, .40, -.56, .015, 2.05), (5.62, .27, -.47, -.075, 2), (5.74, .13, -.37, -.16, 2), (5.78, .02, -.28, -.245, 2)])
    p.fus(68, .11); pane(p, 'x', [(.03, .37), (.03, .70), (.40, .665), (.565, .345)], nr=5, sub=8, gr=.03); pane(p, 'y', [(3.72, .34), (3.38, .63), (3.02, .64), (3.02, .32)], nr=4, sub=7, gr=.035); pane(p, 'y', [(2.90, .32), (2.90, .62), (2.60, .60), (2.56, .34)], nr=3, sub=6, gr=.035); silecek(p, (.10, .37), (.38, .60), .008)
    p.wing([(0, 1.28, 2.55, -.62), (2.6, 1.24, 2.30, -.52), (8.15, .70, 1.10, .06)], .15, .74, [('fl', .95, 1.95), ('fl', 3.25, 5.1), ('ai', 5.2, 8.0)], tip=(.62, .5), m='pw', cap='pw'); p.wing([(0, -6.55, 1.62, 2.50), (2.7, -7.25, .95, 2.54), (2.82, -7.45, .62, 2.54)], .10, .62, [('el', .12, 2.6)], m='pw')
    p.wing([(.62, -3.5, 4.0, 0), (1.05, -4.85, 2.9, 0), (2.5, -6.35, 1.85, 0)], .11, .66, [('ru', .95, 2.38)], True, m='pt'); fairing(p, [(-6.05, .02, 2.45, 2.55, 2), (-6.25, .075, 2.40, 2.59, 2), (-6.6, .115, 2.36, 2.61, 2), (-7.2, .12, 2.36, 2.61, 2), (-8.0, .07, 2.42, 2.57, 2), (-8.4, .02, 2.47, 2.52, 2)], 'pt', 22, .08)
    [p.add(slab([(-4.6, sg * .22, -.25), (-6.4, sg * .14, .10), (-6.5, sg * .42, -.38), (-5.2, sg * .50, -.70)], .035, M['paint'], ref=(0, sg * 9, 0)), slab([(-4.6, sg * .22, -.25), (-6.4, sg * .14, .10), (-6.5, sg * .42, -.38), (-5.2, sg * .50, -.70)], .001, M['paint'], ref=(0, -sg * 9, 0))) for sg in (1, -1)]
    for sg in (1, -1):
        NF = [(-2.0, .04, -.50, -.40, 2), (-1.2, .22, -.66, -.22, 2.1), (.0, .37, -.80, -.02, 2.2), (1.2, .42, -.74, .13, 2.3), (2.2, .39, -.60, .17, 2.3), (2.75, .30, -.42, .14, 2.15), (2.92, .23, -.33, .11, 2)]
        p.fus(44, .10, NF, 'nc', []); q = p.parts[-1]; q.data.materials[0] = M['pn']; move(q, 0, sg * 2.6, 0); p.bvhs.pop(); t_ = p.tree(q); p.gov.pop(); p.nas.append(('nf', NF, sg * 2.6, t_)); p.prop(2.98, sg * 2.6, -.11, 1.33, 4, hub=.23, m='carbon')
        for t in (1, -1): p.add(tube([(2.62, sg * 2.6 + t * .27, .0), (2.52, sg * 2.6 + t * .40, .0), (2.30, sg * 2.6 + t * .50, -.02), (2.02, sg * 2.6 + t * .535, -.05), (1.74, sg * 2.6 + t * .545, -.075)], lambda u: .078 + .022 * u, M['ti'], 20, 6), cyl('ex', .086, .086, .01, 16, M['i_dark'], loc=(1.80, sg * 2.6 + t * .543, -.07), rot=(0, math.pi / 2, 0)), rev([(1.80, .099), (1.735, .101), (1.735, .090), (1.80, .088)], M['ti'], 20)); move(p.parts[-1], 0, sg * 2.6 + t * .545, -.075)
        p.add(loft('ig', [[(x, sg * 2.6 + math.cos(P2 * k / 20) * w, z + math.sin(P2 * k / 20) * h) for k in range(20)] for x, w, h, z in ((2.92, .155, .070, -.47), (2.90, .17, .085, -.47), (2.6, .185, .11, -.49), (1.9, .17, .10, -.56), (1.3, .08, .04, -.66))], M['pn'], False), cyl('ii', .06, .06, .01, 20, M['i_dark'])); o = p.parts[-1]; bpy.data.objects.remove(o); p.parts.pop(); q = lathe('ii', [(0, .001), (0, .5)], 20, M['i_dark']); xform(q, Matrix.Diagonal((1, .30, .135, 1))); move(q, 2.885, sg * 2.6, -.47); p.add(q)
        P = [(.42, sg * 2.6 - .27), (-.62, sg * 2.6 - .27), (-.62, sg * 2.6 + .27), (.42, sg * 2.6 + .27)]; p.kuyu(P); K = [t_] + p.bvhs
        kb = p.bvhs; p.bvhs = K; p.kuyu(P); p.bvhs = kb
        for t in (1, -1): p.kapak([(.40, sg * 2.6 + t * .008), (-.60, sg * 2.6 + t * .008), (-.60, sg * 2.6 + t * .26), (.40, sg * 2.6 + t * .26)], 2, 3, 'pn', tr=K)
        canoe1(p, -.45, -1.55, sg * 4.2, -.42, -.37, .04, .07);  p.add(tube([(1.02, sg * 6.8, -.10), (1.0, sg * 6.8, -.16), (1.22, sg * 6.8, -.18)], .009, M['p_steel'], 7, 3))
        for t in (1, -1): P = [(4.62, 0), (3.72, 0), (3.72, t * .17), (4.62, t * .17)]; (p.kuyu(P), p.kapak([(4.6, t * .006), (3.74, t * .006), (3.74, t * .17), (4.6, t * .17)], 2, 3)) if sg > 0 else None
    gear(p, 4.35, 0, -.52, .26, .17, 1, lamp=True); gear(p, -.25, 2.6, -.55, .27, .19, 2, .40, ax='y', doors=False); gear(p, -.25, -2.6, -.55, .27, .19, 2, .40, ax='y', doors=False)
    bicak(p, .7, .24, .26); bicak(p, -2.4, .20, .20); bicak(p, -1.2, .20, .22, -1); bicak(p, 2.2, .14, .14, -1); fener(p, -1.4, 0, .8, .045); fener(p, 1.6, 0, -.8, .045, 'red', -1); sonda(p, 4.72, -.42, .20); okac(p, 4.2, -.1, .7); wick(p, ((5.4, -.62, -.23), (7.9, -.42, .02)), 5); wick(p, ((.6, -8.18, 2.5), (2.6, -8.2, 2.54)), 4, .16)
    p.door(-2.85, .0, .70, 1.32, p.rr(-2.85, .28, .24, .32, 2.6, 16)); p.light('r', .3, 8.55, .35); p.light('g', .3, -8.55, .35); p.light('s', -8.3, 0, 2.62); p.light('l', 4.42, 0, -.95); return p.done()


def g650():   # Gulfstream G650: boy 30,41  kanat 30,36  yükseklik 7,82
    p = Plane(id='g650', hg=7.82, gh=2.50, eye=(11.95, .52, .60), span=30.36, len=30.41, ls=1.6, bn=1, F=[(-13.9, .06, .88, 1.10, 2), (-13.2, .20, .68, 1.18, 2), (-11.5, .50, .22, 1.32, 2.05), (-9.2, .88, -.38, 1.41, 2.05), (-6.8, 1.18, -.94, 1.43, 2.1), (-4.4, 1.335, -1.29, 1.43, 2.1), (-2, 1.36, -1.38, 1.43, 2.1), (9.6, 1.36, -1.38, 1.43, 2.1), (11.0, 1.33, -1.35, 1.41, 2.1), (11.9, 1.27, -1.28, 1.27, 2.1), (12.7, 1.165, -1.195, .86, 2.1), (13.5, 1.0, -1.10, .47, 2.05), (14.3, .77, -.955, .195, 2), (14.95, .53, -.80, -.025, 2), (15.35, .33, -.665, -.175, 2), (15.55, .17, -.56, -.285, 2), (15.61, .03, -.45, -.395, 2)])
    p.fus(80, .18); pane(p, 'x', [(.035, .70), (.035, 1.13), (.50, 1.06), (.72, .64)], nr=6, sub=9, gr=.03); pane(p, 'y', [(12.72, .60), (12.24, .98), (11.98, 1.03), (11.98, .57)], nr=5, sub=8, gr=.03); pane(p, 'y', [(11.90, .57), (11.90, 1.04), (11.55, 1.03), (11.34, .60)], nr=5, sub=8, gr=.03); silecek(p, (.12, .69), (.50, .96), .010)
    fairing(p, [(6.6, .1, -1.35, -1.15, 2.2), (5.2, .95, -1.55, -.75, 2.5), (2.5, 1.35, -1.70, -.55, 2.8), (-1.2, 1.38, -1.70, -.55, 2.8), (-3.8, 1.05, -1.55, -.75, 2.5), (-5.4, .1, -1.22, -1.05, 2.2)], n=52, dx=.2)
    p.wing([(0, 5.7, 8.2, -1.22), (1.3, 4.7, 7.1, -1.16), (5.2, 1.82, 4.45, -.93), (14.0, -4.62, 1.55, -.38)], .115, .76, [('fl', 1.5, 5.1), ('fl', 5.25, 9.9), ('ai', 10.0, 13.6)], tip=(1.7, 1.7), m='pw', cap='pw', le=True, sp=((2.4, 5.0, .635, .75), (5.3, 7.5, .635, .75), (7.6, 9.8, .635, .75))); p.wing([(0, -10.8, 2.9, 5.15), (5.3, -13.35, 1.25, 5.12)], .09, .68, [('el', .3, 5.1)], m='pw', le=True)
    p.wing([(1.1, -5.6, 6.7, 0), (1.9, -7.35, 5.2, 0), (5.1, -10.85, 2.95, 0)], .10, .70, [('ru', 1.75, 4.85)], True, m='pt'); fairing(p, [(-10.0, .02, 5.13, 5.17, 2), (-10.4, .12, 5.03, 5.28, 2), (-11.0, .18, 4.97, 5.33, 2), (-12.6, .18, 4.98, 5.32, 2), (-13.6, .10, 5.06, 5.25, 2), (-14.3, .03, 5.12, 5.18, 2)], 'pt', 26, .12)
    turbofan(p, -3.0, 2.32, .66, 5.0, .90, 0, 24); [p.ncl.append(slab([(-3.9, sg * .9, .72), (-4.1, sg * 1.5, .70), (-6.9, sg * 1.55, .70), (-7.6, sg * .7, .80)], .22, M['paint'], ref=(0, 0, 9))) for sg in (1, -1)]
    for t in (1, -1):
        P = [(12.55, 0), (11.25, 0), (11.25, t * .27), (12.55, t * .27)]; p.kuyu(P); p.kapak([(12.53, t * .008), (11.27, t * .008), (11.27, t * .27), (12.53, t * .27)], 2, 3)
        P = [(-.55, t * .12), (-1.75, t * .12), (-1.75, t * 1.02), (-.55, t * 1.02)]; p.kuyu(P); p.kapak([(-.57, t * .14), (-1.73, t * .14), (-1.73, t * 1.0), (-.57, t * 1.0)], 0, 1)
        for y, x0, L in ((3.2, -1.7, 2.3), (7.2, -2.6, 2.0)): canoe1(p, x0, x0 - L, t * y, -1.20 + y * .06, -1.27 + y * .062, .10, .15)
        for y in (1.75, 2.3): p.kuyu([(-6.9, t * y), (-6.9, t * (y + .1)), (-7.0, t * (y + .1)), (-7.0, t * y)]) if 0 else None
        naca(p, -9.4, t * .32, .20, .55); p.add(slab([(-13.0, t * .22, .95), (-13.4, t * .19, .95), (-13.4, t * .19, 1.05), (-13.0, t * .22, 1.05)], .01, M['i_dark'], ref=(0, t * 99, 0)))
    gear(p, 11.6, 0, -1.10, .28, .20, 2, .36, lamp=True); gear(p, -1.15, 2.2, -1.15, .46, .30, 2, .62, ax='x'); gear(p, -1.15, -2.2, -1.15, .46, .30, 2, .62, ax='x'); bicak(p, 7.2, .30, .36); bicak(p, 2.6, .30, .36); bicak(p, -1.4, .26, .30); bicak(p, 7.8, .26, .32, -1); bicak(p, -5.8, .24, .28, -1); wick(p, ((10.2, -3.45, -.62), (13.8, -5.98, -.40)), 6, .3); wick(p, ((1.5, -14.25, 5.13), (5.1, -14.55, 5.12)), 5, .24)
    fairing(p, [(5.4, .03, 1.40, 1.46, 2), (4.8, .36, 1.34, 1.62, 2.2), (3.2, .42, 1.34, 1.70, 2.2), (1.6, .38, 1.34, 1.64, 2.2), (.6, .03, 1.40, 1.46, 2)], 'paint', 28, .16) if 0 else None; fener(p, .6, 0, 1.4, .07); fener(p, .9, 0, -1.7, .07, 'red', -1); sonda(p, 13.55, -.46, .26); sonda(p, 13.2, -.30, .24); okac(p, 13.0, -.62, 1.); p.add(cyl('ap', .12, .13, .30, 22, M['ti'], loc=(-13.82, 0, .99), rot=(0, math.pi / 2, 0)), cyl('ak', .105, .105, .01, 20, M['i_dark'], loc=(-13.972, 0, .99), rot=(0, math.pi / 2, 0)))
    p.add(tube([(13.9, .42, -.42), (13.95, .62, -.46), (14.15, .63, -.46)], .016, M['p_steel'], 6, 3)); p.door(10.35, -.10, .94, 1.80, [(10.51, .62), (10.19, .62), (10.19, .28), (10.51, .28)]); p.light('r', -4.9, 14.6, .1); p.light('g', -4.9, -14.6, .1); p.light('s', -14.3, 0, 5.3); p.light('l', 11.8, 0, -1.9); return p.done()


def f16():   # F-16C: boy 15,06  kanat 9,96 (füzelerle)  yükseklik 5,09
    p = Plane(id='f16', hg=5.09, gh=1.92, eye=(3.72, 0, .98), span=9.96, len=15.06, ls=1.1, zm=.48, F=[(-5.9, .56, -.52, .50, 2), (-5.2, .62, -.58, .55, 2.05), (-3.6, .72, -.66, .62, 2.1), (-1.5, .78, -.70, .70, 2.15), (.6, .74, -.62, .78, 2.15), (2.0, .64, -.50, .80, 2.1), (3.2, .605, -.43, .73, 2.1), (4.6, .575, -.42, .61, 2.1), (5.5, .50, -.42, .465, 2.05), (6.2, .405, -.385, .31, 2), (6.8, .29, -.33, .155, 2), (7.25, .18, -.265, .03, 2), (7.55, .09, -.20, -.04, 2), (7.7, .03, -.145, -.095, 2)])
    p.fus(68, .10); p.canopy([(1.45, .08, .755, .82, 2), (2.1, .28, .70, .985, 2), (2.8, .42, .60, 1.19, 2.05), (3.5, .475, .545, 1.315, 2.1), (4.0, .475, .50, 1.325, 2.1), (4.5, .42, .475, 1.17, 2.05), (5.0, .275, .45, .85, 2), (5.3, .14, .43, .62, 2), (5.45, .04, .42, .50, 2)], [(2.72, .412, .61, 1.17)], (1.95, 5.05, .41), 'cglass')
    # gövde omuzları ve kök uzantıları (LEX)
    p.fus(60, .12, [(-6.2, .92, -.10, .10, 2), (-5.2, 1.12, -.20, .22, 2.4), (-3.4, 1.26, -.32, .34, 2.6), (-1.0, 1.32, -.36, .36, 2.6), (1.0, 1.30, -.30, .32, 2.4), (2.2, 1.14, -.17, .20, 2.2), (3.2, .90, -.07, .12, 2), (4.2, .68, -.02, .07, 2), (5.0, .53, .0, .04, 2)], 'om', []); omt = p.bvhs.pop()
    # hava alığı: gülen ağız
    I = [(3.55, .67, -1.08, -.50, 2.25), (3.2, .71, -1.12, -.44, 2.3), (2.6, .77, -1.15, -.33, 2.45), (1.2, .81, -1.12, -.25, 2.6), (-.8, .82, -1.03, -.2, 2.6), (-2.6, .76, -.84, -.2, 2.5), (-4.4, .62, -.62, -.2, 2.3), (-5.4, .4, -.52, -.2, 2)]; S = lambda F, k=1.: [[(x, k * hw * math.copysign(abs(math.cos(P2 * q / 56)) ** (2 / e), math.cos(P2 * q / 56)), (zb + zt) / 2 + k * (zt - zb) / 2 * math.copysign(abs(math.sin(P2 * q / 56)) ** (2 / e), math.sin(P2 * q / 56))) for q in range(56)] for x, hw, zb, zt, e in F]
    XI = [I[-1][0] + (I[0][0] - I[-1][0]) * i / 60 for i in range(61)]; o = loft('in', S([(x, *cat(I[::-1], x)) for x in XI]), M['paint'], False); sharp_auto(o, 50); p.add(o); p.bvhs.append(p.tree(o)); p.gov.append(('in', I[::-1], p.bvhs[-1], o)); du = loft('du', S([(3.55, .67, -1.08, -.50, 2.25), (3.05, .64, -1.06, -.46, 2.25), (2.6, .57, -.98, -.40, 2.2), (1.6, .47, -.87, -.34, 2.1), (.4, .42, -.80, -.10, 2)], .95), M['duct'], False); du.data.flip_normals(); lp = loft('lp', [S([(3.55, .67, -1.08, -.50, 2.25)], 1.)[0], S([(3.565, .67, -1.08, -.50, 2.25)], .985)[0], S([(3.57, .67, -1.08, -.50, 2.25)], .97)[0], S([(3.54, .67, -1.08, -.50, 2.25)], .95)[0]], M['paint'], False); p.add(du, lp, cyl('bk', .46, .46, .02, 24, M['i_dark'], loc=(.4, 0, -.45), rot=(0, math.pi / 2, 0))); p.add(rbeam((3.2, 0, -.44), (2.2, 0, -.34), .5, .10, M['i_dark']))
    [p.add(slab([(.45, .10 * math.cos(a), -.45 + .10 * math.sin(a)), (.45, .41 * math.cos(a), -.45 + .34 * math.sin(a)), (.40, .41 * math.cos(a + .14), -.45 + .34 * math.sin(a + .14)), (.40, .10 * math.cos(a + .3), -.45 + .10 * math.sin(a + .3))], .008, M['ti'], ref=(99, 0, 0))) for a in [P2 * k / 24 for k in range(24)]]
    p.wing([(.9, 1.92, 4.22, .0), (1.3, 1.61, 3.91, .0), (4.62, -1.18, 1.12, .0)], .042, .77, [('fl', 1.42, 3.55), ('ai', 3.62, 4.5)], m='pw', sl=((1.46, 4.54),), slm='pw'); [p.add(rbeam((-.35, sg * 4.68, .0), (-2.75, sg * 4.68, .0), .09, .11, M['pw'], (0, 0, 1))) for sg in (1, -1)]
    for q in p.spec['surf']: q[1] = 'lf' if q[1] == 'sl' else q[1]
    for sg in (1, -1):   # uç füzeleri, kanat altı askıları
        m = lathe('ms', [(.62, 0), (.60, .03), (.50, .062), (-2.35, .064), (-2.36, 0)], 20, M['msl']); move(m, 0, sg * 4.79, .0); p.add(m); g = lathe('mg', [(.625, 0), (.605, .032), (.52, .0655), (.36, .0655)], 20, M['i_dark']); move(g, 0, sg * 4.79, 0); p.add(g); p.add(*[move(cyl('mb', .0665, .0665, .025, 20, M[mm], loc=(xx, 0, 0), rot=(0, math.pi / 2, 0)), 0, sg * 4.79, 0) for xx, mm in ((-.12, 'yel'), (-.75, 'i_red'), (-1.5, 'i_dark'))])
        for a in (math.pi / 4, 3 * math.pi / 4, 5 * math.pi / 4, 7 * math.pi / 4):
            c, d = math.cos(a), math.sin(a)
            for x0, x1, h, sw in ((.22, .06, .16, .12), (-1.85, -2.30, .22, .22)):
                for t in (1, -1): p.add(slab([(x0, sg * 4.79 + c * .05, d * .05), (x1, sg * 4.79 + c * .05, d * .05), (x1, sg * 4.79 + c * (.05 + h), d * (.05 + h)), (x0 - sw, sg * 4.79 + c * (.05 + h), d * (.05 + h))], .008, M['msl'], ref=(0, sg * 4.79 - t * d * 50, t * c * 50)))
        for y_, x0, L in ((3.05, .15, 1.9), (1.95, .75, 2.5)):   # askı: ince profil, raylı alt
            S_ = [[(x0 - L * u, sg * y_ + t * .055 * math.sin(math.pi * min(1, (u + .02) ** .6)) ** .7 + .001 * t, z) for u, t in [(k / 8, 1) for k in range(9)] + [(k / 8, -1) for k in range(8, -1, -1)]] for z in (-.03, -.16, -.27)]; o = loft('as', S_, M['pw']); sharp_auto(o, 40); p.add(o, rbeam((x0 - .15, sg * y_, -.29), (x0 - L + .35, sg * y_, -.29), .075, .07, M['p_steel'])); p.nas.append(('uc', S_, p.tree(o), 'pl_f16'))
    for sg in (1, -1):   # tam hareketli yatay kuyruk
        q = Plane(id='f16', gh=1, eye=0, span=1, F=[(0, 0, 0, 0, 0), (1, 0, 0, 0, 0)]); q.wing([(1.02, -4.20, 2.35, -.04), (2.79, -5.72, .92, -.35)], .045, m='pw', sides=(sg,)); nm = 'pl_f16_st%d' % (sg > 0); k = q.kan[0]; k['nd'] = [(nm, sg, 1.02, 2.79, k['tr'][sg][0])]; k['tr'] = {}; p.kan.append(k); o = join(q.parts, nm); p.out.append(o); p.spec['surf'].append([nm, 'el', sg, [-5.45, sg * 1.0, -.04], [0, round(math.cos(.17), 4), round(-sg * math.sin(.17), 4)]])
        S_ = [[(x, sg * (.72 + a * w), z) for a, z in ((0, h), (1, h * .6), (1, -h * .6), (0, -h))] for x, w, h in ((-4.6, .42, .22), (-5.6, .42, .20), (-6.55, .36, .05))]; o = loft('ab', S_, M['paint']); p.add(o); p.nas.append(('uc', S_, p.tree(o), 'pl_f16')); p.add(slab([(-3.05, sg * .52, -.50), (-4.55, sg * .46, -.45), (-4.75, sg * .78, -1.12), (-3.85, sg * .80, -1.16)], .05, M['paint'], ref=(0, sg * 9, 0)), slab([(-3.05, sg * .50, -.50), (-4.55, sg * .44, -.45), (-4.75, sg * .76, -1.12), (-3.85, sg * .78, -1.16)], .001, M['paint'], ref=(0, -sg * 9, 0)))
        # yakın uçuş ışık şeritleri, uçuş veri sondası, menteşeler
        for P in ([(5.0, .10), (3.9, .10), (3.9, .155), (5.0, .155)],): p.decal('y', sg, P, M['form'], .005, False, 1, 6)
        p.decal('y', sg, [(-4.35, 2.55), (-4.95, 2.55), (-4.98, 2.62), (-4.38, 2.62)], M['form'], .005, False, 1, 4) if 0 else p.add(slab([(-5.15, sg * .055, 2.45), (-5.75, sg * .05, 2.45), (-5.78, sg * .05, 2.52), (-5.18, sg * .055, 2.52)], .03, M['form'], ref=(0, sg * 99, 0)))
        P = [(-.25, sg * .22), (-1.45, sg * .22), (-1.45, sg * .74), (-.25, sg * .74)]; p.kuyu(P); p.kapak([(-.27, sg * .24), (-1.43, sg * .24), (-1.43, sg * .72), (-.27, sg * .72)], 0, 1); P = [(3.35, 0), (2.25, 0), (2.25, sg * .19), (3.35, sg * .19)]; p.kuyu(P); p.kapak([(3.33, sg * .006), (2.27, sg * .006), (2.27, sg * .19), (3.33, sg * .19)], 2, 3) if sg > 0 else None
        p.add(cyl('ek', .05, .05, .012, 18, M['p_steel'], loc=(5.2, sg * .53, -.02), rot=(math.pi / 2, 0, 0)))
    p.wing([(.45, -1.75, 4.55, 0), (.80, -3.35, 3.15, 0), (2.90, -5.62, 1.32, 0), (3.14, -5.90, 1.04, 0)], .055, .74, [('ru', .92, 2.72)], True, m='pt'); p.fus(28, .11, [(-1.2, .02, .60, .70, 2), (-2.4, .13, .50, .84, 2), (-4.6, .17, .45, .90, 2.2), (-6.3, .15, .48, .86, 2.2), (-6.65, .08, .56, .78, 2)], 'ks', []); p.bvhs.pop()
    # lüle: 15 yaprak, derz ve iç yüz; oyun itkiye göre açar kapar
    p.add(rev([(-5.72, .585), (-5.9, .598), (-6.04, .603), (-6.075, .598)], M['nozz'], 60)); N_ = 15; p.add(*[rev([(-6.06, .566), (-6.52, .497), (-6.925, .405)], M['nozz'], 60, q_) for q_ in (False, True)])   # yapraklar açılınca aradan gökyüzü görünmesin
    for k in range(N_):
        for (x0, r0, x1, r1, xm, rm, inn) in ((-6.075, .592, -6.93, .428, -6.55, .528, 0), (-6.02, .50, -6.925, .412, -6.5, .470, 1)):
            bm = bmesh.new(); G = []
            for i in range(9):
                u = i / 8; xx = L_(x0, x1, u); rr = (1 - u) ** 2 * r0 + 2 * u * (1 - u) * (2 * rm - .5 * (r0 + r1)) + u * u * r1; row = []
                for j in range(7): v = j / 6; a = P2 * (k + v) / N_; e = .012 * abs(math.sin(math.pi * v)) ** .5 * (1 if not inn else -.6); row.append(bm.verts.new((xx, (rr + e) * math.cos(a), (rr + e) * math.sin(a))))
                G.append(row)
            for i in range(8):
                for j in range(6): f = bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1])); f.normal_update(); c = f.calc_center_median(); w = f.normal.y * c.y + f.normal.z * c.z; (f.normal_flip() if (w < 0) != bool(inn) else None)
            o = obj_from_bm(bm, 'ly', M['nozz']); sharp_auto(o, 40); p.add(o)
        a = P2 * k / N_; p.add(tube([(-6.09, .572 * math.cos(a), .572 * math.sin(a)), (-6.52, .505 * math.cos(a), .505 * math.sin(a)), (-6.90, .412 * math.cos(a), .412 * math.sin(a))], .020, M['nozz'], 6, 3))
    p.add(rev([(-6.93, .4285), (-6.945, .426), (-6.945, .413), (-6.925, .4115)], M['nozz'], 60)); p.add(rev([(-6.05, .46), (-5.5, .50), (-4.6, .50)], M['ti'], 40, True), cyl('gl', .50, .50, .02, 32, M['duct'], loc=(-4.6, 0, 0), rot=(0, math.pi / 2, 0)))
    for r_ in (.16, .28, .40): p.add(xform(lathe('fh', [(-.02, r_ - .012), (0, r_), (.02, r_ - .012)], 32, M['ti']), Matrix.Translation((-5.0, 0, 0))))   # alev tutucu halkalar
    p.add(*[rbeam((-5.0, .08 * math.cos(a), .08 * math.sin(a)), (-5.0, .49 * math.cos(a), .49 * math.sin(a)), .02, .05, M['ti'], n=6) for a in [P2 * k / 8 for k in range(8)]]); p.spec['jet'].append([-6.9, 0, 0, .40])
    p.add(tube([(7.66, 0, -.095), (7.9, 0, -.095), (8.25, 0, -.095)], lambda t: .020 - .010 * t, M['p_steel'], 12, 2)); [p.add(tube([(6.3, sg * .37, -.12), (6.36, sg * .45, -.13), (6.52, sg * .45, -.13)], .010, M['p_steel'], 8, 2), lathe('ao', [(-.10, .012), (.0, .020), (.13, .004), (.14, 0)], 12, M['p_steel'])) for sg in (1, -1)]; [move(o, 6.62, (1 if i else -1) * .335, -.02) for i, o in enumerate([q for q in p.parts if q.name[:2] == 'ao'])]
    p.add(box('gp', 3.35, .618, .33, .40, .05, .10, M['i_dark'], bev=.03), rev([(3.60, .032), (3.52, .034), (3.0, .034)], M['p_steel'], 14)); move(p.parts[-1], 0, .635, .33); [p.add(box('gv', 2.86 - i * .07, .64 - i * .001, .33, .035, .04, .10, M['i_dark'], bev=.008)) for i in range(4)]; p.add(slab([(-6.2, 0, .5), (-6.6, 0, .5), (-6.6, 0, .6), (-6.2, 0, .6)], .02, M['paint']))
    for i in range(4): p.add(slab([(5.78 - i * .001, (i - 1.5) * .055, .365), (5.66, (i - 1.5) * .055, .38), (5.66, (i - 1.5) * .055, .495), (5.72, (i - 1.5) * .055, .49)], .006, M['paint'], ref=(0, 99, 0)), slab([(5.78, (i - 1.5) * .055, .365), (5.66, (i - 1.5) * .055, .38), (5.66, (i - 1.5) * .055, .495), (5.72, (i - 1.5) * .055, .49)], .0005, M['paint'], ref=(0, -99, 0)))   # dost-düşman tanıma antenleri
    gear(p, 3.05, 0, -1.0, .23, .15, 1, lamp=True); gear(p, -.85, .72, -.86, .35, .22, 1, lean=.46, ax='y', thick=.8, doors=False); gear(p, -.85, -.72, -.86, .35, .22, 1, lean=.46, ax='y', thick=.8, doors=False); bicak(p, .3, .18, .18); bicak(p, 1.8, .16, .16, -1); bicak(p, -2.2, .16, .16, -1); wick(p, ((3.7, -2.05, .0), (4.45, -2.25, .0)), 3, .12)
    p.add(rbeam((-4.9, 0, -.60), (-6.5, 0, -.66), .06, .05, M['p_steel']), rbeam((-6.45, 0, -.66), (-6.62, 0, -.72), .10, .04, M['p_steel']))   # yakalama kancası
    p.light('r', 3.2, .70, -.72); p.light('g', 3.2, -.70, -.72); p.light('s', -6.8, 0, 3.15); p.light('l', 3.2, .18, -1.45); return p.done()


def b738():   # Boeing 737-800: boy 39,5  kanat 35,8  yükseklik 12,5
    p = Plane(id='b738', hg=12.5, gh=3.30, eye=(15.75, .53, .98), span=35.8, len=39.5, ls=2, zc=0., bn=1, F=[(-19.6, .10, 1.22, 1.50, 2), (-18.6, .34, .86, 1.66, 2), (-16.6, .80, .14, 1.84, 2), (-14.2, 1.24, -.74, 1.94, 2), (-11.6, 1.61, -1.50, 1.99, 2), (-9.0, 1.82, -1.90, 2.0, 2), (-6.4, 1.88, -2.0, 2.0, 2), (12.4, 1.88, -2.0, 2.0, 2), (13.9, 1.85, -1.97, 1.97, 2), (15.0, 1.765, -1.905, 1.87, 2), (15.8, 1.655, -1.83, 1.63, 2), (16.4, 1.52, -1.73, 1.17, 2), (16.92, 1.30, -1.565, .66, 2), (17.38, 1.03, -1.345, .245, 2), (17.73, .75, -1.115, -.07, 2), (17.94, .475, -.90, -.285, 2), (18.03, .05, -.62, -.53, 2)])
    p.fus(84, .22); pane(p, 'x', [(.045, .79), (.045, 1.20), (.61, 1.135), (.755, .735)], nr=6, sub=8, gr=.05); pane(p, 'y', [(16.655, .705), (16.205, 1.09), (15.76, 1.125), (15.68, .67)], nr=5, sub=8, gr=.05); pane(p, 'y', [(15.57, .665), (15.65, 1.12), (15.34, 1.085), (15.13, .815)], nr=4, sub=7, gr=.05); silecek(p, (.10, .78), (.50, 1.06), .013)
    fairing(p, [(7.4, .1, -1.98, -1.75, 2.2), (5.6, 1.2, -2.16, -1.1, 2.6), (3, 1.92, -2.28, -.85, 3), (-1.5, 1.94, -2.28, -.85, 3), (-4.4, 1.35, -2.14, -1.1, 2.6), (-6.4, .1, -1.98, -1.7, 2.2)], n=56, dx=.25)
    p.wing([(0, 6.1, 8.9, -1.62), (1.85, 4.45, 7.0, -1.50), (5.6, 2.45, 4.75, -1.12), (17.15, -3.52, 1.50, .10)], .125, .74, [('fl', 2.0, 5.4), ('fl', 6.0, 12.1), ('ai', 12.3, 16.2)], tip=(2.35, 2.1), m='pw', cap='pt', le=True, sl=((5.7, 8.5), (8.55, 11.3), (11.35, 14.1), (14.15, 16.8)), sp=((2.35, 3.95, .60, .73), (4.0, 5.55, .60, .73), (6.2, 7.6, .605, .73), (7.65, 9.05, .605, .73), (9.1, 10.5, .605, .73), (10.55, 11.95, .605, .73)))
    p.wing([(0, -14.9, 4.6, .98), (7.17, -19.85, 1.25, 1.62)], .10, .68, [('el', .85, 6.9)], m='pw', le=True); p.ucluk(17.62, -4.1, 1.05, .42, (.62, -.78), .95, .30, .95, 'pt', .08, 'sc')
    p.wing([(1.7, -8.6, 11.0, 0), (2.15, -11.2, 8.4, 0), (2.9, -13.35, 6.3, 0), (9.0, -18.05, 2.45, 0), (9.2, -18.5, 1.9, 0)], .105, .72, [('ru', 2.35, 8.85)], True, m='pt', le=False)
    turbofan(p, 5.75, 4.83, -1.86, 4.7, 1.05, .11, 24, stk=True); pylon(p, 4.83, [(5.0, -1.0, -.86), (4.2, -1.15, -.70), (2.9, -1.35, -.95), (1.4, -1.6, -1.2), (.4, -1.42, -1.3)], .16)
    for y, x0, L in ((3.9, -1.0, 2.6), (7.6, -.35, 2.7), (10.4, -1.9, 2.4)): canoe(p, x0, x0 - L, y, -1.62 + y * .1, -1.72 + y * .1, .16, .22)
    for t in (1, -1):
        P = [(15.25, 0), (13.35, 0), (13.35, t * .30), (15.25, t * .30)]; p.kuyu(P); p.kapak([(15.23, t * .008), (13.37, t * .008), (13.37, t * .30), (15.23, t * .30)], 2, 3); p.decal('z', -1, [(-1.25 + .66 * math.cos(P2 * k / 28), t * .78 + .66 * math.sin(P2 * k / 28)) for k in range(28)], M['i_dark'], .012, False, 10, 2, 3.)
        P = [(-.92, t * 1.3), (-1.58, t * 1.3), (-1.50, t * 2.95), (-1.0, t * 2.95)]; p.kuyu(P); naca(p, 3.9, t * .95, .30, .75, 'z', -1); p.add(rbeam((4.1, t * 1.55, -1.82), (3.4, t * 1.62, -2.0), .30, .16, M['paint'])) if 0 else None
        p.add(lathe('kf', [(-.02, .001), (-.02, .13), (.02, .15), (.03, .001)], 20, M['lens'])); move(p.parts[-1], 4.33, t * 2.15, -1.46); sonda(p, 16.55, -.30, .30, (t,), .014); sonda(p, 16.45, .02, .28, (t,), .014) if t > 0 else None; okac(p, 15.9, -.35, 1.2, (t,))
        p.add(cyl('tp', .055, .055, .012, 18, M['p_steel'], loc=(15.3, t * 1.715, -.62), rot=(math.pi / 2, 0, 0)))
    gear(p, 14.35, 0, -1.65, .345, .20, 2, .40, lamp=True); gear(p, -1.25, 2.86, -1.55, .565, .40, 2, .86, ax='x'); gear(p, -1.25, -2.86, -1.55, .565, .40, 2, .86, ax='x'); bicak(p, 8.6, .38, .44); bicak(p, -3.5, .38, .44); bicak(p, 6.8, .32, .42, -1); bicak(p, 10.6, .22, .30, -1); wick(p, ((12.6, -3.45, -.38), (17.0, -4.98, .08)), 7, .3); wick(p, ((3.0, -20.05, 1.25), (6.9, -21.0, 1.6)), 6, .26); fairing(p, [(2.6, .05, 1.96, 2.02, 2), (1.8, .42, 1.9, 2.22, 2.2), (.2, .46, 1.9, 2.26, 2.2), (-1.0, .05, 1.96, 2.02, 2)], 'paint', 30, .12)
    fener(p, 4.6, 0, 2, .09); fener(p, 4.3, 0, -2.2, .09, 'red', -1); p.add(rev([(-19.45, .20), (-19.72, .165), (-19.72, .14), (-19.5, .14)], M['ti'], 28), cyl('ak', .14, .14, .01, 24, M['i_dark'], loc=(-19.6, 0, 0), rot=(0, math.pi / 2, 0))); [move(o, 0, 0, 1.36) for o in p.parts[-2:]]; p.add(rbeam((-13.2, 0, -1.10), (-14.4, 0, -.86), .16, .24, M['i_grey']))   # APU ağzı, kuyruk kızağı
    p.door(13.3, .13, .88, 1.86, [(13.40, .70), (13.20, .70), (13.20, .46), (13.40, .46)]); p.light('r', -4.2, 17.4, .3); p.light('g', -4.2, -17.4, .3); p.light('s', -19.75, 0, 1.36); p.light('l', 4.3, 2.3, -1.45); return p.done()


def b744():   # Boeing 747-400: boy 70,66  kanat 64,44  yükseklik 19,4
    p = Plane(id='b744', hg=19.4, gh=5.30, eye=(26.75, .55, 3.42), span=64.44, len=70.66, ls=3, zc=.05, bn=1, F=[(-36.6, .16, 2.75, 3.15, 2), (-35.2, .55, 2.15, 3.40, 2), (-31.5, 1.30, .85, 3.62, 2), (-27, 2.10, -.70, 3.66, 2), (-22, 2.80, -2.15, 3.58, 2), (-17, 3.17, -2.98, 3.50, 2), (-12.5, 3.25, -3.20, 3.46, 2), (6.5, 3.25, -3.20, 3.46, 2), (9.5, 3.25, -3.20, 3.62, 2), (12.0, 3.25, -3.20, 4.10, 2), (14.5, 3.25, -3.20, 4.62, 2), (17.2, 3.25, -3.20, 4.86, 2), (23.6, 3.23, -3.20, 4.88, 2), (25.4, 3.15, -3.12, 4.80, 2), (26.8, 3.01, -3.0, 4.42, 2), (28.0, 2.80, -2.83, 3.62, 2), (29.2, 2.46, -2.56, 2.52, 2), (30.3, 1.98, -2.20, 1.55, 2), (31.2, 1.38, -1.76, .82, 2), (31.8, .78, -1.32, .22, 2), (32.05, .34, -.98, -.18, 2), (32.1, .05, -.64, -.52, 2)])
    p.fus(96, .36); pane(p, 'x', [(.06, 3.32), (.06, 3.98), (.72, 3.90), (.92, 3.24)], nr=6, sub=8, lim=2, gr=.04); pane(p, 'x', [(1.03, 3.23), (.83, 3.87), (1.22, 3.72), (1.48, 3.14)], nr=6, sub=8, lim=2, gr=.04); pane(p, 'y', [(27.25, 3.18), (27.02, 3.72), (26.45, 3.78), (26.35, 3.22)], nr=5, sub=8, lim=2, gr=.04); silecek(p, (.15, 3.30), (.62, 3.72), .016)
    fairing(p, [(16.5, .2, -3.15, -2.8, 2.2), (12.5, 2.1, -3.40, -1.7, 2.6), (7, 3.32, -3.55, -1.3, 3), (-3, 3.36, -3.55, -1.3, 3), (-7.5, 2.4, -3.40, -1.7, 2.6), (-11.5, .2, -3.15, -2.7, 2.2)], 'paint', 60, .4)
    p.wing([(0, 14.6, 19.5, -2.35), (3.2, 10.6, 14.0, -2.12), (12.0, 3.2, 8.75, -1.20), (30.9, -12.4, 4.05, 1.15)], .115, .75, [('fl', 3.9, 9.9), ('fl', 13.3, 21.0), ('ai', 21.6, 29.0)], m='pw', le=True, sl=((4.3, 7.4), (7.45, 10.5), (13.1, 16.2), (16.25, 19.4), (22.4, 26.4), (26.45, 30.3)), sp=((4.4, 6.9, .62, .74), (6.95, 9.6, .62, .74), (13.4, 15.2, .62, .74), (15.25, 17.05, .62, .74), (17.1, 18.9, .62, .74), (18.95, 20.8, .62, .74)))
    p.ucluk(30.9, -12.4, 4.05, 1.15, (.94, .34), .75, 3.05, 1.0, 'pw', .10, 'wk'); p.ucluk(31.60, -13.35, 2.75, 1.40, (.46, .888), 1.78, 1.15, 1.75, 'pt', .08, 'wl', 6)
    p.wing([(0, -24.2, 10.0, 1.75), (11.08, -33.3, 2.75, 3.05)], .10, .70, [('el', 1.8, 10.7)], m='pw', le=True)
    p.wing([(3.1, -17.6, 17.0, 0), (4.1, -21.8, 13.0, 0), (13.6, -32.6, 4.7, 0), (14.1, -33.6, 3.6, 0)], .10, .72, [('ru', 4.4, 13.4)], True, m='pt')
    turbofan(p, 8.3, 11.75, -2.62, 6.1, 1.42, .03, 38); turbofan(p, .3, 20.9, -1.55, 6.1, 1.42, .03, 38); pylon(p, 11.75, [(7.3, -1.42, -1.25), (5.8, -1.7, -1.05), (3.6, -1.9, -1.0), (1.2, -2.2, -1.5), (-.4, -1.9, -1.7)], .22); pylon(p, 20.9, [(-.7, -.35, -.18), (-2.2, -.6, .0), (-4.4, -.85, .0), (-6.4, -1.1, -.4), (-7.6, -.75, -.5)], .22)
    for y, x0, L in ((5.2, -1.6, 5.0), (8.6, -2.2, 4.6), (14.6, -3.4, 4.3), (18.4, -6.2, 4.1)): canoe(p, x0, x0 - L, y, -2.62 + y * .115, -2.85 + y * .115, .26, .38)
    for t in (1, -1):
        P = [(25.9, 0), (23.1, 0), (23.1, t * .62), (25.9, t * .62)]; p.kuyu(P); p.kapak([(25.87, t * .01), (23.13, t * .01), (23.13, t * .62), (25.87, t * .62)], 2, 3); P = [(-2.0, t * .35), (-4.6, t * .35), (-4.6, t * 2.7), (-2.0, t * 2.7)]; p.kuyu(P); p.kapak([(-2.03, t * .37), (-4.57, t * .37), (-4.57, t * 1.2), (-2.03, t * 1.2)], 0, 1, ac=1.3)
        P = [(1.5, t * 2.9), (-1.35, t * 2.9), (-1.35, t * 5.7), (1.5, t * 5.7)]; p.kuyu(P); p.kapak([(1.47, t * 2.92), (-1.32, t * 2.92), (-1.32, t * 4.0), (1.47, t * 4.0)], 0, 1, 'pw', ac=1.3); sonda(p, 28.6, .35, .42, (t,), .02); sonda(p, 28.4, -.15, .42, (t,), .02); okac(p, 27.2, .1, 1.8, (t,)); naca(p, 11.0, t * 1.0, .5, 1.3, 'z', -1)
        p.add(tube([(-11.9, t * 30.4, 1.1), (-10.9, t * 30.45, 1.12)], .03, M['p_steel'], 8, 1)); p.add(lathe('kf', [(-.03, .001), (-.03, .24), (.03, .27), (.05, .001)], 22, M['lens'])); move(p.parts[-1], 10.55, t * 3.55, -2.05)
    gear(p, 24.3, 0, -2.75, .62, .42, 2, .92, lamp=True); gear(p, .1, 5.5, -2.25, .625, .46, 2, 1.12, 2, 1.50, ax='x', thick=1.25); gear(p, .1, -5.5, -2.25, .625, .46, 2, 1.12, 2, 1.50, ax='x', thick=1.25); gear(p, -3.05, 1.92, -3.0, .625, .46, 2, 1.12, 2, 1.50, ax='y', thick=1.25, doors=False); gear(p, -3.05, -1.92, -3.0, .625, .46, 2, 1.12, 2, 1.50, ax='y', thick=1.25, doors=False)
    bicak(p, 15.5, .48, .58); bicak(p, 3.0, .48, .58); bicak(p, -9, .48, .58); bicak(p, 13, .42, .54, -1); bicak(p, 17.5, .36, .46, -1); fener(p, 6, 0, 3.5, .13); fener(p, 5, 0, -3.5, .13, 'red', -1); wick(p, ((22.0, -10.2, .05), (30.6, -16.2, 1.1)), 8, .4); wick(p, ((4, -34.6, 2.2), (10.6, -35.8, 3.0)), 7, .36)
    p.add(rev([(-36.35, .30), (-36.72, .25), (-36.72, .21), (-36.4, .21)], M['ti'], 30), cyl('ak', .21, .21, .01, 26, M['i_dark'], loc=(-36.5, 0, 0), rot=(0, math.pi / 2, 0))); [move(o, 0, 0, 2.95) for o in p.parts[-2:]]
    p.door(22.6, .70, 1.07, 1.95, [(22.73, 1.30), (22.47, 1.30), (22.47, .98), (22.73, .98)]); p.light('r', -13.5, 31.6, 1.6); p.light('g', -13.5, -31.6, 1.6); p.light('s', -36.8, 0, 2.95); p.light('l', 10.6, 3.5, -2.0); return p.done()


def person():   # yer görevlisi: 1,78 m, ölçek hissi verir
    o = []
    for sg in (1, -1): o += [tube([(0, sg * .10, .88), (.015, sg * .105, .48), (-.01, sg * .11, .09)], lambda t: .085 - .03 * t, M['p_navy'], 10, 4), box('sh', .05, sg * .11, .045, .27, .10, .09, M['i_dark'], bev=.03), tube([(0, sg * .19, 1.43), (.03, sg * .27, 1.16), (.14, sg * .24, .93)], lambda t: .058 - .02 * t, M['p_navy'], 9, 4), sphere('ha', .045, loc=(.16, sg * .235, .90), seg=9, rings=6, material=M['skin'])]
    o += [loft('tr', [[(d * math.cos(P2 * k / 18), w * math.sin(P2 * k / 18), z) for k in range(18)] for z, w, d in ((.84, .165, .11), (1.0, .17, .115), (1.2, .195, .125), (1.38, .205, .12), (1.47, .15, .10), (1.52, .07, .065))], M['vest'])]; [o.append(loft('st', [[(d * math.cos(P2 * k / 18) * 1.03, w * math.sin(P2 * k / 18) * 1.03, z) for k in range(18)] for z, w, d in ((z0, .172, .117), (z0 + .05, .178, .119))], M['i_head'], False)) for z0 in (.95,)]
    o += [cyl('nk', .05, .055, .09, 10, M['skin'], loc=(0, 0, 1.54)), sphere('hd', .105, loc=(.012, 0, 1.665), seg=16, rings=12, material=M['skin']), sphere('hr', .112, loc=(-.008, 0, 1.685), seg=16, rings=10, material=M['i_dark'])] + [cyl('em', .045, .045, .04, 12, M['i_red'], loc=(0, sg * .115, 1.66), rot=(math.pi / 2, 0, 0)) for sg in (1, -1)]
    return join(o, 'ap_adam')
def pilot():   # oturan pilot: kask ve vizör; orijin göz
    o = [sphere('hl', .135, loc=(-.045, 0, .035), seg=20, rings=14, material=M['i_head']), sphere('vz', .118, loc=(.003, 0, .015), seg=18, rings=12, material=M['lens']), box('mk', .085, 0, -.075, .07, .075, .075, M['i_dark'], bev=.025), tube([(.10, 0, -.10), (.12, .06, -.22), (.05, .12, -.36)], .018, M['i_dark'], 7, 4), loft('tr', [[(d * math.cos(P2 * k / 16) - .09, w * math.sin(P2 * k / 16), z) for k in range(16)] for z, w, d in ((-.70, .17, .13), (-.45, .20, .14), (-.27, .215, .13), (-.18, .16, .11), (-.12, .07, .07))], M['g_suit'])]
    for sg in (1, -1): o += [tube([(-.08, sg * .20, -.24), (.05, sg * .27, -.45), (.27, sg * .20, -.53)], lambda t: .06 - .018 * t, M['g_suit'], 9, 4), tube([(-.03, sg * .10, -.70), (.33, sg * .13, -.66), (.42, sg * .13, -1.0)], lambda t: .085 - .025 * t, M['g_suit'], 9, 4), tube([(-.0, sg * .09, -.17), (.055, sg * .10, -.35), (.045, sg * .08, -.62)], .022, M['i_dark'], 6, 3, .4)]
    return join(o, 'ap_pilot')
def sivil():   # sivil pilot: beyaz gömlek, kulaklık; orijin göz
    R = lambda z, w, d, x: [(d * math.cos(P2 * k / 16) + x, w * math.sin(P2 * k / 16), z) for k in range(16)]
    o = [loft('hd', [R(z, w, d, x) for z, w, d, x in ((-.135, .035, .035, -.03), (-.125, .055, .065, -.035), (-.08, .068, .088, -.048), (-.02, .076, .098, -.055), (.04, .078, .100, -.06), (.09, .068, .088, -.065), (.125, .04, .05, -.07), (.135, .008, .01, -.07))], M['skin']),
         loft('hr', [R(z, w, d, x) for z, w, d, x in ((-.05, .055, .035, -.135), (.0, .080, .070, -.10), (.045, .083, .090, -.080), (.075, .080, .100, -.068), (.11, .062, .078, -.07), (.142, .02, .03, -.075), (.146, .004, .005, -.075))], M['i_dark']),
         box('nb', .045, 0, -.03, .022, .024, .04, M['skin'], bev=.008), cyl('nk', .05, .058, .12, 12, M['skin'], loc=(-.075, 0, -.165)), tube([(-.06, .088, .0), (-.065, .072, .10), (-.068, 0, .152), (-.065, -.072, .10), (-.06, -.088, .0)], .010, M['i_dark'], 7, 5), tube([(-.055, .092, -.02), (.0, .095, -.07), (.055, .035, -.075)], .005, M['i_dark'], 6, 4), sphere('mi', .012, loc=(.058, .03, -.075), seg=8, rings=6, material=M['i_dark']),
         loft('tr', [R(z, w, d, -.09) for z, w, d in ((-.70, .165, .125), (-.45, .185, .13), (-.29, .205, .12), (-.215, .165, .10), (-.18, .07, .065))], M['i_head']), box('kr', .012, 0, -.36, .012, .045, .24, M['p_navy'], bev=.004)]
    for sg in (1, -1):
        o += [cyl('kl', .036, .036, .032, 14, M['i_dark'], loc=(-.058, sg * .088, -.012), rot=(math.pi / 2, 0, 0)), tube([(-.08, sg * .19, -.255), (.04, sg * .25, -.44)], .058, M['i_head'], 10, 2), tube([(.03, sg * .245, -.43), (.24, sg * .17, -.50)], lambda t: .040 - .010 * t, M['skin'], 9, 3), sphere('ha', .042, loc=(.27, sg * .16, -.505), seg=9, rings=6, material=M['skin']),
              tube([(-.03, sg * .10, -.70), (.33, sg * .13, -.66), (.42, sg * .13, -1.0)], lambda t: .085 - .025 * t, M['p_navy'], 9, 4), box('ap', -.085, sg * .175, -.205, .09, .055, .012, M['p_navy'], bev=.003)]
    return join(o, 'ap_sivil')
def cone(): return join([lathe('k', [(0, .17), (.03, .17), (.04, .12), (.55, .035), (.55, 0)], 16, M['i_red'], axis='Z'), lathe('b', [(.26, .086), (.38, .066)], 16, M['i_head'], axis='Z'), box('t', 0, 0, .015, .36, .36, .03, M['i_dark'])], 'ap_koni')


# ===================== KOKPİT (orijin: sol pilotun gözü) =====================
SC = {}
def kasnak(HP, kas, hw, px, sill, gz):   # kanopi çerçeveleri içeriden: dışarıdaki çerçevelerle aynı yerde
    ex, ez, X, bows, dz = kas; X = sorted(X); tip = X[-1][0] - ex
    for i, xb in enumerate(sorted(bows, reverse=True)):
        w, zt, e = cat(X, xb)[:3]; dx = xb - ex; on = dx > px - .12; z0 = gz - .01 if on else sill; W = max(w + .02, hw * (.80 if on else .95)); H = zt - ez - .012 - z0
        R = [(dx, W * (1 if math.cos(a) > 0 else -1) * abs(math.cos(a)) ** (2 / e), z0 + H * math.sin(a) ** (2 / e)) for a in [math.pi * k / 24 for k in range(25)]]
        HP.append(tube(R, .0115 + .0065 * max(0, min(1, (abs(dx) - .2) / .5)), M['i_dark'], 10, 1))
        if i == 0 and dz:   # düz ön cam: ortadaki zırhlı camın iki direği
            q = min(tip - .05, px + .20); t = [p for p in R if abs(p[1]) <= .15 + .02]; zz = lambda y: z0 + H * max(0, 1 - (y / W) ** e) ** (1 / e)
            for sg in (1, -1): HP.append(tube([(dx, sg * .135, zz(.135)), (q, sg * .125, gz + .012)], .0125, M['i_dark'], 8, 1)); HP.append(tube([(dx, sg * W * .985, z0 + .06), (q - .02, sg * .13, gz + .012)], .010, M['i_dark'], 8, 1)) if dx < q - .1 and dz > 1 else None


def cockpit(id, st, cy, hw, scr, yoke='y', lev=1, roofz=.40, px=.86, seat='i_seat', wide=False, kas=None, hud=True, tek=False, ykl=None):
    # cy: gözün orta çizgiden uzaklığı; hw: iç yarı genişlik; scr: [(tür, y, z, w, h)]
    HP = []; o = []; C = -cy; A = lambda *x: o.extend([k for k in x if k]); E = (0, 0, 0); gz = -.175; WL, WR = C + hw, C - hw
    pw = hw * .97; A(slab([(px, C + pw, gz - .02), (px, C - pw, gz - .02), (px - .10, C - pw, -.60), (px - .10, C + pw, -.60)], .03, M['i_panel'], ref=E))
    # siperlik: yumuşak kavisli
    S = []
    for k in range(17):
        y = C + pw * 1.02 * (1 - 2 * k / 16); q = 1 - abs(1 - 2 * k / 16) ** 4; f = px - .035 - .015 * q; S.append([(f, y, gz - .045), (f - .012, y, gz - .02), (f + .01, y, gz + .004), (px + .1, y, gz + .02 + .015 * q), (px + (.42 if st != 'cn' else .22), C + (y - C) * (1 if st != 'cn' else .62), gz - .02), (px + (.42 if st != 'cn' else .22), C + (y - C) * (1 if st != 'cn' else .62), gz - .08), (px, y, gz - .06)])
    sh = loft('gs', S, M['i_dark']); sharp_auto(sh, 60); A(sh)
    # alt panel, taban, yan duvarlar
    A(slab([(px - .10, C + pw, -.60), (px - .10, C - pw, -.60), (px + .1, C - pw, -1.05), (px + .1, C + pw, -1.05)], .02, M['i_dark'], ref=E), slab([(px + .5, WL, -1.08), (px + .5, WR, -1.08), (-1.3, WR, -1.08), (-1.3, WL, -1.08)], .03, M['i_floor'], ref=E))
    sill = -.27 if st != 'jet' else -.20; wm = M['i_wall'] if st != 'fi' else M['i_grey']
    for y, sg in ((WL, 1), (WR, -1)):
        A(slab([(px + .3, y * 1 if 0 else y, sill), (-1.3, y, sill), (-1.3, y - sg * .04, -1.08), (px + .3, y - sg * .04, -1.08)], .04, wm, ref=E)); A(rbeam((px + .32, y - sg * .015, sill), (-1.3, y - sg * .015, sill), .058, .024, M['i_trim' if st == 'jet' else 'i_dark'])); A(rbeam((px + .31, y - sg * .004, sill + .014), (-1.3, y - sg * .004, sill + .014), .022, .016, M['p_steel'])); A(rbeam((.50, y - sg * .055, -.45), (-.42, y - sg * .055, -.45), .10, .055, M['i_dark']) if st == 'ga' else None); A(slab([(.60, y - sg * .028, sill - .05), (-.62, y - sg * .028, sill - .05), (-.62, y - sg * .052, -.93), (.60, y - sg * .052, -.93)], .012, M['i_trim'] if st != 'fi' else M['i_dark'], ref=E), slab([(.52, y - sg * .045, -.62), (-.10, y - sg * .045, -.62), (-.10, y - sg * .075, -.90), (.52, y - sg * .075, -.90)], .02, M['i_dark'], ref=E), tube([(.30, y - sg * .05, sill - .085), (.28, y - sg * .085, sill - .09), (.16, y - sg * .085, sill - .09), (.14, y - sg * .05, sill - .085)], .008, M['i_dark']) if st in ('ga', 'jet') else None, *[cyl('vd', .006, .006, .006, 6, M['p_steel'], loc=(xx, y - sg * .042, zz), rot=(math.pi / 2, 0, 0)) for xx in (.57, 0, -.59) for zz in (sill - .075, -.90)])
    rf = roofz
    if st == 'ga':   # yüksek kanatlı eğitim uçağı
        xf = .22; A(slab([(xf, WL, rf), (xf, WR, rf), (-1.3, WR, rf), (-1.3, WL, rf)], .05, M['i_wall'], ref=E))
        for y, sg in ((WL, 1), (WR, -1)): A(rbeam((px + .34, y, sill + .02), (xf, y, rf), .06, .05, M['i_wall'], (0, 1, 0)), rbeam((-.42, y, sill), (-.36, y, rf), .10, .05, M['i_wall'], (0, 1, 0)), rbeam((xf, y, rf - .01), (-1.3, y, rf - .01), .08, .05, M['i_wall']), rbeam((-1.25, y, sill), (-1.2, y, rf), .14, .05, M['i_wall'], (0, 1, 0)))
        A(rbeam((xf, WL, rf - .01), (xf, WR, rf - .01), .07, .05, M['i_wall']), slab([(-1.3, WL, rf), (-1.3, WR, rf), (-1.3, WR, -1.08), (-1.3, WL, -1.08)], .04, M['i_wall'], ref=E))
        for sg in (1, -1): A(slab([(xf - .03, C + sg * .13, rf - .02), (xf - .03, C + sg * .47, rf - .02), (xf - .20, C + sg * .47, rf - .05), (xf - .20, C + sg * .13, rf - .05)], .012, M['i_grey'], ref=E))   # güneşlik
        A(cyl('cp', .035, .035, .04, 16, M['i_dark'], loc=(.42, C, rf - .16), rot=(0, math.pi / 2, 0)), box('pc', .43, C, rf - .10, .03, .05, .10, M['i_dark'], bev=.008), tube([(px + .36, C, gz + .02), (.42, C, rf - .07)], .007, M['i_dark'], 8, 3))   # pusula
    elif st == 'cn':   # kabarcık kanopi
        if kas: kasnak(HP, kas, hw, px, sill, gz)
        for x, zt, w in ((px - .1, .24, .95), (-.42, .34, 1.0)) if not kas else ():
            R = [(x, C + hw * w * math.cos(a), sill + (zt - sill) * math.sin(a)) for a in [math.pi * k / 16 for k in range(17)]]; HP.append(tube(R, .021, M['i_dark'], 12, 2))
        A(slab([(-.75, WL, .05), (-.75, WR, .05), (-.75, WR, -1.08), (-.75, WL, -1.08)], .04, M['i_dark'], ref=E))
    elif st == 'fi':
        R = [(-.70, C + hw * .97 * math.cos(a), sill + (.24 - sill) * math.sin(a)) for a in [math.pi * k / 18 for k in range(19)]]; kasnak(HP, kas, hw, px, sill, gz) if kas else HP.append(tube(R, .024, M['i_dark'], 12, 2))   # çerçeve pilotun arkasında: önü bütün cam
        for y, sg in ((WL, 1), (WR, -1)): A(slab([(.62, y - sg * .02, sill - .06), (-.5, y - sg * .02, sill - .06), (-.5, y - sg * .2, sill - .10), (.62, y - sg * .2, sill - .10)], .3, M['i_panel'], ref=(0, 0, 5)))
        A(slab([(-.75, WL, .3), (-.75, WR, .3), (-.75, WR, -1.08), (-.75, WL, -1.08)], .04, M['i_dark'], ref=E))
        # HUD camı
        if hud: A(rbeam((px - .16, .14, gz + .0), (px - .10, .13, gz + .20), .018, .02, M['i_dark'], (0, 1, 0)), rbeam((px - .16, -.14, gz + .0), (px - .10, -.13, gz + .20), .018, .02, M['i_dark'], (0, 1, 0)), box('hp', px - .13, 0, gz + .0, .12, .30, .05, M['i_dark'], bev=.01))
    else:   # yolcu uçağı ve jet: orta direk, yan camlar, tepe paneli
        fx = px + .40; xf = .36; rw = hw * .72
        B = [(fx, C, gz - .02), (fx - .16, C + hw * .56, gz - .02), (.42, C + hw * .97, sill + .02), (-.28, C + hw, sill + .02)]; T = [(xf + .14, C, rf - .02), (xf + .06, C + hw * .42, rf - .02), (.10, C + rw, rf - .04), (-.34, C + rw, rf - .04)]
        for sg in (1, -1):
            f = lambda p: (p[0], C + sg * (p[1] - C), p[2]); b, t = [f(q) for q in B], [f(q) for q in T]
            for i in range(4): (A(rbeam(b[i], t[i], .055 if i else .05, .06, M['i_wall'], (0, 1, 0))) if i or sg > 0 else None)
            for i in range(3): A(rbeam(b[i], b[i + 1], .05, .05, M['i_trim']), rbeam(t[i], t[i + 1], .06, .06, M['i_wall']))
            A(slab([t[0], t[1], t[2], t[3], (-1.3, C + sg * rw, rf - .02), (-1.3, C, rf + .02), (xf, C, rf + .02)], .04, M['i_wall'], ref=(0, C, -1)))
            A(slab([b[3], (t[3][0], t[3][1], t[3][2]), (-1.3, C + sg * rw, rf - .02), (-1.3, C + sg * hw, sill)], .04, M['i_wall'], ref=E))
        # tepe paneli: düğmeler
        A(slab([(xf - .04, C + .24, rf - .03), (xf - .04, C - .24, rf - .03), (-.62, C - .24, rf - .015), (-.62, C + .24, rf - .015)], .03, M['i_panel'], ref=E))
        for i in range(9):
            for j in range(8):
                if (i * 5 + j * 3) % 7 == 0: continue
                x = xf - .10 - i * .09; y = C + .19 - j * .054; 0 and A(box('b', x, y, rf - .035, .028, .024, .012, M[['i_grey', 'i_knob', 'i_dark', 'amber', 'i_grey', 'i_dark'][(i * 3 + j) % 6]]))
        # arka duvar: ortada kapı boşluğu
        dw = .34; [A(slab([(-1.3, C + sg * dw, rf), (-1.3, C + sg * hw, rf), (-1.3, C + sg * hw, -1.08), (-1.3, C + sg * dw, -1.08)], .05, M['i_wall'], ref=E)) for sg in (1, -1)]; A(rbeam((-1.3, C + dw, rf - .02), (-1.3, C - dw, rf - .02), .05, .1, M['i_trim']))
    # koltuklar
    def seat_(y, x=-.12):
        h = M[seat]; q = [box('s', x + .02, y, -.74, .5, .48, .14, h, bev=.04), box('b', x - .28, y, -.36, .13, .46, .72, h, bev=.05), box('hd', x - .30, y, .06, .10, .28, .17, h, bev=.04), box('l', x, y, -.94, .4, .3, .26, M['i_dark'])]
        if st == 'jet': q += [box('a', x + .02, y + sg * .27, -.50, .36, .06, .05, M['i_dark'], bev=.015) for sg in (1, -1)] + [box('shp', x + .02, y, -.665, .46, .42, .03, M['i_sheep'], bev=.012)]
        q += [tube([(x - .20, y + sg * .10, .0), (x - .19, y + sg * .11, -.25), (x - .16, y + sg * .13, -.55), (x + .0, y + sg * .20, -.655)], .021, M['i_dark'], 8, 3, .18) for sg in (1, -1)] + [box('tk', x + .02, y, -.655, .05, .06, .012, M['chrome'], bev=.004)]
        return q
    if st in ('ga', 'jet'): A(*seat_(0), *seat_(2 * C))
    else: A(*seat_(0, -.2))
    if st == 'ga': A(*seat_(0, -.98), *seat_(2 * C, -.98))
    # göstergeler: çerçeve burada, canlı yüzü oyun çizer
    sl = math.atan2(.10, .60 + gz - .02 + .0); pp = lambda z: px - .10 * (gz - .02 - z) / (.60 + gz - .02) - .003; out = []
    RT = Matrix.Rotation(math.atan2(.10, .60 + gz - .02), 4, 'Y')   # panelin eğimi: çerçeve de ekran da aynı açıda
    for k, y, z, w, h in scr:
        x = pp(z); G = []; ry = (0, math.pi / 2, 0)
        if k in 'ahvstg' or k[0] == 'r':   # yuvarlak saat: vidalı kare plaka
            G = [lathe('rg', [(0, w / 2 + .012), (-.012, w / 2 + .010), (-.014, w / 2), (0, w / 2)], 22, M['i_dark']), box('ip', .004, 0, 0, .008, w + .034, h + .034, M['i_dark'], bev=.004)] + [cyl('vd', .0042, .0042, .004, 6, M['p_steel'], loc=(-.002, a * (w / 2 + .008), b * (h / 2 + .008)), rot=ry) for a in (1, -1) for b in (1, -1)]
            if k in 'ahg': G.append(cyl('ay', .008, .0095, .016, 10, M['i_grey'], loc=(-.012, w * .47, -h * .47), rot=ry))
        else:
            if tek and k != 'p': out.append([k, round(x - .0105, 4), y, z, w, h]); continue   # tek parça geniş ekran: çerçeveyi ortadaki çizer
            w0 = w; w = sum(q[3] for q in scr) if tek else w
            nb = max(3, int(w / .022)); G = [box('fr', -.001, 0, 0, .012, w + .042, h + .042, M['i_dark'], bev=.006)] + [box('tu', -.0085, w / 2 - (b + .5) * w / nb, -h / 2 - .0125, .006, w / nb * .6, .009, M['i_grey']) for b in range(nb)] + [cyl('dk', .0075, .009, .014, 10, M['i_grey'], loc=(-.012, a * (w / 2 + .0125), b * h * .36), rot=ry) for a in (1, -1) for b in (1, -1)]
        for g_ in G: xform(g_, Matrix.Translation((x, y, z)) @ RT)
        A(*G); out.append([k, round(x - .0105, 4), y, z, w0 if tek else w, h])
    # düğme sıraları
    lab = None
    if st == 'jet':
        zs = -.545; n = int(hw * 2 / .06); ty = Matrix.Rotation(math.pi / 2, 4, 'Y'); Y0 = WL - .07 - .03 + .06; Y1 = WL - .07 - (n - 1) * .06 - .03; A(slab([(pp(zs + .036) - .001, Y0, zs + .036), (pp(zs + .036) - .001, Y1, zs + .036), (pp(zs - .036) - .001, Y1, zs - .036), (pp(zs - .036) - .001, Y0, zs - .036)], .006, M['i_trim'], ref=E))
        for i in range(n):
            y = WL - .07 - i * .06; x = pp(zs) - .003; up_ = 1 if i * 7 % 5 else -1
            if i % 6 == 5: A(box('rk', x - .004, y, zs - .004, .012, .024, .032, M['i_red'], bev=.003), box('rg', x - .001, y, zs - .004, .006, .034, .042, M['i_dark'], bev=.003))
            else:
                A(cyl('sm', .0085, .0085, .005, 6, M['p_steel'], loc=(x - .003, y, zs - .004), rot=(0, math.pi / 2, 0)), cyl('bz', .0055, .0065, .008, 10, M['p_steel'], loc=(x - .008, y, zs - .004), rot=(0, math.pi / 2, 0)), tube([(x - .008, y, zs - .004), (x - .022, y, zs - .004 + up_ * .010), (x - .034, y, zs - .004 + up_ * .021)], lambda t: .0026 + .0026 * t, M['chrome'], 6, 1), sphere('tp', .0053, loc=(x - .034, y, zs - .004 + up_ * .021), seg=6, rings=4, material=M['chrome']))
            for d in (.015, -.015): A(cyl('cb', .0062, .0068, .010, 7, M['i_dark'], loc=(px - .108, y + d, -.625), rot=(0, math.pi / 2, 0)), cyl('cw', .0034, .0034, .0108, 6, M['i_knob'], loc=(px - .1085, y + d, -.625), rot=(0, math.pi / 2, 0)))
        lab = [round(pp(zs + .026) - .006, 4), round(WL - .07 + .03, 4), n, .06, round(zs + .026, 4)]
        if 0: [A(cyl('kn', .012, .014, .02, 12, M['i_grey'], loc=(px - .155, C + (i - 4.5) * .06, gz - .028), rot=(0, math.pi / 2, 0))) for i in range(10)]
    # orta konsol ve gaz kolu yuvası
    lv = None
    if st == 'jet': A(loft('cs', [[(x, C + a * .17, z) for a, z in ((1, z1), (-1, z1), (-1, -1.08), (1, -1.08))] for x, z1 in ((px - .1, -.55), (.42, -.60), (-.35, -.64))], M['i_panel'])); lv = [.38, C, -.60]
    elif st == 'fi': lv = [.16, WL - .11, sill - .09]
    elif st == 'cn': lv = [.22, WL - .05, -.42]
    else:
        lv = [px - .14, C, -.47]
        tw = lathe('tw', [(-.018, .05), (-.018, .085), (-.012, .092), (.012, .092), (.018, .085), (.018, .05)], 24, M['i_dark'], axis='Y'); move(tw, px - .10, C, -.72); A(tw, loft('pd', [[(px + .02, C + a * .11, z) for a, z in ((1, -.60), (-1, -.60), (-1, -1.08), (1, -1.08))], [(px - .13, C + a * .09, z) for a, z in ((1, -.62), (-1, -.62), (-1, -1.08), (1, -1.08))]], M['i_panel']))
    if 0:
        for i in range(5):
            for y in (.10, -.10): A(box('q', .1 - i * .09, C + y, -.625 - (.38 - (.1 - i * .09)) * .02, .05, .09, .018, M[['i_grey', 'i_dark', 'i_knob', 'i_dark', 'amber'][i]]))
    yk = [px - .24, 0, -.42] if yoke == 'y' else [.30, 0, -1.0] if st != 'fi' else [.18, WR + .11, sill - .08]
    if ykl: yk = [.34, 0, -.80]   # yan lövye: kaptanın solundaki, ikinci pilotun sağındaki tabladan çıkar
    if HP: O.append(join(HP, 'cf_' + id))   # kanopi kasnakları: sadece içeriden görünür
    ob = join(o, 'ck_' + id); SC[id] = dict(scr=out, yoke=yk, yt=yoke, yc=(C * 2 if st in ('ga', 'jet') else None), lev=lv, nl=lev, hw=hw, cy=cy, st=st, floor=-1.08, lab=lab, hud=int(hud), **(dict(ykl=ykl) if ykl else {})); return ob


def controls():
    o = [cyl('sh', .016, .016, .34, 12, M['i_dark'], loc=(.17, 0, 0), rot=(0, math.pi / 2, 0)), box('hb', 0, 0, .0, .05, .13, .085, M['i_dark'], bev=.018)]
    for sg in (1, -1): o += [tube([(0, sg * .03, -.012), (0, sg * .08, -.022), (.002, sg * .125, -.018), (-.002, sg * .150, .018), (-.006, sg * .152, .07), (-.004, sg * .140, .118), (.006, sg * .128, .138)], lambda t: .0165 + .0022 * min(1., max(0., (t - .35) * 4)), M['i_dark'], 16, 9)]
    o += [box('pl', -.027, 0, .004, .004, .09, .05, M['i_trim'], bev=.002), lathe('hc', [(-.03, 0), (-.032, .016), (-.026, .02), (-.02, .02)], 18, M['p_steel'])]
    o.append(cyl('bt', .008, .008, .01, 8, M['i_red'], loc=(-.02, .134, .132), rot=(0, math.pi / 2, 0))); y = join(o, 'cp_yoke')
    o = [cyl('s', .012, .016, .42, 10, M['p_steel'], loc=(0, 0, .21)), lathe('g', [(.40, .017), (.44, .024), (.50, .021), (.55, .026), (.58, .02), (.585, 0)], 14, M['i_dark'], axis='Z'), cyl('b', .008, .008, .012, 8, M['i_red'], loc=(-.01, 0, .588))]; st = join(o, 'cp_stick')
    o = [box('a', 0, 0, .06, .016, .022, .13, M['p_steel']), box('k', 0, 0, .135, .035, .05, .035, M['i_knob'], bev=.01)]; lv = join(o, 'cp_lever')
    o = [cyl('a', .008, .008, .12, 10, M['p_steel'], loc=(-.05, 0, 0), rot=(0, math.pi / 2, 0)), cyl('k', .026, .026, .03, 14, M['i_dark'], loc=(-.115, 0, 0), rot=(0, math.pi / 2, 0))]; pk = join(o, 'cp_push')
    return [y, st, lv, pk]


# ===================== YOLCU KABİNİ: tek dilim, oyun yan yana dizer =====================
def seatm(name, w, m, lux=False):
    o = [box('c', 0, 0, .43, .48 if not lux else .62, w - .05, .15, M[m], bev=.04), box('hr', -.30, 0, 1.18, .09, w * .62, .2, M['i_head' if not lux else m], bev=.035), box('lg', -.02, 0, .18, .36, w * .6, .06, M['i_trim']), beam((.1, 0, .36), (.16, 0, 0), .05, .05, M['i_trim']), beam((-.12, 0, .36), (-.2, 0, 0), .05, .05, M['i_trim'])]
    b = box('b', 0, 0, .42, .13 if not lux else .2, w - .06, .84, M[m], bev=.045); xform(b, Matrix.Translation((-.2, 0, .42)) @ Matrix.Rotation(math.radians(-10), 4, 'Y')); o.append(b)
    for sg in (1, -1): o.append(box('ar', .02, sg * w / 2, .66, .42, .045 if not lux else .12, .05, M['i_dark' if not lux else m], bev=.012))
    if not lux: o.append(slab([(-.315, w * .36, .98), (-.315, -w * .36, .98), (-.275, -w * .36, .72), (-.275, w * .36, .72)], .015, M['i_wall'], ref=(-5, 0, .8)))
    return o


def cabin(id, hw, h, pitch, seats, zw, ww, wh, bins=True, m='i_seat', lux=False, e=3.2, name='cb_', win=True):
    # orijin: dilim ortası, zemin. hw: omuz yarı genişliği, h: tavan
    o = []; P = [(hw * .93, 0), (hw * .985, .3), (hw, zw - wh * .75), (hw * .985, zw + wh * .78), (hw * .9, h * .80), (hw * .62, h * .95), (hw * .3, h)]; W = P[2], P[3]; x0, x1 = -pitch / 2, pitch / 2; cen = (0, 0, h * .55)
    for sg in (1, -1):
        for i, (a, b) in enumerate(zip(P, P[1:])):
            if i == 2 and win:   # pencere paneli: dikdörtgen içinde oval boşluk
                bm = bmesh.new(); n = 24; R = [[], [], [], []]
                for k in range(n):
                    a_ = P2 * k / n; ca, sa = math.cos(a_), math.sin(a_); f = lambda ee: (math.copysign(abs(ca) ** (2 / ee), ca), math.copysign(abs(sa) ** (2 / ee), sa)); q = 1 / max(abs(ca), abs(sa)); r = (ca * q, sa * q); ov = f(e)
                    def pt(px, pz, dy): t = (pz - W[0][1]) / (W[1][1] - W[0][1]); return bm.verts.new((px, sg * (L_(W[0][0], W[1][0], t) + dy), pz))
                    zc = (W[0][1] + W[1][1]) / 2; hz = (W[1][1] - W[0][1]) / 2
                    R[0].append(pt(r[0] * pitch / 2, zc + r[1] * hz, 0)); R[1].append(pt(ov[0] * ww * .72, zw + ov[1] * wh * .68, 0)); R[2].append(pt(ov[0] * ww * .60, zw + ov[1] * wh * .58, .025)); R[3].append(pt(ov[0] * ww * .5, zw + ov[1] * wh * .5, .11))
                for r0, r1 in zip(R, R[1:]):
                    for k in range(n): bm.faces.new((r0[k], r0[(k + 1) % n], r1[(k + 1) % n], r1[k]))
                for fc in bm.faces:
                    fc.normal_update(); c = fc.calc_center_median()
                    if fc.normal.dot(Vector((0, 0, zw)) - c) < 0: fc.normal_flip()
                q = obj_from_bm(bm, 'wn', M['i_wall']); sharp_auto(q, 35); o.append(q); continue
            o.append(slab([(x0, sg * a[0], a[1]), (x1, sg * a[0], a[1]), (x1, sg * b[0], b[1]), (x0, sg * b[0], b[1])], .02, M['i_wall'], ref=cen))
        o.append(box('sk', 0, sg * hw * .945, .09, pitch, .02, .18, M['i_trim']))
        if bins:
            y = sg * hw * .74; o.append(loft('bn', [[(x, sg * a, b) for a, b in ((hw * .97, h * .74), (hw * .60, h * .75), (hw * .50, h * .80), (hw * .50, h * .92), (hw * .6, h * .97))] for x in (x0 + .004, x1 - .004)], M['i_head'])); o.append(box('hn', 0, sg * hw * .497, h * .815, .16, .012, .03, M['i_trim'])); o.append(box('ps', 0, sg * hw * .74, h * .742, .3, .18, .012, M['i_grey']))
            for k in (-1, 0, 1): o.append(cyl('pl', .014, .014, .012, 8, M['i_light'], loc=(k * .08, sg * hw * .74, h * .735)))
        o.append(box('lt', 0, sg * hw * (.4 if bins else .55), h * .985 - (.0 if bins else .04), pitch, .05, .015, M['i_light']))
    o.append(slab([(x0, hw * .3, h), (x1, hw * .3, h), (x1, -hw * .3, h), (x0, -hw * .3, h)], .02, M['i_head'], ref=cen)); o.append(slab([(x0, hw * .95, 0), (x1, hw * .95, 0), (x1, -hw * .95, 0), (x0, -hw * .95, 0)], .02, M['i_floor'], ref=cen))
    for y, w in seats:
        for q in seatm('s', w, m, lux): move(q, 0, y, 0); o.append(q)
    if lux:
        pass
    return join(o, name + id)


O = []; spec = {}; UC = {}
for f in (c172, hurkus, b350, g650, f16, b738, b744):
    p = f(); O += p.out; spec[p.v['id']] = p.spec; UC[p.v['id']] = p; print(p.v['id'], sum(len(o.data.polygons) for o in p.out))
saat = lambda ys, zs, k, w: [(c, y, z, w, w) for c, (y, z) in zip(k, [(y, z) for z in zs for y in ys])]
def ekran(L, w, h, z=-.36): return [(k, y, z, w, h) for k, y in L]
O.append(cockpit('c172', 'ga', .27, .52, saat((.125, 0, -.125), (-.285, -.41), 'sahtgv', .108) + [('m', -.36, -.31, .22, .17), ('e', -.62, -.31, .15, .17)], lev=0, px=.80))
O.append(cockpit('hurkus', 'cn', 0, .42, [('n', .20, -.32, .165, .20), ('p', 0, -.32, .175, .21), ('e', -.20, -.32, .165, .20)], yoke='s', px=.78, seat='i_grey'))
O.append(cockpit('b350', 'jet', .34, .69, [('p', .10, -.36, .20, .24), ('n', -.125, -.36, .20, .24), ('e', -.35, -.36, .19, .24), ('n', -.575, -.36, .20, .24), ('p', -.80, -.36, .20, .24)], lev=2, roofz=.33))
O.append(cockpit('g650', 'jet', .52, 1.02, [('p', .20, -.36, .31, .24), ('n', -.14, -.36, .31, .24), ('e', -.52, -.36, .34, .24), ('n', -.90, -.36, .31, .24), ('p', -1.24, -.36, .31, .24)], lev=2, roofz=.44, seat='i_seat2'))
O.append(cockpit('f16', 'fi', 0, .43, [('n', .175, -.37, .17, .19), ('p', 0, -.45, .14, .16), ('e', -.175, -.37, .17, .19)], yoke='s', px=.84, seat='i_grey'))
O.append(cockpit('b738', 'jet', .53, 1.22, [('p', .17, -.37, .25, .25), ('n', -.12, -.37, .25, .25), ('e', -.52, -.37, .27, .25), ('n', -.93, -.37, .25, .25), ('p', -1.22, -.37, .25, .25)], lev=2, roofz=.46, px=.94))
O.append(cockpit('b744', 'jet', .55, 1.42, [('p', .19, -.37, .26, .26), ('n', -.11, -.37, .26, .26), ('e', -.55, -.37, .29, .26), ('n', -.99, -.37, .26, .26), ('p', -1.29, -.37, .26, .26)], lev=4, roofz=.50, px=.94))
O += controls()
six = [(1.43, .47), (.96, .47), (.49, .47), (-1.43, .47), (-.96, .47), (-.49, .47)]; ten = [(y * q, .48) for y in (2.66, 2.17, 1.68, .73, .245) for q in (1, -1)]
O += [cabin('b738', 1.78, 2.2, .8, six, 1.18, .28, .40), cabin('b7380', 1.78, 2.2, .8, [], 1.18, .28, .40, win=False, bins=False), cabin('b744', 3.02, 2.45, .84, ten, 1.05, .30, .44), cabin('b7440', 3.02, 2.45, .84, [], 1.05, .30, .44, win=False, bins=False)]
O += [cabin('b350', .68, 1.44, .86, [(.41, .46), (-.41, .46)], .94, .36, .42, bins=False, m='i_seat2', lux=True), cabin('b3500', .68, 1.44, .86, [], .94, .36, .42, bins=False, win=False)]
O += [cabin('g650', 1.22, 1.92, 1.42, [(.74, .62), (-.74, .62)], 1.42 - .0, .70, .50, bins=False, m='i_seat2', lux=True, e=2.2), cabin('g6500', 1.22, 1.92, 1.42, [], 1.42, .70, .50, bins=False, win=False)]
# yolcu merdiveni: üst basamak orijinde, -Y'ye... aşağı doğru +Y yönünde iner, yükseklik 1 birim = gerçek metre
def stairs(H, name):
    n = max(3, round(H / .21)); o = []
    for k in range(n): o.append(box('st', 0, .55 + k * .27, -(k + .5) * H / n, 1.0, .29, .05, M['p_steel'], bev=.01))
    L = .55 + (n - 1) * .27; o.append(box('pl', 0, .2, -.03, 1.1, .5, .05, M['p_steel']))
    for sg in (1, -1):
        o += [beam((sg * .54, .3, -.12), (sg * .54, L + .1, -H + .08), .06, .2, M['stripe']), beam((sg * .54, 0, .95), (sg * .54, .45, .95), .05, .05, M['chrome']), beam((sg * .54, .45, .95), (sg * .54, L + .1, -H + 1.0), .05, .05, M['chrome'])]; o += [beam((sg * .54, y, -max(0, y - .5) / max(.01, L - .4) * H), (sg * .54, y, .95 - max(0, y - .45) / max(.01, L - .35) * (H - .05)), .035, .035, M['chrome']) for y in [.05 + i * (L) / 4 for i in range(5)]]
    if H > 2: o += [box('fr', 0, 1.6, -H + .32, 1.7, 3.4, .28, M['belly'], bev=.05), beam((.4, 2.6, -H + .4), (.4, .5, -.4), .1, .1, M['p_steel']), beam((-.4, 2.6, -H + .4), (-.4, .5, -.4), .1, .1, M['p_steel'])] + [cyl('w', .2, .2, .16, 16, M['rubber'], loc=(sx * .85, y, -H + .2), rot=(0, math.pi / 2, 0)) for sx in (1, -1) for y in (.3, 2.9)]
    return join(o, name)
for k in ('b350', 'g650', 'b738', 'b744'): d = spec[k]['door']; O.append(stairs(spec[k]['gh'] + d['fl'], 'sr_' + k))
for k in SC: spec[k]['ck'] = SC[k]
# ===================== HAVAALANI =====================
def tower():
    o = [lathe('t', [(0, 4.2), (3, 3.2), (24, 2.5), (27, 4.4)], 12, M['cream'], axis='Z', smooth=False), lathe('g', [(27, 4.6), (31.2, 5.6)], 8, M['glass'], axis='Z', smooth=False), lathe('r', [(31.2, 6.2), (31.9, 6.2), (32.6, 3.0), (32.6, 0)], 8, M['cream'], axis='Z', smooth=False), lathe('b', [(26.5, 5.3), (27.1, 5.3), (27.1, 4.4)], 12, M['stripe'], axis='Z', smooth=False), cyl('m', .08, .16, 7, 8, M['p_steel'], loc=(0, 0, 36)), box('h', 8, 0, 2.4, 14, 11, 4.8, M['cream']), box('hw', 8, 0, 3.0, 14.1, 11.1, 1.2, M['glass'])]
    for k in range(8): a = P2 * (k) / 8; o.append(beam((4.62 * math.cos(a), 4.62 * math.sin(a), 27), (5.62 * math.cos(a), 5.62 * math.sin(a), 31.3), .2, .2, M['p_steel']))
    return join(o, 'ap_tower')
def terminal():   # 24 m'lik modül, ön yüz +X
    P = [(-16, 0), (14, 0), (17, 10.5), (15.6, 12.2), (4, 13.2), (-16, 10.5)]; o = [extrude_xz(P, -12, 12, 'b', M['cream'])]
    o += [slab([(14.12, 12, .3), (14.12, -12, .3), (17.0, -12, 10.0), (17.0, 12, 10.0)], .1, M['glass'], ref=(90, 0, 0)), extrude_xz([(17, 10.4), (21.5, 11.7), (21.5, 12.3), (-17, 11.6), (-17, 10.9), (4, 13.3)], -12, 12, 'rf', M['p_steel'])]
    for k in range(9): y = -12 + k * 3; o.append(beam((14.2, y, .2), (17.1, y, 10.1), .22, .3, M['trim'], (0, 1, 0)))
    for z in (3.6, 7): o.append(box('l', 14.2 + z * .297, 0, z, .3, 24, .3, M['trim']))
    return join(o, 'ap_term')
def bridge():   # körük
    return join([box('t', 9, 0, 4.4, 20, 2.6, 2.7, M['cream'], bev=.1), box('w', 9, 0, 4.7, 18, 2.66, .9, M['glass']), box('h', 20.5, 0, 4.4, 3.4, 3.4, 3.1, M['p_steel'], bev=.15), cyl('l', .5, .5, 3.2, 12, M['p_steel'], loc=(17, 0, 1.6)), box('f', 17, 0, .4, 1.2, 3.2, .8, M['trim'])], 'ap_bridge')
def hangar():
    A = [(20 * math.cos(a), 11 * math.sin(a)) for a in [math.pi * k / 16 for k in range(17)]]; S = [[(x, y, z) for y, z in A] for x in (-18, 18)]; o = [loft('h', S, M['belly'])]; sharp_auto(o[0], 30)
    R = [(18.05, y * 1.01, z * 1.01) for y, z in A]; o += [beam(a, b, .6, .5, M['stripe'], (1, 0, 0)) for a, b in zip(R, R[1:])]
    for k in range(6): y = -13.75 + k * 5.5; o.append(box('d', 18.2, y, 3.7, .25, 5.3, 7.4, M['cream'])); o.append(box('w', 18.34, y, 5.9, .05, 4.2, 1, M['glass']))
    return join(o, 'ap_hangar')
def truck():
    o = [box('c', 2.3, 0, 1.35, 1.6, 2.1, 1.7, M['cream'], bev=.12), box('g', 2.72, 0, 1.7, .9, 2.14, .6, M['glass'], bev=.05), box('b', -.6, 0, .6, 6.8, 1.9, .25, M['dark']), cyl('t', 1.0, 1.0, 4.4, 18, M['stripe'], loc=(-1.2, 0, 1.75), rot=(0, math.pi / 2, 0))] + [cyl('w', .45, .45, .3, 14, M['rubber'], loc=(x, y, .45), rot=(math.pi / 2, 0, 0)) for x in (2.2, -1.8, -2.9) for y in (.9, -.9)]
    return join(o, 'ap_truck')
O += [tower(), terminal(), bridge(), hangar(), truck(), person(), pilot(), sivil(), cone()]
spec['b738'].update(cb=dict(x0=11.4, n=29, pitch=.8, fl=-.78, seat=[1.43, 1.2, 14])); spec['b744'].update(cb=dict(x0=20.6, n=44, pitch=.84, fl=-.275, seat=[2.66, 1.2, 14]))
spec['b350'].update(cb=dict(x0=1.35, n=4, pitch=.86, fl=-.66, seat=[.41, 1.10, 2])); spec['g650'].update(cb=dict(x0=8.4, n=8, pitch=1.42, fl=-1.0, seat=[.74, 1.14, 4]))
for k in UC: spec[k]['yp'] = ayrinti.yapi_spec(UC[k])
ids = [a for a in sys.argv[1:] if a in UC]   # python planes3d.py [uçaklar]: bu uçakların ayrıntı dosyası da üretilir (hepsi: 'ayrinti')
if 'ayrinti' in sys.argv: ids = list(UC)
for k in ids: ayrinti.uret(UC[k], cat, (box, cyl, lathe, join, tube, slab, M), next(o for o in O if o.name == 'ck_' + k), OUT)
for k in UC:   # sayılar ayrıntı dosyasının kendisinden okunur
    f = os.path.join(OUT, 'ayrinti-%s.json' % k)
    if os.path.exists(f): q = json.load(open(f))['say']; spec[k]['ay'] = [q['percin'], q['parca'], q['ucgen']]
def sade(p, hedef):   # uzaktan görünen sade uçak: hepsi yerinde, az üçgen
    id = p.v['id']; sp_ = p.spec; A, B = [], []; yer = {g[0]: g[1] for g in sp_['gear']}; rvs = {q[0] for q in sp_['surf'] if q[1] == 'rv'}
    def kop(o, t=(0, 0, 0)): c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); return move(c, *t)
    for o in p.out:
        n = o.name
        if n in yer: A.append(kop(o, yer[n]))
        elif n[:3] == 'fn_': B += [kop(o, t) for t in sp_['fan']]
        elif n[:3] == 'pr_': B += [kop(o, t[:3]) for t in sp_['prop']]
        elif n[:3] == 'nc_' or n in rvs: B.append(kop(o))
        elif n[:3] == 'cn_': A.append(kop(o, sp_['canopy']))
        else: A.append(kop(o))
    R = []
    for L, nm, k in ((A, 'lt_', hedef), (B, 'ln_', hedef // 3)):
        if not L: continue
        o = join(L, nm + id); n = sum(len(q.vertices) - 2 for q in o.data.polygons); md = o.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, k / n); apply_mods(o); sharp_auto(o, 45); R.append(o)
    return R
if '--yalniz' in sys.argv: os._exit(0)
if 1:
    for k, h in dict(c172=6000, hurkus=6500, b350=8000, g650=9000, f16=9000, b738=11000, b744=15000).items(): O += sade(UC[k], h)
export(os.path.join(OUT, 'planes.glb'), O); json.dump(spec, open(os.path.join(OUT, 'planes-spec.json'), 'w'), separators=(',', ':'))
