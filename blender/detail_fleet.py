"""Non-destructive close-up airframe kit. Run bake_fleet.py first, then
blender -b -t 2 --factory-startup --python-exit-code 1 --python blender/detail_fleet.py
Space is Three.js local XYZ in metres, including pivot-relative rotor hardware.
"""
import bpy
import math
import sys
import json
import struct
import tempfile
from pathlib import Path
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from math import sin, cos, tau, pi
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fleet_data import planes, combine, ROOT, np

OUT = ROOT / 'airframe'
OUT.mkdir(exist_ok=True)
X, Y, Z = [V(a) for a in [(1,0,0),(0,1,0),(0,0,1)]]
RUBBER, CARBON, TITAN, STEEL, BRIGHT = 0x18212a, 0x343e45, 0x687585, 0xa6b3bb, 0xe5ebed
RED, GOLD, BRASS, WALK, HEAT = 0xce3732, 0xf4b52d, 0xa88451, 0x42484d, 0x6e594c
# Root of the walk, spanwise fraction of the fuel port, position and size
# of dorsal radio mast or SATCOM housing. Each profile fits that aircraft.
FIT = {
    'c172': (.74,.33,-1.83,.27), 'hurkus': (.79,.33,-3.33,.31),
    'b350': (1.04,.50,1.68,.31), 'g650': (2.05,.52,5.3,.51),
    'b738': (3.2,.45,-5.8,1.07), 'b744': (5.0,.54,-6.5,1.26),
    'a380': (5.2,.56,-8.9,1.42), 'f16': (1.66,.56,.86,.16),
    'kaan': (2.52,.59,.9,.135), 'hurjet': (1.35,.53,-.22,.22),
    'p51': (.68,.29,-2.66,.42), 'spit': (.65,.30,-2.32,.48),
    'bf109': (.63,.32,-2.07,.44), 'yak3': (.64,.35,-2.18,.4),
    'a6m': (.76,.30,-2.43,.53), 'mig15': (1.04,.31,.31,.33),
    'f86': (1.02,.36,.05,.27), 'hunter': (1.48,.42,1.04,.26),
    'f104': (.95,.47,3.65,.25), 'mig21': (1.13,.51,1.13,.3),
    'f4': (1.85,.52,.19,.26), 'f15': (2.46,.56,1.44,.23),
    'mig29': (2.01,.53,1.37,.23), 'su27': (2.63,.52,1.75,.21),
    'typh': (1.8,.55,.83,.23),
}
VINTAGE = {'p51','spit','bf109','yak3','a6m'}
LARGE = {'a380','b744','b738','g650'}
GA = {'c172','hurkus','b350'}
class Batch:
    def __init__(self):
        self.p, self.col, self.f = [], [], []

    def grid(self, rings, col, wrap=True):
        start, n = len(self.p), len(rings[0])
        for j,row in enumerate(rings):
            for i,v in enumerate(row):
                self.p.append(tuple(v))
                self.col.append((col>>16,(col>>8)&255,col&255))
                if j and (i or wrap):
                    b = start+j*n+i
                    a = b-1 if i else b+n-1
                    self.f.append((a-n,b-n,b,a))

    def profile(self, start, axis, sections, col, count=10, scale=1):
        axis = axis.normalized()
        u = axis.cross(Z if abs(axis.z)<.95 else Y).normalized()
        v = axis.cross(u)*scale
        directions = [u*cos(tau*k/count)+v*sin(tau*k/count) for k in range(count)]
        self.grid([[start+axis*x+d*r for d in directions] for x,r in sections],col)

    def rod(self,a,b,r,c,n=8,r2=None):
        l = (b-a).length
        if l < 1.e-6: return
        r2 = r if r2 is None else r2
        self.profile(a,b-a,[(0,.0001),(0,r), (l,r2),(l,.0001)],c,n)

    def disc(self,a,d,r,h,c,n=16):
        self.profile(a,d,[(0,r*.99),(h*.78,r),(h,r*.91),(h,.0002)],c,n)

    def ellipsoid(self, center, dims, c, count=16):
        x,y,z = dims
        def ring(t):
            return [center+V((x*sin(t),y*cos(t)*cos(a*tau/count),z*cos(t)*sin(a*tau/count))) for a in range(count)]
        self.grid([ring((k/10-.5)*(pi-.0005)) for k in range(11)],c)

    def encode(self, label, data):
        mesh = bpy.data.meshes.new(label)
        mesh.from_pydata(self.p,[],self.f)
        mesh.update()
        mesh.calc_loop_triangles()
        normal = np.empty(3*len(self.p),dtype='f')
        mesh.vertices.foreach_get('normal',normal)
        tris = np.empty(3*len(mesh.loop_triangles),dtype='i')
        mesh.loop_triangles.foreach_get('vertices',tris)
        bpy.data.meshes.remove(mesh)
        assert len(self.p) < 65535, label
        xyz = np.array(self.p)
        scale = np.maximum(.001,np.max(abs(xyz),axis=0))/32766
        # 12 bytes/vertex. Keep all streams aligned, use u16 indices.
        data.extend(bytes(-len(data)%4))
        offset = len(data)
        data.extend(np.rint(xyz/scale).astype('<i2').tobytes())
        data.extend(np.rint(normal*127).astype('i1').tobytes())
        data.extend(np.array(self.col,dtype='u1').tobytes())
        data.extend(tris.astype('<u2').tobytes())
        return [label,offset,len(self.p),len(tris),list(scale)]

def tree(parts):
    v,t = combine(parts)
    return BVHTree.FromPolygons(v.tolist(),t.tolist(),all_triangles=True)

def hit(bvh, origin, direction=-Y):
    p,n,_,_ = bvh.ray_cast(origin,direction)
    if p is None: return None
    if n.dot(direction)>0: n = -n
    return p,n

def cap(B,p,n,r,color=STEEL,bolts=6):
    # Double lip, gasket, quarter-turn handle and keepers.
    B.disc(p-n*.11*r,n,r,.15*r,RUBBER,24)
    B.disc(p,n,r*.92,.068*r,color,24)
    B.disc(p+n*.064*r,n,r*.58,.032*r,CARBON,16)
    v = n.cross(X).normalized()*r
    u = v.cross(n)
    q = p+n*.101*r
    B.rod(q-u*.39,q+u*.39,.075*r,BRIGHT)
    for k in range(bolts):
        a = tau*k/bolts
        B.disc(p+n*.06*r+.755*(u*cos(a)+v*sin(a)),n,r*.065,r*.037,BRIGHT,6)

def blade(B,p,h,c=STEEL):
    B.ellipsoid(p,(h*.59,h*.10,h*.19),CARBON)
    sections = []
    for f,r,w in [(0,.47,.116),(.18,.38,.09),(.9,.21,.044),(.99,.19,.038),(1,.16,.01)]:
        sections.append([p+h*V((r*cos(tau*k/12)-f*.49,f,w*sin(tau*k/12))) for k in range(12)])
    B.grid(sections,c)

def wings(B, wing, spec, code):
    root, fuel, _, _ = FIT[code]
    half = spec['span']/2
    stations = np.array(spec['yp']['kw']['st'])
    def at(z,t):
        x = np.interp(abs(z),stations[:,0],stations[:,1])-t*np.interp(abs(z),stations[:,0],stations[:,2])
        return hit(wing,V((x,25,z)))
    size = min(2.35,max(.76,spec['len']/15))
    def path(points,c,w):
        prev = None
        for z,t in points:
            q = at(z,t)
            if q:
                p = q[0]+q[1]*.0025*size
                if prev is not None and (prev-p).length < 1.65*size:
                    B.rod(prev,p,w*size,c,5)
                prev = p
            else: prev=None

    for side in (-1,1):
        # Surface-conforming anti-skid strip with raised edge seals.
        pad = code in VINTAGE or code in ('hurkus','b350')
        width = .28 if pad else .19*size
        rows = []
        if pad and (side<0 or code in ('a6m','spit','b350')):
            for t in np.linspace(.21,.715,16):
                q = [at(side*z,t) for z in np.linspace(root,root+width,5)]
                if all(q): rows.append([p+n*.0035 for p,n in q])
            if len(rows)>1: B.grid(rows,WALK,False)
        if code!='c172':
            for z in ([root,root+width] if len(rows)>1 else [root]):
                path([(side*z,t) for t in np.linspace(.18,.67,13)],CARBON,.005)
        if code in LARGE:
            for t in (.24,.565):
                path([(z*side,t) for z in np.linspace(root,.84*half,28)],CARBON,.005)
            path([(.84*half*side,t) for t in np.linspace(.24,.565,7)],CARBON,.005)
        for u,t,r in [(fuel,.32,.102),(.74,.38,.061)]:
            q = at(u*side*half,t)
            if q: cap(B,*q,r*size,RED if code in GA and u==fuel else STEEL)
        # Full-height chordwise fences on early swept wings.
        for u in {'mig15':(.47,.72),'hunter':(.66,),'mig21':(.68,),'f86':(.66,)}.get(code,()):
            rows = []
            for t in np.linspace(.012,.65,24):
                q = at(u*side*half,t)
                if q:
                    p,n = q
                    high = (.013+.095*sin(pi*(t/.68))**.44)
                    rows.append([p-Z*.007,p+Y*high-Z*.004,p+Y*high+Z*.004,p+Z*.007])
            if len(rows)>1: B.grid(rows,TITAN)
        if code in VINTAGE or code in ('c172','hurkus','mig15','f86','hunter'):
            if side<0:
                # Bent pitot with an insulated mount beneath the port wing.
                z = -.806*half
                q = at(z,.072)
                if q:
                    p = q[0]-Y*.07
                    a = p+X*.04-Y*.18
                    B.rod(p,a,.022,STEEL)
                    B.rod(a-X*.045,a+X*.22,.025,CARBON,10,.015)
                    B.rod(a+X*.22,a+X*.42,.012,BRIGHT,8,.007)


def spine(B,body,code,s):
    _,_,x,h = FIT[code]
    loc = hit(body,V((x,30,0)))
    if loc:
        p,n = loc
        if code in LARGE:
            # Blended radome and lower flange.
            B.ellipsoid(p,(h*1.24,h*.106,h*.58),TITAN)
            B.ellipsoid(p+Y*h*.042,(h*1.23,h*.32,h*.565),BRIGHT)
            q = hit(body,V((s['eye'][0]*.66,30,0)))
            if q: blade(B,q[0],h*.47,BRIGHT)
        elif code in VINTAGE:
            a = p+Y*h-X*h*.14
            b,y,l = s['yp']['kv']['st'][-1]
            tip = V((y-l*.21,b-.035,0))
            B.rod(p-Y*.018,a,.037,CARBON,9,.012)
            B.rod(a,a-Y*.042,.016,BRASS)
            B.rod(a,tip,.004,CARBON,5)
            B.rod(a.lerp(tip,.82),a.lerp(tip,.86),.012,BRIGHT)
        else:
            blade(B,p,h,BRIGHT if code in GA else TITAN)
    # Static ports and pitot heads, sorted by side and height.
    size = min(1.65,max(.7,s['len']*.063))
    eye = s['eye']
    for side in (-1,1):
        def wall(a,b):
            return hit(body,V((a,b,side*28)),-Z*side)
        if code in VINTAGE:
            # Cowling fasteners and cooling slots beneath the exhaust line.
            for i in range(9):
                q = wall(.45+i*.133,-.146)
                if q:
                    p,n = q
                    B.disc(p-n*.003,n,.019,.008,TITAN,9)
                    B.rod(p-X*.009+n*.006,p+X*.009+n*.006,.003,CARBON,5)
            q = wall(1.57,-.258)
            if q: cap(B,*q,.063,HEAT)
            continue
        h = eye[2]-.82*size if code not in LARGE else {'a380':-.08,'b744':1.32,'b738':-.2,'g650':-.21}[code]
        q = wall(eye[0]+size*.33,h)
        if q:
            p,n = q
            cap(B,p,n,.051*size,TITAN,4)
            if code not in GA:
                a = p+size*(n*.15+X*.068)
                B.rod(p,a,size*.035,STEEL,8,size*.02)
                B.rod(a-X*.032,a+X*(.19*size),size*.024,CARBON,9,.013*size)
                B.rod(a+X*.19*size,a+X*.25*size,.012*size,BRIGHT)
        if code not in LARGE:
            for j in range(5):
                q = wall(eye[0]-.37*size-j*.092*size,h-.046*size)
                if q:
                    p,n = q
                    v = (Y-n*n.y).normalized()*.055*size+X*.017
                    B.rod(p-v,p+v,.016*size,CARBON,6)
                    B.rod(p-v+X*.015,p+v+X*.015,.006*size,STEEL,5)
        else:
            for j in range(3):
                q = wall(eye[0]-size*(.24+.122*j),h+.04*j)
                if q: B.disc(*q,.038,.012,BRASS)
    if code in LARGE:
        # Shear strip on the nose radome, aligned to the local curvature.
        for k in range(6):
            d = Z*cos(k*tau/6)+Y*sin(k*tau/6)
            p0=None
            for f in np.linspace(.14,1.02,14):
                q=hit(body,V((55,{'g650':-.48,'b738':-.46,'b744':-.68,'a380':-.62}[code],0))+d*size*f,-X)
                if not q or q[0].x<eye[0]+.55: break
                p = q[0]+q[1]*.004
                if p0 is not None and (p-p0).length<.62:
                    B.rod(p0,p,.008,STEEL,5)
                p0=p

def heli(B,H,T,body,code,s):
    # All links are in rotating blade space. The swashplate follows the disk.
    r = {'r44':.13,'gokbey':.30,'atak':.27}[code]
    nb = s['rotor'][4]
    low = -.19 if code=='r44' else -.215
    for h,radius,c in [(low,r*.77,STEEL),(low+.033,r*.68,CARBON),(low+.057,r*.61,BRIGHT)]:
        H.rod(Y*h,Y*(h+.026),radius,c,24)
    H.disc(Y*.06,Y,r*.53,.059,TITAN)
    for k in range(nb):
        a = k*tau/nb
        u,v = V((cos(a),0,-sin(a))),V((sin(a),0,cos(a)))
        pivot = (u*1.43-v*.5)*r
        mount = (.51*u-.48*v)*r+Y*(low+.029)
        H.rod(u*r*1.43,pivot,.024,STEEL)
        H.rod(mount,pivot,.016,BRIGHT)
        H.rod(mount,mount.lerp(pivot,.51),.025,CARBON)
        H.rod(pivot-Y*.028,pivot+Y*.033,.032,BRASS,6)
        H.rod(u*r*1.59-Y*.048,u*r*1.59+Y*.075,.037,TITAN,8)
        H.disc(u*r*1.59+Y*.076,Y,.031,.014,BRIGHT,6)
        H.rod(u*r*1.84,u*r*1.94,.051,RED if k==0 else GOLD)
    # Tail spider, individual pitch bearings.
    n = s['tail'][4]
    for k in range(n):
        d = Y*cos(k*tau/n)+X*sin(k*tau/n)
        T.rod(d*.05,d*.167,.026,STEEL)
        T.rod(d*.137-Z*.036,d*.137+Z*.036,.019,BRASS,6)
    # Door latches, stepped cabin rail, rubber tread, equipment hatch.
    x0,x1,height,handles = {'r44':(-.39,1.13,-.657,[.34,-.38]),
        'gokbey':(-1.24,2.96,-.975,[2.54,1.55,-.64]),
        'atak':(1.27,3.1,-.38,[1.31,2.58])}[code]
    for sg in (-1,1):
        def side(x,y): return hit(body,V((x,y,sg*7)),-sg*Z)
        for x in handles:
            q=side(x,-.24 if code!='atak' else .1)
            if q:
                p,n=q
                a,b=p+n*.033,p+n*.033+X*.14
                B.rod(p-n*.009,a,.018,TITAN)
                B.rod(a,b,.019,BRIGHT)
                B.rod(b,b-n*.062,.016,CARBON)
        if code!='atak':
            offset = .78 if code=='r44' else 1.25
            a,b=V((x0,height-.065,sg*offset)),V((x1,height-.065,sg*offset))
            B.rod(a,b,.036,CARBON,12)
            for f in [0,.43,1]:
                p=a.lerp(b,f)
                q=side(p.x,height+.11)
                if q: B.rod(q[0],p,.023,TITAN)
                B.rod(p-X*.033,p+X*.033,.039,STEEL)
        q=side({'atak':-1.63,'gokbey':-1.86,'r44':-.6}[code],.1)
        if q: cap(B,*q,.095 if code!='r44' else .064,RED)
    q=hit(body,V(({'atak':-3.28,'gokbey':-3.96,'r44':-2.18}[code],9,0)))
    if q: blade(B,q[0],.22 if code=='r44' else .32)
    if code=='r44':
        for sg in [-1,1]:
            a = V((-4.2,.14,sg*.035))
            b = V((-5.84,-.31,sg*.01))
            B.rod(a,b,.014,STEEL)
    else:
        # Starboard mirror on triangulated support.
        for sg in (-1,1):
            q=side(3.35 if code=='gokbey' else 2.93,-.17)
            if not q: continue
            p,n=q
            a=p+Z*sg*.245+X*.085+Y*.15
            B.rod(p,a,.014,STEEL)
            B.rod(p-X*.095-n*.064,a,.011,CARBON)
            B.ellipsoid(a,(.042,.105,.071),RUBBER)
            B.ellipsoid(a-X*.021,(.029,.094,.058),STEEL)

def build(code,s,parts):
    body = tree(a for a in parts if a[0]=='pl_'+code and a[2]=='paint')
    B = Batch()
    groups = {'body':B}
    if s.get('rotor'):
        groups['hub'],groups['tail'] = H,T = Batch(),Batch()
        heli(B,H,T,body,code,s)
    else:
        wing = tree(a for a in parts if a[0]=='pl_'+code and a[2]=='pw')
        wings(B,wing,s,code)
        spine(B,body,code,s)
    data = bytearray()
    ao = []
    with np.load(Path(tempfile.gettempdir())/('fleet_'+code+'.npz')) as pack:
        for key,a in pack.items():
            name,i = key.split(':')
            ao.append([name,int(i),len(data),len(a)])
            data.extend(a.tobytes())
    detail = [b.encode(label,data) for label,b in groups.items()]
    meta = json.dumps(dict(id=code,ao=ao,parts=detail),separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    (OUT/(code+'.bin')).write_bytes(struct.pack('<I',len(meta))+meta+data)
    print(code,sum(row[3]//3 for row in detail),len(data),flush=True)

for code,spec,parts in planes():
    build(code,spec,parts)
