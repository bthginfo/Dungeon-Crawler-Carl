/** Floor plans. Every episode names one, so no two evenings feel like the same corridor with new wallpaper. */
import { C, CELL, type LevelBuilder, type Room, type RoomKind } from './level'
export type LayoutId = 'kette' | 'casting' | 'tunnel' | 'strasse' | 'gleis' | 'ring' | 'nabe' | 'inseln' | 'labyrinth' | 'arena' | 'spirale' | 'flucht' | 'passage' | 'zone'
type Plan = (b: LevelBuilder) => void
const kind = (b: LevelBuilder, i: number, n = b.spec.main): RoomKind => b.spec.kinds?.[i] ?? (i === 0 ? 'start' : i === n - 1 ? (b.spec.boss ? 'boss' : 'exit') : i % 4 === 3 ? 'elite' : 'combat')
const sideKind = (b: LevelBuilder, i: number): RoomKind => { const k = b.spec.sideKinds ?? ['treasure', 'shrine', 'event', 'treasure', 'combat']; return k[i % k.length] }
const tag = (b: LevelBuilder, r: Room, i: number) => { const t = b.spec.tags?.[i]; if (t) r.tag = t }
/** branches off to rooms that already stand */
function sides(b: LevelBuilder, n: number, from = 0) {
  const hosts = b.L.rooms.filter(r => r.kind !== 'boss' && r.kind !== 'exit' && r.kind !== 'start'); if (!hosts.length) return
  for (let i = 0; i < n; i++) for (let t = 0; t < 16; t++) if (b.addRoom(b.rng.pick(hosts), sideKind(b, from + i), b.rng.int(5, 7), b.rng.int(5, 6), false)) break
}
/** a random walk whose rooms get their size from a rule */
function walk(b: LevelBuilder, size: (k: RoomKind, i: number) => [number, number], dirs?: number[]) {
  let prev: Room | null = null; const { spec, L, rng } = b
  for (let i = 0; i < spec.main; i++) {
    const k = kind(b, i), [w, h] = size(k, i); const r: Room | null = b.addRoom(prev, k, w, h, true, dirs) ?? (dirs ? null : b.addRoom(L.rooms[rng.int(0, L.rooms.length - 1)], k, w, h, true)); if (!r) throw new Error('level: no space')
    tag(b, r, i); prev = r
  }
}
const kette: Plan = b => { const { rng } = b; walk(b, k => k === 'boss' ? [12, 11] : k === 'start' ? [6, 6] : k === 'exit' ? [7, 6] : [rng.int(6, 9), rng.int(6, 8)]); sides(b, b.spec.side) }
/** service tubes: long and narrow, wide only where something waits */
const tunnel: Plan = b => { const { rng } = b; walk(b, (k, i) => k === 'boss' ? [12, 11] : k === 'elite' ? [9, 8] : k === 'start' ? [5, 5] : k === 'exit' ? [7, 6] : i % 2 ? (rng.chance(.5) ? [rng.int(12, 16), 4] : [4, rng.int(11, 14)]) : [6, 6]); sides(b, b.spec.side) }
/** production halls: few, very long */
const strasse: Plan = b => { const { rng } = b; walk(b, (k, i) => k === 'boss' ? [12, 11] : k === 'start' ? [6, 6] : k === 'exit' ? [7, 6] : k === 'elite' ? [10, 9] : i % 2 ? [rng.int(16, 20), 6] : [7, rng.int(13, 16)]); sides(b, b.spec.side) }
const arena: Plan = b => { const { rng } = b; walk(b, k => k === 'boss' ? [15, 13] : k === 'start' ? [6, 6] : k === 'exit' ? [7, 7] : k === 'elite' ? [13, 12] : [rng.int(14, 17), rng.int(12, 14)]); sides(b, b.spec.side) }
/** three platforms with live tracks between them; the way zigzags from end to end */
const gleis: Plan = b => {
  const { rng, spec, L } = b, W = 38, x0 = 26, PH = 6, TH = 4, n = spec.main, seg = Math.ceil((n - 1) / 3), z0 = 66; let i = 0, prev: Room | null = null
  for (let p = 0; p < 3; p++) {
    const z = z0 - p * (PH + TH), k = p === 2 ? n - 1 - seg * 2 : seg, w = Math.floor(W / k)
    for (let q = 0; q < k; q++) { const c = p % 2 ? k - 1 - q : q, r = b.put(x0 + c * w, z, c === k - 1 ? W - c * w : w, PH, kind(b, i, n), true, i); tag(b, r, i); if (prev) { r.links.push(prev.id); prev.links.push(r.id) } prev = r; i++ }
    if (p < 2) {
      for (let j = 0; j < TH; j++) for (let a = -2; a < W + 2; a++) b.set(x0 + a, z - TH + j, C.Track)
      const zz = (z - TH / 2) * CELL, gx = p % 2 ? x0 : x0 + W - 4
      for (const o of [-1.9, 1.9]) { for (let a = -2; a < W + 2; a++) b.prop('z_track', (x0 + a + .5) * CELL, zz + o, Math.PI / 2); L.haz.push({ kind: 'zug', room: -1, x: o < 0 ? (x0 - 2) * CELL : (x0 + W + 2) * CELL, z: zz + o, rot: o < 0 ? Math.PI / 2 : -Math.PI / 2, len: (W + 4) * CELL, off: rng.range(0, 3) + (o > 0 ? 2.8 : 0) }) }
      // fences along both edges leave a single crossing
      for (const e of [z, z - TH]) for (let a = 0; a < W; a++) if (a + x0 < gx || a + x0 >= gx + 4) b.prop('u_barrier', (x0 + a + .5) * CELL, e * CELL, 0, { block: .8, tall: false, room: -1 })
      for (let a = 0; a < W; a += 6) b.light((x0 + a + 3) * CELL, 3.6, zz, '#ff4a3a', 9, .8, a % 12 ? { flick: 1 } : {})
    }
  }
  const last = prev!, bx = last.x === x0 ? x0 - 3 - 13 : last.x + last.w + 3; const r = b.put(bx, last.z - 4, 13, 11, kind(b, n - 1, n), true, n - 1); tag(b, r, n - 1); if (!b.span(last, r)) throw new Error('gleis')
  for (const r of L.rooms) if (r.w === 13 || r.z === z0) for (let t = 0; t < 6 && L.rooms.length < n + spec.side; t++) if (r.kind === 'combat') { b.addRoom(r, sideKind(b, L.rooms.length - n), rng.int(5, 7), 5, false, [3]); break }
}
/** eight rooms around a well; the last one sits in the middle */
const ring: Plan = b => {
  const { rng, spec } = b, n = spec.main, at = [[0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2]], m = Math.min(8, n - 1), G = 16, R: Room[] = [], turn = rng.chance(.5)
  for (let i = 0; i < m; i++) { let [gx, gz] = at[i]; if (turn) [gx, gz] = [2 - gz, 2 - gx]; const k = kind(b, i, n), big = k === 'elite', w = k === 'start' ? 6 : big ? 9 : rng.int(7, 9), h = k === 'start' ? 6 : big ? 8 : rng.int(6, 8), r = b.put(21 + gx * G + ((10 - w) >> 1), 22 + gz * G + ((10 - h) >> 1), w, h, k, true, i); tag(b, r, i); if (i && !b.span(R[i - 1], r)) throw new Error('ring'); R.push(r) }
  if (m === 8) b.span(R[7], R[0]); const k = kind(b, n - 1, n), w = k === 'boss' ? 12 : 9, h = k === 'boss' ? 11 : 8, c = b.put(21 + G + ((10 - w) >> 1), 22 + G + ((10 - h) >> 1), w, h, k, true, n - 1); tag(b, c, n - 1); if (!b.span(R[m - 1], c)) throw new Error('ring'); sides(b, spec.side)
}
/** a hall with three wings; whoever has been to the end of each may take the lift he came with */
const nabe: Plan = b => {
  const { rng, spec, L } = b, hall = b.put(40, 44, 15, 12, 'start', true, 0), per = Math.ceil((spec.main - 1) / 3); let i = 1
  for (const d of rng.shuffle([0, 1, 2])) { let prev = hall; for (let q = 0; q < per && i < spec.main; q++, i++) { const end = q === per - 1 || i === spec.main - 1, k: RoomKind = end ? 'elite' : 'combat', r: Room | null = b.addRoom(prev, k, rng.int(7, 9), rng.int(7, 8), true, [d]); if (!r) throw new Error('nabe'); r.depth = i; if (end && spec.tags) { const t = Object.values(spec.tags)[0]; if (t) r.tag = t } prev = r } }
  b.exitAtStart = true; sides(b, spec.side); void L
}
/** many small islands over the shaft */
const inseln: Plan = b => {
  const { rng, spec } = b, GX = 5, GZ = 5, S = 12, seen = new Map<number, Room>(), path: number[] = [], key = (x: number, z: number) => z * GX + x
  const go = (x: number, z: number): boolean => { path.push(key(x, z)); if (path.length === spec.main) return true; for (const [dx, dz] of rng.shuffle([[1, 0], [0, -1], [-1, 0], [0, 1]])) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= GX || Z >= GZ || path.includes(key(X, Z))) continue; if (go(X, Z)) return true } path.pop(); return false }
  if (!go(0, GZ - 1)) throw new Error('inseln'); let prev: Room | null = null
  const cell = (k: number, kd: RoomKind, main: boolean, d: number) => { const x = k % GX, z = Math.floor(k / GX), w = kd === 'boss' ? 10 : kd === 'elite' ? 8 : rng.int(4, 6), h = kd === 'boss' ? 9 : kd === 'elite' ? 7 : rng.int(4, 6); const r = b.put(18 + x * S + ((9 - w) >> 1), 18 + z * S + ((9 - h) >> 1), w, h, kd, main, d); seen.set(k, r); return r }
  path.forEach((k, i) => { const r = cell(k, kind(b, i), true, i); tag(b, r, i); if (prev && !b.span(prev, r)) throw new Error('inseln'); prev = r })
  let s = 0; for (const k of rng.shuffle(path.slice(1, -1))) for (const o of rng.shuffle([1, -1, GX, -GX])) { const q = k + o; if (s >= spec.side || q < 0 || q >= GX * GZ || seen.has(q) || (Math.abs(o) === 1 && Math.floor(q / GX) !== Math.floor(k / GX))) continue; const r = cell(q, sideKind(b, s), false, seen.get(k)!.depth + 1); if (b.span(seen.get(k)!, r)) s++; else throw new Error('inseln') }
  // shortcuts
  for (const [k, r] of seen) if (rng.chance(.35)) { const o = seen.get(k + 1); if (o && (k + 1) % GX && !r.links.includes(o.id) && o.kind !== 'boss' && o.kind !== 'exit' && r.kind !== 'boss' && r.kind !== 'exit') b.span(r, o) }
}
/** close rooms in a grid, dead ends included */
const labyrinth: Plan = b => {
  const { rng, spec } = b, GX = 4, GZ = 4, SX = 11, SZ = 10, N = GX * GZ, par = new Array(N).fill(-1), dep = new Array(N).fill(-1), s0 = (GZ - 1) * GX, st = [s0]; dep[s0] = 0
  while (st.length) { const k = st[st.length - 1], o = rng.shuffle([1, -1, GX, -GX]).find(o => { const q = k + o; return q >= 0 && q < N && dep[q] < 0 && !(Math.abs(o) === 1 && Math.floor(q / GX) !== Math.floor(k / GX)) }); if (o === undefined) { st.pop(); continue } par[k + o] = k; dep[k + o] = dep[k] + 1; st.push(k + o) }
  const leaf = [...Array(N).keys()].filter(k => !par.includes(k) && k !== s0), end = leaf.sort((a, c) => dep[c] - dep[a])[0]; if (dep[end] < 5) throw new Error('labyrinth'); const way: number[] = []; for (let k = end; k >= 0; k = par[k]) way.unshift(k)
  const dead = leaf.filter(k => k !== end), keep = new Set(way); for (const k of dead.slice(0, Math.max(2, spec.side))) for (let q = k; q >= 0; q = par[q]) keep.add(q)
  const R = new Map<number, Room>(), tags = Object.values(spec.tags ?? {}); let s = 0; const spots = dead.filter(k => keep.has(k))
  for (const k of [...keep].sort((a, c) => dep[a] - dep[c])) { const main = way.includes(k), i = way.indexOf(k), kd: RoomKind = k === s0 ? 'start' : k === end ? (spec.boss ? 'boss' : 'exit') : spots.includes(k) ? (tags.length && spots.indexOf(k) < tags.length ? 'quest' : sideKind(b, s++)) : main && i % 4 === 3 ? 'elite' : 'combat', w = kd === 'elite' || kd === 'boss' ? 8 : rng.int(6, 8), h = kd === 'elite' || kd === 'boss' ? 7 : rng.int(5, 7), r = b.put(24 + (k % GX) * SX + ((8 - w) >> 1), 26 + Math.floor(k / GX) * SZ + ((7 - h) >> 1), w, h, kd, main, dep[k]); if (kd === 'quest') r.tag = tags[spots.indexOf(k)]; R.set(k, r); if (par[k] >= 0 && !b.span(R.get(par[k])!, r)) throw new Error('labyrinth') }
  if (tags.some(t => !b.L.rooms.some(r => r.tag === t))) throw new Error('labyrinth')
  for (const [k, r] of R) for (const o of [1, GX]) { const q = R.get(k + o); if (q && !(o === 1 && (k + 1) % GX === 0) && !r.links.includes(q.id) && r.kind === 'combat' && q.kind === 'combat' && rng.chance(.5)) b.span(r, q) }
}
/** one long way round that ends in the middle */
const spirale: Plan = b => {
  const { rng, spec, L } = b, S: [number, number, number, number, RoomKind][] = [[20, 64, 6, 6, 'start'], [29, 64, 15, 6, 'combat'], [47, 62, 9, 8, 'elite'], [49, 44, 6, 15, 'combat'], [48, 32, 8, 8, 'combat'], [30, 32, 15, 6, 'combat'], [19, 31, 8, 8, 'elite'], [20, 42, 6, 13, 'combat'], [30, 44, 14, 13, spec.boss ? 'boss' : 'exit']]; let prev: Room | null = null
  S.forEach(([x, z, w, h, k], i) => { const r = b.put(x + 10, z, w, h, k, true, i); tag(b, r, i); if (prev && !b.span(prev, r)) throw new Error('spirale'); prev = r }); void rng; void L; sides(b, spec.side)
}
/** always onwards: the far end is the only way out */
const flucht: Plan = b => { const { rng } = b; walk(b, k => k === 'boss' ? [13, 11] : k === 'start' ? [7, 6] : k === 'exit' ? [8, 7] : [rng.int(9, 13), rng.int(6, 8)], [2]); const hosts = b.L.rooms.filter(r => r.kind === 'combat'); for (let i = 0; i < b.spec.side; i++) b.addRoom(hosts[Math.floor(i * hosts.length / b.spec.side)], sideKind(b, i), 5, 5, false, [i % 2 ? 1 : 3]) }
/** shopping arcade: one bright street, shops to both sides */
const passage: Plan = b => {
  const { rng, spec } = b, segs = 4, w = 11, x0 = 24, z0 = 46; let prev: Room | null = null; const hall: Room[] = []
  const st = b.put(x0 - 9, z0, 6, 6, 'start', true, 0); prev = st
  for (let i = 0; i < segs; i++) { const r = b.put(x0 + i * w, z0 - 1, w, 8, 'combat', true, i + 1); hall.push(r); if (i === 0) { if (!b.span(st, r)) throw new Error('passage') } else { r.links.push(prev.id); prev.links.push(r.id) } prev = r }
  const end = b.put(x0 + segs * w + 3, z0 - 3, spec.boss ? 13 : 8, spec.boss ? 11 : 8, spec.boss ? 'boss' : 'exit', true, segs + 1); if (!b.span(prev, end)) throw new Error('passage')
  const tags = Object.values(spec.tags ?? {}); let s = 0; const shops: [number, number][] = rng.shuffle([[0, 1], [1, 1], [2, 1], [3, 1], [0, 3], [1, 3], [2, 3], [3, 3]] as [number, number][])
  shops.slice(0, Math.min(8, spec.side + 3)).forEach(([h, d], i) => { const k: RoomKind = i < tags.length ? 'quest' : i < tags.length + 2 ? 'elite' : i < 8 && s < spec.side ? sideKind(b, s++) : 'combat', r = b.addRoom(hall[h], k, k === 'elite' ? 9 : 7, k === 'elite' ? 8 : 6, false, [d]); if (r && i < tags.length) r.tag = tags[i]; else if (i < tags.length) throw new Error('passage') })
}
/** casting: a straight line of small sets, one lesson each */
const casting: Plan = b => { const S: [number, number, RoomKind][] = [[7, 6, 'start'], [7, 6, 'quest'], [8, 6, 'quest'], [8, 7, 'quest'], [8, 6, 'quest'], [7, 6, 'quest'], [9, 8, 'exit']]; let x = 14, prev: Room | null = null; S.forEach(([w, h, k], i) => { const r = b.put(x, 46 - (i % 2), w, h, k, true, i); r.tag = 'stage' + i; if (prev && !b.span(prev, r)) throw new Error('casting'); prev = r; x += w + 3 }) }
export const LAYOUTS: Record<Exclude<LayoutId, 'zone'>, Plan> = { kette, casting, tunnel, strasse, gleis, ring, nabe, inseln, labyrinth, arena, spirale, flucht, passage }
