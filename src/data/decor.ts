import type { LevelBuilder, Room } from '../sim/level'
import { CELL, C } from '../sim/level'
type Decor = (b: LevelBuilder, r: Room) => void
export interface Pal { a: string; b: string; c: string; warm: string; fog: string; key: string }
export const PAL: Record<number, Pal> = {
  0: { a: '#ff9a4a', b: '#19c8ff', c: '#ff2a6d', warm: '#ffb872', fog: '#0a1016', key: '#8fb6d8' },
  1: { a: '#ff1f6b', b: '#12d0ff', c: '#ff8a1c', warm: '#ffb060', fog: '#070d14', key: '#7fa8d0' },
  2: { a: '#ff7a1c', b: '#4aa8ff', c: '#ff3a2a', warm: '#ffb45e', fog: '#120c09', key: '#c9a88a' },
  3: { a: '#5affa0', b: '#5ab8ff', c: '#ff5ac0', warm: '#ffc65a', fog: '#07110d', key: '#8fc4b4' },
  4: { a: '#8fe0ff', b: '#ff2f4a', c: '#ffb84a', warm: '#ffcf90', fog: '#0b131c', key: '#9cc0e4' },
  5: { a: '#ff1f3c', b: '#8a5aff', c: '#dfe8ff', warm: '#ff8a7a', fog: '#08080d', key: '#96a0c8' },
  6: { a: '#ffb454', b: '#3fe0c0', c: '#d8485a', warm: '#ffcf90', fog: '#0e0a07', key: '#b8a98c' },
  7: { a: '#ff2f7a', b: '#22c8ff', c: '#ffb02e', warm: '#ffc07a', fog: '#0a121b', key: '#86a8d0' },
  8: { a: '#ff8a2c', b: '#3fd0c8', c: '#ff4a2a', warm: '#ffb050', fog: '#17130f', key: '#d0a070' },
  9: { a: '#ff9a5a', b: '#8ad0ff', c: '#ff5a8a', warm: '#ffd49a', fog: '#d9a07a', key: '#ffd0a0' },
  10: { a: '#b06aff', b: '#4affc8', c: '#ff2a55', warm: '#ffd0a0', fog: '#0d0b18', key: '#a8a0e0' },
}
const PI = Math.PI
/** shared set pieces */
export function common(b: LevelBuilder, r: Room, P: (typeof PAL)[1]) {
  const { rng } = b
  if (r.kind === 'start') { const N = b.wallSpots(r, 'N'); const w = N[N.length >> 1]; if (w) { b.prop('lift', w.x * CELL, w.z * CELL + .45, 0, { block: 1.1, tall: true }); b.light(w.x * CELL, 2.2, w.z * CELL + 1.4, b.exitAtStart ? '#3dff8e' : P.warm, 7, 1.6); if (b.exitAtStart) { b.L.exit = { x: w.x * CELL, z: w.z * CELL + 2.05, r: 1.5 }; b.poi('exit', w.x * CELL, w.z * CELL + 2.05, 1.6) } } }
  if (r.kind === 'exit' || r.kind === 'boss') {
    const N = b.wallSpots(r, 'N').sort((p, q) => Math.abs(p.x * CELL - r.cx) - Math.abs(q.x * CELL - r.cx)), w = N[0]
    if (w) { const x = w.x * CELL, z = w.z * CELL + .45; b.prop('lift', x, z, 0, { block: 1.1, tall: true }); b.L.exit = { x, z: z + 1.6, r: 1.5 }; b.poi('exit', x, z + 1.6, 1.6); b.light(x, 2.4, z + 1.2, '#3dff8e', 7, 1.4) }
  }
  if (r.kind === 'treasure') { b.poi('chest', r.cx, r.cz, 1.4, 'big'); b.light(r.cx, 1.4, r.cz, '#ffc24a', 6, 1.7) }
  if (r.kind === 'elite') { const s = b.spot(r, 1.2); if (s) { b.poi('chest', s.x, s.z, 1.1); b.light(s.x, 1.2, s.z, '#ffc24a', 4, 1) } }
  if (r.kind === 'shrine') { b.prop('werbung', r.cx, r.cz, 0, { block: .75, tall: true }); b.poi('shrine', r.cx, r.cz, 2.2); b.light(r.cx, 2, r.cz + 1, P.a, 8, 1.6) }
  if (r.kind === 'event') { b.poi('event', r.cx, r.cz, 2.4); b.light(r.cx, 3, r.cz, '#ff2a40', 9, 1.6) }
}
function scatter(b: LevelBuilder, r: Room, list: [string, number, number, boolean?, boolean?][], n: number) {
  const { rng } = b
  for (let i = 0; i < n; i++) { const [m, block, , tall, brk] = rng.weighted(list, x => x[2]); const s = b.spot(r, block + .55, 16); if (s) b.prop(m, s.x, s.z, rng.range(0, PI * 2), { block, tall, breakable: brk, s: rng.range(.94, 1.06) }) }
}
/** along the N/W walls */
function wallLine(b: LevelBuilder, r: Room, fn: (x: number, z: number, rot: number, side: 'N' | 'W', i: number) => void) {
  b.wallSpots(r, 'N').forEach((w, i) => fn(w.x * CELL, w.z * CELL, 0, 'N', i)); b.wallSpots(r, 'W').forEach((w, i) => fn(w.x * CELL, w.z * CELL, PI / 2, 'W', i))
}
const vorabend: Decor = (b, r) => {
  const { rng } = b, P = b.P, roomLayer = rng.pick([0, 1, 1, 2]); common(b, r, P)
  for (const w of b.L.walls) if (w.room === r.id) w.layer = rng.chance(.18) ? 2 : roomLayer
  // big set piece
  if (r.kind === 'combat' || r.kind === 'elite') {
    const roll = rng.next()
    if (r.w >= 8 && roll < .34) { const x = r.cx + rng.range(-1, 1), z = (r.z + 1.15) * CELL; if (b.free(x - 2.6, z, .9) && b.free(x + 2.6, z, .9) && b.free(x, z, .9)) { b.prop('u_train', x, z, 0, {}); for (const d of [-3.2, -1.8, -.6, .6, 1.8, 3.2]) b.prop('_', x + d, z, 0, { block: 1.15, tall: true }); for (const d of [-3, 0, 3]) b.light(x + d, 2, z + 1.7, P.warm, 5, .9) } }
    else if (roll < .6) for (const [i, j] of [[.27, .3], [.73, .3], [.27, .72], [.73, .72]]) { const x = (r.x + r.w * i) * CELL, z = (r.z + r.h * j) * CELL; if (b.free(x, z, .7)) b.prop('u_pillar', x, z, 0, { block: .58, tall: true }) }
    else if (roll < .8 && b.free(r.cx, r.cz, 1.8)) { b.prop('u_kiosk', r.cx, r.cz, 0, {}); for (const d of [-.8, 0, .8]) b.prop('_', r.cx + d, r.cz, 0, { block: .85, tall: true }); b.light(r.cx, 2.4, r.cz + 1.6, P.a, 7, 1.8); b.light(r.cx, 1.6, r.cz, P.warm, 4, 1) }
    else if (b.free(r.cx, r.cz, 1.3)) { b.prop('u_generator', r.cx, r.cz, rng.pick([0, PI / 2]), { block: .95, tall: false }); b.light(r.cx - .4, 1.2, r.cz + .9, P.c, 5, 1.2) }
  }
  if (r.kind === 'boss') for (const [i, j] of [[.16, .3], [.84, .3], [.16, .8], [.84, .8]]) { const x = (r.x + r.w * i) * CELL, z = (r.z + r.h * j) * CELL; if (b.free(x, z, .8)) { b.prop('u_pillar', x, z, 0, { block: .58, tall: true }); b.light(x + .6, 2.4, z + .6, rng.pick([P.a, P.b]), 7, 1.3) } }
  // walls
  wallLine(b, r, (x, z, rot, side, i) => {
    const o = side === 'N' ? { dx: 0, dz: 1 } : { dx: 1, dz: 0 }; const q = rng.next(), at = (d: number) => [x + o.dx * d, z + o.dz * d] as const
    if (q < .16) { b.prop('u_poster', x, z, rot); const [a, c] = at(.9); b.light(a, 1.8, c, rng.pick([P.a, P.b, P.c]), 4.2, .95) }
    else if (q < .28) { b.prop('u_neon', x, z, rot); const [a, c] = at(1); b.light(a, 2, c, rng.chance(.5) ? P.a : P.b, 5, 1.2, rng.chance(.25) ? { flick: 1 } : {}) }
    else if (q < .42) b.prop('u_pipes', x, z, rot); else if (q < .6) b.prop('u_cables', x, z, rot)
    if (r.kind === 'start' || r.kind === 'exit') return
    const p = rng.next(), [a, c] = at(.55)
    if (p < .07 && b.free(a, c, .5)) { b.prop('u_ticket', a, c, rot, { block: .45, tall: true }); const [d, e] = at(1.3); b.light(d, 1.5, e, P.b, 4, .9) }
    else if (p < .13 && b.free(a, c, .55)) { b.prop('automat', a, c, rot, { block: .55, tall: true }); const [d, e] = at(1.4); b.light(d, 1.4, e, P.warm, 4.5, 1) }
    else if (p < .19) { const [d, e] = at(.5); if (b.free(d, e, .5)) b.prop('u_bench', d, e, rot, { block: .5 }) }
    else if (p < .26) { const [d, e] = at(.7); if (b.free(d, e, .6)) b.prop('u_vent', d, e, rot, { block: .65 }) }
    else if (p < .33 && b.free(a, c, .6)) b.prop('u_trash', a, c, rng.range(-.4, .4) + rot, { block: .5 })
  })
  if (r.kind !== 'boss' && r.kind !== 'start' && rng.chance(.55)) { const s = b.spot(r, .9); if (s) { b.prop('u_holo', s.x, s.z, rng.chance(.5) ? 0 : PI / 2, { block: .55, tall: true }); b.light(s.x + .7, 1.8, s.z + .7, P.a, 5, 1.1); b.light(s.x - .6, 1.8, s.z - .3, P.b, 4, .8) } }
  if (rng.chance(.4)) { const s = b.spot(r, .8); if (s) b.prop('u_sign', s.x, s.z, rng.range(-.3, .6), { block: .2 }) }
  scatter(b, r, [['crate', .48, 3, false, true], ['barrel', .34, 3, false, true], ['u_bin', .3, 1.5, false, true], ['oldtv', .38, 1, false, true], ['cabledrum', .5, .8], ['flightcase', .6, .8], ['sandbags', .5, .7], ['studiocam', .45, .4], ['u_barrier', .75, 1.2], ['u_rubble', .55, 1.4]], r.kind === 'boss' ? 5 : r.kind === 'start' ? 2 : rng.int(6, 11))
  for (let i = 0; i < r.w * r.h / 5.5; i++) { const x = (r.x + rng.range(.5, r.w - .5)) * CELL, z = (r.z + rng.range(.5, r.h - .5)) * CELL; if (b.at(Math.floor(x / CELL), Math.floor(z / CELL))) b.prop(rng.weighted(['u_litter', 'u_floorcable', 'u_grate', 'u_hazard'], m => ({ u_litter: 5, u_floorcable: 2.2, u_grate: 1.3, u_hazard: 1 })[m]!), x, z, rng.chance(.5) ? rng.range(0, 6) : PI / 2 * rng.int(0, 3), { s: rng.range(.9, 1.2) }) }
  // believable working light: one white temperature per room, neon only accents it
  const base = rng.pick(['#dbe9f5', '#cfe4f0', '#ffd9ad', '#ffe6c8', '#bfdcea']), nx = Math.max(1, Math.round(r.w / 4.5)), nz = Math.max(1, Math.round(r.h / 4.5)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (nx * nz > 1 && rng.chance(.18)) continue; b.light((r.x + r.w * (i + .5) / nx) * CELL + rng.range(-.6, .6), 3.9, (r.z + r.h * (j + .5) / nz) * CELL + rng.range(-.6, .6), base, 8.5, rng.range(1.15, 1.7), rng.chance(.08) ? { flick: 1 } : {}) }
  b.light((r.x + rng.range(1, r.w - 1)) * CELL, 4, (r.z + r.h - 1) * CELL, rng.pick([P.b, '#4a86c8', P.c]), 8, .8)
}
const hub: Decor = (b, r) => {
  const P = PAL[0]; for (const w of b.L.walls) w.layer = w.side === 'N' ? 1 : 2
  const x0 = r.x * CELL, z0 = r.z * CELL, W = r.w * CELL, H = r.h * CELL
  const put = (m: string, x: number, z: number, rot: number, block: number, o: any = {}) => b.prop(m, x0 + x, z0 + z, rot, { block, ...o })
  const row = (x: number, z: number, n: number, d: number, block: number, tall = false) => { for (let i = 0; i < n; i++) put('_', x + (i - (n - 1) / 2) * d, z, 0, block, { tall }) }
  const lit = (x: number, y: number, z: number, c: string, rad: number, k: number, o: any = {}) => b.light(x0 + x, y, z0 + z, c, rad, k, o)
  // north wall: workshop, lift, shop
  put('werkbank', 3.4, .7, 0, 1.0); b.poi('werkbank', x0 + 3.4, z0 + 2, 1.5); lit(3.4, 2.1, 1.5, P.warm, 5, 1.5); put('h_stack', 1.1, 2.6, .5, .8); put('u_cables', 5.2, 0, 0, 0)
  put('lift', W / 2, .45, 0, 1.1, { tall: true }); b.poi('lift', x0 + W / 2, z0 + 2.1, 1.6); lit(W / 2, 2.3, 1.6, P.warm, 6, 1.5); put('u_hazard', W / 2, 2.35, 0, 0)
  put('h_neon13', W / 2 - 2.6, 0, 0, 0); lit(W / 2 - 2.6, 2.2, 1, P.a, 5.5, 2.1); lit(W / 2 - 2.2, 2, .7, P.b, 4, 1.2)
  put('u_neon', W / 2 + 2.2, 0, 0, 0); lit(W / 2 + 2.2, 2, .9, P.b, 5, 1.7)
  put('u_kiosk', W - 4, 1.3, 0, 1.0, { tall: true }); row(W - 4, 1.3, 3, .8, .85, true); put('h_counter', W - 4, 3.5, 0, 0); row(W - 4, 3.5, 4, .72, .4); b.poi('kiosk', x0 + W - 4, z0 + 4.9, 1.7); lit(W - 4, 2.3, 2.6, P.a, 6, 1.7); lit(W - 4, .5, 4.4, P.a, 3.5, 1.1); put('u_bin', W - 1.3, 3.9, 0, .35)
  // west wall: make-up, lockers, control desk
  put('schminktisch', .5, 5.4, PI / 2, .9); b.poi('schminktisch', x0 + 1.9, z0 + 5.4, 1.4); lit(1.4, 1.6, 5.4, P.warm, 4.5, 1.6); put('h_rack', 1, 7.9, PI / 2, .5); put('_', 1, 7.3, 0, .4); put('_', 1, 8.6, 0, .4)
  put('monitorwall', .8, 10.6, PI / 2, .9); b.poi('monitorwall', x0 + 2.3, z0 + 10.6, 1.4); lit(1.9, 1.5, 10.6, P.b, 5.5, 1.7); put('automat', .6, 12.9, PI / 2, .6, { tall: true }); lit(1.6, 1.4, 12.9, P.warm, 4, 1.1)
  put('u_poster', 0, 14.6, PI / 2, 0); lit(1, 1.8, 14.6, P.a, 4, 1); put('u_pipes', 0, 3, PI / 2, 0); put('u_cables', 0, 9, PI / 2, 0)
  // centre: the stage every candidate starts from
  put('h_stage', W / 2, 7.6, 0, 0); lit(W / 2, .5, 7.6, P.a, 4.5, 1.1); lit(W / 2, 4, 7.6, '#ffe6c8', 5, 1.7)
  // lounge
  put('h_rug', 6.2, 12.2, 0, 0); put('sofa', 6.2, 13.9, PI, 1.0); put('_', 5.5, 13.9, 0, .5); put('_', 6.9, 13.9, 0, .5); put('oldtv', 6.2, 10.6, 0, .4); lit(6.2, 1, 11.4, P.b, 4.5, 1.5, { flick: 1 }); put('h_plant', 4.1, 14.2, 0, .3); put('u_litter', 8.4, 12.8, .4, 0); put('lampstand', 8.9, 14.4, 2.6, .35); lit(8.6, 2, 13.4, P.warm, 5.5, 1.5)
  // east side: wardrobe, control desk, storage
  put('h_locker', W - 1.1, 7, -PI / 2, .5); for (const z of [6.2, 7, 7.8]) put('_', W - .9, z, 0, .45, { tall: true }); lit(W - 2.2, 2, 7, '#cfe4f5', 4.5, 1.3)
  put('h_desk', W - 2.6, 11.4, -.5, .9); put('_', W - 3.3, 11, 0, .55); put('_', W - 1.9, 11.8, 0, .55); lit(W - 3.1, 1.6, 12.2, P.a, 5, 1.6); put('u_generator', W - 1.5, 14.4, -PI / 2, .9); put('u_trash', 11.6, 15, .3, .6)
  put('applause', 11.2, 14.4, -.5, .5); lit(11.2, 2, 13.8, '#ff3a2a', 4.5, 1.3); put('flightcase', W - 1, 9.6, 1.4, .6); put('flightcase', 13.4, 14.6, .3, .6); put('studiocam', 12.9, 11.8, 2.5, .45); put('cabledrum', 3.1, 14.9, .4, .5)
  for (const [m, x, z, a] of [['u_floorcable', 5, 4.4, .1], ['u_floorcable', 13.4, 13, -.5], ['u_floorcable', 4, 9.4, 1.2], ['u_grate', 6.8, 5.6, 0], ['u_grate', 14.2, 8.8, 0], ['u_litter', 2.6, 4, .3], ['u_litter', 15.4, 9.6, 1.1], ['u_litter', 14.8, 14.8, 2], ['u_floorcable', 16, 6, 1.5]] as [string, number, number, number][]) put(m, x, z, a, 0)
  b.poi('npc', x0 + 5, z0 + 2.4, .6, 'ohm'); b.poi('npc', x0 + W - 4, z0 + 2.75, .1, 'pfand'); b.poi('npc', x0 + 12.9, z0 + 6.4, .6, 'glanz'); b.poi('npc', x0 + W - 5.2, z0 + 9.6, .6, 'doc'); b.poi('npc', x0 + 8.6, z0 + 11, .6, 'mika')
  for (const [x, z, c, k] of [[5, 6, '#bcd2ea', .5], [15, 6, '#b8cfe8', .5], [15, 11, '#c4cfe8', .5], [5, 11, '#b9c8e6', .45], [10, 13, '#b4c6e2', .4]] as [number, number, string, number][]) lit(x, 4.2, z, c, 9, k); void H
}
/** recipe for one world: what stands in the middle, on the walls, along them and on the floor */
type Lit = [col: string, y: number, rad: number, k: number, flick?: boolean]
interface Theme {
  big: { m: string; w: number; hw: number; block: number; tall: boolean; lit?: Lit }[]
  pillar: { m: string; block: number; lit?: Lit }
  wall: { m: string; w: number; lit?: Lit }[]; stand: { m: string; w: number; hw: number; block: number; d: number; tall: boolean; lit?: Lit }[]
  scatter: [string, number, number, boolean?, boolean?][]; floor: [string, number][]; base: string[]; accent: string[]; n: [number, number]; k: number; pipes: number
}
/** a long prop blocks as a row of circles */
function solid(b: LevelBuilder, m: string, x: number, z: number, rot: number, hw: number, block: number, tall: boolean) {
  const n = Math.max(0, Math.ceil((hw - block) / (block * .9))), c = Math.cos(rot), s = Math.sin(rot); if (!n) { b.prop(m, x, z, rot, { block, tall }); return }
  b.prop(m, x, z, rot); for (let i = -n; i <= n; i++) { const d = i / n * (hw - block); b.prop('_', x + c * d, z - s * d, 0, { block, tall }) }
}
function fits(b: LevelBuilder, x: number, z: number, rot: number, hw: number, rad: number) { const c = Math.cos(rot), s = Math.sin(rot), n = Math.ceil(hw / .8); for (let i = -n; i <= n; i++) { const d = n ? i / n * hw : 0; if (!b.free(x + c * d, z - s * d, rad)) return false } return true }
const themed = (set: number, T: Theme): Decor => (b, r) => {
  const { rng } = b, P = b.P, lit = (l: Lit | undefined, x: number, z: number) => { if (l) b.light(x, l[1], z, l[0], l[2], l[3], l[4] && rng.chance(.4) ? { flick: 1 } : {}) }
  common(b, r, P); const layer = rng.pick([0, 0, 0, 1]); for (const w of b.L.walls) if (w.room === r.id) w.layer = rng.chance(T.pipes) ? 2 : layer
  if (r.kind === 'boss') { for (const [i, j] of [[.15, .3], [.85, .3], [.15, .8], [.85, .8]]) { const x = (r.x + r.w * i) * CELL, z = (r.z + r.h * j) * CELL; if (b.free(x, z, .9)) { b.prop(T.pillar.m, x, z, 0, { block: T.pillar.block, tall: true }); lit(T.pillar.lit ?? [P.a, 2.4, 7, 1.3], x + .6, z + .8) } } }
  else if (r.kind === 'combat' || r.kind === 'elite') {
    if (rng.chance(.3)) { for (const [i, j] of [[.27, .3], [.73, .3], [.27, .72], [.73, .72]]) { const x = (r.x + r.w * i) * CELL, z = (r.z + r.h * j) * CELL; if (b.free(x, z, T.pillar.block + .3)) { b.prop(T.pillar.m, x, z, 0, { block: T.pillar.block, tall: true }); if (rng.chance(.5)) lit(T.pillar.lit, x + .5, z + .7) } } }
    else { const B = rng.weighted(T.big, q => q.w), n = r.w >= 8 && B.hw < 1.6 ? 2 : 1; for (let i = 0; i < n; i++) { const x = r.cx + (n > 1 ? (i ? 3.1 : -3.1) : 0) + rng.range(-.5, .5), z = r.cz + rng.range(-.8, .6); if (fits(b, x, z, 0, B.hw, B.block + .35)) { solid(b, B.m, x, z, 0, B.hw, B.block, B.tall); lit(B.lit, x, z + B.block + .55) } } }
  }
  wallLine(b, r, (x, z, rot, side) => {
    const dx = side === 'N' ? 0 : 1, dz = side === 'N' ? 1 : 0, busy = r.kind === 'start' || r.kind === 'exit'
    if (!busy && rng.chance(.46)) { const s = rng.weighted(T.stand, q => q.w), X = x + dx * s.d, Z = z + dz * s.d; if (fits(b, X, Z, rot, s.hw * .85, .3)) { solid(b, s.m, X, Z, rot, s.hw, s.block, s.tall); lit(s.lit, X + dx * .9, Z + dz * .9); if (s.tall) return } }
    if (rng.chance(.62)) { const w = rng.weighted(T.wall, q => q.w); b.prop(w.m, x, z, rot); lit(w.lit, x + dx, z + dz) }
  })
  scatter(b, r, T.scatter, r.kind === 'boss' ? 5 : r.kind === 'start' ? 2 : rng.int(...T.n))
  for (let i = 0; i < r.w * r.h / 5; i++) { const x = (r.x + rng.range(.5, r.w - .5)) * CELL, z = (r.z + rng.range(.5, r.h - .5)) * CELL; if (b.at(Math.floor(x / CELL), Math.floor(z / CELL))) b.prop(rng.weighted(T.floor, q => q[1])[0], x, z, rng.range(0, 6), { s: rng.range(.9, 1.2) }) }
  const base = rng.pick(T.base), nx = Math.max(1, Math.round(r.w / 4.5)), nz = Math.max(1, Math.round(r.h / 4.5)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (nx * nz > 1 && rng.chance(.15)) continue; b.light((r.x + r.w * (i + .5) / nx) * CELL + rng.range(-.6, .6), 3.9, (r.z + r.h * (j + .5) / nz) * CELL + rng.range(-.6, .6), base, 8.5, rng.range(1.1, 1.6) * T.k, rng.chance(.06) ? { flick: 1 } : {}) }
  b.light((r.x + rng.range(1, r.w - 1)) * CELL, 3.6, (r.z + r.h - 1) * CELL, rng.pick(T.accent), 8, .9)
}
const kitchen = themed(2, {
  big: [{ m: 'k_stove', w: 4, hw: 1.1, block: .5, tall: false, lit: ['#ff9a4a', 1.5, 5, 1.2] }, { m: 'k_counter', w: 4, hw: 1.1, block: .45, tall: false }, { m: 'k_fryer', w: 2, hw: 1, block: 1.05, tall: false, lit: ['#ff8a2a', 1.4, 6, 1.9] }, { m: 'k_cloche', w: 1.2, hw: 1.5, block: 1.5, tall: true, lit: ['#ffc070', 2.6, 6, 1.4] }],
  pillar: { m: 'k_oven', block: .8, lit: ['#ff8a3a', 1.3, 6, 1.6] },
  wall: [{ m: 'k_hood', w: 3, lit: ['#ffc27a', 1.9, 5, 1.4] }, { m: 'k_pots', w: 3 }, { m: 'k_neon', w: 1, lit: ['#ff8a1c', 2, 5, 1.4, true] }, { m: 'k_door', w: 1.2, lit: ['#8fd8ff', 2.4, 4, .9] }, { m: 'u_pipes', w: 1.5 }],
  stand: [{ m: 'k_rack', w: 3, hw: .85, block: .4, d: .55, tall: true }, { m: 'k_oven', w: 2, hw: .85, block: .6, d: .75, tall: true, lit: ['#ff8a3a', 1.2, 4.5, 1.5] }, { m: 'k_counter', w: 2, hw: 1.05, block: .45, d: .65, tall: false }, { m: 'k_stove', w: 2, hw: 1.05, block: .5, d: .7, tall: false, lit: ['#ffb060', 1.5, 4, 1.1] }, { m: 'k_hooks', w: 1.4, hw: .95, block: .35, d: .8, tall: true }],
  scatter: [['k_veg', .6, 3], ['barrel', .34, 2, false, true], ['crate', .48, 2, false, true], ['u_bin', .3, 1.6, false, true], ['k_hooks', .5, 1, true], ['flightcase', .6, .5], ['studiocam', .45, .4], ['u_trash', .5, .8]],
  floor: [['k_litter', 6], ['u_grate', 2], ['u_floorcable', 1]], base: ['#ffe0b8', '#e6eef0', '#ffd6a0', '#dbe8ea'], accent: [PAL[2].b, PAL[2].a, PAL[2].c], n: [5, 9], k: 1, pipes: .12,
})
const garden = themed(3, {
  big: [{ m: 'g_tree', w: 3, hw: .5, block: .5, tall: true, lit: ['#7affc8', 1.8, 6, 1.2] }, { m: 'g_fountain', w: 2, hw: 1.4, block: 1.4, tall: false, lit: ['#9dff6a', 1.3, 6, 1.3] }, { m: 'g_planter', w: 3, hw: .95, block: .45, tall: false, lit: ['#ff8ad0', 1.5, 4, .8] }, { m: 'g_statue', w: 2, hw: .5, block: .55, tall: true, lit: ['#ffd9a0', 2.6, 5, 1.1] }],
  pillar: { m: 'g_tree', block: .5, lit: ['#6affc0', 1.8, 6, 1.2] },
  wall: [{ m: 'g_vines', w: 5 }, { m: 'g_neon', w: 1, lit: ['#5affa0', 2, 5, 1.3, true] }, { m: 'u_pipes', w: 1 }],
  stand: [{ m: 'g_planter', w: 3, hw: .95, block: .42, d: .65, tall: false }, { m: 'g_bench', w: 1.4, hw: .85, block: .4, d: .65, tall: false }, { m: 'g_shroom', w: 2, hw: .5, block: .5, d: .8, tall: false, lit: ['#5affc8', 1.2, 4.5, 1.3] }, { m: 'g_lamp', w: 2, hw: .2, block: .2, d: .8, tall: true, lit: ['#ffc65a', 2.2, 6, 1.6] }, { m: 'g_pots', w: 2, hw: .5, block: .5, d: .7, tall: false }, { m: 'g_statue', w: 1, hw: .5, block: .5, d: .8, tall: true }],
  scatter: [['g_fern', .35, 5], ['g_shroom', .5, 2], ['g_pots', .5, 2, false, true], ['g_lamp', .2, 1, true], ['barrel', .34, 1, false, true], ['crate', .48, 1, false, true], ['studiocam', .45, .4], ['u_rubble', .55, .8]],
  floor: [['g_litter', 6], ['g_roots', 2.5], ['g_fern', 1]], base: ['#cfe0f4', '#bcd6ea', '#ffe2b4', '#c6e6da'], accent: [PAL[3].a, PAL[3].b, PAL[3].c], n: [7, 12], k: .95, pipes: .08,
})
const mall = themed(4, {
  big: [{ m: 'w_tree', w: 2.4, hw: 1, block: .95, tall: true, lit: ['#ffc070', 1.8, 7, 1.6] }, { m: 'w_counter', w: 2, hw: 1.15, block: .45, tall: false, lit: ['#ffd8a0', 1.8, 5, 1.1] }, { m: 'w_escal', w: 1.4, hw: 1.9, block: .75, tall: true, lit: ['#8fe0ff', 2.4, 6, 1.1] }, { m: 'w_shelf', w: 3, hw: .95, block: .42, tall: true }, { m: 'w_ice', w: 1.6, hw: .6, block: .65, tall: true, lit: ['#8fe0ff', 1.5, 6, 1.6] }],
  pillar: { m: 'w_ice', block: .65, lit: ['#8fe0ff', 1.5, 6, 1.5] },
  wall: [{ m: 'w_window', w: 5, lit: ['#ffc88a', 1.6, 5.5, 1.5] }, { m: 'w_garland', w: 2.4, lit: ['#ffb870', 2.3, 4, .8] }, { m: 'w_neon', w: 1.2, lit: ['#8fe0ff', 2, 5, 1.3, true] }, { m: 'u_cables', w: .6 }],
  stand: [{ m: 'w_drift', w: 3, hw: .8, block: .5, d: .5, tall: false }, { m: 'w_shelf', w: 1.4, hw: .95, block: .42, d: .65, tall: true }, { m: 'w_gifts', w: 2, hw: .6, block: .6, d: .8, tall: false }, { m: 'w_cane', w: 1.4, hw: .25, block: .28, d: .7, tall: true, lit: ['#ff4a5a', 1.5, 4, 1.1] }, { m: 'u_trash', w: .6, hw: .5, block: .5, d: .7, tall: false }],
  scatter: [['w_gifts', .6, 2.4], ['w_drift', .8, 2], ['w_cane', .28, 1.4, true], ['crate', .48, 1.4, false, true], ['u_holo', .55, .7, true], ['w_ice', .6, .8, true], ['studiocam', .45, .4], ['barrel', .34, 1, false, true]],
  floor: [['w_litter', 6]], base: ['#cfe2f6', '#e6e2dc', '#dce8f4', '#b8d4ee'], accent: [PAL[4].a, PAL[4].b, PAL[4].c], n: [5, 9], k: .74, pipes: .1,
})
const tower = themed(5, {
  big: [{ m: 'c_desk', w: 3, hw: 1.25, block: .55, tall: false, lit: ['#9fd0ff', 1.6, 5, 1.3] }, { m: 'c_core', w: 2, hw: .95, block: 1, tall: true, lit: ['#ff3a50', 1.6, 7.5, 2] }, { m: 'c_dish', w: 1.6, hw: .9, block: .8, tall: true, lit: ['#ff4a5a', 2.2, 5, 1] }, { m: 'c_eye', w: 1.2, hw: .8, block: .6, tall: true, lit: ['#ff2a44', 1.9, 6, 1.6] }, { m: 'c_rack', w: 2, hw: .4, block: .55, tall: true, lit: ['#6ad0ff', 1.4, 4, .9] }],
  pillar: { m: 'c_core', block: 1, lit: ['#ff3a50', 1.6, 7, 1.8] },
  wall: [{ m: 'c_strip', w: 3, lit: ['#ff5a6a', 1.8, 5, 1.2] }, { m: 'c_screens', w: 3, lit: ['#8fc0ff', 1.8, 5, 1.4, true] }, { m: 'c_cables', w: 2.6 }],
  stand: [{ m: 'c_rack', w: 5, hw: .4, block: .5, d: .6, tall: true, lit: ['#7ad0ff', 1.3, 3.5, .7] }, { m: 'c_tank', w: 2, hw: .5, block: .6, d: .8, tall: true, lit: ['#5affd0', 1.4, 5, 1.4] }, { m: 'c_desk', w: 1.4, hw: 1.15, block: .5, d: .75, tall: false }, { m: 'u_generator', w: 1, hw: .9, block: .7, d: .8, tall: false }],
  scatter: [['c_barrier', .7, 2.4], ['c_chair', .32, 2, false, true], ['flightcase', .6, 1.4], ['studiocam', .45, 1.2], ['cabledrum', .5, 1], ['c_tank', .6, .8, true], ['u_holo', .55, .8, true], ['oldtv', .38, 1, false, true]],
  floor: [['c_litter', 5], ['u_floorcable', 3], ['u_grate', 2]], base: ['#d8e0f4', '#c4cdec', '#e8e4f0', '#ffd8d0'], accent: [PAL[5].a, PAL[5].b, PAL[5].a], n: [5, 9], k: .95, pipes: .2,
})
const archive = themed(6, {
  big: [{ m: 'a_desk', w: 2.4, hw: 1.05, block: .5, tall: false, lit: ['#ffd9a0', 1.7, 5, 1.4] }, { m: 'a_core', w: 1.6, hw: 1, block: 1.08, tall: true, lit: ['#ffc070', 1.5, 7, 1.9] }, { m: 'a_tvs', w: 2.4, hw: .85, block: .55, tall: true, lit: ['#a8d4ff', 1.2, 6, 1.7, true] }, { m: 'a_projector', w: 1.8, hw: .5, block: .55, tall: true, lit: ['#ffd9a0', 1.5, 6, 1.5] }, { m: 'a_shelf', w: 3, hw: .95, block: .36, tall: true }, { m: 'a_seats', w: 2, hw: 1.05, block: .42, tall: false }],
  pillar: { m: 'a_tower', block: .68, lit: ['#ffc070', 2.5, 6, 1.3] },
  wall: [{ m: 'a_screen', w: 2.6, lit: ['#b8d8ff', 1.7, 6, 1.5, true] }, { m: 'a_curtain', w: 3 }, { m: 'a_strips', w: 2.2, lit: ['#ffd9a0', 1.8, 4.5, 1.1] }, { m: 'a_neon', w: 1, lit: ['#ffb870', 2, 5, 1.4, true] }],
  stand: [{ m: 'a_shelf', w: 4, hw: .95, block: .36, d: .5, tall: true }, { m: 'a_reels', w: 2.4, hw: .8, block: .38, d: .5, tall: true }, { m: 'a_drawers', w: 2, hw: .65, block: .42, d: .5, tall: true }, { m: 'a_lamp', w: 2.2, hw: .2, block: .22, d: .7, tall: true, lit: ['#ffd08a', 1.7, 6, 1.7] }, { m: 'a_ladder', w: 1, hw: .3, block: .3, d: .45, tall: false }, { m: 'a_seats', w: 1.2, hw: 1.05, block: .42, d: .7, tall: false }],
  scatter: [['a_boxes', .58, 3], ['a_cart', .55, 1.6], ['oldtv', .38, 1.8, false, true], ['crate', .48, 1.4, false, true], ['a_lamp', .22, 1, true], ['flightcase', .6, .7], ['studiocam', .45, .6], ['a_tvs', .75, .7, true]],
  floor: [['a_litter', 6], ['u_floorcable', 1.6]], base: ['#ffe2b8', '#ffd6a0', '#f0e4d0', '#d8dce0'], accent: [PAL[6].a, PAL[6].b, PAL[6].c], n: [6, 10], k: .92, pipes: .16,
})
export const SET_DECOR: Record<number, Decor> = { 0: hub, 1: vorabend, 2: kitchen, 3: garden, 4: mall, 5: tower, 6: archive }
