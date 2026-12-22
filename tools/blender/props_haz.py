"""Stage machinery that hurts: one device per act, moving heads are separate models."""
from props import *
HOT = glow('#ff7a1c', 3.5); GAS = glow('#4aa8ff', 3.); ACI = glow('#8dff3a', 3.2); RED = glow('#ff2036', 5); ICE = glow('#8fe0ff', 3.2)
STRIPE = M('#f0b82c', .55, .2, wear=.9, layer='paint'); IRON = M('#6d7178', .5, .7, wear=.9, layer='metal')
def z_burner():
    """2 m gas grate let into the floor."""
    m = P('z_burner', ground=False); m.box((0, 0, .02), (2.2, 2.2, .04), IRON, bevel=.01); m.box((0, 0, .028), (1.96, 1.96, .03), M('#08090b', .8, .3, layer='plain'), bevel=0)
    for i in range(4):
        a = i*PI/2; m.box((math.cos(a)*1.04, math.sin(a)*1.04, .05), (.12, 2.2, .03), IRON, rot=(0, 0, a), bevel=.008)
        for k in range(6): m.box((math.cos(a)*1.045-math.sin(a)*(-.85+.34*k), math.sin(a)*1.045+math.cos(a)*(-.85+.34*k), .068), (.1, .15, .006), STRIPE if k % 2 else BLK, rot=(0, 0, a+.5), bevel=0)
    for r, n in ((.28, 10), (.58, 18), (.86, 26)):
        m.torus((0, 0, .05), r, .028, IRON, sides=36, tsides=6)
        for i in range(n): a = i/n*2*PI; m.ball((math.cos(a)*r, math.sin(a)*r, .082), .013, GAS if r < .8 else HOT, seg=5)
    for i in range(8): a = i*PI/4+PI/8; m.box((math.cos(a)*.52, math.sin(a)*.52, .1), (.86, .035, .03), IRON, rot=(0, 0, a), bevel=.008)
    m.cyl((0, 0, .07), .12, .07, BRASS, sides=20); return m.build()
def z_base():
    m = P('z_base'); m.lathe((0, 0, 0), [(.42, 0), (.42, .05), (.34, .09), (.3, .3), (.2, .36), (.17, .72), (.2, .76), (0, .76)], IRON, sides=26); m.torus((0, 0, .055), .4, .02, STRIPE, sides=32, tsides=6)
    for i in range(6): a = i*PI/3; m.cyl((math.cos(a)*.36, math.sin(a)*.36, .07), .028, .04, STEEL, sides=6); m.box((math.cos(a)*.235, math.sin(a)*.235, .33), (.1, .03, .2), GUN, rot=(0, 0, a), bevel=.006)
    m.tube([(.26, .1, .2), (.5, .25, .16), (.62, .4, .04), (.8, .5, .03)], [.035]*4, RUBBER, sides=8, smooth=3); m.cyl((0, 0, .6), .2, .05, STEEL, sides=24); m.box((0, -.27, .22), (.13, .03, .09), GLASS, bevel=.01); m.ball((0, -.29, .22), .02, AMB, seg=8); return m.build()
def z_spray():
    """twin acid nozzle, spins on z_base; jets leave along -Y and +Y"""
    m = P('z_spray', ground=False); m.lathe((0, 0, .76), [(.16, 0), (.18, .06), (.13, .16), (.07, .2), (0, .2)], BRASS, sides=22); m.tube([(0, .62, 1.0), (0, .3, .95), (0, -.3, .95), (0, -.62, 1.0)], [.045]*4, BRASS, sides=10, smooth=2)
    for s in (-1, 1): m.cyl((0, s*.66, 1.0), .06, .16, STEEL, rot=(PI/2, 0, 0), r2=.04 if s < 0 else .06, sides=14); m.torus((0, s*.56, .99), .06, .015, STEEL, rot=(PI/2, 0, 0), sides=16, tsides=6); m.ball((0, s*.74, 1.0), .03, ACI, seg=8)
    m.lathe((0, 0, .95), [(.1, 0), (.15, .08), (.15, .28), (.08, .36), (0, .36)], M('#1f3a16', .1, .2, layer='plain', wear=0), sides=20); m.lathe((0, 0, .98), [(.09, 0), (.12, .07), (.12, .2), (0, .22)], ACI, sides=16); m.cyl((0, 0, 1.33), .05, .05, BRASS, sides=12); return m.build()
def z_laser():
    """rotating censor laser head, beams leave along -Y and +Y"""
    m = P('z_laser', ground=False); m.lathe((0, 0, .76), [(.2, 0), (.24, .05), (.24, .12), (.12, .16), (.12, .24), (0, .24)], GUN, sides=26); m.box((0, 0, 1.08), (.34, .62, .28), M('#8d949c', .45, .4, wear=.8, layer='paint'), bevel=.05, seg=3); m.box((0, 0, 1.24), (.2, .4, .05), GUN, bevel=.015)
    for s in (-1, 1): m.cyl((0, s*.36, 1.08), .095, .14, STEEL, rot=(PI/2, 0, 0), sides=20); m.cyl((0, s*.435, 1.08), .062, .02, RED, rot=(PI/2, 0, 0), sides=18, bevel=0); m.box((s*.18, 0, 1.08), (.03, .4, .1), RED, bevel=.006); [m.box((s*.19, -.2+.08*k, 1.08), (.03, .025, .2), GUN, bevel=.005) for k in range(6)]
    m.cyl((0, 0, 1.34), .02, .2, STEEL, sides=6); m.ball((0, 0, 1.46), .03, RED, seg=8); return m.build()
def z_cannon():
    """snow cannon, blows along -Y"""
    m = P('z_cannon'); m.box((0, .1, .08), (.95, 1.2, .1), IRON, bevel=.02)
    for x in (-.5, .5):
        for y in (-.35, .5): m.cyl((x, y, .13), .13, .1, RUBBER, rot=(0, PI/2, 0), sides=18); m.cyl((x*1.1, y, .13), .06, .03, STEEL, rot=(0, PI/2, 0), sides=12)
        m.box((x*.8, .05, .5), (.07, .3, .8), REDP, bevel=.02, rot=(0, 0, 0)); m.cyl((x*.86, 0, .95), .09, .06, STEEL, rot=(0, PI/2, 0), sides=16)
    B = (PI/2, 0, 0); m.lathe((0, .55, 1.0), [(.3, 0), (.36, .06), (.36, .5), (.4, .9), (.46, 1.12), (.49, 1.14), (.49, 1.2), (.43, 1.2), (.4, .95), (.34, .5), (0, .48)], REDP, rot=B, sides=34); [m.torus((0, y, 1.0), r, .022, STEEL, rot=B, sides=34, tsides=6) for y, r in ((.45, .37), (.05, .375), (-.55, .48))]
    m.torus((0, -.6, 1.0), .44, .016, ICE, rot=B, sides=36, tsides=6)
    for i in range(18): a = i/18*2*PI; m.cyl((math.cos(a)*.44, -.66, 1+math.sin(a)*.44), .016, .05, BRASS, rot=B, sides=6)
    for i in range(7): a = i/7*2*PI; m.box((math.cos(a)*.18, -.02, 1+math.sin(a)*.18), (.3, .02, .11), STEEL, rot=(.5, -a, 0), bevel=.006)
    m.ball((0, -.06, 1.0), .09, GUN, seg=14); m.box((0, .7, .55), (.5, .3, .5), PET, bevel=.04); m.box((0, .86, .62), (.3, .02, .2), GLASS, bevel=.01); m.tube([(.2, .75, .8), (.35, .72, 1.05), (.2, .5, 1.2)], [.035]*3, RUBBER, sides=8, smooth=3)
    m.blob([((0, -.85, .08), (.5, .32, .1)), ((.25, -1.0, .05), (.3, .22, .07))], M('#e8f2fa', .85, wear=0, layer='plain'), voxel=.05, ratio=.3); return m.build()
def z_track():
    """2 m of rail let into the floor, runs along Y"""
    m = P('z_track', ground=False); m.box((0, 0, .008), (2.3, 2.0, .016), M('#3c3f44', .8, .2, layer='concrete'), bevel=0)
    for x in (-.74, .74): m.box((x, 0, .024), (.075, 2.0, .034), STEEL, bevel=.008); m.box((x, 0, .017), (.2, 2.0, .012), RUBBER, bevel=0); [m.box((x+.16*(1 if x < 0 else -1), y, .024), (.09, .12, .02), IRON, bevel=.006) for y in (-.75, -.25, .25, .75)]
    for x in (-1.1, 1.1): [m.box((x, -.875+.25*k, .018), (.12, .15, .008), STRIPE if k % 2 else BLK, rot=(0, 0, .5), bevel=0) for k in range(8)]
    return m.build()
def zug():
    """ghost train: two cars, runs towards -Y, wrecked and still in service"""
    m = P('zug'); BODY = M('#a5adb0', .42, .55, wear=1.2, layer='paint'); BAND = M('#e23a55', .45, .3, wear=1.1, layer='paint'); DARK = M('#25282d', .6, .5, layer='metal'); LIT = glow('#ffd9a0', 2.2); HEAD = glow('#fff2d8', 9); TAIL = glow('#ff2036', 5)
    def car(y0, L, front):
        yc = y0+L/2; m.box((0, yc, 1.52), (2.3, L, 2.05), BODY, bevel=.16, seg=4); m.box((0, yc, 2.62), (1.9, L-.3, .22), DARK, bevel=.08); m.box((0, yc, .42), (2.05, L-.2, .36), DARK, bevel=.04); [m.box((s*1.155, yc, .92), (.03, L-.3, .22), BAND, bevel=.006) for s in (-1, 1)]
        n = int(L/1.15)
        for s in (-1, 1):
            for i in range(n):
                y = y0+.75+i*(L-1.5)/(n-1); door = i % 3 == 1
                if door: m.box((s*1.16, y, 1.45), (.03, .84, 1.7), DARK, bevel=.01); [m.box((s*1.172, y+d, 1.72), (.02, .3, .95), LIT if (i+s) % 4 else GLASS, bevel=.01) for d in (-.2, .2)]
                else: m.box((s*1.155, y, 1.82), (.03, .92, .78), DARK, bevel=.02); m.box((s*1.168, y, 1.82), (.02, .8, .66), GLASS if (i*7+s) % 5 == 0 else LIT, bevel=.01); m.box((s*1.18, y+.02, 1.82), (.012, .03, .66), DARK, bevel=0)
            for y in (y0+1.1, y0+L-1.1):
                for d in (-.42, .42): m.cyl((s*.78, y+d, .3), .3, .12, STEEL, rot=(0, PI/2, 0), sides=22); m.cyl((s*.86, y+d, .3), .12, .06, IRON, rot=(0, PI/2, 0), sides=12)
                m.box((s*.92, y, .34), (.08, 1.5, .16), IRON, bevel=.02)
        for y in (y0+L*.3, y0+L*.7): m.box((0, y, 2.8), (1.1, 1.0, .22), IRON, bevel=.04); [m.box((0, y-.35+.14*k, 2.92), (.95, .04, .03), DARK, bevel=0) for k in range(6)]
    car(0, 7.0, True); car(7.5, 6.0, False); m.box((0, 7.25, 1.3), (1.5, .6, 1.8), RUBBER, bevel=.05); [m.box((0, 7.02+.11*k, 1.3), (1.62, .03, 1.92), DARK, bevel=.01) for k in range(5)]
    # nose
    m.box((0, -.1, 1.38), (2.2, .5, 1.72), BODY, bevel=.2, seg=4, top=(.92, .6)); m.box((0, -.33, 1.88), (1.86, .1, .72), DARK, bevel=.05, rot=(-.12, 0, 0)); [m.box((s*.46, -.385, 1.88), (.84, .04, .6), GLASS, bevel=.03, rot=(-.12, 0, 0)) for s in (-1, 1)]
    m.tube([(-.75, -.42, 1.7), (-.3, -.43, 2.05), (.05, -.43, 1.8)], [.008]*3, STEEL, sides=4); m.box((0, -.3, 2.42), (1.5, .16, .3), DARK, bevel=.04); m.box((0, -.39, 2.42), (1.34, .02, .2), glow('#ffb02e', 3), bevel=.005)
    m.box((0, -.36, 1.2), (2.12, .06, .24), BAND, bevel=.02)
    for s in (-1, 1): m.cyl((s*.76, -.38, .98), .17, .1, STEEL, rot=(PI/2, 0, 0), sides=22); m.cyl((s*.76, -.435, .98), .135, .03, HEAD, rot=(PI/2, 0, 0), sides=20, bevel=0); m.cyl((s*.4, -.37, .98), .07, .06, TAIL, rot=(PI/2, 0, 0), sides=14)
    for k in range(7): x = -.99+.33*k; m.box((x, -.62-.16*(1-abs(x)), .36), (.07, .5, .5), STRIPE if k % 2 else IRON, rot=(.55, 0, x*.35), bevel=.012)
    m.box((0, -.5, .16), (2.2, .1, .1), IRON, bevel=.02); m.cyl((0, -.55, .55), .14, .4, IRON, rot=(PI/2, 0, 0), sides=14); m.blob([((.55, -.42, 1.35), (.3, .06, .22)), ((.35, -.42, 1.2), (.18, .05, .2))], M('#5a1016', .35, wear=0, layer='plain'), voxel=.04, ratio=.3)
    m.box((0, 13.52, 1.9), (1.2, .04, .7), GLASS, bevel=.02); [m.cyl((s*.8, 13.53, 1.0), .1, .05, TAIL, rot=(PI/2, 0, 0), sides=14) for s in (-1, 1)]; return m.build()
PACKS = {'haz': [z_track, zug, z_burner, z_base, z_spray, z_laser, z_cannon]}
