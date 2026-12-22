"""Surfaces for sets 2-5. Slots per set: floor, plate, wall, conc, pipes, track."""
from textures import *
def lin(t, w): return 1-S(0, w, np.abs(t))
def stain(a, seed, col='#1a1613', k=.6, lo=3): return mix(a, C(col), streaks(seed, lo)*k)
# ---------- 2 Kochshow: industrial kitchen
def s2_floor():
    d, c, fu, fv = grid(8, 8); e = S(.0022, .006, d); f = fbm(201); r = rnd(21, c); ch = ((np.floor(xx*8)+np.floor(yy*8)) % 2)[..., None]; a = np.where(ch > .5, C('#6d3a2c'), C('#76685a'))*(1+.22*(r-.5)+.1*f)[..., None]; miss = (rnd(22, c) > .965); wet = S(.1, .9, noise(202, 2, 18, 1.3)); gr = S(.3, 1.1, noise(203, 3, 60, 1.2))
    a = mix(a, C('#2b2622'), (1-e)*.92); a = mix(a, C('#3a2c1e'), gr*.55); a = mix(a, C('#4b4540'), miss*.8*e); save('s2_floor', a, e*.0045-miss*.004+f*.0007+(r-.5)*.0012, .42+.3*(1-e)-.24*wet+.12*gr+.05*f)
def s2_plate():
    d, c, fu, fv = grid(2, 2); e = S(.0025, .006, d); br = noise(204, 4, 500, .25, .05, 1.); f = fbm(205); s = scratches(206, 240); s2 = scratches(207, 60, (.05, .3), 2); den = noise(208, 2, 9, 1.4); h = np.zeros((N, N))
    for x in (.06, .44, .56, .94):
        for y in (.06, .44, .56, .94): h = np.maximum(h, disc(x, y, .009))
    a = np.broadcast_to(C('#8f9394'), (N, N, 3))*(1+.05*br+.05*f+.12*s)[..., None]; a = mix(a, C('#3a2e22'), S(.5, 1.2, noise(209, 3, 80, 1.2))*.6); a = mix(a, C('#1a1a1a'), (1-e)*.9); save('s2_plate', a, e*.004+h*.004+den*.0012-s*.0004-s2*.0005, .3+.08*br+.16*s+.2*S(.5, 1.2, noise(209, 3, 80, 1.2)), .92*e)
def s2_wall():
    d, c, fu, fv = grid(12, 12); e = S(.0012, .0036, d); r = rnd(23, c); f = fbm(210); st = streaks(211, 3); miss = rnd(24, c) > .955; crk = (rnd(25, c) > .9)*(1-S(0, .003, np.abs(noise(212, 3, 60, 1.2))*.03)); band = (np.abs(yy-.46) < .042); base = np.where(band[..., None], C('#a3441f'), C('#b9b6a8')); a = base*(1+.12*(r-.5)+.04*f)[..., None]
    a = mix(a, C('#57503f'), (1-e)*.85); a = mix(a, C('#6a6458')*.9, miss*.9); a = mix(a, C('#2a1f12'), np.clip(st*.7+crk*.6, 0, 1)); a = mix(a, C('#5a3412'), S(.5, 1.1, noise(213, 3, 70, 1.1, 1., 6.))*.6); save('s2_wall', a, e*.004-miss*.005-crk*.0015+(r-.5)*.0008, .16+.45*(1-e)+.45*miss+.4*st)
def s2_conc():
    d, c, fu, fv = grid(2, 1); e = S(.004, .012, d); rib = .5+.5*np.cos(xx*2*np.pi*16); f = fbm(214); st = streaks(215, 3); fr = S(-.2, 1., noise(216, 3, 120, 1.1)+(yy-.55)*1.6); a = np.broadcast_to(C('#9aa2a3'), (N, N, 3))*(1+.05*f+.06*rib)[..., None]; a = mix(a, C('#26292b'), (1-e)*.9); a = mix(a, C('#4a3a2a'), st*.5); a = mix(a, C('#cfdfe6'), fr*.55); save('s2_conc', a, e*.006+rib*.002+fr*noise(217, 60, 400, .5)*.0009, .36+.3*fr+.25*st, .55*(1-fr)*e)
def s2_pipes():
    h = np.zeros((N, N)); a = np.broadcast_to(C('#4a4d4e'), (N, N, 3)).copy(); f = fbm(218)
    for y0, w, col in ((.14, .085, '#a4a8a8'), (.36, .11, '#8f9595'), (.6, .06, '#8a4a26'), (.74, .04, '#a4a8a8'), (.87, .055, '#9b8f62')):
        t = np.clip(1-((yy-y0)/w)**2, 0, 1)**.5; seg = lin(((xx*2.+y0*3) % 1)-.5, .018)*(t > 0); h = np.maximum(h, t*w*.55+seg*.004*(t > 0)); m = (t > 0); a[m] = (C(col)*(1+.08*f+.0*t)[..., None])[m]; a = mix(a, C('#2b2b2a'), seg*.5)
    st = streaks(219); a = mix(a, C('#1c140c'), st*.6); save('s2_pipes', a, h, .34+.3*st+.06*f, .85*(1-st*.6)*(h > .001), 1.)
def s2_track():
    n = 14; u = (xx*n) % 1; v = (yy*n) % 1; bar = np.maximum(lin(u-.5, .16), lin(v-.5, .08)); f = fbm(220); ru = S(.2, 1., noise(221, 3, 120, 1.1)); a = np.broadcast_to(C('#0c0d0e'), (N, N, 3))*1.; a = mix(a, C('#82868a')*1., bar); a = mix(a, C('#4a2a16'), bar*ru*.7); save('s2_track', a, bar*.016+f*.0004, .4+.35*ru+.4*(1-bar), bar*(1-ru*.8))
# ---------- 3 Gartenschau: overgrown conservatory
def s3_floor():
    d, c, fu, fv = grid(3, 3); wob = .006*noise(301, 8, 90, 1.2); e = S(.005, .014, d+wob); r = rnd(31, c); f = fbm(302); p = noise(303, 60, 420, .4); v, i = vor(304, 26); crack = (1-S(0, .004, v[1]-v[0]+.004*np.abs(noise(305, 8, 200, 1.))))*(rnd(32, c) > .45); mo = S(.05, .8, noise(306, 3, 60, 1.2)+(1-S(0, .05, d))*1.2-.25); lf = S(.7, .8, noise(307, 14, 90, .8))
    a = np.broadcast_to(C('#77766d'), (N, N, 3))*(1+.22*(r-.5)+.1*f+.08*p)[..., None]; a = mix(a, C('#1c1d17'), np.clip(1-e+crack*.8, 0, 1)*.9); a = mix(a, C('#33451d')*(1+.35*p[..., None]), mo*.88); a = mix(a, C('#6a4a22'), lf*(1-mo)*.5); save('s3_floor', a, e*.007-crack*.004+mo*.004*(1+.7*p)+f*.0015+(r-.5)*.003, .7+.12*mo-.28*S(.2, 1., noise(308, 2, 14, 1.2)))
def s3_plate():
    v, i = vor(309, 1500); g = S(0, .012, v[1]-v[0]); r = rnd(33, i[0]); f = fbm(310); p = noise(311, 40, 400, .5); a = np.broadcast_to(C('#3c2c1f'), (N, N, 3))*(.6+.7*r+.18*f)[..., None]; a = mix(a, C('#8a6a44'), (r > .9)*g*.7); a = mix(a, C('#3f5a22'), S(.35, .9, noise(312, 4, 90, 1.))*.75); a = a*(.45+.55*g)[..., None]; save('s3_plate', a, g*.006*(.4+r)+f*.004+p*.0012, .86-.2*S(.3, 1., noise(313, 2, 16, 1.2)))
def s3_wall():
    d, c, fu, fv = grid(4, 10, .5); wob = .002*noise(314, 10, 200, 1.); e = S(.002, .007, d+wob); r = rnd(34, c); f = fbm(315); p = noise(316, 50, 400, .5); mo = S(.1, .9, noise(317, 3, 80, 1.15)+(yy-.62)*1.8); lv, li = vor(318, 700); leaf = S(.0, .018, lv[1]-lv[0]); iv = S(.35, .5, noise(319, 2, 26, 1.1, 1.3, .7)); a = np.broadcast_to(C('#7a4a38'), (N, N, 3))*(1+.4*(r-.5)+.12*f)[..., None]; a = mix(a, C('#6d675a'), (1-e)*.9); a = stain(a, 320, '#1c1a14', .6)
    a = mix(a, C('#354a1e')*(1+.3*p[..., None]), mo*.8); a = mix(a, C('#2f5a26')*(.45+.95*rnd(35, li[0])[..., None])*(.4+.6*leaf[..., None]), iv*.96); save('s3_wall', a, e*.006*(1-iv)+iv*(.012+leaf*.01+.006*rnd(36, li[0]))+p*.0008, .8-.28*iv+.05*p)
def s3_conc():
    d, c, fu, fv = grid(2, 3); fr = 1-S(.016, .02, d); r = rnd(37, c); f = fbm(321); dirt = S(-.1, 1., noise(322, 2, 60, 1.2)+(1-S(0, .11, d))*.9); brk = rnd(38, c) > .82; a = np.broadcast_to(C('#1f3236'), (N, N, 3))*(1+.3*(r-.5)+.1*f)[..., None]; a = mix(a, C('#0a0e0e'), brk*.8); a = mix(a, C('#4e5a34'), dirt*.7*(1-fr)); a = mix(a, C('#c9c6b4')*(1+.06*f[..., None]), fr); a = mix(a, C('#5e3a1e'), fr*S(.2, .9, noise(323, 4, 120, 1.))*.8); save('s3_conc', a, fr*.012-brk*(1-fr)*.006+dirt*.0006, np.where(fr > .5, .55, .1+.55*dirt+.3*brk))
def s3_pipes():
    n1 = 1-np.abs(noise(324, 2, 12, 1.4, 1.6, .8)); n2 = 1-np.abs(noise(325, 3, 20, 1.3, .8, 1.5)); ro = np.maximum(S(.72, .98, n1), .75*S(.8, .98, n2)); f = fbm(326); p = noise(327, 40, 420, .5); a = np.broadcast_to(C('#2c281f'), (N, N, 3))*(1+.25*f)[..., None]; a = mix(a, C('#6d553a')*(1+.25*p[..., None]), ro); a = mix(a, C('#3a5222'), S(.2, .9, noise(328, 3, 90, 1.1))*.65*(1-ro*.5)); save('s3_pipes', a, ro*.028+p*.0014+f*.004, .84-.15*ro)
def s3_track():
    bl = np.zeros((N, N)); 
    for k in range(3): bl = np.maximum(bl, S(-.2, 1.6, noise(330+k, 60, 380, .15, 1.6-.6*k, .5+.6*k)))
    f = fbm(334); pt = S(.3, .9, noise(335, 2, 30, 1.2)); a = np.broadcast_to(C('#2c421a'), (N, N, 3))*(.45+1.1*bl+.2*f)[..., None]; a = mix(a, C('#7d7a3a'), bl*S(.2, 1., noise(336, 3, 60, 1.))*.5); a = mix(a, C('#33261a')*(1+.3*f[..., None]), pt*.85); save('s3_track', a, bl*.012*(1-pt*.8)+f*.004, .84-.1*bl)
# ---------- 4 Winterspecial: frozen department store
def s4_floor():
    d, c, fu, fv = grid(2, 2); e = S(.0012, .003, d); r = rnd(41, c); ve = 1-np.abs(noise(401, 2, 60, 1.5)+.6*noise(402, 1, 6, 1.4)); vein = S(.93, 1., ve); f = fbm(403); ch = ((np.floor(xx*2)+np.floor(yy*2)) % 2)[..., None]; a = np.where(ch > .5, C('#4d4b4c'), C('#a9a49b'))*(1+.08*(r-.5)+.1*f)[..., None]; a = mix(a, C('#d8d2c6'), vein*.45); fr = S(.15, 1., noise(404, 2, 60, 1.2)); ic = S(.4, .9, noise(405, 80, 420, .3))*fr; a = mix(a, C('#1e1e20'), (1-e)*.8); a = mix(a, C('#c3d5de'), fr*.62+ic*.2); save('s4_floor', a, e*.002+fr*.0022+ic*.0012, .13+.45*fr+.03*f+.2*(1-e))
def s4_plate():
    f = noise(406, 2, 14, 1.5); g = noise(407, 8, 120, 1.1); p = noise(408, 100, 460, .3); foot = np.zeros((N, N)); r = np.random.default_rng(9)
    for k in range(16): foot = np.maximum(foot, disc(r.random(), r.random(), .025, .02))
    a = np.broadcast_to(C('#c4d0d8'), (N, N, 3))*(1+.05*f+.05*g+.06*p)[..., None]; a = mix(a, C('#8ba0b2'), S(0, 1.4, -f)*.5+foot*.35); save('s4_plate', a, f*.02+g*.005+p*.0012-foot*.02, .62+.1*p-.1*S(.6, 1.2, p))
def s4_wall():
    sl = (yy*16) % 1; prof = np.sin(np.pi*sl)**.6; f = fbm(409); st = streaks(410, 3); de = noise(411, 2, 10, 1.4); fr = S(.2, 1.1, noise(412, 3, 100, 1.1)+(yy-.6)*1.4); a = np.broadcast_to(C('#56616a'), (N, N, 3))*(1+.06*f)[..., None]; a = mix(a, C('#14171a'), S(.82, 1., np.abs(sl-.5)*2)*.85); a = mix(a, C('#5a2f16'), S(.5, 1.2, noise(413, 4, 110, 1., 1., 4.))*.65); a = mix(a, C('#1c1c1c'), st*.4); a = mix(a, C('#cbdce5'), fr*.7); save('s4_wall', a, prof*.007+de*.002+fr*.001, .42+.25*fr+.2*st, .75*(1-fr))
def s4_conc():
    d, c, fu, fv = grid(2, 2, .5); e = S(.0016, .005, d); r = rnd(42, c); ve = 1-np.abs(noise(414, 2, 90, 1.4, 1., 1.7)); f = fbm(415); st = streaks(416, 3); a = np.broadcast_to(C('#5a4336'), (N, N, 3))*(1+.18*(r-.5)+.14*f)[..., None]; a = mix(a, C('#c9b190'), S(.94, 1., ve)*.6); a = mix(a, C('#a7874a'), (1-e)*.9); a = mix(a, C('#15110e'), st*.5); fr = S(.5, 1.2, noise(417, 3, 100, 1.1)+(yy-.55)*1.2); a = mix(a, C('#cfdde4'), fr*.65); save('s4_conc', a, e*.003+fr*.0015, .14+.5*fr+.35*st, (1-e)*.8)
def s4_pipes():
    d, c, fu, fv = grid(1, 1); fr = np.maximum(1-S(.02, .024, np.abs(xx-.5)), np.maximum(1-S(.03, .034, np.minimum(yy, 1-yy)), 1-S(.018, .022, np.minimum(xx, 1-xx)))); f = fbm(418); ice = S(.0, .9, noise(419, 3, 160, 1.1)+(1-S(0, .2, np.minimum(np.abs(xx-.5), np.minimum(xx, 1-xx)))) * 1.1-.3); cry = 1-np.abs(noise(420, 10, 260, .8)); a = np.broadcast_to(C('#131c24'), (N, N, 3))*(1+.15*f)[..., None]; a = mix(a, C('#bcd3de'), ice*(.45+.5*S(.7, 1., cry))*(1-fr)); a = mix(a, C('#a5854a')*(1+.08*f[..., None]), fr); save('s4_pipes', a, fr*.014+ice*cry*.0014, np.where(fr > .5, .3, .06+.5*ice), fr*.9)
def s4_track():
    f = noise(421, 2, 10, 1.4); v, i = vor(422, 16); w = np.abs(noise(423, 6, 160, 1.1)); cr = 1-S(0, .006, v[1]-v[0]+.005*w); v2, i2 = vor(424, 90); c2 = (1-S(0, .003, v2[1]-v2[0]+.004*w))*.5; bub = S(.75, .9, noise(425, 40, 200, .5)); sc = scratches(426, 160, (.05, .5)); a = np.broadcast_to(C('#54788c'), (N, N, 3))*(1+.18*f)[..., None]; a = mix(a, C('#dcebf2'), np.clip(cr*.8+c2+bub*.3+sc*.35, 0, 1)); save('s4_track', a, f*.002-cr*.002-sc*.0004, .06+.4*np.clip(cr+c2+sc*.5, 0, 1)+.1*bub)
# ---------- 5 Sendezentrale: alien broadcast tower
def s5_floor():
    d, c, fu, fv = grid(3, 3); e = S(.003, .006, d); r = rnd(51, c); f = fbm(501); s = scratches(502, 160, (.03, .3)); p = noise(503, 120, 480, .2); bo = np.zeros((N, N)); q = np.maximum(np.abs(fu-.5), np.abs(fv-.5)); cor = disc(0, 0, 0)*0
    for x in (.09, .91):
        for y in (.09, .91): cor = np.maximum(cor, 1-S(.02, .03, np.hypot(fu-x, fv-y)))
    a = np.broadcast_to(C('#3b3e44'), (N, N, 3))*(1+.22*(r-.5)+.08*f+.1*p)[..., None]; a = mix(a, C('#6a6e76'), s*.3); a = mix(a, C('#08090a'), np.clip((1-e)+cor*.7, 0, 1)); gr = S(.4, 1.1, noise(504, 2, 40, 1.2)); a = mix(a, C('#1f1a18'), gr*.4); save('s5_floor', a, e*.005-cor*.002+p*.0002, .24+.16*r+.2*s+.25*gr, .25*e)
def s5_plate():
    n = 24; u = (xx*n) % 1; v = (yy*n) % 1; ho = 1-S(.26, .34, np.hypot(u-.5, v-.5)); d, c, _, _ = grid(2, 2); e = S(.012, .018, d); ho = ho*S(.03, .04, d); f = fbm(505); s = scratches(506, 150); a = np.broadcast_to(C('#7a7e85'), (N, N, 3))*(1+.07*f+.12*s)[..., None]; a = mix(a, C('#050607'), ho*.96); a = mix(a, C('#101114'), (1-S(.002, .005, d))*.9); save('s5_plate', a, -ho*.01+(1-e)*.003, .34+.4*ho+.12*s, .9*(1-ho))
def s5_wall():
    d, c, fu, fv = grid(2, 16); e = S(.002, .005, d); r = rnd(52, c); f = fbm(507); vent = (r > .45)*(np.abs((fu*26) % 1-.5) < .28)*(np.abs(fv-.5) < .28)*(fu > .08)*(fu < .72); led = ((np.abs(fv-.5) < .16)*(fu > .8)*(((fu-.8)*30) % 1 < .5)*(fu < .97)); hd = (np.abs(fu-.5) > .46); a = np.broadcast_to(C('#34383e'), (N, N, 3))*(1+.35*(r-.5)+.06*f)[..., None]; a = mix(a, C('#060708'), np.clip(vent*.95+(1-e)*.9, 0, 1)); lc = np.where((rnd(53, c) > .5)[..., None], C('#49e0a0'), C('#e0483a')); a = mix(a, lc, led*.95*(rnd(54, (np.floor(xx*60)+60*np.floor(yy*16)).astype(int)) > .4)); a = mix(a, C('#80858c'), hd*.5); save('s5_wall', a, e*.006*(.4+r)-vent*.004, .4+.3*vent, .6*e)
def s5_conc():
    n = 4; u = (xx*n) % 1; v = (yy*n) % 1; al = ((np.floor(xx*n)+np.floor(yy*n)) % 2); w = np.where(al > .5, u, v); rd = np.abs(((w*5) % 1)-.5)*2; ed = np.minimum(np.minimum(u, 1-u), np.minimum(v, 1-v)); p = noise(508, 90, 460, .3); a = np.broadcast_to(C('#2b2c33'), (N, N, 3))*(.4+.75*rd+.12*p)[..., None]; a = mix(a, C('#050506'), (1-S(.01, .03, ed))*.9); save('s5_conc', a, rd*.02+p*.0008, .93+0*p)
def s5_pipes():
    h = np.zeros((N, N)); a = np.broadcast_to(C('#0f1012'), (N, N, 3)).copy(); r = np.random.default_rng(12); f = fbm(509); cs = ('#1d1f22', '#26282c', '#5a1f22', '#1c3b44', '#1d1f22', '#5f5a50')
    for k in range(46):
        x0 = r.random(); w = r.uniform(.008, .02); am = r.uniform(.004, .02); ph = r.random()*6.28; cx = x0+am*np.sin(yy*2*np.pi*r.integers(1, 3)+ph); dx = np.abs(((xx-cx+.5) % 1)-.5); t = np.clip(1-(dx/w)**2, 0, 1)**.5; hh = t*w*.9+r.uniform(0, .006)*(t > 0); m = hh > h; h = np.where(m, hh, h); a[m] = (C(cs[r.integers(6)])*(1+.1*f)[..., None])[m]
    for y in (.2, .7): b = 1-S(.012, .016, np.abs(yy-y)); a = mix(a, C('#8a8e94'), b); h = np.maximum(h, b*.022)
    save('s5_pipes', a, h, .55+.05*f, (1-S(.012, .016, np.minimum(np.abs(yy-.2), np.abs(yy-.7))))*.8)
def s5_track():
    d, c, fu, fv = grid(2, 2); e = S(.004, .009, d); f = fbm(510); s = scratches(511, 120, (.05, .4)); hexs = .5+.5*np.cos(xx*2*np.pi*32)*np.cos(yy*2*np.pi*32); a = np.broadcast_to(C('#1c2a33'), (N, N, 3))*(1+.1*f+.15*hexs)[..., None]; a = mix(a, C('#7b8288'), (1-e)*.8); a = mix(a, C('#5b6a72'), s*.25); save('s5_track', a, (1-e)*.004, .07+.2*s+.3*(1-e)+.05*f, (1-e)*.8)
# ---------- 6 Mediathek: tape archive
def s6_floor():
    """worn oak blocks laid in pairs, waxed where people walked"""
    n = 6; u = (xx*n) % 1; v = (yy*n) % 1; ix = np.floor(xx*n); iy = np.floor(yy*n); tn = ((ix+iy) % 2) > .5; p = np.where(tn, u, v); q = np.where(tn, v, u); k = np.floor(p*4); fp = (p*4) % 1; ed = np.minimum(np.minimum(fp, 1-fp)/4, np.minimum(q, 1-q)); e = S(.004, .014, ed); ci = (ix+n*iy)*4+k; r = rnd(61, ci.astype(int)); f = fbm(601); gn = noise(602, 4, 220, .7, .06, 1.); gn2 = noise(603, 4, 220, .7, 1., .06); g = np.where(tn, gn2, gn)
    a = np.broadcast_to(C('#5e4128'), (N, N, 3))*(1+.42*(r-.5)+.13*g+.06*f)[..., None]; a = mix(a, C('#0d0906'), (1-e)*.92); wear = S(.2, 1., noise(604, 2, 14, 1.3)); a = mix(a, C('#2c2219'), S(.45, 1.1, noise(605, 3, 60, 1.2))*.55); s = scratches(606, 120, (.04, .3)); a = mix(a, C('#8d6e4c'), s*.28); save('s6_floor', a, e*.004+g*.0004+(r-.5)*.0012-s*.0004, .5-.24*wear+.1*r+.2*(1-e)+.14*s)
def s6_plate():
    """long runner with a woven border"""
    f = fbm(607); w = .5+.5*np.cos(xx*2*np.pi*150)*np.cos(yy*2*np.pi*150); u = np.minimum(xx, 1-xx); bd = S(.1, .104, u)*(1-S(.13, .134, u)); dm = (np.abs(((xx*6) % 1)-.5)+np.abs(((yy*6) % 1)-.5)); dia = S(.2, .22, dm)*(1-S(.27, .29, dm))*S(.17, .175, u); a = np.broadcast_to(C('#4e1620'), (N, N, 3))*(.7+.4*w+.1*f)[..., None]; a = mix(a, C('#8f7442')*(.7+.4*w)[..., None], np.clip(bd+dia*.55, 0, 1)); a = mix(a, C('#1a1210'), S(.35, 1.1, noise(608, 2, 40, 1.2))*.6); save('s6_plate', a, w*.0022, .95+0*w)
def s6_wall():
    """archive shelves packed with labelled tape spines"""
    ny = 5; nx = 30; v = (yy*ny) % 1; iy = np.floor(yy*ny); r0 = rnd(62, iy.astype(int)); u0 = (xx+r0*.03); u = (u0*nx) % 1; ix = np.floor(u0*nx) % nx; ci = (ix+nx*iy).astype(int); r = rnd(63, ci); r2 = rnd(64, ci); hgt = .62+.24*r2; board = v > .92; miss = r < .07; v = np.where(board, v, .92-v); sp = S(.03, .08, np.minimum(u, 1-u))*(1-S(hgt-.01, hgt+.01, v))*(1-miss)*(1-board); cs = np.array([C(c) for c in ('#23262b', '#2f3338', '#5b2420', '#23424a', '#6d5a34', '#1b1c20', '#3a4432', '#7d7460')]); col = cs[(r*7.99).astype(int)]; f = fbm(609)
    a = np.broadcast_to(C('#070605'), (N, N, 3)).copy(); a = mix(a, col*(1+.12*f)[..., None], sp); lab = sp*(np.abs(v-hgt*.55) < hgt*.2)*(np.abs(u-.5) < .33); a = mix(a, C('#bcae8c')*(1+.12*(r2-.5))[..., None], lab*.92); ln = lab*(((v*70) % 1) < .32)*(rnd(65, (ci*7+np.floor(v*70)).astype(int)) > .35); a = mix(a, C('#2a2420'), ln*.8); a = mix(a, C('#4a3522')*(1+.2*noise(610, 3, 200, .7, .06, 1.))[..., None], board*1.); a = mix(a, C('#1b1511'), streaks(611, 3)*.35)
    save('s6_wall', a, np.where(board, .02, sp*(.011+.005*r2)), np.where(board, .5, .55+.25*lab), 0*sp)
def s6_conc():
    """pleated velvet"""
    n = 14; ph = xx*n+.12*np.sin(yy*2*np.pi*1)+.06*np.sin(yy*2*np.pi*3); w = .5+.5*np.cos(ph*2*np.pi); f = fbm(612); th = noise(613, 60, 460, .4, .3, 1.); a = np.broadcast_to(C('#5b1420'), (N, N, 3))*(.25+.95*w**1.4+.06*f+.05*th)[..., None]; hem = (yy > .955); a = mix(a, C('#8f7442')*(.4+.7*w)[..., None], hem*.9); save('s6_conc', a, w*.03+th*.0004, .9-.12*w)
def s6_pipes():
    """backlit film strips on a dark board"""
    n = 5; u = (xx*n) % 1; ix = np.floor(xx*n); r = rnd(66, ix.astype(int)); y2 = (yy+r) % 1; fr = 6; v = (y2*fr) % 1; iy = np.floor(y2*fr); ci = (ix+n*iy).astype(int); strip = (np.abs(u-.5) < .42); hole = strip*(np.abs(np.abs(u-.5)-.37) < .025)*(np.abs((y2*36) % 1-.5) < .26); im = strip*(np.abs(u-.5) < .3)*(np.abs(v-.5) < .42); f = fbm(614); g = noise(615, 2, 24, 1.3); cs = np.array([C(c) for c in ('#b3814a', '#8c6a42', '#6f8a86', '#a5583c')]); col = cs[(rnd(67, ci)*3.99).astype(int)]; hz = S(-.2, .5, g+(.5-v)*.8+(rnd(68, ci)-.5)*.5)
    a = np.broadcast_to(C('#15110e'), (N, N, 3))*(1+.12*f)[..., None]; a = mix(a, C('#0a0908'), strip*.95); a = mix(a, col*(.25+.9*hz)[..., None], im); a = mix(a, C('#d9c9a0'), hole*.9); save('s6_pipes', a, strip*.004-hole*.003, .22+.5*(1-strip)+.05*f)
def s6_track():
    d, c, fu, fv = grid(4, 4); e = S(.003, .007, d); ch = ((np.floor(xx*4)+np.floor(yy*4)) % 2)[..., None]; f = fbm(616); v, i = vor(617, 700); chip = (rnd(69, i[0] if i.ndim > 2 and i.shape[0] == 2 else i[..., 0] if i.ndim > 2 else i) > .86)*S(.003, .008, v[1]-v[0]); a = np.where(ch > .5, C('#17191c'), C('#8b8270'))*(1+.08*f)[..., None]; a = mix(a, C('#54504a'), chip*.35); a = mix(a, C('#b08a4c'), (1-e)*.9); s = scratches(618, 150, (.04, .3)); save('s6_track', a, -(1-e)*.0006-s*.0003, .12+.25*s+.12*S(.3, 1., noise(619, 2, 30, 1.2)), (1-e)*.9)
SETS = {k: [globals()[f's{k}_{n}'] for n in ('floor', 'plate', 'wall', 'conc', 'pipes', 'track')] for k in (2, 3, 4, 5, 6)}
