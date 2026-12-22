import * as THREE from 'three'
import type { Stage } from './stage'
const V = new THREE.Vector3()
interface Num { x: number; y: number; z: number; t: number; dur: number; s: string; col: string; size: number; vx: number; crit: boolean; key?: number; v?: number; top?: number; age: number }
/** crisp 2D layer above the 3D view: damage numbers, health bars, loot labels */
export class Overlay {
  c: CanvasRenderingContext2D; nums: Num[] = []; w = 1; h = 1; d = 1; k = 1; showNums = true
  constructor(public cv: HTMLCanvasElement, public st: Stage) { this.c = cv.getContext('2d')! }
  resize(w: number, h: number, dpr: number) { this.d = Math.min(2, dpr); this.w = w; this.h = h; this.cv.width = Math.round(w * this.d); this.cv.height = Math.round(h * this.d); this.k = Math.max(.72, Math.min(1.15, Math.min(w, h) / 820)) }
  proj(x: number, y: number, z: number): [number, number] | null { V.set(x, y, z).project(this.st.cam); if (V.z > 1 || Math.abs(V.x) > 1.15 || Math.abs(V.y) > 1.2) return null; return [(V.x * .5 + .5) * this.w, (-V.y * .5 + .5) * this.h] }
  num(x: number, y: number, z: number, s: string, col: string, size: number, crit = false, key?: number, v?: number) {
    if (!this.showNums) return; if (key !== undefined && v !== undefined) { const n = this.nums.find(n => n.key === key && n.t < .34 && n.age < 1.1); if (n) { if (v > n.top!) { n.top = v; n.col = col } n.v! += v; n.s = fmt(n.v!); n.t = Math.min(n.t, .06); n.size = Math.max(n.size, Math.min(size * 1.3, n.size + .7)); if (crit && !n.crit) { n.crit = true; n.dur = .95 } return } }
    for (let k = 0; k < 4; k++) if (this.nums.some(n => n.t < .3 && Math.abs(n.x - x) + Math.abs(n.z - z) < 1.1 && Math.abs(n.y - y) < .36)) y += .42; else break
    if (this.nums.length >= (this.w * this.h < 5e5 ? 9 : 14)) this.nums.shift(); this.nums.push({ x, y, z, t: 0, age: 0, top: v, dur: crit ? .95 : .72, s, col, size, vx: (Math.random() - .5) * 46, crit, key, v })
  }
  begin() { const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h) }
  bar(x: number, y: number, z: number, w: number, f: number, col: string, ghost: number, o: { shield?: number; elite?: boolean; label?: string } = {}) {
    const p = this.proj(x, y, z); if (!p) return; const c = this.c, W = w * this.k, H = (o.elite ? 5 : 3.5) * this.k, X = Math.round(p[0] - W / 2), Y = Math.round(p[1]); c.globalAlpha = 1; c.fillStyle = 'rgba(4,8,12,.78)'; c.fillRect(X - 1.5, Y - 1.5, W + 3, H + 3); c.fillStyle = '#fff'; c.globalAlpha = .55; c.fillRect(X, Y, W * ghost, H); c.globalAlpha = 1; c.fillStyle = col; c.fillRect(X, Y, W * f, H)
    if (o.label) { c.font = `650 ${Math.max(12, 13 * this.k)}px "Hanken Grotesk Variable"`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(4,8,12,.85)'; c.strokeText(o.label, p[0], Y - 6); c.fillStyle = col; c.fillText(o.label, p[0], Y - 6) }
  }
  label(x: number, y: number, z: number, s: string, col: string, o: { size?: number; bg?: boolean; sub?: string } = {}) {
    const p = this.proj(x, y, z); if (!p) return; const c = this.c, S = Math.max(12, (o.size ?? 12) * this.k); c.globalAlpha = 1; c.font = `650 ${S}px "Hanken Grotesk Variable"`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width
    if (o.bg !== false) { c.fillStyle = 'rgba(5,9,14,.74)'; c.fillRect(p[0] - w / 2 - 7, p[1] - S * .82, w + 14, S * 1.64); c.fillStyle = col; c.fillRect(p[0] - w / 2 - 7, p[1] - S * .82, 2.5, S * 1.64) } c.fillStyle = col; c.fillText(s, p[0], p[1] + .5); if (o.sub) { c.font = `500 ${S * .82}px "Hanken Grotesk Variable"`; c.fillStyle = '#c9d4dc'; c.fillText(o.sub, p[0], p[1] + S * 1.6) } c.textBaseline = 'alphabetic'
  }
  /** arrow at the screen edge pointing to an off-screen objective */
  touch = false
  pointer(x: number, y: number, z: number, col: string, text: string) {
    V.set(x, y, z).project(this.st.cam); const behind = V.z > 1; let sx = (V.x * .5 + .5) * this.w, sy = (-V.y * .5 + .5) * this.h; if (behind) { sx = this.w - sx; sy = this.h - sy } const c = this.c, inn = !behind && sx > 60 && sx < this.w - 60 && sy > 90 && sy < this.h - 130
    const t = performance.now() / 1000, b = Math.sin(t * 4) * 3; c.globalAlpha = 1; c.fillStyle = col; if (inn) { c.beginPath(); c.moveTo(sx, sy + b); c.lineTo(sx - 7, sy - 10 + b); c.lineTo(sx + 7, sy - 10 + b); c.fill(); return }
    const cx = this.w / 2, cy = this.h / 2, a = Math.atan2(sy - cy, sx - cx), rx = this.w / 2 - 44, ry = this.h / 2 - (this.h < 520 ? 60 : 200), side = this.touch && Math.cos(a) > 0 && this.h < 520 ? 190 : 0, k = Math.min((rx - side) / Math.max(.001, Math.abs(Math.cos(a))), ry / Math.max(.001, Math.abs(Math.sin(a)))); const X = cx + Math.cos(a) * k, Y = cy + Math.sin(a) * k; c.save(); c.translate(X, Y); c.rotate(a); c.beginPath(); c.moveTo(13 + b * .5, 0); c.lineTo(-5, -9); c.lineTo(-1, 0); c.lineTo(-5, 9); c.fill(); c.restore(); c.font = `700 ${13 * this.k}px "Hanken Grotesk Variable"`; c.textAlign = 'center'; c.fillStyle = '#dfe8ee'; c.fillText(text, X, Y + 22)
  }
  draw(dt: number) {
    const c = this.c; c.textAlign = 'center'; for (let i = this.nums.length - 1; i >= 0; i--) { const n = this.nums[i]; n.t += dt; n.age += dt; if (n.t >= n.dur) { this.nums.splice(i, 1); continue } const p = this.proj(n.x, n.y, n.z); if (!p) continue; const u = n.t / n.dur, pop = n.t < .09 ? .5 + n.t / .09 * (n.crit ? 1.05 : .7) : n.crit ? 1.55 - Math.min(1, (n.t - .09) / .14) * .45 : 1.2 - Math.min(1, (n.t - .09) / .1) * .2, S = n.size * this.k * pop; c.globalAlpha = u > .65 ? 1 - (u - .65) / .35 : 1; const X = p[0] + n.vx * u, Y = p[1] - (1 - (1 - u) ** 2) * 46 * this.k; if (Y > this.h - (this.h < 520 ? 74 : 132) && Math.abs(X - this.w / 2) < 270 || Y < 74 && (X < 300 || X > this.w - 200)) continue
      c.font = `${n.crit ? 900 : 750} ${S}px "Anybody Variable"`; c.lineJoin = 'round'; c.lineWidth = Math.max(2.5, S * .17); c.strokeStyle = 'rgba(3,6,10,.9)'; c.strokeText(n.s, X, Y); c.fillStyle = n.col; c.fillText(n.s, X, Y) } c.globalAlpha = 1
  }
}
export const fmt = (n: number) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + 'k' : String(Math.round(n))
