"""Open districts. Facade modules are 2 m wide and 3.2 m high with the wall plane at y=0 (facing -Y); roofs, streets and four themes."""
from monsters3 import *
from props import SCR, CONC, PLY
from props2 import INOX, INOXD
STUC = M('#8d857a', .85, wear=.6, col2='#6d665d', layer='concrete', t=.9); STUC2 = M('#6f5a4e', .85, wear=.6, col2='#54453c', layer='concrete', t=.9); FRAME = M('#2f3439', .5, .3, wear=.9, layer='paint'); OLDW = M('#5a4634', .6, wear=.8, layer='wood', t=1.3); DARKG = M('#0c141b', .07, .6, wear=0, layer='plain')
VIOL = glow('#a86bff', 3.6); LITW = glow('#ffbf73', 2.2); LITC = glow('#a9dcff', 1.8); PINK, BLUE, GRNN, ORNG = glow('#ff2f7a', 4), glow('#22c8ff', 3.6), glow('#4dff9a', 3.4), glow('#ff8a1c', 3.8)
CORR = M('#5d6c70', .55, .5, wear=1.2, col2='#46403a', layer='rust', t=.9); CORB = M('#7c4a2c', .6, .4, wear=1.2, col2='#4a2f22', layer='rust', t=.9); TEER = M('#2b2c2e', .9, layer='concrete', t=1.2)
def W(n, ao=.5): return Model(n, None, ground=False, aodist=ao)
def sash(m, x, z, w, h, col, lit, cross=True, sill=True, fr=FRAME):
    """window with reveal, frame, sill"""
    m.box((x, -.005, z), (w+.16, .05, h+.16), fr, bevel=.012); m.box((x, -.034, z), (w, .02, h), lit or DARKG, bevel=.003); m.box((x, -.052, z), (.045, .03, h), fr, bevel=.004)
    if cross: m.box((x, -.052, z+h*.18), (w, .03, .04), fr, bevel=.004)
    if sill: m.box((x, -.09, z-h/2-.09), (w+.3, .2, .07), col, bevel=.015)
def curtain(m, x, z, w, h, col): m.box((x-w*.3, -.047, z), (w*.34, .008, h*.96), col, bevel=.002)
def fa_win():
    m = W('fa_win'); sash(m, 0, 1.75, 1.0, 1.6, STUC, None); m.box((0, -.05, 2.72), (1.36, .12, .12), STUC, bevel=.02); m.box((0, -.04, 3.14), (2, .1, .12), STUC, bevel=.02); curtain(m, 0, 1.75, 1.0, 1.6, M('#6a6258', .9)); return m.build()
def fa_lit():
    m = W('fa_lit'); sash(m, 0, 1.75, 1.0, 1.6, STUC, LITW); m.box((0, -.05, 2.72), (1.36, .12, .12), STUC, bevel=.02); m.box((0, -.04, 3.14), (2, .1, .12), STUC, bevel=.02); curtain(m, 0, 1.75, 1.0, 1.6, M('#7a3a2c', .9)); m.cyl((.22, -.05, 1.2), .09, .14, OLDW, sides=9, bevel=0); m.blob([((.22, -.05, 1.38), (.12, .03, .14))], M('#2c4a24', .9), voxel=.04, ratio=.3); return m.build()
def fa_balk():
    m = W('fa_balk', .8); sash(m, 0, 1.35, 1.1, 2.3, STUC, LITC, sill=False); m.box((0, -.5, .12), (1.9, 1.0, .14), CONC, bevel=.02); [m.box((x, -.99, .62), (.03, .03, .95), IRON, bevel=.004) for x in np.linspace(-.92, .92, 10)]; m.box((0, -.99, 1.1), (1.9, .05, .05), IRON, bevel=.008); [m.box((x, -.5, 1.1), (.04, 1.0, .05), IRON, bevel=.008) for x in (-.93, .93)]; [m.box((x, -.25*k-.1, .62), (.03, .03, .95), IRON, bevel=.004) for x in (-.93, .93) for k in range(1, 4)]
    m.box((-.55, -.72, .38), (.5, .3, .32), OLDW, bevel=.012); m.blob([((-.55, -.72, .62), (.26, .16, .14))], M('#33502a', .9), voxel=.05, ratio=.3); m.tube([(-.9, -.9, 2.3), (0, -.94, 2.16), (.9, -.9, 2.3)], [.008]*3, RUBBER, sides=5, smooth=3); [m.box((x, -.93, 2.08-.02*k), (.3, .01, .4), c, bevel=.002, rot=(.05, 0, .04*k)) for k, (x, c) in enumerate(((-.5, IVORY), (.02, STUC2), (.45, M('#3b5a6a', .9))))]; return m.build()
def fa_shop():
    m = W('fa_shop', .8); m.box((0, -.01, .25), (2, .1, .5), STUC2, bevel=.015); m.box((0, -.02, 1.45), (1.84, .05, 1.9), FRAME, bevel=.01); m.box((0, -.04, 1.45), (1.72, .02, 1.78), LITW, bevel=.002); [m.box((x, -.058, 1.45), (.05, .03, 1.9), FRAME, bevel=.004) for x in (-.88, 0, .88)]; r = R(71)
    [m.box((-.7+.28*i, -.056, .72+.12*(i % 2)), (.18, .02, .3+.18*r.random()), (BLK, OLDW, STUC2)[i % 3], bevel=.004) for i in range(6)]; m.box((0, -.055, 1.35), (1.7, .02, .04), OLDW, bevel=.004); [m.box((-.75+.21*i, -.056, 1.5), (.12, .02, .16+.12*r.random()), (BLK, STUC2, IRON)[i % 3], bevel=.004) for i in range(8)]
    m.box((0, -.5, 2.68), (2, 1.02, .06), REDP2, bevel=.01, rot=(.32, 0, 0)); [m.box((-.8+.4*i, -.503, 2.72), (.2, 1.02, .012), IVORY, bevel=.002, rot=(.32, 0, 0)) for i in range(5)]; m.box((0, -.05, 3.02), (2, .12, .3), BLK, bevel=.02); m.box((0, -.12, 3.02), (1.5, .03, .14), ORNG, bevel=.01); return m.build()
REDP2 = M('#7d2a26', .8, wear=.5, layer='fabric', t=2)
def fa_door():
    m = W('fa_door', .6); m.box((0, -.02, 1.25), (1.3, .1, 2.5), STUC, bevel=.02); m.box((0, -.05, 1.15), (1.02, .06, 2.2), OLDW, bevel=.01); [m.box((x, -.09, z), (.36, .03, h), OLDW, bevel=.015) for x in (-.24, .24) for z, h in ((.55, .7), (1.5, .85))]; m.box((0, -.055, 2.4), (1.0, .04, .22), LITW, bevel=.004); m.ball((.4, -.12, 1.1), .035, BRASS, seg=9); m.box((0, -.28, .07), (1.5, .5, .14), CONC, bevel=.02); m.box((.82, -.03, 1.4), (.2, .05, .36), IRON, bevel=.01); [m.cyl((.82, -.06, 1.28+.08*i), .012, .02, BRASS, rot=(PI/2, 0, 0), sides=7, bevel=0) for i in range(4)]; m.lathe((0, -.22, 2.72), [(.16, 0), (.12, .08), (.02, .1), (0, .1)], IRON, sides=14); m.ball((0, -.22, 2.71), .06, LITW, seg=9); m.box((0, -.04, 3.14), (2, .1, .12), STUC, bevel=.02); return m.build()
def fa_pipe():
    m = W('fa_pipe'); m.cyl((.7, -.09, 1.6), .055, 3.2, IRON, sides=10, bevel=0); [m.torus((.7, -.09, z), .06, .014, IRON, sides=12, tsides=5) for z in (.4, 1.6, 2.8)]; m.box((-.3, -.17, 1.9), (.8, .32, .55), INOXD, bevel=.03); m.cyl((-.42, -.335, 1.9), .2, .02, BLK, rot=(PI/2, 0, 0), sides=18, bevel=0); [m.box((-.42, -.35, 1.9), (.38, .01, .015), IRON, rot=(0, k*PI/3, 0), bevel=0) for k in range(3)]; m.tube([(-.6, -.1, 1.65), (-.62, -.08, .9), (-.5, -.06, .05)], [.02]*3, RUBBER, sides=6, smooth=3); m.box((0, -.04, 3.14), (2, .1, .12), STUC, bevel=.02); return m.build()
def fb_win():
    """newer block: ribbon window with blinds"""
    m = W('fb_win'); m.box((0, -.02, 1.75), (1.9, .06, 1.3), FRAME, bevel=.01); m.box((0, -.045, 1.75), (1.78, .02, 1.18), DARKG, bevel=.002); [m.box((x, -.06, 1.75), (.05, .03, 1.25), FRAME, bevel=.004) for x in (-.6, 0, .6)]; [m.box((-.3, -.052, 2.28-.055*i), (.54, .012, .035), IVORY, bevel=0, rot=(.4, 0, 0)) for i in range(11)]; m.box((0, -.03, .5), (1.94, .06, .84), CORR, bevel=.012); m.box((0, -.05, 3.12), (2, .1, .16), CONC, bevel=.015); return m.build()
def fb_lit():
    m = W('fb_lit'); m.box((0, -.02, 1.75), (1.9, .06, 1.3), FRAME, bevel=.01); m.box((0, -.045, 1.75), (1.78, .02, 1.18), LITC, bevel=.002); [m.box((x, -.06, 1.75), (.05, .03, 1.25), FRAME, bevel=.004) for x in (-.6, 0, .6)]; [m.box((.3, -.052, 2.28-.055*i), (.54, .012, .035), IVORY, bevel=0, rot=(.4, 0, 0)) for i in range(7)]; m.box((-.3, -.056, 1.36), (.4, .01, .4), BLK, bevel=.02); m.box((0, -.03, .5), (1.94, .06, .84), CORR, bevel=.012); m.box((0, -.05, 3.12), (2, .1, .16), CONC, bevel=.015); return m.build()
def fb_shop():
    """bar front with a neon rim"""
    m = W('fb_shop', .8); m.box((0, -.02, 1.4), (2, .08, 2.8), BLK, bevel=.01); m.box((0, -.07, 1.5), (1.7, .03, 1.9), DARKG, bevel=.003); m.box((-.2, -.088, 1.5), (1.0, .008, 1.2), SCR[3], bevel=0); m.tube([(-.86, -.1, .5), (-.86, -.1, 2.5), (.86, -.1, 2.5), (.86, -.1, .5)], [.022]*4, PINK, sides=7, smooth=0); m.box((0, -.12, 2.98), (1.96, .2, .36), IRON, bevel=.03); [m.tube([(-.7+.35*i, -.24, 2.88), (-.62+.35*i, -.24, 3.08), (-.5+.35*i, -.24, 2.88)], [.018]*3, BLUE, sides=6, smooth=1) for i in range(5)]; m.box((0, -.05, .2), (2, .14, .4), CORR, bevel=.012); return m.build()
def fb_door():
    m = W('fb_door', .6); m.box((0, -.03, 1.3), (1.5, .1, 2.6), CONC, bevel=.02); m.box((0, -.07, 1.15), (1.2, .06, 2.2), INOXD, bevel=.01); m.box((0, -.105, 1.15), (.02, .01, 2.2), BLK, bevel=0); [m.box((s*.14, -.13, 1.1), (.03, .05, .5), INOX, bevel=.01) for s in (-1, 1)]; m.box((0, -.1, 2.42), (1.0, .05, .16), GRNN, bevel=.01); m.box((0, -.4, 2.72), (1.8, .8, .08), CONC, bevel=.02); m.box((0, -.05, 3.12), (2, .1, .16), CONC, bevel=.015); return m.build()
def fb_sign():
    """projecting sign, two storeys can see it"""
    m = W('fb_sign', .6); m.box((0, -.03, .5), (1.94, .06, .84), CORR, bevel=.012); [m.tube([(0, 0, z), (0, -.35, z)], [.025]*2, IRON, sides=7, smooth=0) for z in (1.3, 2.7)]; m.box((0, -.75, 2.0), (.16, .8, 1.8), BLK, bevel=.03); [m.box((s*.085, -.75, 2.0), (.012, .7, 1.7), PINK if s < 0 else ORNG, bevel=.002) for s in (-1, 1)]; [m.box((s*.094, -.75, 1.4+.4*i), (.01, .42, .2), BLK, bevel=.02) for s in (-1, 1) for i in range(4)]; m.box((0, -.05, 3.12), (2, .1, .16), CONC, bevel=.015); return m.build()
def rib(m, col, n=10):
    for i in range(n): m.box((-.9+1.8*i/(n-1), -.02, 1.6), (.09, .045, 3.2), col, bevel=.012, seg=1)
def fh_wall():
    m = W('fh_wall'); rib(m, CORR); m.box((0, -.05, .12), (2, .1, .24), CONC, bevel=.02); m.box((0, -.05, 2.9), (2, .05, .1), IRON, bevel=.01); return m.build()
def fh_win():
    m = W('fh_win'); rib(m, CORR); m.box((0, -.05, 2.3), (1.7, .06, .8), FRAME, bevel=.01); [m.box((-.63+.42*i, -.085, 2.12+.36*j), (.38, .012, .32), (LITW if (i*3+j*2) % 5 else DARKG), bevel=.002) for i in range(4) for j in range(2)]; m.box((0, -.05, .12), (2, .1, .24), CONC, bevel=.02); m.box((-.5, -.13, 1.1), (.5, .2, .7), IRON, bevel=.02); m.box((-.5, -.24, 1.2), (.2, .012, .2), M('#d8a21c', .5, layer='paint'), bevel=.002); return m.build()
def fh_gate():
    m = W('fh_gate', .7); m.box((0, 0, 1.6), (2, .06, 3.2), CORR, bevel=.004); [m.box((0, -.05, .1+.17*i), (1.76, .05, .15), CORB, bevel=.02, seg=1) for i in range(15)]; [m.box((x, -.07, 1.4), (.12, .14, 2.8), M('#c79a22', .5, .2, wear=1.1, layer='paint'), bevel=.012) for x in (-.94, .94)]; m.box((0, -.14, 2.84), (1.96, .3, .34), IRON, bevel=.03); m.lathe((0, -.4, 2.92), [(.17, 0), (.1, .1), (.02, .12), (0, .12)], IRON, sides=14); m.ball((0, -.4, 2.92), .06, ORNG, seg=9); return m.build()
def fk_wall():
    """bunker wall of the forecourt: precast slabs and tie holes"""
    m = W('fk_wall'); m.box((0, -.04, 1.55), (1.92, .1, 2.95), CONC, bevel=.03); [m.cyl((x, -.092, z), .035, .012, TEER, rot=(PI/2, 0, 0), sides=10, bevel=0) for x in (-.7, .7) for z in (.6, 1.55, 2.5)]; m.box((0, -.08, 3.1), (2, .18, .2), CONC, bevel=.03); return m.build()
def fk_vent():
    m = W('fk_vent'); m.box((0, -.04, 1.55), (1.92, .1, 2.95), CONC, bevel=.03); m.box((0, -.1, 1.9), (1.4, .08, 1.0), IRON, bevel=.02); [m.box((0, -.15, 1.5+.12*i), (1.26, .06, .05), INOXD, bevel=.006, rot=(.5, 0, 0)) for i in range(7)]; m.box((0, -.1, .7), (1.2, .03, .3), VIOL, bevel=.004); m.box((0, -.08, 3.1), (2, .18, .2), CONC, bevel=.03); return m.build()
def fk_gate():
    m = W('fk_gate', .7); m.box((0, -.05, 1.6), (2, .12, 3.2), CONC, bevel=.02); m.box((0, -.12, 1.3), (1.6, .08, 2.6), IRON, bevel=.03); [m.box((0, -.17, .35+.62*i), (1.5, .04, .5), CASE, bevel=.03) for i in range(4)]; m.box((0, -.2, 2.72), (1.2, .05, .12), REDL, bevel=.01); m.box((.0, -.2, 1.3), (.2, .06, .9), M('#c79a22', .5, .2, wear=1.1, layer='paint'), bevel=.02); return m.build()
# ---------- roofs
def d_kante():
    """parapet above a wall, 2 m"""
    m = W('d_kante'); m.box((0, .12, .22), (2.02, .3, .46), CONC, bevel=.03); m.box((0, .1, .47), (2.04, .4, .06), INOXD, bevel=.012); return m.build()
def d_klima():
    m = P('d_klima', ao=.7); [m.box((x, 0, .1), (.1, .8, .2), IRON, bevel=.01) for x in (-.5, .5)]; m.box((0, 0, .62), (1.5, .95, .85), INOXD, bevel=.04); [m.lathe((x, 0, 1.03), [(.32, 0), (.32, .1), (.28, .1), (.28, .02), (0, .02)], IRON, sides=20) for x in (-.36, .36)]; [m.box((x, 0, 1.1), (.56, .05, .02), BLK, rot=(0, 0, k*PI/3), bevel=0) for x in (-.36, .36) for k in range(3)]; [m.box((0, -.48, .32+.09*i), (1.3, .03, .05), BLK, bevel=.006) for i in range(7)]; m.tube([(.75, 0, .5), (1.1, 0, .5), (1.1, .4, .1)], [.09]*3, INOX, sides=10, smooth=3); return m.build()
def d_kamin():
    m = P('d_kamin'); m.box((0, 0, .6), (.6, .5, 1.2), M('#6a3a2a', .9, wear=.8, layer='concrete', t=2), bevel=.02); m.box((0, 0, 1.22), (.72, .62, .1), CONC, bevel=.02); [m.cyl((x, 0, 1.4), .09, .3, M('#8a4a32', .85, layer='concrete'), sides=12) for x in (-.15, .15)]; return m.build()
def d_antenne():
    m = P('d_antenne', ao=.3); m.cyl((0, 0, 1.2), .025, 2.4, INOXD, sides=8); [m.tube([(-.5+.06*i, 0, 1.5+.22*i), (.5-.06*i, 0, 1.5+.22*i)], [.01]*2, INOX, sides=5, smooth=0) for i in range(4)]; m.lathe((.12, -.18, .9), [(.32, 0), (.24, .07), (.1, .12), (0, .13)], IVORY, rot=(PI/2-.5, 0, .4), sides=22); m.box((0, 0, .06), (.4, .4, .1), CONC, bevel=.02); m.ball((0, 0, 2.42), .035, REDL, seg=8); return m.build()
def d_tank():
    m = P('d_tank', ao=.8); [m.tube([(x, y, 0), (x*.86, y*.86, .9)], [.05]*2, IRON, sides=7, smooth=0) for x in (-.6, .6) for y in (-.6, .6)]; m.cyl((0, 0, 1.6), .78, 1.4, OLDW, sides=26, bevel=.02); [m.torus((0, 0, z), .785, .02, IRON, sides=26, tsides=5) for z in (1.05, 1.6, 2.15)]; m.lathe((0, 0, 2.3), [(.86, 0), (.4, .36), (.05, .46), (0, .46)], CORR, sides=26); m.tube([(0, 0, .9), (0, 0, 0)], [.06]*2, IRON, sides=8, smooth=0); return m.build()
def d_licht():
    m = P('d_licht'); m.box((0, 0, .12), (1.7, 1.1, .24), CONC, bevel=.02); m.box((0, -.27, .42), (1.6, .62, .03), LITW, rot=(.6, 0, 0), bevel=.004); m.box((0, .27, .42), (1.6, .62, .03), DARKG, rot=(-.6, 0, 0), bevel=.004); [m.box((x, y, .42), (.05, .64, .05), FRAME, rot=(.6 if y < 0 else -.6, 0, 0), bevel=.006) for x in (-.8, -.27, .27, .8) for y in (-.27, .27)]; return m.build()
# ---------- street
def v_lampe():
    m = P('v_lampe', ao=.5); m.lathe((0, 0, 0), [(.16, 0), (.16, .35), (.1, .5), (.06, .6), (.045, 4.0), (0, 4.0)], IRON, sides=14); m.tube([(0, 0, 3.95), (0, -.15, 4.25), (0, -.9, 4.35)], [.045, .04, .035], IRON, sides=9, smooth=4); m.box((0, -1.05, 4.32), (.26, .56, .1), BLK, bevel=.03); m.box((0, -1.07, 4.265), (.19, .42, .02), LITW, bevel=.004); return m.build()
def wheel(m, x, y, r=.31, w=.2, flat=0): m.cyl((x, y, r-flat), r, w, RUBBER, rot=(0, PI/2, 0), sides=20, bevel=.03); m.cyl((x+(.02 if x > 0 else -.02), y, r-flat), r*.6, w*.95, INOXD, rot=(0, PI/2, 0), sides=14, bevel=.01)
def car(n, col, van=False, burnt=False, crash=0):
    m = P(n, ao=.6); g = DARKG; L = 4.3; H = .5 if not van else .75
    m.box((0, 0, .32+H/2), (1.78, L, H), col, bevel=.13, seg=3, top=(.97, .985)); m.box((0, 0, .3), (1.7, L*.96, .14), BLK, bevel=.03)
    if van: m.box((0, .35, 1.6), (1.74, 3.4, 1.0), col, bevel=.12, seg=3, top=(.92, .98)); m.box((0, -1.42, 1.5), (1.56, .06, .66), g, bevel=.02, rot=(-.45, 0, 0)); [m.box((s*.87, -.85, 1.6), (.03, .8, .55), g, bevel=.02) for s in (-1, 1)]; [m.box((s*.885, .9, 1.45), (.02, 1.9, .75), IVORY, bevel=.01) for s in (-1, 1)]
    else: m.box((0, .2, 1.06), (1.6, 2.3, .52), g, bevel=.1, seg=3, top=(.84, .66)); m.box((0, .25, 1.31), (1.3, 1.42, .05), col, bevel=.02); [m.tube([(s*.77, -.88, .86), (s*.65, -.5, 1.3)], [.035]*2, col, sides=6, smooth=0) for s in (-1, 1)]; [m.tube([(s*.77, 1.3, .86), (s*.65, .98, 1.3)], [.045]*2, col, sides=6, smooth=0) for s in (-1, 1)]; [m.box((s*.735, .2, 1.08), (.05, .07, .46), col, bevel=.01, rot=(0, -s*.24, 0)) for s in (-1, 1)]
    [wheel(m, x, y, flat=.03 if (x > 0) == (y > 0) else 0) for x in (-.8, .8) for y in (-1.38, 1.36)]; [m.box((s*.6, -L/2-.005, .62), (.36, .05, .13), IVORY if burnt else LITC, bevel=.02) for s in (-1, 1)]; [m.box((s*.66, L/2+.0, .64), (.26, .04, .12), REDL if not burnt else REDP2, bevel=.015) for s in (-1, 1)]; m.box((0, -L/2-.01, .45), (1.2, .05, .12), BLK, bevel=.02); [m.box((s*.95, -.72, .95), (.14, .08, .1), col, bevel=.03) for s in (-1, 1)]; [m.box((s*.893, y, .62), (.012, .012, .4), BLK, bevel=0) for s in (-1, 1) for y in (-.55, .4)]
    if crash: m.greeble((0, -1.6, .84), (1.4, .9), 10, [IRON, BLK, INOXD], axis='z', seed=crash, depth=(.04, .16)); m.box((.1, -1.2, 1.12), (1.5, .9, .04), col, bevel=.015, rot=(.9, .1, 0))
    return m.build()
def v_auto_a(): return car('v_auto_a', M('#39505f', .35, .5, wear=.8, layer='paint'))
def v_auto_b(): return car('v_auto_b', M('#7d2f28', .4, .5, wear=1., layer='paint'), crash=3)
def v_auto_c(): return car('v_auto_c', M('#8b8a80', .4, .5, wear=.9, layer='paint'), van=True)
def v_auto_d(): return car('v_auto_d', M('#2b2622', .9, .3, wear=1.4, col2='#5a3420', layer='rust'), burnt=True, crash=8)
def v_tram():
    """derailed tram car, 9 m along X"""
    m = P('v_tram', ao=1.); c = M('#b5442e', .4, .3, wear=1., layer='paint', t=.8); i = M('#c9bfa2', .5, .2, wear=1., layer='paint', t=.8); m.box((0, 0, .85), (9, 2.3, .9), c, bevel=.1, seg=3); m.box((0, 0, 2.6), (8.9, 2.24, .5), i, bevel=.12, seg=3); m.box((0, 0, 1.84), (8.7, 2.12, 1.1), DARKG, bevel=.05); [m.box((x, y, 1.84), (.13, .05, 1.14), i, bevel=.01) for x in np.linspace(-4.3, 4.3, 9) for y in (-1.09, 1.09)]; [m.box((x, -1.085, 1.84), (.92, .02, .95), LITW, bevel=.002) for x in (-2.7, .55, 2.7)]
    [m.box((x, -1.17, 1.35), (1.0, .06, 2.0), FRAME, bevel=.02) for x in (-1.6, 3.75)]; [m.box((x+s*.24, -1.21, 1.45), (.4, .02, 1.6), DARKG, bevel=.01) for x in (-1.6, 3.75) for s in (-1, 1)]; m.box((0, 0, 2.95), (6, 1.2, .22), IRON, bevel=.04); m.tube([(-1, 0, 3.0), (.2, 0, 3.7), (-.8, 0, 4.2)], [.03]*3, IRON, sides=6, smooth=0); m.box((-.8, 0, 4.22), (.08, 1.5, .05), INOXD, bevel=.01); [m.cyl((x, y, .34), .34, .12, IRON, rot=(PI/2, 0, 0), sides=20) for x in (-3, -2, 2, 3) for y in (-.8, .8)]; m.box((-4.48, 0, 2.55), (.06, 1.3, .28), ORNG, bevel=.01); [m.ball((-4.5, y, .85), .11, LITC, seg=10) for y in (-.7, .7)]; m.box((0, -1.17, .8), (8.4, .02, .1), i, bevel=.002); return m.build()
def v_halt():
    """stop with shelter: the network of the district"""
    m = P('v_halt', ao=.8); m.cyl((-1.1, 0, 1.5), .04, 3.0, IRON, sides=10); m.cyl((-1.1, 0, 3.05), .34, .08, M('#c9a21c', .4, .2, layer='paint'), rot=(PI/2, 0, 0), sides=26); m.cyl((-1.1, -.045, 3.05), .25, .02, GRNN, rot=(PI/2, 0, 0), sides=24, bevel=0); [m.box((-1.1+q, -.062, 3.05), (.06, .01, .3), BLK, bevel=0) for q in (-.09, .09)]; m.box((-1.1, -.062, 3.05), (.18, .01, .06), BLK, bevel=0)
    [m.cyl((x, .3, 1.2), .035, 2.4, INOXD, sides=8) for x in (-.7, 1.1)]; m.box((.2, .05, 2.45), (2.1, 1.0, .07), CASE, bevel=.02); m.box((.2, .32, 1.3), (1.7, .02, 1.7), DARKG, bevel=.004); m.box((.55, .29, 1.4), (.8, .03, 1.2), SCR[1], bevel=.004); m.box((-.2, .1, .46), (.9, .34, .05), OLDW, bevel=.01); m.box((.2, -.42, 2.41), (1.6, .05, .03), BLUE, bevel=.005); return m.build()
def v_ampel():
    m = P('v_ampel', ao=.4); m.cyl((0, 0, 1.6), .055, 3.2, IRON, sides=10); m.box((0, -.1, 2.7), (.3, .22, .9), BLK, bevel=.04); [m.cyl((0, -.22, 2.98-.28*i), .1, .03, (REDL, ORNG, BLK)[i], rot=(PI/2, 0, 0), sides=16, bevel=0) for i in range(3)]; [m.shell((0, -.25, 2.98-.28*i), (0, -.25, 2.99-.28*i), (.12, .1), (.12, .1), -80, 80, BLK, nu=6, nv=2) for i in range(3)]; m.box((0, 0, .1), (.3, .3, .2), CONC, bevel=.02); return m.build()
def v_muell():
    m = P('v_muell', ao=.7); m.box((0, 0, .62), (1.3, .75, .95), M('#2f4a3c', .5, .2, wear=1., layer='paint'), bevel=.05, top=(1.08, 1.1)); m.box((0, .02, 1.16), (1.45, .86, .09), BLK, bevel=.03, rot=(.09, 0, 0)); [m.cyl((x, y, .09), .09, .06, RUBBER, rot=(0, PI/2, 0), sides=12) for x in (-.5, .5) for y in (-.28, .28)]; m.blob([((.75, -.35, .2), (.3, .26, .22)), ((1.0, -.1, .16), (.24, .24, .18))], M('#1c1d20', .35, layer='rubber'), voxel=.05, ratio=.3, noise=.05); return m.build()
def v_baum():
    m = P('v_baum', ao=.7); b = M('#3c3129', .95, wear=.4, layer='wood', t=1.6); r = R(72); m.tube([(0, 0, 0), (.05, .02, 1.2), (-.04, .05, 2.3), (.1, 0, 3.2)], [.17, .13, .1, .05], b, sides=10, smooth=3, wr=.12)
    for k in range(9): z = 1.5+.2*k; a = k*2.4; l = r.uniform(.6, 1.2); p = (l*math.cos(a), l*math.sin(a), z+l*.75); m.tube([(0, .03, z), (p[0]*.5, p[1]*.5, z+l*.3), p], [.05, .032, .012], b, sides=6, smooth=2); [m.tube([(p[0]*.6, p[1]*.6, z+l*.38), (p[0]*.6+.4*math.cos(a+q), p[1]*.6+.4*math.sin(a+q), z+l*.38+.4)], [.018, .005], b, sides=5, smooth=1) for q in (-.8, .9)]
    m.box((0, 0, .03), (1.2, 1.2, .06), IRON, bevel=.01); m.box((0, 0, .05), (.9, .9, .06), M('#3a2c20', 1.), bevel=.01); return m.build()
def v_schutt():
    m = P('v_schutt', ao=.7); r = R(73); [m.box((r.normal(0, .55), r.normal(0, .45), r.uniform(.05, .35)), (r.uniform(.25, .7), r.uniform(.2, .5), r.uniform(.12, .3)), (CONC, STUC, STUC2)[i % 3], bevel=.03, rot=tuple(r.uniform(-.6, .6, 3))) for i in range(17)]; [m.tube([(r.uniform(-.6, .6), r.uniform(-.5, .5), .2), (r.uniform(-1, 1), r.uniform(-.8, .8), r.uniform(.6, 1.1))], [.014]*2, RUST, sides=5, smooth=0) for _ in range(6)]; return m.build()
def v_feuer():
    m = P('v_feuer', ao=.5); m.cyl((0, 0, .45), .3, .9, RUST, sides=20, bevel=.01); [m.torus((0, 0, z), .305, .02, RUST, sides=20, tsides=5) for z in (.1, .45, .86)]; m.ball((0, 0, .84), .25, glow('#ff7a1c', 6), scale=(1, 1, .4), seg=12); r = R(74); [m.tube([(r.uniform(-.1, .1), r.uniform(-.1, .1), .7), (r.uniform(-.25, .25), r.uniform(-.25, .25), 1.12)], [.03]*2, OLDW, sides=6, smooth=0) for _ in range(5)]; [m.box((.306*math.cos(a), .306*math.sin(a), .3), (.03, .06, .1), glow('#ff5a1c', 4), rot=(0, 0, a), bevel=0) for a in np.arange(6)]; return m.build()
def v_zelt():
    """shelter of the survivors: tarp over a frame, mattress, lamp"""
    m = P('v_zelt', ao=1.); t = M('#3f5a63', .85, wear=.4, col2='#2c4048', layer='fabric', t=1.6); [m.tube([(x, y, 0), (x, y*.2, 2.0)], [.035]*2, OLDW, sides=7, smooth=0) for x in (-1.3, 1.3) for y in (-1.1, 1.1)]; m.tube([(-1.4, 0, 2.02), (1.4, 0, 2.02)], [.035]*2, OLDW, sides=7, smooth=0); m.box((0, .6, 1.08), (2.9, .03, 2.3), t, bevel=.005, rot=(.52, 0, 0)); m.box((0, -.42, 1.72), (2.9, .03, 1.05), t, bevel=.005, rot=(-1.0, 0, 0)); m.blob([((-.3, .1, .16), (.85, .42, .14))], M('#7b7264', .95), voxel=.06, ratio=.3); m.box((.95, .2, .22), (.5, .5, .44), PLY, bevel=.01); m.ball((.95, .2, .58), .1, LITW, seg=10); m.blob([((-.8, .1, .34), (.2, .3, .1))], IVORY, voxel=.05, ratio=.3); return m.build()
def v_plakat():
    m = P('v_plakat', ao=.6); [m.box((x, 0, 1.4), (.14, .14, 2.8), IRON, bevel=.02) for x in (-1.3, 1.3)]; m.box((0, -.02, 2.7), (3.4, .2, 1.9), CASE, bevel=.04); m.box((0, -.13, 2.7), (3.16, .02, 1.66), SCR[6], bevel=.003); [m.tube([(x, -.1, 3.66), (x, -.6, 3.8)], [.02]*2, IRON, sides=6, smooth=0) for x in (-1, 0, 1)]; [m.box((x, -.6, 3.77), (.26, .14, .08), LITC, bevel=.01) for x in (-1, 0, 1)]; [m.box((x, 0, .1), (.5, .5, .2), CONC, bevel=.03) for x in (-1.3, 1.3)]; return m.build()
def v_hydrant():
    m = P('v_hydrant'); c = M('#a5352a', .5, .3, wear=1.1, layer='paint'); m.lathe((0, 0, 0), [(.2, 0), (.2, .06), (.13, .08), (.13, .55), (.17, .58), (.17, .63), (.12, .76), (.04, .82), (0, .82)], c, sides=18); [m.cyl((s*.16, 0, .45), .065, .12, c, rot=(0, PI/2, 0), sides=12) for s in (-1, 1)]; m.cyl((0, -.16, .42), .08, .1, INOXD, rot=(PI/2, 0, 0), sides=14); return m.build()
def v_tisch():
    """market stall of the survivors"""
    m = P('v_tisch', ao=.8); m.box((0, 0, .86), (2, .8, .06), PLY, bevel=.01); [m.box((x, y, .43), (.08, .08, .86), OLDW, bevel=.01) for x in (-.9, .9) for y in (-.32, .32)]; [m.cyl((x, .36, 1.6), .03, 1.6, OLDW, sides=7) for x in (-.95, .95)]; m.box((0, .0, 2.36), (2.3, 1.2, .04), REDP2, bevel=.008, rot=(.2, 0, 0)); r = R(75); [m.box((-.8+.2*i, r.uniform(-.2, .15), .89+.08), (.14, .16, r.uniform(.1, .24)), (IVORY, BLK, STUC2, BRASS, CASE)[i % 5], bevel=.015, rot=(0, 0, r.uniform(-.5, .5))) for i in range(9)]; m.tube([(-.95, .3, 2.25), (0, .2, 2.08), (.95, .3, 2.25)], [.008]*3, RUBBER, sides=5, smooth=3); [m.ball((x, .22, 2.12+.12*abs(x)), .035, LITW, seg=8) for x in (-.7, -.35, 0, .35, .7)]; return m.build()
def v_fund():
    """a find: small case with a blinking recorder"""
    m = P('v_fund', ao=.4); m.box((0, 0, .1), (.42, .3, .18), CASE, bevel=.025); m.box((0, .12, .3), (.42, .04, .28), CASE, bevel=.015, rot=(-.2, 0, 0)); [m.cyl((x, 0, .2), .07, .02, BRASS, sides=16) for x in (-.1, .1)]; m.box((0, -.12, .2), (.2, .04, .02), BLUE, bevel=.003); m.ball((.17, -.1, .21), .018, REDL, seg=7); return m.build()
def v_schacht():
    """manhole and road marks"""
    m = Model('v_schacht', None, ground=False, aodist=.2); m.cyl((0, 0, .008), .36, .016, IRON, sides=26, bevel=.004); [m.box((.0, -.24+.08*i, .018), (.48-abs(-3+i)*.1, .025, .006), INOXD, bevel=0) for i in range(7)]; return m.build()
def v_blatt():
    m = Model('v_blatt', None, ground=False, aodist=.1); r = R(76); [m.box((r.uniform(-.9, .9), r.uniform(-.9, .9), .006), (r.uniform(.14, .3), r.uniform(.1, .22), .003), (IVORY, STUC2, OLDW)[i % 3], rot=(r.uniform(-.06, .06), r.uniform(-.06, .06), r.uniform(0, 6)), bevel=0) for i in range(9)]; [m.cyl((r.uniform(-.8, .8), r.uniform(-.8, .8), .035), .032, .11, (INOXD, REDP2)[i % 2], rot=(PI/2, 0, r.uniform(0, 6)), sides=8, bevel=0) for i in range(3)]; return m.build()
CITY = [fa_win, fa_lit, fa_balk, fa_shop, fa_door, fa_pipe, fb_win, fb_lit, fb_shop, fb_door, fb_sign, d_kante, d_klima, d_kamin, d_antenne, d_tank, d_licht]
STREETP = [v_lampe, v_auto_a, v_auto_b, v_auto_c, v_auto_d, v_halt, v_ampel, v_muell, v_schutt, v_feuer, v_zelt, v_plakat, v_hydrant, v_tisch, v_fund, v_schacht, v_blatt, v_baum]
# ---------- harbour
def cont(n, c, y=0, open_=False):
    m = P(n, ao=.8); m.box((0, 0, 1.3), (6, 2.4, 2.5), c, bevel=.03); [m.box((-2.85+.3*i, s*1.215, 1.3), (.14, .05, 2.2), c, bevel=.015, seg=1) for i in range(20) for s in (-1, 1)]; [m.box((x, y, 1.3), (.16, .16, 2.6), c, bevel=.015) for x in (-2.95, 2.95) for y in (-1.15, 1.15)]; [m.box((3.02, s*.56, 1.3), (.04, 1.05, 2.3), c, bevel=.01) for s in (-1, 1)]; [m.cyl((3.07, s*q, 1.3), .025, 2.3, INOXD, sides=7, bevel=0) for s in (-1, 1) for q in (.25, .85)]; [m.box((3.09, s*.55, 1.1), (.04, .4, .05), IRON, bevel=.008) for s in (-1, 1)]; m.box((-.4, -1.25, 1.75), (2.6, .012, .6), IVORY, bevel=0); m.box((-.4, -1.258, 1.75), (2.2, .01, .16), BLK, bevel=0); return m.build()
def h_cont_a(): return cont('h_cont_a', M('#a04a24', .55, .4, wear=1.3, col2='#6a3420', layer='rust', t=.8))
def h_cont_b(): return cont('h_cont_b', M('#2f5a66', .55, .4, wear=1.3, col2='#24424a', layer='rust', t=.8))
def h_cont_c(): return cont('h_cont_c', M('#b08a2c', .55, .4, wear=1.3, col2='#6d5524', layer='rust', t=.8))
def h_kran():
    """leg of a gantry crane with a hanging hook"""
    m = P('h_kran', ao=1.); c = M('#b5641f', .5, .4, wear=1.2, col2='#7a4218', layer='rust', t=.8); [m.box((x, 0, 2.6), (.4, .5, 5.2), c, bevel=.03, rot=(0, -x*.05, 0)) for x in (-1.6, 1.6)]; [m.tube([(-1.6*s, 0, z), (1.5*s, 0, z+1.5)], [.07]*2, c, sides=6, smooth=0) for z in (.8, 2.5) for s in (-1, 1)]; m.box((0, 0, 5.3), (4.2, .8, .5), c, bevel=.04); m.box((0, -.5, 5.0), (1.1, .9, .8), CASE, bevel=.05); m.box((0, -.96, 5.0), (.9, .02, .5), LITW, bevel=.004); [m.box((x, 0, .2), (.8, 1.1, .4), IRON, bevel=.05) for x in (-1.6, 1.6)]; [m.cyl((x, y, .18), .18, .2, IRON, rot=(0, PI/2, 0), sides=16) for x in (-1.6, 1.6) for y in (-.35, .35)]; [m.tube([(.9+q, .1, 5.0), (.9+q, .1, 2.6)], [.012]*2, IRON, sides=5, smooth=0) for q in (-.06, .06)]; m.box((.9, .1, 2.5), (.3, .2, .3), M('#c79a22', .5, .2, wear=1.1, layer='paint'), bevel=.03); m.torus((.9, .1, 2.2), .13, .035, INOXD, rot=(PI/2, 0, 0), sides=14, tsides=6, arc=.75); [m.box((x, -.27, 1.4), (.42, .02, .3), REDL, bevel=.004) for x in (-1.6, 1.6)]; return m.build()
def h_poller():
    m = P('h_poller'); m.lathe((0, 0, 0), [(.3, 0), (.3, .06), (.16, .12), (.14, .4), (.26, .48), (.26, .58), (.1, .66), (0, .66)], IRON, sides=20); [m.torus((0, 0, .2+.06*i), .19, .035, OLDW, sides=20, tsides=6) for i in range(3)]; return m.build()
def h_boot():
    m = P('h_boot', ao=.8); c = M('#7a8a86', .5, .2, wear=1.2, col2='#4d2c22', layer='rust', t=.8); m.tube([(-2.4, 0, .75), (-1.6, 0, .55), (0, 0, .5), (1.6, 0, .5), (2.2, 0, .55)], [(.06, .2), (.62, .4), (.92, .5), (.85, .48), (.7, .42)], c, sides=18, smooth=4); m.box((0, 0, .98), (3.8, 1.3, .06), OLDW, bevel=.01); m.box((.9, 0, 1.45), (1.2, 1.1, .95), IVORY, bevel=.05); [m.box((.9, s*.56, 1.6), (.9, .02, .4), DARKG, bevel=.004) for s in (-1, 1)]; m.box((.29, 0, 1.6), (.02, .8, .4), LITW, bevel=.004); m.cyl((.9, 0, 2.5), .03, 1.2, IRON, sides=7); return m.build()
def h_netz():
    m = P('h_netz'); m.blob([((0, 0, .15), (.7, .55, .2)), ((.3, .1, .3), (.35, .3, .18))], M('#3e5a4a', .95, layer='hexmesh', t=4), voxel=.07, ratio=.3, noise=.12); [m.ball((x, y, z), .1, ORNG2, seg=10) for x, y, z in ((-.5, -.3, .3), (.2, -.4, .25), (.5, .3, .35), (-.1, .3, .4))]; return m.build()
ORNG2 = M('#c9581c', .5, wear=.6, layer='paint')
def h_palette():
    m = P('h_palette', ao=.6); [m.box((-.5+.2*i, 0, .14+.16*k), (.14, 1.0, .025), PLY, bevel=.004) for i in range(6) for k in range(2)]; [m.box((0, y, .07+.16*k), (1.14, .09, .09), OLDW, bevel=.008) for y in (-.42, 0, .42) for k in range(2)]; r = R(77); [m.blob([((x, y, .5), (.28, .22, .14))], M('#8a7a5a', .95, layer='fabric'), voxel=.05, ratio=.3) for x, y in ((-.28, -.2), (.28, -.18), (-.25, .24), (.3, .22))]; m.blob([((0, 0, .72), (.3, .24, .13))], M('#8a7a5a', .95, layer='fabric'), voxel=.05, ratio=.3); return m.build()
def h_leuchte():
    """harbour beacon"""
    m = P('h_leuchte', ao=.6); m.lathe((0, 0, 0), [(.75, 0), (.75, .3), (.5, .5), (.42, 2.9), (.55, 3.0), (.55, 3.1), (0, 3.1)], M('#a83a2a', .5, .2, wear=1.1, layer='paint'), sides=24); [m.cyl((0, 0, z), .485-.02*k, .34, IVORY, sides=24, bevel=.004) for k, z in enumerate((1.1, 2.1))]; m.cyl((0, 0, 3.4), .3, .5, glow('#ffd28a', 6), sides=18, bevel=.03); m.lathe((0, 0, 3.66), [(.42, 0), (.2, .25), (0, .32)], IRON, sides=20); [m.tube([(.36*math.cos(a), .36*math.sin(a), 3.1), (.36*math.cos(a), .36*math.sin(a), 3.68)], [.015]*2, IRON, sides=5, smooth=0) for a in np.arange(6)*PI/3]; return m.build()
# ---------- suburb under a false sun
def haus(n, w, roof, door):
    m = P(n, ao=1.2); H = 2.9; S = 7.6; r = M(roof, .85, wear=.7, layer='concrete', t=1.8); wd = M(w, .8, wear=.5, layer='concrete', t=.8); tr = M('#e6dfd0', .6, wear=.8, layer='paint'); m.box((0, 0, H/2), (S, S, H), wd, bevel=.02); m.box((0, 0, .12), (S+.2, S+.2, .24), CONC, bevel=.02)
    for s in (-1, 1): m.box((s*2.05, 0, H+1.22), (4.9, S+.9, .14), r, bevel=.02, rot=(0, s*.52, 0))
    for y in (-S/2, S/2):
        bm = bmesh.new(); v = [bm.verts.new(p) for p in ((-S/2, y, H), (S/2, y, H), (0, y, H+2.1), (-S/2, y+.12*(1 if y < 0 else -1), H), (S/2, y+.12*(1 if y < 0 else -1), H), (0, y+.12*(1 if y < 0 else -1), H+2.1))]; [bm.faces.new(q) for q in ((v[0], v[1], v[2]), (v[5], v[4], v[3]), (v[0], v[2], v[5], v[3]), (v[1], v[4], v[5], v[2]))]; m.add(bm, wd)
    y = -S/2; m.box((.0, y-.03, 1.1), (1.1, .1, 2.2), tr, bevel=.02); m.box((0, y-.08, 1.05), (.9, .06, 2.0), M(door, .5, wear=.7, layer='paint'), bevel=.02); m.box((0, y-.6, .12), (2.2, 1.2, .24), CONC, bevel=.02); [m.cyl((x, y-1.05, 1.3), .07, 2.3, tr, sides=12) for x in (-.95, .95)]; m.box((0, y-.6, 2.5), (2.5, 1.4, .1), r, bevel=.02)
    for x in (-2.4, 2.4): m.box((x, y-.02, 1.6), (1.5, .1, 1.3), tr, bevel=.02); m.box((x, y-.06, 1.6), (1.3, .04, 1.1), LITW if x < 0 else DARKG, bevel=.004); m.box((x, y-.09, 1.6), (.05, .04, 1.1), tr, bevel=.004); m.box((x, y-.2, .9), (1.5, .32, .24), OLDW, bevel=.02); m.blob([((x, y-.2, 1.08), (.7, .17, .13))], M('#4a6a34', .9), voxel=.07, ratio=.3)
    for yy in (-1.9, 1.9): m.box((S/2+.02, yy, 1.6), (.1, 1.6, 1.3), tr, bevel=.02); m.box((S/2+.06, yy, 1.6), (.04, 1.4, 1.1), DARKG if yy > 0 else LITW, bevel=.004); m.box((S/2+.09, yy, 1.6), (.04, .05, 1.1), tr, bevel=.004)
    m.box((1.5, 1.6, H+2.0), (.7, .7, 1.8), M('#7a4a38', .9, wear=.6, layer='concrete', t=2), bevel=.02); m.lathe((-1.9, y+.6, H+1.7), [(.4, 0), (.3, .09), (.1, .15), (0, .16)], IVORY, rot=(PI/2-.5, 0, .3), sides=20); return m.build()
def s_haus_a(): return haus('s_haus_a', '#d9c39a', '#7a3a2c', '#3a6a7a')
def s_haus_b(): return haus('s_haus_b', '#a9c0c4', '#4a4f58', '#a5402f')
def s_haus_c(): return haus('s_haus_c', '#d6a99a', '#5a4438', '#d8b04a')
def s_zaun():
    m = P('s_zaun', ao=.4); w = M('#e2dccd', .6, wear=.9, layer='paint'); [m.box((-.9+.2*i, 0, .48), (.12, .03, .92), w, bevel=.008, top=(.6, 1)) for i in range(10)]; [m.box((0, .03, z), (2, .04, .08), w, bevel=.006) for z in (.28, .7)]; return m.build()
def s_hecke():
    m = P('s_hecke', ao=.6); m.blob([((x, 0, .5), (.42, .36, .5)) for x in (-.75, -.25, .25, .75)], M('#4b6a35', .95, col2='#2c4322', layer='fabric', t=5), voxel=.09, ratio=.4, noise=.16, smooth=2); return m.build()
def s_baum():
    m = P('s_baum', ao=1.); b = M('#5a4634', .95, layer='wood', t=1.6); m.tube([(0, 0, 0), (.05, 0, 1.0), (0, .04, 2.2)], [.16, .12, .08], b, sides=10, smooth=3); r = R(78); m.blob([((r.normal(0, .55), r.normal(0, .55), 2.7+r.uniform(-.5, .8)), r.uniform(.5, .8)) for _ in range(9)], M('#5d7d3c', .95, col2='#3a5628', layer='fabric', t=5), voxel=.13, ratio=.4, noise=.35, smooth=2); [m.ball((1.05*math.cos(a), 1.05*math.sin(a), 2.5+.3*math.sin(a*3)), .07, REDP2, seg=8) for a in np.arange(9)*.7]; return m.build()
def s_grill():
    m = P('s_grill'); [m.tube([(.26*math.cos(a), .26*math.sin(a), .75), (.36*math.cos(a), .36*math.sin(a), 0)], [.018]*2, INOXD, sides=6, smooth=0) for a in (.5, 2.6, 4.7)]; m.ball((0, 0, .84), .34, M('#9c2f24', .3, .4, layer='paint'), scale=(1, 1, .62), seg=20); m.cyl((0, 0, .86), .33, .02, glow('#ff6a1c', 3), sides=20, bevel=0); m.ball((.42, 0, 1.02), .33, M('#9c2f24', .3, .4, layer='paint'), scale=(1, 1, .5), rot=(0, 1.1, 0), seg=18, cut=0); return m.build()
def s_schaukel():
    m = P('s_schaukel', ao=.6); [m.tube([(x, y, 0), (x, 0, 2.2)], [.04]*2, M('#3a6a7a', .5, .3, wear=1., layer='paint'), sides=8, smooth=0) for x in (-1.2, 1.2) for y in (-.7, .7)]; m.tube([(-1.3, 0, 2.2), (1.3, 0, 2.2)], [.045]*2, M('#3a6a7a', .5, .3, wear=1., layer='paint'), sides=8, smooth=0); [(m.box((x, .02+o, .55), (.45, .2, .04), OLDW, bevel=.01), [m.tube([(x+s*.2, o, .56), (x+s*.2, 0, 2.2)], [.01]*2, INOXD, sides=5, smooth=0) for s in (-1, 1)]) for x, o in ((-.55, .15), (.55, -.3))]; return m.build()
def s_post():
    m = P('s_post'); m.box((0, 0, .5), (.09, .09, 1.0), OLDW, bevel=.01); m.box((0, 0, 1.1), (.24, .46, .26), M('#c9402f', .4, .3, wear=1., layer='paint'), bevel=.05); m.box((.14, .12, 1.22), (.02, .05, .2), BRASS, bevel=.004); return m.build()
def s_lampe():
    m = P('s_lampe', ao=.4); w = M('#2f3a36', .5, .4, wear=.9, layer='paint'); m.lathe((0, 0, 0), [(.14, 0), (.14, .2), (.05, .4), (.04, 2.6), (.12, 2.7), (0, 2.7)], w, sides=14); m.lathe((0, 0, 2.7), [(.1, 0), (.17, .35), (0, .35)], LITW, sides=12); m.lathe((0, 0, 3.05), [(.24, 0), (.1, .16), (0, .2)], w, sides=14); return m.build()
def s_pool():
    m = P('s_pool', ao=.6); m.cyl((0, 0, .32), 1.35, .64, M('#5a9ab0', .5, wear=.6, layer='rubber'), sides=30, bevel=.06); m.cyl((0, 0, .62), 1.22, .04, M('#2f7f96', .05, .1, emis=.12, wear=0, layer='plain'), sides=30, bevel=0); [m.torus((0, 0, z), 1.35, .07, M('#d8d2c4', .5, wear=.6, layer='rubber'), sides=30, tsides=7) for z in (.12, .62)]; m.torus((.4, -.3, .68), .26, .09, M('#d8902c', .5, layer='rubber'), sides=18, tsides=8); return m.build()
def s_auto(): return car('s_auto', M('#c7b56a', .3, .4, wear=.6, layer='paint'))
def s_gras():
    m = Model('s_gras', None, ground=False, aodist=.2); r = R(79); g = M('#6a8a3c', .95, col2='#3a5628', layer='fabric', t=4)
    for i in range(46): x, y = r.uniform(-.9, .9, 2); a = r.uniform(0, 6); h = r.uniform(.12, .34); m.tube([(x, y, 0), (x+.05*math.cos(a), y+.05*math.sin(a), h*.6), (x+.13*math.cos(a), y+.13*math.sin(a), h)], [.014, .01, .003], g, sides=4, smooth=0)
    [m.ball((r.uniform(-.8, .8), r.uniform(-.8, .8), r.uniform(.16, .28)), .03, (IVORY, BRASS)[i % 2], seg=6) for i in range(5)]; return m.build()
# ---------- forecourt of the tower
def t_schuessel():
    m = P('t_schuessel', ao=1.2); m.lathe((0, 0, 0), [(1.1, 0), (1.1, .3), (.5, .5), (.34, 1.5), (0, 1.5)], CONC, sides=24); m.box((0, .1, 1.8), (.9, .7, .7), CASE, bevel=.06); prof = [(0, 0), (.6, .04), (1.2, .17), (1.8, .42), (2.05, .56), (2.08, .62), (1.8, .5), (1.2, .25), (.6, .1), (0, .07)]; m.lathe((0, -.55, 2.5), prof, IVORY, rot=(PI/2-.75, 0, 0), sides=36); [m.tube([(1.7*math.cos(a), -.55-.3-1.2*math.sin(a)*.68, 2.75+1.16*math.sin(a)), (0, -1.75, 3.65)], [.03]*2, INOXD, sides=6, smooth=0) for a in (.5, 2.6, 4.7)]; m.ball((0, -1.75, 3.65), .16, VIOL, seg=12); m.box((.5, -.3, 1.1), (.3, .1, .5), IRON, bevel=.02); return m.build()
def t_mast():
    m = P('t_mast', ao=.8); c = M('#a83a2a', .5, .4, wear=1.1, layer='paint'); [m.tube([(x, y, 0), (x*.5, y*.5, 6)], [.05]*2, c, sides=6, smooth=0) for x in (-.6, .6) for y in (-.6, .6)]
    for k in range(6): z = k*1.0; q = .6-.05*k; w = IVORY if k % 2 else c; [m.tube([(a[0]*q, a[1]*q, z), (b[0]*q*.93, b[1]*q*.93, z+1)], [.025]*2, w, sides=5, smooth=0) for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1)))]
    m.cyl((0, 0, 6.6), .05, 1.4, INOXD, sides=8); m.ball((0, 0, 7.35), .1, REDL, seg=10); [m.lathe((.42*math.cos(a), .42*math.sin(a), 4.6), [(.3, 0), (.26, .12), (0, .16)], IVORY, rot=(PI/2, 0, a+PI/2), sides=18) for a in (4.7, .3)]; m.box((0, 0, .1), (1.7, 1.7, .2), CONC, bevel=.03); return m.build()
def t_uewagen():
    """outside broadcast truck, 6 m along X"""
    m = P('t_uewagen', ao=1.); c = M('#23262e', .4, .4, wear=.9, layer='panel', t=1); m.box((.5, 0, 1.75), (4.8, 2.3, 2.3), c, bevel=.06, seg=3); m.box((-2.55, 0, 1.35), (1.3, 2.2, 1.7), M('#5a2a7a', .4, .4, wear=.8, layer='paint'), bevel=.16, seg=3); m.box((-3.17, 0, 1.75), (.05, 1.9, .7), DARKG, bevel=.02, rot=(0, .14, 0)); m.box((.5, -1.17, 1.8), (4.2, .03, 1.2), CASE, bevel=.01); [m.box((-1.1+1.08*i, -1.19, 1.95), (.96, .02, .7), SCR[(i*3+1) % 12], bevel=.003) for i in range(4)]; m.box((.5, -1.2, 1.2), (4.2, .02, .06), VIOL, bevel=.002); [m.cyl((x, y, .42), .42, .3, RUBBER, rot=(PI/2, 0, 0), sides=20, bevel=.04) for x in (-2.4, 1.2, 2.2) for y in (-.95, .95)]; m.box((0, 0, .6), (5.8, 1.9, .3), BLK, bevel=.03); m.lathe((1.4, -.1, 3.2), [(0, 0), (.4, .05), (.8, .22), (.82, .28), (.4, .12), (0, .06)], IVORY, rot=(PI/2-.9, 0, 0), sides=26); m.cyl((1.4, .2, 3.0), .09, .5, IRON, sides=10); [m.ball((-3.2, y, .95), .1, LITC, seg=9) for y in (-.8, .8)]; return m.build()
def t_schein():
    m = P('t_schein', ao=.7); m.box((0, 0, .18), (1.1, 1.1, .3), CASE, bevel=.04); [m.box((s*.5, 0, .8), (.09, .3, 1.1), IRON, bevel=.02) for s in (-1, 1)]; m.cyl((0, -.05, 1.15), .42, .7, BLK, rot=(PI/2-.9, 0, 0), sides=26, bevel=.04); m.lathe((0, -.27, 1.43), [(.4, 0), (.3, .05), (0, .08)], glow('#d8c8ff', 7), rot=(PI/2-.9, 0, 0), sides=26); m.tube([(.4, .4, .2), (.9, .6, .04), (1.3, .3, .03)], [.03]*3, RUBBER, sides=6, smooth=3); return m.build()
def t_traverse():
    m = P('t_traverse', ao=.6); [m.box((x, 0, 1.7), (.3, .3, 3.4), INOXD, bevel=.02) if 0 else [m.cyl((x+a*.14, b*.14, 1.7), .025, 3.4, INOX, sides=7, bevel=0) for a in (-1, 1) for b in (-1, 1)] for x in (-1.5, 1.5)]; [m.cyl((0, a*.14, 3.3+b*.14), .025, 3.3, INOX, rot=(0, PI/2, 0), sides=7, bevel=0) for a in (-1, 1) for b in (-1, 1)]; [m.tube([(x-.14, -.14, .3+.4*k), (x+.14, -.14, .7+.4*k)], [.012]*2, INOX, sides=5, smooth=0) for x in (-1.5, 1.5) for k in range(7)]; [m.tube([(-1.4+.4*k, -.14, 3.16), (-1.0+.4*k, -.14, 3.44)], [.012]*2, INOX, sides=5, smooth=0) for k in range(7)]; [(m.cyl((x, -.05, 2.95), .13, .3, BLK, rot=(.5, 0, 0), sides=14), m.cyl((x, -.13, 2.82), .11, .02, (VIOL, GRNN, PINK)[i], rot=(.5, 0, 0), sides=14, bevel=0)) for i, x in enumerate((-.9, 0, .9))]; [m.box((x, 0, .05), (.8, .8, .08), IRON, bevel=.02) for x in (-1.5, 1.5)]; return m.build()
def t_zaun():
    m = P('t_zaun', ao=.4); [m.cyl((x, 0, .9), .03, 1.8, INOXD, sides=8) for x in (-.97, .97)]; m.box((0, 0, .95), (1.9, .015, 1.6), M('#3a3f46', .5, .6, layer='hexmesh', t=5), bevel=0); [m.tube([(-.97, 0, z), (.97, 0, z)], [.02]*2, INOXD, sides=7, smooth=0) for z in (.14, 1.78)]; [m.box((x, 0, .05), (.2, .6, .1), CONC, bevel=.02) for x in (-.97, .97)]; m.box((.2, -.02, 1.1), (.7, .01, .42), M('#c79a22', .5, .2, wear=1., layer='paint'), bevel=0); return m.build()
def t_kabel():
    m = Model('t_kabel', None, ground=False, aodist=.2); [m.tube([(-1, -.2+.1*i, .03), (-.3, -.3+.14*i, .03), (.4, .25-.12*i, .03), (1, -.1+.1*i, .03)], [.028]*4, (RUBBER, BLK, M('#5a2a7a', .6, layer='rubber'))[i % 3], sides=6, smooth=4) for i in range(5)]; return m.build()
PACKS = {'city': CITY+STREETP, 'city7': [v_tram], 'city8': [fh_wall, fh_win, fh_gate, h_cont_a, h_cont_b, h_cont_c, h_kran, h_poller, h_boot, h_netz, h_palette, h_leuchte], 'city9': [s_haus_a, s_haus_b, s_haus_c, s_zaun, s_hecke, s_baum, s_grill, s_schaukel, s_post, s_lampe, s_pool, s_auto, s_gras], 'city10': [fk_wall, fk_vent, fk_gate, t_schuessel, t_mast, t_uewagen, t_schein, t_traverse, t_zaun, t_kabel]}
