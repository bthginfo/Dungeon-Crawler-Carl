import * as THREE from 'three'
import { noInput, type Input } from './sim/types'
import type { Stage } from './render/stage'
export type Device = 'kbm' | 'touch' | 'pad'
export type Act = 'inv' | 'talents' | 'quests' | 'plan' | 'pause' | 'skills' | 'confirm' | 'back' | 'labels'
const KEYS: Record<string, string> = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' }
const ray = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v2 = new THREE.Vector2(), hit = new THREE.Vector3()
/** Merges keyboard, mouse, touch and gamepad into one sim input. Taps are buffered for 160 ms so nothing is swallowed. */
export class Controls {
  down = new Set<string>(); mouse = { x: 0, y: 0, l: false, seen: false }; buf: Record<string, number> = {}; dev: Device = matchMedia('(pointer:coarse)').matches ? 'touch' : 'kbm'; stick = { x: 0, y: 0, on: false }; tAtk = false; tAim: { x: number; y: number } | null = null; skAim: { x: number; y: number } | null = null; padPrev: boolean[] = []; enabled = false; onAct: (a: Act) => void = () => { }; onDev: (d: Device) => void = () => { }; padAim: number | null = null
  constructor(public st: Stage, el: HTMLElement) {
    addEventListener('keydown', e => { if ((e.target as HTMLElement)?.tagName === 'INPUT') return; const k = e.code; if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(k) && this.enabled) e.preventDefault(); if (e.repeat) return; this.setDev('kbm'); this.down.add(k); const m: Record<string, Act> = { KeyI: 'inv', KeyB: 'inv', KeyT: 'talents', KeyK: 'skills', KeyJ: 'quests', KeyM: 'plan', Escape: 'pause' }; if (m[k]) this.onAct(m[k]); if (!this.enabled) return; if (k === 'Space' || k === 'ShiftLeft') this.tap('dodge'); if (/^Digit[1-4]$/.test(k)) this.tap('s' + (+k[5] - 1)); if (k === 'KeyC') this.tap('atk'); if (k === 'KeyQ') this.tap('pot'); if (k === 'KeyE' || k === 'KeyF') this.tap('use'); if (k === 'KeyR') this.tap('ult') })
    addEventListener('keyup', e => this.down.delete(e.code)); addEventListener('blur', () => { this.down.clear(); this.mouse.l = false; this.stick.on = false; this.stick.x = this.stick.y = 0; this.tAtk = false })
    el.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.setDev('kbm'); this.mouse.seen = true } })
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { this.setDev('touch'); return } this.setDev('kbm'); this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (!this.enabled) return; if (e.button === 0) { this.mouse.l = true; this.tap('atk') } if (e.button === 2) this.tap('s0') }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0) this.mouse.l = false })
  }
  setDev(d: Device) { if (this.dev !== d) { this.dev = d; this.onDev(d) } }
  tap(k: string) { this.buf[k] = performance.now() + 160 }
  clear() { this.buf = {}; this.mouse.l = false; this.tAtk = false }
  take(k: string) { const t = this.buf[k]; if (t && t > performance.now()) { return true } return false }
  /** screen-space vector (x right, y down) to world direction */
  world(x: number, y: number): [number, number] { const a = this.st.yaw, s = Math.sin(a), c = Math.cos(a); return [x * c + y * s, -x * s + y * c] }
  pads() {
    const p = navigator.getGamepads?.().find(p => p && p.connected); this.padAim = null; if (!p) return null; const b = p.buttons.map(b => b.pressed || b.value > .4), was = this.padPrev, hit = (i: number) => b[i] && !was[i]; const any = b.some(Boolean) || p.axes.some(a => Math.abs(a) > .35); if (any) this.setDev('pad')
    const T: Record<number, string> = { 0: 'dodge', 2: 's0', 3: 's1', 1: 's2', 5: 's3', 6: 'ult', 4: 'pot', 12: 'use' }; for (const i in T) if (hit(+i)) { if (this.enabled) this.tap(T[i]) } if (hit(9)) this.onAct('pause'); if (hit(8)) this.onAct('inv'); if (hit(13)) this.onAct('plan'); if (hit(0)) this.onAct('confirm'); if (hit(1) && !this.enabled) this.onAct('back'); this.padPrev = b
    let mx = p.axes[0], my = p.axes[1]; const l = Math.hypot(mx, my); if (l < .2) mx = my = 0; const ax = p.axes[2] ?? 0, ay = p.axes[3] ?? 0; if (Math.hypot(ax, ay) > .35) { const [x, z] = this.world(ax, ay); this.padAim = Math.atan2(x, z) } return { mx, my, atk: b[7] }
  }
  sample(px: number, pz: number): Input {
    const I = noInput(), pad = this.pads(); if (!this.enabled) return I; let x = 0, y = 0; for (const k of this.down) { const d = KEYS[k]; if (d === 'up') y--; else if (d === 'down') y++; else if (d === 'left') x--; else if (d === 'right') x++ } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } if (this.stick.on || this.stick.x || this.stick.y) { x = this.stick.x; y = this.stick.y } if (pad && (pad.mx || pad.my)) { x = pad.mx; y = pad.my } [I.mx, I.mz] = this.world(x, y)
    I.atk = this.mouse.l || this.down.has('KeyC') || this.tAtk || !!pad?.atk || this.take('atk'); I.dodge = this.take('dodge'); for (let i = 0; i < 4; i++) I.sk[i] = this.take('s' + i); I.ult = this.take('ult'); I.pot = this.take('pot'); I.use = this.take('use')
    if (this.dev === 'kbm' && this.mouse.seen) { v2.set(this.mouse.x / this.st.w * 2 - 1, -(this.mouse.y / this.st.h) * 2 + 1); ray.setFromCamera(v2, this.st.cam); pl.constant = -.5; if (ray.ray.intersectPlane(pl, hit)) { I.ax = hit.x; I.az = hit.z; I.aim = Math.atan2(hit.x - px, hit.z - pz) } } else if (this.padAim !== null) { I.aim = this.padAim; I.ax = px + Math.sin(this.padAim) * 6; I.az = pz + Math.cos(this.padAim) * 6 } else { const a = this.skAim ?? this.tAim; if (a) { const [wx, wz] = this.world(a.x, a.y); I.aim = Math.atan2(wx, wz); I.ax = px + wx * 9; I.az = pz + wz * 9 } }
    return I
  }
  /** after a sim step the one-shot actions that were accepted are consumed */
  eat(k: string) { delete this.buf[k] }
}
