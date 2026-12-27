"""Offline cosine-weighted visibility for each paint vertex.
Run OPENBLAS_NUM_THREADS=1 python3 blender/bake_fleet.py with numpy + embreex.
The intermediate .npz files go to the OS temp directory, then run detail_fleet.py.
"""
import tempfile
from pathlib import Path
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
import numpy as np
from fleet_data import planes, combine, PAINT

def bake(spec, parts):
    p, f = combine(a for a in parts if 'glass' not in a[2] and a[2] not in ('lens','glow'))
    scene = EmbreeScene()
    mesh = TriangleMesh(scene, p, f)
    painted = [a for a in parts if a[2] in PAINT]
    v, t = combine(painted)
    n = np.concatenate([a[4] for a in painted])
    n /= np.maximum(np.linalg.norm(n,axis=1,keepdims=True), .001)
    v += n * (.002+spec['len']*.00019)
    weight = np.zeros(len(v),'f')
    occlusion = weight.copy()
    for i in range(84):
        y = (i+.5)/42 - 1
        r = np.sqrt(1-y*y)
        d = np.float32([r*np.cos(i*2.399963),y,r*np.sin(i*2.399963)])
        w = np.maximum(n @ d, 0)
        mask = w > 0
        rays = v[mask]
        dist = scene.run(rays,np.tile(d,(len(rays),1)),query='DISTANCE')
        occlusion[mask] += w[mask]*(1/(1+dist/(spec['len']*.105)))**2
        weight += w
    ao = occlusion/np.maximum(weight,1)
    src,dst = t.ravel(),np.roll(t,1,axis=1).ravel()
    avg = np.bincount(src,ao[dst],len(v))/np.maximum(1,np.bincount(src,minlength=len(v)))
    ao = np.uint8(np.clip((.76*ao+.24*avg)*255,0,255))
    offsets = np.cumsum([len(a[3]) for a in painted])
    return {name+':'+str(i):chunk for (name,i,*_),chunk in zip(painted,np.split(ao,offsets[:-1]))}

for code,spec,parts in planes():
    data = bake(spec,parts)
    np.savez(Path(tempfile.gettempdir())/('fleet_'+code+'.npz'), **data)
    a = np.concatenate(list(data.values()))
    print(code,len(a),a.max(),round(a.mean(),2),flush=True)
