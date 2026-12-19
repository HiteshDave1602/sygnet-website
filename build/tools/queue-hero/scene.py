# Retired 2026-12-15: the dark 3D hero these pictures were made for was replaced by the centred light one (build/queue.mjs), so
# hero-*.webp are kept in this folder and are not published.
# The pictures of that Queue Management hero (hero-*.webp): our own 3D models of the token kiosk and the LED counter
# display from the client's catalogue, rendered with Blender's Cycles. Only needed to change those pictures; the site build never runs it.
#   1. Python 3.13 in a virtual environment outside the project:  pip install bpy==5.3.1 pillow
#   2. node textures.mjs                     the kiosk screen, the token and the logo, from build/devices.mjs
#   3. python scene.py led  led.png  100 200
#      python scene.py wide wide.png 100 96  (about 20 minutes on a laptop; "40 32" in place of "100 96" is a quick draft)
#      python scene.py tall tall.png 100 80
#   4. python web.py                         colour, size and WebP, into this folder
# The .png and .html files this leaves here are working files: delete them afterwards.
import bpy, bmesh, math, sys, os
from mathutils import Vector
MODE, OUT, PCT, SPP = sys.argv[1], os.path.abspath(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
D = os.path.dirname(os.path.abspath(__file__)) + os.sep
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = sc.collection

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def mat(name, color='#808080', rough=.5, metal=0, emit=None, power=0, coat=0, img=None, alpha=False, bump=0, bscale=200, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    b.inputs['Specular IOR Level'].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = lin(emit); b.inputs['Emission Strength'].default_value = power
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(D + img); t.extension = 'EXTEND'
        if power: nt.links.new(t.outputs['Color'], b.inputs['Base Color']) if name == 'paper' else None; nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = power
        else: nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; n.inputs['Detail'].default_value = 6
        c = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'], n.inputs['Vector'])
        u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .05
        nt.links.new(n.outputs['Fac'], u.inputs['Height']); nt.links.new(u.outputs['Normal'], b.inputs['Normal'])
    return m

def obj(name, me, m, parent=None):
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m)
    if parent: o.parent = parent
    return o

def rrect(w, h, r, seg=12):
    p = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg); p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return p

# a slab with rounded corners standing in XZ, its front face at y = front, going back by depth
def slab(name, pts, x, z, front, depth, m, parent, bevel=0):
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x + a, front, z + b)) for a, b in pts])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, depth, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(name, me, m, parent)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 5; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); b.harden_normals = True
    else:
        e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(40)
    return o

def card(name, w, h, x, z, y, m, parent, pts=None):   # a flat picture facing -Y
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    pts = pts or [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]
    f = bm.faces.new([bm.verts.new((x + a, y, z + b)) for a, b in pts])
    for l, (a, b) in zip(f.loops, pts): l[uv].uv = (a / w + .5, b / h + .5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return obj(name, me, m, parent)

def cyl(name, r, h, z, m, r2=None, loc=(0, 0), parent=None, bevel=.04, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=160, radius1=r, radius2=r2 or r, depth=h)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(name, me, m, parent); o.location = (loc[0], loc[1], z + h / 2)
    if rot: o.rotation_euler = rot
    b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); b.harden_normals = True
    return o

def annulus(name, r1, r2, h, z, m, loc, seg=200):
    bm = bmesh.new(); rings = []
    for r, zz in ((r1, 0), (r2, 0), (r2, h), (r1, h)):
        rings.append([bm.verts.new((r * math.cos(2*math.pi*i/seg), r * math.sin(2*math.pi*i/seg), zz)) for i in range(seg)])
    for k in range(4):
        a, b = rings[k], rings[(k + 1) % 4]
        for i in range(seg): bm.faces.new((a[i], a[(i+1) % seg], b[(i+1) % seg], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(name, me, m); o.location = (*loc, z)
    b = o.modifiers.new('b', 'BEVEL'); b.width = .08; b.segments = 3; b.limit_method = 'ANGLE'; b.harden_normals = True
    return o

def light(kind, name, loc, target, power, color, **k):
    l = bpy.data.lights.new(name, kind); l.energy = power; l.color = lin(color)[:3]
    for a, v in k.items(): setattr(l, a, v)
    o = bpy.data.objects.new(name, l); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def empty(name, loc=(0, 0, 0), yaw=0):
    o = bpy.data.objects.new(name, None); col.objects.link(o); o.location = loc; o.rotation_euler = (0, 0, math.radians(yaw)); return o

# ---------------------------------------------------------------- the kiosk: 100 px of the drawing = 1 unit, its centre at x 0, its foot at z 0
def kiosk(root):
    shell = mat('shell', '#dfe4ec', .36, coat=.2)
    black = mat('glass', '#05070c', .12, coat=1)
    slab('body', rrect(3.12, 7.82, .3), 0, 3.91, -.45, .9, shell, root, .07)
    slab('seam', rrect(3.135, 7.835, .3), 0, 3.91, .08, .03, mat('seam', '#3a4356', .6), root)
    slab('bezel', rrect(2.7, 4.74, .14), 0, 5.02, -.485, .1, black, root, .02)
    card('screen', 2.48, 4.52, 0, 5.02, -.4875, mat('screen', '#000000', .25, img='screen.png', power=1.0, spec=.12), root)
    cyl('cam', .05, .03, 0, black, parent=root, rot=(math.pi/2, 0, 0), bevel=.008).location = (0, -.455, 7.58)
    # printer, lower left: a raised frame, a dark mouth, the token coming out of it
    slab('pframe', rrect(1.26, 1.78, .1), -.6, 1.36, -.5, .1, mat('pf', '#b9c2d1', .4), root, .025)
    slab('pmouth', rrect(1.04, .5, .05), -.6, 1.9, -.51, .05, mat('pm', '#10141d', .35), root, .015)
    slab('plip', rrect(.9, .07, .03), -.6, 1.9, -.56, .06, mat('pl', '#05070b', .4), root, .01)
    teeth = [(-.36, .45), (-.36, -.42)] + [(-.36 + .06 * i, -.42 if i % 2 == 0 else -.46) for i in range(1, 12)] + [(.36, -.42), (.36, .45)]
    card('paper', .72, .92, -.6, 1.44, -.6, mat('paper', '#ffffff', .8, img='paper.png', power=.3), root, teeth)
    slab('pline', rrect(1.2, .015, .005), -.6, .84, -.503, .02, mat('pln', '#7c879a', .6), root)
    # scanner, lower right
    slab('scan', rrect(.8, .8, .08), .76, 1.62, -.53, .12, black, root, .025)
    slab('scan2', rrect(.56, .56, .03), .76, 1.62, -.54, .05, mat('sc2', '#8f9aad', .3, .8), root, .01)
    slab('scan3', rrect(.34, .34, .02), .76, 1.62, -.55, .05, mat('sc3', '#04060a', .1, coat=1), root, .01)
    cyl('lens', .06, .03, 0, mat('lens', '#1b3f9c', .1, emit='#4675d7', power=3), parent=root, rot=(math.pi/2, 0, 0), bevel=.01).location = (.76, -.56, 1.62)

# ---------------------------------------------------------------- the LED counter display
SEG = dict(a='8,0 46,0 38,9 16,9', b='48,3 52,7 52,44 47,48 42,43 42,11', c='47,50 52,54 52,89 48,93 42,85 42,55', d='16,87 38,87 46,96 8,96', e='7,50 12,55 12,85 6,93 2,89 2,54', f='6,3 12,11 12,43 7,48 2,44 2,7', g='14,44 40,44 45,49 40,54 14,54 9,49')
ON = {0: 'abcdef', 1: 'bc', 4: 'bcfg'}
def led(root):
    body = mat('lbody', '#12151c', .32, coat=.4, bump=.06, bscale=90); face = mat('lface', '#020203', .5, spec=.1)
    on = mat('on', '#300000', .4, emit='#ff2417', power=5.5); off = mat('off', '#1d0405', .4, emit='#ff1505', power=.02, spec=.05)
    slab('head', rrect(2.86, 2.74, .3), 0, 3.3, -.4, .8, body, root, .07)
    slab('win', rrect(2.46, 1.56, .12), 0, 3.66, -.425, .08, face, root, .015)
    for i, d in enumerate((0, 1, 4)):
        for k, p in SEG.items():
            pts = []
            for q in p.split():
                x, y = (float(v) for v in q.split(',')); x = (x - 27 - .0875 * (y - 48)) * .0122; pts.append((x, (48 - y) * .0122))
            card(f'd{i}{k}', 1, 1, (i - 1) * .74, 3.66, -.4275, on if k in ON[d] else off, root, pts[::-1])
    card('logo', 1.75, 1.75 * .56 / 1.8, 0, 2.4, -.4025, mat('logo', '#ffffff', .5, img='logo.png', power=.75, alpha=True), root)
    slab('stem', rrect(.58, 1.8, .06), 0, 1.15, -.16, .32, mat('stem', '#1b1f28', .28, .6), root, .03)
    cyl('foot', 1.25, .16, 0, mat('foot', '#0d1016', .3, .5, coat=.3), parent=root, bevel=.05)

# ---------------------------------------------------------------- camera and render settings
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); col.objects.link(co); sc.camera = co
def aim(loc, target, lens, shift=(0, 0)):
    co.location = loc; co.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.shift_x, cam.shift_y = shift
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
bg.inputs[0].default_value = lin('#16265c'); bg.inputs[1].default_value = .02

r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles
cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 6; cy.volume_bounces = 0; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False
r.resolution_percentage = PCT; r.image_settings.file_format = 'PNG'; r.filepath = OUT
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'

if MODE == 'led':
    r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x, r.resolution_y = 800, 1120
    led(empty('led', yaw=-14)); bg.inputs[1].default_value = .12
    light('AREA', 'rimL', (-5, 3, 6), (0, 0, 2.6), 520, '#7fa6ff', size=3)
    light('AREA', 'rimR', (5, 2.5, 5), (0, 0, 2.6), 420, '#94cddd', size=3)
    light('AREA', 'top', (0, -2, 8), (0, 0, 3), 160, '#c3d6ff', size=4)
    light('AREA', 'key', (-4, -8, 5), (0, 0, 2.4), 260, '#a8c2ff', size=5)
    aim((0, -17, 3.4), (0, 0, 2.28), 85)
else:
    X = 4.1 if MODE == 'wide' else 0
    floor = mat('floor', '#141a33', .3, bump=.35, bscale=3.2)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, size=60); me = bpy.data.meshes.new('floor'); bm.to_mesh(me); bm.free(); obj('floor', me, floor)
    wall = mat('wall', '#131c40', .9, bump=.25, bscale=1.2)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, size=60); me = bpy.data.meshes.new('wall'); bm.to_mesh(me); bm.free(); o = obj('wall', me, wall); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, 15, 0)
    # plinth
    dark = mat('plinth', '#1b2444', .3, coat=.3); glow = mat('glow', '#000000', .5, emit='#5b8dff', power=5)
    cyl('p1', 3.0, .34, .06, dark, loc=(X, .1), bevel=.05); cyl('pg', 2.96, .06, 0, glow, loc=(X, .1), bevel=.005)
    kiosk(empty('kiosk', (X, 0, .4), yaw=-20 if MODE == 'wide' else -14))
    # the round ceiling opening the light falls through
    RX, RY, RZ = (X - 5.2, 5.5, 11.2) if MODE == 'wide' else (0, 5.5, 12.4)
    conc = mat('ring', '#8d99b8', .7, bump=.5, bscale=2.2)
    annulus('ring', 8.2, 10.6, .55, RZ, conc, (RX, RY)); annulus('ring2', 7.7, 8.1, .25, RZ + .45, conc, (RX, RY))
    # light: one hard beam down to the kiosk, two thinner ones, rims, a low fill from the front
    light('SPOT', 'key', (X - 3.5, -7, 22), (X, 0, 3.4), 52000, '#e2ebff', spot_size=math.radians(26), spot_blend=.8, shadow_soft_size=.6)
    for n, (a, b, size, p) in enumerate((((X - 10, 8), (X - .6, .5), 13, 190000), ((X - 12.5, 9), (X - 5.5, 2), 5, 150000), ((X - 11.2, 9), (X - 3.4, 2), 3, 150000), ((X - 7, 9), (X + 4.6, 3), 5, 150000), ((X - 14, 9), (X - 9.2, 3), 4, 110000))):
        light('SPOT', f'beam{n}', (*a, 26), (*b, 0), p, '#86a8f5', spot_size=math.radians(size), spot_blend=.6, shadow_soft_size=.15)
    light('AREA', 'under', (RX - 2, RY - 9, 1.5), (RX, RY, RZ), 900, '#6a8be6', size=6)
    light('AREA', 'rimR', (X + 5.5, 3.2, 6), (X, 0, 4), 900, '#94cddd', size=3)
    light('AREA', 'rimL', (X - 5, 3.4, 6.5), (X, 0, 4.5), 800, '#7fa6ff', size=2.5)
    light('AREA', 'fill', (X - 9, -9, 5), (X, 0, 3), 900, '#d3dfff', size=4)
    for o in col.objects:
        if o.type == 'LIGHT' and o.data.type == 'AREA': o.visible_camera = False; o.visible_volume_scatter = False
    # haze, so the beams show
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 9)); h = bpy.context.object; h.scale = (56, 29, 30)
    m = bpy.data.materials.new('haze'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    v = nt.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = .0055; v.inputs['Anisotropy'].default_value = .25; v.inputs['Color'].default_value = lin('#b9cbff')
    ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(v.outputs[0], ou.inputs['Volume']); h.data.materials.append(m)
    if MODE == 'wide':
        r.resolution_x, r.resolution_y = 2400, 1440
        aim((0, -27, 3.4), (0, 0, 4.55), 53)
    else:
        r.resolution_x, r.resolution_y = 1200, 1320
        aim((0, -27, 3.6), (0, 0, 4.55), 90)
bpy.ops.render.render(write_still=True)
