from lib import *
SKIN = M('#e0a585', .5, noise=.01, wear=.02, layer='skin', col2='#cf8f70'); SKIN2 = M('#8f5a3c', .5, noise=.01, wear=.02, layer='skin', col2='#7a4730'); SKIN3 = M('#f0c0a0', .5, noise=.01, wear=.02, layer='skin', col2='#e2a78a')
RUBBER = M('#2b2c31', .8, layer='rubber'); LEATHER = M('#4a3529', .6, col2='#33241c', wear=.5, layer='leather'); STEEL = M('#b9c0c6', .32, .95, wear=.5, layer='metal'); DARKST = M('#5b626a', .4, .9, wear=.6, layer='metal'); BRASS = M('#b08a4c', .35, .95, wear=.5, layer='metal')
GUN = M('#3f444b', .42, .8, wear=.9, layer='panel', t=2.2); CARB = M('#43464d', .4, .1, layer='carbon', t=7); MESH = M('#2c2e35', .8, layer='hexmesh', t=6); NYLON = M('#25262b', .85, layer='fabric', t=6)
VISOR = M('#0b1015', .06, .4, wear=0, layer='plain')
def glow(c, e=3.): return M(c, .2, emis=e, wear=0, noise=0)
AMBER, CYANL, MAGL, REDL = glow('#ff8a1c', 4), glow('#19d9ff', 3.4), glow('#ff1f6b', 3.8), glow('#ff2413', 4)

def head(m, z, skin, k=1., female=False, bone='head'):
    c = z+.135*k; j = .06 if female else .07
    m.blob([((0, .014, c+.03*k), (.082*k, .1*k, .092*k)), ((0, -.028*k, c-.045*k), (j*k, .072*k, .082*k)), ((0, -.056*k, c-.09*k), (.036*k if female else .048*k, .036*k, .028*k)),
            ((.046*k, -.056*k, c-.022*k), (.028*k, .03*k, .024*k)), ((-.046*k, -.056*k, c-.022*k), (.028*k, .03*k, .024*k)), ((0, -.07*k, c+.05*k), (.055*k, .03*k, .03*k))], skin, bone, voxel=.0095, smooth=5, ratio=.4)
    m.tube([(0, -.09*k, c+.022*k), (0, -.116*k, c-.02*k), (0, -.106*k, c-.032*k)], [.009*k, .0135*k, .014*k], skin, bone, sides=8, smooth=2)
    for x in (1, -1): m.ball((x*.084*k, .012*k, c-.004*k), .026*k, skin, bone, scale=(.4, .8, 1.15), seg=10)
    m.tube([(-.024*k, -.09*k, c-.06*k), (0, -.099*k, c-.0585*k), (.024*k, -.09*k, c-.06*k)], [(.004*k, .004*k), (.007*k, .0065*k), (.004*k, .004*k)], M('#a0564c' if female else '#7d463a', .45, wear=0, layer='skin'), bone, sides=6)
    m.tube([(0, .012, z-.07), (0, 0, z+.06)], [.05*k if female else .062*k, .046*k if female else .057*k], skin, bone, sides=12, smooth=1); return c

def legs(m, j, pant, boot, w=1., wr=.075, bone_only=False):
    h, k, f = j['legL'], j['shinL'], j['footL']; x = h[0]
    m.tube([(x*.75, .005, h[2]+.04), (x, 0, h[2]-.1), (x*1.02, -.006, (h[2]+k[2])/2), (x, -.006, k[2]+.04), (x, .004, k[2]-.08), (x, .014, (k[2]+f[2])/2), (x, .012, f[2]+.16)],
           [(.092*w, .106*w), (.098*w, .108*w), (.084*w, .092*w), (.072*w, .078*w), (.068*w, .076*w), (.068*w, .078*w), (.062*w, .07*w)], pant, sides=18, smooth=5, wr=wr, bones=[('legL', 0), ('shinL', .5)], mirror=True)
    # combat boot
    m.tube([(x, .012, f[2]+.27), (x, .012, f[2]+.14), (x, .008, f[2]+.02)], [(.066*w, .074*w), (.058*w, .068*w), (.054*w, .072*w)], boot, 'shinL', sides=16, smooth=4, wr=.05, mirror=True)
    m.blob([((x, .02, .08), (.05*w, .066*w, .062)), ((x*1.03, -.07, .06), (.05*w, .08*w, .045)), ((x*1.05, -.135, .052), (.047*w, .055*w, .036))], boot, 'footL', voxel=.012, smooth=4, ratio=.4, mirror=True)
    m.blob([((x*1.0, .035, .02), (.054*w, .058*w, .026)), ((x*1.04, -.1, .018), (.056*w, .095*w, .02))], RUBBER, 'footL', voxel=.012, smooth=2, ratio=.35, mirror=True)
    for i in range(3): m.box((x*1.02, -.062+.034*i, .108+.017*i), (.108*w, .02, .012), NYLON, 'footL', bevel=.004, rot=(.45, 0, 0), mirror=True)
    for z in (f[2]+.15, f[2]+.235): m.torus((x, .012, z), .064*w, .009, NYLON, 'shinL', sides=18, tsides=6, scale=(1, 1.12, 1.5), mirror=True); m.box((x+.066*w, .0, z), (.014, .03, .026), STEEL, 'shinL', bevel=.004, mirror=True)

def arms(m, j, sleeve, glove, w=1., wr=.07, forearm=None, fist=True):
    a, f, h = j['armL'], j['foreL'], j['handL']; x = a[0]
    m.tube([(x-.105, .008, a[2]+.052), (x-.05, .005, a[2]+.04), (x-.006, 0, a[2]+.008), (x+.008, 0, a[2]-.095), (x+.007, .006, f[2]+.03), (x+.005, .002, f[2]-.07), (x+.002, -.004, h[2]+.04)],
           [(.034*w, .056*w), (.05*w, .064*w), (.056*w, .064*w), (.049*w, .057*w), (.041*w, .047*w), (.043*w, .049*w), (.033*w, .037*w)], sleeve, sides=18, smooth=5, wr=wr*.45, bones=[('armL', 0), ('foreL', .56)], mirror=True)
    m.blob([((x, -.004, h[2]-.012), (.031, .037, .042)), ((x-.003, -.012, h[2]-.055), (.027, .042, .034))], glove, 'handL', voxel=.0095, smooth=3, ratio=.45, mirror=True)
    if fist:
        for i in range(4): m.tube([(x+.02, -.04+.022*i, h[2]-.045), (x+.024, -.042+.022*i, h[2]-.074), (x-.008, -.042+.022*i, h[2]-.086), (x-.026, -.04+.022*i, h[2]-.062)], [.0105, .011, .0105, .009], glove, 'handL', sides=7, smooth=1, mirror=True); m.box((x+.031, -.04+.022*i, h[2]-.055), (.008, .016, .022), CARB, 'handL', bevel=.003, mirror=True)
        m.tube([(x-.016, -.034, h[2]-.02), (x-.026, -.056, h[2]-.042), (x-.01, -.06, h[2]-.066)], [.0115, .0115, .01], glove, 'handL', sides=7, smooth=1, mirror=True)
    else: # relaxed bare hand with nails
        q = w*.92; m.blob([((x-.001, -.008, h[2]-.055), (.02*q, .042*q, .05))], glove, 'handL', voxel=.0085, smooth=3, ratio=.5, mirror=True)
        for i, l in enumerate((.92, 1.04, 1., .8)): y = -.036*q+.0235*q*i; m.tube([(x+.002, y, h[2]-.085), (x+.004, y*1.08, h[2]-.085-.034*l*q), (x-.004, y*1.1, h[2]-.085-.062*l*q), (x-.018, y*1.08, h[2]-.085-.082*l*q)], [.0112*q, .0108*q, .0098*q, .007*q], glove, 'handL', sides=8, smooth=2, mirror=True)
        m.tube([(x-.006, -.03*q, h[2]-.03), (x-.016, -.055*q, h[2]-.056), (x-.022, -.06*q, h[2]-.088)], [.0135*q, .0125*q, .0085*q], glove, 'handL', sides=8, smooth=2, mirror=True)
    m.torus((x+.001, -.003, h[2]+.045), .043*w, .009, NYLON, 'foreL', sides=16, tsides=6, scale=(1, 1.08, 1.6), mirror=True)

def torso(m, j, mat, w=1., d=1., wr=.05, neck=True, waist=1.):
    L = j['hips'][2]; T = j['head'][2]; z = lambda t: L-.08+(T-L+.08)*t
    m.tube([(0, .004, z(0)), (0, .006, z(.16)), (0, .0, z(.38)), (0, -.008, z(.64)), (0, 0, z(.82)), (0, .01, z(.92)), (0, .012, z(1.02))], [(.13*w, .11*d), (.158*w, .122*d), (.138*w*waist, .104*d*waist), (.175*w, .13*d), (.178*w, .118*d), (.105*w, .085*d), (.062*w, .062*d)], mat, sides=24, smooth=5, wr=wr, bones=[('hips', 0), ('spine', .22), ('chest', .52)])
    return z
def belt(m, j, w=1., d=1., pouches=((.15, .05), (-.15, .05), (.105, -.095), (-.1, -.1))):
    z = j['hips'][2]+.035; m.torus((0, .005, z), .16*w, .016, NYLON, 'hips', sides=30, tsides=8, scale=(1, .8*d/w if w else 1, 1.7)); m.box((0, -.125*d, z), (.055, .022, .044), GUN, 'hips', bevel=.006)
    for x, y in pouches: m.box((x*w, y*d, z-.05), (.062, .055, .1), NYLON, 'hips', bevel=.012, top=(1.06, 1.06)); m.box((x*w, y*d-.004, z-.012), (.066, .062, .032), LEATHER, 'hips', bevel=.008); m.box((x*w, y*d-.033 if y < 0 else y*d+.03, z-.03), (.018, .01, .02), STEEL, 'hips', bevel=.003)
def sockets(m, j):
    for s in 'LR': h = j['hand'+s]; m.socket('hand'+s, 'hand'+s, (h[0], -.012, h[2]-.058))
    m.socket('head', 'head', (0, 0, j['head'][2]+.2)); m.socket('chest', 'chest', (0, 0, j['chest'][2]))
BIP = dict(h=1.84, sh=.2, hip=.098, arm=(.3, .27), leg=(.45, .44), foot=.085, neck=.255)

def monteur():
    """BRECHER – exo-frame demolition tech. Sealed welding helm, worn hazard-orange plates."""
    B = biped(**{**BIP, 'h': 1.9, 'sh': .235, 'hip': .115}, extra=[('coatB', 'hips', (0, .12, 1.0))]); j = J(B); m = Model('monteur', B, aodist=.3, aostr=1.)
    suit = M('#4a4d52', .85, col2='#36383d', layer='fabric', t=3); op = M('#c8662a', .45, .3, wear=1., layer='paint', t=1.6); dk = GUN; gl = M('#3b2d25', .6, layer='leather', t=4)
    legs(m, j, suit, gl, 1.22); arms(m, j, suit, gl, 1.25); z = torso(m, j, suit, 1.2, 1.18); belt(m, j, 1.2, 1.2)
    ch, sp, hp = (lambda p: (m.bi['chest'],)*2+(0.,)), None, None; cz = j['chest'][2]; hz = j['hips'][2]
    # cuirass
    for s_ in (1, -1): m.shell((0, .0, cz-.02), (0, .0, cz+.21), (.208, .152), (.205, .135), s_*6 if s_ > 0 else -72, 72 if s_ > 0 else -6, op, 'chest', th=.026, cut=.35, bulge=.012)
    m.shell((0, 0, cz+.0), (0, 0, cz+.18), (.21, .16), (.2, .14), -5, 5, dk, 'chest', th=.02, cut=0, nu=3); m.box((0, -.186, cz+.1), (.035, .012, .1), AMBER, 'chest', bevel=.004)
    m.shell((0, .0, cz-.15), (0, .0, cz-.035), (.178, .132), (.198, .145), -58, 58, dk, 'spine', th=.02, cut=.3); m.shell((0, .0, cz-.235), (0, .0, cz-.165), (.178, .134), (.176, .131), -42, 42, dk, 'spine', th=.018, cut=.3)
    m.shell((0, .0, cz-.12), (0, .0, cz+.22), (.19, .14), (.205, .13), 108, 252, dk, 'chest', th=.03, cut=.3)
    m.tube([(-.17, -.03, z(.9)), (-.08, -.09, z(.93)), (.08, -.09, z(.93)), (.17, -.03, z(.9)), (.12, .09, z(.94)), (-.12, .09, z(.94))], [.03]*6, op, 'chest', sides=8)
    # power pack with twin cells + exhaust
    m.box((0, .205, cz+.06), (.3, .13, .34), dk, 'chest', bevel=.025); m.greeble((0, .27, cz+.06), (.26, .3), 0, [dk]); 
    for x in (.085, -.085): m.cyl((x, .285, cz+.05), .05, .3, op, 'chest', sides=18, bevel=.02); m.torus((x, .285, cz-.03), .051, .009, STEEL, 'chest', sides=18, tsides=6); m.torus((x, .285, cz+.13), .052, .007, AMBER, 'chest', sides=18, tsides=6); m.tube([(x*1.3, .2, cz+.2), (x*1.5, .24, cz+.3), (x*1.5, .27, cz+.37)], [.02, .02, .024], STEEL, 'chest', sides=10)
    # pauldrons (stacked), left one carries hazard stripes
    for x, b in ((1, 'armL'), (-1, 'armR')):
        a = j[b]; 
        for i, (dz, r, mt) in enumerate(((.035, .118, op), (-.045, .108, dk), (-.11, .098, op if x > 0 else dk))): m.shell((a[0]+x*.012, 0, a[2]+dz-.055), (a[0]-x*.02, 0, a[2]+dz+.045), (r, r*1.12), (r*.72, r*.85), 90*x-88, 90*x+88, mt, b, th=.02, cut=.2, nu=14)
        m.bolts([(a[0]+x*.05, -.1, a[2]+.02), (a[0]+x*.09, -.075, a[2]+.02)], .008, STEEL, b)
    # exo struts on arms and legs with pistons
    a, e, w = j['armL'], j['foreL'], j['handL']; h, k, f = j['legL'], j['shinL'], j['footL']
    m.shell((e[0]+.004, 0, w[2]+.05), (e[0]+.008, 0, e[2]-.03), (.058, .062), (.076, .082), 10, 215, op, 'foreL', th=.02, cut=.3, nu=14, mirror=True); m.box((e[0]+.098, 0, e[2]-.13), (.03, .05, .17), dk, 'foreL', bevel=.008, mirror=True); m.box((e[0]+.115, 0, e[2]-.13), (.006, .014, .1), AMBER, 'foreL', bevel=.002, mirror=True)
    m.cyl((e[0]+.075, 0, e[2]), .038, .04, STEEL, 'foreL', rot=(0, PI/2, 0), sides=14, bevel=.006, mirror=True); m.cyl((a[0]+.095, 0, (a[2]+e[2])/2-.04), .013, .22, STEEL, 'armL', sides=10, mirror=True)
    m.shell((h[0], 0, k[2]+.1), (h[0], 0, h[2]-.07), (.1, .105), (.122, .128), 10, 130, op, 'legL', th=.02, cut=.3, mirror=True); m.shell((k[0], 0, f[2]+.2), (k[0], 0, k[2]-.08), (.078, .086), (.09, .098), -62, 62, op, 'shinL', th=.024, cut=.35, mirror=True)
    m.lathe((k[0], -.07, k[2]), [(.075, -.02), (.07, .02), (.045, .045), (0, .052)], dk, 'shinL', rot=(PI/2, 0, 0), sides=8, scale=(1, 1.25, 1), mirror=True); m.box((h[0]+.118, 0, (h[2]+k[2])/2), (.028, .055, .34), dk, 'legL', bevel=.008, mirror=True); m.box((k[0]+.098, .01, (k[2]+f[2])/2+.03), (.026, .05, .3), dk, 'shinL', bevel=.008, mirror=True); m.cyl((k[0]+.108, .0, k[2]), .046, .045, STEEL, 'shinL', rot=(0, PI/2, 0), sides=16, bevel=.008, mirror=True); m.cyl((k[0]+.128, 0, k[2]), .018, .012, AMBER, 'shinL', rot=(0, PI/2, 0), sides=12, bevel=0, mirror=True)
    # apron
    m.tube([(0, .13, hz-.02), (0, .16, hz-.2), (0, .165, hz-.42)], [(.12, .008), (.15, .009), (.14, .008)], LEATHER, 'coatB', sides=16, smooth=4, wr=.1); m.tube([(0, -.13, hz-.02), (0, -.142, hz-.12), (0, -.14, hz-.26)], [(.06, .008), (.07, .008), (.055, .007)], LEATHER, 'hips', sides=12, smooth=3)
    # helm
    c = j['head'][2]+.135; m.blob([((0, .012, c+.03), (.112, .128, .112)), ((0, -.02, c-.05), (.1, .108, .08))], dk, 'head', voxel=.014, smooth=4, ratio=.4)
    m.shell((0, 0, c-.12), (0, .01, c+.12), (.1, .118), (.1, .122), -62, 62, op, 'head', th=.024, cut=.45, bulge=.02, nu=14, nv=8); m.box((0, -.155, c+.022), (.15, .03, .04), VISOR, 'head', bevel=.008); m.box((0, -.171, c+.022), (.126, .008, .011), AMBER, 'head', bevel=.003)
    for x in (1, -1): m.cyl((x*.115, .01, c+.0), .042, .035, dk, 'head', rot=(0, PI/2, 0), sides=16, bevel=.008); m.cyl((x*.135, .01, c), .02, .012, STEEL, 'head', rot=(0, PI/2, 0), sides=10, bevel=.003); m.cyl((x*.05, -.135, c-.085), .026, .06, dk, 'head', rot=(PI/2+.5, 0, x*.4), sides=14, bevel=.006); m.tube([(x*.07, -.1, c-.12), (x*.13, -.06, c-.18), (x*.14, .08, c-.18), (x*.1, .19, c-.13)], [.014]*4, RUBBER, 'head', sides=8, smooth=4)
    m.box((0, .02, c+.145), (.03, .19, .03), op, 'head', bevel=.008); m.box((.085, -.1, c+.12), (.04, .06, .035), dk, 'head', bevel=.006); m.box((.085, -.133, c+.12), (.03, .008, .026), glow('#fff0d0', 5), 'head', bevel=.002)
    m.tube([(0, .01, j['head'][2]-.06), (0, .005, c-.08)], [.085, .082], RUBBER, 'head', sides=16, smooth=2)
    sockets(m, j); return m.build()

def stunt():
    """KLINGE – ex stunt runner. Bone-white ballistic plates over black softshell, visor band, long undercut."""
    B = biped(1.76, sh=.176, hip=.09, arm=(.285, .255), leg=(.44, .43), foot=.08, neck=.245, extra=[('tail1', 'head', (0, .1, 1.72)), ('tail2', 'tail1', (0, .15, 1.55)), ('scarf1', 'chest', (.04, .1, 1.45)), ('scarf2', 'scarf1', (.06, .15, 1.2)), ('coatB', 'hips', (0, .1, .95))]); j = J(B); m = Model('stunt', B, aodist=.3, aostr=1.)
    suit = M('#2e2f36', .7, layer='fabric', t=3.4); bone = M('#d9d2c4', .42, .05, wear=.8, layer='paint', t=1.8); red = M('#9c2338', .6, layer='leather', t=4); gl = M('#26262c', .6, layer='leather', t=5)
    legs(m, j, suit, gl, .94, wr=.05); arms(m, j, red, gl, .9, wr=.06); z = torso(m, j, suit, .9, .92, wr=.03, waist=.86); belt(m, j, .9, .95, pouches=((.14, .04), (-.14, .0)))
    cz, hz = j['chest'][2], j['hips'][2]
    # cropped jacket
    m.tube([(0, .004, z(.46)), (0, -.002, z(.6)), (0, 0, z(.78)), (0, .006, z(.9)), (0, .012, z(.955))], [(.15, .118), (.17, .13), (.176, .122), (.12, .1), (.088, .085)], red, 'chest', sides=26, smooth=6, wr=.05, round_=False)
    m.torus((0, .003, z(.465)), .146, .014, NYLON, 'chest', sides=26, tsides=8, scale=(1, .8, 1.4)); m.box((0, -.128, z(.65)), (.022, .012, .2), STEEL, 'chest', bevel=.003, rot=(-.03, 0, 0))
    m.tube([(-.085, -.03, z(.94)), (-.06, -.09, z(.93)), (.06, -.09, z(.93)), (.085, -.03, z(.94)), (.07, .07, z(.99)), (-.07, .07, z(.99)), (-.085, -.03, z(.94))], [(.018, .034)]*7, red, 'chest', sides=8, smooth=4)
    m.blob([((.052, -.082, cz+.09), (.055, .04, .048)), ((-.052, -.082, cz+.09), (.055, .04, .048))], suit, 'chest', voxel=.012, smooth=4, ratio=.4)
    m.shell((0, -.004, cz-.115), (0, -.004, cz-.02), (.126, .1), (.14, .112), -50, 50, bone, 'spine', th=.014, cut=.4); m.shell((0, .0, cz+.02), (0, .0, cz+.17), (.166, .128), (.165, .118), 14, 60, bone, 'chest', th=.016, cut=.4, mirror=True); m.shell((0, .005, cz-.02), (0, .005, cz+.2), (.162, .125), (.165, .118), 140, 220, bone, 'chest', th=.018, cut=.35)
    m.box((0, .15, cz+.1), (.016, .016, .2), MAGL, 'chest', bevel=.004)
    a, e, w = j['armL'], j['foreL'], j['handL']; h, k, f = j['legL'], j['shinL'], j['footL']
    m.shell((a[0]+.01, 0, a[2]-.1), (a[0]-.012, 0, a[2]+.055), (.074, .082), (.056, .068), 6, 174, bone, 'armL', th=.016, cut=.3, nu=14, mirror=True); m.box((a[0]+.092, 0, a[2]-.035), (.008, .014, .07), MAGL, 'armL', bevel=.002, mirror=True)
    m.shell((e[0]+.003, 0, w[2]+.055), (e[0]+.006, 0, e[2]-.03), (.046, .05), (.057, .062), 10, 190, bone, 'foreL', th=.014, cut=.4, nu=12, mirror=True); m.box((e[0]+.068, 0, e[2]-.12), (.01, .012, .12), MAGL, 'foreL', bevel=.002, mirror=True)
    m.shell((h[0], 0, k[2]+.13), (h[0], 0, h[2]-.09), (.08, .086), (.096, .104), 25, 135, bone, 'legL', th=.015, cut=.45, mirror=True); m.shell((k[0], 0, f[2]+.26), (k[0], 0, k[2]-.075), (.068, .078), (.071, .08), -58, 58, bone, 'shinL', th=.016, cut=.45, mirror=True); m.lathe((k[0], -.058, k[2]), [(.058, -.015), (.054, .014), (.03, .034), (0, .038)], bone, 'shinL', rot=(PI/2, 0, 0), sides=8, scale=(1, 1.3, 1), mirror=True)
    for dz in (-.13, -.17): m.torus((h[0], 0, h[2]+dz-.05), .094, .008, NYLON, 'legL', sides=20, tsides=6, scale=(1, 1.08, 1.6), mirror=True)
    m.box((-h[0]-.1, 0, h[2]-.17), (.03, .08, .16), NYLON, 'legR', bevel=.008); [m.box((-h[0]-.118, -.024+.024*i, h[2]-.1), (.014, .009, .1), STEEL, 'legR', bevel=.002) for i in range(3)]
    # half cape / scarf
    m.torus((0, .004, z(.965)), .078, .026, M('#3a3b42', .9, layer='fabric', t=3), 'chest', sides=20, tsides=10, scale=(1.05, 1, .8), rot=(.1, 0, 0)); m.tube([(.04, .08, z(.95)), (.06, .145, z(.8)), (.065, .165, z(.5)), (.07, .16, z(.2))], [(.05, .01), (.066, .009), (.075, .008), (.05, .006)], M('#3a3b42', .9, layer='fabric', t=3), sides=12, smooth=5, wr=.12, bones=[('scarf1', 0), ('scarf2', .5)], blend=.4)
    c = head(m, j['head'][2], SKIN3, .97, True); hair = M('#1b1a22', .45, noise=.12, wear=.5, layer='wood', t=9)
    m.blob([((0, .022, c+.06), (.09, .104, .076)), ((.03, -.04, c+.092), (.06, .055, .036)), ((0, .075, c+.01), (.066, .045, .07))], hair, 'head', voxel=.011, smooth=3, ratio=.45)
    rg = np.random.default_rng(4)
    for i in range(16): t = i/15; x0 = .05-.1*t; m.tube([(x0*.6, -.02+.05*rg.random(), c+.13), (x0-.05, -.055+.03*t, c+.115-.02*t), (-.075-.015*rg.random(), -.05+.09*t, c+.03), (-.08-.02*rg.random(), -.04+.1*t, c-.06-.05*rg.random())], [.012, .015, .012, .002], hair, 'head', sides=6, smooth=3)
    for i in range(9): g = (i-4)*.022; m.tube([(g, .1, c+.07), (g*1.2, .145, c-.0), (g*1.3, .15, c-.13), (g*.9+.01*rg.normal(), .135, c-.27-.05*rg.random())], [.017, .02, .017, .003], hair, sides=6, smooth=4, bones=[('tail1', 0), ('tail2', .5)], blend=.4)
    m.shell((0, 0, c-.012), (0, 0, c+.045), (.088, .105), (.088, .105), -78, 78, VISOR, 'head', th=.014, cut=.3, nu=16); m.shell((0, 0, c+.012), (0, 0, c+.02), (.101, .119), (.101, .119), -70, 70, MAGL, 'head', th=.003, cut=0, nu=16, nv=1)
    m.shell((0, .0, c-.105), (0, .0, c-.035), (.066, .088), (.078, .1), -58, 58, GUN, 'head', th=.018, cut=.5, nu=12); [m.cyl((x*.045, -.108, c-.075), .019, .026, RUBBER, 'head', rot=(PI/2, 0, x*.5), sides=14, bevel=.004) for x in (1, -1)]; [m.box((x*.093, .015, c+.005), (.014, .05, .04), GUN, 'head', bevel=.004) for x in (1, -1)]
    sockets(m, j); return m.build()

def tontechnik():
    """RESONANZ – signal engineer. Hooded storm coat, bone-conduction cans, amp rig, cable looms."""
    B = biped(**BIP, extra=[('coatB', 'hips', (0, .1, 1.0)), ('coatL', 'hips', (.13, .01, 1.0)), ('coatR', 'hips', (-.13, .01, 1.0))]); j = J(B); m = Model('tontechnik', B, aodist=.3, aostr=1.)
    coat = M('#3a4a50', .8, col2='#2c393e', layer='fabric', t=2.6); under = M('#232429', .85, layer='fabric', t=4); lin = M('#7a5b2c', .75, layer='fabric', t=4); boot = M('#2c2624', .6, layer='leather', t=4)
    legs(m, j, under, boot, 1.02); arms(m, j, coat, M('#2b2826', .6, layer='leather', t=5), 1.12, wr=.1); z = torso(m, j, under, .98, .98); belt(m, j, 1.02, 1.04, pouches=((.105, -.1), (-.105, -.1), (.16, .02)))
    cz, hz = j['chest'][2], j['hips'][2]
    m.tube([(0, .012, z(.1)), (0, .012, z(.3)), (0, .006, z(.6)), (0, .008, z(.8)), (0, .016, z(.93))], [(.17, .13), (.165, .125), (.192, .142), (.196, .134), (.11, .1)], coat, sides=28, smooth=7, wr=.07, round_=False, bones=[('hips', 0), ('spine', .25), ('chest', .55)])
    m.shell((0, 0, z(.1)), (0, 0, z(.86)), (.176, .137), (.17, .135), -11, 11, under, 'chest', th=.006, cut=0, nu=4, nv=8, weights=lambda p: (m.bi['chest'], m.bi['hips'], float(np.clip((cz-p[2])/.3, 0, 1))))
    # coat skirt: overlapping cloth panels
    m.tube([(0, .1, hz+.06), (0, .14, hz-.16), (0, .175, hz-.4), (0, .19, hz-.66)], [(.14, .012), (.17, .013), (.19, .012), (.195, .01)], coat, 'coatB', sides=22, smooth=6, wr=.12); m.tube([(.135, .0, hz+.06), (.165, .005, hz-.16), (.19, .02, hz-.4), (.205, .03, hz-.62)], [(.014, .1), (.014, .118), (.013, .135), (.01, .14)], coat, 'coatL', sides=22, smooth=6, wr=.12, mirror=True)
    m.tube([(.09, -.1, hz+.05), (.13, -.115, hz-.16), (.165, -.112, hz-.4), (.185, -.105, hz-.61)], [.009]*4, lin, 'coatL', sides=6, smooth=4, mirror=True)
    # shoulder amp rig
    for x, b in ((1, 'armL'), (-1, 'armR')):
        a = j[b]; m.shell((a[0]+x*.008, 0, a[2]-.09), (a[0]-x*.02, 0, a[2]+.06), (.09, .1), (.066, .08), 90*x-80, 90*x+80, GUN, b, th=.018, cut=.3, nu=12)
    m.box((.2, .01, z(.87)+.04), (.12, .14, .1), GUN, 'chest', bevel=.014, rot=(0, .25, 0)); m.cyl((.2, -.07, z(.87)+.04), .04, .02, MESH, 'chest', rot=(PI/2, 0, 0), sides=20, bevel=.004); m.torus((.2, -.078, z(.87)+.04), .042, .006, CYANL, 'chest', rot=(PI/2, 0, 0), sides=22, tsides=6)
    m.box((0, .185, cz+.08), (.27, .1, .34), GUN, 'chest', bevel=.02); m.box((0, .24, cz+.17), (.2, .02, .06), M('#0c2026', .1, layer='plain'), 'chest', bevel=.004); [m.box((-.08+.02*i, .252, cz+.155+.006*(i*7 % 4)), (.009, .006, .012+.012*(i*7 % 4)), CYANL, 'chest', bevel=.001) for i in range(9)]
    for i in range(3): m.cyl((-.08+.08*i, .245, cz+.03), .024, .025, STEEL, 'chest', rot=(PI/2, 0, 0), sides=16, bevel=.004)
    for i, (x, s_) in enumerate(((.12, 1), (.09, 1), (-.12, -1), (-.09, -1))): m.tube([(x, .2, cz-.05), (x*1.5, .22, cz-.2-.03*i), (x*1.6, .12, cz-.3), (x*1.35, .02, hz+.04)], [.009]*4, (M('#8a2c25', .6), RUBBER, M('#2f6f78', .6), RUBBER)[i], 'chest', sides=7, smooth=5)
    m.box((.05, -.146, cz+.08), (.07, .02, .1), GUN, 'chest', bevel=.006); m.box((.05, -.158, cz+.095), (.052, .006, .045), CYANL, 'chest', bevel=.002)
    # mixer gauntlet
    x, zz = j['handL'][0], j['handL'][2]; m.shell((x+.003, 0, zz+.05), (x+.008, 0, zz+.24), (.05, .055), (.066, .072), 5, 185, GUN, 'foreL', th=.02, cut=.3, nu=14); m.box((x+.085, 0, zz+.15), (.016, .075, .15), CARB, 'foreL', bevel=.004)
    for i in range(3): m.box((x+.095, -.024+.024*i, zz+.15), (.004, .005, .11), VISOR, 'foreL', bevel=0); m.box((x+.099, -.024+.024*i, zz+.12+.035*i), (.012, .014, .018), (CYANL, AMBER, CYANL)[i], 'foreL', bevel=.002)
    m.shell((-x-.003, 0, zz+.06), (-x-.006, 0, zz+.22), (.05, .055), (.064, .07), 180, 350, GUN, 'foreR', th=.014, cut=.4, nu=12)
    c = head(m, j['head'][2], SKIN2, 1.0); hood = coat
    m.blob([((0, -.05, c-.095), (.055, .05, .04)), ((.052, -.03, c-.065), (.028, .045, .045)), ((-.052, -.03, c-.065), (.028, .045, .045)), ((0, -.098, c-.047), (.028, .012, .009))], M('#17140f', .9, layer='fabric', t=12), 'head', voxel=.01, smooth=2, ratio=.5)
    # hood shell
    m.shell((0, .014, c-.13), (0, .022, c+.075), (.128, .142), (.118, .138), 52, 308, hood, 'head', th=.012, cut=0, bulge=.014, nu=26, nv=8); m.blob([((0, .035, c+.07), (.122, .138, .085))], hood, 'head', voxel=.014, smooth=2, ratio=.35); m.tube([(-.1, -.075, c-.12), (-.118, -.085, c-.0), (-.095, -.098, c+.09), (0, -.108, c+.128), (.095, -.098, c+.09), (.118, -.085, c-.0), (.1, -.075, c-.12)], [.016]*7, hood, 'head', sides=8, smooth=5)
    m.torus((0, .02, z(.96)), .115, .035, hood, 'chest', sides=24, tsides=10, scale=(1.15, 1.05, .8), rot=(.12, 0, 0))
    m.shell((0, 0, c-.004), (0, 0, c+.05), (.085, .103), (.086, .104), -68, 68, VISOR, 'head', th=.016, cut=.35, nu=14); m.shell((0, 0, c+.02), (0, 0, c+.028), (.1, .119), (.1, .119), -56, 56, CYANL, 'head', th=.003, cut=0, nu=14, nv=1)
    for s_ in (1, -1): m.cyl((s_*.142, .02, c+.0), .055, .04, GUN, 'head', rot=(0, PI/2, 0), sides=22, bevel=.01); m.torus((s_*.163, .02, c), .036, .006, CYANL, 'head', rot=(0, PI/2, 0), sides=20, tsides=6); m.box((s_*.142, .02, c+.09), (.02, .03, .1), STEEL, 'head', bevel=.005, rot=(0, -s_*.25, 0))
    m.tube([(-.145, -.02, c-.03), (-.12, -.1, c-.075), (-.045, -.128, c-.08)], [.005]*3, STEEL, 'head', sides=6, smooth=3); m.ball((-.04, -.128, c-.08), .012, RUBBER, 'head', seg=8)
    sockets(m, j); return m.build()
