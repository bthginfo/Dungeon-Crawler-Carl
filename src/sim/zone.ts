/** Open districts: a street grid with buildings, yards, squares and holes. The plan is drawn by hand, the details grow from a fixed seed. */
import { C, CELL, type Bld, type LevelBuilder, type Level, type Room, type RoomKind } from './level'
import { ZONE_DECOR } from '../data/zonedecor'
export interface Place { kind: RoomKind; name: string; tag?: string; npcs?: string[]; halt?: boolean; elite?: string; packs?: number; chest?: 'big' | 'small'; fund?: number; hold?: string }
/** `map` holds one code per block, `#` houses, `x` a hole, anything else is a key of `places` */
export interface ZoneSpec { id: string; theme: 'altstadt' | 'hafen' | 'vorstadt' | 'vorfeld'; map: string[]; places: Record<string, Place>; roam: number; funds: number }
export const BLOCK = 12, STREET = 5, PITCH = BLOCK + STREET
export const blockAt = (g: number) => 6 + g * PITCH
const roomsOf = (b: LevelBuilder, code: string) => b.L.rooms.find(r => r.tag === code)
export function makeZone(b: LevelBuilder, Z: ZoneSpec): Level {
  const { L, rng } = b, GX = Z.map[0].length, GZ = Z.map.length, x1 = blockAt(GX - 1) + BLOCK + 5, z1 = blockAt(GZ - 1) + BLOCK + 5, suburb = Z.theme === 'vorstadt', harbour = Z.theme === 'hafen'
  const fill = (x: number, z: number, w: number, h: number, c: number, room = -1) => { for (let j = z; j < z + h; j++) for (let i = x; i < x + w; i++) b.set(i, j, c, room) }
  // ground: asphalt everywhere, pavements around every block
  fill(2, 2, x1 - 2, z1 - 2, C.Floor)
  for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) { const x = blockAt(gx), z = blockAt(gz); if (Z.map[gz][gx] !== 'x') fill(x - 1, z - 1, BLOCK + 2, BLOCK + 2, C.Alt) }
  // one avenue with rails
  if (Z.theme === 'altstadt' || harbour) { const g = 2, z = blockAt(g) - 3; for (let i = 2; i < x1; i++) b.set(i, z, C.Track) }
  const house = (x: number, z: number, w: number, h: number, fl: number, style: number) => { fill(x, z, w, h, C.House); const q: Bld = { x, z, w, h, fl, style, seed: rng.int(0, 9999) }; L.blds.push(q); return q }
  // closed fronts along the far edges
  const back = (n: number, f: (a: number, l: number) => void) => { let a = 2; while (a < n) { const l = Math.min(n - a, rng.int(5, 9)); if (l < 3) { f(a, l); break } f(a, l); a += l } }
  if (!suburb) { fill(1, 1, x1 - 1, 4, C.House); fill(1, 1, 4, z1 - 1, C.House); back(x1, (a, l) => L.blds.push({ x: a, z: 1, w: l, h: 3, fl: rng.int(2, 4), style: harbour ? 2 : rng.int(0, 1), seed: rng.int(0, 9999) })); back(z1, (a, l) => L.blds.push({ x: 1, z: a, w: 3, h: l, fl: rng.int(2, 4), style: harbour ? 2 : rng.int(0, 1), seed: rng.int(0, 9999) })) }
  const st = () => harbour ? 2 : Z.theme === 'vorfeld' ? 4 : suburb ? 3 : rng.int(0, 1)
  const homes = (x: number, z: number) => {
    if (suburb) { fill(x, z, BLOCK, BLOCK, C.Lawn); for (const [i, j] of [[1, 1], [7, 1], [1, 7], [7, 7]]) if (rng.chance(.9)) house(x + i, z + j, 4, 4, 1, 3); return }
    const v = rng.int(0, 4), low = () => rng.chance(.72) ? 1 : 2
    if (v === 0) { house(x, z, BLOCK, 5, 2, st()); house(x, z + 7, BLOCK, 5, low(), st()) } else if (v === 1) { house(x, z, 5, BLOCK, 2, st()); house(x + 7, z, 5, BLOCK, low(), st()) }
    else if (v === 2) { house(x, z, BLOCK, 5, 2, st()); house(x, z + 5, 5, 7, 2, st()); house(x + 7, z + 7, 5, 5, 1, st()) }
    else if (v === 3) for (const [i, j] of [[0, 0], [7, 0], [0, 7], [7, 7]]) house(x + i, z + j, 5, 5, j || i ? low() : 2, st())
    else { house(x, z, 7, 7, 2, st()); house(x + 7, z, 5, 5, low(), st()); house(x, z + 7, 5, 5, low(), st()) }
  }
  for (let gz = 0; gz < GZ; gz++) for (let gx = 0; gx < GX; gx++) {
    const c = Z.map[gz][gx], x = blockAt(gx), z = blockAt(gz)
    if (c === '#') { homes(x, z); continue }
    if (c === 'x') { fill(x, z, BLOCK, BLOCK, C.Void); for (let k = 0; k < 14; k++) { const i = x - 1 + rng.int(0, BLOCK), j = z - 1 + rng.int(0, BLOCK); fill(i, j, rng.int(1, 2), rng.int(1, 2), C.Void) } continue }
    const p = Z.places[c]; if (!p) throw new Error('zone: ' + c)
    const r: Room = { id: L.rooms.length, kind: p.kind, x, z, w: BLOCK, h: BLOCK, depth: 2 + gx + (GZ - gz), main: true, cx: (x + BLOCK / 2) * CELL, cz: (z + BLOCK / 2) * CELL, links: [], tag: c }; L.rooms.push(r)
    fill(x, z, BLOCK, BLOCK, suburb && p.kind !== 'boss' ? C.Lawn : p.kind === 'safe' ? C.Alt : C.Floor, r.id)
    // yards are closed to the north and west, where nothing can hide behind the walls
    if (p.kind !== 'boss' && p.kind !== 'exit') { if (suburb) { house(x + 1, z + 1, 4, 4, 1, 3); if (rng.chance(.5)) house(x + 7, z + 1, 4, 4, 1, 3) } else { if (rng.chance(.85)) house(x, z, BLOCK - (rng.chance(.4) ? 3 : 0), 3, 2, st()); if (rng.chance(.6)) house(x, z + 3, 3, rng.int(4, 6), rng.int(1, 2), st()) } }
  }
  // holes in the streets: the shaft is never far away
  for (let k = 0, n = 0; k < 90 && n < 9; k++) { const i = rng.int(6, x1 - 8), j = rng.int(6, z1 - 8), w = rng.int(1, 3), h = rng.int(1, 3); let ok = true; for (let a = j - 2; a < j + h + 2 && ok; a++) for (let c = i - 2; c < i + w + 2; c++) { const q = b.at(c, a); if (q !== C.Floor && q !== C.Alt || L.roomOf[a * L.w + c] >= 0) { ok = false; break } } if (!ok) continue; fill(i, j, w, h, C.Void); n++ }
  // torn outer rim to the south and east
  for (let i = 3; i < x1; i++) { if (rng.chance(.3)) b.set(i, z1 - 1, C.Void); if (rng.chance(.12)) b.set(i, z1 - 2, C.Void) } for (let j = 3; j < z1; j++) { if (rng.chance(.3)) b.set(x1 - 1, j, C.Void); if (rng.chance(.12)) b.set(x1 - 2, j, C.Void) }
  if (suburb) { for (let i = 2; i < x1; i++) if (rng.chance(.3)) b.set(i, 2, C.Void); for (let j = 2; j < z1; j++) if (rng.chance(.3)) b.set(2, j, C.Void) }
  for (let z = 1; z < L.h - 1; z++) for (let x = 1; x < L.w - 1; x++) { const c = b.at(x, z); if (!c || c === C.House) continue; if (!b.at(x, z - 1)) L.edges.push({ x: x + .5, z, r: Math.PI }); if (!b.at(x - 1, z)) L.edges.push({ x, z: z + .5, r: -Math.PI / 2 }); if (!b.at(x, z + 1)) L.edges.push({ x: x + .5, z: z + 1, r: 0 }); if (!b.at(x + 1, z)) L.edges.push({ x: x + 1, z: z + .5, r: Math.PI / 2 }) }
  // people and things first, so decoration keeps clear of them
  for (const r of L.rooms) {
    const p = Z.places[r.tag!]; b.cur = r.id; const put = (type: string, rad: number, tag?: string) => { const s = b.spot(r, rad + .7, 80) ?? b.spot(r, rad * .6, 80); if (!s) throw new Error('zone: no spot ' + type); b.poi(type, s.x, s.z, rad, tag); return s }
    if (p.kind === 'exit') { b.poi('exit', r.cx, r.cz, 1.8); L.exit = { x: r.cx, z: r.cz, r: 1.5 }; b.prop('lift', r.cx, r.cz - 1.6, 0, { block: 1.1, tall: true }); b.light(r.cx, 2.6, r.cz, '#3dff8e', 10, 1.8) }
    if (p.tag) put('quest', 1.7, p.tag); if (p.hold) put('halten', 3.4, p.hold); if (p.chest) put('chest', 1.2, p.chest === 'big' ? 'big' : undefined); if (p.kind === 'shrine') { const s = put('shrine', 2); b.prop('werbung', s.x, s.z, 0, { block: .75, tall: true }); b.light(s.x, 2, s.z + 1, b.P.a, 8, 1.6) } if (p.kind === 'event') put('event', 2.4)
    p.npcs?.forEach((n, i) => { for (let t = 0; t < 60; t++) { const a = i * 1.26 + .4 + t * .37, d = 4.4 + (t % 5) * .9, x = r.cx + Math.sin(a) * d, z = r.cz + Math.cos(a) * d; if (!b.free(x, z, 1.1)) continue; b.poi('npc', x, z, 1.3, n); b.light(x + .5, 2.4, z + .8, b.P.warm, 5, 1.1); break } })
    if (p.halt) { let done = false; for (let t = 0; t < 200 && !done; t++) { const x = (r.x + rng.range(-.6, BLOCK + .4)) * CELL, z = (r.z + BLOCK + rng.range(-1.6, .4)) * CELL; if (b.free(x, z, 1.3)) { b.poi('halt', x, z, 1.6, r.tag); b.prop('v_halt', x - .1, z - .9, 0, { block: .35, tall: false }); b.light(x, 2.6, z + .3, b.P.b, 7, 1.6); done = true } } }
  }
  b.cur = -1; let f = 0; for (let t = 0; t < 900 && f < Z.funds; t++) { const x = rng.range(8, x1 - 5) * CELL, z = rng.range(8, z1 - 5) * CELL; if (!b.free(x, z, .9) || L.pois.some(p => Math.hypot(p.x - x, p.z - z) < (p.type === 'fund' ? 34 : 9)) || (b.at(Math.floor(x / CELL), Math.floor(z / CELL)) as number) === C.Track) continue; b.poi('fund', x, z, 1.1, Z.id + ':' + f++) }
  ZONE_DECOR[Z.theme](b, Z); b.bakeNav()
  const h = L.rooms.find(r => r.kind === 'safe')!; let s = { x: h.cx, z: h.cz + 6 }; for (let k = 0; k < 80; k++) { const x = h.cx + Math.sin(k * 2.4) * k * .12, z = h.cz + 3 + Math.cos(k * 2.4) * k * .12; if (b.free(x, z, .8)) { s = { x, z }; break } } L.spawn = s
  // roaming groups keep away from the settlement
  for (let t = 0, n = 0; t < 900 && n < Z.roam; t++) { const x = rng.range(7, x1 - 4) * CELL, z = rng.range(7, z1 - 4) * CELL; if (!b.free(x, z, 1.6) || Math.hypot(x - s.x, z - s.z) < 30 || L.roomOf[Math.floor(z / CELL) * L.w + Math.floor(x / CELL)] >= 0 || L.packs.some(p => Math.hypot(p.x - x, p.z - z) < 17)) continue; L.packs.push({ x, z, id: 1000 + n++ }) }
  void roomsOf; return L
}
