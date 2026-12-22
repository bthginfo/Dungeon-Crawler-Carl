"""Third gear generation (level 18 and up) and the machines of the special rooms."""
from items import *
from items import _bl, _coil, _torso, _glove, _boot, _chip, _mod
IVO = M('#e6dcc4', .34, .1, wear=.6, layer='paint', t=1.6); BORD = M('#5a1424', .38, .25, wear=.8, layer='paint', t=1.8); GOLD = M('#d2a24a', .22, .95, wear=.6, layer='metal', t=2); INK = M('#14181f', .35, .5, wear=.7, layer='paint', t=2); WOODY = M('#6b4427', .5, wear=.7, layer='wood', t=1.4)
def w_hammer4():
    """a bronze bell for a head, its clapper glows"""
    m = I('w_hammer4'); shaft(m, -.34, .8, .022, INK); m.lathe((0, 0, -.36), [(0, -.06), (.03, -.045), (.038, 0), (.024, .03)], GOLD, sides=14)
    prof = [(.05, -.02), (.085, .0), (.1, .06), (.112, .15), (.135, .22), (.172, .27), (.178, .29), (.16, .295), (.12, .24), (.1, .16), (.085, .07)]
    for s in (1, -1): m.lathe((0, s*.05, .93), prof, GOLD, rot=(-PI/2*s, 0, 0), sides=30); m.torus((0, s*.3, .93), .15, .007, AMBER, rot=(PI/2, 0, 0), sides=32, tsides=6); m.ball((0, s*.29, .93), .06, AMBER, seg=14); m.torus((0, s*.15, .93), .108, .008, BORD, rot=(PI/2, 0, 0), sides=28, tsides=6)
    m.box((0, 0, .93), (.17, .16, .19), INK, bevel=.02); m.box((0, 0, 1.04), (.09, .1, .05), GOLD, bevel=.012); m.bolts([(x*.088, y*.05, z) for x in (1, -1) for y in (1, -1) for z in (.87, .99)], .011, GOLD, rot=(0, PI/2, 0)); m.lathe((0, 0, .76), [(.024, -.05), (.05, 0), (.05, .04), (.03, .08)], GOLD, sides=16)
    m.tube([(.028, 0, .22), (.06, .03, .45), (.08, .03, .7), (.06, .02, .86)], [.009]*4, RUBBER, sides=7, smooth=4); return m.build()
def w_blade4():
    """guillotine cutters: straight heavy edge with a perforated spine"""
    m = I('w_blade4'); m.cyl((0, 0, 0), .018, .17, GRIP, sides=12, scale=(1, 1.35, 1)); m.box((0, 0, .098), (.044, .11, .03), GOLD, bevel=.008); m.lathe((0, 0, -.095), [(0, -.025), (.022, -.012), (.022, .012)], GOLD, sides=12); m.box((0, .012, .15), (.03, .06, .08), INK, bevel=.008)
    _bl(m, [(-.055, .022, .16), (-.06, .024, .3), (-.062, .022, .46), (-.058, .018, .58), (-.03, .022, .68), (.012, .024, .74)], .007)
    m.box((0, .022, .4), (.017, .02, .46), INK, bevel=.003); [m.box((0, .022, .2+.05*i), (.021, .009, .022), REDL, bevel=0) for i in range(9)]; m.tube([(0, .034, .13), (0, .05, .22), (0, .042, .36)], [.006]*3, GOLD, sides=7, smooth=3); return m.build()
def w_staff4():
    """broadcast mast: lattice, dish and warning light"""
    m = I('w_staff4'); shaft(m, -.64, .5, .019, INK, grips=((-.12, .12), (.24, .38))); m.lathe((0, 0, -.66), [(0, -.08), (.018, -.03), (.03, 0), (.019, .03)], GOLD, sides=12)
    L = [(.045*math.cos(a), .045*math.sin(a)) for a in (PI/6, PI*5/6, PI*1.5)]
    for x, y in L: m.tube([(x*1.25, y*1.25, .48), (x*.95, y*.95, .8), (x*.45, y*.45, 1.2)], [.007, .006, .005], REDP4, sides=6, smooth=0)
    for i in range(6):
        z0, z1 = .5+.11*i, .61+.11*i; k0, k1 = 1.22-.13*i, 1.1-.13*i
        for j in range(3): a, b = L[j], L[(j+1) % 3]; m.tube([(a[0]*k0, a[1]*k0, z0), (b[0]*k1, b[1]*k1, z1)], [.0035, .0035], IVO if i % 2 else REDP4, sides=5, smooth=0)
    m.lathe((0, 0, .48), [(.02, -.06), (.05, -.03), (.066, 0), (.05, .02)], GOLD, sides=16)
    m.lathe((0, -.09, .9), [(0, .0), (.05, .008), (.1, .034), (.125, .062), (.12, .064), (.095, .042), (.05, .018), (0, .01)], IVO, rot=(PI/2, 0, 0), sides=28); m.tube([(0, -.09, .9), (0, -.18, .9)], [.006, .004], STEEL, sides=6, smooth=0); m.ball((0, -.185, .9), .02, REDL, seg=12); m.tube([(0, -.03, .9), (0, -.09, .9)], [.018, .018], INK, sides=8, smooth=0)
    m.ball((0, 0, 1.23), .03, REDL, seg=14); m.tube([(0, 0, 1.24), (0, 0, 1.38)], [.004, .002], STEEL, sides=5, smooth=0); _coil(m, .4, .026, 6, .08, GOLD); return m.build()
REDP4 = M('#a3272b', .42, .3, wear=.9, layer='paint', t=2)
def g_helm3():
    m = I('g_helm3'); m.blob([((0, .03, .03), (.13, .145, .13)), ((0, .02, -.05), (.115, .125, .08))], INK, voxel=.012, smooth=4, ratio=.5); m.box((0, -.13, .02), (.21, .07, .16), INK, bevel=.03, seg=3); m.box((0, -.166, .02), (.17, .012, .12), LENS, bevel=.02, seg=3)
    [m.box((0, -.174, .055-.02*i), (.14-.01*abs(i-2), .003, .005), AMBER, bevel=0) for i in range(5)]; m.torus((0, .02, .02), .142, .01, GOLD, rot=(0, .0, 0), sides=34, tsides=6); m.box((0, .03, .165), (.034, .2, .024), BORD, bevel=.008)
    for x in (1, -1): m.cyl((x*.135, .03, .0), .045, .034, GOLD, rot=(0, PI/2, 0), sides=20, bevel=.007); m.cyl((x*.155, .03, .0), .026, .012, AMBER, rot=(0, PI/2, 0), sides=16, bevel=.002)
    m.tube([(.14, .06, .02), (.15, .09, .13), (.15, .1, .24)], [.006, .004, .002], STEEL, sides=6, smooth=2); m.shell((0, 0, -.13), (0, 0, -.045), (.095, .115), (.116, .134), -65, 65, IVO, th=.02, cut=.4, nu=14); return m.build()
def g_torso3():
    return _torso('g_torso3', BORD, INK, AMBER, True)
def g_glove3(): return _glove('g_glove3', BORD, REDL, True)
def g_boot3(): return _boot('g_boot3', BORD, AMBER, True)
def g_chip4(): return _chip('g_chip4', VIOL, 1)
def g_mod5(): return _mod('g_mod5', lambda m: ([m.torus((0, -.06-.028*i, 0), .075-.016*i, .008, (GOLD, VIOL, GOLD, VIOL)[i], rot=(PI/2, 0, 0), sides=28, tsides=7) for i in range(4)], m.tube([(0, -.04, 0), (0, -.19, 0)], [.014, .006], STEEL, sides=10, smooth=0), m.ball((0, -.2, 0), .016, VIOL, seg=12)))
# ---- machines for special rooms; bone 'arm' turns when used
def P4(n, bones=None): return Model(n, bones) if bones else Model(n)
def e_wheel():
    m = P4('e_wheel', [('arm', 'root', (0, -.16, 1.5))]); m.box((0, .05, .12), (1.3, .7, .24), INK, bevel=.05); m.box((0, .08, .8), (.26, .2, 1.4), BORD, bevel=.03); m.torus((0, -.06, 1.5), .82, .05, GOLD, rot=(PI/2, 0, 0), sides=48, tsides=10)
    cs = [BORD, IVO, INK, M('#1f5f66', .4, .2, wear=.6, layer='paint', t=2)]
    for i in range(12):
        a = 2*PI*(i+.5)/12; bm = bmesh.new(); pts = [(0, 0)]+[(.78*math.cos(a+t), .78*math.sin(a+t)) for t in (-.26, -.13, 0, .13, .26)]
        f = [bm.verts.new((x, -.2, 1.5+z)) for x, z in pts]; b = [bm.verts.new((x, -.14, 1.5+z)) for x, z in pts]; bm.faces.new(f[::-1]); bm.faces.new(b); [bm.faces.new((f[k], f[(k+1) % 6], b[(k+1) % 6], b[k])) for k in range(6)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m.add(bm, cs[i % 4], 'arm')
        e = 2*PI*i/12; m.ball((.8*math.cos(e), -.17, 1.5+.8*math.sin(e)), .032, AMBER if i % 2 else REDL, 'arm', seg=10); m.box((.55*math.cos(a), -.205, 1.5+.55*math.sin(a)), (.1, .012, .1), GOLD if i % 3 else AMBER, 'arm', rot=(0, -a, 0), bevel=.01)
    m.cyl((0, -.22, 1.5), .12, .06, GOLD, 'arm', rot=(PI/2, 0, 0), sides=24, bevel=.015); m.box((0, -.2, 2.36), (.1, .1, .16), REDL, bevel=.02)
    [m.cyl((x, -.32, .3), .06, .06, AMBER, sides=14, bevel=.01) for x in (-.4, .4)]; m.box((0, -.31, .19), (.5, .03, .1), LENS, bevel=.01); return m.build()
def e_clock():
    """punch clock: two hands race against the shift"""
    m = P4('e_clock', [('arm', 'root', (0, -.26, 1.55))]); m.box((0, 0, .1), (.95, .7, .2), INK, bevel=.04); m.box((0, .02, 1.02), (.72, .42, 1.7), WOODY, bevel=.04); m.box((0, -.2, .75), (.5, .03, .7), INK, bevel=.02); m.lathe((0, -.19, 1.55), [(.285, .0), (.33, .015), (.33, .06), (.285, .05)], GOLD, rot=(PI/2, 0, 0), sides=40); m.cyl((0, -.215, 1.55), .285, .01, IVO, rot=(PI/2, 0, 0), sides=40, bevel=0)
    for i in range(12): a = 2*PI*i/12; m.box((.24*math.sin(a), -.225, 1.55+.24*math.cos(a)), (.014, .008, .05 if i % 3 else .075), INK if i else REDL, rot=(0, a, 0), bevel=0)
    m.box((0, -.245, 1.64), (.018, .008, .22), REDL, 'arm', bevel=.002); m.box((.06, -.238, 1.55), (.15, .008, .024), INK, bevel=.002); m.cyl((0, -.25, 1.55), .022, .03, GOLD, 'arm', rot=(PI/2, 0, 0), sides=14)
    m.box((0, -.23, .98), (.34, .05, .1), GOLD, bevel=.012); m.box((0, -.262, .98), (.26, .01, .022), LENS, bevel=0); m.box((.02, -.3, 1.03), (.16, .12, .012), IVO, bevel=0, rot=(.35, 0, 0)); [m.box((-.16+.16*i, -.22, .62), (.1, .02, .32), IVO, bevel=.004) for i in range(3)]; m.lathe((0, 0, 1.9), [(.2, 0), (.19, .05), (.12, .12), (.03, .15), (0, .15)], GOLD, sides=24); m.ball((0, 0, 2.08), .06, REDL, seg=12); return m.build()
def e_cage():
    """transport cage: whoever opens it asked for it"""
    m = P4('e_cage', [('arm', 'root', (-.62, -.66, 1.1))]); m.box((0, 0, .1), (1.5, 1.5, .2), INK, bevel=.04); m.box((0, 0, 2.15), (1.5, 1.5, .16), INK, bevel=.04); [m.box((x*.68, y*.68, 1.12), (.1, .1, 2.0), BORD, bevel=.02) for x in (1, -1) for y in (1, -1)]
    for i in range(6): t = -.5+.2*i; m.cyl((t, .68, 1.12), .024, 1.95, STEEL, sides=8, bevel=0); m.cyl((.68, t, 1.12), .024, 1.95, STEEL, sides=8, bevel=0); m.cyl((-.68, t, 1.12), .024, 1.95, STEEL, sides=8, bevel=0); m.cyl((t, -.68, 1.12), .024, 1.85, STEEL, 'arm', sides=8, bevel=0)
    m.box((0, -.68, 1.98), (1.2, .06, .07), GOLD, 'arm', bevel=.01); m.box((0, -.68, .3), (1.2, .06, .07), GOLD, 'arm', bevel=.01); m.box((.45, -.73, 1.15), (.16, .09, .22), GOLD, 'arm', bevel=.025); m.box((.45, -.78, 1.15), (.05, .02, .07), REDL, 'arm', bevel=0)
    m.box((0, -.77, 2.17), (.8, .02, .12), AMBER, bevel=.01); [m.tube([(x*.5, .2, .21), (x*.35, -.1, .24), (x*.42, -.4, .21)], [.02]*3, STEEL, sides=7, smooth=3) for x in (1, -1)]; [m.box((.2*i-.3, .3-.2*(i % 2), .23), (.16, .1, .03), IVO, bevel=.004, rot=(0, 0, i*.9)) for i in range(4)]; m.lathe((0, 0, 2.23), [(.12, 0), (.13, .06), (.07, .12), (0, .14)], REDL, sides=18); return m.build()
PACKS = {'items2': [w_hammer4, w_blade4, w_staff4, g_helm3, g_torso3, g_glove3, g_boot3, g_chip4, g_mod5, e_wheel, e_clock, e_cage]}
