"""Set pieces for sets 2-5: kitchen, conservatory, frozen mall, broadcast tower."""
from props import *
INOX = M('#9da1a2', .34, .92, wear=.7, layer='metal', t=1.2); INOXD = M('#6a6e70', .4, .9, wear=.8, layer='metal', t=1.2); ENA = M('#b9b5a6', .4, .1, wear=.8, layer='paint'); TERRA = M('#8a4a32', .85, wear=.5, layer='concrete', t=1.4); OILG = M('#2c2620', .4, wear=.4, layer='rust')
FIRE = glow('#ff7a1c', 5); GAS = glow('#4aa8ff', 4); EMB = glow('#ff4a12', 4); TOXG = glow('#9dff4a', 1.8); BIO = glow('#4ae0b0', 1.1); PINKG = glow('#ff5ac0', 3); ICEG = glow('#8fe0ff', 3); GOLDG = glow('#ffc65a', 4)
LEAF = M('#5f8a45', .75, wear=.2, col2='#37562c', layer='leather', t=2); LEAF2 = M('#86a052', .75, wear=.2, col2='#4c6634', layer='leather', t=2); BARK = M('#4e3d2d', .9, wear=.5, layer='wood', t=1.2); SOIL = M('#33261b', .95, layer='concrete', t=2); STONE = M('#8a877c', .9, wear=.6, layer='concrete', t=.9); MOSS = M('#4a5f2a', .95, layer='fabric', t=2)
SNOW = M('#d3dfe8', .6, col2='#a9bccb', wear=0, layer='concrete', t=.6); ICE = M('#9cc4d8', .08, .1, wear=0, layer='plain'); PINE = M('#28472f', .8, col2='#142618', wear=.2, layer='fabric', t=2); GOLD = M('#b48a3c', .3, .95, wear=.4, layer='metal'); VELV = M('#6e1a22', .8, layer='fabric', t=2); MARB = M('#a49c90', .2, wear=.3, layer='concrete', t=.7)
NUL = M('#1b1e24', .35, .5, wear=.7, layer='panel', t=1.4); NUL2 = M('#2c3038', .4, .6, wear=.8, layer='panel', t=1.8); NRED = glow('#ff1f3c', 4.5); NVIO = glow('#8a5aff', 4); NWHT = glow('#dfe8ff', 4)
R = np.random.default_rng
def leaf(m, p, a, l, w, mat, up=.5, droop=.5):
    d = (math.cos(a), math.sin(a)); m.tube([p, (p[0]+d[0]*l*.35, p[1]+d[1]*l*.35, p[2]+l*up), (p[0]+d[0]*l*.75, p[1]+d[1]*l*.75, p[2]+l*(up*.95)), (p[0]+d[0]*l, p[1]+d[1]*l, p[2]+l*(up-droop))], [(w*.25, .012), (w, .014), (w*.85, .012), (.006, .005)], mat, sides=6, smooth=2)
def plant(m, x, y, z, r, n, l, w, mat, up=.6, droop=.6):
    for i in range(n): leaf(m, (x, y, z), i*2.4+r.uniform(-.3, .3), l*r.uniform(.7, 1.15), w, mat, up*r.uniform(.7, 1.3), droop*r.uniform(.6, 1.3))
# ================= 2 kitchen
def k_stove():
    m = P('k_stove', ao=.8); m.box((0, 0, .48), (2.2, .95, .84), INOX, bevel=.025); m.box((0, 0, .05), (2.1, .85, .1), BLK, bevel=.01); m.box((0, .02, .93), (2.24, 1.0, .07), INOXD, bevel=.015)
    for x in (-.8, -.27, .27, .8):
        for y in (-.22, .26): m.torus((x, y, .985), .15, .018, IRON, sides=20, tsides=6); m.torus((x, y, .985), .085, .012, GAS, sides=16, tsides=5); [m.box((x, y, 1.0), (.4, .022, .025), IRON, bevel=0, rot=(0, 0, a)) for a in (0, PI/2)]
        m.cyl((x, -.5, .83), .035, .05, BLK, rot=(PI/2, 0, 0), sides=14); m.box((x*.98, -.485, .45), (.48, .03, .5), INOXD, bevel=.012); m.cyl((x*.98, -.53, .64), .013, .38, STEEL, rot=(0, PI/2, 0), sides=8)
    m.lathe((-.8, .26, 1.0), [(.2, 0), (.22, .03), (.22, .3), (.235, .31), (.235, .33), (.2, .33), (.19, .06), (0, .05)], INOXD, sides=24); m.cyl((-.8, .26, 1.26), .19, .02, M('#5a2a10', .15, wear=0), sides=20); m.lathe((.27, -.22, 1.0), [(.12, 0), (.2, .05), (.21, .06), (.12, .02), (0, .02)], IRON, sides=22); m.tube([(.42, -.3, 1.05), (.75, -.55, 1.12)], [.018, .016], BLK, sides=8); return m.build()
def k_counter():
    m = P('k_counter'); m.box((0, 0, .9), (2.2, .85, .06), INOX, bevel=.014); m.box((0, 0, .3), (2.05, .75, .04), INOXD, bevel=.01); [m.box((x, y, .45), (.055, .055, .9), STEEL, bevel=.008) for x in (-1.02, 1.02) for y in (-.35, .35)]; m.box((-.5, -.02, .955), (.6, .42, .045), WOOD, bevel=.01); m.box((-.45, -.05, .985), (.36, .055, .006), STEEL, rot=(0, 0, .5), bevel=0); m.box((-.72, -.2, .99), (.14, .035, .028), BLK, rot=(0, 0, .5), bevel=.006)
    r = R(4); [m.lathe((.35+.24*(i % 3), .15-.25*(i//3), .93), [(.08, 0), (.115, .05), (.12, .055), (.08, .012), (0, .012)], ENA, sides=18) for i in range(6)]; [m.box((r.uniform(-.9, .9), .1*r.normal(), .32+.12), (.32, .3, .22), (GUN, ENA, WOOD)[i % 3], bevel=.015) for i in range(4)]; return m.build()
def k_rack():
    m = P('k_rack', ao=.8); [m.box((x, y, 1.05), (.04, .04, 2.1), STEEL, bevel=.006) for x in (-.85, .85) for y in (-.24, .24)]; r = R(9); cs = [ENA, GUN, M('#7a3a22', .5, layer='paint'), WOOD, INOXD]
    for z in (.2, .75, 1.3, 1.85):
        m.box((0, 0, z), (1.75, .52, .03), INOXD, bevel=.004); x = -.72
        while x < .72: w = r.uniform(.14, .3); h = r.uniform(.14, .38); (m.box((x+w/2, r.uniform(-.05, .05), z+h/2+.015), (w*.9, .36, h), cs[r.integers(5)], bevel=.012) if r.random() < .6 else m.cyl((x+w/2, 0, z+h/2+.015), w*.42, h, cs[r.integers(5)], sides=16)); x += w+.03
    return m.build()
def k_oven():
    m = P('k_oven', ao=.8); m.box((0, 0, 1.05), (1.7, 1.1, 2.1), INOXD, bevel=.04); m.box((0, 0, .08), (1.76, 1.14, .16), BLK, bevel=.02)
    for z in (.62, 1.25): m.box((0, -.55, z), (1.3, .05, .46), IRON, bevel=.02); m.box((0, -.578, z), (1.05, .02, .28), M('#ff8a30', .2, emis=3.2, wear=0), bevel=.004); m.cyl((0, -.63, z+.2), .018, 1.1, STEEL, rot=(0, PI/2, 0), sides=8); [m.box((-.42+.12*i, -.59, z), (.014, .02, .28), IRON, bevel=0) for i in range(8)]
    m.box((0, -.56, 1.75), (1.5, .04, .22), BLK, bevel=.012); [m.cyl((-.5+.2*i, -.6, 1.75), .035, .05, STEEL, rot=(PI/2, 0, 0), sides=12) for i in range(4)]; m.box((.5, -.585, 1.75), (.32, .02, .1), REDL, bevel=.003); m.cyl((.4, .2, 2.5), .16, .9, INOXD, sides=18, bevel=0); return m.build()
def k_fryer():
    """glowing vat of burning fat"""
    m = P('k_fryer', ao=.8); m.lathe((0, 0, 0), [(.95, 0), (1.02, .1), (1.02, .7), (1.1, .76), (1.1, .84), (.96, .84), (.9, .5), (0, .5)], INOXD, sides=36); m.cyl((0, 0, .68), .93, .02, M('#ff8a1c', .1, emis=2.6, wear=0), sides=32, bevel=0); r = R(3); [m.ball((r.uniform(-.6, .6), r.uniform(-.6, .6), .69), r.uniform(.03, .09), M('#ffc060', .1, emis=2.4, wear=0), seg=8) for _ in range(14)]
    for a in (0, 2.1, 4.2): m.box((1.04*math.cos(a), 1.04*math.sin(a), .4), (.12, .3, .5), REDP, bevel=.02, rot=(0, 0, a))
    m.tube([(.9, .5, .3), (1.4, .8, .4), (1.45, .85, .03)], [.05]*3, RUST, sides=10, smooth=4); return m.build()
def k_cloche():
    m = P('k_cloche', ao=1.); m.lathe((0, 0, 0), [(1.55, 0), (1.6, .05), (1.5, .16), (1.35, .2), (0, .2)], INOXD, sides=44); m.lathe((0, 0, .2), [(1.3, 0), (1.33, .03), (1.3, .08), (1.24, .5), (1.02, .95), (.65, 1.25), (.2, 1.38), (0, 1.4)], INOX, sides=44); m.lathe((0, 0, 1.58), [(.05, 0), (.06, .06), (.13, .12), (.13, .2), (.06, .26), (0, .27)], GOLD, sides=20); m.torus((0, 0, .29), 1.31, .035, GOLD, sides=44, tsides=8); return m.build()
def k_hooks():
    m = P('k_hooks'); [m.box((x, 0, 1.25), (.09, .09, 2.5), INOXD, bevel=.012) for x in (-1.0, 1.0)]; [m.box((x, 0, .04), (.12, .9, .08), INOXD, bevel=.012) for x in (-1., 1.)]; m.cyl((0, 0, 2.45), .035, 2.1, STEEL, rot=(0, PI/2, 0), sides=10); r = R(6); b = M('#6e4a30', .5, layer='leather', t=1.4); f = M('#8a8070', .6, layer='fabric', t=2)
    for i, x in enumerate((-.7, -.25, .25, .7)): m.tube([(x, 0, 2.42), (x, .03, 2.28), (x, -.04, 2.2), (x, 0, 2.12)], [.012]*4, STEEL, sides=6, smooth=2); m.blob([((x, 0, 1.75), (.14, .13, .28)), ((x, 0, 1.4), (.17, .16, .25)), ((x, 0, 1.2), (.1, .1, .14))], b if i % 2 else f, voxel=.035, ratio=.35, noise=.1); [m.torus((x, 0, z), .16-.03*abs(z-1.45), .01, WOOD, sides=14, tsides=5) for z in (1.3, 1.5, 1.7)]
    return m.build()
def k_veg():
    m = P('k_veg'); r = R(12); cs = [M('#8a2c1c', .4, layer='leather'), M('#a87a1e', .5, layer='leather'), M('#4a6a26', .6, layer='leather'), M('#5a2a4a', .4, layer='leather')]
    for k, (x, y, z, a) in enumerate(((-.36, 0, 0, .1), (.38, .06, 0, -.15), (0, 0, .36, .05))): [m.box((x, y+s*.24, z+.17), (.62, .02, .3), WOOD, bevel=.005, rot=(0, 0, a)) for s in (-1, 1)]; [m.box((x+s*.31, y, z+.17), (.02, .48, .3), WOOD, bevel=.005, rot=(0, 0, a)) for s in (-1, 1)]; [m.ball((x+r.uniform(-.22, .22), y+r.uniform(-.17, .17), z+.27+r.uniform(0, .06)), r.uniform(.06, .09), cs[(k+i % 2) % 4], seg=9, scale=(1, 1, r.uniform(.8, 1.3))) for i in range(11)]
    return m.build()
def k_hood():
    """wall: extractor hood with grease lamps"""
    m = P('k_hood', ground=False); m.box((0, -.42, 2.35), (1.9, .8, .42), INOX, bevel=.03, top=(.55, .5), shift=(0, .15)); m.box((0, -.42, 2.12), (1.92, .82, .06), INOXD, bevel=.012); [m.box((x, -.42, 2.085), (.55, .16, .02), WARM, bevel=.004) for x in (-.55, .55)]; m.box((0, -.2, 2.9), (.62, .34, .7), INOXD, bevel=.02); return m.build()
def k_pots():
    m = P('k_pots', ground=False); m.cyl((0, -.18, 2.25), .018, 1.8, STEEL, rot=(0, PI/2, 0), sides=8); [m.box((x, -.09, 2.25), (.03, .18, .05), IRON, bevel=.005) for x in (-.8, .8)]; r = R(5); cu = M('#8c5030', .35, .9, wear=.6, layer='metal')
    for i in range(7): x = -.75+.25*i; q = .08+.035*r.random(); mt = (cu, INOXD, IRON)[i % 3]; m.box((x, -.2, 2.1), (.022, .012, .28), mt, bevel=.003); m.lathe((x, -.14, 1.94-q), [(0, 0), (q, 0), (q*1.06, .08), (q*.98, .08), (q*.92, .012), (0, .012)], mt, rot=(PI/2, 0, 0), sides=18)
    return m.build()
def k_neon():
    m = P('k_neon', ground=False); m.box((0, -.05, 2.0), (1.5, .08, 1.0), BLK, bevel=.03); O = glow('#ff8a1c', 4.5); [m.tube([(-.45+.07*i, -.13, 2.34), (-.45+.07*i, -.13, 2.12)], [.016]*2, O, sides=6, smooth=0) for i in range(4)]; m.tube([(-.45, -.13, 2.12), (-.345, -.13, 2.02), (-.24, -.13, 2.12)], [.018]*3, O, sides=6, smooth=3); m.tube([(-.345, -.13, 2.02), (-.345, -.13, 1.62)], [.022]*2, O, sides=6, smooth=0); m.torus((.08, -.13, 1.98), .24, .02, WHITE, rot=(PI/2, 0, 0), sides=30, tsides=6); m.tube([(.5, -.13, 1.62), (.5, -.13, 2.34), (.6, -.13, 2.2), (.58, -.13, 1.98), (.5, -.13, 1.95)], [.02]*5, O, sides=6, smooth=2); return m.build()
def k_door():
    """wall: cold store door"""
    m = P('k_door', ground=False); m.box((0, -.05, 1.3), (1.6, .1, 2.6), INOXD, bevel=.02); m.box((0, -.13, 1.28), (1.4, .12, 2.4), INOX, bevel=.04); m.box((-.52, -.24, 1.25), (.07, .12, .5), STEEL, bevel=.02); [m.box((.66, -.2, z), (.16, .1, .2), BLK, bevel=.02) for z in (.5, 2.05)]; m.box((.1, -.2, 1.85), (.5, .02, .3), YEL, bevel=.005); m.box((0, -.09, 2.72), (.8, .08, .1), ICEG, bevel=.015); return m.build()
def k_litter():
    m = P('k_litter', ground=False); r = R(31); cs = [ENA, M('#7a2a1a', .4, layer='leather'), M('#5a6a2a', .6, layer='leather'), OILG]
    for i in range(18): m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .008), (r.uniform(.04, .16), r.uniform(.03, .1), .012), cs[r.integers(3)], rot=(r.uniform(-.2, .2), r.uniform(-.2, .2), r.uniform(0, 6)), bevel=0)
    m.lathe((.3, .2, .0), [(.07, 0), (.12, .03), (.125, .035), (.07, .01), (0, .01)], ENA, sides=16); m.box((-.4, .1, .01), (.3, .04, .008), STEEL, rot=(0, 0, .7), bevel=0); return m.build()
# ================= 3 conservatory
def g_tree():
    m = P('g_tree', ao=1.2); r = R(2); m.tube([(0, 0, -.05), (.05, .03, .5), (-.08, .05, 1.3), (.1, -.02, 2.2), (.05, .1, 3.)], [.36, .24, .2, .16, .09], BARK, sides=14, smooth=5, wr=.25)
    for i in range(7): a = i*2.4; m.tube([(0, 0, .35), (.35*math.cos(a), .35*math.sin(a), .14), (.75*math.cos(a+.2), .75*math.sin(a+.2), .02), (1.05*math.cos(a+.1), 1.05*math.sin(a+.1), -.04)], [.13, .1, .06, .02], BARK, sides=8, smooth=4)
    for i in range(8): a = i*2.4+.4; z = 1.5+.2*i; l = 1.25-.07*i; e = (l*math.cos(a), l*math.sin(a), z+.6); m.tube([(0, 0, z), (.45*l*math.cos(a), .45*l*math.sin(a), z+.32), e], [.07, .05, .02], BARK, sides=7, smooth=3); m.blob([((e[0]*.9, e[1]*.9, e[2]+.05), (.42, .42, .24)), ((e[0]*.6, e[1]*.6, e[2]+.12), (.3, .3, .2))], LEAF if i % 2 else LEAF2, voxel=.075, ratio=.3, noise=.35, seed=i, smooth=1)
    for i in range(6): a = r.uniform(0, 6); z = .4+.28*i; m.lathe((.22*math.cos(a), .22*math.sin(a), z), [(.13, 0), (.15, .02), (.08, .05), (0, .06)], BIO, sides=12)
    return m.build()
def g_planter():
    m = P('g_planter'); r = R(7); m.box((0, 0, .26), (1.9, .8, .5), TERRA, bevel=.03, top=(1.04, 1.08)); m.box((0, 0, .52), (1.98, .88, .07), STONE, bevel=.02); m.box((0, 0, .54), (1.75, .66, .05), SOIL, bevel=.02); [plant(m, x, r.uniform(-.1, .1), .54, r, 7, .55, .07, (LEAF, LEAF2)[i % 2], .8, .7) for i, x in enumerate((-.65, -.2, .25, .7))]; [m.ball((x, -.1, 1.05+.1*i), .055, PINKG, seg=9) for i, x in enumerate((-.4, .1, .5))]; [m.tube([(x, -.02, .55), (x, -.1, 1.05+.1*i)], [.012]*2, LEAF, sides=5) for i, x in enumerate((-.4, .1, .5))]; return m.build()
def g_fern():
    m = P('g_fern'); r = R(8); plant(m, 0, 0, .02, r, 13, .8, .1, LEAF, .75, .85); plant(m, .1, 0, .02, r, 7, .5, .07, LEAF2, 1.1, .6); return m.build()
def g_statue():
    """headless contestant in stone, overgrown"""
    m = P('g_statue', ao=.8); m.box((0, 0, .25), (.95, .95, .5), STONE, bevel=.04); m.box((0, 0, .54), (.8, .8, .1), STONE, bevel=.03); m.box((0, -.49, .28), (.6, .02, .2), GOLD, bevel=.005)
    m.tube([(.12, 0, .58), (.13, -.03, 1.05), (.1, 0, 1.42)], [.1, .09, .12], STONE, sides=10, smooth=3); m.tube([(-.14, .06, .58), (-.13, 0, 1.02), (-.1, 0, 1.42)], [.1, .09, .12], STONE, sides=10, smooth=3); m.blob([((0, 0, 1.5), (.2, .15, .16)), ((0, 0, 1.75), (.2, .14, .2)), ((0, 0, 1.95), (.25, .14, .13))], STONE, voxel=.04, ratio=.4); m.tube([(.24, 0, 1.98), (.42, -.1, 2.2), (.36, -.2, 2.5)], [.075, .06, .045], STONE, sides=9, smooth=3); m.tube([(-.24, 0, 1.98), (-.34, -.05, 1.7), (-.2, -.2, 1.55)], [.075, .06, .045], STONE, sides=9, smooth=3); m.cyl((0, 0, 2.1), .07, .1, STONE, sides=10, bevel=.02)
    m.tube([(.35, .3, .0), (.28, -.2, .6), (-.2, -.2, 1.1), (-.1, .2, 1.6), (.24, .0, 1.95)], [.03]*5, LEAF, sides=6, smooth=5); r = R(4); [leaf(m, (.2*math.cos(i), .2*math.sin(i), .5+.22*i), i*1.9, .24, .06, LEAF2, .2, .4) for i in range(8)]; return m.build()
def g_fountain():
    m = P('g_fountain', ao=.8); m.lathe((0, 0, 0), [(1.4, 0), (1.45, .1), (1.4, .45), (1.5, .5), (1.5, .58), (1.25, .58), (1.2, .3), (0, .3)], STONE, sides=36); m.cyl((0, 0, .44), 1.24, .02, M('#79d04a', .05, emis=.8, wear=0), sides=32, bevel=0); m.lathe((0, 0, .3), [(.25, 0), (.16, .2), (.13, .7), (.2, .8), (.62, .95), (.66, 1.02), (.55, 1.0), (.1, .92), (.08, 1.3), (.16, 1.4), (0, 1.5)], STONE, sides=24); r = R(3); [m.blob([((1.42*math.cos(a), 1.42*math.sin(a), .5), (.22, .22, .1))], MOSS, voxel=.05, ratio=.35, noise=.3) for a in r.uniform(0, 6, 5)]; return m.build()
def g_shroom():
    m = P('g_shroom'); r = R(5); st = M('#a89f86', .7, layer='leather'); cp = M('#4a2a4e', .5, col2='#2a1a36', layer='leather')
    for i, (x, y, s) in enumerate(((0, 0, 1.), (.36, .16, .62), (-.32, .2, .7), (.14, -.34, .45), (-.22, -.26, .34))): h = 1.05*s; m.tube([(x, y, -.02), (x+.04*s, y, h*.5), (x, y, h)], [.1*s, .07*s, .08*s], st, sides=10, smooth=3); m.lathe((x, y, h-.05*s), [(0, 0), (.3*s, -.02*s), (.4*s, 0), (.36*s, .12*s), (.2*s, .22*s), (0, .26*s)], cp, sides=20); m.torus((x, y, h-.06*s), .3*s, .02*s, BIO, sides=20, tsides=5); [m.ball((x+.24*s*math.cos(a), y+.24*s*math.sin(a), h+.13*s), .035*s, BIO, seg=7) for a in (0, 1.6, 3.1, 4.6)]
    return m.build()
def g_lamp():
    m = P('g_lamp'); m.lathe((0, 0, 0), [(.2, 0), (.2, .06), (.08, .14), (.05, .3), (.045, 2.3), (0, 2.3)], IRON, sides=16); m.tube([(0, 0, 2.25), (0, -.1, 2.6), (0, -.4, 2.65), (0, -.5, 2.5)], [.03]*4, IRON, sides=8, smooth=4); m.lathe((0, -.5, 2.2), [(.13, 0), (.15, .05), (.13, .26), (.03, .32), (0, .32)], GOLDG, sides=16); m.lathe((0, -.5, 2.48), [(.2, 0), (.05, .12), (0, .13)], IRON, sides=16); return m.build()
def g_bench():
    m = P('g_bench'); [m.box((0, -.2+.11*i, .46), (1.7, .085, .04), WOOD, bevel=.01) for i in range(5)]; [m.box((0, .3, .62+.12*i), (1.7, .035, .085), WOOD, bevel=.01, rot=(-.15, 0, 0)) for i in range(4)]; [m.tube([(x, -.25, 0), (x, -.24, .42), (x, .27, .42), (x, .36, 1.05)], [.03]*4, IRON, sides=8, smooth=2) for x in (-.7, .7)]; [m.tube([(x, .24, .42), (x, .3, 0)], [.03]*2, IRON, sides=8) for x in (-.7, .7)]; m.blob([((.5, 0, .5), (.35, .22, .06))], MOSS, voxel=.04, ratio=.35, noise=.4); return m.build()
def g_vines():
    m = P('g_vines', ground=False); r = R(17)
    for i in range(6): x = -.9+.36*i; l = r.uniform(.8, 2.2); m.tube([(x, -.05, 3.15), (x+r.uniform(-.15, .15), -.14, 3.1-l*.4), (x+r.uniform(-.2, .2), -.09, 3.1-l*.7), (x+r.uniform(-.2, .2), -.12, 3.1-l)], [.02, .018, .014, .006], LEAF, sides=5, smooth=3); [leaf(m, (x+r.uniform(-.1, .1), -.1, 3.05-l*k/7), r.uniform(3.4, 6.), .26, .07, (LEAF, LEAF2)[k % 2], .05, .3) for k in range(1, 8)]
    return m.build()
def g_neon():
    m = P('g_neon', ground=False); m.box((0, -.05, 2.05), (1.4, .08, .9), WOOD, bevel=.03); G_ = glow('#58ff8a', 4); m.tube([(0, -.13, 1.7), (0, -.13, 2.1)], [.02]*2, G_, sides=6, smooth=0); [m.tube([(0, -.13, 1.85), (s*.2, -.13, 1.9), (s*.32, -.13, 2.05), (s*.12, -.13, 2.02), (0, -.13, 1.85)], [.018]*5, G_, sides=6, smooth=3) for s in (-1, 1)]; [m.torus((.13*math.cos(a), -.13, 2.24+.13*math.sin(a)), .07, .015, PINKG, rot=(PI/2, 0, 0), sides=14, tsides=5) for a in np.arange(5)*1.257]; m.ball((0, -.13, 2.24), .05, GOLDG, seg=8); return m.build()
def g_pots():
    m = P('g_pots'); r = R(19); [(m.lathe((x, y, 0), [(.16*s, 0), (.24*s, .36*s), (.27*s, .37*s), (.27*s, .44*s), (.23*s, .44*s), (.2*s, .36*s), (0, .36*s)], TERRA, sides=18), plant(m, x, y, .36*s, r, 6, .45*s, .06, (LEAF, LEAF2)[i % 2])) for i, (x, y, s) in enumerate(((0, 0, 1.1), (.48, .14, .8), (-.4, .2, .9)))]; m.lathe((.2, -.4, .2), [(.12, -.2), (.18, .1), (.2, .11), (.2, .16), (0, .1)], TERRA, rot=(1.4, 0, .6), sides=16); return m.build()
def g_litter():
    m = P('g_litter', ground=False); r = R(23); cs = [LEAF2, M('#6a4a1e', .8, layer='leather'), M('#7a5a26', .8, layer='leather'), BARK]; [m.box((r.uniform(-.95, .95), r.uniform(-.95, .95), .008), (r.uniform(.05, .13), r.uniform(.03, .07), .004), cs[r.integers(3)], rot=(r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(0, 6)), bevel=0) for _ in range(26)]; [m.tube([(x, y, .012), (x+.2, y+.08, .02), (x+.34, y-.03, .012)], [.012]*3, BARK, sides=5) for x, y in r.uniform(-.7, .5, (4, 2))]; return m.build()
def g_roots():
    m = P('g_roots', ground=False); r = R(29); [m.tube([(-1.1, y, .0), (-.4, y+r.uniform(-.3, .3), .07), (.3, y+r.uniform(-.3, .3), .05), (1.1, y+r.uniform(-.4, .4), -.02)], [.07, .06, .05, .02], BARK, sides=8, smooth=5, wr=.2) for y in (-.35, 0, .3)]; [plant(m, x, y, .02, r, 5, .26, .035, LEAF, 1., .5) for x, y in ((-.5, .2), (.4, -.2))]; return m.build()
# ================= 4 frozen mall
def w_tree():
    m = P('w_tree', ao=1.2); m.cyl((0, 0, .3), .12, .7, BARK, sides=12); m.box((0, 0, .18), (.8, .8, .36), VELV, bevel=.04); r = R(6)
    for i in range(6): z = .55+.48*i; R0 = 1.15-.17*i; m.lathe((0, 0, z), [(.06, .1), (R0*.7, -.02), (R0, -.12), (R0*.93, 0), (R0*.5, .32), (.07, .62), (0, .62)], PINE, sides=20); m.torus((0, 0, z-.05), R0*.93, .035, SNOW, sides=22, tsides=6); [m.ball((R0*.97*math.cos(a), R0*.97*math.sin(a), z-.15), .055, (NRED, GOLDG, ICEG, GOLD)[k % 4], seg=8) for k, a in enumerate(np.arange(8-i)*2*PI/(8-i)+i*.5)]
    m.lathe((0, 0, 3.55), [(0, -.05), (.16, .12), (0, .4)], GOLDG, sides=5); return m.build()
def w_gifts():
    m = P('w_gifts'); r = R(14); cs = [VELV, M('#274a5a', .5, layer='paint'), M('#86734a', .4, .5, layer='metal'), M('#2f4a34', .6, layer='paint')]
    for i, (x, y, z, s) in enumerate(((-.35, .1, 0, .6), (.32, .14, 0, .5), (0, -.34, 0, .36), (-.3, .08, .6, .38), (.36, .1, .5, .3))): a = r.uniform(-.4, .4); m.box((x, y, z+s*.5), (s, s*.95, s), cs[i % 4], bevel=.012, rot=(0, 0, a)); m.box((x, y, z+s*.5), (s*1.02, s*.13, s*1.02), GOLD, bevel=.004, rot=(0, 0, a)); m.box((x, y, z+s*.5), (s*.13, s*.97, s*1.02), GOLD, bevel=.004, rot=(0, 0, a)); [m.torus((x+k*.07, y, z+s+.05), .06, .017, GOLD, rot=(PI/2, 0, k*.5), sides=12, tsides=5) for k in (-1, 1)]
    return m.build()
def w_counter():
    m = P('w_counter'); m.box((0, 0, .5), (2.2, .8, 1.0), M('#5a4336', .3, wear=.5, layer='wood'), bevel=.03); m.box((0, -.02, 1.03), (2.3, .9, .07), MARB, bevel=.015); [m.box((0, -.41, z), (2.2, .02, .03), GOLD, bevel=.004) for z in (.12, .9)]; m.box((.55, .05, 1.2), (.42, .36, .26), GUN, bevel=.03); m.box((.55, -.15, 1.42), (.36, .05, .24), BLK, bevel=.015, rot=(-.3, 0, 0)); m.box((.55, -.18, 1.42), (.3, .02, .18), SCR[5], bevel=.003, rot=(-.3, 0, 0)); m.lathe((-.5, 0, 1.07), [(.09, 0), (.1, .02), (.07, .07), (0, .09)], GOLD, sides=16); m.blob([((-.9, .1, 1.1), (.24, .3, .08))], SNOW, voxel=.04, ratio=.35); return m.build()
def w_shelf():
    m = P('w_shelf', ao=.8); m.box((0, 0, .08), (1.9, .7, .16), BLK, bevel=.02); m.box((0, 0, .95), (1.86, .06, 1.7), GUN, bevel=.01); r = R(21); cs = [VELV, ENA, M('#274a5a', .5, layer='paint'), M('#6a5a3a', .6, layer='fabric'), GUN]
    for z in (.2, .7, 1.2, 1.7):
        m.box((0, 0, z), (1.86, .66, .03), INOXD, bevel=.005)
        for s in (-1, 1):
            x = -.85
            while x < .75: w = r.uniform(.1, .26); h = r.uniform(.12, .34); (m.box((x+w/2, s*.17, z+h/2+.015), (w*.9, .24, h), cs[r.integers(5)], bevel=.008) if r.random() < .8 else None); x += w+.02
    m.blob([((.3, 0, 1.76), (.6, .3, .07))], SNOW, voxel=.05, ratio=.35, noise=.2); return m.build()
def w_escal():
    """dead escalator stump"""
    m = P('w_escal', ao=1.); [m.box((-1.6+.36*i, 0, .1+.2*i), (.36, 1.1, .2), INOXD, bevel=.015) for i in range(9)]; [m.box((-1.6+.36*i-.17, 0, .2*i+.19), (.02, 1.08, .03), YEL, bevel=.002) for i in range(9)]
    for y in (-.66, .66): m.box((-.15, y, 1.12), (3.6, .1, .8), GLASS, bevel=.02, rot=(0, -.508, 0)); m.tube([(-2.05, y, .5), (-1.8, y, .95), (1.45, y, 2.75), (1.6, y, 2.6)], [.06]*4, RUBBER, sides=8, smooth=3); m.box((-.15, y, .5), (3.7, .2, .3), INOX, bevel=.02, rot=(0, -.508, 0))
    m.box((.2, 0, .3), (2.6, 1.05, .62), BLK, bevel=.02, rot=(0, -.508, 0)); m.blob([((-1.2, 0, .5), (.5, .5, .12)), ((0, .2, 1.1), (.5, .4, .12))], SNOW, voxel=.07, ratio=.3, noise=.3); return m.build()
def w_drift():
    m = P('w_drift'); m.blob([((0, 0, .05), (1., .7, .32)), ((.5, .2, .02), (.7, .5, .22)), ((-.6, -.1, .0), (.6, .5, .2))], SNOW, voxel=.07, ratio=.35, noise=.25); r = R(3); [m.lathe((r.uniform(-.6, .6), r.uniform(-.4, .4), .15), [(.05, 0), (.045, .2), (0, .42)], ICE, rot=(r.uniform(-.5, .5), r.uniform(-.5, .5), 0), sides=6) for _ in range(6)]; return m.build()
def w_ice():
    """ice pillar with a frozen customer inside"""
    m = P('w_ice', ao=.8); r = R(11); [m.lathe((r.normal(0, .2), r.normal(0, .2), 0), [(.42-.03*i, 0), (.38-.03*i, 1.2), (.22, 2.0-.18*i), (0, 2.35-.2*i)], ICE, rot=(r.uniform(-.12, .12), r.uniform(-.12, .12), r.uniform(0, 3)), sides=6) for i in range(6)]; m.torus((0, 0, .06), .7, .12, SNOW, sides=18, tsides=7); m.ball((0, -.34, 1.5), .07, ICEG, seg=9); return m.build()
def w_cane():
    m = P('w_cane'); m.cyl((0, 0, .08), .3, .16, BLK, sides=20, bevel=.03); p = [(0, 0, .1), (0, 0, 1.9), (.12, 0, 2.3), (.42, 0, 2.42), (.7, 0, 2.2), (.72, 0, 1.95)]; m.tube(p, [.09]*6, ENA, sides=14, smooth=5); [m.torus((0, 0, .3+.26*i), .092, .028, NRED, rot=(.5, 0, 0), sides=16, tsides=6) for i in range(7)]; return m.build()
def w_window():
    """wall: lit display window"""
    m = P('w_window', ground=False); m.box((0, -.06, 1.5), (1.86, .12, 2.3), GOLD, bevel=.03); m.box((0, -.115, 1.55), (1.64, .03, 2.0), M('#ffcf90', .2, emis=.9, wear=0), bevel=.004); m.box((0, -.2, .45), (1.7, .3, .12), MARB, bevel=.02); c = M('#1a1512', .8); m.tube([(-.3, -.2, .5), (-.3, -.2, 1.2), (-.3, -.2, 1.5)], [.1, .15, .16], c, sides=12, smooth=3); m.ball((-.3, -.2, 1.78), .11, c, seg=12); m.tube([(-.16, -.2, 1.5), (.02, -.24, 1.25), (-.05, -.26, 1.05)], [.05, .04, .03], c, sides=8, smooth=2); m.box((.42, -.2, .72), (.42, .24, .42), VELV, bevel=.015); m.box((0, -.17, 2.78), (1.9, .22, .22), VELV, bevel=.03); m.blob([((0, -.22, 2.92), (.9, .14, .06))], SNOW, voxel=.05, ratio=.35, noise=.2); return m.build()
def w_garland():
    m = P('w_garland', ground=False); p = [(-1, -.08, 2.95), (-.5, -.14, 2.55), (0, -.12, 2.42), (.5, -.14, 2.55), (1, -.08, 2.95)]; m.tube(p, [.07]*5, PINE, sides=9, smooth=5, wr=.4); r = R(4)
    for i in range(11): t = i/10; x = -1+2*t; z = 2.95-.53*(1-(2*t-1)**2); m.ball((x, -.2, z-.05), .04, (GOLDG, NRED, ICEG)[i % 3], seg=7)
    [m.lathe((x, -.1, 3.12), [(.035, 0), (.025, -.25), (0, -.3-.3*r.random())], ICE, sides=6) for x in np.arange(-.9, 1., .22)]; return m.build()
def w_neon():
    m = P('w_neon', ground=False); m.box((0, -.05, 2.05), (1.5, .08, .8), BLK, bevel=.03); [m.tube([(-.38*math.cos(a), -.13, 2.05-.32*math.sin(a)), (.38*math.cos(a), -.13, 2.05+.32*math.sin(a))], [.018]*2, ICEG, sides=6, smooth=0) for a in (0, PI/3, 2*PI/3)]; [m.tube([(.24*math.cos(a)+.09*math.cos(a+1), -.13, 2.05+.2*math.sin(a)+.08*math.sin(a+1)), (.24*math.cos(a), -.13, 2.05+.2*math.sin(a)), (.24*math.cos(a)+.09*math.cos(a-1), -.13, 2.05+.2*math.sin(a)+.08*math.sin(a-1))], [.014]*3, ICEG, sides=6, smooth=0) for a in np.arange(6)*PI/3]; return m.build()
def w_litter():
    m = P('w_litter', ground=False); r = R(41); cs = [VELV, ENA, GOLD, M('#274a5a', .5, layer='paint')]; [m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .008), (r.uniform(.05, .2), r.uniform(.02, .1), .005), cs[r.integers(4)], rot=(r.uniform(-.2, .2), r.uniform(-.2, .2), r.uniform(0, 6)), bevel=0) for _ in range(16)]; m.blob([((.3, .2, -.02), (.6, .45, .06)), ((-.4, -.3, -.02), (.4, .3, .05))], SNOW, voxel=.05, ratio=.35, noise=.3); return m.build()
# ================= 5 broadcast tower
def c_rack():
    m = P('c_rack', ao=.8); m.box((0, 0, 1.1), (.8, .9, 2.2), NUL, bevel=.02); m.box((0, -.455, 1.12), (.68, .02, 2.05), BLK, bevel=.004); r = R(8)
    for i in range(14): z = .2+.142*i; m.box((0, -.468, z), (.64, .02, .115), NUL2, bevel=.004); [m.box((.1+.05*k, -.482, z), (.022, .006, .022), (GRN, NRED, CYAN)[r.integers(3)], bevel=0) for k in range(4) if r.random() < .7]; m.box((-.17, -.48, z), (.2, .006, .05), M('#050506', .8), bevel=0)
    [m.tube([(x, .3, 2.2), (x, .35, 2.5), (x+.3, .4, 2.7), (x+.9, .42, 2.75)], [.03]*4, RUBBER, sides=7, smooth=4) for x in (-.2, 0, .2)]; return m.build()
def c_desk():
    m = P('c_desk', ao=.8); m.box((0, .1, .45), (2.5, .7, .9), NUL, bevel=.03); m.box((0, -.15, .88), (2.6, .95, .1), NUL2, bevel=.02, rot=(.14, 0, 0)); r = R(9); [m.box((-1.15+.1*(i % 24), -.42+.1*(i//24), .905+.014*(i//24)), (.05, .05, .02), (NUL, GRN, NRED, AMBER, CREAM)[r.integers(5)], bevel=.004) for i in range(72)]; [m.box((-.9+.6*i, .22, 1.35), (.56, .06, .4), BLK, bevel=.012, rot=(-.08, 0, (i-1.5)*-.1)) for i in range(4)]; [m.box((-.9+.6*i, .185, 1.35), (.5, .02, .33), SCR[(3*i+1) % 12], bevel=.002, rot=(-.08, 0, (i-1.5)*-.1)) for i in range(4)]; m.box((0, -.46, .8), (2.5, .02, .02), NRED, bevel=.004); return m.build()
def c_dish():
    m = P('c_dish', ao=1.); m.lathe((0, 0, 0), [(.7, 0), (.7, .12), (.3, .25), (.22, 1.1), (0, 1.1)], NUL, sides=24); m.lathe((0, -.1, 1.75), [(0, 0), (.6, .1), (1.05, .36), (1.25, .62), (1.22, .62), (1.0, .4), (.58, .15), (0, .05)], INOX, rot=(.9, 0, 0), sides=36); [m.tube([(1.0*math.cos(a), -.1-.75*.5+1.0*math.sin(a)*.62, 1.75+.35+.8*math.sin(a)), (0, -1.0, 2.5)], [.02]*2, STEEL, sides=6, smooth=0) for a in (.4, 2.7, 4.7)]; m.ball((0, -1.0, 2.5), .1, NRED, seg=12); m.greeble((0, 0, .5), (.35, .5), 6, [GUN, DARKST], seed=3); return m.build()
def c_core():
    """signal core column"""
    m = P('c_core', ao=1.); m.lathe((0, 0, 0), [(1.0, 0), (1.05, .1), (.95, .35), (.6, .5), (0, .5)], NUL, sides=32); m.lathe((0, 0, 2.7), [(0, 0), (.6, 0), (.85, .15), (.9, .5), (0, .5)], NUL, sides=32); m.cyl((0, 0, 1.6), .34, 2.2, glow('#ff2f4a', 3.2), sides=24, bevel=0); [m.torus((0, 0, z), .5, .045, INOXD, sides=28, tsides=8) for z in (.85, 1.6, 2.35)]; [m.box((.55*math.cos(a), .55*math.sin(a), 1.6), (.08, .12, 2.3), NUL2, bevel=.015, rot=(0, 0, a)) for a in np.arange(6)*PI/3]; [m.tube([(.9*math.cos(a), .9*math.sin(a), .2), (1.3*math.cos(a+.2), 1.3*math.sin(a+.2), .06), (1.7*math.cos(a+.1), 1.7*math.sin(a+.1), .03)], [.06, .06, .05], RUBBER, sides=8, smooth=4) for a in (.3, 1.9, 3.4, 5.)]; return m.build()
def c_eye():
    """emblem of Kanal Null"""
    m = P('c_eye', ao=1.); m.box((0, 0, .3), (1.6, .9, .6), NUL, bevel=.05, top=(.7, .7)); m.cyl((0, 0, .8), .14, .6, INOXD, sides=16); m.torus((0, 0, 1.95), .9, .14, NUL2, rot=(PI/2, 0, 0), sides=44, tsides=12); m.torus((0, -.1, 1.95), .78, .025, NRED, rot=(PI/2, 0, 0), sides=44, tsides=6); m.ball((0, 0, 1.95), .46, NUL, seg=28); m.lathe((0, -.4, 1.95), [(.26, 0), (.2, .06), (0, .1)], NRED, rot=(PI/2, 0, 0), sides=26); [m.box((x, 0, 1.95), (.36, .1, .07), INOXD, bevel=.012) for x in (-.65, .65)]; return m.build()
def c_tank():
    """contestant capsule"""
    m = P('c_tank', ao=.8); m.lathe((0, 0, 0), [(.6, 0), (.62, .08), (.55, .3), (0, .3)], NUL, sides=28); m.lathe((0, 0, 2.2), [(0, 0), (.55, 0), (.6, .15), (.45, .35), (0, .4)], NUL, sides=28); m.cyl((0, 0, 1.25), .47, 1.9, M('#2f7a6a', .05, emis=.55, wear=0), sides=28, bevel=0); [m.box((.5*math.cos(a), .5*math.sin(a), 1.25), (.05, .08, 1.95), INOXD, bevel=.01, rot=(0, 0, a)) for a in np.arange(6)*PI/3+.5]; m.box((0, -.6, .2), (.4, .06, .16), SCR[5], bevel=.01); m.tube([(.2, .2, 2.55), (.3, .4, 2.9), (.3, .7, 3.)], [.06]*3, RUBBER, sides=8, smooth=3); return m.build()
def c_barrier():
    m = P('c_barrier'); m.box((0, 0, .5), (1.8, .26, 1.0), NUL2, bevel=.03, top=(1, .6)); m.box((0, -.13, .74), (1.6, .02, .05), NRED, bevel=.004); [m.box((x, 0, .1), (.14, .55, .2), BLK, bevel=.02) for x in (-.7, .7)]; m.greeble((0, -.13, .4), (1.4, .4), 9, [NUL, DARKST], seed=4); return m.build()
def c_chair():
    m = P('c_chair'); m.lathe((0, 0, 0), [(.32, 0), (.32, .04), (.06, .08), (.05, .42), (0, .42)], INOXD, sides=18); m.box((0, -.02, .48), (.56, .54, .11), LEATHER, bevel=.04, seg=3); m.box((0, .26, .88), (.52, .1, .7), LEATHER, bevel=.04, seg=3, rot=(-.14, 0, 0)); [m.box((x, 0, .68), (.06, .38, .05), GUN, bevel=.015) for x in (-.3, .3)]; return m.build()
def c_screens():
    """wall: monitor bank"""
    m = P('c_screens', ground=False); [(m.box((-.63+.63*(i % 3), -.09, 1.35+.5*(i//3)), (.6, .16, .46), BLK, bevel=.02), m.box((-.63+.63*(i % 3), -.18, 1.35+.5*(i//3)), (.53, .02, .39), SCR[(i*5+2) % 12], bevel=.003)) for i in range(9)]; [m.tube([(x, -.06, 1.1), (x+.05, -.1, .7), (x-.05, -.06, .05)], [.022]*3, RUBBER, sides=6, smooth=3) for x in (-.5, 0, .45)]; return m.build()
def c_strip():
    m = P('c_strip', ground=False); [m.box((x, -.05, 1.6), (.1, .1, 3.1), NUL2, bevel=.012) for x in (-.6, .6)]; [m.box((x, -.105, 1.6), (.035, .02, 2.9), NWHT if x < 0 else NRED, bevel=.004) for x in (-.6, .6)]; m.box((0, -.04, 2.6), (1.1, .06, .5), NUL, bevel=.02); m.torus((0, -.09, 2.6), .16, .022, NRED, rot=(PI/2, 0, 0), sides=24, tsides=6); return m.build()
def c_cables():
    m = P('c_cables', ground=False); r = R(2); [m.tube([(-1, -.08, z), (-.3, -.14, z-.2*r.random()), (.4, -.12, z-.25*r.random()), (1, -.08, z)], [.035]*4, (RUBBER, M('#5a1f22', .6), RUBBER, M('#1c3b44', .6))[i % 4], sides=7, smooth=4) for i, z in enumerate(np.arange(2.3, 3.1, .13))]; [m.box((x, -.1, 2.7), (.08, .16, .95), INOXD, bevel=.012) for x in (-.7, .7)]; return m.build()
def c_litter():
    m = P('c_litter', ground=False); r = R(51); cs = [CREAM, NUL2, GUN, ENA]; [m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .006), (r.uniform(.1, .22), r.uniform(.1, .16), .003), CREAM, rot=(r.uniform(-.05, .05), r.uniform(-.05, .05), r.uniform(0, 6)), bevel=0) for _ in range(9)]; [m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .02), (r.uniform(.02, .1), r.uniform(.02, .08), .03), cs[r.integers(1, 3)], rot=(0, 0, r.uniform(0, 6)), bevel=0) for _ in range(8)]; m.tube([(-.7, .3, .02), (-.1, .5, .02), (.3, .1, .02), (.8, .3, .02)], [.018]*4, RUBBER, sides=6, smooth=4); return m.build()
PACKS = {
 'props2': [k_stove, k_counter, k_rack, k_oven, k_fryer, k_cloche, k_hooks, k_veg, k_hood, k_pots, k_neon, k_door, k_litter, u_bin, u_grate, u_floorcable, u_trash, u_sign, u_vent, u_pipes],
 'props3': [g_tree, g_planter, g_fern, g_statue, g_fountain, g_shroom, g_lamp, g_bench, g_vines, g_neon, g_pots, g_litter, g_roots, u_rubble, u_sign, u_generator, u_pipes],
 'props4': [w_tree, w_gifts, w_counter, w_shelf, w_escal, w_drift, w_ice, w_cane, w_window, w_garland, w_neon, w_litter, u_sign, u_holo, u_cables, u_trash],
 'props5': [c_rack, c_desk, c_dish, c_core, c_eye, c_tank, c_barrier, c_chair, c_screens, c_strip, c_cables, c_litter, u_generator, u_holo, u_floorcable, u_grate, u_vent],
}
