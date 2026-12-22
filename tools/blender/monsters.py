from lib import *
from heroes import *
hero_sockets = sockets
BEV[0] = .6
STATIC = M('#8fd8ff', .2, emis=2.4, wear=0, screen=0); RED, AMB, CYAN, MAG = REDL, AMBER, CYANL, MAGL; GRN = glow('#3dff6e', 3)
IRON = M('#454b52', .5, .8, wear=.9, layer='metal', t=1.6); RUST = M('#8c8680', .8, .5, wear=.4, layer='rust', t=1.6)

BLKP = M('#1d1f23', .45, .2, wear=.8, layer='paint', t=2)
def statist():
    """Extra: jointed mannequin with a tube TV for a head."""
    B = biped(1.72, sh=.2, hip=.1); j = J(B); m = Model('statist', B)
    pl = M('#d8cfc0', .5, .15, wear=.8, layer='paint', t=2); jt = GUN; cl = M('#4a5058', .85, col2='#33383f', layer='fabric', t=3)
    m.tube([(0, 0, .86), (0, 0, .97), (0, 0, 1.06)], [(.12, .1), (.14, .11), (.09, .08)], cl, 'hips', sides=16); m.ball((0, 0, 1.09), .075, jt, 'spine', seg=14)
    m.tube([(0, 0, 1.12), (0, -.01, 1.28), (0, 0, 1.4), (0, 0, 1.46)], [(.1, .085), (.165, .115), (.165, .1), (.07, .06)], cl, 'chest', sides=16)
    m.tube([(0, -.115, 1.38), (0, -.13, 1.28), (0, -.12, 1.17)], [(.018, .008), (.032, .01), (.012, .008)], M('#b43a3a', .7), 'chest', sides=8)
    for (a, b, bn, r) in (('armL', 'foreL', 'armL', .052), ('foreL', 'handL', 'foreL', .045), ('legL', 'shinL', 'legL', .07), ('shinL', 'footL', 'shinL', .055)):
        p, q = j[a], j[b]; mt = pl if bn in ('foreL', 'shinL') else cl
        m.ball(p, r*1.12, jt, bn, seg=12, mirror=True); m.tube([(p[0], 0, p[2]-.05), (p[0], -.006, p[2]*.6+q[2]*.4), (q[0], 0, q[2]+.045)], [r*.95, r*1.12, r*.72], mt, bn, sides=12, mirror=True)
    h = j['handL']; m.blob([(h, (.03, .036, .035)), ((h[0], -.01, h[2]-.07), (.022, .045, .06))], pl, 'handL', voxel=.014, ratio=.4, mirror=True)
    for i in range(3): m.tube([(h[0]+.004, -.036+.026*i, h[2]-.09), (h[0]-.004, -.052+.03*i, h[2]-.16), (h[0]-.03, -.056+.034*i, h[2]-.2)], [.012, .011, .004], IRON, 'handL', sides=6, mirror=True)
    f = j['footL']; m.blob([((f[0], .0, .06), (.05, .07, .05)), ((f[0], -.1, .035), (.05, .08, .032))], jt, 'footL', voxel=.016, ratio=.4, mirror=True)
    z = j['head'][2]; m.cyl((0, 0, z+.0), .035, .12, jt, 'head', sides=10)
    body = M('#6d6f70', .5, .5, wear=.9, layer='panel', t=2.4)
    m.box((0, .02, z+.24), (.4, .3, .33), body, 'head', bevel=.045, seg=3); m.box((0, .19, z+.24), (.27, .1, .22), M('#3a2a22', .7), 'head', bevel=.03)
    m.box((-.035, -.135, z+.245), (.285, .03, .255), BLKP, 'head', bevel=.02, seg=2); m.box((-.035, -.152, z+.245), (.245, .012, .21), STATIC, 'head', bevel=.004); m.greeble((0, .24, z+.24), (.3, .24), 0, [GUN]); [m.tube([(x, .2, z+.15), (x*1.3, .26, z+.0), (x*.5, .12, z-.12)], [.011]*3, (RUBBER if x > 0 else M('#8a2c25', .6)), 'head', sides=6, smooth=4) for x in (-.09, .08, .12)]
    for i in range(2): m.cyl((.152, -.14, z+.32-.075*i), .02, .03, BRASS, 'head', rot=(PI/2, 0, 0), sides=12, bevel=.004)
    for i in range(4): m.box((.152, -.133, z+.2-.018*i), (.05, .01, .007), M('#2a1c16', .8), 'head', bevel=.002)
    for x, y in ((.2, .16), (-.16, .22)): m.tube([(x*.2, .05, z+.4), (x, .06, z+.4+y*1.2)], [.006, .004], STEEL, 'head', sides=6, smooth=0); m.ball((x, .06, z+.4+y*1.2), .013, RED, 'head', seg=8)
    hero_sockets(m, j); return m.build()

def kabelratte():
    """Cable rat: plug-snouted quadruped made of cable bundles."""
    B = [('body', 'root', (0, .02, .24)), ('neck', 'body', (0, -.2, .27)), ('head', 'neck', (0, -.3, .27)), ('tail1', 'body', (0, .3, .27)), ('tail2', 'tail1', (0, .58, .24)), ('tail3', 'tail2', (0, .86, .2))]
    for s_, x in (('L', 1), ('R', -1)): B += [('fl'+s_, 'body', (x*.12, -.17, .23)), ('bl'+s_, 'body', (x*.13, .2, .24))]
    m = Model('kabelratte', B); fur = M('#3a3a40', .7, col2='#26262b', wear=.5, layer='rubber', t=3)
    m.blob([((0, -.16, .27), (.12, .15, .12)), ((0, .08, .29), (.145, .2, .145)), ((0, .24, .26), (.11, .12, .11))], fur, 'body', voxel=.025, ratio=.4)
    for i, c in enumerate(('#7a2320', '#8a6420', '#2b5a63', '#3a3d44', '#565d66')):
        x = -.09+.045*i; m.tube([(x*.6, -.27, .32), (x*1.1, -.1, .405-abs(x)*.5), (x*1.35, .1, .44-abs(x)*.6), (x*.8, .31, .33)], [.02, .024, .026, .014], M(c, .5, wear=.3), 'body', sides=8, smooth=3)
    for i in range(3): m.torus((0, -.06+.14*i, .29), .143-.01*abs(i-1), .012, IRON, 'body', rot=(PI/2, 0, 0), sides=18, tsides=6)
    m.blob([((0, -.28, .28), (.09, .1, .09)), ((0, -.4, .255), (.07, .1, .065))], fur, 'head', voxel=.018, ratio=.45)
    m.cyl((0, -.5, .25), .055, .07, M('#e8dcc2', .5), 'head', rot=(PI/2, 0, 0), sides=14, bevel=.012)
    for x in (.024, -.024): m.cyl((x, -.56, .252), .009, .08, STEEL, 'head', rot=(PI/2, 0, 0), sides=8, bevel=.003)
    for x in (1, -1):
        m.ball((x*.058, -.375, .312), .021, RED, 'head', seg=10); m.lathe((x*.085, -.26, .36), [(.012, -.02), (.055, .012), (.048, .016), (.01, -.008)], GUN, 'head', rot=(.9, x*.5, 0), sides=12)
    for b, y in (('fl', -.17), ('bl', .2)):
        m.tube([(.11, y, .24), (.155, y+(.03 if b == 'bl' else -.01), .15), (.14, y-.03, .05)], [.05 if b == 'bl' else .038, .032, .02], fur, b+'L', sides=9, mirror=True); m.blob([((.14, y-.055, .022), (.03, .052, .02))], IRON, b+'L', voxel=.014, ratio=.5, mirror=True)
    m.tube([(0, .3, .27), (.02, .58, .24), (-.02, .86, .2), (.03, 1.12, .2)], [.03, .022, .018, .014], RUBBER, sides=8, smooth=3, bones=[('tail1', 0), ('tail2', .35), ('tail3', .68)], blend=.3); m.box((.03, 1.17, .2), (.05, .07, .035), M('#e8dcc2', .5), 'tail3', bevel=.01)
    return m.build()

def tonangler():
    """Boom operator: gaunt, tall, fur windshield head, swings a boom pole."""
    B = biped(2.12, sh=.19, hip=.09, arm=(.4, .38), leg=(.56, .54)); j = J(B); m = Model('tonangler', B)
    cl = M('#34424c', .85, col2='#1f2830'); bn = M('#cdbb9a', .6, col2='#97825f'); fz = M('#7d8085', .95, col2='#4b4f55', wear=.5, layer='wood', t=8)
    m.tube([(0, 0, 1.12), (0, 0, 1.26), (0, -.04, 1.5), (0, -.02, 1.7), (0, .0, 1.8)], [(.1, .08), (.095, .08), (.14, .1), (.165, .09), (.06, .06)], cl, sides=14, bones=[('hips', 0), ('spine', .2), ('chest', .5)])
    for a, b, r in (('armL', 'foreL', .042), ('foreL', 'handL', .036), ('legL', 'shinL', .056), ('shinL', 'footL', .042)):
        p, q = j[a], j[b]; m.tube([(p[0], 0, p[2]), (p[0], -.008, (p[2]+q[2])/2), (q[0], 0, q[2]+.02)], [r, r*1.1, r*.72], cl if a in ('armL', 'legL') else bn, a, sides=10, mirror=True); m.ball(q, r*.95, bn, a, seg=10, mirror=True)
    h = j['handL']; m.blob([(h, (.028, .034, .035)), ((h[0], -.01, h[2]-.05), (.026, .036, .035))], bn, 'handL', voxel=.013, ratio=.4, mirror=True)
    f = j['footL']; m.blob([((f[0], 0, .05), (.045, .06, .045)), ((f[0], -.12, .03), (.042, .11, .028))], M('#241f24', .6), 'footL', voxel=.017, ratio=.4, mirror=True)
    z = j['head'][2]; m.tube([(0, 0, z-.08), (0, -.04, z+.08)], [.04, .035], bn, 'head', sides=8, smooth=0)
    m.blob([((0, -.02, z+.17), (.105, .125, .15)), ((0, -.06, z+.28), (.085, .1, .1))], fz, 'head', voxel=.022, smooth=2, ratio=.6, noise=.05)
    rng = np.random.default_rng(3)
    for i in range(70):
        a = rng.uniform(0, 2*PI); t = rng.uniform(-.9, 1); r = math.sqrt(max(0, 1-t*t)); d = np.array([r*math.cos(a), r*math.sin(a), t]); p = np.array([0, -.03, z+.2])+d*[.1, .118, .165]; q = p+d*.05+np.array([0, 0, -.035])
        m.tube([p, q], [.016, .002], fz, 'head', sides=4, smooth=0, round_=False)
    for x in (.042, -.042): m.ball((x, -.142, z+.2), .017, AMB, 'head', seg=10)
    m.torus((0, 0, z+.18), .125, .012, IRON, 'head', rot=(PI/2, 0, 0), sides=20, tsides=6, arc=.5)
    # pole in both hands (socketed to right hand)
    hr = j['handR']; m.cyl((hr[0], -.55, hr[2]-.04), .014, 2.0, STEEL, 'handR', rot=(PI/2, 0, 0), sides=8); m.blob([((hr[0], -1.62, hr[2]-.04), (.065, .16, .065))], fz, 'handR', voxel=.022, smooth=1, ratio=.6, noise=.04); m.cyl((hr[0], -.35, hr[2]-.04), .021, .3, RUBBER, 'handR', rot=(PI/2, 0, 0), sides=8)
    m.box((.0, -.13, 1.42), (.15, .06, .11), IRON, 'chest', bevel=.012); 
    for i in range(3): m.cyl((-.04+.04*i, -.165, 1.45), .009, .012, (RED, AMB, GRN)[i], 'chest', rot=(PI/2, 0, 0), sides=8, bevel=.002)
    return m.build()

def scheinwerfer():
    """Stage light on tripod legs."""
    B = [('body', 'root', (0, 0, .95)), ('head', 'body', (0, 0, 1.2))]+[(f'leg{i}', 'body', (.09*math.sin(i*2*PI/3), -.09*math.cos(i*2*PI/3), .92)) for i in range(3)]+[(f'shin{i}', f'leg{i}', (.36*math.sin(i*2*PI/3), -.36*math.cos(i*2*PI/3), .62)) for i in range(3)]
    m = Model('scheinwerfer', B)
    m.cyl((0, 0, .95), .085, .2, IRON, 'body', sides=14, bevel=.02); m.cyl((0, 0, 1.08), .03, .14, STEEL, 'body', sides=10)
    for i in range(3):
        a = i*2*PI/3; d = np.array([math.sin(a), -math.cos(a), 0]); m.tube([d*.09+[0, 0, .93], d*.36+[0, 0, .62]], [.034, .026], IRON, f'leg{i}', sides=9, smooth=0); m.ball(d*.36+[0, 0, .62], .042, BRASS, f'shin{i}', seg=10)
        m.tube([d*.36+[0, 0, .62], d*.52+[0, 0, .05]], [.024, .014], STEEL, f'shin{i}', sides=8, smooth=0); m.lathe(d*.52+[0, 0, .02], [(.045, -.02), (.04, .012), (0, .03)], RUBBER, f'shin{i}', sides=10)
    hz = 1.35; blk = M('#2e3238', .45, .6, wear=1., col2='#1f2226')
    m.torus((0, .02, hz-.04), .235, .016, STEEL, 'head', rot=(PI/2, 0, 0), sides=22, tsides=6, arc=1.)
    m.lathe((0, .06, hz), [(0, -.21), (.09, -.2), (.15, -.12), (.17, 0), (.18, .2), (.205, .23), (.205, .26), (.185, .26), (.17, .2)], blk, 'head', rot=(PI/2, 0, 0), sides=22); m.lathe((0, -.12, hz), [(.17, 0), (.14, .03), (.08, .05), (0, .058)], M('#fff1c9', .1, emis=5, wear=0), 'head', rot=(PI/2, 0, 0), sides=22)
    for i in range(4): m.torus((0, .11+.03*i, hz), .172-.012*i, .006, STEEL, 'head', rot=(PI/2, 0, 0), sides=20, tsides=5)
    for i in range(4):
        a = i*PI/2; m.box((.235*math.sin(a), -.235, hz+.235*math.cos(a)), (.3 if i % 2 == 0 else .012, .16, .012 if i % 2 == 0 else .3), blk, 'head', bevel=.004, rot=(.45 if i == 0 else -.45 if i == 2 else 0, 0, -.45 if i == 1 else .45 if i == 3 else 0))
    m.tube([(0, .25, hz), (.05, .3, 1.1), (.06, .12, .95)], [.012]*3, RUBBER, 'body', sides=6, smooth=4)
    return m.build()

def kontrolleur():
    """Ticket inspector: riot-armoured enforcer with a hydraulic punch where the right hand was."""
    B = biped(2.2, sh=.33, hip=.15, arm=(.4, .38), leg=(.54, .52), foot=.095, neck=.27); j = J(B); m = Model('kontrolleur', B, aodist=.4, lod=.6)
    un = M('#23272d', .85, col2='#15181c', layer='fabric', t=4); ar = M('#2d3b52', .5, .3, wear=1.1, col2='#1d2737', layer='paint', t=1.6); dk = GUN; am = glow('#ffab2a', 4); hz = M('#b98a1e', .55, .2, wear=1.2, layer='paint', t=1.)
    legs(m, j, un, LEATHER, 1.5); arms(m, j, un, NYLON, 1.6); torso(m, j, un, 1.62, 1.6); belt(m, j, 1.6, 1.55); cz = j['chest'][2]
    h, k, f = j['legL'], j['shinL'], j['footL']; a, e, w = j['armL'], j['foreL'], j['handL']
    # segmented riot cuirass
    for s_ in (1, -1): m.shell((0, 0, cz-.02), (0, 0, cz+.27), (.3, .225), (.31, .2), 6 if s_ > 0 else -74, 74 if s_ > 0 else -6, ar, 'chest', th=.035, cut=.3, bulge=.02)
    m.shell((0, 0, cz-.02), (0, 0, cz+.25), (.302, .23), (.3, .2), -5, 5, dk, 'chest', th=.03, cut=0, nu=3); m.shell((0, 0, cz-.15), (0, 0, cz+.3), (.29, .21), (.32, .2), 106, 254, ar, 'chest', th=.035, cut=.3)
    for i in range(3): m.shell((0, 0, cz-.13-.1*i), (0, 0, cz-.045-.1*i), (.262-.004*i, .205), (.275-.004*i, .215), -62, 62, dk if i % 2 else ar, 'spine', th=.024, cut=.25)
    m.box((.13, -.245, cz+.17), (.12, .025, .05), hz, 'chest', bevel=.006); m.box((-.14, -.25, cz+.14), (.1, .05, .13), dk, 'chest', bevel=.012); m.box((-.14, -.279, cz+.16), (.07, .008, .045), M('#0a2a30', .2, emis=2.2, wear=0, screen=3), 'chest', bevel=.003); m.greeble((0, .235, cz+.1), (.36, .34), 5, [GUN, DARKST], 'chest', depth=(.02, .06), seed=5)
    # long armoured skirt panels
    for x in (.2, -.2): m.box((x, -.13, j['hips'][2]-.14), (.17, .035, .3), ar, 'hips', bevel=.015, rot=(-.12, 0, x*.5), top=(1.15, 1)); m.box((x*1.2, .1, j['hips'][2]-.15), (.05, .2, .3), ar, 'hips', bevel=.015, rot=(0, x*-.4, 0))
    m.shell((h[0], 0, h[2]-.4), (h[0], 0, h[2]-.14), (.135, .15), (.155, .165), -80, 80, ar, 'legL', th=.026, cut=.3, mirror=True); m.box((h[0], -.13, k[2]+.01), (.16, .09, .16), dk, 'shinL', bevel=.03, top=(.8, .7), mirror=True); m.shell((h[0], .01, f[2]+.16), (h[0], .0, k[2]-.07), (.11, .13), (.13, .145), -78, 78, ar, 'shinL', th=.026, cut=.3, mirror=True)
    # shoulders: stacked plates
    for i in range(3): m.box((a[0]+.075+.03*i, 0, a[2]+.085-.075*i), (.25-.03*i, .3-.02*i, .035), ar if i != 1 else dk, 'armL', bevel=.013, seg=2, rot=(0, .5+.32*i, 0), top=(.86, .88), mirror=True)
    m.box((a[0]+.18, 0, a[2]+.0), (.012, .2, .03), hz, 'armL', bevel=.003, rot=(0, 1., 0), mirror=True); m.shell((a[0]+.01, 0, w[2]+.1), (a[0]+.01, 0, e[2]-.05), (.085, .09), (.11, .115), 10, 170, ar, 'foreL', th=.022, cut=.25)
    # hydraulic ticket punch
    x = -a[0]-.01; m.cyl((x, 0, w[2]+.14), .125, .26, dk, 'foreR', sides=18, bevel=.02); m.torus((x, 0, w[2]+.24), .128, .016, STEEL, 'foreR', sides=20, tsides=6); m.box((x, -.09, w[2]-.14), (.15, .075, .36), DARKST, 'handR', bevel=.02, rot=(-.2, 0, 0), top=(1.15, 1.6)); m.box((x, .1, w[2]-.14), (.15, .075, .36), DARKST, 'handR', bevel=.02, rot=(.26, 0, 0), top=(1.15, 1.6)); m.cyl((x, -.02, w[2]-.31), .032, .17, REDL, 'handR', rot=(PI/2, 0, 0), sides=10)
    for y in (-.1, .1): m.cyl((x-.1, y, w[2]+.02), .02, .34, STEEL, 'foreR', sides=8); m.tube([(x-.09, y, w[2]+.2), (x-.17, y*1.5, w[2]+.34), (x-.06, y, e[2]+.1)], [.017]*3, RUBBER, 'foreR', sides=7, smooth=4)
    # sealed riot helmet with a scan bar
    z = j['head'][2]; head(m, z, SKIN2, 1.05); c = z+.14; m.blob([((0, .015, c+.05), (.128, .145, .125)), ((0, .04, c-.04), (.118, .11, .1))], ar, 'head', voxel=.016, smooth=5, ratio=.4); m.shell((0, -.005, c-.09), (0, -.005, c+.075), (.122, .14), (.128, .148), -66, 66, VISOR, 'head', th=.012, cut=.15, bulge=.01); m.shell((0, -.008, c+.012), (0, -.008, c+.03), (.132, .154), (.132, .154), -48, 48, am, 'head', th=.008, cut=0)
    m.box((0, -.12, c-.12), (.15, .09, .08), dk, 'head', bevel=.02, top=(1.1, 1)); m.box((0, -.01, c+.17), (.045, .24, .03), hz, 'head', bevel=.01)
    for q in (1, -1): m.cyl((q*.128, .01, c-.01), .042, .035, dk, 'head', rot=(0, PI/2, 0), sides=16, bevel=.008); m.cyl((q*.055, -.165, c-.125), .026, .04, DARKST, 'head', rot=(PI/2, 0, 0), sides=12, bevel=.006)
    m.shell((0, .0, cz+.27), (0, .01, cz+.38), (.2, .17), (.15, .145), 60, 300, dk, 'chest', th=.022, cut=.2)
    return m.build()

def kamera7():
    """Companion: retired broadcast camera drone with an expressive iris."""
    B = [('body', 'root', (0, 0, 0)), ('iris', 'body', (0, -.2, 0)), ('lidT', 'body', (0, -.17, .1)), ('finL', 'body', (.2, .02, .02)), ('finR', 'body', (-.2, .02, .02)), ('light', 'body', (0, 0, .2)), ('reel', 'body', (0, .05, .22))]
    m = Model('kamera7', B, ground=False); w = M('#ece0c8', .42, wear=.7, col2='#c4b190'); d = M('#33363f', .45, .5, wear=.8); o = M('#e8553a', .45, wear=.7)
    m.box((0, .04, 0), (.29, .34, .25), w, 'body', bevel=.055, seg=4); m.box((0, .04, -.075), (.3, .345, .045), o, 'body', bevel=.02); m.box((0, .235, .01), (.2, .07, .16), d, 'body', bevel=.03)
    m.cyl((0, -.17, .005), .115, .12, d, 'body', rot=(PI/2, 0, 0), sides=24, bevel=.02); m.torus((0, -.23, .005), .104, .014, BRASS, 'body', rot=(PI/2, 0, 0), sides=26, tsides=8)
    m.lathe((0, -.215, .005), [(.095, 0), (.08, .02), (.04, .034), (0, .038)], M('#10222e', .05, .2, wear=0), 'body', rot=(PI/2, 0, 0), sides=24); m.torus((0, -.243, .005), .048, .009, CYAN, 'iris', rot=(PI/2, 0, 0), sides=22, tsides=6); m.ball((0, -.247, .005), .021, M('#c8fbff', .1, emis=5, wear=0), 'iris', scale=(1, .5, 1), seg=12)
    m.box((0, -.2, .125), (.25, .13, .018), o, 'lidT', bevel=.007, rot=(.15, 0, 0))
    for x in (1, -1):
        m.cyl((x*.16, .02, .02), .05, .05, BRASS, 'body', rot=(0, PI/2, 0), sides=16, bevel=.01); m.box((x*.26, .04, .02), (.17, .15, .018), o, 'finL' if x > 0 else 'finR', bevel=.007, top=(1, 1)); m.cyl((x*.34, .04, .02), .06, .03, d, 'finL' if x > 0 else 'finR', sides=16, bevel=.008); m.cyl((x*.34, .04, .003), .04, .012, CYAN, 'finL' if x > 0 else 'finR', sides=14, bevel=.002)
    for y, r in ((-.02, .085), (.14, .07)): m.cyl((.04, y, .165+r*.4), r, .045, d, 'reel', rot=(0, PI/2, 0), sides=22, bevel=.01); m.cyl((.04, y, .165+r*.4), r*.45, .055, BRASS, 'reel', rot=(0, PI/2, 0), sides=14, bevel=.006)
    m.cyl((-.09, -.06, .15), .02, .05, d, 'light', sides=10); m.ball((-.09, -.06, .185), .024, RED, 'light', seg=12)
    m.tube([(-.09, .13, .12), (-.1, .15, .27), (-.09, .16, .38)], [.006, .005, .003], STEEL, 'body', sides=6); m.ball((-.09, .16, .385), .011, AMB, 'body', seg=8)
    return m.build()

PACKS = {'companion': [kamera7], 'mobs1': [statist, kabelratte, tonangler, scheinwerfer, kontrolleur]}
