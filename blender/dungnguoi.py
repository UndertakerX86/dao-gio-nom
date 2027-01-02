# blender -b -P dungnguoi.py -- anh|icon|luoi <thư mục ra> <phần i/n> [id...]: dựng dân đảo, khách, thú nuôi, đồ vật; anh: chụp ba góc để soi, icon: ảnh nhỏ trong túi, luoi: lưới kèm bóng hốc
import bpy, sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, nguoi
import thu, nv, mudoi, mon, do_nha, do_ngoai, do_che, do_nho, do_deo
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; viec, out, part, *ids = a; out = os.path.abspath(out); i, n = map(int, part.split('/')); AI = {**nguoi.AI, **thu.AI, **nv.AI, **mudoi.AI, **mon.AI}; ids = (ids or list(AI))[i::n]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
try:
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    S.cycles.device = 'GPU'
except Exception as e: print('CPU', e)
W = S.world = bpy.data.worlds.new('w'); W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.93, .96, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55; S.view_settings.view_transform = 'Standard'; S.cycles.samples = 40; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = 420
m = bpy.data.materials.new('m'); m.use_nodes = True; T = m.node_tree; B = T.nodes['Principled BSDF']; Q = T.nodes.new('ShaderNodeVertexColor'); Q.layer_name = 'mau'; T.links.new(Q.outputs[0], B.inputs['Base Color']); B.inputs['Roughness'].default_value = .55
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); doi = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
be = {} # kiểu bề mặt lúc chụp ảnh, cho giống trong game
def vatlieu(g):
    if g in be: return be[g]
    c = be[g] = m.copy(); T = c.node_tree; B = T.nodes['Principled BSDF']; L = T.links
    if g in '567':
        X = T.nodes.new('ShaderNodeTexCoord'); M = T.nodes.new('ShaderNodeMapping'); M.inputs['Scale'].default_value = {'5': (1.6, 22, 22), '6': (22, 22, 1.6), '7': (22, 1.6, 22)}[g]; Nz = T.nodes.new('ShaderNodeTexNoise'); Nz.inputs['Scale'].default_value = 1; Nz.inputs['Detail'].default_value = 3; R = T.nodes.new('ShaderNodeMapRange'); R.inputs['From Min'].default_value = .35; R.inputs['From Max'].default_value = .68; R.inputs['To Min'].default_value = .80; R.inputs['To Max'].default_value = 1.06; K = T.nodes.new('ShaderNodeVectorMath'); K.operation = 'SCALE'
        L.new(X.outputs['Object'], M.inputs['Vector']); L.new(M.outputs[0], Nz.inputs['Vector']); L.new(Nz.outputs[0], R.inputs['Value']); L.new(T.nodes['Color Attribute' if 'Color Attribute' in T.nodes else Q.name].outputs[0], K.inputs[0]); L.new(R.outputs[0], K.inputs['Scale']); L.new(K.outputs[0], B.inputs['Base Color'])
    B.inputs['Roughness'].default_value = {'3': .16, '9': .28, '8': .9}.get(g, .55); B.inputs['Metallic'].default_value = .35 if g == '9' else 0; return c
def vat(ten, V, F, C, N, lop=None):
    me = bpy.data.meshes.new(ten); me.from_pydata(doi(V).tolist(), [], F.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(F)); l = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', np.concatenate([lin(C), np.ones((len(C), 1))], 1).ravel()); me.normals_split_custom_set_from_vertices(doi(N).tolist()); me.materials.append(vatlieu(lop) if lop else m); o = bpy.data.objects.new(ten, me); S.collection.objects.link(o); return o
if viec != 'luoi':
    def den(loc, e, size, c): L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = size; L.color = c; o = bpy.data.objects.new('l', L); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    den((-2.2, -3, 4), 130, 2.4, (1, .95, .86)); den((3.5, -1.5, 1.2), 30, 3, (.8, .9, 1)); den((1, 3.5, 3), 60, 2, (1, .97, .9)); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam
kq = {}
for k in ids:
    t = time.time(); R = AI[k]().done(); R = thu.rap(k, R) if viec == 'anh' and k in thu.AI else R;  O = {q: vat(k + q, *v, q[1] if k in mon.AI else None) for q, v in R.items()}; print('CON', k, {q: len(v[1]) for q, v in R.items()}, 'đỉnh', sum(len(v[0]) for v in R.values()), 'mặt', sum(len(v[1]) for v in R.values()), round(time.time() - t, 1), 's', flush=True)
    if viec == 'icon':
        V = doi(np.concatenate([v[0] for v in R.values()])); yaw, el = -.42 + (math.pi if k in ('baloech', 'aochoang') else 0), .52; d = np.array([-math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el)]); q = Vector(-d).to_track_quat('-Z', 'Y').to_matrix(); P = V @ np.array(q); a0, a1 = P[:, :2].min(0), P[:, :2].max(0); g = (a0 + a1) / 2; c.ortho_scale = (a1 - a0).max() * 1.06; cam.location = np.array(q) @ np.array([g[0], g[1], 0]) + d * 6 + d * (V @ d).mean(); cam.rotation_euler = q.to_euler(); S.render.filepath = os.path.join(out, k + '.png'); bpy.ops.render.render(write_still=True)
    elif viec == 'anh':
        V = np.concatenate([v[0] for v in R.values()]); cao = V[:, 1].max(); s = max(cao, np.ptp(V[:, 0])) * 1.12; c.ortho_scale = s
        for j, (yaw, el) in enumerate(((0, .30), (.75, .25), (2.6, .25))): d = np.array([-math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el)]); cam.location = np.array([0, 0, cao * .5]) + d * 5; cam.rotation_euler = Vector(-d).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = os.path.join(out, f'{k}-{j}.png'); bpy.ops.render.render(write_still=True)
    else:
        S.cycles.samples = 64; S.render.bake.target = 'VERTEX_COLORS'; W.light_settings.distance = .22
        ao = {}; san = None
        if k in mon.AI and k not in mon.KHONGSAN: bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, -.004)); san = bpy.context.active_object # mặt đất cũng hắt bóng lên chân đồ
        for q, o in O.items():
            if q[-1] == '*' or q[0] == '_': continue
            for w, v in O.items(): v.hide_render = w != q and (w[-1] == '*' or q in ('chan', 'duoi') or w in ('chan', 'duoi') or k == 'chi') # chân và đuôi thú, tay chân người chơi để gốc ở khớp nên đo riêng
            l = o.data.color_attributes.new('ao', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = l; bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.bake(type='AO'); x = np.zeros(len(R[q][0]) * 4); l.data.foreach_get('color_srgb', x); ao[q] = x.reshape(-1, 4)[:, 0]
        if san: bpy.data.objects.remove(san)
        for q, (V, F, C, N) in R.items(): # miếng dán lấy bóng của chỗ nó dán lên, mắt thì không
            if q[0] == '_': continue
            g = q[:-1] if q[:-1] in R else 'da' if 'da' in R else 'dau' if 'dau' in R else max(ao, key=lambda w: len(R[w][1])); d = ao.get(q)
            if d is None: d = ao[g][[np.argmin(((R[g][0] - v) ** 2).sum(1)) for v in V]]; d = np.maximum(d, .87) if q[:3] in ('mat', 'tro') else d
            for z, v in zip('VFCNA', (V, F, C, N, d)): kq[f'{k}/{q}/{z}'] = v
    for o in O.values(): bpy.data.objects.remove(o)
if viec == 'luoi': np.savez(os.path.join(out, f'{"mon" if ids and ids[0] in mon.AI else "nguoi"}{i}.npz'), **kq)
