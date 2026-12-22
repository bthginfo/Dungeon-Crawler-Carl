/** Dresses the open districts: facades, roofs, street furniture and lamps. */
import { C, CELL, type LevelBuilder, type Room } from '../sim/level'
import { BLOCK, blockAt, type ZoneSpec } from '../sim/zone'
const PI = Math.PI, FL = 3.2
type Look = { win: [string, number][]; lit: string; shop: string[]; door: string; roof: [string, number][] }
const LOOK: Record<number, Look> = {
  0: { win: [['fa_win', 5], ['fa_balk', 1.6], ['fa_pipe', .9]], lit: 'fa_lit', shop: ['fa_shop'], door: 'fa_door', roof: [['d_kamin', 3], ['d_antenne', 2], ['d_licht', 1], ['d_klima', .6]] },
  1: { win: [['fb_win', 6], ['fb_sign', .5]], lit: 'fb_lit', shop: ['fb_shop', 'fb_shop', 'fb_sign'], door: 'fb_door', roof: [['d_klima', 3], ['d_tank', 1], ['d_antenne', 1], ['d_licht', 1.4]] },
  2: { win: [['fh_wall', 4], ['fh_win', 2]], lit: 'fh_win', shop: ['fh_gate'], door: 'fh_wall', roof: [['d_klima', 2], ['d_licht', 2], ['d_tank', .5]] },
  4: { win: [['fk_wall', 4], ['fk_vent', 1.4]], lit: 'fk_vent', shop: ['fk_gate'], door: 'fk_wall', roof: [['d_antenne', 3], ['d_klima', 2], ['d_licht', 1]] },
}
function buildings(b: LevelBuilder, litK: number, shopK: number) {
  const { L, rng, P } = b, H = new Uint8Array(L.w * L.h); for (const q of L.blds) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) H[(q.z + j) * L.w + q.x + i] = Math.max(H[(q.z + j) * L.w + q.x + i], q.fl)
  const at = (x: number, z: number) => H[z * L.w + x] ?? 0; b.cur = -1
  for (const q of L.blds) {
    if (q.style === 3) { const m = rng.pick(['s_haus_a', 's_haus_b', 's_haus_c']), x = (q.x + 2) * CELL, z = (q.z + 2) * CELL; b.prop(m, x, z, 0); b.light(x + .4, 2.2, z + 5.2, P.warm, 5.5, rng.chance(.6) ? 1.1 : .4); continue }
    const K = LOOK[q.style], face = (n: number, side: 'S' | 'E') => {
      const door = rng.int(0, n - 1), shops = rng.chance(shopK)
      for (let i = 0; i < n; i++) {
        const S = side === 'S', cx = S ? q.x + i : q.x + q.w, cz = S ? q.z + q.h : q.z + i, low = at(cx, cz), x = S ? (cx + .5) * CELL : cx * CELL, z = S ? cz * CELL : (cz + .5) * CELL, r = S ? 0 : PI / 2, ox = S ? 0 : 1, oz = S ? 1 : 0
        for (let f = low; f < q.fl; f++) {
          let m: string; const on = rng.chance(litK)
          if (f === 0) { if (i === door) { m = K.door; if (q.style < 2) b.light(x + ox * 1.1, 2.4, z + oz * 1.1, P.warm, 4, .8) } else if (shops && rng.chance(.7)) { m = rng.pick(K.shop); const neon = m === 'fb_sign', c = neon ? rng.pick([P.a, P.b, P.c]) : q.style > 1 ? P.b : P.warm; b.light(x + ox * 1.4, 1.9, z + oz * 1.4, c, neon ? 6 : 5, q.style > 1 ? .6 : neon ? 1.5 : 1.1, rng.chance(.12) ? { flick: 1 } : {}) } else m = on ? K.lit : rng.weighted(K.win, w => w[0] === 'fa_balk' || w[0] === 'fb_sign' ? 0 : w[1])[0] }
          else m = on ? K.lit : rng.weighted(K.win, w => w[1])[0]
          if (m === K.lit && f < 2 && i % 2 === 0 && q.style < 2) b.light(x + ox * 1.6, 3, z + oz * 1.6, P.warm, 4.5, .45)
          if (m === 'fb_sign' && f > 0) b.light(x + ox * 1.8, 3, z + oz * 1.8, rng.pick([P.a, P.b]), 6.5, 1)
          b.prop(m, x, z, r, { y: f * FL })
        }
        if (at(cx, cz) < q.fl) b.prop('d_kante', x, z, r, { y: q.fl * FL })
      }
    }
    face(q.w, 'S'); face(q.h, 'E')
    for (let k = Math.floor(q.w * q.h / 9); k > 0; k--) b.prop(rng.weighted(K.roof, w => w[1])[0], (q.x + rng.range(.8, q.w - .8)) * CELL, (q.z + rng.range(.8, q.h - .8)) * CELL, PI / 2 * rng.int(0, 3), { y: q.fl * FL })
  }
}
const long = (b: LevelBuilder, m: string, x: number, z: number, rot: number, len: number, block: number, o: { tall?: boolean; y?: number } = {}) => {
  const n = Math.max(1, Math.round(len / (block * 1.3))), dx = Math.cos(rot), dz = -Math.sin(rot), at = (i: number) => (n < 2 ? 0 : (i / (n - 1) - .5) * (len - block * 2)), P = Array.from({ length: n }, (_, i) => [x + dx * at(i), z + dz * at(i)]); if (P.some(([a, c]) => !b.free(a, c, block))) return false
  b.prop(m, x, z, rot, { y: o.y ?? 0 }); for (const [a, c] of P) b.prop('_', a, c, 0, { block, tall: o.tall }); return true
}
type Item = [string, number, number, boolean?, boolean?]
function street(b: LevelBuilder, Z: ZoneSpec, o: { lamp: string; lampC: string; lampK: number; cars: string[]; carK: number; van?: string; scatter: Item[]; n: number; flat: [string, number][] }) {
  const { L, rng } = b, GX = Z.map[0].length, GZ = Z.map.length; b.cur = -1
  for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) {
    const X = blockAt(gx) * CELL, Q = blockAt(gz) * CELL, S = BLOCK * CELL, ok = (x: number, z: number) => b.at(Math.floor(x / CELL), Math.floor(z / CELL)) !== C.Void
    // lamps stand on the kerb: the head hangs over the street
    for (const [x, z, r] of [[X + 3, Q + S + 1.2, 0], [X + S - 4, Q + S + 1.2, 0], [X + S + 1.2, Q + 5, PI / 2], [X + S + 1.2, Q + S - 6, PI / 2], [X - 1.2, Q + 9, -PI / 2]] as const) if (ok(x, z) && b.free(x, z, .4) && rng.chance(.86)) { b.prop(o.lamp, x, z, r, { block: .18 }); b.light(x + Math.sin(r) * 1.2, 4, z + Math.cos(r) * 1.2, o.lampC, 9.5, o.lampK * rng.range(.8, 1.15), rng.chance(.1) ? { flick: 1, cone: true } : { cone: true }) }
    for (const [x, z, r, len] of [[X + 2, Q + S + 3.3, PI / 2, S - 4], [X + S + 3.3, Q + 2, 0, S - 4]] as const) for (let a = 0; a < len; a += rng.range(5.2, 9)) if (rng.chance(o.carK)) { const h = r ? 0 : 1, px = x + (h ? rng.range(-.15, .15) : a), pz = z + (h ? a : rng.range(-.15, .15)), m = rng.pick(o.cars); if (!b.free(px, pz, 1.1)) continue; const w = [-1.3, 0, 1.3].map(d => [px + (h ? 0 : d), pz + (h ? d : 0)]); if (w.some(([i, j]) => !b.free(i, j, .85))) continue; b.prop(m, px, pz, r + rng.range(-.12, .12) + (rng.chance(.5) ? PI : 0)); for (const [i, j] of w) b.prop('_', i, j, 0, { block: .85 }) }
  }
  const W = L.w * CELL, H = L.h * CELL
  for (let i = 0; i < o.n; i++) { const [m, block, , tall, brk] = rng.weighted(o.scatter, x => x[2]), x = rng.range(8, W - 10), z = rng.range(8, H - 10); if (b.free(x, z, block + .5)) { b.prop(m, x, z, rng.range(0, PI * 2), { block, tall, breakable: brk, s: rng.range(.94, 1.08) }); if (m === 'v_feuer') b.light(x, 1.4, z, '#ff8a30', 6, 1.5, { flick: 1 }) } }
  for (let i = 0; i < o.n * 2.2; i++) { const x = rng.range(6, W - 8), z = rng.range(6, H - 8), c = b.at(Math.floor(x / CELL), Math.floor(z / CELL)); if (c && c !== C.House) b.prop(rng.weighted(o.flat, x => x[1])[0], x, z, rng.range(0, 6.28), { s: rng.range(.9, 1.25) }) }
}
/** the last people of a district: tents, fires, tables */
function camp(b: LevelBuilder, r: Room, col: string) {
  const { rng } = b; b.cur = r.id
  for (const [i, j, a] of [[-6, -2, .4], [6.5, -1.5, -.5], [-6.5, 5, .9], [5.5, 6.5, -2.4]]) { const x = r.cx + i, z = r.cz + j; if (b.free(x, z, 1.2)) b.prop('v_zelt', x, z, a, { block: 1.15, tall: false }) }
  for (const [i, j] of [[0, 3.4], [-3, -4], [4, 2.6]]) { const x = r.cx + i, z = r.cz + j; if (b.free(x, z, .6)) { b.prop('v_feuer', x, z, 0, { block: .35 }); b.light(x, 1.5, z, '#ff8a30', 7, 1.7, { flick: 1 }) } }
  for (let i = 0; i < 3; i++) { const s = b.spot(r, 1.3); if (s) b.prop('v_tisch', s.x, s.z, rng.range(0, 6), { block: .9 }) }
  const s = b.spot(r, 1.9); if (s) { b.prop('v_plakat', s.x, s.z, .5, { block: .8, tall: true }); b.light(s.x + .6, 2.4, s.z + 1.4, col, 6, 1.3) }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) b.light((r.x + 2 + i * 4) * CELL, 3.6, (r.z + 2 + j * 4) * CELL, '#ffd2a0', 8, .95)
}
/** empty squares are fighting ground: a set piece in the middle, cover around it */
function square(b: LevelBuilder, r: Room, hero: (x: number, z: number) => boolean, list: Item[], n: number, light: string) {
  const { rng } = b; b.cur = r.id; if (r.kind !== 'exit' && r.kind !== 'shrine' && r.kind !== 'event') for (let t = 0; t < 14; t++) if (hero(r.cx + rng.range(-5, 6), r.cz + rng.range(-4, 6))) break
  for (let i = 0; i < n; i++) { const [m, block, , tall, brk] = rng.weighted(list, x => x[2]), s = b.spot(r, block + .55, 16); if (s) { b.prop(m, s.x, s.z, rng.range(0, 6.28), { block, tall, breakable: brk }); if (m === 'v_feuer') b.light(s.x, 1.4, s.z, '#ff8a30', 6, 1.5, { flick: 1 }) } }
  for (const [i, j] of [[3, 3], [9, 3], [3, 9], [9, 9]]) b.light((r.x + i) * CELL, 3.9, (r.z + j) * CELL, light, 9, 1.05)
}
const CITY: Item[] = [['v_muell', .7, 2.4], ['v_schutt', 1.05, 2], ['v_hydrant', .22, 1], ['u_bin', .3, 2, false, true], ['crate', .48, 2.4, false, true], ['barrel', .34, 2.2, false, true], ['v_baum', .3, 1.6], ['u_barrier', .75, 1.4], ['sandbags', .5, .8], ['v_feuer', .35, .9], ['v_plakat', .8, .7, true]]
export const ZONE_DECOR: Record<ZoneSpec['theme'], (b: LevelBuilder, Z: ZoneSpec) => void> = {
  altstadt(b, Z) {
    const { rng, P, L } = b; const z = (blockAt(2) - 3 + .5) * CELL
    for (const r of L.rooms) if (r.kind === 'safe') camp(b, r, P.b); else square(b, r, (x, q) => { const m = rng.int(0, 2); if (m === 0 && b.free(x, q, 1.4)) { b.prop('v_plakat', x, q, .4, { block: .8, tall: true }); b.light(x + .8, 2.6, q + 1.6, P.a, 8, 1.8); return true } if (m === 1 && b.free(x, q, 1.6)) { b.prop('u_kiosk', x, q, 0); for (const d of [-.8, 0, .8]) b.prop('_', x + d, q, 0, { block: .85, tall: true }); b.light(x, 2.2, q + 1.6, P.b, 7, 1.7); return true } return b.free(x, q, 1.4) && long(b, 'v_auto_d', x, q, 0, 1.6, .9) && (b.light(x, 1.2, q + .6, '#ff7a20', 7, 1.6, { flick: 1 }), true) }, CITY, 6, '#cfe0f5')
    // the tram never made it to the depot
    for (const f of [.3, .72]) for (let t = 0; t < 14; t++) { const x = L.w * CELL * f + t * 2.3; if (long(b, 'v_tram', x, z, 0, 9, 1.1, { tall: true })) { for (const d of [-3, 0, 3]) b.light(x + d, 2, z + 1.8, P.warm, 5, 1); break } }
    buildings(b, .24, .75)
    street(b, Z, { lamp: 'v_lampe', lampC: '#ffcf9a', lampK: 1.75, cars: ['v_auto_a', 'v_auto_b', 'v_auto_c', 'v_auto_d'], carK: .5, scatter: CITY, n: 120, flat: [['v_blatt', 3], ['u_litter', 5], ['v_schacht', 1.4], ['u_floorcable', 1]] })
    for (let i = 2; i < L.w - 4; i += 1) if (b.at(i, blockAt(2) - 3) === C.Track) b.prop('z_track', (i + .5) * CELL, z, PI / 2)
  },
  hafen(b, Z) {
    const { rng, P, L } = b, box = ['h_cont_a', 'h_cont_b', 'h_cont_c'], stack = (x: number, z: number, rot: number) => { if (!long(b, rng.pick(box), x, z, rot, 6, 1.15, { tall: true })) return false; if (rng.chance(.45)) b.prop(rng.pick(box), x, z, rot + rng.range(-.06, .06), { y: 2.62 }); return true }
    const I: Item[] = [['h_palette', .6, 3, false, true], ['h_netz', .6, 1.6], ['h_poller', .32, 1.2], ['barrel', .34, 3, false, true], ['crate', .48, 2.6, false, true], ['cabledrum', .5, 1], ['v_schutt', 1.05, .8], ['v_feuer', .35, .8], ['u_barrier', .75, 1]]
    for (const r of L.rooms) { if (r.kind === 'safe') { camp(b, r, P.b); continue } square(b, r, (x, z) => { const m = rng.int(0, 2); if (m === 0 && b.free(x, z, 2)) { b.prop('h_kran', x, z, .5, { block: 1.1, tall: true }); b.light(x, 5, z + 1.5, P.a, 9, 1.6); return true } if (m === 1) return long(b, 'h_boot', x, z, .3, 4.8, .8); return stack(x, z, 0) }, I, 6, '#ffd3a0'); if (r.kind === 'combat' || r.kind === 'quest' || r.kind === 'elite') for (let k = 0; k < 2; k++) for (let t = 0; t < 10; t++) { const s = b.spot(r, 1.5, 4); if (s && stack(s.x, s.z, rng.chance(.5) ? 0 : PI / 2)) break } }
    // container rows along the avenue
    for (let k = 0; k < 26; k++) { const x = rng.range(14, L.w * CELL - 24), z = rng.range(14, L.h * CELL - 24); if (L.roomOf[Math.floor(z / CELL) * L.w + Math.floor(x / CELL)] < 0) stack(x, z, rng.chance(.5) ? 0 : PI / 2) }
    buildings(b, .1, .5)
    street(b, Z, { lamp: 'h_leuchte', lampC: '#ff9a3c', lampK: 2.1, cars: ['v_auto_c', 'v_auto_d'], carK: .14, scatter: I, n: 130, flat: [['u_litter', 3], ['v_schacht', 1.4], ['u_floorcable', 2], ['u_hazard', 1.2]] })
  },
  vorstadt(b, Z) {
    const { rng, P, L } = b, I: Item[] = [['s_hecke', .5, 3], ['s_baum', .35, 2], ['s_grill', .4, 1, false, true], ['s_schaukel', .9, .8], ['s_pool', 1.4, .7], ['crate', .48, 1, false, true], ['v_muell', .7, .8], ['barrel', .34, 1, false, true]]
    for (const r of L.rooms) if (r.kind === 'safe') camp(b, r, P.a); else square(b, r, (x, z) => b.free(x, z, 1.7) && (b.prop('s_pool', x, z, 0, { block: 1.4 }), b.light(x, 1, z, P.b, 6, 1.2), true), I, 6, '#ffe0b8')
    buildings(b, 0, 0); b.cur = -1
    // hedges and fences frame the lots, with a gap for the path
    for (let gz = 0; gz < Z.map.length; gz++) for (let gx = 0; gx < Z.map[0].length; gx++) { if (Z.map[gz][gx] === 'x') continue; const X = blockAt(gx) * CELL, Q = blockAt(gz) * CELL, m = rng.chance(.5) ? 's_zaun' : 's_hecke', st = m === 's_zaun' ? 2 : 2.4; for (let a = 1; a < BLOCK * CELL - .5; a += st) { if (Math.abs(a - 12) < 3.4 || rng.chance(.12)) continue; for (const [x, z, r] of [[X + a, Q + BLOCK * CELL - .3, 0], [X + BLOCK * CELL - .3, Q + a, PI / 2]]) if (b.free(x, z, .3)) { b.prop(m, x, z, r); b.prop('_', x - (r ? 0 : .6), z - (r ? .6 : 0), 0, { block: .35 }); b.prop('_', x + (r ? 0 : .6), z + (r ? .6 : 0), 0, { block: .35 }) } } const px = X + 9, pz = Q + BLOCK * CELL + .8; if (b.free(px, pz, .3)) b.prop('s_post', px, pz, 0, { block: .2 }) }
    street(b, Z, { lamp: 's_lampe', lampC: '#ffd9a0', lampK: .8, cars: ['s_auto', 'v_auto_a', 'v_auto_c'], carK: .3, scatter: [['s_baum', .35, 3], ['v_muell', .7, 1], ['v_hydrant', .22, 1], ['v_schutt', 1.05, .6], ['crate', .48, 1, false, true], ['barrel', .34, 1, false, true]], n: 90, flat: [['s_gras', 6], ['v_blatt', 3], ['v_schacht', .6]] })
  },
  vorfeld(b, Z) {
    const { rng, P, L } = b, I: Item[] = [['t_zaun', .7, 1.6], ['sandbags', .5, 2.4], ['crate', .48, 2.4, false, true], ['barrel', .34, 2, false, true], ['flightcase', .6, 2], ['cabledrum', .5, 1.4], ['studiocam', .45, 1], ['t_schein', .7, 1.4, false], ['u_barrier', .75, 1.6]]
    for (const r of L.rooms) { if (r.kind === 'safe') { camp(b, r, P.b); continue } square(b, r, (x, z) => { const m = rng.int(0, 3); if (m === 0 && b.free(x, z, 2.2)) { b.prop('t_schuessel', x, z, .3, { block: 1.5, tall: true }); b.light(x, 2, z + 2, P.a, 8, 1.6); return true } if (m === 1 && b.free(x, z, 1.4)) { b.prop('t_mast', x, z, 0, { block: .8, tall: true }); b.light(x, 3, z + .6, P.c, 9, 1.8, { flick: 1 }); return true } if (m === 2) return long(b, 't_uewagen', x, z, 0, 6, 1.1, { tall: true }) && (b.light(x, 2, z + 1.8, P.b, 6, 1.5), true); return long(b, 't_traverse', x, z, 0, 3.6, .4, { tall: true }) && (b.light(x, 2.8, z + 1, '#fff0d8', 9, 2), true) }, I, 7, '#d4d0ff') }
    buildings(b, .22, .4)
    street(b, Z, { lamp: 'v_lampe', lampC: '#d8d4ff', lampK: 1.7, cars: ['v_auto_c', 'v_auto_d'], carK: .2, scatter: [...I, ['v_schutt', 1.05, 2]], n: 130, flat: [['t_kabel', 4], ['u_litter', 2], ['u_hazard', 1.4], ['u_floorcable', 2]] })
    for (const p of L.props) if (p.m === 't_schein') b.light(p.x + Math.cos(p.r) * 1.2, 2, p.z - Math.sin(p.r) * 1.2, '#f0eaff', 7, 1.5)
  },
}
