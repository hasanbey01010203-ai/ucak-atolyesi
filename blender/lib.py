# Kıyamet Yolu — Blender yardımcıları (bpy 5.x, başsız çalışır)
# Birimler: metre. Oyun pikseli -> metre: /30. Oyunda y aşağı; Blender'da Z yukarı.
import bpy, bmesh, math, json, os
from mathutils import Vector, Matrix

PX = 1.0 / 30.0
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'models')
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)


def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), 1.0)


_MATS = {}


def mat(name, color='#808080', metal=0.0, rough=0.5, emit=None, emit_k=1.0, alpha=1.0, coat=0.0):
    """Adlandırılmış PBR malzeme. Aynı ad tekrar istenirse aynısı döner (oyun tarafında ada göre boyanır)."""
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = hex2rgb(color)
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Roughness'].default_value = rough
    if coat and 'Coat Weight' in bs.inputs:
        bs.inputs['Coat Weight'].default_value = coat
    if emit:
        bs.inputs['Emission Color'].default_value = hex2rgb(emit)
        bs.inputs['Emission Strength'].default_value = emit_k
    if alpha < 1:
        bs.inputs['Alpha'].default_value = alpha
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    m.diffuse_color = hex2rgb(color)
    _MATS[name] = m
    return m


def std_mats():
    return dict(
        paint=mat('paint', '#4f9890', 0.35, 0.32, coat=1.0),
        paint2=mat('paint2', '#356b66', 0.3, 0.4),
        stripe=mat('stripe', '#c4432b', 0.3, 0.35),
        trim=mat('trim', '#2a2421', 0.1, 0.7),
        dark=mat('dark', '#151312', 0.0, 0.85),
        glass=mat('glass', '#1d2b2b', 0.2, 0.06),
        chrome=mat('chrome', '#d8d6d2', 1.0, 0.16),
        steel=mat('steel', '#7a7c80', 0.85, 0.42),
        rubber=mat('rubber', '#1b1a19', 0.0, 0.88),
        rim=mat('rim', '#8f877b', 0.9, 0.3),
        head=mat('light_head', '#fff3d0', 0.0, 0.2, emit='#fff1c8', emit_k=3.0),
        tail=mat('light_tail', '#b0221a', 0.0, 0.3, emit='#ff2a18', emit_k=2.0),
        amber=mat('light_amber', '#ff9a2a', 0.0, 0.3, emit='#ff8a20', emit_k=1.5),
        rust=mat('rust', '#9a5534', 0.2, 0.9),
        olive=mat('olive', '#3d4229', 0.1, 0.75),
        red=mat('redpaint', '#a83a2a', 0.2, 0.5),
        cream=mat('cream', '#e8e2d2', 0.1, 0.55),
        wood=mat('wood', '#7a5434', 0.0, 0.85),
    )


def obj_from_bm(bm, name, material=None, coll=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    if material is not None:
        me.materials.append(material)
    return ob


def set_mat(ob, material):
    ob.data.materials.clear()
    ob.data.materials.append(material)
    return ob


def shade_smooth(ob, angle=35):
    for p in ob.data.polygons:
        p.use_smooth = True
    try:
        mod = ob.modifiers.new('ss', 'SMOOTH_BY_ANGLE')
    except Exception:
        mod = None
    if mod is None:
        try:
            ob.data.set_sharp_from_angle(angle=math.radians(angle))
        except Exception:
            pass
    else:
        try:
            mod['Input_1'] = math.radians(angle)
        except Exception:
            pass
    return ob


def sharp_auto(ob, angle=35):
    for p in ob.data.polygons:
        p.use_smooth = True
    try:
        ob.data.set_sharp_from_angle(angle=math.radians(angle))
    except Exception:
        pass
    return ob


def bevel(ob, width=0.03, seg=3, limit=40, apply=True):
    m = ob.modifiers.new('bev', 'BEVEL')
    m.width = width
    m.segments = seg
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(limit)
    m.harden_normals = False
    if apply:
        apply_mods(ob)
    return ob


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    if len(me.materials) == 0:
        for m in old.materials:
            me.materials.append(m)
    return ob


def boolean(ob, cutter, op='DIFFERENCE', transfer=False):
    m = ob.modifiers.new('bool', 'BOOLEAN')
    m.operation = op
    m.object = cutter
    m.solver = 'EXACT'
    if transfer:
        try:
            m.material_mode = 'TRANSFER'
        except Exception:
            pass
    apply_mods(ob)
    bpy.data.objects.remove(cutter, do_unlink=True)
    return ob


def poly_area(P):
    a = 0
    for i in range(len(P)):
        x0, y0 = P[i]
        x1, y1 = P[(i + 1) % len(P)]
        a += x0 * y1 - x1 * y0
    return a / 2


def clean_poly(P, eps=1e-4):
    out = []
    for p in P:
        if not out or (abs(p[0] - out[-1][0]) > eps or abs(p[1] - out[-1][1]) > eps):
            out.append(p)
    if len(out) > 2 and abs(out[0][0] - out[-1][0]) < eps and abs(out[0][1] - out[-1][1]) < eps:
        out.pop()
    return out


def clip_half(P, axis, val, keep_greater):
    """Sutherland–Hodgman: çokgeni bir yarı düzleme kırp."""
    out = []
    n = len(P)
    inside = lambda p: (p[axis] >= val) if keep_greater else (p[axis] <= val)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]
        ia, ib = inside(a), inside(b)
        if ia:
            out.append(a)
        if ia != ib:
            t = (val - a[axis]) / (b[axis] - a[axis])
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return clean_poly(out)


def clip_rect(P, x0, x1, y0, y1):
    P = clip_half(P, 0, x0, True)
    if len(P) < 3: return P
    P = clip_half(P, 0, x1, False)
    if len(P) < 3: return P
    P = clip_half(P, 1, y0, True)
    if len(P) < 3: return P
    return clip_half(P, 1, y1, False)


def inset_poly(P, d):
    """Basit içe öteleme (dışbükeye yakın çokgenler için)."""
    n = len(P)
    ccw = poly_area(P) > 0
    out = []
    for i in range(n):
        p0, p1, p2 = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % n])
        e0 = (p1 - p0).normalized(); e1 = (p2 - p1).normalized()
        n0 = Vector((-e0.y, e0.x)) if ccw else Vector((e0.y, -e0.x))
        n1 = Vector((-e1.y, e1.x)) if ccw else Vector((e1.y, -e1.x))
        nm = (n0 + n1)
        if nm.length < 1e-6:
            nm = n0
        nm.normalize()
        cs = max(0.35, nm.dot(n0))
        q = p1 + nm * (d / cs)
        out.append((q.x, q.y))
    return out


def extrude_xz(P, y0, y1, name, material=None, cap=True):
    """XZ düzlemindeki çokgeni (x, z) Y boyunca y0..y1 aralığına uzat."""
    bm = bmesh.new()
    P = clean_poly(P)
    if poly_area(P) < 0:
        P = P[::-1]
    a = [bm.verts.new((x, y0, z)) for x, z in P]
    b = [bm.verts.new((x, y1, z)) for x, z in P]
    n = len(P)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap:
        try:
            fa = bm.faces.new(a[::-1] if True else a)
            fb = bm.faces.new(b)
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # içbükey kapakları üçgenle (glTF uyumu)
    ngons = [f for f in bm.faces if len(f.verts) > 4]
    if ngons:
        bmesh.ops.triangulate(bm, faces=ngons, quad_method='BEAUTY', ngon_method='EAR_CLIP')
    return obj_from_bm(bm, name, material)


def box(name, cx, cy, cz, sx, sy, sz, material=None, bev=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((cx + v.co.x * sx, cy + v.co.y * sy, cz + v.co.z * sz))
    ob = obj_from_bm(bm, name, material)
    if bev > 0:
        bevel(ob, bev, 2, 60)
    return ob


def cyl(name, r1, r2, depth, seg=24, material=None, loc=(0, 0, 0), rot=(0, 0, 0), cap=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    M = Matrix.Translation(loc) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return obj_from_bm(bm, name, material)


def sphere(name, r, loc=(0, 0, 0), scale=(1, 1, 1), seg=24, rings=12, material=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for v in bm.verts:
        v.co = Vector((loc[0] + v.co.x * scale[0], loc[1] + v.co.y * scale[1], loc[2] + v.co.z * scale[2]))
    ob = obj_from_bm(bm, name, material)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def lathe(name, prof, seg=32, material=None, axis='X', smooth=True):
    """prof: [(eksen_konumu, yarıçap)] — ekseni etrafında döndür. Varsayılan eksen X."""
    bm = bmesh.new()
    rings = []
    for (a, r) in prof:
        ring = []
        for k in range(seg):
            t = 2 * math.pi * k / seg
            if axis == 'X':
                co = (a, r * math.cos(t), r * math.sin(t))
            elif axis == 'Y':
                co = (r * math.cos(t), a, r * math.sin(t))
            else:
                co = (r * math.cos(t), r * math.sin(t), a)
            ring.append(bm.verts.new(co) if r > 1e-6 or k == 0 else ring[0])
        rings.append(ring)
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        for k in range(seg):
            q = [A[k], A[(k + 1) % seg], B[(k + 1) % seg], B[k]]
            uq = []
            for v in q:
                if v not in uq: uq.append(v)
            if len(uq) >= 3:
                try: bm.faces.new(uq)
                except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm(bm, name, material)
    if smooth:
        sharp_auto(ob, 40)
    return ob


def loft(name, sections, material=None, close_ends=True):
    """sections: her biri aynı sayıda (x,y,z) nokta içeren kapalı halkalar."""
    bm = bmesh.new()
    rings = [[bm.verts.new(p) for p in s] for s in sections]
    n = len(sections[0])
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        for k in range(n):
            try: bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]))
            except ValueError: pass
    if close_ends:
        for R in (rings[0], rings[-1]):
            c = Vector((0, 0, 0))
            for v in R: c += v.co
            c /= len(R)
            cv = bm.verts.new(c)
            for k in range(n):
                try: bm.faces.new((R[k], R[(k + 1) % n], cv))
                except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = obj_from_bm(bm, name, material)
    sharp_auto(ob, 50)
    return ob


def airfoil_wing(name, root_x, root_c, tip_x, tip_c, span, z0=0.0, dihedral=0.0, thick=0.12, material=None, mirror=True, seg=10, y0=0.0):
    """Kanat: kök (y=y0) ve uç (y=span) arasında, x hücum kenarı, c veter. Simetrik ise iki taraf."""
    def foil(c):
        pts = []
        for i in range(seg + 1):
            t = i / seg
            xx = (1 - math.cos(t * math.pi)) / 2
            yt = 5 * thick * (0.2969 * math.sqrt(xx) - 0.126 * xx - 0.3516 * xx ** 2 + 0.2843 * xx ** 3 - 0.1036 * xx ** 4)
            pts.append((xx, yt))
        top = [(1 - p[0], p[1]) for p in pts]  # firar -> hücum
        bot = [(p[0], -p[1]) for p in pts[1:-1]]
        return [(-(x) * c, z * c) for x, z in (top + [(0, 0)] + [(1 - (1 - p[0]), p[1]) for p in bot])]
    secs = []
    sides = [1, -1] if mirror else [1]
    objs = []
    for s in sides:
        S = []
        for (yy, lx, c) in ((y0, root_x, root_c), (span, tip_x, tip_c)):
            f = foil(c)
            zz = z0 + (yy - y0) * math.tan(dihedral)
            S.append([(lx + fx, s * yy, zz + fz) for fx, fz in f])
        ob = loft(name + ('_L' if s > 0 else '_R'), S if s > 0 else S, material)
        objs.append(ob)
    return objs


def join(objs, name):
    objs = [o for o in objs if o is not None]
    if not objs:
        return None
    for o in objs:
        if o.modifiers:
            apply_mods(o)
    ctx = bpy.context
    for o in ctx.scene.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    ctx.view_layer.objects.active = objs[0]
    with ctx.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
        bpy.ops.object.join()
    ob = objs[0]
    ob.name = name
    ob.data.name = name
    return ob


def parent(child, par):
    child.parent = par
    return child


def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    bpy.context.scene.collection.objects.link(e)
    return e


def move(ob, dx=0, dy=0, dz=0):
    for v in ob.data.vertices:
        v.co.x += dx; v.co.y += dy; v.co.z += dz
    return ob


def xform(ob, M):
    ob.data.transform(M)
    return ob


def export(path, objs=None):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    if objs:
        for o in objs:
            o.select_set(True)
            for ch in o.children_recursive:
                ch.select_set(True)
    kw = dict(filepath=path, export_format='GLB', use_selection=bool(objs), export_apply=True,
              export_yup=True, export_texcoords=False, export_normals=True, export_materials='EXPORT',
              export_cameras=False, export_lights=False, export_extras=False, export_animations=False)
    try:
        bpy.ops.export_scene.gltf(**kw)
    except TypeError:
        kw.pop('export_texcoords', None)
        bpy.ops.export_scene.gltf(**kw)
    print('->', path, os.path.getsize(path) // 1024, 'KB')


def foil_pts(c, thick=0.12, seg=9, camber=0.0):
    """Hücum kenarı x=0, firar kenarı x=-c. Üst yüzey firar->hücum, alt yüzey hücum->firar."""
    up, lo = [], []
    for i in range(seg + 1):
        t = i / seg
        xx = (1 - math.cos(t * math.pi)) / 2  # 0..1 hücumdan firara
        yt = 5 * thick * (0.2969 * math.sqrt(xx) - 0.126 * xx - 0.3516 * xx ** 2 + 0.2843 * xx ** 3 - 0.1036 * xx ** 4)
        yc = camber * 4 * xx * (1 - xx)
        up.append((-xx * c, (yc + yt) * c))
        lo.append((-xx * c, (yc - yt) * c))
    pts = up[::-1] + lo[1:-1]
    return pts


def wing(name, root_le, root_c, tip_le, tip_c, y0, span, z0=0.0, dihedral=0.0, thick=0.12, material=None,
         mirror=True, camber=0.02, twist=0.0, vertical=False):
    """Kanat yüzeyi. vertical=True ise dikey (dümen) — açıklık +Z yönünde."""
    obs = []
    for s in ((1, -1) if mirror else (1,)):
        secs = []
        for (yy, le, c, tw) in ((y0, root_le, root_c, 0.0), (span, tip_le, tip_c, twist)):
            f = foil_pts(c, thick, 9, camber)
            ring = []
            for fx, fz in f:
                # bükülme (twist) hücum kenarı etrafında
                ca, sa = math.cos(tw), math.sin(tw)
                rx = fx * ca - fz * sa
                rz = fx * sa + fz * ca
                if vertical:
                    ring.append((le + rx, rz * s, z0 + yy))
                else:
                    zz = z0 + (yy - y0) * math.tan(dihedral)
                    ring.append((le + rx, s * yy, zz + rz))
            secs.append(ring)
        obs.append(loft(name + ('L' if s > 0 else 'R'), secs, material))
    return obs


def fuselage(name, hull_m, n=44, exp=2.4, maxhw=None, aspect=0.5, ring=28, material=None, zfn=None):
    """2D gövde çokgeninden (x, z) metre — yuvarlatılmış kesitlerle gövde."""
    xs0 = min(p[0] for p in hull_m); xs1 = max(p[0] for p in hull_m)
    def zr(x):
        zs = []
        P = hull_m
        for i in range(len(P)):
            (a0, b0), (a1, b1) = P[i], P[(i + 1) % len(P)]
            if (a0 - x) * (a1 - x) <= 0 and abs(a1 - a0) > 1e-9:
                t = (x - a0) / (a1 - a0)
                zs.append(b0 + (b1 - b0) * t)
        return (min(zs), max(zs)) if len(zs) >= 2 else None
    secs = []
    for i in range(n + 1):
        t = i / n
        tt = (1 - math.cos(t * math.pi)) / 2
        x = xs0 + (xs1 - xs0) * (0.004 + 0.992 * tt)
        r = zr(x)
        if not r:
            continue
        zb, zt = r
        hh = (zt - zb) / 2
        zc = (zt + zb) / 2
        hw = hh * aspect * 2
        if maxhw:
            hw = min(hw, maxhw(x) if callable(maxhw) else maxhw)
        pts = []
        for k in range(ring):
            a = 2 * math.pi * k / ring
            ca, sa = math.cos(a), math.sin(a)
            yy = hw * math.copysign(abs(ca) ** (2 / exp), ca)
            zz = zc + hh * math.copysign(abs(sa) ** (2 / exp), sa)
            pts.append((x, yy, zz))
        secs.append(pts)
    return loft(name, secs, material)
