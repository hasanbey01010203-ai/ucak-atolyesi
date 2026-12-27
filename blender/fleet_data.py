"""Read the game's quantized mesh packs. All output is in renderer space (+X nose, +Y up)."""
import base64
import json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1] / 'models'
PAINT = {'paint', 'pw', 'pt', 'pn'}

def meshes(m, data, name, origin=(0, 0, 0)):
    for i, (mat, nv, nt, op, on, off, lo, scale) in enumerate(m.get(name, ())):
        p = np.frombuffer(data, '<u2', nv*3, op).reshape(-1,3)
        p = np.float32(p*np.array(scale) + lo + origin)
        n = np.frombuffer(data, 'i1', nv*3, on).reshape(-1,3).astype('f')/127
        indices = []
        high = 0
        for _ in range(nt):
            v = shift = 0
            while data[off] >= 128:
                v |= (data[off] & 127) << shift
                off += 1
                shift += 7
            v |= data[off] << shift
            off += 1
            indices.append(high - v)
            if v == 0:
                high += 1
        assert 0 <= min(indices) <= max(indices) < nv
        yield name, i, mat, p, n, np.array(indices, dtype='i').reshape(-1,3)

def planes():
    for path in [ROOT/'planes-pack.json', ROOT/'yeni-pack.json', *sorted(ROOT.glob('sv-*-pack.json'))]:
        pack = json.loads(path.read_text())
        data = base64.b64decode(pack.pop('b'))
        for code, spec in pack['spec'].items():
            parts = []
            for name in ['pl_'+code, 'nc_'+code, 'dr_'+code, *(s[0] for s in spec['surf'])]:
                parts.extend(meshes(pack['m'], data, name))
            if spec.get('canopy'):
                x,z,y = spec['canopy']
                parts.extend(meshes(pack['m'], data, 'cn_'+code, (x,y,-z)))
            yield code, spec, parts

def combine(parts):
    vs, fs, offset = [], [], 0
    for name, i, mat, p, n, f in parts:
        vs.append(p)
        fs.append(f+offset)
        offset += len(p)
    return np.concatenate(vs), np.concatenate(fs)
