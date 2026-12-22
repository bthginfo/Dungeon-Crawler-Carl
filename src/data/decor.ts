import type { LevelBuilder, Room } from '../sim/level'
import { CELL, C } from '../sim/level'
type Decor = (b: LevelBuilder, r: Room) => void
export const PAL: Record<number, { a: string; b: string; c: string; warm: string; fog: string; key: string }> = {
  0: { a: '#ff9a4a', b: '#19c8ff', c: '#ff2a6d', warm: '#ffb872', fog: '#0a1016', key: '#8fb6d8' },
  1: { a: '#ff1f6b', b: '#12d0ff', c: '#ff8a1c', warm: '#ffb060', fog: '#070d14', key: '#7fa8d0' },
}
const PI = Math.PI
/** shared set pieces */
export function common(b: LevelBuilder, r: Room, P: (typeof PAL)[1]) {
  const { rng } = b
  if (r.kind === 'start') { const N = b.wallSpots(r, 'N'); const w = N[N.length >> 1]; if (w) { b.prop('lift', w.x * CELL, w.z * CELL + .45, 0, { block: 1.1, tall: true }); b.light(w.x * CELL, 2.2, w.z * CELL + 1.4, P.warm, 7, 1.6) } }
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
  const { rng } = b, P = PAL[1], roomLayer = rng.pick([0, 1, 1, 2]); common(b, r, P)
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
  put('lift', W / 2, .45, 0, 1.1, { tall: true }); b.poi('lift', x0 + W / 2, z0 + 2.1, 1.6); b.light(x0 + W / 2, 2.3, z0 + 1.6, P.warm, 8, 1.7)
  put('werkbank', 4, .7, 0, 1.0); b.poi('werkbank', x0 + 4, z0 + 2, 1.5); b.light(x0 + 4, 2.1, z0 + 1.5, P.warm, 6, 1.4)
  put('u_kiosk', W - 4.6, 1.6, 0, 1.2, { tall: true }); b.poi('kiosk', x0 + W - 4.6, z0 + 3.4, 1.6); b.light(x0 + W - 4.6, 2.3, z0 + 3, P.c, 7, 1.8)
  put('schminktisch', .5, 6, PI / 2, .9); b.poi('schminktisch', x0 + 1.9, z0 + 6, 1.4); b.light(x0 + 1.4, 1.6, z0 + 6, P.warm, 5, 1.5)
  put('sofa', 7, 11.5, PI, 1.0); put('oldtv', 7, 8.6, 0, .4); b.light(x0 + 7, 1, z0 + 9.4, P.b, 5, 1.3, { flick: 1 }); put('monitorwall', .8, 10.6, PI / 2, .9); b.poi('monitorwall', x0 + 2.3, z0 + 10.6, 1.4); b.light(x0 + 1.9, 1.5, z0 + 10.6, P.b, 6, 1.5)
  put('automat', .6, 13.6, PI / 2, .6, { tall: true }); b.light(x0 + 1.6, 1.4, z0 + 13.6, P.warm, 4, 1); put('applause', W - 5, 13.6, -.5, .5); b.light(x0 + W - 5, 2, z0 + 14.2, '#ff3a2a', 6, 1.2)
  put('flightcase', W - 1.4, 9, 1.3, .6); put('flightcase', W - 1.6, 11, 1.7, .6); put('studiocam', W - 3.4, 15.4, 2.4, .45); put('lampstand', 11.6, 14.6, 2.6, .35); b.light(x0 + 11.4, 2, z0 + 13.6, P.warm, 7, 1.2); put('cabledrum', 3.4, 15.6, .4, .5); put('u_trash', W - 2, 6.6, -.6, .6); put('u_generator', W - 1.7, 13.4, -PI / 2, .9)
  put('u_poster', 8, 0, 0, 0); put('u_cables', 2, 0, 0, 0); put('u_neon', 15, 0, 0, 0); b.light(x0 + 15, 2, z0 + 1, P.c, 6, 1.4); put('u_pipes', 0, 3, PI / 2, 0); put('u_cables', 0, 9, PI / 2, 0); put('u_poster', 0, 16, PI / 2, 0)
  b.poi('npc', x0 + 5.6, z0 + 2.4, .6, 'ohm'); b.poi('npc', x0 + W - 4.6, z0 + 2.75, .1, 'pfand'); b.poi('npc', x0 + 12.4, z0 + 7.6, .6, 'glanz'); b.poi('npc', x0 + W - 5.8, z0 + 8.6, .6, 'doc')
  for (const [x, z, c, k] of [[5, 6, '#ffdcb0', 1.2], [12, 6, '#dcecf8', 1.1], [16, 11, '#ffe2c0', 1.1], [7, 13, '#bfe0f5', 1.1], [12, 13, '#cfe4f0', .9]] as [number, number, string, number][]) b.light(x0 + x, 4.2, z0 + z, c, 9, k)
}
export const SET_DECOR: Record<number, Decor> = { 0: hub, 1: vorabend }
