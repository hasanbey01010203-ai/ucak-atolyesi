# Ayrıntı üretimi: perçin, vida ve küçük parçaların konumları gerçek yapı çizgileri boyunca (çerçeve, kuşak, sinir, lonjeron, panel kenarı).
# Her nokta uçağın kendi yüzeyine oturtulur; başka parçanın içinde ya da altında kalanlar atılır, sayılmaz.
import math, json, base64, os, struct
import numpy as np
import bpy, bmesh
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree
P2 = math.pi * 2; L_ = lambda a, b, t: a + (b - a) * t

# tür: 0 kubbe, 1 havşa, 2 vida, 3 çeyrek tur, 4 cıvata  |  çap (m)
TUR = [(0, .0060), (0, .0085), (1, .0090), (2, .0100), (3, .0180), (4, .0200), (1, .0130), (4, .0320), (2, .0050), (1, .0070),
       (1.2, .0048), (5, .0036), (5, .0068), (6, .0300), (6, .0620), (7, .0034)]   # 5 taş izi, 6 akıntı izi, 7 dikiş
KUB, KUB2, HAV, VID, CEY, CIV, HAV2, CIV2, MINI, HAV0, MIK, TAS, TAS2, IZ, IZ2, DIK = range(16)

# yapı ölçüleri: fr çerçeve aralığı, jn kaç çerçevede bir sac eki, lon boyuna ek açıları (derece, yataydan), ns ara kuşak sayısı, pt perçin aralığı, k perçin türü
# kanat: sp lonjeron ve kuşak yerleri (veter oranı), sk ince kuşaklar, rp sinir aralığı
YAPI = {
    'c172': dict(fr=.30, jn=2, lon=(-52, -16, 20, 58), kus=(-70, -34, 2, 40, 76), pt=.0205, k=KUB, sp=(.045, .235, .50, .705), sk=(.12, .36, .43, .57, .64), rp=.305, hsp=(.06, .30, .56), hrp=.21, ptw=.0215, bol=1),
    'hurkus': dict(fr=.33, jn=2, lon=(-50, -12, 24, 60), kus=(-68, -31, 6, 42, 78), pt=.0215, k=HAV0, sp=(.05, .18, .42, .71), sk=(.11, .26, .34, .50, .58, .65), rp=.33, hsp=(.06, .32, .585), hrp=.24, ptw=.0215, bol=1),
    'b350': dict(fr=.35, jn=3, lon=(-58, -22, 14, 52), kus=(-75, -40, -4, 33, 70), pt=.0245, k=HAV0, sp=(.09, .17, .40, .71), sk=(.24, .32, .48, .56, .64), rp=.36, hsp=(.09, .32, .60), hrp=.30, ptw=.0245, bol=1),
    'g650': dict(fr=.46, jn=4, lon=(-64, -30, 6, 44, 74), kus=(-80, -47, -12, 25, 59, 86), pt=.034, k=HAV0, sp=(.05, .16, .38, .62), sk=(.09, .21, .27, .32, .44, .50, .56, .69, .74), rp=.52, hsp=(.05, .20, .44, .66), hrp=.42, ptw=.034, bol=1.2),
    'f16': dict(fr=.46, jn=2, lon=(-55, -18, 22, 62), kus=(-75, -36, 2, 42, 80), pt=.0245, k=HAV0, sp=(.15, .30, .46, .60, .745), sk=(.19, .24, .355, .41, .51, .555, .65, .70), rp=.33, hsp=(.10, .34, .60), hrp=.26, ptw=.0245, bol=1),
    'b738': dict(fr=.508, jn=5, lon=(-66, -38, -8, 38, 66), kus=(-80, -52, -23, 0, 47, 57, 84), pt=.047, k=HAV, sp=(.04, .15, .36, .59), sk=(.10, .20, .25, .305, .42, .48, .535), rp=.58, hsp=(.05, .18, .42, .66), hrp=.50, ptw=.047, bol=1.5),
    'b744': dict(fr=.508, jn=5, lon=(-70, -50, -30, -8, 30, 50, 72), kus=(-80, -60, -40, -19, 2, 21, 40, 61, 84), pt=.064, k=HAV, sp=(.04, .13, .36, .61), sk=(.085, .17, .21, .25, .29, .325, .40, .44, .48, .52, .56), rp=.66, hsp=(.05, .16, .42, .68), hrp=.60, ptw=.063, bol=1.9),
}
# pencere sıraları ve gövde kapakları (7d-boya.js ile aynı): [x0, adet, aralık, y, yarı en, yarı boy]
PEN = {'b350': [(1.78, 6, .72, .28, .165, .205)], 'g650': [(8.75, 8, 1.42, .42, .335, .25)], 'b738': [(12.44, 50, .508, .42, .118, .178)],
       'b744': [(21.6, 5, .508, .76, .125, .185), (17.7, 13, .508, .76, .125, .185), (9.4, 24, .508, .76, .125, .185), (-4.7, 24, .508, .76, .125, .185), (23.6, 27, .508, 3.22, .125, .185)]}
# kapak çizgileri: yüz (B iki yan, L sol, R sağ, T üst, U alt), x, yükseklik ya da yan, yarı en, yarı boy, köşe, tutturma (v vida, c çeyrek tur, y yok)
KAP = {
    'c172': [('B', 1.62, -.02, .26, .10, .03, 'v'), ('T', 1.45, .24, .10, .07, .02, 'c'), ('R', .02, .02, .46, .55, .08, 'y'), ('L', -1.75, .10, .27, .22, .04, 'v'), ('U', .72, 0, .16, .22, .03, 'v'), ('B', -3.4, .16, .12, .08, .03, 'v'), ('U', -.95, 0, .20, .24, .03, 'v')],
    'hurkus': [('B', 2.55, .10, .42, .16, .04, 'c'), ('B', 1.75, -.32, .26, .20, .04, 'v'), ('B', -2.6, .12, .30, .22, .05, 'v'), ('L', -3.7, .16, .22, .14, .04, 'v'), ('U', -2.6, 0, .30, .18, .04, 'v'), ('B', .6, -.30, .22, .16, .04, 'v'), ('B', -1.5, -.28, .26, .18, .04, 'v'), ('T', 2.9, 0, .30, .14, .04, 'c')],
    'b350': [('B', 4.75, -.12, .42, .17, .05, 'c'), ('R', -2.85, .20, .35, .30, .05, 'v'), ('B', -4.6, .32, .20, .15, .04, 'v'), ('U', 2.6, 0, .28, .30, .04, 'v'), ('U', -1.9, 0, .32, .30, .04, 'v'), ('B', -5.9, .42, .18, .12, .03, 'v'), ('U', -4.4, 0, .30, .22, .04, 'v')],
    'g650': [('B', -7.2, .1, .42, .36, .10, 'v'), ('U', 9.2, 0, .42, .38, .06, 'v'), ('U', -7.4, 0, .55, .42, .08, 'v'), ('B', -10.4, .55, .30, .24, .06, 'v'), ('R', 10.2, -.72, .30, .24, .05, 'v'), ('B', 13.2, -.10, .55, .26, .06, 'c'), ('U', -9.8, 0, .40, .28, .06, 'v'), ('L', -5.9, -.55, .28, .20, .05, 'v')],
    'f16': [('B', 5.75, -.02, .34, .16, .03, 'c'), ('B', 4.35, -.18, .40, .15, .03, 'c'), ('B', 1.6, .42, .36, .20, .03, 'c'), ('T', -.2, 0, .34, .26, .04, 'v'), ('T', -1.6, .22, .34, .20, .03, 'v'), ('T', -1.6, -.22, .34, .20, .03, 'v'), ('B', -.6, -.72, .40, .16, .03, 'c'), ('B', -2.6, -.52, .42, .16, .03, 'c'), ('T', -3.0, .36, .36, .18, .03, 'v'), ('T', -3.0, -.36, .36, .18, .03, 'v'), ('B', 6.9, -.05, .16, .09, .02, 'v'), ('U', .9, 0, .42, .30, .04, 'c')],
    'b738': [('B', -14.6, .13, .40, .88, .14, 'y'), ('B', 2.1, .36, .28, .46, .09, 'y'), ('B', .95, .36, .28, .46, .09, 'y'), ('R', 13.3, .13, .42, .90, .14, 'y'), ('R', 8.7, -1.15, .62, .44, .08, 'y'), ('R', -8.3, -1.05, .60, .42, .08, 'y'), ('U', 11.9, 0, .46, .40, .06, 'v'), ('U', 9.2, .5, .30, .24, .05, 'v'), ('U', -8.8, 0, .50, .42, .06, 'v'), ('L', 14.6, -1.05, .26, .20, .05, 'v'), ('R', 14.9, -.95, .24, .18, .05, 'v'), ('B', -16.7, 1.05, .30, .22, .05, 'v'), ('U', -12.2, 0, .36, .30, .05, 'v')],
    'b744': [('B', 18.65, .7, .53, .97, .18, 'y'), ('B', 10.35, .7, .53, .97, .18, 'y'), ('B', -3.75, .7, .53, .97, .18, 'y'), ('B', -17.9, .78, .53, .97, .18, 'y'), ('B', 16.4, 3.05, .5, .9, .16, 'y'), ('R', 22.6, .7, .53, .97, .18, 'y'), ('R', 13.5, -1.75, 1.3, .85, .12, 'y'), ('R', -12.5, -1.7, 1.3, .85, .12, 'y'), ('U', 21.0, 0, .60, .52, .08, 'v'), ('U', 18.0, 0, .46, .46, .08, 'v'), ('U', -14.4, 0, .70, .56, .08, 'v'), ('B', 27.6, -.9, .40, .30, .06, 'v'), ('B', -27.5, 1.4, .46, .34, .06, 'v'), ('U', -21.5, 0, .60, .46, .08, 'v')],
}


def govde_ek(F, tol=.03):   # gövde kesit merkezleri: gölgelendirici aynı eksene göre açı hesaplar
    Q = [(q[0], (q[2] + q[3]) / 2) for q in sorted(F)]
    def dp(a, b):
        i, m = 0, tol
        for k in range(a + 1, b):
            t = (Q[k][0] - Q[a][0]) / (Q[b][0] - Q[a][0]); e = abs(Q[k][1] - L_(Q[a][1], Q[b][1], t))
            if e > m: i, m = k, e
        return dp(a, i)[:-1] + dp(i, b) if i else [a, b]
    return [[round(Q[k][0], 2), round(Q[k][1], 3)] for k in dp(0, len(Q) - 1)]


def ara(E, x):
    for a, b in zip(E, E[1:]):
        if x <= b[0]: return L_(a[1], b[1], max(0, (x - a[0]) / (b[0] - a[0])))
    return E[-1][1]


class Ayr:
    def __init__(s, p, agac, icler):
        s.p = p; s.id = p.v['id']; s.Y = YAPI[s.id]; s.tum = agac; s.ic = icler; s.N = {}; s.say = {}; s.par = []; s.grup = ''; s.atilan = 0; s.ne = [0, 0]

    def gecer(s, P, N, own=None):
        r = s.tum.ray_cast(P + N * .003, N, .045)
        if r[0] is not None: s.ne[0] += 1; return False
        for t, lo, hi in s.ic:
            if t is own or not (lo.x <= P.x <= hi.x and lo.y <= P.y <= hi.y and lo.z <= P.z <= hi.z): continue
            q = t.find_nearest(P)
            if q[0] is None: continue
            e = P - q[0]; d = e.dot(q[1])
            if d < -.004 and -d > .92 * e.length: s.ne[1] += 1; return False   # açık kabukların kenarı 'içeride' sayılmasın
        return True

    def nokta(s, node, P, N, kind, i=0, ofs=None, own=None, test=True):   # P, N uçak koordinatında; ofs düğümün yerel orijini
        if test and not s.gecer(P, N, own): s.atilan += 1; return 0
        Q = P - ofs if ofs is not None else P
        s.N.setdefault(node, []).append((Q.x, Q.y, Q.z, N.x, N.y, N.z, kind, 0 if i % 4 == 0 else 1 if i % 4 == 2 else 2)); s.say[s.grup] = s.say.get(s.grup, 0) + 1; return 1

    def parca(s, tur, node, P, N, T, k=1., ofs=None, kx=None, test=True, own=None, b=0):   # b: boyalı parçanın kaplaması (0 gövde, 1 kanat, 2 dikey, 3 kaporta)
        if test and not s.gecer(P, N, own): return 0
        N = N.normalized(); T = (T - N * T.dot(N)); T = T.normalized() if T.length > 1e-6 else N.orthogonal().normalized(); Q = P - ofs if ofs is not None else P
        s.par.append((node, tur, Q, N, T, k, kx if kx else k, b)); return 1

    # --- gövde
    def govde(s, F, tree, x0, x1, node, cat, fr=None, lon=None, kus=None, pt=None, yc=0., kap=(), pen=(), E=None, both=True, jn=None, faz=0.):
        Y = s.Y; F = sorted(F); fr = fr or Y['fr']; pt = pt or Y['pt']; jn = jn or Y['jn']; E = E or govde_ek(F); lon = Y['lon'] if lon is None else lon; kus = Y['kus'] if kus is None else kus
        def yuz(x, a):   # eksen çevresinde açı -> yüzey
            zc = ara(E, x); d = V((0, math.cos(a), math.sin(a))); r = tree.ray_cast(V((x, yc, zc)) + d * 9, -d, 9.2)
            if r[0] is None: return None
            n = r[1]; return (r[0], n if n.dot(d) > 0 else -n)
        def pencere(P, N):
            if abs(N.y) < .3: return False
            for x0_, n, ar, y, hw, hh in pen:
                i = round((x0_ - P.x) / ar); i = max(0, min(n - 1, i))
                if abs(P.x - (x0_ - i * ar)) < hw + .012 and abs(P.z - y) < hh + .012: return True
            return False
        def cevre(x, dx, pit, kind, faz=0.):
            q = cat(F, x); hw, zb, zt = q[0], q[1], q[2]
            if zt - zb < .12: return
            zc = ara(E, x); n = 96; A = [P2 * k / n for k in range(n + 1)]; R = [yuz(x, a) for a in A]
            if any(r is None for r in R): return
            Ls = [0]
            for a, b in zip(R, R[1:]): Ls.append(Ls[-1] + (a[0] - b[0]).length)
            m = max(8, int(Ls[-1] / pit)); j = 0
            for i in range(m):
                t = (i + faz) / m * Ls[-1]
                while Ls[j + 1] < t: j += 1
                a = L_(A[j], A[j + 1], (t - Ls[j]) / max(1e-9, Ls[j + 1] - Ls[j])); r = yuz(x + dx, a)
                if r and not pencere(*r): s.nokta(node, r[0], r[1], kind, i, own=tree)
        s.grup = 'gövde çerçeve'; kay = Y.get('kay', 0); k0 = math.ceil((x0 + .02) / fr); k = k0
        while (k + kay) * fr < x1 - .02:
            x = (k + kay) * fr
            if k % jn == 0 and not kay: cevre(x, .014 * Y['bol'], pt, Y['k']); cevre(x, -.014 * Y['bol'], pt, Y['k'], .5)
            else: cevre(x, 0, pt * 1.12, Y['k'])
            k += 1
        s.grup = 'gövde kuşak'
        for L, cift in ((lon, 1), (kus, 0)):
            for dg in L:
                for sg in (1, -1):
                    a = math.radians(dg if sg > 0 else 180 - dg); m = int((x1 - x0) / pt)
                    for i in range(m):
                        x = x0 + (i + .5) * pt; q = cat(F, x); h = q[2] - q[1]
                        if h < .22: continue
                        r = yuz(x, a)
                        if r is None or pencere(*r): continue
                        if cift:
                            tn = r[1].cross(V((1, 0, 0))).normalized()
                            for e in (1, -1):
                                r2 = tree.find_nearest(r[0] + tn * e * .013 * Y['bol'])
                                if r2[0] is not None: s.nokta(node, r2[0], r[1], Y['k'], i if e > 0 else i + 1, own=tree)
                        else: s.nokta(node, r[0], r[1], Y['k'], i, own=tree)
        s.grup = 'kapak'
        for yz, x, y, hw, hh, cr, tt in kap:
            C = []; ins = .016 * Y['bol']; hw2, hh2 = hw - ins, hh - ins; pit = {'v': .045, 'c': .075, 'y': .05}[tt] * Y['bol'] ** .6; kind = {'v': VID, 'c': CEY, 'y': Y['k']}[tt]
            if tt == 'y': hw2, hh2 = hw + ins * 1.4, hh + ins * 1.4   # kapının çevresindeki takviye sacı
            for (ax, ay, bx, by) in ((-hw2, hh2, hw2, hh2), (hw2, hh2, hw2, -hh2), (hw2, -hh2, -hw2, -hh2), (-hw2, -hh2, -hw2, hh2)):
                L = math.hypot(bx - ax, by - ay); m = max(2, int(L / pit)); C += [(L_(ax, bx, (i + .5) / m), L_(ay, by, (i + .5) / m)) for i in range(m)]
            for sg in ({'B': (1, -1), 'L': (1,), 'R': (-1,)}.get(yz, (0,))):
                for i, (u, v) in enumerate(C):
                    if sg: o, d = V((x + u, sg * 9, y + v)), V((0, -sg, 0))
                    else: up = 1 if yz == 'T' else -1; o, d = V((x + u, y + v, up * 9)), V((0, 0, -up))
                    r = tree.ray_cast(o, d)
                    if r[0] is not None: s.nokta(node, r[0], r[1] if r[1].dot(d) < 0 else -r[1], kind, i * 2, own=tree)

    # --- kanat, kuyruk
    def kanat(s, K, node, kok=0., ana=False):
        Y = s.Y; st, at, yz, hc, vert = K['st'], K['at'], K['yz'], K['hc'], K['vert']; ys, ye = st[0][0], st[-1][0]; pt = Y['ptw']; sp = Y['sp'] if ana else Y['hsp']; sk = Y['sk'] if ana else (); rp = Y['rp'] if ana else Y['hrp']; kd = Y['k']
        cs = ye - .02 * (ye - ys)
        def koy(y, u, top, sg, i, kind, nd, tree, ofs=None):
            r = tree.find_nearest(V(yz(y, u, top, sg, .01)))
            if r[0] is None: return
            n = r[1]; o = V((0, (1 if top else -1), 0)) if vert else V((0, 0, 1 if top else -1)); n = n if n.dot(o) > 0 else -n
            s.nokta(nd, r[0], n, kind, i, ofs, own=tree)
        surf = sorted([(q[1], q[2]) for q in K['surf']])
        def uz(y): return hc if any(a <= y <= b for a, b in surf) else .985
        for sg in K['sides']:
            trs = K['tr'].get(sg, [])
            if trs:
                def ag(y, u, top):   # hangi parça: en yakını
                    q = V(yz(y, u, top, sg, .01)); return min(trs, key=lambda t: (t.find_nearest(q)[3] if t.find_nearest(q)[0] is not None else 9))
                if len(trs) > 1: bnd = trs; tr = _Cok(trs)
                else: tr = trs[0]
                s.grup = 'kanat lonjeron' if ana else 'kuyruk'
                for u, cift in [(u, 1) for u in sp] + [(u, 0) for u in sk]:
                    m = int((cs - ys) / pt)
                    for i in range(m):
                        y = ys + (i + .5) * pt; c = at(y)[1]
                        if u > uz(y) - .01: continue
                        for top in (True, False):
                            if cift:
                                e = .013 * Y['bol'] / c; koy(y, u + e, top, sg, i, kd, node, tr); koy(y, max(.004, u - e), top, sg, i + 1, kd, node, tr)
                            else: koy(y, u, top, sg, i, kd, node, tr)
                s.grup = 'kanat sinir' if ana else 'kuyruk'; k = math.ceil(ys / rp); kay = Y.get('kay', 0)
                while (k + kay) * rp < cs:
                    y = max(ys + .01, (k + kay) * rp); c = at(y)[1]; m = int(c * (uz(y) - .03) / pt)
                    for i in range(m):
                        for top in (True, False): koy(y, .02 + (i + .5) * pt / c, top, sg, i, kd, node, tr)
                    k += 1
                if ana and not kay and s.id in ('b738', 'b744', 'g650', 'b350'):   # depo kapakları: alt yüzde, sinir aralarında oval, vidalı
                    s.grup = 'depo kapağı'; k = math.ceil(ys / rp)
                    while (k + 1) * rp < ye * .9:
                        y = (k + .5) * rp; c = at(y)[1]; a, b = min(.21, rp * .33), min(.13, c * .05); q = 22
                        if c > 1.2:
                            for i in range(q): koy(y + a * .86 * math.cos(P2 * i / q), .27 + b * .84 * math.sin(P2 * i / q) / c, False, sg, i * 2, VID, node, tr)
                        k += 1
            for nm, sgn, ya, yb, t in K['nd']:   # oynar yüzeyler
                if sgn != sg: continue
                s.grup = 'oynar yüzey'; tp = nm.split('_')[2][:2]; ofs = None
                if tp in ('sl',): U = (.012, .05, .09); R = .28
                elif tp == 'sp': q = next(q for q in K['sp'] if abs(q[0] - ya) < .02); U = (q[2] + .008, (q[2] + q[3]) / 2, q[3] - .010); R = .22
                elif tp == 'st': U = Y['hsp'] + (.80, .95); R = Y['hrp']
                else: U = (hc + .03, hc + (1 - hc) * .45, .975); R = (Y['rp'] if ana else Y['hrp']) * (.5 if s.id != 'c172' else 1)
                if Y.get('kay'): U = tuple((a + b_) / 2 for a, b_ in zip(U, U[1:]))
                for u in U:
                    m = int((yb - ya - .06) / pt)
                    for i in range(m):
                        for top in (True, False) if tp != 'sp' else (True,): koy(ya + .03 + (i + .5) * pt, u, top, sg, i, kd, nm, t)
                n = max(1, int((yb - ya) / R))
                for k in range(n + 1):
                    if len(U) < 2 and Y.get('kay'): break
                    y = L_(ya + .035, yb - .035, min(1, (k + Y.get('kay', 0)) / n)); c = at(y)[1]; m = int((U[-1] - U[0]) * c / pt)
                    for i in range(1, m):
                        for top in (True, False) if tp != 'sp' else (True,): koy(y, U[0] + i * pt / c, top, sg, i, kd, nm, t)
            if K['tip'] and sg in K['tip']: s.kesit(K['tip'][sg][0], K['tip'][sg][1], node, pt)

    def kesit(s, S, tree, node, pt, ofs=None, hal=2, boy=(.12, .35, .62, .88), kind=None, test=True, grup='kaplama'):   # kesit halkalarıyla tanımlı parça
        s.grup = grup; n = len(S[0]); kind = s.Y['k'] if kind is None else kind; O = V(ofs) if ofs else None
        cen = [sum((V(p) for p in R), V()) / n for R in S]
        def koy(P, C, i):
            d = (P - C); r = tree.find_nearest(P + d * .02)
            if r[0] is None or d.length < 1e-4: return
            nn = r[1] if r[1].dot(d) > 0 else -r[1]; s.nokta(node, r[0], nn, kind, i, O, own=tree, test=test)
        for a in range(1, len(S) - 1, hal):
            R = [V(p) for p in S[a]]; ln = sum((R[i] - R[i - 1]).length for i in range(n))
            if ln < pt * 6: continue
            acc = 0; i = 0
            for q in range(n):
                A, B = R[q], R[(q + 1) % n]; d = (B - A).length; t = acc
                while t < d: koy(A.lerp(B, t / d), cen[a], i); i += 1; t += pt
                acc = t - d
        for f in boy:
            for q in (int(f * n), ):
                acc = 0; i = 0
                for a in range(len(S) - 1):
                    A, B = V(S[a][q]), V(S[a + 1][q]); d = (B - A).length; t = acc
                    while t < d: koy(A.lerp(B, t / max(d, 1e-9)), cen[a].lerp(cen[a + 1], t / max(d, 1e-9)), i); i += 1; t += pt
                    acc = t - d

    def doner(s, tree, node, X, pt, c=(0, 0), r=9., kind=None, ofs=None, ic=False, test=True, boy=(), xb=None, grup='motor'):   # dönel yüzey: eksen çevresinde halkalar ve boyuna sıralar
        s.grup = grup; kind = s.Y['k'] if kind is None else kind
        def yuz(x, a):
            d = V((0, math.cos(a), math.sin(a))); o = V((x, c[0], c[1])); q = tree.ray_cast(o, d, r) if ic else tree.ray_cast(o + d * r, -d, r)
            if q[0] is None: return None
            nn = q[1]; return q[0], (nn if nn.dot(d) * (-1 if ic else 1) > 0 else -nn)
        for x in X:
            q = yuz(x, .3)
            if not q: continue
            R = math.hypot(q[0].y - c[0], q[0].z - c[1]); m = max(6, int(P2 * R / pt))
            for i in range(m):
                q = yuz(x, P2 * i / m)
                if q: s.nokta(node, q[0], q[1], kind, i, V(ofs) if ofs else None, own=tree, test=test)
        if xb:
            for a in boy:
                m = int(abs(xb[1] - xb[0]) / pt)
                for i in range(m):
                    q = yuz(L_(xb[0], xb[1], (i + .5) / m), a)
                    if q: s.nokta(node, q[0], q[1], kind, i, V(ofs) if ofs else None, own=tree, test=test)

    def levha(s, ob, node, pt, ic=.014, kind=VID, amin=.004, goz=None, ofs=None, grup='levha', test=True, tree=None):   # düz levhaların kenarı boyunca vida
        s.grup = grup; me = ob.data; T = tree or s.p.tree(ob)
        for f in me.polygons:
            if len(f.vertices) != 4 or f.area < amin: continue
            Q = [me.vertices[i].co.copy() for i in f.vertices]; n = f.normal.copy(); c = sum(Q, V()) / 4
            if goz is not None and n.dot(V(goz) - c) < 0: continue
            E = [(Q[(i + 1) % 4] - Q[i]).length for i in range(4)]
            if min(E) < ic * 2.6: continue
            I = [q + (c - q).normalized() * ic * 1.414 for q in Q]
            for a in range(4):
                A, B = I[a], I[(a + 1) % 4]; m = max(1, int((B - A).length / pt))
                for i in range(m):
                    P = A.lerp(B, i / m)
                    if test:
                        r = T.ray_cast(P + n * .002, n, .02)
                        if r[0] is not None: continue
                    s.nokta(node, P + (V(ofs) if ofs else V()), n, kind, i * 2, V(ofs) if ofs else None, test=False)


class _Cok:   # birkaç ağaç bir arada
    def __init__(s, L): s.L = L
    def find_nearest(s, q):
        b = (None, None, None, 9e9)
        for t in s.L:
            r = t.find_nearest(q)
            if r[0] is not None and r[3] < b[3]: b = r
        return b


# ---------- küçük parça kitaplığı: birim ölçüde, x ileri (akış yönü tersi), z yüzeyden dışarı
def kitaplik(lib):
    box, cyl, lathe, join, tube, slab, M = lib; o = {}
    def cik(name, L, col, met=.2, ro=.5, uv=None):
        P = []
        for ob in L:
            me = ob.data; me.calc_loop_triangles()
            for t in me.loop_triangles: P += [tuple(me.vertices[i].co) for i in t.vertices]
            bpy.data.objects.remove(ob)
        o[name] = dict(v=[round(c, 4) for p in P for c in p], c=col, m=met, r=ro, u=uv)
    m = M['rig']; bx = lambda *a: box('k', *a, m)
    cik('vg', [slab([(.5, 0, 0), (-.5, 0, 0), (-.5, 0, .5), (.1, 0, .5)], .05, m, ref=(0, 9, 0)), bx(0, 0, .02, 1.1, .4, .04)], '#9aa0a6', .7, .4)
    cik('puskul', [cyl('k', .035, .02, 1, 5, m, loc=(-.5, 0, .05), rot=(0, -math.pi / 2, 0)), bx(.06, 0, .03, .22, .12, .06)], '#1b1c1f', .1, .7)
    cik('mentese', [bx(0, 0, .06, 1, .18, .12), cyl('k', .10, .10, .34, 8, m, loc=(-.42, 0, .12), rot=(math.pi / 2, 0, 0))], '#a9adb1', .7, .4)
    cik('mandal', [bx(0, 0, .015, 1, .5, .03), bx(.12, 0, .04, .6, .28, .03), cyl('k', .08, .08, .05, 8, m, loc=(-.3, 0, .04))], '#8b9096', .8, .35)
    cik('tahliye', [slab([(.5, .03, 0), (-.5, .03, 0), (-.75, .03, 1.2), (-.35, .03, 1.2)], .06, m, ref=(0, 9, 0)), bx(0, 0, .02, 1.3, .4, .04)], '#d6d9dc', .2, .45)
    cik('gozkapagi', [cyl('k', .5, .48, .03, 20, m, loc=(0, 0, .012)), cyl('k', .42, .40, .02, 20, m, loc=(0, 0, .032))], '', .1, .4)
    cik('oluk', [_oluk(m)], '', .1, .4)
    cik('panjur', [slab([(.5, .5, 0), (.5, -.5, 0), (-.4, -.42, .30), (-.4, .42, .30)], .04, m, ref=(0, 0, 9)), slab([(.5, .5, 0), (-.4, .42, .30), (-.4, .42, 0), (.45, .5, 0)], .02, m, ref=(0, 9, 0)), slab([(.5, -.5, 0), (-.4, -.42, .30), (-.4, -.42, 0), (.45, -.5, 0)], .02, m, ref=(0, -9, 0))], '', .1, .4)
    cik('civata', [cyl('k', .5, .5, .35, 6, m, loc=(0, 0, .30)), cyl('k', .68, .68, .12, 12, m, loc=(0, 0, .06)), cyl('k', .24, .22, .5, 8, m, loc=(0, 0, .55))], '#8f959b', .9, .3)
    cik('kelepce', [lathe('k', [(-.18, .5), (-.18, .62), (.18, .62), (.18, .5)], 12, m, axis='X'), bx(0, 0, .70, .3, .22, .24)], '#b9bec3', .9, .3)
    cik('yama', [bx(0, 0, .01, 1, .6, .02)], '', .1, .4)
    cik('halka', [tube([(.0, -.35, 0), (0, -.35, .4), (0, 0, .62), (0, .35, .4), (0, .35, 0)], .07, m, 6, 2), bx(0, 0, .02, .5, 1.1, .05)], '#9aa0a6', .9, .3)
    cik('sonda', [cyl('k', .22, .22, .05, 14, m, loc=(0, 0, .02)), tube([(0, 0, 0), (0, 0, .5), (.2, 0, .66), (.8, 0, .66)], .07, m, 6, 2)], '#c4c8cc', .9, .25)
    cik('lamba', [lathe('k', [(0, .5), (.10, .5), (.12, .40), (.34, .26), (.40, 0)], 12, m, axis='Z')], '#cfd6da', .3, .15)
    cik('depo', [cyl('k', .5, .5, .04, 22, m, loc=(0, 0, .018)), bx(0, 0, .055, .7, .12, .05), cyl('k', .30, .30, .03, 16, m, loc=(0, 0, .04))], '#c9ccd0', .8, .3)
    cik('izgara', [bx(0, .5 * (k - 2.5) / 3, .02, 1, .05, .05) for k in range(6)] + [bx(.5 * q, 0, .02, .05, 1, .05) for q in (1, -1)], '#3a3d41', .4, .6)
    for k in range(8):   # uyarı etiketleri: dokudan
        o['etiket%d' % k] = dict(v=[.5, .125, .002, -.5, .125, .002, -.5, -.125, .002, .5, .125, .002, -.5, -.125, .002, .5, -.125, .002], c='#ffffff', m=0, r=.5, u=[0, k, 1, k, 1, k + 1, 0, k, 1, k + 1, 0, k + 1])
    return o


def _oluk(m):   # kabartma: uzun yarım yuvarlak oluk (x boyunca 1 birim)
    bm = bmesh.new(); N = 6; X = [(-.5, 0), (-.47, .7), (-.40, 1), (.40, 1), (.47, .7), (.5, 0)]; R = []
    for x, k in X: R.append([bm.verts.new((x, (.5 * k + .02) * math.cos(math.pi * i / N), .42 * k * math.sin(math.pi * i / N))) for i in range(N + 1)])
    for a, b in zip(R, R[1:]):
        for i in range(N): bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < -.01: f.normal_flip()
    me = bpy.data.meshes.new('ol'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('ol', me); bpy.context.scene.collection.objects.link(ob); return ob


def cerceve(hw, hh, r, k):   # yolcu penceresi çerçevesi: oval halka
    n = 20; P = []; q = lambda a, w, h, e: (w * math.copysign(abs(math.cos(a)) ** (2 / e), math.cos(a)), h * math.copysign(abs(math.sin(a)) ** (2 / e), math.sin(a)))
    R = [[(*q(P2 * i / n, hw * f, hh * f2, 3.2), z) for i in range(n)] for f, f2, z in ((1.0, 1.0, -.004), (1.02, 1.015, .009), (1.13, 1.09, .010), (1.24, 1.16, .0))]
    for a, b in zip(R, R[1:]):
        for i in range(n): j = (i + 1) % n; P += [a[i], b[i], b[j], a[i], b[j], a[j]]
    return dict(v=[round(c, 4) for p in P for c in p], c='#8d9298', m=.75, r=.35, u=None)


# ---------- uçağın bütün ayrıntısı
def uret(p, cat, lib, ck, OUT):
    id = p.v['id']; Y = YAPI[id]; spec = p.spec; bm = bmesh.new(); yer = {g[0]: V(g[1]) for g in spec['gear']}
    OB = {o.name: o for o in p.out}
    for o in p.out:
        if o.name[:3] in ('pr_', 'fn_'): continue
        of = yer.get(o.name) or (V(spec['canopy']) if o.name[:3] == 'cn_' else None); n0 = len(bm.verts); bm.from_mesh(o.data)
        if of: bm.verts.ensure_lookup_table(); bmesh.ops.translate(bm, verts=bm.verts[n0:], vec=of)
    tum = BVHTree.FromBMesh(bm); bm.free(); ic = []
    def ekle(t):
        if t is None: return
        # sınır kutusu: ağacın uçları ışınla değil köşelerden bilinmediği için geniş tutulur
        ic.append((t, V((-99, -99, -99)), V((99, 99, 99))))
    for nm, F, t, ob in p.gov: ekle(t)
    for K in p.kan:
        for sg, L in K['tr'].items(): [ekle(t) for t in L]
    for q in p.nas:
        if q[0] == 'nf': ekle(q[3])
    A = Ayr(p, tum, ic); pl = 'pl_' + id; F = sorted(p.v['F']); E = govde_ek(F); W = PEN.get(id, ())
    for nm, F_, t, ob in p.gov:
        x0, x1 = sorted(F_)[0][0] + .06, sorted(F_)[-1][0] - .06
        if nm == 'f': A.govde(F, t, x0, x1, pl, cat, pen=W, kap=KAP[id], E=E)
        elif nm == 'ff': A.govde(F_, t, x0, x1, pl, cat, lon=(-60, -20), kus=(-80, -40, 0), jn=99)
        elif nm in ('om', 'ks', 'in'): A.govde(F_, t, x0, x1, pl, cat, lon=(-40, 30), kus=(-70, -10, 10, 60), jn=3, E=E if nm == 'om' else None)
    H = [K for K in p.kan]; ana = H[0]
    for K in H: A.kanat(K, pl, ana=K is ana)
    for q in p.nas:
        if q[0] == 'uc': A.kesit(q[1], q[4] if len(q) > 4 else q[2], q[3], Y['pt'] * 1.05, ofs=q[4 - 1 + 0] if 0 else (q[4] if 0 else None)) if len(q) == 4 else _uc(A, q, Y)
        elif q[0] == 'nf':
            _, NF, yc, t = q; E2 = govde_ek(NF); A.govde([(a, b, c, d, e) for a, b, c, d, e in NF], t, NF[0][0] + .1, NF[-1][0] - .06, pl, cat, yc=yc, E=E2, jn=2, lon=(-30, 35), kus=(-60, 0, 65), kap=())
        elif q[0] == 'nc':
            _, x, y, z, L, R, t, t2, nm2, rs, fl = q; nc = 'nc_' + id; pt = Y['pt'] * .95; X = [x - f * L for f in (.043, .052, .10, .155, .21, .265, .32, .375, rs - .012)]; A.doner(t, nc, X, pt, (y, z), R * 2, boy=(math.radians(-88), math.radians(-92), math.radians(88), math.radians(92), 0, math.pi, math.radians(-45), math.radians(-135)), xb=(x - .05 * L, x - rs * L + .01), grup='kaporta')
            A.doner(t2, nm2, [x - f * L for f in (rs + .014, rs + .06, rs + .12, rs + .18, rs + .235, .725, .737)], pt, (y, z), R * 2, boy=(math.radians(-86), math.radians(-94), math.radians(86), math.radians(94), 0, math.pi), xb=(x - rs * L - .02, x - .73 * L), grup='ters itki kovanı')
            A.doner(t, nc, [x - f * L for f in (.105, .125, .145, .245)], pt * 1.1, (y, z), R * .9, ic=True, grup='hava alığı'); A.doner(t, nc, [x - f * L for f in (.74 + .02, .80, .86, .895)], pt, (y, z), R * .7, grup='lüle', kind=CIV if R > 1 else VID)
        elif q[0] == 'kp':
            _, P, t, nm2 = q; A.grup = 'yuva kapağı'; n = len(P); cx, cy = sum(a for a, b in P) / n, sum(b for a, b in P) / n; Q = [(a + (cx - a) * .06, b + (cy - b) * .10) for a, b in P]; k = 0
            for a, b in zip(Q, Q[1:] + Q[:1]):
                m = max(1, int(math.dist(a, b) / (Y['pt'] * 1.2)))
                for i in range(m):
                    r = t.ray_cast(V((L_(a[0], b[0], i / m), L_(a[1], b[1], i / m), -9)), V((0, 0, 1)))
                    if r[0] is not None: A.nokta(nm2, r[0], r[1] if r[1].z < 0 else -r[1], Y['k'], i, own=t); k += 1
        elif q[0] == 'gr': _takim(A, q, Y)
    # kapı, kanopi, pervane, fan
    if 'door' in spec:
        d = spec['door']; t = p.tree(OB['dr_' + id]); A.grup = 'kapı'; w, h, x, z = d['w'], d['h'], d['c'][0], d['c'][2]
        for f in (.93, .80, .5):
            for (a, b) in (((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))):
                L = (w if a[1] == b[1] else h) * f; m = max(3, int(L / (Y['pt'] * 1.1)))
                for i in range(m):
                    r = t.ray_cast(V((x + L_(a[0], b[0], i / m) * w / 2 * f, 9, z + L_(a[1], b[1], i / m) * h / 2 * f)), V((0, -1, 0)))
                    if r[0] is not None: A.nokta('dr_' + id, r[0], r[1] if r[1].y > 0 else -r[1], Y['k'], i, own=t)
    if 'canopy' in spec:
        c0 = V(spec['canopy']); o = OB['cn_' + id]; t = p.tree(o); A.grup = 'kanopi'
        for sg in (1, -1):
            for zz in (.0, -.018):
                m = int(3.9 / .026)
                for i in range(m):
                    x = L_(.1, 4.6, i / m); r = t.ray_cast(V((x, sg * 3, _kanz(p, x + c0.x) + zz - c0.z)), V((0, -sg, 0)))
                    if r[0] is not None: A.nokta('cn_' + id, r[0] + c0, V((0, sg, 0)), VID, i, c0, own=t)
    for nm, L in (('pr_' + id, [g[:3] for g in spec['prop']]), ('fn_' + id, spec.get('fan', []))):
        if nm in OB:
            t = p.tree(OB[nm]); R = max(v.co.z for v in OB[nm].data.vertices)
            if nm[0] == 'p':
                hb = p.v.get('hub', .17); A.doner(t, nm, [.0, -.035, .06, .12], .021, r=.4, test=False, grup='pervane', kind=VID)
            else: A.doner(t, nm, [-.02 * R, .02 * R, .10 * R], .05 * R, r=R * .40, test=False, grup='fan', kind=CIV if R > 1 else VID)
    ckn = 'ck_' + id
    if ck is not None: A.levha(ck, ckn, .052, .012, VID if 0 else MINI, .0035, goz=(0, 0, 0), grup='kokpit')
    _parcalar(A, p, cat, E, W, lib)
    _yakin(A, p, cat, E, W, F, ck)
    return yaz(A, p, lib, OUT, W)


EK = 52000   # yakından görünen ek ayrıntı (uçak büyüdükçe artar)


def _yakin(A, p, cat, E, W, F, ck):   # ikinci perçin düzeni, taş izleri, akıntı izleri, dikişler
    id = A.id; Y0 = A.Y; b = Y0['bol']; pl = 'pl_' + id; say = lambda: sum(len(L) for L in A.N.values()); n0 = say(); hedef = int(EK * (1 + max(0, p.spec['len'] - 15) / 90)); rng = np.random.default_rng(sum(map(ord, id)))
    mids = lambda L: tuple((a + c) / 2 for a, c in zip(L, L[1:]))
    tf = next(g for g in p.gov if g[0] == 'f')[2]; X0, X1 = F[0][0], F[-1][0]; ana = p.kan[0]
    # --- taş izleri: hücum kenarları, burun, takım çevresi
    A.grup = 'taş izi'
    for K in p.kan:
        at, yz = K['at'], K['yz']; ys, ye = K['st'][0][0], K['st'][-1][0]; al = (ye - ys)
        for sg in K['sides']:
            T = _Cok(K['tr'].get(sg, []) + [q[4] for q in K['nd'] if q[1] == sg and '_sl' in q[0]] if K['tr'].get(sg) else [])
            if not T.L: continue
            for i in range(int(al * 150)):
                y = ys + al * rng.random() ** .8; u = abs(rng.normal()) * .016; top = bool(rng.random() < .45); r = T.find_nearest(V(yz(y, min(u, .09), top, sg, .01)))
                if r[0] is None: continue
                o = V((0, 1 if top else -1, 0)) if K['vert'] else V((0, 0, 1 if top else -1)); N = r[1] if r[1].dot(o) > -.2 else -r[1]; A.nokta(pl, r[0], N, TAS if rng.random() < .75 else TAS2, i, own=T)
    def gov(x, a):
        d = V((0, math.cos(a), math.sin(a))); r = tf.ray_cast(V((x, 0, ara(E, x))) + d * 9, -d, 9.2)
        if r[0] is None: return None
        P = r[0]; N = r[1] if r[1].dot(d) > 0 else -r[1]
        for x0, n, ar, y, hw, hh in W:
            if -.5 < (x0 - P.x) / ar < n - .5 and abs(P.z - y) < hh + .04 and abs(((x0 - P.x) / ar + .5) % 1 - .5) * ar < hw + .04: return None
        return P, N
    for i in range(int(900 * b)):
        x = X1 - .12 - (X1 - X0) * .16 * rng.random() ** 1.7; q = gov(x, rng.random() * P2)
        if q: A.nokta(pl, *q, TAS if i % 3 else TAS2, i, own=tf)
    # --- akıntı izleri: karın, sac ekleri, kapakların ve oynar yüzey menteşelerinin arkası
    A.grup = 'akıntı izi'
    for i in range(int((X1 - X0) * 70)):
        x = L_(X0 + .4, X1 - .8, rng.random()); q = gov(x, -math.pi / 2 + rng.normal() * .55)
        if q: A.nokta(pl, *q, IZ if rng.random() < .7 else IZ2, i, own=tf)
    k = math.ceil(X0 / Y0['fr'])
    while k * Y0['fr'] < X1 - .6:
        if k % Y0['jn'] == 0:
            for i in range(int(16 * b)):
                q = gov(k * Y0['fr'] - .02, rng.random() * P2)
                if q: A.nokta(pl, *q, IZ, i, own=tf)
        k += 1
    for K in p.kan:
        at, yz, hc = K['at'], K['yz'], K['hc']; ys, ye = K['st'][0][0], K['st'][-1][0]
        for sg in K['sides']:
            if not K['tr'].get(sg): continue
            T = _Cok(K['tr'][sg])
            for i in range(int((ye - ys) * 34)):
                y = L_(ys, ye, rng.random()); u = rng.choice(Y0['sp'] if K is ana else Y0['hsp']) + .012; top = bool(rng.random() < .5)
                if u > hc - .03: continue
                r = T.find_nearest(V(yz(y, u, top, sg, .01)))
                if r[0] is None: continue
                o = V((0, 1 if top else -1, 0)) if K['vert'] else V((0, 0, 1 if top else -1)); A.nokta(pl, r[0], r[1] if r[1].dot(o) > 0 else -r[1], IZ if rng.random() < .8 else IZ2, i, own=T)
    # --- kokpit: döşeme dikişleri
    if ck is not None: n = say(); A.levha(ck, 'ck_' + id, .0085, .0065, DIK, .02, goz=(0, 0, 0), grup='dikiş')
    # --- ikinci perçin düzeni: çerçeve, kuşak ve sinir aralarında ince havşa sıraları; sayı hedefe göre aralık
    a = sorted(Y0['lon'] + Y0['kus']); sk = sorted(Y0['sp'] + Y0['sk']); N1 = {k: list(L) for k, L in A.N.items()}; say1 = dict(A.say); n1 = say(); pit = 1.0
    for tur in range(3):
        A.N = {k: list(L) for k, L in N1.items()}; A.say = dict(say1)
        A.Y = dict(Y0, kay=.5, k=MIK, sp=(), sk=mids(sk), hsp=(), ptw=Y0['ptw'] * pit, pt=Y0['pt'] * pit)
        for nm, F_, t, ob in p.gov:
            if nm == 'f': A.govde(F, t, X0 + .06, X1 - .06, pl, cat, pen=W, E=E, lon=(), kus=mids(a))
        for K in p.kan:
            if K is not ana: A.Y['hsp'] = ()
            A.Y['hsp'] = mids(Y0['hsp']); A.kanat(dict(K, tip=None), pl, ana=K is ana)
        n = say(); gerek = hedef - (n1 - n0)
        if tur < 2 and not (hedef <= n - n0 < hedef * 1.03): pit *= (n - n1) / (gerek * 1.012)
        else: break
    A.Y = Y0; print(id, 'ek', n - n0, 'aralık', round(Y0['pt'] * pit * 1000, 1), 'mm')


def _uc(A, q, Y):   # iniş takımı kaportası: uçak koordinatında kesit, düğüm yereli için kaydırma
    _, S, _t, nm, of, t = q; bm = V(of)
    class T_:
        def find_nearest(s, P): r = t.find_nearest(P - bm); return (r[0] + bm if r[0] is not None else None, r[1], r[2], r[3])
    A.kesit(S, T_(), nm, Y['pt'] * 1.05, ofs=of)


def _kanz(p, x):
    F = sorted([f for f in p.kanF]); return p.cat(F, x)[1] + .006


def _takim(A, q, Y):   # bijonlar, flanş cıvataları, kapak vidaları
    _, nm, x, y, z, r, w, H, TK, _x, t = q; O = V((x, y, z)); A.grup = 'iniş takımı'
    def isin(o, d, kind, i, L=3.):
        h = t.ray_cast(V(o), V(d).normalized(), L)
        if h[0] is not None: n = h[1] if h[1].dot(V(d)) < 0 else -h[1]; A.nokta(nm, h[0] + O, n, kind, i * 2, O, test=False)
    for xx, yy in TK:
        for sd in (1, -1):
            for R, n, k in ((.535, 28, KUB2), (.455, 18, CIV if r > .4 else VID), (.245, 12, CIV if r > .4 else VID), (.17, 8, VID)):
                for i in range(n): a = P2 * i / n; isin((xx + math.cos(a) * r * R, yy + sd * (w * .5 + .06), -H + math.sin(a) * r * R), (0, -sd, 0), k, i, .06 + w * .52)
        for a0 in range(40):   # lastik omuz çentikleri
            a = P2 * a0 / 40
            for sd in (1, -1): d = V((math.cos(a), 0, math.sin(a))); isin(V((xx, yy + sd * w * .39, -H)) + d * r * 1.3, -d, HAV2, a0, r)
    for f in (.10, .315, .56, .612, .93):
        z_ = L_(.12, -H, f)
        for i in range(16): a = P2 * i / 16; d = V((math.cos(a), math.sin(a), 0)); isin(V((0, (y > 0 and 1 or -1) * 0, z_)) + d * r * 1.1, -d, VID, i, r * 1.2)
    for a in (-.30, .30):   # dikme kapağı
        if not y: break
        sg = 1 if y > 0 else -1
        for i in range(24): isin((r * (.66 if a > 0 else -.66), sg * 3, -H * .6 * i / 24), (0, -sg, 0), VID, i, 3)


def _parcalar(A, p, cat, E, W, lib):
    id = A.id; Y = A.Y; pl = 'pl_' + id; b = Y['bol']; Fg = next(g for g in p.gov if g[0] == 'f'); tf = Fg[2]; F = sorted(p.v['F']); X0, X1 = F[0][0], F[-1][0]; X = V((1, 0, 0))
    def gov(x, dg, sg=1):
        a = math.radians(dg if sg > 0 else 180 - dg); d = V((0, math.cos(a), math.sin(a))); r = tf.ray_cast(V((x, 0, ara(E, x))) + d * 9, -d, 9.2)
        return (None, None) if r[0] is None else (r[0], r[1] if r[1].dot(d) > 0 else -r[1])
    def yan(x, z, sg):
        r = tf.ray_cast(V((x, sg * 9, z)), V((0, -sg, 0))); return (None, None) if r[0] is None else (r[0], r[1] if r[1].y * sg > 0 else -r[1])
    # pencere çerçeveleri
    for x0, n, ar, y, hw, hh in W:
        for i in range(n):
            for sg in (1, -1):
                P, N = yan(x0 - i * ar, y, sg)
                if P: A.parca('cerceve', pl, P, N, X, 1, test=False)
    # etiketler, bakım gözleri, tahliye, anten tabanları: çerçeveler arasında, gövde boyunca
    k = 0; x = X0 + 1.0
    while x < X1 - .8:
        for sg in (1, -1):
            for dg, tur, ks in ((-24, 'etiket%d' % (k % 8), .16), (-46, 'gozkapagi', .11), (-70, 'gozkapagi', .13), (12, 'etiket%d' % ((k * 3 + 1) % 8), .14), (-60, 'mandal', .10), (-82, 'lamba' if k % 3 else 'tahliye', .05 if k % 3 else .13)):
                if (k + int(dg)) % 2 == 0 and (tur[:2] != 'et' or k % 3 == 0) or dg == -70:
                    P, N = gov(x + (.07 if dg % 4 else -.09), dg, sg)
                    if P and any(-.3 < (x0 - P.x) / ar < n - .7 and abs(P.z - y) < hh + .10 and abs(((x0 - P.x) / ar + .5) % 1 - .5) * ar < hw + .13 for x0, n, ar, y, hw, hh in W): continue
                    if P: A.parca(tur, pl, P, N, X * (1 if tur[:2] != 'et' else (1 if sg > 0 else -1)), ks * b ** .75, own=tf)
            k += 1
        x += Y['fr']
    for f in range(int((X1 - X0) / Y['fr'] / 2)):   # sac eklerindeki takviye yamaları
        x = X0 + 1 + f * Y['fr'] * 2 + Y['fr'] / 2
        for sg in (1, -1):
            P, N = gov(x, -38 + (f * 17) % 25, sg)
            if P and f % 2: A.parca('yama', pl, P, N, X, .17 * b ** .6, own=tf)
    # kapak mandalları ve menteşeleri
    for yz, x, y, hw, hh, cr, tt in KAP[id]:
        for sg in ({'B': (1, -1), 'L': (1,), 'R': (-1,)}.get(yz, ())):
            for u in (-.6, -.2, .2, .6):
                P, N = yan(x + u * hw, y + hh + .012 * b, sg)
                if P: A.parca('mentese', pl, P, N, V((0, 0, 1)), .045 * b, own=tf)
                P, N = yan(x + u * hw, y - hh + .03 * b, sg)
                if P and u in (-.6, .6): A.parca('mandal', pl, P, N, X, .06 * b, own=tf)
    # kanat: menteşeler, bakım kapakları, girdap üreteçleri, püsküller, depo kapakları
    for K in p.kan:
        ana = K is p.kan[0]; at, yz, hc = K['at'], K['yz'], K['hc']; rp = Y['rp'] if ana else Y['hrp']; ys, ye = K['st'][0][0], K['st'][-1][0]
        for sg in K['sides']:
            trs = K['tr'].get(sg, []); T = _Cok(trs) if trs else None
            def koy(tur, y, u, top, ks, dr=X, nd=pl, tr=None, kx=None):
                tr = tr or T
                if tr is None: return
                r = tr.find_nearest(V(yz(y, u, top, sg, .01)))
                if r[0] is None: return
                o = V((0, 1 if top else -1, 0)) if K['vert'] else V((0, 0, 1 if top else -1)); n = r[1] if r[1].dot(o) > 0 else -r[1]; A.parca(tur, nd, r[0], n, dr, ks, own=tr, kx=kx, b=2 if K['vert'] else 1)
            k = math.ceil((ys + .1) / rp)
            while k * rp < ye * .96 and trs:
                y = k * rp; c = at(y)[1]
                if ana and id in ('c172', 'hurkus', 'f16'): koy('gozkapagi', y + rp * .5, .30, False, .12)   # yuvarlak bakım gözleri
                if ana and id not in ('c172', 'hurkus', 'f16'): koy('lamba' if k % 4 == 0 else 'gozkapagi', y + rp * .5, .47, False, .055 * b if k % 4 == 0 else .12 * b); koy('gozkapagi', y + rp * .5, .10, False, .09 * b)
                if ana and k % 3 == 0: koy('etiket%d' % (k % 8), y, .56, True, .20 * b ** .6); koy('etiket%d' % ((k + 3) % 8), y, .52, False, .18 * b ** .6)
                if k % 2 == 0: koy('gozkapagi', y + rp * .3, .16 if ana else .2, bool(k % 4), .08 * b)
                k += 1
            for q in K['surf']:
                m = max(3, int((q[2] - q[1]) / (rp * 1.0)))
                for i in range(m): koy('mentese', L_(q[1], q[2], (i + .5) / m), hc - .012, False if not K['vert'] else bool(i % 2), .07 * b ** .8)
            for nm, sgn, ya, yb, t in K['nd']:
                if sgn != sg: continue
                tp = nm.split('_')[2][:2]
                if id == 'c172' and tp in ('fl', 'ai', 'el', 'ru'):   # oluklu sac: kanatçık, flap, irtifa ve istikamet dümeni
                    m = int((yb - ya - .06) / .046)
                    for i in range(m):
                        y = L_(ya + .04, yb - .04, (i + .5) / m); c = at(y)[1]; L = (1 - hc) * c * .74
                        for top in (True, False): koy('oluk', y, hc + (1 - hc) * .47, top, .0175, X, nm, t, kx=L)
                elif tp not in ('sl', 'sp', 'st', 'lf'):
                    m = max(2, int((yb - ya) / (.55 * b)))
                    for i in range(m): koy('gozkapagi' if i % 2 else 'mandal', L_(ya, yb, (i + .5) / m), hc + (1 - hc) * .22, False, .06 * b ** .8, X, nm, t)
                    if tp in ('ai', 'el', 'ru'):
                        for i in range(5 if b < 1.3 else 8): koy('puskul', L_(ya + .1, yb - .05, (i + .5) / (5 if b < 1.3 else 8)), .985, True, .12 * b ** .7, X, nm, t)
            if ana and id in ('b738', 'b744', 'b350', 'g650', 'hurkus') and trs:   # girdap üreteçleri
                y0, y1, u, dy = {'b738': (6.4, 13.2, .20, .22), 'b744': (13.5, 27, .17, .30), 'b350': (4.8, 7.9, .13, .10), 'g650': (6.5, 13.2, .22, .20), 'hurkus': (2.9, 4.5, .13, .09)}[id]; m = int((y1 - y0) / dy)
                for i in range(m): koy('vg', y0 + (i + .5) * dy, u + (.012 if i % 2 else 0), True, .045 * b ** .7, V((1, .28 * (1 if i % 2 else -1), 0)))
            if ana and trs:
                for y in ([1.05] if id == 'c172' else [ye * .30, ye * .62] if id != 'f16' else []): koy('depo', y, .30, True, .10 * b ** .6)
    # kaporta: mandallar, etiketler, menteşeler, ızgaralar
    for q in p.nas:
        if q[0] == 'nc':
            _, x, y, z, L, R, t, t2, nm2, rs, fl = q; nc = 'nc_' + id
            def kp(u, dg, tur, ks, tr=t, nd=nc, dr=X):
                a = math.radians(dg); d = V((0, math.cos(a), math.sin(a))); r = tr.ray_cast(V((x - u * L, y, z)) + d * R * 2, -d, R * 2)
                if r[0] is not None: A.parca(tur, nd, r[0], r[1] if r[1].dot(d) > 0 else -r[1], dr, ks, own=tr, b=3)
            for i in range(7): kp(.07 + i * .05, -90, 'mandal', .10 * R ** .5)
            for i in range(9): kp(rs + .02 + i * .028, -90, 'mandal', .09 * R ** .5, t2, nm2)
            for dg in (-20, 200, -55, 235, 40, 140): kp(.22, dg, 'etiket%d' % (abs(dg) % 8), .22 * R ** .5); kp(.33, dg, 'gozkapagi', .11 * R ** .5); kp(.13, dg + 9, 'mandal', .08 * R ** .5)
            for i in range(24): kp(.40, i * 15 + 4, 'civata', .012 * R ** .5)
            for dg in (20, 160, -150, -30): kp(.36, dg, 'izgara', .14 * R ** .5); kp(.28, dg + 12, 'panjur', .10 * R ** .5)
        elif q[0] == 'gr':
            _, nm, x, y, z, r, w, H, TK, _x, t = q; O = V((x, y, z))
            for f in (.20, .27, .36, .47, .53):
                for a in (0, math.pi * .6, math.pi * 1.3):
                    d = V((math.cos(a), math.sin(a), 0)); h = t.ray_cast(V((0, 0, L_(.1, -H, f))) + d * r, -d, r * 1.2)
                    if h[0] is not None: A.parca('kelepce', nm, h[0] + O, h[1] if h[1].dot(d) > 0 else -h[1], V((0, 0, 1)), r * .085, O, test=False)
            for xx, yy in TK:
                for i in range(10): a = P2 * i / 10; A.parca('civata', nm, V((xx + math.cos(a) * r * .245, yy + (1 if yy >= 0 else -1) * (w * .30), -H + math.sin(a) * r * .245)) + O, V((0, 1 if yy >= 0 else -1, 0)), X, r * .05, O, test=False)
        elif q[0] == 'nf':
            _, NF, yc, t = q
            for i in range(6):
                for sg in (1, -1):
                    for dg in (-32, 30, -4):
                        a = math.radians(dg if sg > 0 else 180 - dg); d = V((0, math.cos(a), math.sin(a))); r = t.ray_cast(V((2.6 - i * .55, yc, -.2)) + d * 3, -d, 3)
                        if r[0] is not None: A.parca(['mandal', 'panjur', 'gozkapagi', 'etiket%d' % i][(i + int(dg)) % 4], pl, r[0], r[1] if r[1].dot(d) > 0 else -r[1], X, [.09, .09, .10, .16][(i + int(dg)) % 4], own=t, b=3)
    if id == 'c172':   # motor kaputu: panjurlar, mandallar
        for sg in (1, -1):
            for i in range(5): P, N = yan(1.05 + i * .07, -.38, sg); P and A.parca('panjur', pl, P, N, X, .055, own=tf)
            for i in range(6): P, N = yan(1.1 + i * .16, -.10, sg); P and A.parca('mandal', pl, P, N, X, .05, own=tf)
    if id == 'hurkus':
        for sg in (1, -1):
            for i in range(7): P, N = yan(1.9 + i * .09, .16, sg); P and A.parca('panjur', pl, P, N, X, .06, own=tf)
            for i in range(7): P, N = yan(1.9 + i * .22, -.20, sg); P and A.parca('mandal', pl, P, N, X, .055, own=tf)
    if id == 'f16':
        for sg in (1, -1):
            for i in range(9): P, N = yan(-1.2 - i * .16, .52, sg); P and A.parca('panjur', pl, P, N, X, .09, own=tf)
            for i in range(14): P, N = yan(5.9 - i * .30, .02 - i * .012, sg); P and A.parca('mandal', pl, P, N, X, .06, own=tf)


def yaz(A, p, lib, OUT, W):
    id = A.id; blob = bytearray(); C = []; tot = 0; carp = {}; spec = p.spec
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    carp['pr_' + id] = max(1, len(spec['prop'])); carp['fn_' + id] = max(1, len(spec.get('fan', []))); hc = max(1.6, spec['len'] / 9)
    def huc(node, Q): return (int(math.floor(Q[0] / hc)), int(math.floor(Q[1] / hc + .5))) if node == 'pl_' + id else 0
    kiy = min(p.v['F'], key=lambda f: 0)
    for node, L in A.N.items():
        G = {}
        for q in L: G.setdefault(huc(node, q), []).append(q)
        for h, q in sorted(G.items(), key=str):
            a = np.array(q, 'f8'); a = a[np.argsort(a[:, 7], kind='stable')]; P = a[:, :3]; lo, hi = P.min(0), P.max(0); s = np.maximum((hi - lo) / 65535, 1e-9); n = [int((a[:, 7] <= l).sum()) for l in (0, 1, 2)]
            nr = a[:, 3:6] / np.linalg.norm(a[:, 3:6], axis=1)[:, None]; u8 = np.concatenate([np.clip(np.rint(nr * 127), -127, 127).astype('i1'), a[:, 6:7].astype('i1')], 1)
            C.append([node, n, put(np.rint((P - lo) / s).astype('u2')), put(u8), [round(float(x), 5) for x in lo], [float('%.6g' % x) for x in s]]); tot += len(q) * carp.get(node, 1)
    K = kitaplik(lib)
    if W: K['cerceve'] = cerceve(W[0][4], W[0][5], 0, 1)
    ad = sorted({q[1] for q in A.par}); G = {}; R = []; pt = 0; ut = 0
    for q in A.par: G.setdefault((q[0], q[7], huc(q[0], q[2])), []).append(q)
    for (node, bk, h), L in sorted(G.items(), key=str):
        f = np.array([[*q[2], *q[3], *q[4], q[5], q[6]] for q in L], 'f4'); t = np.array([ad.index(q[1]) for q in L], 'u1'); R.append([node, bk, len(L), put(f), put(t)]); m = carp.get(node, 1); pt += len(L) * m; ut += sum(len(K[q[1]]['v']) // 9 for q in L) * m
    D = dict(v=1, id=id, t=[[t, d] for t, d in TUR], c=C, k=[dict(K[a], n=a) for a in ad], p=R, say=dict(percin=tot, parca=pt, ucgen=ut), b=base64.b64encode(bytes(blob)).decode())
    f = os.path.join(OUT, 'ayrinti-%s.json' % id); json.dump(D, open(f, 'w'), separators=(',', ':'))
    spec['ay'] = [tot, pt, ut]; print(id, 'perçin', tot, 'parça', pt, 'üçgen', ut, 'atılan', A.atilan, A.ne, os.path.getsize(f) // 1024, 'KB', A.say); return D


def yapi_spec(p):   # gölgelendiricinin kullandığı yapı çizgileri
    id = p.v['id']; Y = YAPI[id]; r = lambda v: round(v, 4); K = p.kan
    ky = lambda k: dict(st=[[r(y + (k['off'][2] if k['vert'] else 0)), r(x), r(c)] for y, x, c, z in k['st']], hc=k['hc'])
    ver = next(k for k in K if k['vert']); yat = next(k for k in K[1:] if not k['vert'])
    return dict(fr=Y['fr'], jn=Y['jn'], lon=Y['lon'], ax=govde_ek(p.v['F']), sp=Y['sp'], rp=Y['rp'], hsp=Y['hsp'], hrp=Y['hrp'], kw=ky(K[0]), kh=ky(yat), kv=ky(ver), kap=[list(k[:6]) for k in KAP[id]], nc=[[r(q[1]), r(q[2]), r(q[3]), r(q[4]), r(q[5]), q[9]] for q in p.nas if q[0] == 'nc'])
