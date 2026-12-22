"""Weapons, wearable gear, pickups, gadgets and the four residents of the dressing room."""
from heroes import *
ORG = M('#c8662a', .45, .3, wear=1., layer='paint', t=1.6); WHT = M('#d9d2c4', .42, .05, wear=.8, layer='paint', t=1.8); RED = M('#9c2338', .5, .1, wear=.8, layer='paint', t=2); TEAL = M('#2c6a72', .5, .2, wear=.8, layer='paint', t=2); YEL = M('#c79a22', .45, .2, wear=1., layer='paint', t=2); GRIP = M('#26262b', .8, layer='rubber', t=6); COPPER = M('#b4643a', .3, .95, wear=.4, layer='metal', t=3); BLADE = M('#cfd6dc', .16, .95, wear=.9, layer='metal', t=.8); LENS = M('#071018', .04, .5, wear=0, layer='plain')
GRNL, VIOL, WHTL = glow('#4dff8e', 3.4), glow('#a86bff', 3.6), glow('#e8f4ff', 3.6)
def I(n, **k): return Model(n, ground=False, aodist=k.get('ao', .12), aostr=1.)
def shaft(m, z0, z1, r, mat=DARKST, grips=((-.12, .12), (.3, .5))):
    m.cyl((0, 0, (z0+z1)/2), r, z1-z0, mat, sides=14, bevel=.004)
    for a, b in grips: m.cyl((0, 0, (a+b)/2), r*1.28, b-a, GRIP, sides=14, bevel=.006); [m.torus((0, 0, a+(b-a)*i/5), r*1.3, .004, GRIP, sides=14, tsides=5) for i in range(1, 5)]
# ---- Brecher: hammers, grip at origin, head up
def w_hammer1():
    m = I('w_hammer1'); shaft(m, -.32, .86, .021); m.lathe((0, 0, -.34), [(.0, -.05), (.03, -.04), (.034, 0), (.022, .03)], STEEL, sides=12)
    m.box((0, 0, .93), (.17, .44, .19), GUN, bevel=.022, seg=3); m.box((0, 0, .93), (.186, .16, .206), ORG, bevel=.014)
    for y in (1, -1):
        m.cyl((0, y*.265, .93), .098, .1, STEEL, rot=(PI/2, 0, 0), sides=20, bevel=.016); m.cyl((0, y*.21, .93), .078, .06, DARKST, rot=(PI/2, 0, 0), sides=18); m.torus((0, y*.215, .93), .086, .007, AMBER, rot=(PI/2, 0, 0), sides=22, tsides=6)
        for x in (1, -1): m.cyl((x*.1, y*.1, .93), .014, .2, STEEL, rot=(PI/2, 0, 0), sides=10); m.bolts([(x*.097, y*.05, 1.0), (x*.097, y*.05, .86)], .01, STEEL, rot=(0, PI/2, 0))
    m.tube([(.03, 0, .3), (.06, .0, .5), (.085, .05, .72), (.09, .06, .85)], [.009]*4, RUBBER, sides=7, smooth=4); m.tube([(-.03, 0, .34), (-.06, 0, .55), (-.08, -.05, .74), (-.088, -.06, .85)], [.007]*4, M('#8a2c25', .6), sides=7, smooth=4)
    m.box((0, 0, .8), (.07, .08, .1), DARKST, bevel=.01); m.box((0, -.02, 1.037), (.05, .1, .012), VISOR, bevel=.003); m.box((0, -.02, 1.045), (.03, .07, .004), AMBER, bevel=0); return m.build()
def w_hammer2():
    m = I('w_hammer2'); shaft(m, -.32, .84, .023, STEEL); m.cyl((0, 0, -.33), .035, .05, RED, sides=8, bevel=.008)
    m.cyl((0, .02, .95), .085, .5, DARKST, rot=(PI/2, 0, 0), sides=20, bevel=.02)
    m.lathe((0, -.22, .95), [(.165, -.05), (.172, -.03), (.172, .03), (.165, .05), (.1, .062), (.09, .04)], STEEL, rot=(PI/2, 0, 0), sides=28); [m.cyl((.12*math.cos(a), -.285, .95+.12*math.sin(a)), .016, .03, DARKST, rot=(PI/2, 0, 0), sides=6, bevel=.003) for a in np.linspace(0, 2*PI, 7)[:-1]]
    m.lathe((0, .26, .95), [(.12, -.05), (.125, .05), (.06, .09), (0, .1)], RED, rot=(-PI/2, 0, 0), sides=18); m.box((0, .03, .95), (.2, .13, .2), GUN, bevel=.018); m.torus((0, -.15, .95), .092, .008, REDL, rot=(PI/2, 0, 0), sides=22, tsides=6); m.torus((0, .17, .95), .09, .006, REDL, rot=(PI/2, 0, 0), sides=22, tsides=6)
    m.tube([(.025, 0, .2), (.07, .06, .45), (.09, .12, .75), (.05, .14, .9)], [.011]*4, COPPER, sides=8, smooth=4); return m.build()
def w_hammer3():
    m = I('w_hammer3'); shaft(m, -.32, .9, .02); m.box((0, .06, .92), (.1, .2, .2), YEL, bevel=.018); m.cyl((0, .14, .92), .075, .15, GUN, rot=(0, PI/2, 0), sides=18, bevel=.01); m.greeble((.05, .1, .92), (.14, .14), 5, [DARKST, STEEL], seed=3, axis='x', depth=(.006, .02))
    bm = bmesh.new(); n = 26; R = [(.235 if i % 2 else .2) for i in range(n*2)]; vs = []
    for s_ in (.006, -.006): vs.append([bm.verts.new((s_, -.13+r*math.cos(PI*i/n), .95+r*math.sin(PI*i/n))) for i, r in enumerate(R)])
    bm.faces.new(vs[0]); bm.faces.new(vs[1][::-1]); [bm.faces.new((vs[0][i], vs[1][i], vs[1][(i+1) % len(R)], vs[0][(i+1) % len(R)])) for i in range(len(R))]; m.add(bm, BLADE)
    m.shell((0, 0, 0), (0, 0, .001), .1, .1, 0, 1, GUN) if False else None
    for s_ in (1, -1): m.cyl((s_*.02, -.13, .95), .06, .016, GUN, rot=(0, PI/2, 0), sides=18, bevel=.004); m.torus((s_*.012, -.13, .95), .14, .004, AMBER, rot=(0, PI/2, 0), sides=30, tsides=5)
    m.tube([(0, .02, 1.05), (0, -.08, 1.2), (0, -.22, 1.18), (0, -.33, 1.08)], [.02, .022, .02, .012], YEL, sides=8, smooth=4); return m.build()
# ---- Klinge: one blade per model (mirrored in game), grip at origin, edge towards -Y
def _bl(m, prof, th, mat=BLADE, x=0):
    """prof = [(y_edge, y_back, z)]"""
    bm = bmesh.new(); L, E, Rr = [], [], []
    for e, b, z in prof: E.append(bm.verts.new((x, e, z))); mid = b*.62+e*.38; L.append((bm.verts.new((x+th, mid, z)), bm.verts.new((x+th*.8, b, z)))); Rr.append((bm.verts.new((x-th, mid, z)), bm.verts.new((x-th*.8, b, z))))
    for i in range(len(prof)-1):
        for q in ((E[i], L[i][0], L[i+1][0], E[i+1]), (L[i][0], L[i][1], L[i+1][1], L[i+1][0]), (E[i+1], Rr[i+1][0], Rr[i][0], E[i]), (Rr[i+1][0], Rr[i+1][1], Rr[i][1], Rr[i][0]), (L[i][1], Rr[i][1], Rr[i+1][1], L[i+1][1])): bm.faces.new(q)
    bm.faces.new((E[0], Rr[0][0], Rr[0][1], L[0][1], L[0][0])); bm.faces.new((E[-1], L[-1][0], L[-1][1], Rr[-1][1], Rr[-1][0])); m.add(bm, mat, angle=20)
def w_blade1():
    m = I('w_blade1'); m.cyl((0, 0, 0), .017, .15, GRIP, sides=12, scale=(1, 1.3, 1)); m.box((0, -.005, .085), (.035, .085, .025), GUN, bevel=.006); m.lathe((0, 0, -.085), [(0, -.02), (.018, -.012), (.02, .01)], STEEL, sides=10)
    _bl(m, [(-.034, .02, .1), (-.04, .022, .2), (-.045, .018, .34), (-.044, .004, .45), (-.036, -.02, .53), (-.03, -.028, .56)], .0055); m.box((0, .016, .24), (.007, .008, .25), MAGL, bevel=.001); m.box((0, -.004, .17), (.014, .022, .11), CARB, bevel=.003); return m.build()
def w_blade2():
    m = I('w_blade2'); m.tube([(0, .01, -.13), (0, 0, 0), (0, -.002, .1)], [(.014, .02)]*3, NYLON, sides=12, smooth=3); [m.box((0, 0, -.1+.032*i), (.031, .032, .01), M('#9c2338', .8, layer='fabric', t=6), bevel=.003, rot=(.5 if i % 2 else -.5, 0, 0)) for i in range(7)]
    m.lathe((0, -.002, .11), [(.02, -.008), (.046, -.006), (.048, .006), (.02, .008)], GUN, sides=20, scale=(.8, 1.15, 1)); pr = [(-.018+.03*t*t, .016+.03*t*t-.004*t, .12+.62*t) for t in np.linspace(0, .94, 10)]; _bl(m, pr+[(.018, .024, .76)], .0045)
    m.tube([(0, y-.003, z) for y, _, z in pr[1:]], [(.0032, .0016)]*9, CYANL, sides=6, smooth=1); m.box((0, 0, .135), (.02, .04, .03), BRASS, bevel=.004); return m.build()
def w_blade3():
    m = I('w_blade3'); m.cyl((0, 0, 0), .018, .16, GRIP, sides=12, scale=(1, 1.25, 1)); m.box((0, .0, .1), (.05, .07, .06), TEAL, bevel=.01); m.cyl((0, .0, .1), .026, .062, STEEL, rot=(0, PI/2, 0), sides=16, bevel=.004)
    pts = []; 
    for t in np.linspace(0, 1, 13): a = .25+2.1*t; R0, R1 = .23, .23-.075*(1-t)**.6*(.4+math.sin(PI*min(1, t*1.1))*.9); pts.append((.16-R0*math.cos(a)*1.0, .16-R1*math.cos(a), .16+R0*math.sin(a)))
    pr = [(.17-.25*math.sin(.3+1.75*t), .17-(.25-.07*(1-t**2))*math.sin(.3+1.75*t), .12+.36*t) for t in np.linspace(0, 1, 11)]; _bl(m, pr, .006); m.tube([(0, b+.004, z) for _, b, z in pr[:-1]], [(.004, .003)]*10, GRNL, sides=6, smooth=1); m.tube([(0, .02, .13), (0, .04, .2), (0, .03, .28)], [.008]*3, COPPER, sides=7, smooth=3); return m.build()
# ---- Resonanz: staffs
def _coil(m, z, r, n, h, mat=COPPER, w=.006): m.tube([(r*math.cos(t*2*PI*n), r*math.sin(t*2*PI*n), z+h*t) for t in np.linspace(0, 1, n*12)], [w]*(n*12), mat, sides=6, smooth=0)
def w_staff1():
    m = I('w_staff1'); shaft(m, -.62, .72, .017, GUN, grips=((-.12, .12),)); m.lathe((0, 0, -.64), [(0, -.06), (.02, -.03), (.024, 0), (.017, .02)], STEEL, sides=12); _coil(m, .42, .026, 7, .2)
    for a in (0, 2*PI/3, 4*PI/3): c, s_ = math.cos(a), math.sin(a); m.tube([(.02*c, .02*s_, .7), (.075*c, .075*s_, .78), (.09*c, .09*s_, .9), (.045*c, .045*s_, 1.02)], [.012, .013, .011, .004], TEAL, sides=8, smooth=4)
    m.ball((0, 0, .89), .04, CYANL, seg=16); m.torus((0, 0, .89), .062, .005, STEEL, rot=(.5, .3, 0), sides=26, tsides=6); m.lathe((0, 0, .72), [(.02, -.03), (.036, 0), (.036, .03), (.02, .05)], GUN, sides=14); m.box((.022, 0, .3), (.014, .03, .07), VISOR, bevel=.003); m.box((.03, 0, .3), (.003, .02, .05), CYANL, bevel=0); return m.build()
def w_staff2():
    m = I('w_staff2'); shaft(m, -.62, .7, .016, STEEL, grips=((-.12, .12),)); 
    for x in (1, -1): m.tube([(x*.01, 0, .68), (x*.06, 0, .76), (x*.065, 0, .92), (x*.05, 0, 1.12)], [.012, .013, .011, .008], STEEL, sides=10, smooth=4)
    for i in range(4): m.tube([(-.055, 0, .82+.07*i), (0, 0, .8+.07*i), (.055, 0, .82+.07*i)], [.0035]*3, MAGL, sides=5, smooth=2)
    m.lathe((0, 0, .66), [(.018, -.05), (.04, -.02), (.045, .02), (.02, .05)], RED, sides=16); m.cyl((0, -.045, .66), .02, .02, MAGL, rot=(PI/2, 0, 0), sides=14, bevel=.003); m.lathe((0, 0, -.63), [(0, -.09), (.012, -.04), (.022, 0), (.016, .02)], BLADE, sides=6); _coil(m, .46, .022, 5, .12, BRASS); return m.build()
def w_staff3():
    m = I('w_staff3'); shaft(m, -.62, .7, .02, DARKST, grips=((-.12, .12), (.28, .42))); m.box((0, 0, .84), (.17, .15, .26), GUN, bevel=.02); [m.lathe((0, s_*.08, .84), [(.0, .006), (.03, .004), (.034, .016), (.07, .03), (.078, .02), (.078, 0)], RUBBER, rot=(PI/2 if s_ < 0 else -PI/2, 0, 0), sides=24) for s_ in (1, -1)]
    [m.torus((0, s_*.088, .84), .08, .006, VIOL, rot=(PI/2, 0, 0), sides=28, tsides=6) for s_ in (1, -1)]; _bl(m, [(-.03, .03, .97), (-.036, .036, 1.03), (-.022, .022, 1.16), (-.002, .002, 1.28)], .012, BLADE); m.bolts([(x, -.078, z) for x in (.07, -.07) for z in (.73, .95)], .008, STEEL); m.tube([(.02, 0, .45), (.06, .02, .6), (.07, .02, .72)], [.009]*3, RUBBER, sides=7, smooth=3); return m.build()
# ---- gear (icons and floor drops)
def g_helm1():
    m = I('g_helm1'); m.blob([((0, .02, .03), (.12, .14, .12)), ((0, .0, -.05), (.105, .12, .08))], GUN, voxel=.012, smooth=4, ratio=.5); m.shell((0, 0, -.02), (0, .01, .07), (.112, .13), (.115, .13), -75, 75, VISOR, th=.02, cut=.3, nu=18, nv=8, bulge=.012); m.shell((0, 0, .002), (0, 0, .012), (.137, .156), (.137, .156), -60, 60, CYANL, th=.003, cut=0, nu=16, nv=1); m.shell((0, 0, -.13), (0, 0, -.04), (.09, .11), (.112, .128), -65, 65, WHT, th=.02, cut=.4, nu=14); [m.cyl((x*.125, .02, 0), .04, .03, STEEL, rot=(0, PI/2, 0), sides=18, bevel=.006) for x in (1, -1)]; m.box((0, .02, .15), (.03, .2, .02), WHT, bevel=.008); return m.build()
def g_helm2():
    m = I('g_helm2'); m.blob([((0, .02, .04), (.13, .15, .12)), ((0, .04, -.04), (.12, .12, .09))], M('#3b4438', .5, .2, wear=1, layer='paint', t=2), voxel=.012, smooth=4, ratio=.5); m.shell((0, 0, .0), (0, 0, .05), (.128, .15), (.13, .152), -80, 80, GUN, th=.025, cut=.2, nu=18)
    for x in (.045, -.045): m.cyl((x, -.175, .03), .032, .06, GUN, rot=(PI/2, 0, 0), sides=18, bevel=.006); m.cyl((x, -.207, .03), .024, .006, GRNL, rot=(PI/2, 0, 0), sides=18, bevel=.001)
    m.shell((0, 0, -.13), (0, 0, -.02), (.1, .12), (.122, .142), -60, 60, CARB, th=.02, cut=.4, nu=14); [m.box((x*.14, .02, .01), (.03, .08, .1), NYLON, bevel=.01) for x in (1, -1)]; m.box((.09, .08, .16), (.012, .012, .12), STEEL, bevel=.002); m.greeble((0, .16, .05), (.12, .1), 0, [GUN]); return m.build()
def _torso(n, a, b, g, heavy):
    m = I(n, ao=.2); m.tube([(0, 0, -.24), (0, 0, -.1), (0, -.005, .08), (0, 0, .2), (0, .01, .27)], [(.15, .11), (.15, .11), (.185, .135), (.17, .12), (.09, .08)], NYLON, sides=26, smooth=5, wr=.03)
    for s_ in (1, -1): m.shell((0, 0, -.02), (0, 0, .2), (.192, .142), (.185, .13), 5 if s_ > 0 else -74, 74 if s_ > 0 else -5, a, th=.03, cut=.35, bulge=.014)
    for i in range(3): m.shell((0, 0, -.1-.07*i), (0, 0, -.045-.07*i), (.168, .126), (.175, .13), -52, 52, b, th=.02, cut=.3)
    m.shell((0, 0, -.18), (0, 0, .2), (.165, .125), (.18, .13), 110, 250, b, th=.03, cut=.3); m.box((0, -.178, .1), (.04, .014, .09), g, bevel=.004)
    for x in (1, -1): m.tube([(x*.11, -.12, .17), (x*.12, -.02, .27), (x*.11, .11, .19)], [(.03, .012)]*3, NYLON, sides=8, smooth=4); m.box((x*.12, -.075, .245), (.05, .03, .03), STEEL, bevel=.006)
    if heavy: [m.shell((x*.2, 0, .1), (x*.17, 0, .22), (.09, .11), (.06, .09), 90*x-80, 90*x+80, a, th=.024, cut=.25, nu=14) for x in (1, -1)]; [m.box((x*.1, -.165, .06), (.07, .025, .06), b, bevel=.008) for x in (1, -1)]
    return m.build()
def g_torso1(): return _torso('g_torso1', WHT, GUN, CYANL, False)
def g_torso2(): return _torso('g_torso2', M('#3c4a5c', .45, .4, wear=1, layer='paint', t=2), CARB, AMBER, True)
def _glove(n, a, g, servo):
    m = I(n); m.tube([(0, .01, -.17), (0, 0, -.06), (0, 0, .0)], [(.056, .062), (.045, .052), (.04, .048)], LEATHER, sides=18, smooth=4, wr=.05); m.blob([((0, 0, .05), (.036, .05, .055)), ((0, -.005, .09), (.032, .052, .035))], LEATHER, voxel=.009, smooth=3, ratio=.5)
    for i in range(4): y = -.04+.026*i; m.tube([(.0, y, .1), (.008, y, .15), (-.004, y, .185), (-.022, y, .2)], [.013, .013, .012, .01], LEATHER, sides=9, smooth=3); m.box((.022, y, .125), (.014, .021, .032), a, bevel=.005); m.box((.018, y, .165), (.012, .019, .024), a, bevel=.004)
    m.tube([(0, -.045, .03), (-.01, -.08, .06), (-.012, -.088, .1)], [.016, .015, .012], LEATHER, sides=9, smooth=3); m.shell((0, 0, -.17), (0, 0, -.03), (.06, .066), (.05, .056), 10, 170, a, th=.018, cut=.35, nu=14); m.box((.04, 0, .06), (.016, .07, .05), GUN, bevel=.006); m.box((.05, 0, .06), (.004, .045, .012), g, bevel=.001)
    if servo: [m.cyl((.05, y, -.02), .008, .1, STEEL, sides=8) for y in (-.03, .03)]; m.cyl((.05, 0, .01), .022, .09, STEEL, rot=(PI/2, 0, 0), sides=14, bevel=.004)
    return m.build()
def g_glove1(): return _glove('g_glove1', GUN, CYANL, False)
def g_glove2(): return _glove('g_glove2', YEL, AMBER, True)
def _boot(n, a, g, mag):
    m = I(n); m.tube([(0, .03, .3), (0, .025, .16), (0, .02, .05)], [(.062, .07), (.052, .062), (.05, .066)], LEATHER, sides=18, smooth=4, wr=.05, round_=False); m.blob([((0, .03, .02), (.05, .066, .055)), ((0, -.06, .0), (.05, .08, .045)), ((0, -.13, -.01), (.046, .055, .035))], LEATHER, voxel=.01, smooth=4, ratio=.5)
    m.blob([((0, .04, -.045), (.054, .06, .024)), ((0, -.09, -.045), (.055, .1, .02))], RUBBER, voxel=.01, smooth=2, ratio=.4); m.shell((0, .025, .1), (0, .03, .28), (.056, .066), (.066, .074), -70, 70, a, th=.018, cut=.35, nu=14); m.shell((0, -.1, -.03), (0, -.1, .02), (.052, .09), (.044, .08), -70, 70, a, th=.012, cut=.3); [m.torus((0, .024, z), .062, .009, NYLON, sides=18, tsides=6, scale=(1, 1.12, 1.6)) for z in (.12, .22)]; m.box((0, -.065, .2), (.03, .01, .06), g, bevel=.003)
    if mag: [m.cyl((x*.06, .03, -.02), .035, .03, STEEL, rot=(0, PI/2, 0), sides=16, bevel=.005) for x in (1, -1)]; [m.torus((x*.078, .03, -.02), .024, .004, g, rot=(0, PI/2, 0), sides=18, tsides=5) for x in (1, -1)]
    return m.build()
def g_boot1(): return _boot('g_boot1', WHT, MAGL, False)
def g_boot2(): return _boot('g_boot2', M('#3c4a5c', .45, .4, wear=1, layer='paint', t=2), CYANL, True)
def _chip(n, g, k):
    m = I(n); m.box((0, 0, 0), (.2, .022, .2), M('#16301f' if k == 0 else '#2a1430' if k == 1 else '#0f2436', .45, .1, layer='paint', t=3), bevel=.006); m.box((0, -.018, 0), (.11, .022, .11), GUN, bevel=.008); m.box((0, -.031, 0), (.07, .006, .07), g, bevel=.004) if k == 0 else m.cyl((0, -.031, 0), .038, .008, g, rot=(PI/2, 0, 0), sides=6 if k == 1 else 24, bevel=.002)
    for i in range(7): t = -.075+.025*i; [m.box((t, -.013, s_*.085), (.01, .006, .03), BRASS, bevel=.001) for s_ in (1, -1)]; [m.box((s_*.085, -.013, t), (.03, .006, .01), BRASS, bevel=.001) for s_ in (1, -1)]
    [m.cyl((x, -.02, z), .009, .016, STEEL, rot=(PI/2, 0, 0), sides=10, bevel=.002) for x in (.078, -.078) for z in (.078, -.078)]; m.greeble((0, -.028, 0), (.1, .1), 6, [DARKST, STEEL], seed=k+2, depth=(.003, .008), mn=.06, mx=.16); return m.build()
def g_chip1(): return _chip('g_chip1', CYANL, 0)
def g_chip2(): return _chip('g_chip2', REDL, 1)
def g_chip3(): return _chip('g_chip3', AMBER, 2)
def _mod(n, f):
    m = I(n); m.box((0, .02, 0), (.18, .12, .16), GUN, bevel=.018); m.box((0, .02, .09), (.1, .08, .02), STEEL, bevel=.004); m.bolts([(x, -.042, z) for x in (.075, -.075) for z in (.062, -.062)], .008, STEEL); f(m); return m.build()
def g_mod1(): return _mod('g_mod1', lambda m: (m.lathe((0, -.05, 0), [(.03, 0), (.035, .02), (.075, .055), (.08, .05), (.07, .045), (.03, .012)], STEEL, rot=(PI/2, 0, 0), sides=26), m.ball((0, -.075, 0), .028, WHTL, seg=14)))
def g_mod2(): return _mod('g_mod2', lambda m: (m.box((0, -.05, 0), (.13, .03, .13), WHT, bevel=.01), m.box((0, -.068, 0), (.09, .008, .03), GRNL, bevel=.002), m.box((0, -.068, 0), (.03, .008, .09), GRNL, bevel=.002)))
def g_mod3(): return _mod('g_mod3', lambda m: ([m.cyl((x, -.14, 0), .016, .2, STEEL, rot=(PI/2, 0, 0), sides=14, bevel=.003) for x in (.03, -.03)], m.box((0, -.07, 0), (.12, .06, .07), ORG, bevel=.01), [m.torus((x, -.235, 0), .018, .004, AMBER, rot=(PI/2, 0, 0), sides=16, tsides=5) for x in (.03, -.03)]))
def g_mod4(): return _mod('g_mod4', lambda m: ([m.cyl((0, -.06-.05*i, 0), .066-.008*i, .05, (GUN, DARKST, GUN)[i], rot=(PI/2, 0, 0), sides=26, bevel=.005) for i in range(3)], m.cyl((0, -.188, 0), .04, .004, LENS, rot=(PI/2, 0, 0), sides=24, bevel=0), m.torus((0, -.186, 0), .043, .005, REDL, rot=(PI/2, 0, 0), sides=26, tsides=6)))
# ---- pickups
def p_gold():
    m = I('p_gold'); m.cyl((0, 0, 0), .075, .018, M('#d8a531', .22, .95, wear=.8, layer='metal', t=3), rot=(PI/2, 0, 0), sides=24, bevel=.005); [m.torus((0, y, 0), .056, .005, BRASS, rot=(PI/2, 0, 0), sides=24, tsides=6) for y in (-.01, .01)]; [m.box((0, y, 0), (.02, .006, .06), glow('#ffb52e', 2.2), bevel=.003, rot=(0, .4, 0)) for y in (-.012, .012)]; return m.build()
def p_heal():
    m = I('p_heal'); m.cyl((0, 0, 0), .06, .15, M('#8c1f2e', .08, .1, layer='plain'), sides=20, bevel=.02); m.cyl((0, 0, 0), .047, .13, glow('#ff2f55', 2.6), sides=18); [m.cyl((0, 0, z), .066, .03, STEEL, sides=20, bevel=.006) for z in (.08, -.08)]; m.box((0, -.062, 0), (.05, .01, .018), WHTL, bevel=.002); m.box((0, -.062, 0), (.018, .01, .05), WHTL, bevel=.002); m.cyl((0, 0, .115), .02, .04, DARKST, sides=12); return m.build()
def p_scrap():
    m = I('p_scrap'); m.lathe((0, 0, 0), [(.04, -.02), (.08, -.02), (.08, .02), (.04, .02)], DARKST, sides=18); [m.box((.088*math.cos(a), .088*math.sin(a), 0), (.03, .03, .034), DARKST, rot=(0, 0, a), bevel=.004) for a in np.linspace(0, 2*PI, 9)[:-1]]; m.box((.06, .05, .03), (.12, .05, .012), M('#8a4d2c', .7, .5, layer='rust', t=3), rot=(.3, .2, .5), bevel=.003); m.cyl((-.06, -.04, .03), .012, .12, STEEL, rot=(1.2, .3, 0), sides=6); return m.build()
def p_core():
    m = I('p_core'); m.ball((0, 0, 0), .055, glow('#b56bff', 4), seg=18); [m.torus((0, 0, 0), .085, .008, STEEL, rot=r, sides=28, tsides=6) for r in ((0, 0, 0), (PI/2, 0, 0), (0, PI/2, 0))]; [m.cyl((0, 0, z), .02, .03, GUN, sides=10) for z in (.085, -.085)]; return m.build()
def p_box():
    m = I('p_box'); m.box((0, 0, 0), (.3, .22, .16), GUN, bevel=.02); m.box((0, 0, .05), (.31, .23, .02), WHTL, bevel=.003); [m.box((x, -.115, 0), (.03, .02, .1), STEEL, bevel=.005) for x in (.1, -.1)]; m.tube([(-.06, 0, .08), (-.05, 0, .12), (.05, 0, .12), (.06, 0, .08)], [.01]*4, RUBBER, sides=8, smooth=3); return m.build()
def q_core():
    m = I('q_core', ao=.2); m.cyl((0, 0, .0), .16, .08, GUN, sides=20, bevel=.015); m.cyl((0, 0, .5), .13, .06, GUN, sides=20, bevel=.012); m.cyl((0, 0, .25), .07, .42, CYANL, sides=18); [m.cyl((.115*math.cos(a), .115*math.sin(a), .25), .012, .44, STEEL, sides=8) for a in np.linspace(0, 2*PI, 5)[:-1]]; m.torus((0, 0, .56), .06, .012, STEEL, rot=(PI/2, 0, 0), sides=18, tsides=6); return m.build()
def q_tape():
    m = I('q_tape', ao=.2); m.box((0, 0, .2), (.42, .08, .28), M('#1e2025', .5, .1, layer='paint', t=3), bevel=.014); m.box((0, -.043, .23), (.28, .008, .11), VISOR, bevel=.004); [m.lathe((x, -.047, .23), [(.018, 0), (.042, .0), (.042, .006), (.018, .006)], WHT, rot=(PI/2, 0, 0), sides=16) for x in (.08, -.08)]; m.box((0, -.044, .11), (.34, .006, .05), M('#c9bfa8', .8), bevel=.002); m.box((0, 0, .02), (.5, .16, .05), GUN, bevel=.01); m.box((0, -.082, .02), (.44, .006, .012), AMBER, bevel=0); return m.build()
def q_node():
    m = I('q_node', ao=.3); m.box((0, 0, .7), (.7, .45, 1.3), GUN, bevel=.03); m.greeble((0, -.225, .75), (.6, 1.1), 16, [DARKST, STEEL, CARB], seed=5); [m.box((-.22+.147*i, -.24, 1.22), (.1, .02, .04), REDL, bevel=.004) for i in range(4)]; m.cyl((.2, -.27, .5), .07, .05, RED, rot=(PI/2, 0, 0), sides=18, bevel=.01); [m.tube([(x, .1, 1.35), (x*1.4, .2, 1.7), (x*2, .3, 2.1)], [.03]*3, RUBBER, sides=8, smooth=4) for x in (.15, 0, -.15)]; m.lathe((0, 0, 1.35), [(.2, 0), (.22, .05), (.12, .12), (0, .13)], STEEL, sides=18); return m.build()
def q_key():
    m = I('q_key', ao=.15); m.torus((0, 0, .52), .09, .018, BRASS, rot=(PI/2, 0, 0), sides=24, tsides=8); m.cyl((0, 0, .25), .018, .38, BRASS, sides=12); [m.box((.05, 0, .1+.06*i), (.08, .02, .035), BRASS, bevel=.004) for i in range(2)]; m.box((-.1, 0, .4), (.1, .02, .16), RED, bevel=.008, rot=(0, .4, 0)); return m.build()
# ---- gadgets
def turret():
    m = Model('turret', [('root', None, (0, 0, 0)), ('head', 'root', (0, 0, .52))][1:], ground=True, aodist=.25, aostr=1.)
    for a in (0, 2*PI/3, 4*PI/3): c, s_ = math.sin(a), -math.cos(a); m.tube([(.05*c, .05*s_, .42), (.2*c, .2*s_, .3), (.32*c, .32*s_, .02)], [.03, .028, .022], STEEL, 'root', sides=8, smooth=2); m.cyl((.32*c, .32*s_, .02), .05, .03, RUBBER, 'root', sides=12)
    m.cyl((0, 0, .44), .09, .1, GUN, 'root', sides=18, bevel=.01); m.box((0, .02, .6), (.22, .3, .18), ORG, 'head', bevel=.025); m.box((0, .15, .6), (.16, .12, .14), GUN, 'head', bevel=.015)
    for x in (.05, -.05): m.cyl((x, -.26, .6), .022, .3, STEEL, 'head', rot=(PI/2, 0, 0), sides=14, bevel=.004); m.torus((x, -.4, .6), .025, .006, AMBER, 'head', rot=(PI/2, 0, 0), sides=16, tsides=6)
    m.box((0, -.135, .66), (.08, .015, .02), REDL, 'head', bevel=.003); m.cyl((.15, .02, .6), .08, .06, DARKST, 'head', rot=(0, PI/2, 0), sides=18, bevel=.008); return m.build()
def buoy():
    m = Model('buoy', [('root', None, (0, 0, 0)), ('head', 'root', (0, 0, .5))][1:], ground=True, aodist=.25, aostr=1.); m.lathe((0, 0, 0), [(.26, 0), (.28, .03), (.24, .07), (.12, .1), (.1, .2)], GUN, 'root', sides=26); m.cyl((0, 0, .3), .06, .3, STEEL, 'root', sides=14); m.torus((0, 0, .06), .25, .01, CYANL, 'root', sides=30, tsides=6)
    m.lathe((0, 0, .5), [(.05, -.05), (.16, 0), (.2, .1), (.16, .22), (.06, .28), (0, .29)], TEAL, 'head', sides=22); [m.torus((0, 0, z), r, .012, CYANL, 'head', sides=30, tsides=6) for z, r in ((.55, .19), (.62, .2), (.7, .17))]; m.cyl((0, 0, .86), .012, .16, STEEL, 'head', sides=8); m.ball((0, 0, .95), .025, CYANL, 'head', seg=10); return m.build()
def gift():
    m = Model('gift', [('lid', 'root', (0, .3, .5))], ground=True, aodist=.3, aostr=1.); m.box((0, 0, .26), (.8, .6, .48), M('#b01e48', .4, .2, wear=.8, layer='paint', t=1.5), 'root', bevel=.03); m.box((0, 0, .54), (.84, .64, .1), M('#b01e48', .4, .2, wear=.8, layer='paint', t=1.5), 'lid', bevel=.025); m.box((0, 0, .27), (.12, .615, .5), WHTL, 'root', bevel=.004); m.box((0, 0, .545), (.12, .655, .11), WHTL, 'lid', bevel=.004)
    [m.box((x, y, .27), (.06, .06, .52), GUN, 'root', bevel=.01) for x in (.39, -.39) for y in (.29, -.29)]; [m.box((0, -.31, z), (.5, .01, .04), GUN, 'root', bevel=.004) for z in (.12, .4)]; m.torus((0, 0, .64), .1, .02, STEEL, 'lid', rot=(PI/2, 0, 0), sides=20, tsides=8); return m.build()
def chute():
    m = Model('chute', None, ground=False, aodist=.4); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1.1); bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, .35), plane_no=(0, 0, 1), clear_inner=True); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.02); m.add(bm, M('#c8c3b6', .9, layer='fabric', t=2), loc=(0, 0, 1.0)); [m.tube([(1.02*math.cos(a), 1.02*math.sin(a), 1.36), (.2*math.cos(a), .2*math.sin(a), .0)], [.008, .008], NYLON, sides=5, smooth=0) for a in np.linspace(0, 2*PI, 9)[:-1]]; return m.build()
# ---- residents
def ohm():
    B = biped(1.86, sh=.24, hip=.11, arm=(.3, .27), leg=(.44, .43), foot=.085, neck=.25, extra=[('coatB', 'hips', (0, .1, 1.0))]); j = J(B); m = Model('ohm', B, aodist=.3, aostr=1.); sh = M('#5a4a3a', .85, layer='fabric', t=3); pn = M('#33363c', .85, layer='fabric', t=3); legs(m, j, pn, LEATHER, 1.25); arms(m, j, sh, SKIN2, 1.25, wr=.08, fist=False); z = torso(m, j, sh, 1.28, 1.35, waist=1.2); belt(m, j, 1.35, 1.4); hz, cz = j['hips'][2], j['chest'][2]
    m.shell((0, 0, hz-.42), (0, 0, z(.86)), (.2, .19), (.2, .15), -62, 62, LEATHER, 'spine', th=.014, cut=.15, nu=16, nv=10, weights=lambda p: (m.bi['chest'], m.bi['hips'], float(np.clip((cz-p[2])/.3, 0, 1)))); [m.box((x, -.21, hz-.02), (.1, .03, .1), LEATHER, 'hips', bevel=.01) for x in (.09, -.09)]; [m.cyl((.06+.035*i, -.225, hz+.05), .008, .14, STEEL, 'hips', sides=7) for i in range(3)]
    x, zz = j['handR'][0], j['handR'][2]; m.shell((x, 0, zz+.03), (x, 0, zz+.27), (.06, .066), (.075, .08), 0, 359, GUN, 'foreR', th=.02, cut=0, nu=18); m.blob([((x, -.005, zz-.03), (.045, .055, .06))], STEEL, 'handR', voxel=.012, ratio=.5); m.torus((x, 0, zz+.2), .096, .008, AMBER, 'foreR', sides=22, tsides=6)
    c = head(m, j['head'][2], SKIN2, 1.04); bd = M('#b9b4aa', .9, noise=.12, layer='fabric', t=9); hs = lambda pts, r: m.tube(pts, r, bd, 'head', sides=6, smooth=3)
    m.blob([((0, -.055, c-.108), (.062, .045, .04)), ((0, -.062, c-.15), (.05, .042, .05)), ((.062, -.02, c-.07), (.024, .045, .05)), ((-.062, -.02, c-.07), (.024, .045, .05))], bd, 'head', voxel=.01, smooth=3, ratio=.6, noise=.012); m.blob([((0, .06, c+.05), (.09, .075, .07))], bd, 'head', voxel=.012, smooth=3, ratio=.4)
    rg = np.random.default_rng(4)
    for i in range(22): t = i/21*2-1; a = t*1.15; x0, y0 = .072*math.sin(a), -.015-.088*math.cos(a); hs([(x0, y0, c-.088+.02*abs(t)), (x0*1.02, y0-.014, c-.135), (x0*.7+.012*rg.normal(), y0*.92-.012, c-.185-.03*(1-abs(t))-.012*rg.random())], [.011, .0125, .003])
    for s_ in (1, -1): [hs([(s_*.006, -.112-.002*k, c-.036-.005*k), (s_*.034, -.112, c-.044-.006*k), (s_*(.062+.005*k), -.082, c-.074-.008*k)], [.008, .0105, .003]) for k in range(3)]; hs([(s_*.012, -.108, c+.044), (s_*.036, -.108, c+.054), (s_*.062, -.088, c+.044)], [.008, .0105, .004])
    m.tube([(-.026, -.098, c-.071), (0, -.107, c-.069), (.026, -.098, c-.071)], [.005, .0075, .005], M('#8a4a40', .4, wear=0, layer='skin'), 'head', sides=7, smooth=2); m.ball((0, -.121, c-.022), .0185, SKIN2, 'head', seg=10, scale=(1.15, 1, .9))
    for s_ in (1, -1): m.ball((s_*.034, -.086, c+.017), .0135, M('#e8e4da', .25, wear=0), 'head', seg=9); m.ball((s_*.034, -.0955, c+.017), .0066, VISOR, 'head', seg=7); m.tube([(s_*.016, -.098, c+.026), (s_*.034, -.103, c+.0315), (s_*.052, -.092, c+.024)], [.0045, .006, .004], SKIN2, 'head', sides=6, smooth=2)
    for s_ in (1, -1): m.cyl((s_*.036, -.1, c+.075), .03, .035, BRASS, 'head', rot=(PI/2+.3, 0, 0), sides=18, bevel=.004); m.cyl((s_*.036, -.119, c+.08), .023, .004, AMBER, 'head', rot=(PI/2+.3, 0, 0), sides=18, bevel=0)
    m.torus((0, .01, c+.07), .098, .01, LEATHER, 'head', sides=24, tsides=6, scale=(1, 1.1, 1.6), rot=(-.1, 0, 0)); m.tube([(0, .12, hz), (0, .15, hz-.3)], [(.12, .008), (.13, .008)], LEATHER, 'coatB', sides=12, smooth=3); return m.build()
def pfand():
    B = biped(1.6, sh=.2, hip=.1, arm=(.26, .24), leg=(.37, .36), foot=.08, neck=.24, extra=[('coatB', 'hips', (0, .1, .8))]); j = J(B); m = Model('pfand', B, aodist=.3, aostr=1.); co = M('#6d2f4a', .9, col2='#4a2034', layer='fabric', t=3); legs(m, j, M('#3a3440', .9, layer='fabric', t=4), LEATHER, 1.1); arms(m, j, co, SKIN, 1.15, wr=.1, fist=False); z = torso(m, j, co, 1.25, 1.4, waist=1.25); hz, cz = j['hips'][2], j['chest'][2]
    m.tube([(0, .01, hz+.1), (0, .01, hz-.1), (0, .01, hz-.36)], [(.21, .18), (.23, .2), (.25, .22)], co, 'hips', sides=26, smooth=5, wr=.12); m.shell((0, 0, hz-.3), (0, 0, z(.7)), (.235, .21), (.2, .165), -45, 45, M('#c9bfa8', .9, layer='fabric', t=4), 'spine', th=.012, cut=.2, nu=14, nv=8, weights=lambda p: (m.bi['chest'], m.bi['hips'], float(np.clip((cz-p[2])/.3, 0, 1)))); m.box((.07, -.21, cz+.04), (.09, .012, .05), CYANL, 'chest', bevel=.003); m.torus((0, .01, z(.95)), .085, .035, M('#3f8a7a', .9, layer='fabric', t=6), 'chest', sides=22, tsides=9, scale=(1.1, 1.1, .8))
    c = head(m, j['head'][2], SKIN, 1.02, True); hr = M('#c9c4cf', .7, noise=.1, wear=.4, layer='wood', t=9); m.blob([((0, .03, c+.06), (.1, .11, .085)), ((0, .08, c+.13), (.065, .065, .06)), ((.075, .02, c+.0), (.025, .06, .05)), ((-.075, .02, c+.0), (.025, .06, .05))], hr, 'head', voxel=.012, smooth=3, ratio=.5); [m.tube([(s_*.05, .06, c+.14), (s_*.16, .1, c+.2)], [.006, .004], STEEL, 'head', sides=6, smooth=0) for s_ in (1, -1)]
    for s_ in (1, -1): m.torus((s_*.038, -.112, c+.012), .03, .005, REDL, 'head', rot=(PI/2, 0, 0), sides=20, tsides=6); m.cyl((s_*.038, -.112, c+.012), .027, .004, VISOR, 'head', rot=(PI/2, 0, 0), sides=18, bevel=0)
    return m.build()
def glanz():
    B = biped(1.9, sh=.19, hip=.09, arm=(.31, .28), leg=(.47, .46), foot=.085, neck=.25, extra=[('coatB', 'hips', (0, .09, 1.03))]); j = J(B); m = Model('glanz', B, aodist=.3, aostr=1.); su = M('#d9c9a6', .5, col2='#b8a272', layer='fabric', t=3.5); sh = M('#1c1a22', .5, layer='fabric', t=5); legs(m, j, su, M('#1c1a22', .25, layer='leather', t=4), .9, wr=.03); arms(m, j, su, SKIN3, .95, wr=.03, fist=False); z = torso(m, j, sh, .92, .92, wr=.02, waist=.9); hz, cz = j['hips'][2], j['chest'][2]
    for s_ in (1, -1): m.shell((0, .003, hz-.12), (0, .003, z(.9)), (.158, .125), (.176, .128), 8 if s_ > 0 else -178, 178 if s_ > 0 else -8, su, 'chest', th=.014, cut=.12, nu=18, nv=9, weights=lambda p: (m.bi['chest'], m.bi['hips'], float(np.clip((cz-p[2])/.3, 0, 1)))); m.tube([(s_*.03, -.146, cz-.06), (s_*.07, -.15, cz+.08), (s_*.06, -.11, z(.92))], [(.02, .006), (.034, .007), (.018, .008)], M('#2b1a3a', .4, layer='fabric', t=5), 'chest', sides=8, smooth=4)
    m.tube([(0, -.118, z(.92)), (0, -.142, cz+.05), (0, -.14, cz-.12)], [(.016, .006), (.022, .006), (.012, .005)], MAGL, 'chest', sides=8, smooth=3); m.tube([(0, .1, hz+.05), (0, .125, hz-.14), (0, .13, hz-.3)], [(.12, .01), (.14, .01), (.12, .008)], su, 'coatB', sides=16, smooth=4, wr=.04)
    c = head(m, j['head'][2], SKIN3, .98); hr = M('#17151a', .25, noise=.05, wear=.8, layer='wood', t=9); m.blob([((0, .025, c+.065), (.088, .105, .072)), ((0, -.05, c+.11), (.06, .05, .03))], hr, 'head', voxel=.01, smooth=3, ratio=.5); m.shell((0, 0, c-.002), (0, 0, c+.036), (.084, .102), (.084, .102), -72, 72, M('#d8a531', .08, .9, layer='plain'), 'head', th=.012, cut=.3, nu=16)
    x, zz = j['handR'][0], j['handR'][2]; m.box((x, -.07, zz-.07), (.1, .17, .012), VISOR, 'handR', bevel=.004); m.box((x, -.07, zz-.062), (.085, .15, .004), CYANL, 'handR', bevel=0); return m.build()
def doc():
    B = biped(1.72, sh=.18, hip=.09, arm=(.285, .26), leg=(.42, .41), foot=.08, neck=.245, extra=[('coatB', 'hips', (0, .1, .93)), ('coatL', 'hips', (.12, .01, .93)), ('coatR', 'hips', (-.12, .01, .93))]); j = J(B); m = Model('doc', B, aodist=.3, aostr=1.); co = M('#aeb8b6', .85, col2='#7f8b8a', wear=.6, layer='fabric', t=3); un = M('#1f3a3c', .8, layer='fabric', t=4); legs(m, j, un, RUBBER, .95); arms(m, j, co, M('#2d6a6a', .4, layer='rubber', t=5), 1.02, wr=.08); z = torso(m, j, un, .92, .92); hz, cz = j['hips'][2], j['chest'][2]
    for s_ in (1, -1): m.shell((0, .003, hz-.05), (0, .003, z(.93)), (.16, .13), (.172, .125), 14 if s_ > 0 else -180, 180 if s_ > 0 else -14, co, 'chest', th=.013, cut=.1, nu=18, nv=9, weights=lambda p: (m.bi['chest'], m.bi['hips'], float(np.clip((cz-p[2])/.3, 0, 1))))
    m.tube([(0, .1, hz+.02), (0, .14, hz-.2), (0, .165, hz-.5)], [(.13, .011), (.155, .011), (.165, .01)], co, 'coatB', sides=18, smooth=5, wr=.1); m.tube([(.125, .0, hz+.02), (.155, .005, hz-.2), (.175, .015, hz-.48)], [(.012, .1), (.012, .115), (.01, .12)], co, 'coatL', sides=18, smooth=5, wr=.1, mirror=True); m.box((-.075, -.145, cz+.08), (.07, .012, .05), GRNL, 'chest', bevel=.003); belt(m, j, .98, 1.0)
    c = head(m, j['head'][2], M('#b8794f', .5, noise=.01, wear=.02, layer='skin', col2='#9c6240'), .98, True); hr = M('#7a2a1e', .5, noise=.12, wear=.5, layer='wood', t=9); m.blob([((0, .025, c+.06), (.092, .106, .078)), ((0, .11, c+.05), (.05, .05, .05)), ((0, -.05, c+.1), (.06, .045, .03))], hr, 'head', voxel=.011, smooth=3, ratio=.5); m.shell((0, 0, c-.1), (0, 0, c-.03), (.066, .09), (.076, .098), -62, 62, WHT, 'head', th=.012, cut=.4, nu=12); m.cyl((.05, -.1, c+.015), .026, .03, STEEL, 'head', rot=(PI/2, 0, .2), sides=16, bevel=.003); m.cyl((.053, -.117, c+.015), .018, .004, GRNL, 'head', rot=(PI/2, 0, .2), sides=16, bevel=0)
    return m.build()
PACKS = {'items': [w_hammer1, w_hammer2, w_hammer3, w_blade1, w_blade2, w_blade3, w_staff1, w_staff2, w_staff3, g_helm1, g_helm2, g_torso1, g_torso2, g_glove1, g_glove2, g_boot1, g_boot2, g_chip1, g_chip2, g_chip3, g_mod1, g_mod2, g_mod3, g_mod4, p_gold, p_heal, p_scrap, p_core, p_box, q_core, q_tape, q_node, q_key, turret, buoy, gift, chute], 'npcs': [ohm, pfand, glanz, doc]}
