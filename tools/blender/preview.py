"""Contact sheet: python preview.py out.png pack.gz [names...]"""
import sys, gzip, struct, json, math, bpy, numpy as np
from mathutils import Matrix
def load(p):
    raw = gzip.open(p).read(); n = struct.unpack('<I', raw[:4])[0]; return json.loads(raw[4:4+n]), raw[4+n:]
def render(out, items, cols=4, size=420, spp=24, yaw=-.5, pitch=.5, bg=(.05, .06, .075)):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    cache = {}
    def layermat(L_):
        if L_ in cache: return cache[L_]
        from lib import LAYERS; import os; from PIL import Image
        mat = bpy.data.materials.new('v'); mat.use_nodes = True; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); L = nt.links.new
        ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'C'; ra = nt.nodes.new('ShaderNodeVertexColor'); ra.layer_name = 'R'; sp = nt.nodes.new('ShaderNodeSeparateColor'); L(ra.outputs[0], sp.inputs[0])
        mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 8; L(sp.outputs[2], mu.inputs[0]); L(mu.outputs[0], bs.inputs['Emission Strength']); L(ca.outputs[0], bs.inputs['Emission Color']); L(sp.outputs[1], bs.inputs['Metallic'])
        if L_ >= 32: L(ca.outputs[0], bs.inputs['Base Color']); L(sp.outputs[0], bs.inputs['Roughness']); cache[L_] = mat; return mat
        d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/mat/'+LAYERS[L_]); c = np.asarray(Image.open(d+'_c.webp').convert('RGB'))/255.; s = np.asarray(Image.open(d+'_s.webp').convert('L'))/255.
        nx, ny = s[:512, :512], s[:512, 512:]; ro = s[512:1024, :512]; nz = np.sqrt(np.clip(1-(nx*2-1)**2-(ny*2-1)**2, 0, 1))*.5+.5
        def img(A, cs):
            im = bpy.data.images.new('i', 512, 512); im.colorspace_settings.name = cs; im.pixels.foreach_set(np.concatenate([A, np.ones((512, 512, 1))], 2)[::-1].astype('f4').ravel()); im.update(); n = nt.nodes.new('ShaderNodeTexImage'); n.image = im; return n
        ci = img(c, 'sRGB'); ni = img(np.stack([nx, ny, nz], 2), 'Non-Color'); ri = img(np.stack([ro]*3, 2), 'Non-Color')
        mx = nt.nodes.new('ShaderNodeVectorMath'); mx.operation = 'MULTIPLY'; L(ca.outputs[0], mx.inputs[0]); L(ci.outputs[0], mx.inputs[1]); m2 = nt.nodes.new('ShaderNodeVectorMath'); m2.operation = 'SCALE'; m2.inputs[3].default_value = 4.6; L(mx.outputs[0], m2.inputs[0]); L(m2.outputs[0], bs.inputs['Base Color'])
        nm = nt.nodes.new('ShaderNodeNormalMap'); L(ni.outputs[0], nm.inputs['Color']); L(nm.outputs[0], bs.inputs['Normal']); L(ri.outputs[0], bs.inputs['Roughness']); cache[L_] = mat; return mat
    rows = math.ceil(len(items)/cols)
    for k, (h, b) in enumerate(items):
        nv = h['nv']; P = np.frombuffer(b, '<i2', nv*4, h['p']).reshape(-1, 4)[:, :3]/32767*h['e']+h['c']; N = np.frombuffer(b, 'i1', nv*4, h['n']).reshape(-1, 4)[:, :3]/127
        C = np.frombuffer(b, 'u1', nv*4, h['col']).reshape(-1, 4)/255; R0 = np.frombuffer(b, 'u1', nv*4, h['r']).reshape(-1, 4); R = R0/255; UV = np.frombuffer(b, '<f2', nv*2, h['uv']).reshape(-1, 2).astype('f4'); I = np.frombuffer(b, '<u2' if nv < 65536 else '<u4', h['ni'], h['i']).reshape(-1, 3)
        P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); N = np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1)
        lo, hi = P.min(0), P.max(0); s = 1.7/max(hi[2]-lo[2], np.hypot(hi[0]-lo[0], hi[1]-lo[1])*.95); P = (P-[(lo[0]+hi[0])/2, (lo[1]+hi[1])/2, (lo[2]+hi[2])/2])*s
        me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], I.tolist()); 
        for nm, A in (('C', np.concatenate([C[:, :3]*(.35+.65*C[:, 3:]), np.ones((nv, 1))], 1)), ('R', np.concatenate([R[:, :3], np.ones((nv, 1))], 1))):
            at = me.color_attributes.new(nm, 'BYTE_COLOR' if nm == 'C' else 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color_srgb' if nm == 'C' else 'color', A.astype('f4').ravel())
        for f in me.polygons: f.use_smooth = True
        uvl = me.uv_layers.new(name='UV'); uvl.data.foreach_set('uv', UV[I.ravel()].ravel()); fl = R0[I[:, 0], 3]
        for L_ in np.unique(fl): me.materials.append(layermat(int(L_)))
        mp = {int(v): i for i, v in enumerate(np.unique(fl))}; me.polygons.foreach_set('material_index', np.array([mp[int(x)] for x in fl], 'i4'))
        me.normals_split_custom_set_from_vertices(N.tolist())
        ob = bpy.data.objects.new('o', me); sc.collection.objects.link(ob); c, r = k % cols, k//cols
        ob.matrix_world = Matrix.Translation(((c-(cols-1)/2)*2, 0, -(r-(rows-1)/2)*2)) @ Matrix.Rotation(pitch, 4, 'X') @ Matrix.Rotation(yaw, 4, 'Z')
    def area(loc, e, col, sz):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = col; l.size = sz; o = bpy.data.objects.new('l', l); o.location = loc; sc.collection.objects.link(o)
        from mathutils import Vector; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    K = max(cols, rows)/2
    area((-5*K, -7*K, 7*K), 1900*K*K, (1, .86, .72), 3); area((7*K, 2*K, 3*K), 1600*K*K, (.2, .75, 1), 3); area((3*K, -8*K, -2*K), 700*K*K, (1, .2, .5), 4)
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; bgn = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bgn.inputs[0].default_value = (*bg, 1); bgn.inputs[1].default_value = 1
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2*max(cols, rows); co = bpy.data.objects.new('c', cam); co.location = (0, -30, 0); co.rotation_euler = (math.pi/2, 0, 0); sc.collection.objects.link(co); sc.camera = co
    sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.render.resolution_x = cols*size; sc.render.resolution_y = rows*size; sc.render.filepath = out; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy' if True else ''
    bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    out, *rest = sys.argv[1:]; names = [a for a in rest if not a.endswith('.gz')]; items = []; cols = 4
    for a in list(names):
        if a.startswith('cols='): cols = int(a[5:]); names.remove(a)
    for p in rest:
        if p.endswith('.gz'): h, b = load(p); items += [(h[n], b) for n in h if not names or n in names]
    render(out, items, min(cols, len(items)))
