"""Build the standalone Cycles plate in Blender 4.5 or its bpy module."""
from pathlib import Path
from math import tau, cos, sin
import sys
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
test = '--uhd-test' in sys.argv
s.frame_start, s.frame_end = (168, 407) if test else (228, 347)
frames = range(s.frame_start, s.frame_end + 1)
r = s.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, 50
r.fps = 24
r.filepath = '//plates/####'
r.image_settings.file_format = 'PNG'
r.use_persistent_data = True
if test:
    r.resolution_x, r.resolution_y, r.resolution_percentage = 3840, 2160, 100
s.cycles.samples = 24 if test else 6
s.cycles.max_bounces = 4
s.cycles.sample_clamp_indirect = 5
s.cycles.use_denoising = True
s.view_settings.view_transform = 'AgX'
s.view_settings.look = 'AgX - Medium High Contrast'
s.world = bpy.data.worlds.new('Black studio')
s.world.color = (.001, .001, .002)


def material(name, color, metal, rough, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    inputs = m.node_tree.nodes['Principled BSDF'].inputs
    for key, value in [('Base Color', (*color, 1)), ('Metallic', metal), ('Roughness', rough),
                       ('Emission Color', (*color, 1)), ('Emission Strength', glow)]:
        inputs[key].default_value = value
    return m


gold = material('Champagne', (.95, .48, .11), .86, .22, .07)
steel = material('Titanium', (.26, .34, .46), .88, .26)
light = material('Signal', (1, .55, .13), .4, .18, 6)
black = material('Satin obsidian', (.006, .007, .009), .7, .33)


def obj(name, data, pos=(0, 0, 0)):
    o = bpy.data.objects.new(name, data)
    s.collection.objects.link(o)
    o.location = pos
    return o


def aim(o, target=(0, 0, 0)):
    o.rotation_euler = (Vector(target)-o.location).to_track_quat('-Z', 'Y').to_euler()


cam = s.camera = obj('Macro dolly', bpy.data.cameras.new('51 mm'))
cam.data.lens = 51
cam.data.shift_x = -.132
for frame, pos in [(228, (-6, -24, 3)), (347, (-8, -23, 4))]:
    cam.location = pos
    aim(cam)
    for field in ('location', 'rotation_euler'):
        cam.keyframe_insert(field, frame=frame)

for name, pos, width, height, watts, tint in [
    ('Softbox', (-4, -5, 7), 12, 4, 1600, (1, .91, .8)),
    ('Edge strip', (2, 4, 5), 13, 1, 2200, (.68, .81, 1)),
    ('End card', (8, -4, 1), 2, 6, 800, (1, .81, .56)),
    ('Fill', (-9, -6, 0), 3, 5, 650, (.72, .84, 1))]:
    area = bpy.data.lights.new(name, 'AREA')
    area.shape, area.size, area.size_y = 'RECTANGLE', width, height
    area.energy, area.color = watts, tint
    aim(obj(name, area, pos))

bpy.ops.mesh.primitive_plane_add(size=100, location=(0, 0, -3.17))
floor = bpy.context.object
floor.data.materials.append(black)
floor.visible_glossy = True
rotor = obj('Signal loom', None)


def tube(name, points, radius, mat, loop=False):
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', radius, 3
    line = c.splines.new('POLY')
    line.points.add(len(points)-1)
    for p, v in zip(line.points, points):
        p.co = (*v, 1)
    line.use_cyclic_u = loop
    c.materials.append(mat)
    obj(name, c).parent = rotor


def ball(name, pos, radius, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=pos, segments=48, ring_count=24)
    o = bpy.context.object
    o.name, o.parent = name, rotor
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(mat)
    return o


def ring(x, radius, angle):
    return x, -radius*sin(angle), radius*cos(angle)


def ease(u):
    t = min(1, max(0, u))
    return t*t*(3-2*t)


def cable(a, t):
    return ring(-5.1+10*t, 2.88*(1-ease((t-.16)/.84)), a+2.35*ease((t-.03)/.97))


for x, radius, gauge, mat in [(-5.32, 2.88, .116, steel), (-5.20, 2.88, .036, gold),
                              (-5.32, 3.10, .024, steel), (4.4, .91, .06, gold), (4.59, .99, .025, steel)]:
    tube('Collar', [ring(x, radius, tau*k/192) for k in range(192)], gauge, mat, True)
ball('Output', (4.92, 0, 0), .78, gold)
for f in frames:
    rotor.rotation_euler.x = .13*f/24
    rotor.keyframe_insert('rotation_euler', frame=f)
for n in range(16):
    a = tau*n/16
    tube(f'Conductor {n:02}', [cable(a, j/120) for j in range(121)], .055, gold)
    ball('Socket', cable(a, 0), .225, gold)
    ball('Indicator', ring(-4.92, 2.88, a), .11, light)
    for start, duration in [((4.7+.29*n if n else 0)+.3, 3.4), (11+.08*n, 2.8)]:
        if start+duration < s.frame_start / 24:
            continue
        pulse = ball('Pulse', cable(a, 0), .135, light)
        for f in frames:
            t = (f/24-start)/duration
            pulse.location = cable(a, min(1, max(0, t)))
            pulse.scale = (ease(t*22)*ease((1-t)*22),)*3
            for field in ('location', 'scale'):
                pulse.keyframe_insert(field, frame=f)

s.frame_set(288)
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).resolve().with_name('xor-test.blend' if test else 'xor-studio.blend')), compress=True)
