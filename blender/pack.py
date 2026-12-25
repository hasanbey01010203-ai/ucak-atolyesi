# GLB -> tek küçük JSON paketi (int16 konum, int8 normal). Oyun kendi okur; GLTFLoader ve data: adresi gerekmez.
import json, struct, base64, sys, os
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
CT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
AD = next((a for a in ('planes', 'yeni', 'deneme') if a in sys.argv), None); SV = 'svl' if 'svl' in sys.argv else None
if not AD and not SV: AD = next((a for a in sys.argv[1:] if a[:3] == 'sv-'), None)   # python pack.py planes | yeni | sv-p51 | svl -> uçak paketi (svl: bütün savaş uçaklarının sade modelleri tek pakette)
AD = SV or AD; PL = bool(AD)
want = {f[:-4]: None for f in sorted(os.listdir(D)) if f[:4] == 'svl-' and f[-4:] == '.glb'} if SV else {AD: None} if PL else {'drift': None,
        'city': ['city_apt1', 'city_apt2', 'city_apt3', 'city_shop1', 'city_shop2', 'city_tower', 'city_lamp', 'city_barrier', 'city_gas'],
        'world': ['dec_pine', 'dec_rock', 'dec_container_bg', 'dec_crane', 'dec_tank', 'dec_chimney', 'dec_house', 'dec_cabin', 'dec_pipes', 'dec_pole', 'dec_billboard', 'feat_container', 'dec_deadtree', 'radio_tower', 'lodge'],
        'vehicles': ['car_cekici', 'car_pikap', 'wheel']}
blob = bytearray(); mats = {}; out = {}
def put(a):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(a.tobytes()); return o
for f, names in want.items():
    b = open(os.path.join(D, f + '.glb'), 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + jl]); bn = b[28 + jl:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or dt.itemsize * n
        r = np.ndarray((a['count'], n), dt, bn, o, (st, dt.itemsize)); return np.array(r)
    for nd in g['nodes']:
        nm = nd.get('name', '')
        if 'mesh' not in nd or (names and nm not in names): continue
        pr = []
        for p in g['meshes'][nd['mesh']]['primitives']:
            P = acc(p['attributes']['POSITION']).astype('f4'); N = acc(p['attributes']['NORMAL']); I = acc(p['indices']).ravel()
            m = g['materials'][p['material']]; q = m.get('pbrMetallicRoughness', {})
            mats[m['name']] = [[round(x, 4) for x in q.get('baseColorFactor', [1, 1, 1, 1])[:3]], round(q.get('metallicFactor', 1), 2), round(q.get('roughnessFactor', 1), 2), [round(x, 3) for x in m.get('emissiveFactor', [0, 0, 0])]]
            lo, hi = P.min(0), P.max(0); s = np.maximum((hi - lo) / 65535, 1e-9)
            Q = np.rint((P - lo) / s).astype('u2'); Nq = np.clip(np.rint(N * 127), -127, 127).astype('i1') if not PL else np.clip(np.rint(N * 42) * 3, -127, 127).astype('i1')   # uçaklarda biraz kaba normal: köşeler birleşir
            K = np.concatenate([Q.astype('i4'), Nq.astype('i4')], 1); U, ix, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
            Q, Nq, I = Q[ix], Nq[ix], inv[I]
            if PL:   # köşeler ilk kullanım sırasında; dizin = şimdiye dek en yüksek - kendisi, 1-3 baytlık sayı
                u, fi = np.unique(I, return_index=True); od = u[np.argsort(fi)]; yer = np.empty(len(Q), 'i8'); yer[od] = np.arange(len(od)); Q, Nq, I = Q[od], Nq[od], yer[I]; hi_ = -1; vb = bytearray()
                for i in I.tolist():
                    d = hi_ + 1 - i; hi_ = max(hi_, i)
                    while d > 127: vb.append(d & 127 | 128); d >>= 7
                    vb.append(d)
                io = put(np.frombuffer(bytes(vb), 'u1'))
            else: io = put(I.astype('u2' if len(Q) < 65536 else 'u4'))
            pr.append([m['name'], len(Q), len(I), put(Q), put(Nq), io, [round(float(x), 5) for x in lo], [float('%.6g' % x) for x in s]])
        out[nm] = pr
json.dump(dict(v=2 if PL else 1, mats=mats, m=out, spec={k: v for f in want for k, v in json.load(open(D + '/%s-spec.json' % f)).items()} if PL else json.load(open(D + '/drift-spec.json')), b=base64.b64encode(bytes(blob)).decode()), open(D + ('/%s-pack.json' % AD if PL else '/drift-pack.json'), 'w'), separators=(',', ':'))
print(sum(p[1] for q in out.values() for p in q), 'köşe', max(p[1] for q in out.values() for p in q), sum(p[2] for q in out.values() for p in q) // 3, 'üçgen', sum(p[2] for n, q in out.items() if n[:2] in ('lt', 'ln') for p in q) // 3, 'sade'); print(len(out), 'model', os.path.getsize(D + ('/%s-pack.json' % AD if PL else '/drift-pack.json')) // 1024, 'KB')
