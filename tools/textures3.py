"""Surfaces of the open districts (sets 7-10)."""
from textures import *
def lin(t, w): return 1-S(0, w, np.abs(t))
def crk(seed, n, w=.004, wob=.006): v, i = vor(seed, n); return 1-S(0, w, v[1]-v[0]+wob*np.abs(noise(seed+1, 6, 200, 1.)))
def s7_floor():
    """old asphalt: grit, tar seams, a patched trench"""
    f = fbm(701); p = noise(702, 120, 500, .2); g = noise(703, 60, 260, .5); c = crk(704, 9, .003)*S(-.2, .4, noise(705, 2, 9, 1.4)); pt = np.zeros((N, N)); ed = pt
    a = np.broadcast_to(C('#3b3d40'), (N, N, 3))*(1+.12*f+.2*p+.1*g)[..., None]; a = mix(a, C('#2a2b2e')*(1+.12*p[..., None]), pt*.8); a = mix(a, C('#111214'), np.clip(c+ed*.7, 0, 1)*.9); st = S(.86, 1., noise(707, 90, 400, .3)); a = mix(a, C('#77746c'), st*.35); save('s7_floor', a, p*.0011+g*.0008+pt*.0016-c*.004, .74-.05*p-.14*pt)
def s7_plate():
    """granite slabs with a strip of small setts"""
    v = yy*5; band = (np.floor(v) == 0); d, c, fu, fv = grid(2, 5, .5); d2, c2, _, _ = grid(20, 20, .5, .02*noise(711, 3, 20, 1.2)); e = np.where(band, S(.003, .01, d2), S(.002, .006, d)); r = np.where(band, rnd(71, c2), rnd(72, c)); f = fbm(712); p = noise(713, 100, 480, .3); gum = S(.93, .96, noise(714, 24, 60, .4))
    a = np.broadcast_to(C('#75736f'), (N, N, 3))*(1+.28*(r-.5)+.08*f+.16*p)[..., None]; a = mix(a, C('#1d1d1c'), (1-e)*.9); a = mix(a, C('#35322e'), S(.3, 1.1, noise(715, 2, 40, 1.2))*.5+gum*.4); save('s7_plate', a, e*.0045*(.7+.6*r)+p*.0005, .62+.1*p-.1*r)
def s7_wall():
    """plaster of a rented block, fallen off in places down to the brick"""
    d, c, fu, fv = grid(8, 26, .5); e = S(.0012, .0035, d); r = rnd(73, c); f = fbm(721); n = noise(722, 2, 40, 1.35); gone = S(.62, .66, n); rim = (1-S(0, .05, np.abs(n-.64))); st = streaks(723, 3); p = noise(724, 60, 420, .4); cr = crk(725, 6, .002, .01)*(1-gone)
    a = np.broadcast_to(C('#8c8273'), (N, N, 3))*(1+.12*f+.05*p)[..., None]; b = np.broadcast_to(C('#7a4231'), (N, N, 3))*(1+.4*(r-.5)+.1*f)[..., None]; b = mix(b, C('#77706a'), (1-e)*.8); a = mix(a, b, gone); a = mix(a, C('#5c554b'), rim*(1-gone)*.6); a = mix(a, C('#2c2822'), np.clip(st*.55+cr*.7, 0, 1)); a = mix(a, C('#4a463d'), S(.72, 1., yy)*.45); save('s7_wall', a, (1-gone)*.008+gone*e*.004+p*.0008-cr*.002, .86-.05*p)
def s7_conc():
    """glazed brick of a later wing"""
    d, c, fu, fv = grid(8, 24, .5); e = S(.001, .003, d); r = rnd(74, c); f = fbm(731); st = streaks(732, 3); a = np.broadcast_to(C('#5a332a'), (N, N, 3))*(1+.55*(r-.5)+.1*f)[..., None]; a = mix(a, C('#8a8378')*.8, (1-e)*.85); a = mix(a, C('#17120f'), st*.5); a = mix(a, C('#8f8a80'), S(.6, 1.2, noise(733, 3, 60, 1.2))*.3); save('s7_conc', a, e*.004+(r-.5)*.001, .5+.3*(1-e)+.2*st-.1*r)
def s7_pipes():
    """roofing felt in overlapping sheets"""
    d, c, fu, fv = grid(2, 1); s = lin(((xx*2) % 1)-.5, .03); f = fbm(741); p = noise(742, 90, 480, .2); w = S(.3, .9, noise(743, 2, 16, 1.4)); a = np.broadcast_to(C('#2f3133'), (N, N, 3))*(1+.15*f+.25*p+.2*(rnd(75, c)-.5))[..., None]; a = mix(a, C('#121314'), s*.8); a = mix(a, C('#4a4c4a'), w*.35); a = mix(a, C('#34402a'), S(.55, 1.1, noise(744, 3, 60, 1.1))*.5); save('s7_pipes', a, s*.004+p*.0012+f*.002, .82-.3*w)
def rails(h, a, me, ro):
    for y in (.141, .859):
        for y2, w, k in ((y, .018, 0.), (y+.03, .011, -.012)): m = 1-S(w, w+.003, np.abs(yy-y2)); a = mix(a, C('#8b8f94') if k == 0 else C('#0b0b0c'), m); h = h*(1-m)+m*(.008+k); me = np.maximum(me*(1-m), m*(k == 0)*.95); ro = ro*(1-m)+m*(.24 if k == 0 else .8)
    return h, a, me, ro
def s7_track():
    """setts between tram rails (rails along u)"""
    d, c, fu, fv = grid(16, 12, .5, .015*noise(751, 4, 24, 1.2)); e = S(.004, .013, d); r = rnd(76, c); f = fbm(752); p = noise(753, 80, 460, .3); a = np.broadcast_to(C('#5b5956'), (N, N, 3))*(1+.45*(r-.5)+.08*f+.1*p)[..., None]; a = mix(a, C('#17161a'), (1-e)*.92); h, a, me, ro = rails(e*.009*(.6+.6*r)+p*.0006, a, np.zeros((N, N)), .6-.12*r+.2*(1-e)); save('s7_track', a, h, ro, me)
def s8_floor():
    """quay concrete: poured fields, oil, tyre marks"""
    d, c, fu, fv = grid(1, 1); jt = 1-S(.004, .008, d); f = fbm(761); p = noise(762, 80, 480, .4); cr = crk(763, 7, .0025)*S(-.1, .5, noise(764, 2, 8, 1.3)); oil = S(.42, .9, noise(765, 2, 22, 1.5)); ty = np.maximum(lin(yy-.3-.03*np.sin(xx*6.283), .05), lin(yy-.72+.04*np.sin(xx*6.283+1), .04))*S(-.2, .5, noise(766, 4, 200, .6, .3, 1.)); ho = S(.8, .9, noise(767, 60, 300, .4))
    a = np.broadcast_to(C('#7c776d'), (N, N, 3))*(1+.14*f+.1*p)[..., None]; a = mix(a, C('#1b1917'), np.clip(jt+cr, 0, 1)*.85); a = mix(a, C('#26231f'), oil*.6); a = mix(a, C('#2b2a2a'), ty*.5); a = mix(a, C('#6a4224'), S(.6, 1.2, noise(768, 3, 80, 1.1))*.4); save('s8_floor', a, -jt*.006-cr*.004+p*.0007-ho*.0012+f*.001, .8-.4*oil+.05*p)
def s8_wall():
    """corrugated sheet, painted over many times"""
    pr = .5+.5*np.tanh(3*np.cos(xx*2*np.pi*12)); f = fbm(771); st = streaks(772, 4); ru = S(.25, .95, noise(773, 3, 90, 1.1)+(yy-.6)*.9); sh = (1-S(.002, .006, np.abs(yy-.5))); sc = np.zeros((N, N))
    for i in range(12): sc = np.maximum(sc, disc((i+.5)/12, .5, .005))
    a = np.broadcast_to(C('#46595c'), (N, N, 3))*(1+.1*f+.06*pr)[..., None]; a = mix(a, C('#7a3f1f')*(1+.4*noise(774, 20, 300, .6))[..., None], ru*.85); a = mix(a, C('#1c1714'), np.clip(st*.5+sh*.6, 0, 1)); save('s8_wall', a, pr*.016+sc*.004-sh*.002, .52+.35*ru, .45*(1-ru))
def s8_pipes():
    pr = .5+.5*np.tanh(4*np.cos(xx*2*np.pi*6)); f = fbm(781); ru = S(.1, .9, noise(782, 2, 70, 1.2)); a = np.broadcast_to(C('#4b5254'), (N, N, 3))*(1+.12*f+.1*pr)[..., None]; a = mix(a, C('#6b3b20'), ru*.8); a = mix(a, C('#14110f'), streaks(783, 3)*.4); save('s8_pipes', a, pr*.02, .55+.3*ru, .4*(1-ru))
def s9_floor():
    """fresh, far too clean asphalt with a centre line that starts nowhere"""
    f = fbm(791); p = noise(792, 120, 500, .2); a = np.broadcast_to(C('#6b6560'), (N, N, 3))*(1+.06*f+.14*p)[..., None]; c = crk(793, 5, .002)*S(0, .5, noise(794, 2, 9, 1.3)); a = mix(a, C('#33302e'), c*.8); save('s9_floor', a, p*.001-c*.003, .8-.04*p)
def s9_plate():
    d, c, fu, fv = grid(2, 2); e = S(.004, .01, d); r = rnd(77, c); f = fbm(796); p = noise(797, 80, 460, .4); gr = (1-e)*S(-.1, .5, noise(798, 6, 60, 1.)); a = np.broadcast_to(C('#a59b8a'), (N, N, 3))*(1+.1*(r-.5)+.08*f+.07*p)[..., None]; a = mix(a, C('#4a443a'), (1-e)*.8); a = mix(a, C('#5d7434'), gr*.9); save('s9_plate', a, e*.004+gr*.004+p*.0005, .82+.03*p)
def s9_track():
    """mown lawn, stripes included"""
    bl = np.zeros((N, N))
    for k in range(3): bl = np.maximum(bl, S(-.2, 1.6, noise(801+k, 60, 420, .15, 1.6-.6*k, .5+.6*k)))
    f = fbm(804); st = .5+.5*np.sign(np.sin(xx*2*np.pi)); dry = S(.5, 1.1, noise(805, 2, 30, 1.2)); da = S(.965, .98, noise(806, 26, 70, .3)); a = np.broadcast_to(C('#4f7430'), (N, N, 3))*(.5+.8*bl+.12*f+.14*st)[..., None]; a = mix(a, C('#a08c4a')*(.6+.6*bl)[..., None], dry*.5); a = mix(a, C('#e8dca0'), da*.9); save('s9_track', a, bl*.011+f*.003, .86-.08*bl)
def s10_floor():
    """forecourt slabs, cable ducts and worn stage marks"""
    d, c, fu, fv = grid(2, 2); e = S(.003, .008, d); r = rnd(78, c); f = fbm(811); p = noise(812, 90, 480, .3); du = (1-S(.03, .034, np.abs(yy-.25)))*1.; sl = du*(((xx*40) % 1) < .55); y = (np.abs(((xx+yy)*8) % 1-.5) < .25)*(np.abs(yy-.25) < .055)*(np.abs(yy-.25) > .034)*S(-.3, .3, noise(813, 6, 200, .8)); oil = S(.5, 1.1, noise(814, 2, 26, 1.3))
    a = np.broadcast_to(C('#54525a'), (N, N, 3))*(1+.16*(r-.5)+.1*f+.1*p)[..., None]; a = mix(a, C('#111116'), (1-e)*.9); a = mix(a, C('#6d6f76'), du); a = mix(a, C('#08080a'), sl*.9); a = mix(a, C('#b28a26'), y*.8); a = mix(a, C('#1f1d22'), oil*.5); save('s10_floor', a, e*.004-sl*.006+p*.0005, .7-.3*oil-.2*du, du*(1-sl)*.8)
def s10_wall():
    d, c, fu, fv = grid(2, 3); e = S(.004, .009, d); r = rnd(79, c); f = fbm(821); p = noise(822, 60, 460, .5); st = streaks(823, 3); th = np.zeros((N, N))
    for x in (.12, .38, .62, .88):
        for y in (.08, .25, .42, .58, .75, .92): th = np.maximum(th, disc(x, y, .008))
    bo = S(.7, .9, noise(824, 30, 200, .6)); a = np.broadcast_to(C('#5e5c64'), (N, N, 3))*(1+.12*(r-.5)+.14*f+.06*p)[..., None]; a = mix(a, C('#16151a'), np.clip((1-e)*.85+th*.9, 0, 1)); a = mix(a, C('#232128'), st*.6); save('s10_wall', a, e*.004-th*.006-bo*.0012+p*.0006, .82-.1*st)
SETS = {7: [s7_floor, s7_plate, s7_wall, s7_conc, s7_pipes, s7_track], 8: [s8_floor, s8_wall, s8_pipes], 9: [s9_floor, s9_plate, s9_track], 10: [s10_floor, s10_wall]}
