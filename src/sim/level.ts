import { Rng } from './rng'
import { PAL, SET_DECOR, type Pal } from '../data/decor'
import { LAYOUTS, type LayoutId } from './layouts'
import { makeZone, type ZoneSpec } from './zone'

/** World units are metres. One cell = 2 m. Floors float in a shaft; only N and W edges carry walls (camera looks from SE). */
export const CELL = 2, SUB = 4, SUBSIZE = CELL / SUB
export const enum C { Void = 0, Floor = 1, Alt = 2, Track = 3, Bridge = 4, House = 5, Lawn = 6 }
export type RoomKind = 'start' | 'combat' | 'elite' | 'treasure' | 'shrine' | 'event' | 'quest' | 'safe' | 'boss' | 'exit'
export interface Room { id: number; kind: RoomKind; x: number; z: number; w: number; h: number; depth: number; main: boolean; cx: number; cz: number; tag?: string; links: number[] }
export interface Prop { m: string; x: number; y: number; z: number; r: number; s: number; block?: number; tall?: boolean; breakable?: boolean; room: number }
export interface Light { x: number; y: number; z: number; r: number; g: number; b: number; rad: number; flick?: number; cone?: boolean }
export interface WallSeg { x: number; z: number; side: 'N' | 'W'; layer: number; room: number }
/** stage machinery that hurts everyone: train lane, gas burner, acid sprinkler, snow cannon, rotating laser */
export interface HazSpec { kind: 'zug' | 'gas' | 'spray' | 'wind' | 'laser' | 'magnet' | 'band'; room: number; x: number; z: number; rot: number; len: number; off: number }
/** a building of the open world: footprint in cells, height in floors, look, and whether its roof is gone */
export interface Bld { x: number; z: number; w: number; h: number; fl: number; style: number; seed: number }
/** colours and light level of one evening, laid over the palette of its set */
export type Mood = Partial<Pal> & { k?: number; tint?: string; sun?: { col: string; k: number; dir: [number, number, number] }; amb?: string; far?: [number, number]; haze?: number }
export interface Level {
  pal: Pal; mood: Mood; layout: LayoutId; blds: Bld[]; open: boolean
  /** groups that roam the streets of an open district */
  packs: { x: number; z: number; id: number }[]
  haz: HazSpec[]
  seed: number; set: number; w: number; h: number; cells: Uint8Array; roomOf: Int16Array; rooms: Room[]; props: Prop[]; lights: Light[]; walls: WallSeg[]
  edges: { x: number; z: number; r: number }[]; nav: Uint8Array; tall: Uint8Array; nw: number; nh: number; spawn: { x: number; z: number }; exit: { x: number; z: number; r: number } | null
  pois: { type: string; x: number; z: number; r: number; room: number; tag?: string }[]
}
export interface LevelSpec { set: number; seed: number; main: number; side: number; haz?: number; kinds?: Partial<Record<number, RoomKind>>; tags?: Record<number, string>; sideKinds?: RoomKind[]; boss?: boolean; hub?: boolean; layout?: LayoutId; mood?: Mood; zone?: ZoneSpec }

export const hex = (h: string): [number, number, number] => { const f = (i: number) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2; return [f(1), f(3), f(5)] }

export class LevelBuilder {
  L: Level; rng: Rng; P: Pal; exitAtStart = false
  constructor(public spec: LevelSpec) {
    const wide = spec.layout === 'flucht', w = wide ? 156 : 96, h = wide ? 60 : 96; this.P = { ...(PAL[spec.set] ?? PAL[1]), ...spec.mood }; this.rng = new Rng(spec.seed)
    this.L = { pal: this.P, mood: spec.mood ?? {}, layout: spec.layout ?? 'kette', blds: [], packs: [], open: !!spec.zone, seed: spec.seed, set: spec.set, w, h, cells: new Uint8Array(w * h), roomOf: new Int16Array(w * h).fill(-1), rooms: [], props: [], lights: [], walls: [], edges: [], nw: w * SUB, nh: h * SUB, nav: new Uint8Array(w * h * SUB * SUB), tall: new Uint8Array(w * h * SUB * SUB), spawn: { x: 0, z: 0 }, exit: null, pois: [], haz: [] }
  }
  at(x: number, z: number) { return x < 0 || z < 0 || x >= this.L.w || z >= this.L.h ? 0 : this.L.cells[z * this.L.w + x] }
  set(x: number, z: number, v: number, room = -1) { if (x > 0 && z > 0 && x < this.L.w - 1 && z < this.L.h - 1) { this.L.cells[z * this.L.w + x] = v; this.L.roomOf[z * this.L.w + x] = room } }
  prop(m: string, x: number, z: number, r = 0, o: Partial<Prop> = {}) { const p: Prop = { m, x, z, y: 0, r, s: 1, room: this.cur, ...o }; this.L.props.push(p); return p }
  light(x: number, y: number, z: number, col: string, rad: number, k = 1, o: Partial<Light> = {}) { let [r, g, b] = hex(col); const m = this.spec.mood; if (m) { k *= m.k ?? 1; if (m.tint) { const t = hex(m.tint), l = Math.max(r, g, b), n = Math.max(...t), q = Math.min(r, g, b) / l > .25 ? .75 : .12; r += (t[0] / n * l - r) * q; g += (t[1] / n * l - g) * q; b += (t[2] / n * l - b) * q } } this.L.lights.push({ x, y, z, r: r * k, g: g * k, b: b * k, rad, ...o }) }
  cur = 0

  /** builds until every room and point of interest can be reached on foot */
  build(): Level {
    if (this.spec.hub) return this.make(); let b: LevelBuilder = this
    for (let t = 1; ; t++) { let ok = false; try { b.make(); ok = b.connected() } catch { ok = false } if (ok || t > 40) return b.L; b = new LevelBuilder({ ...this.spec, seed: this.spec.seed + t * 7919 }) }
  }
  connected() {
    const { L } = this, W = L.nw, seen = new Uint8Array(W * L.nh), q: number[] = [], R = .42
    const open = (i: number) => { const x = (i % W + .5) * SUBSIZE, z = (Math.floor(i / W) + .5) * SUBSIZE; if (L.nav[i]) return false; for (let a = 0; a < 6; a++) if (blocked(L, x + Math.cos(a * Math.PI / 3) * R, z + Math.sin(a * Math.PI / 3) * R)) return false; return true }
    const s = Math.floor(L.spawn.z / SUBSIZE) * W + Math.floor(L.spawn.x / SUBSIZE); if (!open(s)) return false; seen[s] = 1; q.push(s); for (let k = 0; k < q.length; k++) for (const o of [1, -1, W, -W]) { const j = q[k] + o; if (!seen[j] && open(j)) { seen[j] = 1; q.push(j) } }
    for (const r of L.rooms) { let n = 0, a = 0; for (let z = r.z * SUB; z < (r.z + r.h) * SUB; z++) for (let x = r.x * SUB; x < (r.x + r.w) * SUB; x++) { const i = z * W + x; if (!L.nav[i]) { n++; if (seen[i]) a++ } } if (a < n * .5) return false }
    for (const p of L.pois) { let ok = false; const k = Math.ceil((p.r + .5) / SUBSIZE), X = Math.floor(p.x / SUBSIZE), Z = Math.floor(p.z / SUBSIZE); for (let j = -k; j <= k && !ok; j++) for (let i = -k; i <= k; i++) if (seen[(Z + j) * W + X + i] && Math.hypot(i, j) * SUBSIZE < p.r + .4) { ok = true; break } if (!ok) return false }
    this.reach = seen; return true
  }
  reach: Uint8Array | null = null
  make(): Level {
    const { spec, rng, L } = this
    if (spec.zone) return makeZone(this, spec.zone)
    if (spec.hub) this.addRoom(null, 'safe', 10, 8, true); else LAYOUTS[(spec.layout ?? 'kette') as Exclude<LayoutId, 'zone'>](this)
    for (const r of L.rooms) this.shape(r)
    this.surfaces()
    if (L.layout === 'strasse') for (const r of L.rooms) if (r.main && r.kind === 'combat' && Math.max(r.w, r.h) > 11) this.belts(r)
    for (const r of L.rooms) { this.cur = r.id; if (spec.haz && L.layout !== 'gleis' && r.w > 5 && r.h > 5 && (r.kind === 'combat' || r.kind === 'elite') && rng.chance(spec.haz)) this.machinery(r); SET_DECOR[spec.set](this, r) }
    if (!spec.hub) { const P = this.P; let n = 0; for (let z = 1; z < L.h - 1; z++) for (let x = 1; x < L.w - 1; x++) if (this.at(x, z) === C.Bridge && this.at(x - 1, z) !== C.Bridge && this.at(x, z - 1) !== C.Bridge) { let e = x, f = z; while (this.at(e, z) === C.Bridge) e++; while (this.at(x, f) === C.Bridge) f++; const wx = e - x > f - z; for (let q = wx ? x : z; q < (wx ? e : f); q += 2) { const X = (wx ? q + 1 : x + 1) * CELL, Z = (wx ? z + 1 : q + 1) * CELL; this.light(X, 1.5, Z, n++ % 2 ? P.b : P.a, 5, .85); this.light(X, 3, Z, '#c9dcf0', 6, .5) } } }
    this.bakeNav()
    const s = L.rooms[0]; L.spawn = { x: s.cx, z: s.cz + 1 }
    return L
  }
  /** a room at a fixed place */
  put(x: number, z: number, w: number, h: number, kind: RoomKind, main: boolean, depth: number): Room {
    const { L } = this; if (x < 2 || z < 2 || x + w > L.w - 2 || z + h > L.h - 2) throw new Error('level: outside'); for (let j = z; j < z + h; j++) for (let i = x; i < x + w; i++) if (this.at(i, j)) throw new Error('level: overlap')
    const r: Room = { id: L.rooms.length, kind, x, z, w, h, depth, main, cx: (x + w / 2) * CELL, cz: (z + h / 2) * CELL, links: [] }; L.rooms.push(r); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, z + j, C.Floor, r.id); return r
  }
  /** straight bridge where two rooms face each other */
  span(a: Room, b: Room): boolean {
    const { rng } = this, br: [number, number][] = [], x0 = Math.max(a.x, b.x) + 1, x1 = Math.min(a.x + a.w, b.x + b.w) - 3, z0 = Math.max(a.z, b.z) + 1, z1 = Math.min(a.z + a.h, b.z + b.h) - 3
    if (z1 >= z0) { const c = rng.int(z0, z1), l = a.x < b.x ? a : b, r = l === a ? b : a; for (let i = l.x + l.w; i < r.x; i++) br.push([i, c], [i, c + 1]) }
    else if (x1 >= x0) { const c = rng.int(x0, x1), l = a.z < b.z ? a : b, r = l === a ? b : a; for (let i = l.z + l.h; i < r.z; i++) br.push([c, i], [c + 1, i]) }
    if (!br.length || br.some(([i, j]) => this.at(i, j))) return false; for (const [i, j] of br) this.set(i, j, C.Bridge, b.id); a.links.push(b.id); b.links.push(a.id); return true
  }
  addRoom(from: Room | null, kind: RoomKind, w: number, h: number, main: boolean, only?: number[]): Room | null {
    const { L, rng } = this
    const mk = (x: number, z: number): Room => this.put(x, z, w, h, kind, main, from ? from.depth + 1 : 0)
    if (!from && this.spec.layout === 'flucht') return mk(L.w - 6 - w, (L.h - h) >> 1)
    if (!from) return mk(main && this.spec.main > 1 ? 12 : (L.w - w) >> 1, main && this.spec.main > 1 ? L.h - 14 - h : (L.h - h) >> 1)
    const dirs = only ?? rng.shuffle(main ? [0, 0, 1, 1, 2, 3] : [0, 1, 2, 3])
    for (const d of dirs) for (let t = 0; t < 4; t++) {
      const gap = rng.int(3, 5); let x: number, z: number
      if (d === 0) { x = from.x + from.w + gap; z = from.z + rng.int(-h + 4, from.h - 4) } else if (d === 1) { x = from.x + rng.int(-w + 4, from.w - 4); z = from.z - gap - h }
      else if (d === 2) { x = from.x - gap - w; z = from.z + rng.int(-h + 4, from.h - 4) } else { x = from.x + rng.int(-w + 4, from.w - 4); z = from.z + from.h + gap }
      if (x < 3 || z < 3 || x + w > L.w - 3 || z + h > L.h - 3) continue
      let ok = true; for (let j = z - 2; j < z + h + 2 && ok; j++) for (let i = x - 2; i < x + w + 2; i++) if (this.at(i, j)) { ok = false; break }
      if (!ok) continue
      // straight bridge in the overlap
      const br: [number, number][] = []
      if (d === 0 || d === 2) { const a = Math.max(from.z + 1, z + 1), b = Math.min(from.z + from.h - 3, z + h - 3); if (b < a) continue; const c = rng.int(a, b), x0 = d === 0 ? from.x + from.w : x + w, x1 = d === 0 ? x : from.x; for (let i = x0; i < x1; i++) br.push([i, c], [i, c + 1]) }
      else { const a = Math.max(from.x + 1, x + 1), b = Math.min(from.x + from.w - 3, x + w - 3); if (b < a) continue; const c = rng.int(a, b), z0 = d === 1 ? z + h : from.z + from.h, z1 = d === 1 ? from.z : z; for (let i = z0; i < z1; i++) br.push([c, i], [c + 1, i]) }
      if (br.some(([i, j]) => this.at(i, j))) continue
      const r = mk(x, z); for (const [i, j] of br) this.set(i, j, C.Bridge, r.id); r.links.push(from.id); from.links.push(r.id); return r
    }
    return null
  }
  /** carve notches/voids so rooms are not plain boxes; keeps doors connected */
  shape(r: Room) {
    const { rng } = this; if (this.spec.hub || this.spec.layout === 'casting' || r.w < 6 || r.h < 6 || ['gleis', 'passage'].includes(this.L.layout) && r.main) return
    const near = (x: number, z: number) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (this.at(x + i, z + j) === C.Bridge) return true; return false }
    const cut = (x0: number, z0: number, w: number, h: number) => { for (let j = z0; j < z0 + h; j++) for (let i = x0; i < x0 + w; i++) if (near(i, j)) return; for (let j = z0; j < z0 + h; j++) for (let i = x0; i < x0 + w; i++) this.set(i, j, C.Void) }
    const n = r.kind === 'boss' ? 2 : 1, k = r.kind === 'start' || r.kind === 'exit' ? .3 : .6
    if (rng.chance(k)) cut(r.x, r.z, rng.int(n, 2), rng.int(n, 2)); if (rng.chance(k)) cut(r.x + r.w - 2, r.z, 2, rng.int(n, 2)); if (rng.chance(k)) cut(r.x, r.z + r.h - 2, rng.int(n, 2), 2); if (rng.chance(k)) cut(r.x + r.w - 2, r.z + r.h - 2, 2, 2)
    if (r.kind === 'combat' && r.w >= 8 && r.h >= 7 && rng.chance(.4)) { const w = rng.int(1, r.w - 6), h = rng.int(1, r.h - 6); cut(r.x + ((r.w - w) >> 1), r.z + ((r.h - h) >> 1), w, h) }
  }
  surfaces() {
    const { L, rng } = this
    for (const r of L.rooms) {
      const style = rng.next()
      for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
        const x = r.x + i, z = r.z + j; if (this.at(x, z) !== C.Floor) continue
        if (this.L.layout === 'gleis' && r.main && r.w > 6 ? j === 0 || j === r.h - 1 : style < .3 && (i === 0 || j === 0 || i === r.w - 1 || j === r.h - 1)) this.set(x, z, C.Alt, r.id)
        else if (style > .72 && r.h >= 8 && Math.abs(j - (r.h >> 1)) <= 0 && r.kind !== 'start') this.set(x, z, C.Alt, r.id)
      }
    }
    for (let z = 1; z < L.h - 1; z++) for (let x = 1; x < L.w - 1; x++) {
      const c = this.at(x, z); if (!c) continue; const room = L.roomOf[z * L.w + x]
      const N = !this.at(x, z - 1), W = !this.at(x - 1, z), S = !this.at(x, z + 1), E = !this.at(x + 1, z)
      if (c !== C.Bridge) { if (N) L.walls.push({ x: x + .5, z, side: 'N', layer: 0, room }); if (W) L.walls.push({ x, z: z + .5, side: 'W', layer: 0, room }) }
      else { if (N) L.edges.push({ x: x + .5, z, r: Math.PI }); if (W) L.edges.push({ x, z: z + .5, r: -Math.PI / 2 }) }
      if (S) L.edges.push({ x: x + .5, z: z + 1, r: 0 }); if (E) L.edges.push({ x: x + 1, z: z + .5, r: Math.PI / 2 })
    }
  }
  /** conveyor belts run the length of a hall, two abreast in opposite directions where there is room */
  belts(r: Room) {
    const { L, rng } = this, hor = r.w > r.h, n = hor ? r.w : r.h, wd = hor ? r.h : r.w; for (const [k, dir] of [[.3, 1], [.72, -1]] as const) { if (k > .5 && wd < 6) continue; const line = ((hor ? r.z : r.x) + Math.round(wd * k)) * CELL + 1; let a = 2, b = n - 2; const solid = (i: number) => this.at(hor ? r.x + i : Math.floor(line / CELL), hor ? Math.floor(line / CELL) : r.z + i) > 0; while (a < b && !solid(a)) a++; while (b > a && !solid(b)) b--; for (let i = a; i < b; i++) if (!solid(i)) { b = i; break } if (b - a < 6) continue
      const s = ((hor ? r.x : r.z) + a) * CELL, len = (b - a) * CELL; void rng; L.haz.push({ kind: 'band', room: r.id, x: hor ? (dir > 0 ? s : s + len) : line, z: hor ? line : (dir > 0 ? s : s + len), rot: hor ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : dir > 0 ? 0 : Math.PI, len, off: 0 }) }
  }
  machinery(r: Room) {
    const { L, rng } = this, set = this.spec.set, off = rng.range(0, 4), H = (kind: HazSpec['kind'], x: number, z: number, rot = 0, len = 0, o = off) => L.haz.push({ kind, room: r.id, x, z, rot, len, off: o })
    if (set === 1) { const hor = r.w >= r.h, line = hor ? (r.z + rng.int(3, r.h - 3)) * CELL : (r.x + rng.int(3, r.w - 3)) * CELL; hor ? H('zug', (r.x - 1) * CELL, line, Math.PI / 2, (r.w + 2) * CELL) : H('zug', line, (r.z - 1) * CELL, 0, (r.h + 2) * CELL); for (let i = 0; i < (hor ? r.w : r.h); i++) this.prop('z_track', hor ? (r.x + i + .5) * CELL : line, hor ? line : (r.z + i + .5) * CELL, hor ? Math.PI / 2 : 0) }
    else if (set === 2) { const n = r.w * r.h > 48 ? 5 : 4; for (let i = 0; i < n; i++) for (let t = 0; t < 12; t++) { const x = (r.x + rng.int(1, r.w - 2) + .5) * CELL, z = (r.z + rng.int(1, r.h - 2) + .5) * CELL; if (this.free(x, z, 1) && !L.haz.some(h => h.kind !== 'band' && Math.hypot(h.x - x, h.z - z) < 3.4)) { this.prop('z_burner', x, z); H('gas', x, z, 0, 0, off + i * 1.15); break } } }
    else if (set === 3 || set === 5) { const s = this.spot(r, 1.5); if (s) { this.prop('z_base', s.x, s.z, rng.range(0, 6), { block: .42, tall: false }); H(set === 3 ? 'spray' : 'laser', s.x, s.z, rng.range(0, 6), set === 3 ? 4.6 : 12); this.light(s.x, 1.6, s.z, set === 3 ? '#8dff3a' : '#ff2036', 5, 1) } }
    else if (set === 6) { const s = this.spot(r, 1.9); if (s) { this.prop('z_magnet', s.x, s.z, rng.range(0, 6), { block: .66, tall: false }); H('magnet', s.x, s.z); this.light(s.x, 1.5, s.z, '#4affd8', 5, 1.2) } }
    else if (set === 4) { const w = L.walls.filter(w => w.room === r.id && (w.side === 'N' ? w.x > r.x + 2 && w.x < r.x + r.w - 2 : w.z > r.z + 2 && w.z < r.z + r.h - 2)); for (let t = 0; t < 10 && w.length; t++) { const k = rng.pick(w), n = k.side === 'N', x = k.x * CELL + (n ? 0 : 1.1), z = k.z * CELL + (n ? 1.1 : 0); if (!this.free(x, z, .75)) continue; const rot = n ? 0 : Math.PI / 2; this.prop('z_cannon', x, z, rot, { block: .7, tall: true }); H('wind', x + Math.sin(rot) * 1, z + Math.cos(rot) * 1, rot, (n ? r.h : r.w) * CELL - 1); this.light(x + Math.sin(rot) * 1.4, 1.4, z + Math.cos(rot) * 1.4, '#8fe0ff', 5, 1.1); break } }
  }
  bakeNav() {
    const { L } = this
    for (let z = 0; z < L.nh; z++) for (let x = 0; x < L.nw; x++) L.nav[z * L.nw + x] = ((c: number) => { if (c === C.House) L.tall[z * L.nw + x] = 1; return c && c !== C.House ? 0 : 1 })(L.cells[(z >> 2) * L.w + (x >> 2)])
    for (const w of L.walls) { const n = w.side === 'N'; for (let k = 0; k < SUB; k++) { const x = n ? Math.floor((w.x - .5) * SUB) + k : w.x * SUB - 1, z = n ? w.z * SUB - 1 : Math.floor((w.z - .5) * SUB) + k; L.tall[z * L.nw + x] = 1 } }
    for (const p of L.props) if (p.block) this.stamp(p.x, p.z, p.block, 1, !!p.tall)
  }
  stamp(x: number, z: number, rad: number, v: number, tall: boolean) { stampNav(this.L, x, z, rad, v, tall) }
  /** helpers for decor */
  wallSpots(r: Room, side: 'N' | 'W') { return this.L.walls.filter(w => w.room === r.id && w.side === side) }
  free(x: number, z: number, rad: number, room?: number) {
    for (const h of this.L.haz) if (h.kind === 'band') { const s = Math.sin(h.rot), c = Math.cos(h.rot), f = (x - h.x) * s + (z - h.z) * c, g = (x - h.x) * c - (z - h.z) * s; if (f > -rad && f < h.len + rad && Math.abs(g) < 1.3 + rad) return false }
    for (const p of this.L.props) if (p.block && Math.hypot(p.x - x, p.z - z) < rad + p.block) return false
    for (const p of this.L.pois) if (Math.hypot(p.x - x, p.z - z) < rad + p.r) return false
    for (let a = 0; a < 8; a++) { const X = Math.floor((x + Math.cos(a * .785) * rad) / CELL), Z = Math.floor((z + Math.sin(a * .785) * rad) / CELL); const c = this.at(X, Z); if (!c || c === C.Bridge || c === C.House) return false }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (this.at(Math.floor(x / CELL) + i, Math.floor(z / CELL) + j) === C.Bridge && Math.hypot(i, j) < 2.3) return false
    return true
  }
  spot(r: Room, rad: number, tries = 30): { x: number; z: number } | null { for (let i = 0; i < tries; i++) { const x = (r.x + this.rng.range(.4, r.w - .4)) * CELL, z = (r.z + this.rng.range(.4, r.h - .4)) * CELL; if (this.free(x, z, rad)) return { x, z } } return null }
  poi(type: string, x: number, z: number, r: number, tag?: string) { this.L.pois.push({ type, x, z, r, room: this.cur, tag }) }
}
export function stampNav(L: Level, x: number, z: number, rad: number, v: number, tall: boolean) {
  const a = Math.ceil(rad / SUBSIZE), X = Math.floor(x / SUBSIZE), Z = Math.floor(z / SUBSIZE)
  for (let j = -a; j <= a; j++) for (let i = -a; i <= a; i++) { const px = (X + i + .5) * SUBSIZE - x, pz = (Z + j + .5) * SUBSIZE - z; if (px * px + pz * pz <= rad * rad) { const k = (Z + j) * L.nw + X + i; if (k >= 0 && k < L.nav.length) { if (v) L.nav[k] = 1; else { const c = L.cells[((Z + j) >> 2) * L.w + ((X + i) >> 2)]; if (c && c !== C.House) L.nav[k] = 0 }; if (tall) L.tall[k] = v } } }
}
export const blocked = (L: Level, x: number, z: number) => { const X = Math.floor(x / SUBSIZE), Z = Math.floor(z / SUBSIZE); return X < 0 || Z < 0 || X >= L.nw || Z >= L.nh || L.nav[Z * L.nw + X] === 1 }
export const isTall = (L: Level, x: number, z: number) => { const X = Math.floor(x / SUBSIZE), Z = Math.floor(z / SUBSIZE); return X >= 0 && Z >= 0 && X < L.nw && Z < L.nh && L.tall[Z * L.nw + X] === 1 }
