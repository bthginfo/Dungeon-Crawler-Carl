import * as THREE from 'three'
import { EffectComposer, RenderPass, EffectPass, BloomEffect, SMAAEffect, SMAAPreset, Effect, EffectAttribute, BlendFunction, KernelSize } from 'postprocessing'
import { N8AOPostPass } from 'n8ao'
import { G } from './material'
/** Final grade: filmic curve, split toning, lens fringe, vignette, grain. */
class Grade extends Effect {
  constructor(q: number) {
    super('Grade', /* glsl */`uniform float hurt,tm,chroma,desat; uniform vec3 lift,gain;
      vec3 aces(vec3 x){ const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(b*x,0.,1.); }
      float hs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void mainImage(const in vec4 i,const in vec2 uv,out vec4 o){ vec2 d=uv-.5; float r2=dot(d,d); vec3 c=i.rgb; ${q > 1 ? 'float k=(chroma+.0016)*r2*4.; c.r=texture2D(inputBuffer,uv+d*k).r; c.b=texture2D(inputBuffer,uv-d*k).b;' : ''}
        c*=1.18; c=aces(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,c*gain,smoothstep(.15,.8,l)); c+=lift*(1.-smoothstep(0.,.42,l)); c=mix(vec3(l),c,1.12-desat); c=c*c*(3.-2.*c)*.28+c*.72;
        float v=1.-smoothstep(.12,.62,r2)*.72; c*=v; c=mix(c,vec3(.55,.02,.04)*(.35+l),hurt*smoothstep(.05,.42,r2)); c=pow(max(c,0.),vec3(1./2.2)); c+=(hs(uv*vec2(1.7,1.3)+fract(tm))-.5)*.022*(1.-l*.5); o=vec4(c,1.); }`,
      { attributes: q > 1 ? EffectAttribute.CONVOLUTION : EffectAttribute.NONE, blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, THREE.Uniform>([['hurt', new THREE.Uniform(0)], ['tm', new THREE.Uniform(0)], ['chroma', new THREE.Uniform(0)], ['desat', new THREE.Uniform(0)], ['lift', new THREE.Uniform(new THREE.Vector3(.0, .008, .016))], ['gain', new THREE.Uniform(new THREE.Vector3(1.04, 1., .95))]]) })
  }
}
export type Quality = 1 | 2 | 3
export interface Shot { p: THREE.Vector3; l: THREE.Vector3; fov: number }
export class Stage {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(33, 1, .5, 160); composer!: EffectComposer; grade!: Grade; bloom!: BloomEffect; ao: any
  key = new THREE.DirectionalLight(0x9dc4ff, .55); hero = new THREE.SpotLight(0xffe6cc, 0, 16, .62, .8, 1.4); pts: THREE.PointLight[] = []; refl: THREE.WebGLRenderTarget | null = null; mcam = new THREE.PerspectiveCamera()
  target = new THREE.Vector3(); zoom = 1; shake = 0; yaw = Math.PI / 4; pitch = .72; cine: { a: Shot; b: Shot; hold: number; out: number; t: number } | null = null; gl = new THREE.Vector3(); time = 0; w = 1; h = 1; scale = 1; focus = new THREE.Vector3(); free: { p: THREE.Vector3; l: THREE.Vector3; fov: number } | null = null; fp = new THREE.Vector3(); fl = new THREE.Vector3(); wasFree = false; lamps: { x: number; y: number; z: number; r: number; g: number; b: number; rad: number }[] = []; lampP = new THREE.Vector3(0, 6, 0); lampC = new THREE.Color(1, .9, .8)
  constructor(public canvas: HTMLCanvasElement, public q: Quality) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }); this.r.toneMapping = THREE.NoToneMapping; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.info.autoReset = false
    this.r.shadowMap.enabled = q > 1; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false
    const s = this.scene; s.add(this.key, this.key.target, this.hero, this.hero.target); s.background = null
    if (q > 1) { this.key.castShadow = true; const c = this.key.shadow; c.mapSize.set(q > 2 ? 2048 : 1024, q > 2 ? 2048 : 1024); const k = 15; Object.assign(c.camera, { left: -k, right: k, top: k, bottom: -k, near: 2, far: 50 }); c.bias = -.0006; c.normalBias = .035; c.radius = 3 }
    if (q > 1) { this.hero.castShadow = true; this.hero.shadow.mapSize.set(1024, 1024); this.hero.shadow.bias = -.0008; this.hero.shadow.normalBias = .03; this.hero.shadow.camera.near = 1 }
    for (let i = 0; i < (q > 1 ? 5 : 2); i++) { const p = new THREE.PointLight(0xffffff, 0, 9, 1.8); this.pts.push(p); s.add(p) }
    s.environment = this.env(); s.environmentIntensity = .5; this.setup()
  }
  /** studio environment for metal reflections */
  env() {
    const pm = new THREE.PMREMGenerator(this.r), sc = new THREE.Scene(); sc.background = new THREE.Color(.012, .018, .026)
    const bar = (x: number, y: number, z: number, w: number, h: number, c: string, k: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m) }
    bar(-8, 3, -4, .5, 7, '#ff2a6d', 14); bar(8, 2, -3, .4, 8, '#19c8ff', 14); bar(0, 9, 0, 7, 2, '#bcd6ff', 2.2); bar(4, 3, 9, 5, .4, '#ff9a4a', 10); bar(-6, 1, 7, .3, 5, '#19c8ff', 9); bar(-2, 5, -9, 6, .5, '#ffd0a0', 5); bar(9, -1, 5, 2, 1, '#ff2a6d', 5)
    const t = pm.fromScene(sc, .03).texture; pm.dispose(); return t
  }
  setup() {
    this.composer?.dispose(); const q = this.q, c = this.composer = new EffectComposer(this.r, { frameBufferType: THREE.HalfFloatType, multisampling: 0 }); this.cam.layers.enable(1); c.addPass(new RenderPass(this.scene, this.cam))
    if (q > 2) { this.ao = new (N8AOPostPass as any)(this.scene, this.cam, 1, 1); Object.assign(this.ao.configuration, { aoRadius: 1.1, distanceFalloff: .8, intensity: 2.6, halfRes: true, gammaCorrection: false }); this.ao.setQualityMode('Medium'); c.addPass(this.ao) }
    this.bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: .95, luminanceSmoothing: .35, intensity: q > 1 ? 1.05 : .8, radius: .74, levels: q > 1 ? 7 : 5 } as any); this.grade = new Grade(q)
    c.addPass(new EffectPass(this.cam, this.bloom)); c.addPass(new EffectPass(this.cam, this.grade)); if (q > 1) c.addPass(new EffectPass(this.cam, new SMAAEffect({ preset: q > 2 ? SMAAPreset.HIGH : SMAAPreset.MEDIUM })))
  }
  dpr = 1; dirty = false
  /** Only records the new size. The canvas is resized right before the next draw, because resizing clears it and would flash black. */
  resize(w: number, h: number, dpr: number) { this.w = w; this.h = h; this.dpr = dpr; this.dirty = true; this.cam.aspect = w / h; this.cam.fov = this.baseFov(); this.cam.updateProjectionMatrix() }
  private applySize() {
    this.dirty = false; const { w, h, dpr } = this, cap = this.q > 2 ? 2 : this.q > 1 ? 1.5 : 1.25; const p = Math.min(dpr, cap) * this.scale; this.r.setPixelRatio(p); this.composer.setSize(w, h)
    G.tqRes.value.set(Math.floor(w * p), Math.floor(h * p)); this.refl?.dispose(); this.refl = null
    if (this.q > 1) { const k = this.q > 2 ? .5 : .35; this.refl = new THREE.WebGLRenderTarget(Math.floor(w * p * k), Math.floor(h * p * k), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); G.tqRefl.value = this.refl.texture; G.tqReflOn.value = 1 } else G.tqReflOn.value = 0
  }
  baseFov() { const a = this.w / this.h; return a < .8 ? 44 : a < 1.2 ? 38 : 33 }
  /** film shot a to b, then a smooth move into the playing camera */
  film(a: Shot, b: Shot, hold: number, out: number) { this.cine = { a, b, hold, out, t: 0 }; this.wasFree = false }
  /** hard cut to the playing camera */
  snap() { this.cine = null; this.free = null; this.wasFree = false; this.cam.fov = this.baseFov(); this.cam.updateProjectionMatrix() }
  /** true while the film shot owns the screen */
  get filming() { const c = this.cine; return !!c && c.t < c.hold + c.out * .55 }
  /** light of the evening: sun or moon, ambient, haze, how far one can see, how close the camera sits */
  torch: { x: number; z: number; f: number } | null = null; open = false; hazeK = .1; sun: [number, number, number] = [7, 22, -4]
  mood(m: import('../sim/level').Mood, open: boolean, dark = false) {
    this.open = open; const s = m.sun ?? { col: '#9dc4ff', k: .55, dir: [7, 22, -4] as [number, number, number] }; this.key.color.set(s.col); this.key.intensity = s.k; this.sun = s.dir; G.tqAmb.value.set(m.amb ?? '#000000'); if (!m.amb) G.tqAmb.value.setRGB(.02, .03, .04); this.hazeK = G.tqHazeK.value = m.haze ?? .1; const f = m.far ?? [11, 27]; G.tqFar.value.set(f[0], f[1]); G.tqCutR.value = open ? 4.4 : 2.5; this.scene.environmentIntensity = dark ? .22 : .5; this.pitch = open ? .62 : .72
    if (this.q > 1) { const c = this.key.shadow.camera, k = open ? 24 : 15; c.left = c.bottom = -k; c.right = c.top = k; c.far = 60; c.updateProjectionMatrix() }
  }
  dist() { return (this.open ? 1.24 : 1) * 13.6 / this.zoom * (this.w / this.h < .8 ? 1.12 : 1) }
  place(dt: number) {
    const k = 1 - Math.exp(-dt * 9); this.focus.lerp(this.target, k); const d = this.dist(), pt = this.pitch + (this.w / this.h < .8 ? .1 : 0), cp = Math.cos(pt), sp = Math.sin(pt); this.shake = Math.max(0, this.shake - dt * 2.6); const s = this.shake * this.shake * .35, t = this.time * 38
    const jx = Math.sin(t) * s + Math.sin(t * 2.3) * s * .5, jy = Math.cos(t * 1.2) * s
    this.cam.position.set(this.focus.x + Math.sin(this.yaw) * cp * d + jx, this.focus.y + .9 + sp * d + jy, this.focus.z + Math.cos(this.yaw) * cp * d - jx); this.cam.lookAt(this.focus.x + jx, this.focus.y + .9 + jy, this.focus.z - jx)
    if (this.free) { const f = this.free, q = this.wasFree ? 1 - Math.exp(-dt * 2.4) : 1; this.fp.lerp(f.p, q); this.fl.lerp(f.l, q); const b = this.time; this.cam.position.set(this.fp.x + Math.sin(b * .31) * .07, this.fp.y + Math.sin(b * .43) * .04, this.fp.z); this.cam.lookAt(this.fl); const fv = f.fov * (this.w / this.h < .8 ? 1.5 : 1); if (Math.abs(this.cam.fov - fv) > .1) { this.cam.fov = fv; this.cam.updateProjectionMatrix() } this.wasFree = true; this.cine = null }
    else { if (this.wasFree) { const q = { p: this.fp.clone(), l: this.fl.clone(), fov: this.cam.fov }; this.film(q, q, 0, .75) }
      const c = this.cine; if (c) { c.t += dt; const h = c.hold ? Math.min(1, c.t / (c.hold + c.out * .4)) : 1, e = h * (2 - h), w0 = Math.max(0, Math.min(1, (c.t - c.hold) / c.out)), w = w0 * w0 * w0 * (w0 * (w0 * 6 - 15) + 10), f0 = this.baseFov(); this.gl.set(this.focus.x + jx, this.focus.y + .9 + jy, this.focus.z - jx); this.fp.copy(this.cam.position); this.cam.position.lerpVectors(c.a.p, c.b.p, e).lerp(this.fp, w); this.fl.lerpVectors(c.a.l, c.b.l, e).lerp(this.gl, w); this.cam.lookAt(this.fl); const v = c.a.fov + (c.b.fov - c.a.fov) * e; this.cam.fov = v + (f0 - v) * w; this.cam.updateProjectionMatrix(); if (w0 >= 1) { this.cine = null; this.cam.fov = f0; this.cam.updateProjectionMatrix() } } }
    this.cam.updateMatrixWorld()
    const S = 1.25; const kx = Math.round(this.focus.x / S) * S, kz = Math.round(this.focus.z / S) * S; this.key.target.position.set(kx, 0, kz); this.key.position.set(kx + this.sun[0], this.sun[1], kz + this.sun[2])
    // the strongest practical lamp nearby drives a real shadow-casting light
    let best = 0, L: (typeof this.lamps)[0] | null = null; for (const l of this.lamps) { const dd = (l.x - this.focus.x) ** 2 + (l.z - this.focus.z) ** 2, w = (l.r + l.g + l.b) * l.rad / (dd + 5); if (dd > 1.2 && w > best) { best = w; L = l } }
    const e = 1 - Math.exp(-dt * 2.2), V = new THREE.Vector3(); if (L) { V.set(L.x, Math.max(L.y + 1.4, 3.4), L.z).sub(this.focus); const h = Math.hypot(V.x, V.z), m = Math.min(Math.max(h, 3), 8); V.multiplyScalar(1); V.x *= m / h; V.z *= m / h; V.y = 3 + m * .42; V.add(this.focus); this.lampP.lerp(V, e); const mx = Math.max(L.r, L.g, L.b); this.lampC.lerp(new THREE.Color(L.r / mx * .8 + .2, L.g / mx * .8 + .2, L.b / mx * .8 + .2), e) }
    this.hero.position.copy(this.lampP); this.hero.target.position.set(this.focus.x, 0, this.focus.z); this.hero.color.copy(this.lampC); this.hero.intensity = 95; this.hero.angle = .95; this.hero.penumbra = .9; this.hero.distance = 26; this.hero.decay = 1.5
    if (this.torch) { const o = this.torch, s = Math.sin(o.f), c = Math.cos(o.f); this.hero.position.set(o.x - s * .3, 2.5, o.z - c * .3); this.hero.target.position.set(o.x + s * 5, .1, o.z + c * 5); this.hero.color.setRGB(1, .94, .82); this.hero.intensity = 260; this.hero.angle = .62; this.hero.penumbra = .75; this.hero.distance = 22; this.hero.decay = 1.3 }
    // the lens is close in film shots and talks: the same haze would wash the picture out
    { const near = this.free || (this.cine && this.cine.hold > 0 && this.cine.t < this.cine.hold); G.tqHazeK.value += (this.hazeK * (near ? .42 : 1) - G.tqHazeK.value) * Math.min(1, dt * 4) }
    G.tqCam.value.copy(this.cam.position); G.tqPl.value.copy(this.focus); G.tqCut.value = this.free || (this.cine && this.cine.hold > 0 && this.cine.t < this.cine.hold + this.cine.out * .5) ? 0 : 1
  }
  renderReflection() {
    if (!this.refl) return; const c = this.cam, m = this.mcam; m.fov = c.fov; m.aspect = c.aspect; m.near = c.near; m.far = c.far; m.updateProjectionMatrix(); m.position.set(c.position.x, -c.position.y, c.position.z)
    // mirror the view: flip Y of the basis, then flip image vertically through the projection
    const e = c.matrixWorld.elements; const x = new THREE.Vector3(e[0], -e[1], e[2]), y = new THREE.Vector3(e[4], -e[5], e[6]), z = new THREE.Vector3(e[8], -e[9], e[10]); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.matrixWorld.makeBasis(x, y, z).setPosition(m.position); m.matrixWorldInverse.copy(m.matrixWorld).invert()
    m.layers.set(0); const gl = this.r.getContext(); const cam = G.tqCam.value.clone(); G.tqCam.value.copy(m.position); G.tqReflOn.value = 0; G.tqClip.value = 1
    this.r.setRenderTarget(this.refl); this.r.setClearColor(0x000000, 1); this.r.clear(); const fr = gl.frontFace.bind(gl); (gl as any).frontFace = (d: number) => fr(d === gl.CW ? gl.CCW : gl.CW); const S = this.r.state as any; S.setFlipSided(true); S.setFlipSided(false); this.r.render(this.scene, m); delete (gl as any).frontFace; S.setFlipSided(true); S.setFlipSided(false); this.r.setRenderTarget(null); G.tqCam.value.copy(cam); G.tqReflOn.value = 1; G.tqClip.value = 0
  }
  render(dt: number) { this.time += dt; if (this.dirty) { this.applySize(); this.renderReflection() } G.tqTime.value = this.time; this.grade.uniforms.get('tm')!.value = this.time % 10; this.r.info.reset(); this.r.shadowMap.needsUpdate = true; this.composer.render(dt); this.renderReflection() }
}
