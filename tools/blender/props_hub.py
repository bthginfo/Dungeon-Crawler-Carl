"""Backstage set dressing for the hub 'Garderobe 13'."""
from props import *
FAB = lambda c: M(c, .85, wear=.4, layer='fabric', t=1.2)
def h_rug():
    m = P('h_rug', ground=False); m.box((0, 0, .012), (4.4, 3.0, .024), FAB('#5a1f2a'), bevel=.006); m.box((0, 0, .026), (4.0, 2.6, .006), FAB('#243a48'), bevel=0); m.box((0, 0, .031), (3.6, 2.2, .005), FAB('#6b2733'), bevel=0)
    for i in range(5): m.box((-1.4+.7*i, 0, .036), (.36, .36, .004), FAB('#a8813f'), rot=(0, 0, PI/4), bevel=0); m.box((-1.4+.7*i, 0, .039), (.2, .2, .004), FAB('#1d2c38'), rot=(0, 0, PI/4), bevel=0)
    for y in (-.85, .85): [m.box((-1.6+.4*i, y, .036), (.2, .07, .004), FAB('#a8813f'), bevel=0) for i in range(9)]
    for s in (-1, 1): [m.box((s*2.25, -1.42+.105*i, .01), (.12, .03, .012), FAB('#a8813f'), bevel=0, rot=(0, 0, .12*math.sin(i*2.1))) for i in range(28)]
    return m.build()
def h_stage():
    m = P('h_stage', ground=False); m.lathe((0, 0, 0), [(1.72, 0), (1.72, .07), (1.66, .1), (0, .1)], GUN, sides=48); m.torus((0, 0, .085), 1.7, .022, CYAN, sides=64, tsides=6); m.torus((0, 0, .1), 1.2, .012, MAG, sides=56, tsides=5)
    for i in range(12): a = i/12*2*PI; m.box((math.cos(a)*1.44, math.sin(a)*1.44, .103), (.3, .05, .01), YEL if i % 2 else STEEL, rot=(0, 0, a), bevel=.003)
    for i in range(24): a = i/24*2*PI; m.ball((math.cos(a)*1.6, math.sin(a)*1.6, .1), .022, WARM, seg=6)
    return m.build()
def h_locker():
    m = P('h_locker'); r = np.random.default_rng(3); cs = (PET, REDP, PET, CREAM)
    for i in range(4):
        x = -.9+.6*i; m.box((x, .03, 1.05), (.58, .5, 2.0), cs[i], bevel=.015); m.box((x, -.23, 1.05), (.5, .02, 1.88), cs[i], bevel=.012) if i != 2 else m.box((x, -.2, 1.05), (.5, .05, 1.86), M('#06080a', .9, layer='plain'), bevel=0)
        if i != 2: [m.box((x, -.245, 1.62+.07*k), (.3, .012, .022), BLK, bevel=0) for k in range(4)]; m.box((x+.18, -.255, 1.05), (.035, .03, .16), STEEL, bevel=.006); m.box((x-.06, -.243, .7), (float(r.uniform(.12, .24)), .008, float(r.uniform(.14, .24))), M(('#c9952c', '#45b8c4', '#e23d4e', '#cfc7b6')[i], .6, layer='paint'), rot=(0, float(r.uniform(-.3, .3)), 0), bevel=0)
        m.box((x, 0, .03), (.56, .44, .06), BLK, bevel=0)
    m.box((.56, -.46, 1.05), (.03, .5, 1.86), PET, rot=(0, 0, -.25), bevel=.01); m.box((.3, -.16, 1.2), (.4, .1, .75), FAB('#a8813f'), bevel=.05); m.ball((.3, -.22, 1.9), .06, WARM, seg=10)
    m.box((-.5, 0, 2.15), (.6, .4, .22), M('#7a5f42', .9, layer='fabric', t=.8), bevel=.02, rot=(0, 0, .2)); m.ball((.55, 0, 2.2), .18, REDP, seg=18, scale=(1, 1.15, .95)); m.box((.55, -.16, 2.2), (.24, .1, .1), GLASS, bevel=.03); return m.build()
def h_rack():
    m = P('h_rack'); [m.cyl((x, 0, .95), .025, 1.8, STEEL, sides=10) for x in (-1, 1)]; m.cyl((0, 0, 1.84), .025, 2.06, STEEL, rot=(0, PI/2, 0), sides=10); [m.box((x, 0, .1), (.06, .7, .05), STEEL, bevel=.01) for x in (-1, 1)]; [m.ball((x, y, .05), .05, RUBBER, seg=8) for x in (-1, 1) for y in (-.32, .32)]
    r = np.random.default_rng(9); cs = ['#7d2233', '#2c5562', '#a07a35', '#3c3f52', '#8d8574', '#5d2a5c', '#2f5a3b', '#b04a2e', '#23303c']
    for i, c in enumerate(cs):
        x = -.84+.21*i; h = float(r.uniform(.75, 1.15)); f = FAB(c); m.box((x, 0, 1.74-h/2), (.1, .52, h), f, bevel=.04, seg=3, top=(.7, .8), rot=(float(r.uniform(-.05, .05)), 0, float(r.uniform(-.12, .12)))); [m.box((x, s*.3, 1.5-h*.22), (.09, .13, h*.55), f, bevel=.04, seg=2, rot=(s*.14, 0, 0)) for s in (-1, 1)]; m.torus((x, 0, 1.83), .035, .008, STEEL, rot=(PI/2, 0, 0), sides=10, tsides=5)
        if i % 3 == 0: m.box((x-.055, 0, 1.55-h*.1), (.012, .3, .05), BRASS, bevel=.004)
    m.ball((-.5, .05, 2.0), .15, FAB('#7d2233'), seg=14, scale=(1.1, 1.1, .6)); m.cyl((-.5, .05, 1.93), .24, .02, FAB('#7d2233'), sides=20); return m.build()
def h_desk():
    m = P('h_desk'); m.box((0, 0, .8), (2.6, .95, .08), GUN, bevel=.02); [m.box((x, .05, .39), (.5, .8, .76), PET, bevel=.03) for x in (-1, 1)]; m.box((0, -.2, .88), (1.5, .45, .1), BLK, rot=(.18, 0, 0), bevel=.02)
    r = np.random.default_rng(4); [m.box((-.66+.09*i, -.28+.1*k, .925+.018*k), (.03, .05, .03), (YEL, REDP, CREAM, PET)[r.integers(4)], bevel=.005) for i in range(15) for k in range(3)]; [m.ball((-.66+.09*i, -.04, .975), .013, (CYAN, GRN, AMB, RED)[r.integers(4)], seg=6) for i in range(15)]
    for i, (x, a) in enumerate(((-.86, .32), (0, 0), (.86, -.32))): m.box((x, .22+.06*(i == 1), 1.32), (.84, .08, .54), BLK, rot=(0, 0, a), bevel=.02); m.box((x-math.sin(-a)*.045, .22+.06*(i == 1)-.045*math.cos(a), 1.32), (.77, .012, .47), SCR[(1, 4, 6)[i]], rot=(0, 0, a), bevel=0); m.cyl((x, .28, .95), .035, .3, STEEL, sides=10)
    m.box((-.9, -.25, .9), (.24, .3, .03), CREAM, rot=(0, 0, .3), bevel=.003); m.cyl((.95, -.25, .9), .045, .12, REDP, sides=14); m.tube([(1.2, .3, .84), (1.25, .32, 1.35), (1.05, .1, 1.6), (.9, -.05, 1.52)], [.014]*4, STEEL, sides=6, smooth=4); m.lathe((.88, -.08, 1.42), [(.1, 0), (.05, .1), (0, .12)], BLK, sides=14); m.ball((.88, -.08, 1.42), .035, WARM, seg=8); return m.build()
def h_counter():
    m = P('h_counter'); m.box((0, 0, .52), (2.6, .6, 1.0), PET, bevel=.03); m.box((0, -.02, 1.05), (2.75, .74, .07), WOOD, bevel=.015); m.box((0, -.32, .18), (2.5, .02, .05), CYAN, bevel=.005); m.box((0, -.315, .62), (2.1, .02, .5), SCR[9], bevel=.004); [m.box((x, -.31, .55), (.05, .03, .86), STEEL, bevel=.006) for x in (-1.2, 1.2)]
    m.box((.8, 0, 1.2), (.42, .36, .22), BLK, bevel=.03); m.box((.8, -.08, 1.36), (.36, .1, .16), GLASS, rot=(-.4, 0, 0), bevel=.01); m.box((.8, -.14, 1.37), (.28, .01, .07), GRN, rot=(-.4, 0, 0), bevel=0)
    cs = [M(c, .35, .2) for c in ('#e23d4e', '#45b8c4', '#f0b83a', '#7dbb4a')]; [m.cyl((-1.1+.13*i, .1*(i % 2), 1.17), .045, .17, cs[i % 4], sides=12) for i in range(7)]; m.box((-.02, -.05, 1.12), (.34, .3, .07), CREAM, bevel=.01); m.ball((.35, -.1, 1.13), .07, BRASS, seg=12, scale=(1, 1, .6)); return m.build()
def h_neon13():
    m = P('h_neon13', ground=False); m.box((0, -.05, 2.25), (1.7, .07, 1.15), BLK, bevel=.03); m.box((0, -.09, 2.25), (1.58, .02, 1.03), GUN, bevel=.01)
    T = lambda p, c, r=.032: m.tube([(x, -.17, z) for x, z in p], [r]*len(p), c, sides=8, smooth=3)
    T([(-.52, 2.42), (-.34, 2.62), (-.34, 1.9)], CYAN); T([(-.05, 2.56), (.2, 2.64), (.4, 2.5), (.32, 2.32), (.12, 2.27)], MAG); T([(.12, 2.27), (.38, 2.22), (.44, 2.02), (.22, 1.87), (-.06, 1.95)], MAG); m.tube([(-.72, -.13, 1.8), (.72, -.13, 1.8)], [.018]*2, WARM, sides=6, smooth=0); m.tube([(-.72, -.13, 2.7), (.72, -.13, 2.7)], [.018]*2, WARM, sides=6, smooth=0); [m.box((x, -.12, 2.25), (.03, .1, .06), STEEL, bevel=.004) for x in (-.34, .4)]; return m.build()
def h_stack():
    m = P('h_stack'); w = lambda c: M(c, .8, .1, wear=.6, layer='wood', t=.8); m.box((-.4, 0, .36), (.9, .8, .7), w('#8a6a46'), bevel=.015); m.box((.5, .05, .3), (.75, .7, .58), PET, bevel=.03); m.box((-.32, .03, .95), (.7, .6, .48), w('#77583a'), rot=(0, 0, .22), bevel=.015); m.box((.52, .05, .8), (.6, .5, .4), REDP, rot=(0, 0, -.15), bevel=.03)
    for x, y, z, s in ((-.4, -.405, .36, .9), (-.4, .405, .36, .9)): [m.box((x, y, z+q), (s, .02, .07), w('#5e452d'), bevel=.004) for q in (-.3, .3)]
    [m.box((.5, -.31, .2+.1*k), (.5, .02, .03), BLK, bevel=.004) for k in range(3)]; m.tube([(-.75, -.4, 1.19), (-.6, -.3, 1.2), (-.2, .1, 1.21), (.1, .35, 1.19)], [.02]*4, YEL, sides=6, smooth=3); m.ball((-.3, 0, 1.25), .09, AMB, seg=12); m.cyl((-.3, 0, 1.2), .1, .05, BLK, sides=14); return m.build()
def h_plant():
    m = P('h_plant'); m.lathe((0, 0, 0), [(.2, 0), (.27, .4), (.29, .42), (.26, .42), (0, .36)], CREAM, sides=18); g = M('#4c7a45', .7, wear=.2); r = np.random.default_rng(8); m.cyl((0, 0, .6), .03, .5, WOOD, sides=8)
    for i in range(13):
        a = i*2.4; l = float(r.uniform(.45, .8)); h = float(r.uniform(.2, .55)); c, s = math.cos(a), math.sin(a); m.tube([(0, 0, .75), (c*l*.45, s*l*.45, .85+h), (c*l*.85, s*l*.85, .8+h*.7), (c*l*1.1, s*l*1.1, .55+h*.5)], [.012, .045, .035, .004], g, sides=5, smooth=4)
    return m.build()
PACKS = {'hub': [h_rug, h_stage, h_locker, h_rack, h_desk, h_counter, h_neon13, h_stack, h_plant]}
