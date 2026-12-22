import type { Sim } from './game'
import type { Input, Mob } from './types'
import { CELL, isTall, type Room } from './level'
import { enemyById } from '../data/enemies'
import { rollItem } from '../data/items'
export type StepId = 'lauf' | 'schlag' | 'rolle' | 'skill' | 'schacht' | 'quote' | 'kiste' | 'anlegen' | 'trank' | 'kampf' | 'aufzug'
/** what is taught where: one small set after another */
export const STEPS: { id: StepId; room: number; need: number }[] = [
  { id: 'lauf', room: 0, need: 2 }, { id: 'schlag', room: 1, need: 3 }, { id: 'rolle', room: 2, need: 3 }, { id: 'skill', room: 3, need: 4 }, { id: 'schacht', room: 4, need: 1 }, { id: 'quote', room: 4, need: 1 },
  { id: 'kiste', room: 5, need: 1 }, { id: 'anlegen', room: 5, need: 1 }, { id: 'trank', room: 5, need: 1 }, { id: 'kampf', room: 6, need: 1 }, { id: 'aufzug', room: 6, need: 1 },
]
/** The casting: seven sets, eleven steps. Runs inside the simulation, so the synthetic players learn it as well. */
export class Course {
  i = 0; n = 0; t = 0; mark: { x: number; z: number } | null = null; own: Mob[] = []; wait = 0; tried = 0; used = false; ex = 0; atN = 0; gear = ''; hp0 = 0; rolls = 0; tel = 0; ledge: { x: number; z: number; a: number }[] = []; near = false; item: ReturnType<typeof rollItem> | null = null
  constructor(public s: Sim) {
    const L = s.L, c = L.rooms[5]; s.lock(L.rooms[0], true); s.roomSt[0] = 1; const q = s.pois.find(p => p.type === 'exit'); if (q) q.used = true
    s.pois.push({ id: s.nid++, type: 'chest', tag: 'big', x: c.cx, z: c.cz, r: 1.6, room: 5, used: false, hold: 0 }); this.begin()
  }
  get step() { return STEPS[this.i] }
  room(): Room { return this.s.L.rooms[this.step.room] }
  begin() {
    const s = this.s, r = this.room(); this.n = 0; this.t = 0; this.wait = 0; this.tried = 0; this.used = false; this.mark = null; this.atN = 0; this.rolls = s.p.st.perfect; this.gear = this.worn(); const id = this.step.id
    if (id === 'lauf') this.mark = { x: (r.x + r.w - 1.4) * CELL, z: (r.z + 1.4) * CELL }
    if (id === 'kiste') { const c = s.pois.find(p => p.type === 'chest')!; this.mark = { x: c.x, z: c.z } }
    if (id === 'trank') { s.P.pots = Math.max(1, s.P.pots); s.emit('boom', { x: s.P.x + .8, z: s.P.z + .5, r: 2, e: 'fire' }); s.P.hp = Math.min(s.P.hp, s.S.maxHp * .34); s.emit('ouch', { x: s.P.x, z: s.P.z, d: Math.round(s.S.maxHp * .6), f: .4, dx: 0, dz: 1 }) }
    if (id === 'schacht') this.rim(r)
    if (id === 'aufzug') { const q = s.pois.find(p => p.type === 'exit'); if (q) { q.used = false; this.mark = { x: q.x, z: q.z } } }
    s.emit('step', { id })
  }
  worn() { return Object.values(this.s.p.equip).map(i => i?.id ?? '').join() }
  /** spots right next to a drop without a wall */
  rim(r: Room) {
    const s = this.s; this.ledge = []; for (let x = r.x * CELL + 1; x < (r.x + r.w) * CELL - .5; x += .5) for (let z = r.z * CELL + 1; z < (r.z + r.h) * CELL - .5; z += .5) { if (!s.clear(x, z, .55)) continue; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, X = x + Math.sin(a) * 1.6, Z = z + Math.cos(a) * 1.6; if (!s.cellAt(X, Z) && !isTall(s.L, X, Z) && !isTall(s.L, x + Math.sin(a) * 1.1, z + Math.cos(a) * 1.1) && s.clear(x - Math.sin(a) * 2.4, z - Math.cos(a) * 2.4, .5)) { this.ledge.push({ x, z, a }); break } } }
  }
  dummy(x: number, z: number, hits: number, id = 'statist') { const s = this.s, m = s.spawn(enemyById[id], x, z, { room: this.step.room, add: true }); m.dummy = true; m.max = m.hp = s.S.dmg * hits; m.face = Math.atan2(s.P.x - x, s.P.z - z); this.own.push(m); return m }
  next() {
    const s = this.s, a = this.step; for (const m of this.own) if (s.alive(m)) s.kill(m, m.x - s.P.x, m.z - s.P.z, 'show'); this.own = []; s.emit('stepok', { id: a.id }); if (this.i >= STEPS.length - 1) return; this.i++
    if (this.step.room !== a.room) { s.roomSt[a.room] = 2; s.lock(s.L.rooms[a.room], false); this.near = false; this.mark = { x: this.room().cx, z: this.room().cz }; s.emit('stage', { room: this.step.room }) } else this.begin()
  }
  tick(dt: number, I: Input) {
    const s = this.s, P = s.P, r = this.room(); if (s.done) return
    // on the way to the next set
    if (!this.near && this.i) { if (s.roomSt[r.id] === 0) { const ix = P.x - r.x * CELL, iz = P.z - r.z * CELL; if (Math.min(ix, iz, r.w * CELL - ix, r.h * CELL - iz) < 1.7) return; s.roomSt[r.id] = 1; s.lock(r, true); this.near = true; this.begin() } return }
    this.t += dt; const id = this.step.id, live = this.own.filter(m => s.alive(m)); if (s.S.maxHp * .12 > P.hp) P.hp = s.S.maxHp * .3
    if (id === 'lauf') { const m = this.mark!; if (Math.hypot(m.x - P.x, m.z - P.z) < 1.3) { this.n++; s.emit('tick', {}); this.mark = { x: (r.x + 1.5) * CELL, z: (r.z + r.h - 1.5) * CELL }; if (this.n > 1) this.next() } return }
    if (id === 'schlag') { if (!this.own.length) for (const o of [-1.7, 0, 1.7]) this.dummy(r.cx + 1.6, r.cz + o, 4.2); this.n = this.own.length - live.length; if (this.n >= 3) this.next(); return }
    if (id === 'rolle') {
      if ((this.wait -= dt) <= 0) { this.wait = 2.7; const x = P.x, z = P.z, R = 2.3; let rolled = false; const d0 = P.dodge; this.tel = 1.15; s.tele({ shape: 'circle', x, z, r: R, dur: 1.15, own: 0, mob: true, elem: 'fire', fire: () => { rolled ||= P.inv > 0 || P.dodge < d0 || this.used; this.used = false; const inn = Math.hypot(P.x - x, P.z - z) < R; s.emit('boom', { x, z, r: R, e: 'fire', small: true }); this.tried++; if (inn && P.inv <= 0) { s.hurt(s.S.maxHp * .06, 'fire', x, z, { knock: 3 }); s.emit('miss', { why: 'hit' }) } else if (rolled) { this.n++; s.emit('tick', {}) } else s.emit('miss', { why: 'walk' }); if (this.step.id === 'rolle' && (this.n >= 3 || this.tried > 9)) this.next() } }) }
      if (I.dodge && this.tel > 0) this.used = true; this.tel -= dt; P.dodge = Math.max(P.dodge, 1); return
    }
    if (id === 'skill') { P.en = 100; if (P.cds[s.p.slots[0]!] > 1.5) P.cds[s.p.slots[0]!] = 1.5; if (P.act?.sk?.id === s.p.slots[0] || I.sk[0] && s.ready(s.sk(s.p.slots[0]!))) this.used = true; if (this.used) this.tried += dt; if (!live.length) { if (this.used && this.own.length) { this.n = this.step.need; this.next(); return } this.own = []; for (const [x, z] of [[0, 0], [1.3, .5], [.3, 1.4], [1.2, -1.1]]) this.dummy(r.cx + 1.4 + x, r.cz + z, 1.7) } this.n = this.used ? this.own.length - live.length : 0; return }
    if (id === 'schacht') { if (this.own.some(m => m.st === 'fall') || this.used) { this.used = true; if ((this.wait += dt) > 1.1) { this.n = 1; this.next() } return } if (!live.length) { if (this.own.length) this.tried++; if (this.tried > 5 || !this.ledge.length) { this.next(); return } this.own = []; const L = [...this.ledge].sort((a, b) => Math.hypot(b.x - P.x, b.z - P.z) - Math.hypot(a.x - P.x, a.z - P.z)), q = L[Math.floor(L.length * .5)]; this.dummy(q.x, q.z, 9); this.mark = { x: q.x, z: q.z } } return }
    if (id === 'quote') { if (this.t > 1.2 && (I.use || I.atk && this.t > 5) || this.t > 18) this.next(); return }
    if (id === 'kiste') { const c = s.pois.find(p => p.type === 'chest')!; if (c.used && !this.used) { this.used = true; const it = rollItem(s.rng, 2, 1, s.p.cls, { slot: 'waffe' }); this.item = it; s.delay(.7, () => { s.drop('item', c.x + .3, c.z + 1, 1, it); this.mark = { x: c.x + .3, z: c.z + 1 } }) } if (this.used) { const d = s.drops.find(d => d.item && d.item === this.item); if (d) { this.mark = { x: d.tx, z: d.tz }; if ((this.wait += dt) > 7) { d.tx = P.x; d.tz = P.z } } if (this.item && s.loot.includes(this.item)) this.next() } return }
    if (id === 'anlegen') { if (this.worn() !== this.gear || this.t > 90) this.next(); return }
    if (id === 'trank') { if (P.hp > s.S.maxHp * .52 || this.t > 40) this.next(); return }
    if (id === 'kampf') {
      if (!this.own.length) { const m = s.spawn(enemyById[s.o.ep.elites[0]], r.cx + 2, r.cz, { room: r.id, add: true }); m.max = m.hp = s.S.dmg * 26; m.dmg *= .55; m.title = 'Casting-Leitung'; this.own.push(m); s.emit('room', { kind: 'elite', name: m.d.name }) }
      const m = this.own[0]; if (this.own.length < 4 && m.hp < m.max * .55) for (const o of [-2, 0, 2]) { const q = s.spawn(enemyById.statist, r.cx + 2, r.cz + o, { room: r.id, add: true }); q.max = q.hp = s.S.dmg * 2.2; q.dmg *= .5; this.own.push(q) }
      if (this.own.length > 1 && !live.length) this.next(); else if (!s.alive(m) && this.own.length === 1) this.next(); return
    }
  }
}
