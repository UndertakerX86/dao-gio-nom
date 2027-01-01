# blender -b -P dung.py -- anh <thư mục ra> <phần i/n> [id...]  : chụp ảnh nhỏ; -- luoi <ra.npz> <i/n>: lưới trong game kèm bóng hốc
import bpy, sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, khoi, ca, bo
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; viec, out, part, *ids = a; out = os.path.abspath(out); i, n = map(int, part.split('/')); ids = (ids or list(ca.CON))[i::n]
FISH = [k for k in ca.CON if k in set(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ca.txt')).read().split())]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'
p = bpy.context.preferences.addons['cycles'].preferences
try:
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    S.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
W = S.world = bpy.data.worlds.new('w'); W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.93, .96, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .50
S.view_settings.view_transform = 'Standard'; S.render.film_transparent = True; S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.resolution_x = S.render.resolution_y = 256; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.use_persistent_data = True
m = bpy.data.materials.new('m'); m.use_nodes = True; T = m.node_tree; B = T.nodes['Principled BSDF']; A = T.nodes.new('ShaderNodeVertexColor'); A.layer_name = 'mau'; T.links.new(A.outputs[0], B.inputs['Base Color']); B.inputs['Roughness'].default_value = .38; B.inputs['Specular IOR Level'].default_value = .45; B.inputs['Coat Weight'].default_value = .18; B.inputs['Coat Roughness'].default_value = .2
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def obj(k, r):
    khoi.setR(r); ca.R = bo.R = r; M = khoi.Mau(); ca.CON[k](M); V, F, C = M.done(); me = bpy.data.meshes.new(k); me.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).tolist(), [], F.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(F))
    l = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', np.concatenate([lin(C), np.ones((len(C), 1))], 1).ravel()); me.materials.append(m); o = bpy.data.objects.new(k, me); S.collection.objects.link(o); return o, V, F, C
if viec == 'anh':
    def den(loc, e, size, c): L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = size; L.color = c; o = bpy.data.objects.new('l', L); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    den((-2.2, -3, 4), 150, 2.2, (1, .95, .86)); den((3.5, -1.5, 1.2), 36, 3, (.8, .9, 1)); den((1, 3.5, 3), 85, 2, (1, .97, .9))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam
    for k in ids:
        o, V, F, C = obj(k, 5.); P = np.array([v.co for v in o.data.vertices]); fish = k in FISH
        if fish and k not in ('caduoi', 'cuadong', 'baba'): yaw, el = -.30, .22
        elif k in ('cuadong',): yaw, el = .45, .55
        elif k in ('caduoi', 'baba'): yaw, el = -.5, .62
        elif k in ('ocanhvu',): yaw, el = -.25, .2
        else: yaw, el = .60, .62 if ca.CON[k].__code__.co_filename.endswith('bo.py') and not k.startswith('su') else .3
        d = np.array([-math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el)]); q = Vector(-d).to_track_quat('-Z', 'Y'); M3 = np.array(q.to_matrix()); Q = P @ M3; lo, hi = Q.min(0), Q.max(0); s = max(hi[0] - lo[0], hi[1] - lo[1]); ce = M3 @ ((lo + hi) / 2); cam.location = ce + d * 6; cam.rotation_euler = q.to_euler(); c.ortho_scale = s * 1.06
        k2 = .9 / s; 
        o.scale = (1, 1, 1); S.render.filepath = os.path.join(out, k + '.png'); bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
else:
    S.cycles.samples = 64; S.render.bake.target = 'VERTEX_COLORS'; W.light_settings.distance = .25; kq = {}
    for k in ids:
        o, V, F, C = obj(k, .72); l = o.data.color_attributes.new('ao', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = l; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.bake(type='AO'); x = np.zeros(len(V) * 4); l.data.foreach_get('color_srgb', x); ao = x.reshape(-1, 4)[:, 0]; kq[k + '/V'] = V; kq[k + '/F'] = F; kq[k + '/C'] = C; kq[k + '/A'] = ao; bpy.data.objects.remove(o)
    np.savez(out, **kq)
