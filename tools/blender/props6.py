"""Set 6: Mediathek, the tape archive below the station, plus its magnetic eraser."""
from monsters3 import *
from props import SCR
OAK = M('#6a4a2e', .55, wear=.8, col2='#3f2a19', layer='wood', t=1.1); GRNP = M('#39514a', .5, .3, wear=1.1, col2='#22312c', layer='paint', t=1.2); BOXP = M('#8d7c5c', .9, wear=.6, col2='#5f5139', layer='fabric', t=2); LAMP = M('#1f5a44', .3, .2, wear=.4, layer='paint'); BANK = glow('#ffd79a', 4.5)
SPINE = [CASE, M('#5b2420', .5, wear=.6, layer='paint'), M('#23424a', .5, wear=.6, layer='paint'), M('#6d5a34', .5, wear=.6, layer='paint'), M('#3a4432', .5, wear=.6, layer='paint'), IVORY]
def spines(m, x0, x1, y, z, r, h=(.2, .3), d=.3, bone=None):
    x = x0
    while x < x1-.05:
        w = r.uniform(.045, .1); q = r.uniform(*h)
        if r.random() < .9: m.box((x+w/2, y+r.uniform(-.02, .02), z+q/2), (w*.92, d, q), SPINE[r.integers(6)], bevel=0, rot=(0, r.uniform(-.05, .05) if r.random() < .8 else .22, 0)); m.box((x+w/2, y-d/2-.012, z+q*.45), (w*.6, .006, q*.3), PAPER, bevel=0)
        x += w
def a_shelf():
    m = P('a_shelf', ao=.9); r = R(61); [m.box((x, 0, 1.25), (.05, .46, 2.5), GRNP, bevel=.008) for x in (-.92, 0, .92)]; [m.box((0, 0, .1+.47*i), (1.86, .46, .035), GRNP, bevel=.006) for i in range(6)]; m.box((0, .21, 1.25), (1.84, .02, 2.45), GRNP, bevel=.003)
    [spines(m, -.88+.92*c, -.04+.92*c, -.03, .12+.47*i, r) for i in range(5) for c in (0, 1)]; m.box((0, -.2, 2.56), (.5, .05, .16), BLK, bevel=.01); m.box((0, -.23, 2.56), (.42, .012, .09), SEPIA, bevel=.002); return m.build()
def a_reels():
    m = P('a_reels', ao=.8); r = R(62); [m.box((x, 0, .95), (.05, .5, 1.9), OAK, bevel=.01) for x in (-.75, .75)]; [m.box((0, 0, .08+.6*i), (1.5, .5, .05), OAK, bevel=.01) for i in range(4)]
    for i in range(3):
        x = -.62
        while x < .6: q = r.uniform(.17, .25); rr = PI/2+r.uniform(-.08, .08); c = (DARKST, INOXD, BRASS)[r.integers(3)]; m.cyl((x+.05, 0, .11+.6*i+q), q*.84, .05, TAPE2, rot=(0, rr, 0), sides=16, bevel=0); [m.cyl((x+.05+s*.032, 0, .11+.6*i+q), q, .01, c, rot=(0, rr, 0), sides=18, bevel=0) for s in (-1, 1)]; m.cyl((x+.05, 0, .11+.6*i+q), q*.25, .09, BLK, rot=(0, rr, 0), sides=8, bevel=0); x += r.uniform(.13, .24)
    return m.build()
def a_desk():
    """viewing desk with two reels and a small screen"""
    m = P('a_desk', ao=.8); m.box((0, 0, .74), (2.1, .9, .08), GRNP, bevel=.02); [m.box((x, 0, .36), (.5, .78, .7), GRNP, bevel=.02) for x in (-.75, .75)]; [m.box((x, -.4, .2+.22*i), (.42, .02, .18), IRON, bevel=.006) for x in (-.75, .75) for i in range(3)]
    for x in (-.72, .72): reel(m, (x, .02, .86), .27, 'root', rot=(0, 0, 0), col=STEEL, w=.05); m.cyl((x, .02, .82), .05, .12, IRON, sides=12)
    m.tube([(-.5, .05, .87), (-.2, -.12, .86), (.2, -.12, .86), (.5, .05, .87)], [.012]*4, TAPE2, sides=5, smooth=3); m.box((0, .16, 1.12), (.66, .3, .52), BLK, bevel=.03); m.box((0, .0, 1.13), (.56, .03, .42), SCR[4], bevel=.004); [m.cyl((-.2+.1*i, -.2, .8), .025, .04, (RED, AMB, IVORY, GRN, IVORY)[i], sides=10) for i in range(5)]
    m.tube([(.95, .3, .78), (.98, .32, 1.2), (.75, .1, 1.36)], [.015]*3, BRASS, sides=7, smooth=4); m.lathe((.72, .06, 1.24), [(.15, 0), (.12, .08), (.03, .13), (0, .13)], LAMP, sides=18); m.ball((.72, .06, 1.25), .05, BANK, seg=9); return m.build()
def a_projector():
    m = P('a_projector', ao=.9); [m.tube([(.05*math.cos(a), .05*math.sin(a), .95), (.62*math.cos(a), .62*math.sin(a), .03)], [.05, .035], IRON, sides=9, smooth=0) for a in (.6, 2.6, 4.7)]; m.cyl((0, 0, .98), .14, .12, IRON, sides=16); m.box((0, .05, 1.32), (.46, 1.0, .56), GRNP, bevel=.05); m.greeble((.235, .05, 1.32), (.8, .45), 8, [IRON, BLK, BRASS], axis='x', seed=4)
    m.lathe((0, -.44, 1.36), [(.12, 0), (.13, .08), (.1, .12), (.1, .3), (.16, .36), (.16, .44), (.13, .44), (0, .38)], BLK, rot=(PI/2, 0, 0), sides=24); m.cyl((0, -.83, 1.36), .125, .02, SEPIA, rot=(PI/2, 0, 0), sides=20, bevel=0); reel(m, (.02, -.12, 2.02), .42, 'root', rot=(0, PI/2, 0), col=DARKST, w=.09); reel(m, (.02, .62, 1.76), .36, 'root', rot=(0, PI/2, 0), col=DARKST, w=.09)
    m.tube([(.02, -.5, 1.9), (.05, -.42, 1.55), (.05, .2, 1.62), (.02, .6, 1.42)], [.012]*4, TAPE2, sides=5, smooth=4); m.box((0, .35, 1.66), (.26, .3, .1), IRON, bevel=.02); m.tube([(0, .56, 1.2), (0, .9, .7), (.3, 1.05, .04)], [.03]*3, RUBBER, sides=7, smooth=4); return m.build()
def a_tvs():
    """stack of television sets still running"""
    m = P('a_tvs', ao=.9); r = R(63)
    for i, (x, y, z, w, h, a) in enumerate(((-.45, 0, .34, .82, .66, .08), (.42, .05, .3, .72, .58, -.12), (-.12, .02, .93, .8, .6, -.05), (.52, .08, .84, .5, .44, .2), (.0, .03, 1.48, .62, .48, .1), (-.5, .06, 1.42, .4, .36, -.2))):
        ca, sa = math.cos(a), math.sin(a); m.box((x, y, z), (w, .56, h), (IVORY, OAK, CASE)[i % 3], bevel=.03, rot=(0, 0, a)); q = -.285; o = (-.06*w*ca-q*sa, -.06*w*sa+q*ca); m.box((x+o[0], y+o[1], z), (w*.74, .02, h*.76), BLK, bevel=.01, rot=(0, 0, a)); m.box((x+o[0]*1.0+.012*sa, y+o[1]-.012, z), (w*.66, .012, h*.67), SCR[(i*5+1) % 12], bevel=.002, rot=(0, 0, a)); [m.cyl((x+w*.4*ca, y+w*.4*sa-.29, z+h*(.24-.2*k)), .022, .03, BLK, rot=(PI/2, 0, 0), sides=8) for k in range(3)]
    [m.tube([(.0+.05*s, .05, 1.72), (.0+.34*s, .1, 2.15)], [.008, .004], STEEL, sides=5, smooth=0) for s in (-1, 1)]; [m.tube([(x, .32, .5), (x+.1, .5, .2), (x+.4, .55, .03)], [.022]*3, RUBBER, sides=6, smooth=3) for x in (-.3, .3)]; return m.build()
def a_seats():
    m = P('a_seats', ao=.7)
    for i in range(3): x = -.66+.66*i; m.box((x, .04, .45), (.54, .52, .13), VELV, bevel=.05, seg=3, rot=(.0 if i != 1 else 1.1, 0, 0)); m.box((x, .33, .82), (.54, .13, .74), VELV, bevel=.055, seg=3, rot=(-.14, 0, 0))
    for i in range(4): x = -.99+.66*i; m.box((x, .1, .34), (.07, .5, .68), OAK, bevel=.02); m.box((x, .02, .7), (.09, .46, .05), OAK, bevel=.018)
    m.box((0, .12, .02), (2.1, .3, .03), IRON, bevel=.008); m.box((-.66, .245, 1.0), (.09, .012, .05), BRASS, rot=(-.14, 0, 0), bevel=.004); return m.build()
def a_tower():
    """pillar: one endless reel around the bearing column"""
    m = P('a_tower', ao=1.); m.cyl((0, 0, 1.6), .26, 3.2, GRNP, sides=20); m.lathe((0, 0, 0), [(.62, 0), (.62, .1), (.4, .26), (.27, .3), (0, .3)], IRON, sides=28)
    for z in (.75, 1.55, 2.35): m.cyl((0, 0, z), .5, .3, TAPE2, sides=34, bevel=.01); [(m.cyl((0, 0, z+s*.19), .66, .035, INOXD, sides=34, bevel=.006), m.torus((0, 0, z+s*.19), .66, .02, BRASS, sides=36, tsides=5)) for s in (-1, 1)]; m.box((0, -.505, z), (.24, .02, .12), PAPER, bevel=.002)
    m.tube([(.5, 0, .75), (.62, .12, 1.15), (.48, .1, 1.55)], [.02]*3, TAPE, sides=5, smooth=4); m.tube([(-.5, 0, 1.55), (-.64, -.1, 1.95), (-.48, .1, 2.35)], [.02]*3, TAPE, sides=5, smooth=4); m.torus((0, 0, 2.86), .32, .03, SEPIA, sides=28, tsides=6); return m.build()
def a_boxes():
    m = P('a_boxes', ao=.7); r = R(64)
    for x, y, z, s, a in ((-.32, .05, 0, .52, .1), (.3, -.05, 0, .48, -.2), (-.1, .08, .36, .5, .3), (.38, .1, .33, .36, .1)): m.box((x, y, z+.17), (s, s*.8, .34), BOXP, bevel=.01, rot=(0, 0, a)); m.box((x, y, z+.31), (s*1.04, s*.84, .07), BOXP, bevel=.008, rot=(0, 0, a)); m.box((x+math.sin(a)*s*.41, y-math.cos(a)*s*.41, z+.15), (s*.4, .008, .1), PAPER, bevel=0, rot=(0, 0, a))
    [cassette(m, (-.1+.1*k, .02, .76+.05*k), 'root', 1.2, (PI/2, 0, .4*k)) for k in range(3)]; return m.build()
def a_cart():
    m = P('a_cart', ao=.7); r = R(65); [m.box((0, 0, z), (1.1, .5, .04), GRNP, bevel=.008) for z in (.2, .62, 1.0)]; [m.cyl((x, y, .58), .02, .86, STEEL, sides=8) for x in (-.52, .52) for y in (-.22, .22)]; [spines(m, -.48, .48, 0, z, r, (.16, .26), .28) for z in (.22, .64)]; [m.cyl((x, y, .08), .075, .04, RUBBER, rot=(0, PI/2, 0), sides=14) for x in (-.48, .48) for y in (-.2, .2)]; reel(m, (.15, 0, 1.07), .2, 'root', rot=(0, 0, 0), col=INOXD); m.tube([(-.55, -.2, 1.0), (-.68, -.2, 1.12), (-.68, .2, 1.12), (-.55, .2, 1.0)], [.018]*4, STEEL, sides=7, smooth=3); return m.build()
def a_lamp():
    m = P('a_lamp', ao=.4); m.lathe((0, 0, 0), [(.2, 0), (.2, .03), (.05, .07), (.02, .1), (.02, 1.5), (0, 1.5)], BRASS, sides=18); m.lathe((0, 0, 1.42), [(.3, 0), (.29, .02), (.2, .2), (.06, .26), (0, .26)], LAMP, sides=24); m.ball((0, 0, 1.46), .09, BANK, seg=12); m.tube([(.06, 0, 1.42), (.07, 0, 1.22)], [.006]*2, BRASS, sides=5, smooth=0); return m.build()
def a_ladder():
    m = P('a_ladder', ao=.6); [m.tube([(x, -.34, 0), (x*.86, .12, 2.5)], [.032, .03], OAK, sides=8, smooth=0) for x in (-.27, .27)]; [m.tube([(-.265+.02*t, -.34+.46*t/2.5*1.0*1., t), (.265-.02*t, -.34+.46*t/2.5, t)], [.022]*2, OAK, sides=7, smooth=0) for t in np.arange(.3, 2.4, .3)]; m.tube([(-.3, .14, 2.45), (.3, .14, 2.45)], [.018]*2, BRASS, sides=8, smooth=0); return m.build()
def a_screen():
    """wall: small projection screen showing the last season"""
    m = P('a_screen', ground=False); m.box((0, -.05, 1.85), (1.72, .08, 1.12), BLK, bevel=.02); m.box((0, -.1, 1.85), (1.56, .02, .98), SCR[7], bevel=.003); [m.box((x, -.09, 1.85), (.1, .1, 1.24), OAK, bevel=.02) for x in (-.88, .88)]; m.box((0, -.09, 2.48), (1.86, .14, .1), OAK, bevel=.02); return m.build()
def a_curtain():
    m = P('a_curtain', ground=False); m.tube([(-1, -.14, 2.98), (1, -.14, 2.98)], [.028]*2, BRASS, sides=10, smooth=0)
    for i in range(15): x = -.93+.133*i; m.tube([(x, -.13, 2.94), (x+.015, -.15-.05*(i % 2), 1.6), (x-.01, -.12-.06*(i % 2), .04)], [.075, .085, .095], VELV, sides=8, smooth=3)
    m.tube([(-1, -.24, 1.1), (0, -.28, .96), (1, -.24, 1.1)], [.02]*3, BRASS, sides=7, smooth=4); return m.build()
def a_strips():
    """wall: light box with frames"""
    m = P('a_strips', ground=False); m.box((0, -.05, 1.9), (1.8, .1, .9), IRON, bevel=.02)
    for j in range(3): m.box((0, -.105, 1.62+.28*j), (1.7, .02, .24), BLK, bevel=.004); [m.box((-.72+.24*i, -.12, 1.62+.28*j), (.19, .01, .16), SCR[(i*3+j*5) % 12], bevel=0) for i in range(7)]
    m.box((0, -.1, 2.42), (1.8, .12, .08), OAK, bevel=.015); return m.build()
def a_neon():
    """wall: the rerun sign, two arrows chasing each other"""
    m = P('a_neon', ground=False); m.box((0, -.05, 2.0), (1.3, .08, .95), OAK, bevel=.03); c = [SEPIA, TEALG]
    for k in (0, 1): a = [k*PI+.35+i*(PI-.7)/8 for i in range(9)]; m.tube([(.42*math.cos(t), -.14, 2.0+.3*math.sin(t)) for t in a], [.024]*9, c[k], sides=7, smooth=2); t = a[-1]; ex, ez = .42*math.cos(t), 2.0+.3*math.sin(t); s = 1 if k == 0 else -1; m.tube([(ex-s*.13, -.14, ez+s*.05), (ex, -.14, ez-s*.02), (ex+s*.08, -.14, ez+s*.15)], [.022]*3, c[k], sides=7, smooth=2)
    m.lathe((-.06, -.14, 2.0), [(.13, 0), (.13, .02), (0, .02)], c[0], rot=(PI/2, 0, 0), sides=3); return m.build()
def a_drawers():
    m = P('a_drawers', ao=.8); m.box((0, 0, .75), (1.3, .5, 1.5), OAK, bevel=.02); [(m.box((-.48+.32*i, -.255, .2+.2*j), (.29, .03, .17), OAK, bevel=.008), m.box((-.48+.32*i, -.275, .23+.2*j), (.13, .008, .05), PAPER, bevel=0), m.ball((-.48+.32*i, -.285, .165+.2*j), .017, BRASS, seg=7)) for i in range(4) for j in range(7)]; m.box((-.16, -.42, .8), (.28, .36, .15), OAK, bevel=.008); m.box((-.16, -.42, .87), (.24, .32, .04), PAPER, bevel=.004); m.box((0, 0, 1.52), (1.36, .54, .05), OAK, bevel=.014); m.cyl((.4, 0, 1.62), .1, .15, BRASS, sides=16); return m.build()
def a_litter():
    m = P('a_litter', ground=False); r = R(66)
    for k in range(3): x, y = r.uniform(-.6, .6, 2); a0 = r.uniform(0, 6); m.tube([(x+(.12+.05*i % .2)*math.cos(a0+i*1.1), y+(.1+.03*i % .16)*math.sin(a0+i*1.1), .012+.003*i) for i in range(14)], [.009]*14, (TAPE, TAPE2)[k % 2], sides=4, smooth=2)
    [cassette(m, (r.uniform(-.8, .8), r.uniform(-.8, .8), .02), 'root', 1., (PI/2, 0, r.uniform(0, 6))) for _ in range(4)]; [m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .006), (r.uniform(.12, .22), r.uniform(.1, .16), .003), PAPER, rot=(r.uniform(-.05, .05), r.uniform(-.05, .05), r.uniform(0, 6)), bevel=0) for _ in range(6)]; return m.build()
def a_core():
    """big piece: the master tape in its glass drum"""
    m = P('a_core', ao=1.); m.lathe((0, 0, 0), [(1.1, 0), (1.12, .12), (.95, .34), (.8, .42), (0, .42)], GRNP, sides=36); m.cyl((0, 0, 1.25), .3, 1.6, GOLD, sides=22); m.cyl((0, 0, 1.25), .62, 1.3, TAPE2, sides=36, bevel=.01); [m.torus((0, 0, z), .66, .02, SEPIA, sides=36, tsides=5) for z in (.72, 1.25, 1.78)]; [m.cyl((0, 0, z), .82, .05, INOXD, sides=36) for z in (.55, 1.95)]; [m.box((.86*math.cos(a), .86*math.sin(a), 1.25), (.05, .09, 1.55), BRASS, bevel=.012, rot=(0, 0, a)) for a in np.arange(8)*PI/4]
    m.lathe((0, 0, 1.98), [(.9, 0), (.92, .1), (.7, .28), (.2, .36), (0, .36)], GRNP, sides=36); m.ball((0, 0, 2.42), .12, TEALG, seg=12); m.box((0, -1.0, .32), (.6, .08, .22), BLK, bevel=.012); m.box((0, -1.045, .32), (.52, .012, .15), SCR[2], bevel=.002); return m.build()
def z_magnet():
    """bulk eraser: two copper coils around an iron horseshoe"""
    m = P('z_magnet', ao=.5); COP = M('#b4643a', .3, .95, wear=.4, layer='metal', t=4); m.lathe((0, 0, 0), [(.62, 0), (.62, .08), (.46, .16), (0, .16)], IRON, sides=28); [m.box((.55*math.cos(a), .55*math.sin(a), .1), (.16, .07, .02), M('#f0b82c', .55, .2, wear=.9, layer='paint'), rot=(0, 0, a), bevel=.003) for a in np.arange(8)*PI/4]
    for s in (-1, 1): m.cyl((s*.27, 0, .55), .12, .85, IRON, sides=16); [m.torus((s*.27, 0, .3+.07*i), .15, .034, COP, sides=20, tsides=6) for i in range(8)]; m.cyl((s*.27, 0, 1.0), .15, .1, STEEL, sides=16); m.cyl((s*.27, 0, 1.065), .1, .03, TEALG, sides=14, bevel=0)
    m.box((0, 0, .22), (.7, .24, .14), IRON, bevel=.03); m.tube([(.4, .1, .2), (.6, .3, .1), (.9, .3, .03)], [.03]*3, RUBBER, sides=7, smooth=3); return m.build()
PACKS = {'props6': [a_shelf, a_reels, a_desk, a_projector, a_tvs, a_seats, a_tower, a_boxes, a_cart, a_lamp, a_ladder, a_screen, a_curtain, a_strips, a_neon, a_drawers, a_litter, a_core, u_floorcable, u_holo], 'haz6': [z_magnet]}
