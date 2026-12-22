const TAU = Math.PI * 2
/** Synthetic player. Skill 0..1 controls reaction to telegraphs, aim and skill use. Used for balancing and browser smoke tests. */
import type { Sim } from './game'
import { SUBSIZE } from './level'
import { noInput, type Input, type Poi } from './types'
import { itemPower, SLOTS, baseById, type Item } from '../data/items'
import { canLearn, slotFor, talentPoints, type Profile } from './profile'
import { TALENTS } from '../data/talents'
import { skillById } from '../data/skills'
export class Bot {
  path: Int16Array = new Int16Array(0); dist = new Int32Array(0); goal = ''; reT = 0; wob = 0; dodged = new Set<number>(); stuck = 0; lx = 0; lz = 0; detour = 0; da = 0; idle = 0; scanT = 0
  constructor(public s: Sim, public skill = .6, public branch = 0) { }
  free = new Uint8Array(0)
  /** cells the body fits into, computed once per level */
  scan() { const s = this.s, L = s.L, N = L.nw * L.nh, F = this.free = new Uint8Array(N); for (let i = 0; i < N; i++) if (!L.nav[i] && s.clear((i % L.nw + .5) * SUBSIZE, (Math.floor(i / L.nw) + .5) * SUBSIZE, s.P.r * .86)) F[i] = 1
    // drop pockets nobody can walk into, otherwise a target next to one has no path
    const W = L.nw, S = new Uint8Array(N), q = [this.snap(s.P.x, s.P.z)]; S[q[0]] = 1; for (let k = 0; k < q.length; k++) for (const o of [1, -1, W, -W]) { const j = q[k] + o; if (F[j] && !S[j]) { S[j] = 1; q.push(j) } } if (q.length > 200) F.set(S) }
  snap(x: number, z: number) { const W = this.s.L.nw, X = Math.floor(x / SUBSIZE), Z = Math.floor(z / SUBSIZE); let b = Z * W + X, bd = 1e9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const k = (Z + j) * W + X + i, d = Math.hypot((X + i + .5) * SUBSIZE - x, (Z + j + .5) * SUBSIZE - z); if (this.free[k] && d < bd) { bd = d; b = k } } return b }
  field(tx: number, tz: number) {
    const s = this.s, L = s.L, W = L.nw, N = W * L.nh; if (this.free.length !== N) this.scan(); const F = this.free, D = this.dist.length === N ? this.dist : (this.dist = new Int32Array(N)); D.fill(1e9); const q = new Int32Array(N); let a = 0, b = 0; const st = this.snap(tx, tz); D[st] = 0; q[b++] = st
    while (a < b) { const i = q[a++]; for (const o of [1, -1, W, -W]) { const j = i + o; if (j < 0 || j >= N || D[j] < 1e9 || !F[j]) continue; D[j] = D[i] + 1; q[b++] = j } }
  }
  dir(x: number, z: number): [number, number] {
    const W = this.s.L.nw; let c = Math.floor(z / SUBSIZE) * W + Math.floor(x / SUBSIZE); if (!this.free[c]) { c = this.snap(x, z); return [(c % W + .5) * SUBSIZE - x, (Math.floor(c / W) + .5) * SUBSIZE - z] }
    let t = c; for (let n = 0; n < 3; n++) { let bd = this.dist[t], bi = t; for (const o of [1, -1, W, -W]) if (this.dist[t + o] < bd) { bd = this.dist[t + o]; bi = t + o } if (bi === t) break; if (n && !this.line(c, bi)) break; t = bi } return t === c ? [0, 0] : [(t % W + .5) * SUBSIZE - x, (Math.floor(t / W) + .5) * SUBSIZE - z]
  }
  line(a: number, b: number) { const W = this.s.L.nw, x0 = a % W, z0 = Math.floor(a / W), x1 = b % W, z1 = Math.floor(b / W); for (let i = Math.min(x0, x1); i <= Math.max(x0, x1); i++) for (let j = Math.min(z0, z1); j <= Math.max(z0, z1); j++) if (!this.free[j * W + i]) return false; return true }
  think(dt: number): Input {
    const s = this.s, P = s.P, I = noInput(), rng = s.rng; if (P.dead || s.done) return I
    if (s.offer) { s.takeBoon(s.offer[rng.int(0, s.offer.length - 1)], s.pois.find(p => p.type === 'shrine' && !p.used && Math.hypot(p.x - P.x, p.z - P.z) < p.r + 1.5)?.id) }
    let foe = s.closest(P.x, P.z, 13); if (foe && !s.open && !s.roomSt[foe.room] && !s.los(P.x, P.z, foe.x, foe.z)) { foe = null; let bd = 13; for (const m of s.mobs) if (s.alive(m) && (s.roomSt[m.room] || s.los(P.x, P.z, m.x, m.z))) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; foe = m } } } const C = s.p.cls, melee = C === 'brecher' || C === 'klinge' || C === 'maske', reach = C === 'dompteur' ? 3.2 : melee ? 1.4 : C === 'pyro' ? 5.5 : 6
    if (P.hp < s.S.maxHp * .4) I.pot = true
    const co = s.course; if (co) { const id = co.near || !co.i ? co.step.id : ''; if (id === 'anlegen') autoGear(s.p, s.loot); if (id === 'quote') { I.use = true; return I } if (id === 'skill' && foe) I.sk[0] = s.ready(s.sk(s.p.slots[0]!)); if (id === 'rolle') { const t = s.teles.find(t => t.mob); if (t && t.t > .5 + (1 - this.skill) * .5) { I.mx = Math.sin(co.tried); I.mz = Math.cos(co.tried); I.dodge = true } return I } if (!foe && co.mark && id !== 'aufzug') { if ((this.reT -= dt) <= 0) { this.reT = .4; this.field(co.mark.x, co.mark.z) } [I.mx, I.mz] = this.dir(P.x, P.z); if (P.use && s.tick % 10 === 0) I.use = true; return I } }
    const H = s.hold; if (H && Math.hypot(P.x - H.p.x, P.z - H.p.z) > H.p.r - .3 ) { if ((this.reT -= dt) <= 0) { this.reT = .4; this.field(H.p.x, H.p.z) } [I.mx, I.mz] = this.dir(P.x, P.z); if (foe) { I.atk = true; I.aim = Math.atan2(foe.x - P.x, foe.z - P.z) } return I }
    if (s.sweep?.on && s.sweep.x - P.x < 5 && !s.gates.length) { const e = s.pois.find(p => p.type === 'exit')!; if ((this.reT -= dt) <= 0) { this.reT = .4; this.field(e.x, e.z) } [I.mx, I.mz] = this.dir(P.x, P.z); return I }
    if (H && !foe) return I
    if (foe) {
      const dx = foe.x - P.x, dz = foe.z - P.z, d = Math.hypot(dx, dz) - foe.r, a = Math.atan2(dx, dz); I.aim = a + (rng.next() - .5) * (1 - this.skill) * .5; I.ax = foe.x; I.az = foe.z; const see = s.los(P.x, P.z, foe.x, foe.z)
      const want = reach; if (!see || d > want + .4) { if (see && d < 6) { I.mx = dx; I.mz = dz } else { if ((this.reT -= dt) <= 0) { this.reT = .4; this.goal = 'foe'; this.field(foe.x, foe.z) } [I.mx, I.mz] = this.dir(P.x, P.z) } } else if (!melee && d < reach * .55) { I.mx = -dx; I.mz = -dz } else { const o = Math.sin(s.time * 1.3) > 0 ? 1 : -1; I.mx = dz * o * .6; I.mz = -dx * o * .6 }
      I.atk = see && d < (melee ? 2 : C === 'dompteur' ? 4 : 10); if (rng.chance(dt * (1 + this.skill * 5)) && see) { const n = s.near(P.x, P.z, 4.5).length; for (let i = 0; i < 4; i++) { const id = s.p.slots[i]; if (!id) continue; const k = skillById[id]; if (!s.ready(k)) continue; if (k.kind === 'nova' && d > k.r!) continue; if (k.kind === 'melee' && d > k.range! * .85) continue; if (k.kind === 'zone' && !k.range && d > k.r!) continue; if (k.kind === 'rewind' && P.hp > s.S.maxHp * .5) continue; if ((k.kind === 'spin') && d > 3) continue; I.sk[i] = true; break } if (P.ult >= 100 && (n > 3 || s.boss)) I.ult = true }
      // read telegraphs
      for (const t of s.teles) { if (!t.mob || t.t < .18 + (1 - this.skill) * .3) continue; const tx = P.x - t.x, tz = P.z - t.z, q = Math.hypot(tx, tz); let inn = false, ex = 0, ez = 0; if (t.shape === 'circle') { inn = q < t.r + .4; ex = tx || 1; ez = tz } else if (t.shape === 'cone') { inn = q < t.r + .4 && Math.abs(Math.atan2(Math.sin(Math.atan2(tx, tz) - t.rot), Math.cos(Math.atan2(tx, tz) - t.rot))) < t.arc / 2 + .2; ex = tx || .1; ez = tz } else { const f = tx * Math.sin(t.rot) + tz * Math.cos(t.rot), g = tx * Math.cos(t.rot) - tz * Math.sin(t.rot); inn = f > -.5 && f < t.r + .5 && Math.abs(g) < t.w / 2 + .5; const o = g >= 0 ? 1 : -1; ex = Math.cos(t.rot) * o; ez = -Math.sin(t.rot) * o } if (!inn) continue; if (!this.dodged.has(t.id)) { this.dodged.add(t.id); (t as any).see = rng.chance(.25 + this.skill * .7) } if (!(t as any).see) continue; const l = Math.hypot(ex, ez) || 1; I.mx = ex / l; I.mz = ez / l; I.atk = false; if (t.dur - t.t < .22) I.dodge = true; break }
      // run with a sweeping beam, or roll through it
      for (const h of s.haz) if (h.reach[0] > 0 && h.on > .5) { const tx = P.x - h.x, tz = P.z - h.z, q = Math.hypot(tx, tz) || 1, w = h.kind === 'laser' ? .62 : .95; for (const k of [0, 1]) { if (q > h.reach[k] + .4) continue; const g = (Math.atan2(tx, tz) - h.rot - k * Math.PI) % TAU, da = g < 0 ? g + TAU : g; if (da * q > .5 + w * q * .55 || !rng.chance(.3 + this.skill * .7)) continue; if (da * q < .75) I.dodge = true; I.mx = -Math.cos(h.rot + k * Math.PI); I.mz = Math.sin(h.rot + k * Math.PI); if (q * w < 4.5 && da * q >= .75) { I.mx *= -1; I.mz *= -1 } } }
      if (Math.hypot(P.x - this.lx, P.z - this.lz) < .35) this.stuck += dt; else { this.stuck = 0; this.lx = P.x; this.lz = P.z } if (this.stuck > 1.6 && d > want + .6) { this.detour = .6; this.da = rng.range(0, 6.28); this.stuck = 0 } if (this.detour > 0) { this.detour -= dt; I.mx = Math.sin(this.da); I.mz = Math.cos(this.da) }
      for (const z of s.zones) if (z.mob && Math.hypot(z.x - P.x, z.z - P.z) < z.r + .2 && rng.chance(this.skill)) { I.mx = P.x - z.x || 1; I.mz = P.z - z.z; break }
      return I
    }
    // explore: nearest unopened reward, unvisited room, exit
    if ((this.reT -= dt) <= 0) {
      this.reT = .7; let g: Poi | null = null, bd = 1e9; this.field(P.x, P.z); const dd = (x: number, z: number) => this.dist[this.snap(x, z)]; let gx = 0, gz = 0, kind = ''
      for (const p of s.pois) { if (p.used || p.type === 'exit' || p.type === 'npc' || p.type === 'halt' || p.type === 'halten' && s.hold || s.sweep?.on && p.x > P.x + 5 || (p.tag === 'rad' && s.p.gold < s.wheelCost(p))) continue; let d = dd(p.x, p.z); if (d >= 1e9) for (const o of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) d = Math.min(d, dd(p.x + o[0], p.z + o[1])); if (s.roomSt[p.room] === 0) d += 25; if (d < bd) { bd = d; g = p; gx = p.x; gz = p.z; kind = 'poi' } }
      if (s.open && kind !== 'poi' && s.hunt) { gx = s.hunt.x; gz = s.hunt.z; kind = 'hunt' }
      for (const r of s.L.rooms) if (!s.roomSt[r.id] && !(s.sweep?.on && r.cx > P.x + 5)) { let d = dd(r.cx, r.cz) + (r.kind === 'boss' ? 400 : 0) + (r.kind === 'exit' ? 200 : 0), x = r.cx, z = r.cz; if (d >= 1e9) for (let i = 0; i < 30 && d >= 1e9; i++) { x = (r.x + rng.range(.5, r.w - .5)) * 2; z = (r.z + rng.range(.5, r.h - .5)) * 2; d = dd(x, z) } if (d < bd) { bd = d; g = null; gx = x; gz = z; kind = 'room' } }
      if (kind !== 'room' && s.L.rooms.some(r => !s.roomSt[r.id]) && s.time - this.scanT > 4) { this.scanT = s.time; this.scan() }
      if (!kind) { const e = s.pois.find(p => p.type === 'exit' && !p.used); if (e) { gx = e.x; gz = e.z; kind = 'exit' } }
      if (!kind) { const m = s.mobs.find(m => s.alive(m)); if (m) { gx = m.x; gz = m.z; kind = 'mob' } } this.goal = kind; const f = [gx, gz]; for (let i = 0; i < 30 && s.solid(f[0], f[1]); i++) { f[0] = gx + rng.range(-2, 2); f[1] = gz + rng.range(-2, 2) } this.field(f[0], f[1]); void g }
    [I.mx, I.mz] = this.dir(P.x, P.z); if (P.use && s.tick % 10 === 0) I.use = true
    if (Math.hypot(P.x - this.lx, P.z - this.lz) < .3) this.stuck += dt; else { this.stuck = 0; this.lx = P.x; this.lz = P.z } if (this.stuck > .8) { this.detour = .5; this.da = rng.range(0, 6.28); this.stuck = 0 } if (this.detour > 0) { this.detour -= dt; I.mx = Math.sin(this.da); I.mz = Math.cos(this.da); if (rng.chance(.1)) I.atk = true }
    return I
  }
}
export function autoGear(p: Profile, loot: Item[], branch = 0) {
  for (const it of [...loot, ...p.bag]) { const kind = baseById[it.base].slot, sl = slotFor(p, it, kind); const cur = p.equip[sl]; if (!cur || itemPower(it) > itemPower(cur)) p.equip[sl] = it }
  p.bag = []; for (const s of SLOTS) { const i = p.equip[s.id]; void i } let g = 60; while (talentPoints(p) > 0 && g--) { const t = TALENTS[p.cls].filter(t => canLearn(p, t.id)).sort((a, b) => (b.b === branch ? 10 : 0) + b.row + (b.flag ? .5 : 0) - ((a.b === branch ? 10 : 0) + a.row + (a.flag ? .5 : 0)))[0]; if (!t) break; p.talents[t.id] = (p.talents[t.id] ?? 0) + 1 }
}
