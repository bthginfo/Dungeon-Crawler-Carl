from monsters import *
def fahrdienstleiter():
    """Boss 1: half man, half subway train."""
    B = biped(4.3, sh=.95, hip=.42, arm=(.95, .9), leg=(.72, .7), foot=.22, neck=.4, extra=[('jaw', 'chest', (0, -.7, 2.55))]); j = J(B); m = Model('fahrdienstleiter', B, aodist=1.1)
    ye = M('#6e1d1c', .5, .35, wear=1.2, col2='#4a1213', layer='paint', t=.7); hz = M('#b98a1e', .55, .2, wear=1.2, layer='paint', t=1.); dk = IRON; wh = M('#a89f8a', .6, .25, wear=1.2, col2='#7d7464', layer='paint', t=.8); gl = glow('#ffb04a', 2.5); hl = glow('#ffe9c0', 7.9); un = M('#28324a', .8, col2='#161c2c')
    # torso = train front
    cz = 2.75; m.box((0, .15, cz), (1.75, 1.7, 1.75), ye, 'chest', bevel=.16, seg=4, top=(.88, .9)); m.box((0, .15, cz+.02), (1.785, 1.735, .2), wh, 'chest', bevel=.05); m.box((0, .15, cz+.9), (1.3, 1.45, .14), dk, 'chest', bevel=.05)
    m.box((0, -.66, cz+.42), (1.2, .1, .62), M('#141a22', .1, .3, wear=.2), 'chest', bevel=.06, rot=(.07, 0, 0)); m.box((0, -.69, cz+.42), (.05, .1, .62), ye, 'chest', bevel=.015, rot=(.07, 0, 0)); m.box((0, -.64, cz+.83), (.95, .12, .19), M('#ffa030', .3, emis=2.8, wear=0, screen=1), 'chest', bevel=.03)
    for x in (1, -1):
        m.cyl((x*.56, -.75, cz-.24), .19, .14, dk, 'chest', rot=(PI/2, 0, 0), sides=22, bevel=.03); m.lathe((x*.56, -.81, cz-.24), [(.16, 0), (.13, .035), (.07, .06), (0, .07)], hl, 'chest', rot=(PI/2, 0, 0), sides=22); m.cyl((x*.23, -.75, cz-.27), .08, .1, RED, 'chest', rot=(PI/2, 0, 0), sides=14, bevel=.015)
        for i in range(3): m.box((x*.85, -.3+.45*i, cz+.4), (.05, .32, .44), gl, 'chest', bevel=.03)
    m.greeble((0, 1.0, cz), (1.5, 1.5), 0, [GUN]); m.greeble((.87, .3, cz-.45), (1.2, .5), 9, [GUN, DARKST, RUST], 'chest', axis='x', depth=(.03, .1)); m.greeble((-.0, -.71, cz-.02), (1.5, .3), 7, [GUN, DARKST], 'chest', depth=(.02, .06), seed=4); m.greeble((0, .15, cz+.97), (1.2, 1.3), 14, [GUN, DARKST, RUST], 'chest', axis='z', depth=(.04, .16), seed=6)
    for q in range(5): m.tube([(-.6+.3*q, .7, cz+.95), (-.7+.32*q, 1.1, cz+.6), (-.5+.25*q, 1.08, cz-.3), (-.2+.1*q, .5, 1.8)], [.045]*4, RUBBER if q % 2 else M('#7a2a22', .6), 'chest', sides=8, smooth=5)
    # jaw = coupler
    m.box((0, -.72, 2.12), (1.3, .5, .24), dk, 'jaw', bevel=.06, top=(1.05, 1)); 
    for i in range(7): m.box((-.54+.18*i, -.98+.05*abs(i-3), 2.1), (.07, .16, .44), GUN, 'jaw', bevel=.015, rot=(.3, 0, (i-3)*-.08))
    for x in (.62, -.62): m.cyl((x, -.86, 2.3), .07, .5, STEEL, 'jaw', rot=(PI/2-.3, 0, 0), sides=12, bevel=.02)
    m.cyl((0, -1.0, 2.12), .12, .3, STEEL, 'jaw', rot=(PI/2, 0, 0), sides=14, bevel=.03)
    # hips / legs
    m.blob([((0, .1, 1.75), (.55, .45, .35)), ((0, .1, 1.55), (.45, .4, .25))], un, 'hips', voxel=.07, ratio=.4); m.torus((0, .1, 1.72), .53, .07, LEATHER, 'hips', sides=26, tsides=8, scale=(1, .85, 1.2)); m.box((0, -.38, 1.72), (.24, .08, .19), BRASS, 'hips', bevel=.03)
    h, k, f = j['legL'], j['shinL'], j['footL']; m.tube([(h[0], .05, h[2]+.05), (h[0]+.05, .02, k[2]+.1), (h[0]+.05, .04, k[2]-.1)], [.3, .27, .22], un, 'legL', sides=14, mirror=True); m.cyl((h[0]+.05, -.02, k[2]), .24, .3, dk, 'shinL', rot=(0, PI/2, 0), sides=18, bevel=.05, mirror=True); m.box((h[0]+.05, .03, .5), (.42, .48, .7), ye, 'shinL', bevel=.08, top=(.85, .85), mirror=True)
    m.box((h[0]+.06, -.12, .13), (.5, .86, .26), dk, 'footL', bevel=.08, top=(.85, .85), mirror=True)
    for y in (-.4, .1): m.cyl((h[0]+.33, y, .17), .17, .08, STEEL, 'footL', rot=(0, PI/2, 0), sides=18, bevel=.02, mirror=True)
    # arms: pistons & rail fists
    a, e, w = j['armL'], j['foreL'], j['handL']; m.ball((a[0]+.05, .1, a[2]-.1), .36, dk, 'armL', seg=20, mirror=True); m.box((a[0]+.2, .1, a[2]+.12), (.62, .95, .16), ye, 'armL', bevel=.045, seg=3, rot=(0, .42, 0), top=(.86, .9), mirror=True); m.box((a[0]+.4, .1, a[2]-.17), (.12, .86, .5), ye, 'armL', bevel=.035, seg=3, rot=(0, .14, 0), mirror=True); m.box((a[0]+.455, .1, a[2]-.2), (.05, .8, .1), wh, 'armL', bevel=.015, rot=(0, .14, 0), mirror=True)
    for q in range(3): m.box((a[0]+.18, -.18+.28*q, a[2]+.225), (.34, .1, .05), GUN, 'armL', bevel=.015, rot=(0, .42, 0), mirror=True); m.cyl((a[0]+.46, -.2+.3*q, a[2]-.02), .035, .05, STEEL, 'armL', rot=(0, PI/2, 0), sides=8, mirror=True)
    m.box((a[0]+.42, -.36, a[2]-.17), (.13, .05, .46), hz, 'armL', bevel=.01, rot=(0, .14, 0), mirror=True)
    m.cyl((a[0]+.08, .1, (a[2]+e[2])/2), .15, .8, STEEL, 'armL', sides=14, mirror=True); m.cyl((a[0]+.22, .1, (a[2]+e[2])/2), .06, .75, BRASS, 'armL', sides=10, mirror=True); m.ball((e[0]+.08, .1, e[2]), .24, dk, 'foreL', seg=16, mirror=True)
    m.box((e[0]+.08, .08, (e[2]+w[2])/2-.02), (.46, .5, .78), ye, 'foreL', bevel=.09, seg=3, top=(.78, .78), mirror=True); m.box((e[0]+.08, .08, w[2]+.13), (.49, .53, .1), wh, 'foreL', bevel=.03, mirror=True)
    m.blob([((w[0]+.08, .05, w[2]-.12), (.25, .27, .24))], dk, 'handL', voxel=.05, ratio=.4, mirror=True)
    for i in range(4): m.tube([(w[0]+.26, -.14+.13*i, w[2]-.1), (w[0]+.27, -.17+.14*i, w[2]-.34), (w[0]+.05, -.18+.14*i, w[2]-.42)], [.075, .08, .06], STEEL, 'handL', sides=8, mirror=True)
    m.cyl((-w[0]-.1, -.35, w[2]-.22), .055, 2.6, STEEL, 'handR', rot=(PI/2, 0, 0), sides=10); m.cyl((-w[0]-.1, -1.6, w[2]-.22), .5, .07, M('#c22f2f', .4, .2, wear=.8), 'handR', rot=(0, PI/2, 0), sides=28, bevel=.02); m.cyl((-w[0]-.1, -1.6, w[2]-.22), .36, .085, wh, 'handR', rot=(0, PI/2, 0), sides=28, bevel=.01); m.box((-w[0]-.1, -1.6, w[2]-.22), (.1, .5, .1), M('#c22f2f', .4), 'handR', bevel=.01)
    # head: armoured signal head sunk between the shoulders, three aspects and a wiper-scarred visor
    z = j['head'][2]; m.tube([(0, .02, z-.3), (0, -.06, z-.02)], [.2, .17], RUBBER, 'head', sides=16, smooth=2); m.box((0, -.08, z+.1), (.46, .5, .44), GUN, 'head', bevel=.07, seg=3, top=(.78, .8)); m.box((0, -.32, z+.12), (.36, .07, .3), VISOR, 'head', bevel=.03, rot=(.16, 0, 0)); m.box((0, -.34, z+.31), (.44, .2, .045), ye, 'head', bevel=.015, rot=(.2, 0, 0))
    for x, zz, r in ((0, .17, .07), (-.105, .07, .045), (.105, .07, .045)): m.cyl((x, -.36, z+zz), r+.018, .06, dk, 'head', rot=(PI/2, 0, 0), sides=18, bevel=.01); m.lathe((x, -.385, z+zz), [(r, 0), (r*.8, .02), (0, .035)], REDL, 'head', rot=(PI/2, 0, 0), sides=18)
    for x in (1, -1): m.box((x*.25, -.08, z+.08), (.07, .34, .3), ye, 'head', bevel=.02, rot=(0, x*-.12, 0)); m.tube([(x*.2, .1, z+.02), (x*.38, .3, z-.1), (x*.42, .5, z-.4)], [.03]*3, RUBBER, 'head', sides=8, smooth=4)
    for q in range(3): m.box((0, -.3, z-.1-.05*q), (.3-.04*q, .1, .028), DARKST, 'head', bevel=.008)
    # pantograph on the back
    for x in (1, -1): m.tube([(x*.5, .75, 3.6), (x*.62, 1.15, 4.0), (x*.46, .8, 4.45)], [.035]*3, STEEL, 'chest', sides=8, smooth=0)
    m.box((0, .8, 4.47), (1.3, .1, .05), DARKST, 'chest', bevel=.015); m.box((0, .8, 4.51), (1.1, .05, .03), glow('#7fd4ff', 3), 'chest', bevel=.01)
    for x in (.55, -.55): m.cyl((x, .85, 3.55), .11, .7, dk, 'chest', sides=12, bevel=.03); m.torus((x, .85, 3.9), .11, .03, RED, 'chest', sides=16, tsides=6)
    m.socket('chest', 'chest', (0, 0, cz)); return m.build()
PACKS = {'boss1': [fahrdienstleiter]}
