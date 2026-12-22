import * as THREE from 'three'
import type { Actor, Pose } from './actor'
const cl = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t) }, mx = (a: number, b: number, k: number) => a + (b - a) * k, wr = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), T2 = Math.PI * 2
const E = new THREE.Euler(), Q = new THREE.Quaternion(), QH = new THREE.Quaternion(), QI = new THREE.Quaternion(), QL = new THREE.Quaternion(), V = new THREE.Vector3(), J = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0)
export interface GaitStyle { len: number; lift: number; lean: number; arms: number; crouch: number; sway: number; wide: number }
export const STYLE: Record<string, GaitStyle> = {
  hero: { len: 1, lift: 1, lean: 1, arms: 1, crouch: 1, sway: 1, wide: 1 }, human: { len: .96, lift: .9, lean: .8, arms: .9, crouch: 1, sway: 1, wide: 1.05 }, heavy: { len: .9, lift: .8, lean: .6, arms: .6, crouch: 1.3, sway: 1.7, wide: 1.15 },
  boss: { len: .95, lift: .8, lean: .5, arms: .5, crouch: 1.3, sway: 2, wide: 1.1 }, zombie: { len: .72, lift: .45, lean: .5, arms: .3, crouch: 1.6, sway: 2.4, wide: 1.15 }, march: { len: .9, lift: 1.15, lean: .1, arms: 1, crouch: .3, sway: .3, wide: .9 },
}
interface Foot { n: 'L' | 'R'; s: number; ph: number; x: number; z: number; yaw: number; fx: number; fz: number; fy: number; t: number; up: boolean; pitch: number; h: number; hip: THREE.Vector3; ax: number; az: number; ay: number; l1: number; l2: number; k0: number }
/**
 * Footwork for everything on two legs. Feet are planted in the world and stay there until they are lifted; the pelvis travels over them
 * and thigh, knee and ankle are solved from that. Step length and rhythm follow the real speed, so nothing glides.
 */
export class Walker {
  ph = 0; v = new THREE.Vector2(); a = new THREE.Vector2(); px = NaN; pz = 0; yaw = 0; yr = 0; run = 0; n = 0; amt = 0; tw = 0; back = false; D = .6; w = 1; lead = 1; feet: Foot[] = []; U = 1; sc = 1; idleT = 0; moving = false; brace = 0
  constructor(public st: GaitStyle = STYLE.hero) { }
  static fits(a: Actor) { return !!(a.bones.hips && a.bones.shinL && a.bones.footL && a.bones.shinR && a.bones.footR) }
  private init(a: Actor) {
    const R = a.rest; this.feet = (['L', 'R'] as const).map((n, i) => { const h = R['leg' + n], k = R['shin' + n], f = R['foot' + n], H = R.hips; return { n, s: Math.sign(h.x) || (i ? -1 : 1), ph: i * .5, x: 0, z: 0, yaw: 0, fx: 0, fz: 0, fy: 0, t: 0, up: false, pitch: 0, h: 0, hip: new THREE.Vector3(h.x + k.x + f.x, h.y, h.z), ax: H.x + h.x + k.x + f.x, ay: H.y + h.y + k.y + f.y, az: H.z + h.z + k.z + f.z, l1: Math.hypot(k.y, k.z), l2: Math.hypot(f.y, f.z), k0: Math.atan2(-k.z, -k.y) } }); this.U = (this.feet[0].l1 + this.feet[0].l2) / .85
  }
  private home(f: Foot, yaw: number, px: number, pz: number): [number, number] {
    const st = this.st, q = this.moving ? mx(.82, .5, this.run) * st.wide : 1.12 * st.wide, x = f.ax * q, off = this.moving ? 0 : (f.s === this.lead ? 1 : -1) * mx(.07, .27, this.brace) * this.U, z = f.az + off, c = Math.cos(yaw), s = Math.sin(yaw); return [px + (x * c + z * s) * this.sc, pz + (z * c - x * s) * this.sc]
  }
  reset(a: Actor) { const r = a.root; if (!this.feet.length) this.init(a); this.sc = r.scale.y || 1; this.px = r.position.x; this.pz = r.position.z; this.yaw = r.rotation.y; this.v.set(0, 0); this.a.set(0, 0); this.moving = false; for (const f of this.feet) { [f.x, f.z] = this.home(f, this.yaw, this.px, this.pz); f.yaw = this.yaw; f.up = false; f.h = 0; f.pitch = 0 } }
  /** advance the step clock from how far the figure really moved */
  update(a: Actor, dt: number) {
    const r = a.root, x = r.position.x, z = r.position.z; if (dt <= 0) return; if (!this.feet.length || !(Math.hypot(x - this.px, z - this.pz) < 1.4)) this.reset(a); this.sc = r.scale.y || 1
    const vx = (x - this.px) / dt, vz = (z - this.pz) / dt, k = 1 - Math.exp(-dt * 16), ox = this.v.x, oz = this.v.y; this.v.x += (vx - ox) * k; this.v.y += (vz - oz) * k; const ka = 1 - Math.exp(-dt * 9); this.a.x += ((this.v.x - ox) / dt - this.a.x) * ka; this.a.y += ((this.v.y - oz) / dt - this.a.y) * ka
    this.yr += (wr(r.rotation.y - this.yaw) / dt - this.yr) * ka; this.px = x; this.pz = z; this.yaw = r.rotation.y
    const U = this.U * this.sc, sp = this.v.length(), n = this.n = sp / U, st = this.st, was = this.moving; this.moving = n > (was ? .3 : .45); this.run += (sm(1.9, 3.9, n) - this.run) * (1 - Math.exp(-dt * 8)); this.amt += ((this.moving ? cl(n / 1.2, .25) : 0) - this.amt) * (1 - Math.exp(-dt * 10))
    const D = this.D = mx(.62, .37, this.run), C = Math.min(3.3, .62 + .47 * n) * U * st.len, dx = sp > 1e-3 ? this.v.x / sp : 0, dz = sp > 1e-3 ? this.v.y / sp : 0, ang = Math.atan2(dx, dz), rel = wr(ang - this.yaw)
    if (this.moving) { if (Math.abs(rel) > (this.back ? 1.75 : 2.05)) this.back = true; else this.back = false } const tw = this.moving ? cl(this.back ? wr(rel - Math.PI) : rel, -1.1, 1.1) * .62 * cl(n / 1.4) : 0; this.tw += (tw - this.tw) * (1 - Math.exp(-dt * 11))
    if (this.moving) {
      // start with the foot that already trails behind
      if (!was) { const b = this.feet.map(f => (f.x - x) * dx + (f.z - z) * dz), i = b[0] < b[1] ? 0 : 1; this.ph = D - this.feet[i].ph + .02 }
      this.ph = (this.ph + sp * dt / C) % 1
      for (const f of this.feet) {
        const p = (this.ph + f.ph) % 1, sw = p >= D; if (sw && !f.up) { f.up = true; f.fx = f.x; f.fz = f.z; f.fy = f.pitch } const t = sw ? (p - D) / (1 - D) : p / D
        if (f.up) { const rem = sw ? (1 - t) * (1 - D) * C : 0, fr = C * D * mx(.5, .31, this.run), [hx, hz] = this.home(f, this.yaw, x, z), tx = hx + dx * (rem + fr), tz = hz + dz * (rem + fr); if (!sw) { f.up = false; f.x = tx - dx * p * C; f.z = tz - dz * p * C } else { const e = t * t * (3 - 2 * t); f.x = f.fx + (tx - f.fx) * e; f.z = f.fz + (tz - f.fz) * e } f.yaw += wr(this.yaw + this.tw * .9 - f.s * mx(-.1, -.02, this.run) - f.yaw) * (1 - Math.exp(-dt * 16)) }
        f.t = t; const off = mx(.55, .85, this.run), fw = this.back ? -.35 : 1
        if (f.up) { f.pitch = fw * (t < .3 ? mx(off, mx(.55, 1.15, this.run), t / .3) : mx(mx(.55, 1.15, this.run), mx(-.28, -.1, this.run), sm(.3, .92, t))); f.h = Math.sin(Math.PI * Math.pow(t, mx(.85, .72, this.run))) * mx(.055, .3, this.run) * U * st.lift } else { f.pitch = t < .16 ? fw * mx(mx(-.28, -.1, this.run), 0, t / .16) : fw * off * Math.pow(cl((t - mx(.58, .45, this.run)) / mx(.42, .55, this.run)), 1.6); f.h = 0 }
      }
    } else {
      // standing: finish the step, then shuffle a foot only when the body has turned or drifted away from it
      const busy = this.feet.some(f => f.up); let best: Foot | null = null, bd = 1
      for (const f of this.feet) { const [hx, hz] = this.home(f, this.yaw, x, z), out = this.yaw + f.s * .16; if (was && f.up) { f.fx = f.x; f.fz = f.z; f.t = Math.min(f.t, .5) }
        if (f.up) { f.t = Math.min(1, f.t + dt / .24); const e = f.t * f.t * (3 - 2 * f.t); f.x = f.fx + (hx - f.fx) * e; f.z = f.fz + (hz - f.fz) * e; f.yaw += wr(out - f.yaw) * (1 - Math.exp(-dt * 18)); f.h = Math.sin(Math.PI * f.t) * .07 * U; f.pitch = Math.sin(Math.PI * f.t) * .35; if (f.t >= 1) { f.up = false; f.h = 0; f.pitch = 0 } }
        else { f.pitch *= Math.exp(-dt * 14); const d = Math.max(Math.hypot(hx - f.x, hz - f.z) / (.13 * U), Math.abs(wr(out - f.yaw)) / .5); if (d > bd) { bd = d; best = f } } }
      if (best && (!busy || bd > 2.6)) { best.up = true; best.t = 0; best.fx = best.x; best.fz = best.z }
    }
  }
  /** trunk and arms in time with the feet */
  upper(): Pose {
    const st = this.st, a = this.amt, r = this.run, c = Math.cos(this.ph * T2), s = this.feet[0]?.s ?? 1, A = mx(.34, .78, r) * a * st.arms, cl2 = Math.cos((this.ph - .04) * T2), sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), af = cl((this.a.x * sy + this.a.y * cy) * .011, -.16, .16), al = cl((this.a.x * cy - this.a.y * sy) * .009, -.13, .13), ln = (this.back ? -.35 : 1) * cl(this.n * .038, 0, .23) * st.lean * a, yw = s * c * mx(.09, .17, r) * a, el = mx(.28, 1.15, r) * a
    return { hips: [ln * .45 + af * .5, -yw + this.tw, -al * .5], spine: [ln * .5 + af * .5 + .02, yw * .9 - this.tw * .5, -al * .5], chest: [.03 + ln * .25 + .02 * a * Math.cos(this.ph * 2 * T2), yw * 1.15 - this.tw * .5, 0], head: [-ln * 1.05 - af * .8 - .03, -yw * .95, al * .7], armL: [A * cl2 + .06 * a, 0, .13 + .05 * r], foreL: [-.14 - el * (1 - .32 * cl2), 0, 0], armR: [-A * cl2 + .06 * a, 0, -.13 - .05 * r], foreR: [-.14 - el * (1 + .32 * cl2), 0, 0] }
  }
  /** after the pose: weight over the feet, then both legs. k = how much the feet rule (0 while rolling or falling) */
  solve(a: Actor, dt: number, k = 1, y = 0) {
    if (!this.feet.length) return; this.w += (k - this.w) * (1 - Math.exp(-dt * (k > this.w ? 14 : 30))); const w = this.w, hb = a.bones.hips, H = a.rest.hips, U = this.U, st = this.st, r = this.run; if (w < .01) { if (k < .5) for (const f of this.feet) f.up = false; return }
    const mid = this.D / 2, b2 = Math.cos((this.ph - mid) * 2 * T2), b1 = Math.cos((this.ph - mid) * T2), s0 = this.feet[0].s, A = this.amt, bob = mx(.016, -.034, r) * b2 * A, sway = s0 * b1 * mx(.028, .014, r) * A * st.sway, drop = -(mx(.012, .02, A) + .045 * r * A + .05 * this.brace) * st.crouch
    // standing on one leg while the other steps: shift over it
    let sx = 0; if (!this.moving) for (const f of this.feet) if (f.up) sx -= f.s * Math.sin(Math.PI * f.t) * .035
    const ty = H.y + y * (1 - w) + (bob + drop) * U * w + y * .8 * w; hb.position.y += (ty - hb.position.y) * Math.min(1, dt * 40); const gx = H.x + (sway + sx) * U * w; hb.position.x += (gx - hb.position.x) * Math.min(1, dt * 22)
    E.set(0, 0, s0 * b1 * mx(.045, .06, r) * A * w, 'YXZ'); hb.quaternion.multiply(Q.setFromEuler(E)); if (a.bones.spine) { E.set(0, 0, -s0 * b1 * mx(.05, .06, r) * A * w); a.bones.spine.quaternion.multiply(Q.setFromEuler(E)) }
    QH.copy(hb.quaternion); QI.copy(QH).invert(); const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), sc = this.sc
    for (const f of this.feet) {
      const p = f.pitch, fy = wr(f.yaw - this.yaw), ball = .12 * U, a0 = f.ay, up = p > 0 ? a0 * Math.cos(p) + ball * Math.sin(p) : a0 + .05 * U * Math.sin(-p), fw = p > 0 ? ball - ball * Math.cos(p) + a0 * Math.sin(p) : 0
      const wx = (f.x - this.px) / sc, wz = (f.z - this.pz) / sc, lx = wx * cy - wz * sy + Math.sin(fy) * fw, lz = wx * sy + wz * cy + Math.cos(fy) * fw, ly = up + f.h / sc
      J.copy(f.hip).applyQuaternion(QH).add(hb.position); V.set(lx - J.x, ly - J.y, lz - J.z); const mxl = (f.l1 + f.l2) * .995, L = V.length(); if (L > mxl) { V.multiplyScalar(mxl / L) } const d = Math.max(Math.abs(f.l1 - f.l2) + .06, V.length()); V.applyQuaternion(QI)
      const kn = Math.PI - Math.acos(cl((f.l1 * f.l1 + f.l2 * f.l2 - d * d) / (2 * f.l1 * f.l2), -1, 1)), v0y = -f.l1 - f.l2 * Math.cos(kn), v0z = -f.l2 * Math.sin(kn), rz = Math.asin(cl(V.x / -v0y, -.9, .9)), y1 = v0y * Math.cos(rz), rx = Math.atan2(V.z, V.y) - Math.atan2(v0z, y1)
      const B = a.bones, leg = B['leg' + f.n], shin = B['shin' + f.n], foot = B['foot' + f.n]; E.set(wr(rx), 0, rz, 'XYZ'); QL.setFromEuler(E); if (w > .99) leg.quaternion.copy(QL); else leg.quaternion.slerp(QL, w); Q.setFromAxisAngle(X, kn); if (w > .99) shin.quaternion.copy(Q); else shin.quaternion.slerp(Q, w)
      QL.multiply(Q).premultiply(QH).invert(); E.set(p, fy, 0, 'YXZ'); QL.multiply(Q.setFromEuler(E)); if (w > .99) foot.quaternion.copy(QL); else foot.quaternion.slerp(QL, w)
    }
  }
}
