"""Procedural PBR material layers (numpy). Every layer tiles. Output per layer:
 <name>_c.webp  albedo (tint layers are centred on mid grey)   <name>_s.webp  grey 2x2+1: nx | ny / rough | ao / metal"""
import numpy as np, sys, os
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
N = 1024; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/assets/mat')
yy, xx = np.mgrid[0:N, 0:N]/N
def noise(seed, lo, hi, p=1.6, ax=1., ay=1.):
    """tileable band-limited noise, frequencies lo..hi cycles, amplitude ~ f^-p, normalised to ~[-1,1]"""
    r = np.random.default_rng(seed); f = np.fft.rfft2(r.normal(size=(N, N))); fy = np.fft.fftfreq(N)*N; fx = np.fft.rfftfreq(N)*N
    k = np.sqrt((fx[None]*ax)**2+(fy[:, None]*ay)**2); g = np.where((k >= lo) & (k <= hi), np.maximum(k, 1)**-p, 0); n = np.fft.irfft2(f*g, s=(N, N)); return n/(n.std()*2.4+1e-12)
def fbm(s, lo=2): return noise(s, lo, 256, 1.5)
def S(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def blur(a, s): return nd.gaussian_filter(a, s, mode='wrap')
def vor(seed, n, jit=1., k=2, asp=1.):
    r = np.random.default_rng(seed); p = r.random((n, 2)); t = cKDTree(p, boxsize=1.); d, i = t.query(np.stack([xx.ravel(), yy.ravel()], 1), k=k); return d.T.reshape(k, N, N), i.T.reshape(k, N, N)
def grid(nx, ny, off=0., warp=0):
    """returns distance to cell edge (in uv of x), cell id"""
    v = yy*ny+warp; row = np.floor(v); u = xx*nx+off*(row % 2)+warp; col = np.floor(u) % nx; fu, fv = u-np.floor(u), v-row
    d = np.minimum(np.minimum(fu, 1-fu)/nx, np.minimum(fv, 1-fv)/ny); return d, (col+(row % ny)*nx).astype(int), fu, fv
def rnd(seed, ids): return np.random.default_rng(seed).random(ids.max()+1)[ids]
def scratches(seed, n, L=(.05, .4), w=1.):
    from PIL import ImageDraw; r = np.random.default_rng(seed); im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = r.random(2)*N; a = r.normal(0, .5)+(np.pi/2 if r.random() < .3 else 0); l = r.uniform(*L)*N; b = int(r.uniform(60, 255))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N): d.line([x+ox, y+oy, x+ox+np.cos(a)*l, y+oy+np.sin(a)*l], fill=b, width=int(max(1, w)))
    return blur(np.asarray(im)/255., .6)
def streaks(seed, lo=6): return S(.1, 1., noise(seed, lo, 200, 1., 1., 14.)*.8+noise(seed+1, 2, 9, 1.)*.5)
def disc(cx, cy, r, soft=.002):
    dx = np.abs(xx-cx); dx = np.minimum(dx, 1-dx); dy = np.abs(yy-cy); dy = np.minimum(dy, 1-dy); return 1-S(r-soft, r+soft, np.hypot(dx, dy))
def rect(x0, y0, x1, y1, s=.002): return S(x0-s, x0+s, xx)*(1-S(x1-s, x1+s, xx))*S(y0-s, y0+s, yy)*(1-S(y1-s, y1+s, yy))
def C(h): return np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)])
def mix(a, b, m): return a*(1-m[..., None])+b*m[..., None]
def G(v): return np.repeat(np.clip(v, 0, 1)[..., None], 3, 2)

def save(name, alb, h, rough, metal=None, nstr=1., ao=1.):
    """h in 'texture units' (1 = tile width)"""
    gx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*N/2*nstr; gy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))*N/2*nstr; l = np.sqrt(gx*gx+gy*gy+1)
    nx, ny = -gx/l, gy/l; cav = sum(np.clip(blur(h, s)-h, 0, None)*k for s, k in ((3, 60), (10, 35), (28, 18)))*ao; A = np.clip(1-cav*nstr, .15, 1)
    m = np.zeros((N, N)) if metal is None else metal
    q = lambda a: np.asarray(Image.fromarray((np.clip(a, 0, 1)*255).astype('u1')).resize((512, 512), Image.LANCZOS))
    alb = np.clip(alb, 0, 1); os.makedirs(OUT, exist_ok=True)
    Image.fromarray((alb*255).astype('u1')).resize((512, 512), Image.LANCZOS).save(f'{OUT}/{name}_c.webp', quality=88, method=6)
    sh = np.zeros((1536, 1024), 'u1'); sh[:512, :512] = q(nx*.5+.5); sh[:512, 512:] = q(ny*.5+.5); sh[512:1024, :512] = q(rough); sh[512:1024, 512:] = q(A); sh[1024:, :512] = q(m)
    Image.fromarray(sh).save(f'{OUT}/{name}_s.webp', quality=86, method=6)

# ---- generic tint layers
def plain():
    s = scratches(1, 60); f = fbm(2); save('plain', G(.5+.04*f-.05*s), noise(3, 60, 400, .6)*.0004-s*.0004, .5+.14*f+.2*s)
def fabric():
    w = 64; a = np.sin(xx*w*2*np.pi); b = np.sin(yy*w*2*np.pi); weave = np.where((np.floor(xx*w*1)+np.floor(yy*w*1)) % 2 == 0, np.abs(a), np.abs(b))
    folds = noise(5, 1, 7, 1.2, 1.6, .7); ridg = 1-np.abs(folds); f = fbm(6); save('fabric', G(.47+.07*weave+.06*f+.07*(ridg-.5)), weave*.0011+ridg**2*.018+f*.002, .84-.08*weave+.06*f)
def leather():
    d, i = vor(7, 1700); g = S(0, .012, d[1]-d[0]); cr = 1-np.abs(noise(8, 2, 14, 1.3)); f = fbm(9); w = S(.3, 1., noise(10, 3, 40, 1.2)); save('leather', G(.46+.07*g+.05*f+.12*w), g*.0022+cr**3*.008, .62-.12*w+.12*(1-g)+.06*f)
def metal():
    br = noise(11, 4, 500, .25, .05, 1.); s = scratches(12, 170); s2 = scratches(13, 30, (.02, .1), 2); f = fbm(14); sm = S(.2, .9, noise(15, 2, 20, 1.3)); save('metal', G(.5+.03*br+.05*f+.12*s-.1*sm), -s*.0008-s2*.0016+br*.00015, .34+.06*br+.2*sm+.1*f+.12*s, np.ones((N, N)))
def paint():
    f = fbm(16); n = noise(17, 6, 200, 1.1)*.7+noise(18, 2, 8, 1)*.45; chip = S(.62, .68, n); rim = S(.5, .62, n)-chip; s = scratches(19, 90); chip = np.maximum(chip, S(.5, .8, s)*S(-.2, .5, f)); st = streaks(20)
    a = G(.5+.05*f-.12*st); a = mix(a, C('#6b6560')*1.05, chip); a = mix(a, C('#4a2a18'), rim*.8); save('paint', a, -chip*.0022+noise(21, 40, 300, .7)*.0003, .42+.12*f+.2*st+rim*.35-chip*.02, chip*.9)
def hexmesh():
    n = 16; k = np.sqrt(3); u = xx*n; v = yy*n; best = np.full((N, N), 9.); sec = np.full((N, N), 9.)
    for ox, oy in ((0, 0), (.5, .5)):
        dx = (u-ox)-np.round(u-ox); dy = (v-oy)-np.round(v-oy); d = np.hypot(dx, dy); sec = np.where(d < best, best, np.minimum(sec, d)); best = np.minimum(best, d)
    r = S(.02, .14, sec-best); save('hexmesh', G(.34+.2*r+.03*fbm(23)), r*.008, .78-.15*r)
def skin():
    d, i = vor(24, 5200); g = S(0, .008, d[1]-d[0]); f = fbm(25); a = mix(G(.5+.05*f), np.array([.56, .44, .42]), S(.1, 1, noise(26, 2, 12, 1.2))*.6); save('skin', a, g*.0008+f*.0015, .5+.08*f+.08*(1-g))
def concrete():
    f = fbm(27); p = noise(28, 90, 420, .4); pit = S(1.1, 1.5, noise(29, 40, 180, .6)); st = streaks(30); save('concrete', G(.52+.07*f+.05*p-.2*pit-.14*st), f*.003+p*.0007-pit*.005, .84+.05*p-.18*st)
def rust():
    f = fbm(31); n = noise(32, 3, 220, 1.15); m = S(-.1, .5, n); fl = S(.5, .56, noise(33, 8, 200, 1.)); a = mix(np.broadcast_to(C('#7d7a78'), (N, N, 3))*(1+.1*f[..., None]), C('#a4582a')*(1+.25*noise(34, 20, 300, .8)[..., None]), m); a = mix(a, C('#4b2413'), fl*.8); save('rust', a, m*.003+noise(35, 40, 400, .6)*.0012-fl*.003, .46+.42*m, 1-m*.95)
def wood():
    d, c, fu, fv = grid(4, 1); g = noise(36, 3, 300, .8, 1., .06)+.5*noise(37, 1, 20, 1.2, 1., .15); st = streaks(38); e = S(0, .006, np.minimum(fu, 1-fu)/4); save('wood', G((.46+.1*g+.12*(rnd(1, c)-.5)-.12*st)*(.45+.55*e)), e*.006+g*.0012, .74+.08*g-.15*st)
def panel():
    """sci-fi machinery panels: lines, vents, screws, stencils"""
    r = np.random.default_rng(40); h = np.zeros((N, N)); al = np.full((N, N), .5); cells = []
    def split(x, y, w, hh, d):
        if d == 0 or min(w, hh) < .16: cells.append((x, y, w, hh)); return
        if w > hh: k = r.uniform(.3, .7)*w; split(x, y, k, hh, d-1); split(x+k, y, w-k, hh, d-1)
        else: k = r.uniform(.3, .7)*hh; split(x, y, w, k, d-1); split(x, y+k, w, hh-k, d-1)
    split(0, 0, 1, 1, 4)
    for x, y, w, hh in cells:
        g = .004; R = rect(x+g, y+g, x+w-g, y+hh-g, .0018); lv = r.uniform(.4, 1); h += R*.007*lv; al += R*r.normal(0, .045)
        if r.random() < .38 and w > .14 and hh > .12:
            for k in range(int(hh/.026)-2): h -= rect(x+.03, y+.03+k*.026, x+w-.03, y+.042+k*.026)*.009*(y+.045+k*.026 < y+hh-.02)
        elif r.random() < .5: h += rect(x+.035, y+.035, x+w-.035, y+hh-.035)*.004
        for cx, cy in ((x+.016, y+.016), (x+w-.016, y+.016), (x+.016, y+hh-.016), (x+w-.016, y+hh-.016)): h += disc(cx, cy, .0055)*.003-rect(cx-.005, cy-.0008, cx+.005, cy+.0008, .0005)*.002
    e = np.abs(blur(h, 1.2)-h); f = fbm(41); wear = S(.0006, .002, e)*S(-.3, .6, noise(42, 4, 90, 1.)); s = scratches(43, 60); st = streaks(44); save('panel', G(al+.04*f+.17*wear+.06*s-.14*st), h-s*.0004, .46+.1*f-.12*wear+.22*st, np.clip(.25+wear, 0, 1), nstr=.8)
def carbon():
    n = 24; u = (xx*n) % 1; v = (yy*n) % 1; c = (np.floor(xx*n)+np.floor(yy*n)) % 4 < 2; t = np.where(c, np.sin(u*np.pi), np.sin(v*np.pi)); save('carbon', G(.42+.16*t+.03*fbm(45)), t*.0014, .4+.1*(1-t)+.05*fbm(46))
def rubber():
    p = noise(47, 80, 480, .3); f = fbm(48); save('rubber', G(.48+.03*p+.06*f), p*.0008, .8+.06*p+.08*f)
# ---- set 1: Vorabend (flooded metro)
def s1_floor():
    d, c, fu, fv = grid(2, 2, 0.); f = fbm(50); e = S(.0022, .0055, d); v, i = vor(51, 20); wob = np.abs(noise(52, 8, 240, 1.)); crack = 1-S(0, .0032, v[1]-v[0]+.005*wob); crack *= S(.0, .4, noise(53, 1, 4, 1)); chip = .7*S(.62, .7, noise(56, 14, 240, 1.)*.7+(1-S(.0, .03, d))*.55); p = noise(54, 60, 420, .4); st = S(-.2, .9, noise(55, 2, 60, 1.25)); sc = scratches(57, 90, (.03, .25)); oil = S(.55, .9, noise(58, 2, 14, 1.2))
    a = np.broadcast_to(C('#77746f'), (N, N, 3))*(1+.2*(rnd(4, c)-.5)+.12*p+.12*f+.1*sc)[..., None]; a = mix(a, C('#9a968c'), chip*.35); a = mix(a, C('#1c1a18'), np.clip(1-e+crack, 0, 1)*.9); a = mix(a, C('#332d26'), st*.3); a = mix(a, C('#17171a'), oil*.2); save('s1_floor', a, e*.005-crack*.007-chip*.004*(1+.4*p)+f*.002+p*.0007, .66+.12*p+.15*(1-e)-.22*st-.3*oil)
def s1_plate():
    n = 10; u = xx*n; v = yy*n; h = np.zeros((N, N))
    for ox, oy, a in ((0, 0, .78), (.5, .5, -.78)):
        dx = (u-ox)-np.round(u-ox); dy = (v-oy)-np.round(v-oy); X = dx*np.cos(a)+dy*np.sin(a); Y = -dx*np.sin(a)+dy*np.cos(a); h = np.maximum(h, np.clip(1-(X/.3)**2-(Y/.085)**2, 0, 1)**.6)
    d, c, _, _ = grid(1, 1); e = S(.004, .009, d); f = fbm(56); ru = S(.25, .8, noise(57, 3, 200, 1.15)); wear = h*S(-.4, .5, noise(58, 2, 30, 1.)); a = np.broadcast_to(C('#53565a'), (N, N, 3))*(1+.08*f+.45*wear)[..., None]; a = mix(a, C('#5d3018'), ru*.8*(1-wear)); a = mix(a, C('#1c1b1a'), (1-e)*.9)
    for cx, cy in ((.05, .05), (.95, .05), (.05, .95), (.95, .95)): h = np.maximum(h, disc(cx, cy, .014)*.8)
    save('s1_plate', a, h*.005+e*.006+f*.0008, .42+.35*ru-.12*wear+.1*f, np.clip(1-ru, 0, 1)*.9)
def s1_wall():
    d, c, fu, fv = grid(8, 16, .5); miss = rnd(5, c) > .9; f = fbm(60); e = S(.0012, .0045, d)*(1-miss*S(-.6, .0, f+noise(61, 20, 90, 1.))); st = streaks(62, 4); crk = (rnd(6, c) > .82)*(1-S(0, .003, np.abs(noise(63, 3, 60, 1.2))*.03)); lo = S(.55, .75, yy)
    tint = np.where((yy > .5)[..., None], C('#3b5a58'), C('#a39a86')); a = tint*(1+.16*(rnd(7, c)-.5)+.05*f)[..., None]; a = mix(a, C('#5e5850')*(1+.12*noise(64, 40, 300, .5)[..., None]), 1-e); a = mix(a, C('#1d1a17'), np.clip(st*.75+crk*.6, 0, 1)); a = mix(a, C('#5a3014'), S(.6, 1.1, noise(65, 5, 100, 1., 1., 5.))*.6)
    save('s1_wall', a, e*.006-crk*.002+(1-e)*noise(66, 40, 300, .6)*.0012, .2+.5*(1-e)+.42*st+.06*f)
def s1_conc():
    d, c, fu, fv = grid(1, 2); e = S(.0025, .006, d); hol = sum(disc(x, y, .017) for x in (.16, .84) for y in (.12, .38, .62, .88)); f = fbm(67); p = noise(68, 60, 420, .4); st = streaks(69, 3); v, i = vor(70, 9); crack = 1-S(0, .003, v[1]-v[0]+.006*np.abs(noise(71, 8, 200, 1.))); mo = S(.3, 1., noise(72, 2, 30, 1.1))
    a = np.broadcast_to(C('#7c7973'), (N, N, 3))*(1+.1*f+.07*p+.08*(rnd(8, c)-.5))[..., None]; a = mix(a, C('#1e1c1a'), np.clip(st*.72+(1-e)*.7+hol*.6+crack*.7, 0, 1)); a = mix(a, C('#6b3b1d'), S(.7, 1.2, noise(73, 4, 90, 1., 1., 7.))*.7); save('s1_conc', a, e*.007-hol*.012-crack*.004+f*.003+p*.0008, .8-.3*st+.05*p)
def s1_pipes():
    """service wall: conduits, cable trays, boxes"""
    r = np.random.default_rng(74); h = np.zeros((N, N)); a = np.broadcast_to(C('#3a3b3d'), (N, N, 3)).copy(); me = np.full((N, N), .6); ro = np.full((N, N), .55); y = .02; cols = ['#5b5f63', '#6d3420', '#2f474a', '#26272b', '#77601f', '#4c4f55']
    while y < .97:
        w = r.choice([.012, .018, .03, .05, .075]); 
        if y+w > .985: break
        t = np.clip(1-((yy-y-w/2)/(w/2))**2, 0, 1); m = (t > 0)*1.; h = np.where(t > 0, np.sqrt(t)*w*.5, h); a = mix(a, C(cols[r.integers(6)])*r.uniform(.7, 1.15), m); me = np.where(t > 0, float(w > .02)*.8, me)
        if w > .025:
            for cx in r.random(2): b = rect(cx-.012, y-.004, cx+.012, y+w+.004)*(xx < .985); h = h+b*.004; a = mix(a, C('#7a7d80'), b*.7)
        y += w+r.choice([.002, .006, .02])
    for _ in range(3):
        x, yb = r.uniform(.05, .7), r.uniform(.05, .7); b = rect(x, yb, x+.2, yb+.24); h = np.where(b > .5, .055, h); a = mix(a, C('#6a6c66'), b); h -= rect(x+.02, yb+.02, x+.18, yb+.024)*.004; k = rect(x+.03, yb+.16, x+.17, yb+.21); a = mix(a, C('#a07a1c'), k*.8)
    f = fbm(75); st = streaks(76); a = a*(1+.12*f)[..., None]; a = mix(a, C('#14110f'), st*.7); a = mix(a, C('#5a2c14'), S(.5, 1., noise(77, 3, 120, 1.1))*.65); save('s1_pipes', a, h, ro+.1*f+.25*st, me, nstr=.8, ao=.6)
def s1_track():
    d, i = vor(78, 900); g = S(0, .01, d[1]-d[0]); r = rnd(9, i[0]); f = fbm(79); a = np.broadcast_to(C('#4d4843'), (N, N, 3))*(.55+.75*r+.1*f)[..., None]*(.35+.65*g)[..., None]; save('s1_track', a, g*.014*(.4+.6*r), .85-.2*S(-.2, 1, f))
GEN = [plain, fabric, leather, metal, paint, hexmesh, skin, concrete, rust, wood, panel, carbon, rubber]; SETS = {1: [s1_floor, s1_plate, s1_wall, s1_conc, s1_pipes, s1_track]}
def run(f): f(); return f.__name__
if __name__ == '__main__':
    try:
        import textures2, textures3; SETS.update(textures2.SETS); SETS.update(textures3.SETS)
    except ImportError: pass
    a = sys.argv[1:]; todo = [f for f in GEN+sum(SETS.values(), []) if not a or f.__name__ in a or f"set{f.__name__[1:].split('_')[0]}" in a]
    with ProcessPoolExecutor(4) as ex: print(list(ex.map(run, todo)))
