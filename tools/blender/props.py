from monsters import *
PLY = M('#a5835c', .8, wear=.2, layer='wood', t=.7); BLK = M('#33363b', .6, .5, wear=.8, layer='paint'); CREAM = M('#cfc7b6', .55, .2, wear=.6, layer='paint'); PET = M('#3b565b', .45, .3, wear=.7, layer='paint'); YEL = M('#c9952c', .5, .3, wear=.8, layer='paint'); REDP = M('#93342c', .45, .3, wear=.8, layer='paint'); CONC = M('#a19d96', .9, wear=.3, layer='concrete')
WARM = glow('#ffb765', 3.5); WHITE = glow('#cfe8ff', 4); GLASS = M('#0d1820', .06, .5, wear=0, layer='plain'); WOOD = M('#7a5a40', .65, wear=.3, layer='wood')
SCR = [M('#ffffff', .2, emis=2.2, wear=0, noise=0, screen=i) for i in range(12)]
def P(name, **k): return Model(name, None, aodist=k.pop('ao', .5), **k)
# ---------- backstage kit, shared by every set
def wall_back():
    """Rear of a set flat: plywood, struts, sandbag. 2 m wide; front plane at y=0 facing -Y."""
    m = P('wall_back'); H = 3.2
    m.box((0, .06, H/2), (2, .05, H), PLY, bevel=.004)
    for z in (.08, H/2, H-.06): m.box((0, .12, z), (2, .07, .09), WOOD, bevel=.01)
    for x in (-.95, .95): m.box((x, .12, H/2), (.08, .07, H), WOOD, bevel=.01)
    m.tube([(.4, .14, 2.2), (.4, 1.15, .05)], [.035, .035], WOOD, sides=4, smooth=0); m.box((.4, .65, .05), (.09, 1.05, .07), WOOD, bevel=.01); m.blob([((.4, 1.05, .15), (.2, .13, .1)), ((.36, .98, .24), (.17, .12, .08))], M('#4d4a3f', .95), voxel=.03, ratio=.3); return m.build()
def edge():
    """Open edge of the stage floor."""
    m = P('edge', ground=False); m.box((0, .06, -.17), (2, .12, .34), PLY, bevel=.012); m.box((0, .055, .012), (2, .13, .05), BLK, bevel=.012); m.box((0, .0, -.06), (2, .02, .035), YEL, bevel=.004)
    for x in (-.7, .7): m.box((x, .16, -.42), (.09, .09, .5), WOOD, bevel=.01)
    return m.build()
def flightcase():
    m = P('flightcase'); m.box((0, 0, .42), (1.0, .62, .66), M('#3a3f49', .55, wear=.5), bevel=.02)
    for x in (-.49, .49):
        for y in (-.3, .3): m.box((x, y, .42), (.045, .045, .67), STEEL, bevel=.008); m.cyl((x*.82, y*.75, .05), .05, .04, RUBBER, rot=(0, PI/2, 0), sides=12); [m.ball((x, y, z), .04, STEEL, seg=8) for z in (.1, .75)]
    for z in (.1, .55, .75): m.box((0, 0, z), (1.02, .64, .025), STEEL, bevel=.006)
    for x in (-.25, .25): m.box((x, -.32, .55), (.09, .03, .11), BRASS, bevel=.008)
    m.box((0, -.315, .3), (.4, .012, .16), YEL, bevel=.003); return m.build()
def studiocam():
    m = P('studiocam'); m.lathe((0, 0, 0), [(.42, 0), (.42, .07), (.2, .12), (.13, .2), (.11, .8), (0, .8)], BLK, sides=20); m.cyl((0, 0, .95), .06, .4, STEEL)
    m.box((0, .05, 1.35), (.38, .75, .42), CREAM, bevel=.05, seg=3); m.box((0, .05, 1.21), (.39, .76, .07), REDP, bevel=.02); m.cyl((0, -.42, 1.35), .15, .3, BLK, rot=(PI/2, 0, 0), sides=22, bevel=.03); m.lathe((0, -.56, 1.35), [(.12, 0), (.09, .03), (0, .045)], GLASS, rot=(PI/2, 0, 0)); m.box((0, .4, 1.62), (.3, .22, .2), BLK, bevel=.03); m.ball((0, -.1, 1.6), .03, RED, seg=10)
    for x in (.25, -.25): m.tube([(x*.7, .4, 1.2), (x*1.2, .7, 1.15), (x*1.2, .85, 1.18)], [.018]*3, STEEL, sides=7)
    return m.build()
def lampstand():
    m = P('lampstand')
    for i in range(3): a = i*2*PI/3; m.tube([(0, 0, .55), (.45*math.sin(a), .45*math.cos(a), .02)], [.018, .015], BLK, sides=7, smooth=0)
    m.cyl((0, 0, 1.2), .02, 1.6, STEEL, sides=8); m.box((0, 0, 2.05), (.55, .16, .4), BLK, bevel=.03, rot=(.3, 0, 0)); m.box((0, -.085, 2.03), (.48, .02, .33), WARM, bevel=.01, rot=(.3, 0, 0)); 
    for z in (.24, -.24): m.box((0, -.17, 2.03+z*.95), (.55, .2, .012), BLK, bevel=.003, rot=(.3+(.5 if z > 0 else -.5), 0, 0))
    return m.build()
def cabledrum():
    m = P('cabledrum'); [m.cyl((x, 0, .45), .45, .05, WOOD, rot=(0, PI/2, 0), sides=26, bevel=.012) for x in (-.27, .27)]; [m.torus((-.2+.1*i, 0, .45), .3, .055, M('#d6413a', .6) if i % 2 else RUBBER, rot=(0, PI/2, 0), sides=26, tsides=7) for i in range(5)]; m.cyl((0, 0, .45), .07, .66, STEEL, rot=(0, PI/2, 0), sides=12); m.tube([(.05, -.33, .3), (.15, -.6, .03), (.5, -.75, .025), (.75, -.5, .025)], [.03]*4, RUBBER, sides=7, smooth=4); return m.build()
def monitorwall():
    m = P('monitorwall'); rng = np.random.default_rng(5)
    for i, (x, z, w, h) in enumerate([(-.42, .38, .8, .66), (.42, .36, .74, .62), (-.3, 1.05, .7, .6), (.38, .98, .62, .52), (.05, 1.6, .58, .48)]):
        r = rng.uniform(-.15, .15); c = (BLK, GUN, BLKP, GUN, BLK)[i]; m.box((x, .05, z), (w, .6, h), c, bevel=.05, seg=3, rot=(0, 0, r)); m.box((x+r*.3, -.26, z), (w*.84, .05, h*.82), BLK, bevel=.03, rot=(0, 0, r)); m.box((x+r*.3-.0, -.283, z), (w*.72, .035, h*.7), SCR[(0, 2, 3, 0, 4)[i]], bevel=.006, rot=(0, 0, r))
    return m.build()
def applause():
    m = P('applause'); [m.cyl((x, 0, 1.1), .03, 2.2, STEEL, sides=8) for x in (-.7, .7)]; [m.box((x, 0, .04), (.12, .7, .06), BLK, bevel=.015) for x in (-.7, .7)]; m.box((0, 0, 2.15), (1.7, .2, .55), BLK, bevel=.05); m.box((0, -.09, 2.15), (1.56, .05, .42), M('#ff3f35', .3, emis=2.6, wear=0), bevel=.03)
    for i in range(7): m.box((-.6+.2*i, -.12, 2.15), (.1, .02, .22), M('#fff0da', .3, emis=4, wear=0), bevel=.008, top=(.35 if i % 3 == 0 else 1, 1))
    for i in range(11): [m.ball((-.78+.156*i, -.1, z), .026, WARM, seg=8) for z in (2.4, 1.9)]
    return m.build()
def sandbags():
    m = P('sandbags'); s = M('#6a624d', .95, col2='#453f31'); m.blob([((-.3, 0, .1), (.32, .2, .11)), ((.32, .03, .1), (.32, .2, .11))], s, voxel=.035, ratio=.3); m.blob([((0, 0, .29), (.33, .2, .11))], s, voxel=.035, ratio=.3); return m.build()
def crate():
    m = P('crate'); m.box((0, 0, .4), (.72, .72, .72), PLY, bevel=.01)
    for x in (-.35, .35):
        for y in (-.35, .35): m.box((x, y, .4), (.09, .09, .8), WOOD, bevel=.012)
    for z in (.05, .75): [m.box((0, y, z), (.8, .08, .1), WOOD, bevel=.012) for y in (-.36, .36)]; [m.box((x, 0, z), (.08, .66, .1), WOOD, bevel=.012) for x in (-.36, .36)]
    m.box((0, -.365, .4), (.9, .04, .09), WOOD, rot=(0, .75, 0), bevel=.01); return m.build()
def oldtv():
    m = P('oldtv'); m.box((0, .02, .34), (.62, .5, .5), GUN, bevel=.06, seg=3); m.box((-.05, -.24, .35), (.45, .04, .39), CREAM, bevel=.03); m.box((-.05, -.262, .35), (.38, .02, .3), SCR[0], bevel=.004); [m.cyl((.24, -.25, .44-.1*i), .026, .03, BRASS, rot=(PI/2, 0, 0), sides=10) for i in range(2)]
    [m.tube([(x*.6, y, .1), (x, y*1.2, 0)], [.022, .014], WOOD, sides=6, smooth=0) for x in (-.27, .27) for y in (-.15, .18)]; m.tube([(0, .1, .58), (.2, .12, .95)], [.007, .004], STEEL, sides=5, smooth=0); m.tube([(0, .1, .58), (-.17, .12, .9)], [.007, .004], STEEL, sides=5, smooth=0); return m.build()
def barrel():
    m = P('barrel'); m.lathe((0, 0, 0), [(.3, 0), (.31, .03), (.3, .06), (.3, .28), (.318, .31), (.3, .34), (.3, .56), (.318, .59), (.3, .62), (.3, .84), (.31, .87), (.29, .88), (.28, .85), (0, .85)], REDP, sides=22, angle=30); m.cyl((.13, .05, .87), .04, .03, STEEL, sides=10); m.box((0, -.3, .45), (.26, .02, .2), YEL, bevel=.005); return m.build()
# ---------- interactables
def chest():
    """Sponsor parcel: base + lid bone."""
    m = Model('chest', [('lid', 'root', (0, .3, .5))]); m.box((0, 0, .26), (1.0, .64, .5), PET, bevel=.05, seg=3); m.box((0, 0, .26), (.2, .67, .51), YEL, bevel=.02); [m.box((x, 0, .26), (.05, .66, .52), BRASS, bevel=.015) for x in (-.46, .46)]; m.box((0, 0, .5), (.9, .54, .03), M('#ffd76a', .2, emis=3.5, wear=0), bevel=.005)
    m.box((0, 0, .6), (1.04, .68, .2), PET, 'lid', bevel=.07, seg=3); m.box((0, 0, .6), (.21, .7, .21), YEL, 'lid', bevel=.03); m.lathe((0, -.35, .5), [(.1, 0), (.09, .03), (0, .04)], BRASS, 'lid', rot=(PI/2, 0, 0), sides=18); m.ball((0, -.385, .5), .035, RED, 'lid', seg=10)
    for x in (1, -1): m.torus((x*.13, 0, .74), .11, .035, YEL, 'lid', rot=(PI/2, .25*x, 0), sides=16, tsides=7, scale=(1, .65, 1))
    m.ball((0, 0, .73), .065, YEL, 'lid', seg=12); return m.build()
def lift():
    """Exit elevator with two doors."""
    m = Model('lift', [('doorL', 'root', (.45, 0, 0)), ('doorR', 'root', (-.45, 0, 0))], aodist=.6); m.box((0, .55, .05), (2.3, 1.4, .1), BLK, bevel=.03); m.box((0, 1.15, 1.45), (2.3, .16, 2.8), PET, bevel=.03); [m.box((x, .5, 1.45), (.2, 1.3, 2.8), PET, bevel=.04) for x in (-1.05, 1.05)]; m.box((0, .5, 2.9), (2.5, 1.5, .3), BRASS, bevel=.06); m.box((0, -.26, 2.9), (1.1, .06, .2), AMB, bevel=.02)
    [m.box((x, -.12, 1.4), (.26, .12, 2.75), BRASS, bevel=.03) for x in (-1.05, 1.05)]; m.box((0, 1.05, 1.4), (1.6, .03, 1.9), M('#ffe2ad', .3, emis=1.6, wear=0), bevel=.01)
    for s_, x in (('doorL', .45), ('doorR', -.45)): m.box((x, 0, 1.35), (.92, .07, 2.6), M('#c08d3c', .3, .85, wear=.8), s_, bevel=.015); [m.box((x, -.04, 1.35+.75*k), (.68, .02, .5), PET, s_, bevel=.012) for k in (-1, 0, 1)]; m.box((x*.12, -.045, 1.35), (.03, .04, .6), STEEL, s_, bevel=.01)
    m.box((1.05, -.2, 1.25), (.13, .05, .3), BLK, bevel=.012); m.ball((1.05, -.23, 1.3), .035, GRN, seg=10); m.ball((1.05, -.23, 1.19), .035, RED, seg=10); return m.build()
def werbung():
    """Shrine: ad pillar that grants a buff."""
    m = P('werbung'); m.lathe((0, 0, 0), [(.62, 0), (.62, .12), (.5, .16), (.46, .2), (.46, 2.1), (.52, 2.15), (.6, 2.2), (.6, 2.3), (.35, 2.55), (.1, 2.68), (.06, 2.85), (0, 2.88)], PET, sides=24, angle=30); 
    for i, c in enumerate((AMB, MAG, CYAN)): a = -PI/2+i*2*PI/3; m.tube([(.47*math.cos(a+t), .47*math.sin(a+t), 1.15) for t in (-.75, -.38, 0, .38, .75)], [(.68, .02)]*5, M(('#e6b23a', '#d8406f', '#37a9b6')[i], .5, emis=.9, wear=0), sides=4, smooth=1, round_=False)
    [m.torus((0, 0, z), .475, .025, BRASS, sides=26, tsides=6) for z in (.24, 2.05)]; m.torus((0, 0, 2.25), .61, .02, WARM, sides=26, tsides=6); return m.build()
def lever():
    m = Model('lever', [('arm', 'root', (0, -.12, 1.0))]); m.box((0, 0, .6), (.4, .26, 1.2), BLK, bevel=.05); m.box((0, -.12, 1.0), (.26, .06, .5), YEL, bevel=.02); m.cyl((0, -.17, 1.25), .02, .55, STEEL, 'arm', sides=8); m.ball((0, -.17, 1.52), .07, RED, 'arm', seg=12); m.box((0, -.135, .5), (.22, .02, .16), AMB, bevel=.01); return m.build()
def werkbank():
    m = P('werkbank'); m.box((0, 0, .88), (2.0, .85, .1), WOOD, bevel=.02); [m.box((x, y, .42), (.12, .12, .84), BLK, bevel=.015) for x in (-.9, .9) for y in (-.34, .34)]; m.box((0, .38, 1.5), (2, .06, 1.1), PLY, bevel=.01); m.box((.55, .05, .5), (.6, .7, .55), REDP, bevel=.03); [m.box((.55, -.31, .33+.17*i), (.5, .02, .13), M('#d8574f', .45), bevel=.008) for i in range(3)]
    m.box((-.6, -.2, 1.0), (.34, .2, .16), PET, bevel=.03); m.cyl((-.6, -.38, 1.02), .05, .2, STEEL, rot=(PI/2, 0, 0)); [m.cyl((-.8+.2*i, .32, 1.62), .015+.004*(i % 3), .4, (STEEL, BRASS, REDP)[i % 3], sides=8) for i in range(8)]; m.box((.1, -.1, .98), (.4, .3, .08), STEEL, bevel=.01); m.ball((.2, -.15, 1.06), .06, CYAN, seg=10); m.box((0, .1, 2.25), (1.5, .25, .08), BLK, bevel=.02); m.box((0, .1, 2.2), (1.3, .14, .03), WARM, bevel=.006); return m.build()
def automat():
    m = P('automat'); m.box((0, 0, 1.0), (1.0, .75, 1.95), REDP, bevel=.07, seg=3); m.box((-.14, -.37, 1.15), (.6, .04, 1.25), GLASS, bevel=.02); m.box((-.14, -.345, 1.15), (.56, .03, 1.2), M('#ffe6b8', .3, emis=1.0, wear=0), bevel=.01)
    cs = [M(c, .35) for c in ('#e23d4e', '#45b8c4', '#f0b83a', '#7dbb4a', '#e87c2f')]; [m.cyl((-.35+.14*i, -.4, .68+.3*k), .045, .15, cs[(i+k*2) % 5], sides=10) for i in range(4) for k in range(4)]; m.box((.33, -.385, 1.2), (.18, .03, .5), BLK, bevel=.01); [m.ball((.33, -.4, 1.35-.1*i), .022, (AMB, GRN, CYAN)[i], seg=8) for i in range(3)]; m.box((-.1, -.385, .3), (.6, .04, .22), BLK, bevel=.015); m.box((0, -.38, 1.87), (.85, .04, .14), AMB, bevel=.01); return m.build()
def sofa():
    m = P('sofa'); c = M('#6d2a28', .6, wear=.5, layer='leather', t=2.5); m.box((0, .05, .28), (2.0, .85, .26), c, bevel=.06, seg=3); [m.box((x, -.02, .47), (.86, .72, .2), c, bevel=.08, seg=3) for x in (-.44, .44)]; m.box((0, .42, .68), (2.0, .24, .75), c, bevel=.1, seg=3, rot=(-.12, 0, 0)); [m.box((x, .05, .5), (.22, .88, .5), c, bevel=.09, seg=3) for x in (-1, 1)]; [m.cyl((x, y, .07), .035, .15, BRASS, r2=.045, sides=10) for x in (-.85, .85) for y in (-.28, .36)]; m.box((.5, -.1, .64), (.4, .16, .36), YEL, bevel=.07, seg=3, rot=(-.4, .1, .3)); return m.build()
def schminktisch():
    m = P('schminktisch'); m.box((0, 0, .78), (1.6, .55, .07), CREAM, bevel=.02); [m.box((x, 0, .38), (.36, .5, .74), PET, bevel=.03) for x in (-.6, .6)]; m.box((0, .24, 1.45), (1.5, .07, 1.05), WOOD, bevel=.03); m.box((0, .195, 1.45), (1.26, .02, .82), M('#8fb7c0', .05, .9, wear=0), bevel=.005)
    for i in range(7): m.ball((-.68+.227*i, .18, 1.93), .042, WARM, seg=10)
    for i in range(4): [m.ball((x, .18, 1.12+.22*i), .042, WARM, seg=10) for x in (-.69, .69)]
    [m.cyl((-.3+.13*i, -.05+.06*(i % 2), .87), .03, .1+.03*(i % 3), (REDP, BRASS, YEL, PET)[i % 4], sides=10) for i in range(6)]; m.cyl((0, -.62, .45), .24, .1, REDP, sides=20, bevel=.03); m.cyl((0, -.62, .2), .04, .4, STEEL, sides=10); return m.build()
# ---------- act 1: Vorabend (underground station)
def u_pillar():
    m = P('u_pillar', ao=.8); m.box((0, 0, .16), (.95, .95, .32), CONC, bevel=.04); m.box((0, 0, 1.75), (.66, .66, 3.0), PET, bevel=.09, seg=3)
    for z in (.42, 1.9, 2.0, 3.1): m.box((0, 0, z), (.72, .72, .07), CREAM if z != 1.9 else YEL, bevel=.02)
    m.box((0, -.345, 2.45), (.5, .03, .5), CREAM, bevel=.02); m.box((0, -.355, 2.45), (.4, .03, .12), REDP, bevel=.01); m.box((0, 0, 3.32), (.95, .95, .2), CONC, bevel=.04); return m.build()
def u_bench():
    m = P('u_bench'); [m.box((-.75+.5*i, 0, .45), (.46, .5, .06), YEL, bevel=.025) for i in range(4)]; [m.box((-.75+.5*i, .26, .72), (.46, .05, .42), YEL, bevel=.022, rot=(-.15, 0, 0)) for i in range(4)]; m.box((0, .05, .36), (2.0, .1, .08), STEEL, bevel=.015); [m.box((x, .05, .18), (.08, .4, .36), BLK, bevel=.015) for x in (-.7, .7)]; return m.build()
def u_ticket():
    m = P('u_ticket'); m.box((0, 0, .95), (.75, .5, 1.9), YEL, bevel=.06, seg=3); m.box((0, -.02, .12), (.8, .52, .24), BLK, bevel=.02); m.box((0, -.245, 1.45), (.56, .04, .42), BLK, bevel=.02); m.box((0, -.262, 1.45), (.48, .03, .34), SCR[5], bevel=.004); [m.box((-.16+.16*(i % 3), -.255, 1.12-.09*(i//3)), (.1, .03, .055), CREAM, bevel=.01) for i in range(9)]; m.box((0, -.25, .6), (.4, .05, .14), BLK, bevel=.015); return m.build()
def u_gate():
    m = P('u_gate'); [m.box((x, 0, .5), (.24, 1.1, 1.0), STEEL, bevel=.06, seg=3) for x in (-.62, .62)]; [m.box((x, -.3, 1.02), (.16, .3, .04), (GRN if x > 0 else RED), bevel=.01) for x in (-.62, .62)]; 
    for i in range(3): a = .5+i*2*PI/3; m.tube([(-.48, 0, .82), (-.1, .3*math.sin(a)*.6, .82+.38*math.cos(a)*.6)], [.022, .022], STEEL, sides=8, smooth=0)
    m.cyl((-.49, 0, .82), .09, .08, BLK, rot=(0, PI/2, 0)); return m.build()
def u_kiosk():
    m = P('u_kiosk', ao=.8); m.box((0, 0, .5), (2.7, 1.5, 1.0), PET, bevel=.05); m.box((0, -.12, 1.03), (2.85, 1.75, .09), CREAM, bevel=.02); [m.box((x, y, 1.75), (.1, .1, 1.5), WOOD, bevel=.012) for x in (-1.3, 1.3) for y in (-.7, .7)]; m.box((0, .7, 1.75), (2.6, .06, 1.4), WOOD, bevel=.01); [m.box((0, .55, z), (2.4, .28, .04), WOOD, bevel=.006) for z in (1.35, 1.75)]
    rng = np.random.default_rng(8); cs = [M(c, .5) for c in ('#e23d4e', '#45b8c4', '#f0b83a', '#7dbb4a', '#e9ddc3')]; [m.box((-1.1+.19*i, .52, z+.13), (.13, .13, .2+.05*rng.random()), cs[rng.integers(5)], bevel=.015) for i in range(12) for z in (1.35, 1.75)]
    for i in range(10): m.box((-1.35+.3*i, -.55, 2.58), (.3, 1.7, .06), REDP if i % 2 else CREAM, rot=(.28, 0, 0), bevel=.012)
    m.box((0, -.78, 2.72), (1.7, .1, .36), BLK, bevel=.03); m.box((0, -.84, 2.72), (1.55, .03, .3), SCR[6], bevel=.004); [m.box((-.9+.36*i, -.78, 1.13), (.3, .24, .03+.02*(i % 3)), CREAM, bevel=.005, rot=(0, 0, .1*(i % 3-1))) for i in range(6)]; [m.ball((-1.2+.6*i, -1.25, 2.28), .05, WARM, seg=10) for i in range(5)]; return m.build()
def u_train():
    """Derelict subway car, 8 m."""
    m = P('u_train', ao=1.); m.box((0, 0, 1.75), (8, 2.2, 2.3), YEL, bevel=.22, seg=4); m.box((0, 0, 1.0), (8.03, 2.23, .28), CREAM, bevel=.05); m.box((0, 0, 2.95), (7.4, 1.7, .2), BLK, bevel=.07); m.box((0, 0, .45), (7.4, 1.8, .4), BLK, bevel=.05)
    for sy in (-1, 1):
        for i, x in enumerate((-3.1, -1.95, -.2, .95, 2.75)): lit = i % 2 == 0; m.box((x, sy*1.1, 2.1), (.95, .06, .85), M('#ffcf85', .2, emis=1.7, wear=0) if lit else GLASS, bevel=.05)
        for x in (-1.08, 1.88): m.box((x, sy*1.1, 1.75), (.72, .07, 1.95), M('#b98318', .5, .2, wear=.8), bevel=.04); [m.box((x+d, sy*1.13, 2.05), (.24, .04, .75), GLASS, bevel=.03) for d in (-.17, .17)]
    for x in (-2.8, -1.9, 1.9, 2.8): [m.cyl((x, y, .32), .32, .14, STEEL, rot=(PI/2, 0, 0), sides=20) for y in (-.75, .75)]
    m.box((4.0, 0, 2.15), (.08, 1.7, .9), GLASS, bevel=.05); [m.cyl((4.03, y, 1.25), .13, .06, WARM, rot=(0, PI/2, 0), sides=16) for y in (-.7, .7)]; m.box((4.0, 0, 2.75), (.06, 1.0, .18), AMB, bevel=.02); return m.build()
def u_vent():
    m = P('u_vent'); m.box((0, 0, .45), (1.2, .8, .9), GUN, bevel=.03); m.box((0, -.4, .5), (1.0, .04, .6), MESH, bevel=.01); m.cyl((0, 0, .93), .3, .1, IRON, sides=24, bevel=.02); [m.box((0, 0, .985), (.55, .05, .01), IRON, rot=(0, 0, a), bevel=0) for a in (0, 1.05, 2.1)]; m.greeble((0, 0, .9), (1.1, .7), 6, [GUN, DARKST, RUST], axis='z', seed=2); m.tube([(.55, .2, .6), (.8, .2, .5), (.8, .35, .05)], [.05]*3, RUST, sides=10, smooth=4); return m.build()
def u_generator():
    m = P('u_generator'); m.box((0, 0, .7), (1.7, .95, 1.2), PET, bevel=.04); m.box((0, 0, .06), (1.8, 1.05, .14), BLK, bevel=.02); m.box((-.35, -.48, .8), (.8, .04, .75), GUN, bevel=.015); m.box((.5, -.485, .95), (.42, .03, .3), SCR[5], bevel=.004); m.greeble((.5, -.475, .5), (.5, .4), 8, [GUN, DARKST, YEL], seed=5); m.greeble((0, 0, 1.3), (1.5, .8), 12, [GUN, DARKST, RUST], axis='z', depth=(.04, .22), seed=9); m.cyl((-.55, .1, 1.6), .1, .7, RUST, sides=16); [m.tube([(.8, -.2+.2*i, .5), (1.1, -.2+.2*i, .3), (1.2, -.3+.25*i, .03), (1.6, -.4+.4*i, .03)], [.035]*4, RUBBER, sides=7, smooth=4) for i in range(3)]; m.box((-.35, -.505, .8), (.03, .01, .6), AMBER, bevel=0); return m.build()
def u_trash():
    m = P('u_trash'); r = np.random.default_rng(3); b = M('#26282c', .4, wear=.2, layer='fabric', t=2); [m.blob([((x, y, .2), (.3, .27, .23)), ((x+.05, y, .42), (.1, .1, .12))], b, voxel=.035, ratio=.35, noise=.12) for x, y in ((-.3, 0), (.32, .12))]; [m.box((r.uniform(-.7, .7), r.uniform(-.6, .1), .05+.04*i), (r.uniform(.15, .4), r.uniform(.12, .3), r.uniform(.05, .2)), (M('#8b6d4c', .9, layer='fabric', t=1), GUN, CREAM)[i % 3], rot=(r.uniform(-.2, .2), r.uniform(-.2, .2), r.uniform(0, 3)), bevel=.006) for i in range(7)]; return m.build()
def u_holo():
    """tall advertising blade"""
    m = P('u_holo', ao=.8); m.box((0, 0, .15), (1.3, .6, .3), CONC, bevel=.03); m.box((0, 0, 1.8), (1.15, .22, 3.1), GUN, bevel=.03); [m.box((0, s*.12, 1.85), (1.0, .02, 2.7), SCR[8], bevel=.002) for s in (-1, 1)]; [m.box((x, 0, 1.8), (.03, .27, 3.0), (MAG if x > 0 else CYAN), bevel=.004) for x in (-.59, .59)]; return m.build()
def u_cables():
    m = P('u_cables', ground=False); r = np.random.default_rng(7); [m.tube([(-1, -.06-.03*i, 2.95-.05*i), (-.4, -.1-.03*i, 2.55+r.uniform(-.2, .15)), (.3, -.1-.03*i, 2.45+r.uniform(-.2, .2)), (1, -.06-.03*i, 2.95-.05*i)], [.018+.01*r.random()]*4, (RUBBER, M('#7a2a22', .6), RUBBER, M('#2f5f68', .6), RUBBER)[i], sides=6, smooth=5) for i in range(5)]; return m.build()
def u_litter():
    m = P('u_litter', ground=False); r = np.random.default_rng(12); cs = [M('#a59f92', .9, layer='fabric', t=.8), M('#7a5f42', .9, layer='fabric', t=.8), M('#8c2f33', .5, layer='paint'), M('#3a6a74', .5, layer='paint')]
    for i in range(16): m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .006+.003*(i % 4)), (r.uniform(.08, .26), r.uniform(.06, .2), .004), cs[r.integers(3)], rot=(r.uniform(-.06, .06), r.uniform(-.06, .06), r.uniform(0, 6)), bevel=0)
    for i in range(4): m.cyl((r.uniform(-.8, .8), r.uniform(-.8, .8), .035), .033, .12, cs[2+i % 2], rot=(PI/2, 0, r.uniform(0, 6)), sides=12, bevel=.006)
    for i in range(12): m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .015), (r.uniform(.02, .07),)*3, CONC, rot=tuple(r.uniform(0, 3, 3)), bevel=0)
    return m.build()
def u_floorcable():
    m = P('u_floorcable', ground=False); r = np.random.default_rng(5); [m.tube([(-2.2, -.2+.1*i, .03), (-1, .15*r.normal()+.1*i, .03), (.2, .25*r.normal()+.1*i, .03+.03*(i % 2)), (1.2, .2*r.normal()+.1*i, .03), (2.2, .1*i-.1, .03)], [.028+.008*(i % 2)]*5, (RUBBER, M('#7a2a22', .6), RUBBER, M('#2f5f68', .6))[i], sides=7, smooth=7) for i in range(4)]; [m.box((x, .12, .02), (.12, .7, .05), YEL, bevel=.012) for x in (-1.3, .9)]; return m.build()
def u_grate():
    m = P('u_grate', ground=False); m.box((0, 0, .008), (1.5, 1.0, .03), IRON, bevel=.008); m.box((0, 0, .02), (1.36, .86, .012), M('#080a0c', .9, layer='plain'), bevel=0); [m.box((-.64+.08*i, 0, .032), (.022, .86, .03), IRON, bevel=0) for i in range(17)]; [m.box((0, y, .034), (1.36, .03, .028), IRON, bevel=0) for y in (-.25, .25)]; return m.build()
def u_hazard():
    m = P('u_hazard', ground=False); [m.box((-.9+.225*i, 0, .003), (.12, .3, .006), YEL if i % 2 == 0 else BLK, bevel=0, shift=(0, 0), rot=(0, 0, .0)) for i in range(9)]; return m.build()
def u_rubble():
    m = P('u_rubble'); r = np.random.default_rng(21); [m.box((r.normal(0, .35), r.normal(0, .3), .07), tuple(r.uniform(.08, .38, 3)*[1, 1, .6]), CONC, rot=tuple(r.uniform(-.6, .6, 3)*[1, 1, 5]), bevel=.02, seg=1) for i in range(16)]; [m.tube([(x, 0, .05), (x*1.3, .15, .4), (x*1.8, .1, .62)], [.012]*3, RUST, sides=5) for x in (-.2, .1, .28)]; return m.build()
def u_barrier():
    m = P('u_barrier'); m.box((0, 0, .45), (1.9, .34, .9), CONC, bevel=.05, top=(1, .5)); m.box((0, -.13, .66), (1.7, .02, .16), YEL, rot=(-.09, 0, 0), bevel=.004); [m.ball((x, 0, .95), .05, AMBER, seg=10) for x in (-.8, .8)]; return m.build()
def u_sign():
    m = P('u_sign'); m.cyl((0, 0, 1.3), .04, 2.6, STEEL, sides=10); m.cyl((0, 0, .04), .28, .08, BLK, sides=20); m.box((0, -.02, 2.4), (1.5, .12, .5), GUN, bevel=.03); m.box((0, -.085, 2.4), (1.4, .02, .4), SCR[7], bevel=.003); return m.build()
def u_rail():
    m = P('u_rail', ground=False); [m.box((x, 0, .05), (.22, 1.7, .1), WOOD, bevel=.02) for x in (-.75, -.25, .25, .75)]; [m.box((0, y, .16), (2, .07, .13), STEEL, bevel=.015) for y in (-.6, .6)]; return m.build()
def u_bin():
    m = P('u_bin'); m.lathe((0, 0, 0), [(.22, 0), (.25, .05), (.27, .75), (.3, .78), (.3, .84), (.25, .84), (.22, .6), (0, .6)], PET, sides=18); m.torus((0, 0, .62), .268, .018, YEL, sides=20, tsides=6); [m.ball((.1*math.sin(i*2), .1*math.cos(i*2), .68+.04*i), .09, CREAM, seg=7) for i in range(4)]; return m.build()
def u_pipes():
    """Wall dressing."""
    m = P('u_pipes', ground=False); [m.cyl((0, -.14-.02*i, 2.35+.26*i), .075-.015*i, 2.0, (RUST, STEEL, PET)[i], rot=(0, PI/2, 0), sides=12, bevel=0) for i in range(3)]; [m.box((x, -.08, 2.6), (.08, .2, .75), IRON, bevel=.015) for x in (-.6, .6)]; m.torus((.1, -.26, 2.35), .15, .02, REDP, rot=(PI/2, 0, 0), sides=18, tsides=6); m.box((.1, -.26, 2.35), (.28, .02, .03), REDP, bevel=.005); return m.build()
def u_poster():
    m = P('u_poster', ground=False); m.box((0, -.05, 1.75), (1.3, .1, 1.75), GUN, bevel=.02); m.box((0, -.105, 1.75), (1.16, .02, 1.6), SCR[2], bevel=.003); [m.box((x, -.06, 2.7), (.05, .1, .2), STEEL, bevel=.005) for x in (-.5, .5)]; m.tube([(.5, -.05, .9), (.55, -.06, .5), (.45, -.05, .1)], [.02]*3, RUBBER, sides=6, smooth=3); return m.build()
def u_neon():
    m = P('u_neon', ground=False); m.box((0, -.05, 2.1), (1.6, .08, .6), BLK, bevel=.03); m.tube([(-.65, -.13, 1.95), (-.4, -.13, 2.3), (-.15, -.13, 1.95), (.1, -.13, 2.3), (.35, -.13, 1.95), (.6, -.13, 2.3)], [.026]*6, MAG, sides=7, smooth=2); m.tube([(-.7, -.13, 1.86), (.7, -.13, 1.86)], [.02, .02], CYAN, sides=6, smooth=0); return m.build()
GEN = [wall_back, edge, flightcase, studiocam, lampstand, cabledrum, monitorwall, applause, sandbags, crate, oldtv, barrel, chest, lift, werbung, lever, werkbank, automat, sofa, schminktisch]
PACKS = {'props0': GEN, 'props1': [u_pillar, u_bench, u_ticket, u_gate, u_kiosk, u_train, u_sign, u_litter, u_floorcable, u_grate, u_hazard, u_rubble, u_barrier, u_rail, u_vent, u_generator, u_trash, u_holo, u_cables, u_bin, u_pipes, u_poster, u_neon]}
