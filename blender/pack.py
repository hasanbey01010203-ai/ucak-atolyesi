# GLB -> tek küçük JSON paketi (int16 konum, int8 normal). Oyun kendi okur; GLTFLoader ve data: adresi gerekmez.
import json, struct, base64, sys, os
import numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
CT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
PL = 'planes' in sys.argv   # python pack.py planes -> uçak paketi
want = {'planes': None} if PL else {'drift': None,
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
            Q = np.rint((P - lo) / s).astype('u2'); Nq = np.clip(np.rint(N * 127), -127, 127).astype('i1')
            K = np.concatenate([Q.astype('i4'), Nq.astype('i4')], 1); U, ix, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
            Q, Nq, I = Q[ix], Nq[ix], inv[I]
            pr.append([m['name'], len(Q), len(I), put(Q), put(Nq), put(I.astype('u2' if len(Q) < 65536 else 'u4')), [round(float(x), 5) for x in lo], [float('%.6g' % x) for x in s]])
        out[nm] = pr
json.dump(dict(v=1, mats=mats, m=out, spec=json.load(open(D + ('/planes-spec.json' if PL else '/drift-spec.json'))), b=base64.b64encode(bytes(blob)).decode()), open(D + ('/planes-pack.json' if PL else '/drift-pack.json'), 'w'), separators=(',', ':'))
print(len(out), 'model', os.path.getsize(D + ('/planes-pack.json' if PL else '/drift-pack.json')) // 1024, 'KB')
