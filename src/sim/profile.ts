import type { Cls } from '../data/skills'
import { CLASSES, SKILLS, type Skill } from '../data/skills'
import { ROLES, type Role } from '../data/roles'
import { talentById, TALENTS } from '../data/talents'
import { baseById, itemMods, itemPower, rollItem, seedIds, SETS, SLOTS, W, type Item, type Slot } from '../data/items'
import { EPISODES, OLD } from '../data/world'
import { SCENES } from '../data/story'
import { Rng } from './rng'
export interface QuestState { id: string; n: number[]; done?: boolean; claimed?: boolean }
export interface Profile {
  v: 1; name: string; cls: Cls; lvl: number; xp: number; gold: number; scrap: number; core: number; bag: Item[]; equip: Partial<Record<Slot, Item>>; talents: Record<string, number>; slots: (string | null)[]
  quests: QuestState[]; ep: number; medals: Record<string, number>; best: Record<string, number>; flags: Record<string, number>; ach: string[]; seen: Record<string, number>; shop: Item[]; shopT: number; night: number; created: number
  st: { kills: number; deaths: number; time: number; gold: number; falls: number; breaks: number; perfect: number; boss: number; crits: number; maxQuote: number; items: number; leg: number; combo: number }
}
export const BASE: Record<Cls, { hp: number; armor: number; speed: number; en: number; ereg: number }> = { brecher: { hp: 150, armor: 16, speed: 5.1, en: 100, ereg: 4.5 }, klinge: { hp: 134, armor: 14, speed: 5.9, en: 100, ereg: 5.5 }, resonanz: { hp: 116, armor: 9, speed: 5.4, en: 100, ereg: 6 }, pyro: { hp: 124, armor: 11, speed: 5.2, en: 100, ereg: 5.5 }, maske: { hp: 132, armor: 13, speed: 5.7, en: 100, ereg: 5.5 }, dompteur: { hp: 136, armor: 13, speed: 5.4, en: 100, ereg: 5.2 } }
export const MAXLVL = 40
export const xpNeed = (l: number) => Math.round(55 * l ** 1.66 + 35)
export type Stats = Record<string, number>
export function calcStats(p: Profile, extra: Iterable<[string, number]> = []): Stats {
  const b = BASE[p.cls], s: Stats = { dmg: 0, dmgPct: 0, hp: b.hp * 1.085 ** (p.lvl - 1), hpPct: 0, armor: b.armor * 1.06 ** (p.lvl - 1), armorPct: 0, crit: .05, critDmg: .6, aspd: 0, cdr: 0, move: 0, ereg: b.ereg, steal: 0, regen: 0, luck: 0, quote: 0, area: 0, fire: 0, shock: 0, frost: 0, acid: 0, sound: 0, phys: 0, knock: 0, thorns: 0, dodge: 0, cam: 0, camcd: 0, slam: 0, petPct: 0, petDur: 0 }
  const add = (k: string, v: number) => { s[k] = (s[k] ?? 0) + v }
  const sets: Record<string, Set<string>> = {}
  for (const sl of SLOTS) { const it = p.equip[sl.id]; if (!it) continue; for (const [k, v] of itemMods(it)) add(k, v); if (it.set) (sets[it.set] ??= new Set()).add(it.base) }
  for (const k in sets) { const n = sets[k].size, d = SETS[k]; if (n >= 2) for (const [a, v] of d.b2) add(a, a === 'hp' || a === 'armor' || a === 'regen' ? v * 1.08 ** (p.lvl - 1) : v); if (n >= 4) { for (const [a, v] of d.b4.mods) add(a, v); add(d.b4.flag, 1) } }
  for (const id in p.talents) { const t = talentById[id], r = p.talents[id]; if (!t || !r) continue; for (const [k, v] of t.mods ?? []) add(k, (k === 'regen' || k === 'thorns' ? v * 1.08 ** (p.lvl - 1) : v) * r); if (t.flag) add(t.flag, r) }
  for (const r of rolesOf(p)) { for (const [k, v] of r.mods) add(k, v); add(r.flag, 1) }
  for (const [k, v] of extra) add(k, v)
  if (!p.equip.waffe) s.dmg = 6
  s.maxHp = Math.round(s.hp * (1 + s.hpPct)); s.armorT = s.armor * (1 + s.armorPct); s.cdr = Math.min(.5, s.cdr); s.crit = Math.min(.85, s.crit); s.speed = b.speed * (1 + Math.min(.5, s.move)); s.maxEn = b.en
  return s
}
export const armorCut = (a: number, lvl: number) => a / (a + 90 + 26 * lvl)
export const power = (p: Profile) => { let n = 0; for (const s of SLOTS) { const i = p.equip[s.id]; if (i) n += itemPower(i) } return Math.round(n / 8 + p.lvl * 6) }
export const talentPoints = (p: Profile) => Math.max(0, p.lvl - 1) + (p.flags.tp ?? 0) - Object.values(p.talents).reduce((a, b) => a + b, 0)
export function canLearn(p: Profile, id: string) { const t = talentById[id]; if (!t || talentPoints(p) < 1 || (p.talents[id] ?? 0) >= t.max || capTaken(p, id)) return false; const spent = TALENTS[p.cls].filter(x => x.b === t.b).reduce((a, x) => a + (p.talents[x.id] ?? 0), 0); return spent >= t.row * 3 }
export const branchSpent = (p: Profile, b: number) => TALENTS[p.cls].filter(x => x.b === b).reduce((a, x) => a + (p.talents[x.id] ?? 0), 0)
/** roles the player has learned, in the order of learning */
export const rolesOf = (p: Profile): Role[] => ROLES.filter(r => r.cls === p.cls && p.flags['r:' + r.id]).sort((a, b) => p.flags['r:' + a.id] - p.flags['r:' + b.id])
/** everything this character can have: class skills plus those of learned roles */
export const skillsOf = (p: Profile): Skill[] => SKILLS.filter(s => s.cls === p.cls && (!s.role || !!p.flags['r:' + s.role]))
export const knownSkills = (p: Profile) => skillsOf(p).filter(s => s.lvl <= p.lvl)
/** how many roles may still be chosen: one per finished test at Doc's */
export const rolesFree = (p: Profile) => Math.max(0, ['rf1', 'rf2'].filter(i => p.quests.find(q => q.id === i)?.claimed).length - rolesOf(p).length)
/** what the announcer calls you, and your colour: the latest role wins */
export const mainRole = (p: Profile): Role | undefined => rolesOf(p).at(-1)
export const heroCol = (p: Profile) => mainRole(p)?.col ?? CLASSES[p.cls].col
export const heroTitle = (p: Profile) => mainRole(p)?.name ?? CLASSES[p.cls].name
export function learnRole(p: Profile, id: string) { const r = ROLES.find(r => r.id === id); if (!r || r.cls !== p.cls || p.flags['r:' + id]) return false; p.flags['r:' + id] = rolesOf(p).length + 1; for (const k of r.skills) { const i = p.slots.indexOf(null); if (i >= 0) p.slots[i] = k } return true }
export const ultOf = (c: Cls) => SKILLS.find(s => s.cls === c && s.ult)!
export function newProfile(cls: Cls, name: string, seed = 1): Profile {
  const r = new Rng(seed), p: Profile = { v: 1, name, cls, lvl: 1, xp: 0, gold: 60, scrap: 0, core: 0, bag: [], equip: {}, talents: {}, slots: [SKILLS.find(s => s.cls === cls)!.id, null, null, null], quests: [], ep: 0, medals: {}, best: {}, flags: { v4: 1 }, ach: [], seen: {}, shop: [], shopT: 0, night: 0, created: Date.now(), st: { kills: 0, deaths: 0, time: 0, gold: 0, falls: 0, breaks: 0, perfect: 0, boss: 0, crits: 0, maxQuote: 0, items: 0, leg: 0, combo: 0 } }
  p.equip.waffe = rollItem(r, 1, 0, cls, { slot: 'waffe' }); p.equip.torso = rollItem(r, 1, 0, cls, { slot: 'torso' }); p.equip.waffe.fresh = p.equip.torso.fresh = false; return p
}
export function gainXp(p: Profile, n: number) { let up = 0; if (p.lvl >= MAXLVL) return 0; p.xp += n; while (p.lvl < MAXLVL && p.xp >= xpNeed(p.lvl)) { p.xp -= xpNeed(p.lvl); p.lvl++; up++; for (const s of SKILLS) if (s.cls === p.cls && s.lvl === p.lvl && !s.ult && !s.role) { const i = p.slots.indexOf(null); if (i >= 0) p.slots[i] = s.id } } return up }
export const BAG = 48
export function restore(raw: any): Profile { const p = raw as Profile; if (!p || p.v !== 1 || !BASE[p.cls]) throw new Error('Spielstand unlesbar'); const f = newProfile(p.cls, p.name); const o = { ...f, ...p, st: { ...f.st, ...p.st } }; o.equip = p.equip; o.flags = p.flags ?? {}; if (!o.flags.v4) { o.flags.v4 = 1; if (o.ep > 0 || o.lvl > 1) { o.ep = o.ep >= OLD.length ? EPISODES.length : EPISODES.findIndex(e => e.id === OLD[o.ep]); o.flags.tour = 9; const last = o.ep - 1; for (const s of SCENES) if (s.after && EPISODES.findIndex(e => e.id === s.after) < last) o.flags['s:' + s.id] = 1 } } let m = 0; for (const i of [...o.bag, ...o.shop, ...Object.values(o.equip)]) m = Math.max(m, i!.id); seedIds(m + 1); return o }
export const slotFor = (p: Profile, it: Item, kind: string): Slot => kind === 'chip' ? (!p.equip.chip1 ? 'chip1' : !p.equip.chip2 ? 'chip2' : itemPower(p.equip.chip1) <= itemPower(p.equip.chip2) ? 'chip1' : 'chip2') : kind as Slot

type Gear = Profile['equip']
/** worth of a whole outfit: element bonuses count only as far as the bound skills use them, sets count from two pieces on */
export function gearScore(p: Profile, eq: Gear) {
  const sk = SKILLS.filter(s => s.cls === p.cls && (s.ult || p.slots.includes(s.id))), rel = (k: string) => .15 + .85 * Math.min(1, sk.filter(s => s.elem === k).length / 2), sets: Record<string, Set<string>> = {}; let n = 0
  for (const sl of SLOTS) { const it = eq[sl.id]; if (!it) continue; n += itemPower(it); for (const [k, v] of itemMods(it)) if (k === 'fire' || k === 'shock' || k === 'frost' || k === 'acid' || k === 'sound') n -= W[k] * v * (1 - rel(k)); if (it.set) (sets[it.set] ??= new Set()).add(it.base) }
  let m = 1; for (const k in sets) m += sets[k].size >= 4 ? .24 : sets[k].size >= 2 ? .07 : 0
  return n * m
}
/** best outfit from what is worn and what is in the bag; null when nothing beats the current one */
export function bestGear(p: Profile): Gear | null {
  let eq: Gear = { ...p.equip }, bag = p.bag.filter(i => { const b = baseById[i.base]; return !b.cls || b.cls === p.cls }), sc = gearScore(p, eq), any = false
  for (let k = 0; k < 24; k++) {
    let up: { e: Gear; it: Item; old?: Item } | null = null, hi = sc * 1.004 + .5
    for (const it of bag) { const kind = baseById[it.base].slot; for (const sl of SLOTS) if (sl.kind === kind) { const e = { ...eq, [sl.id]: it }, v = gearScore(p, e); if (v > hi) { hi = v; up = { e, it, old: eq[sl.id] } } } }
    if (!up) break; any = true; eq = up.e; sc = hi; bag = bag.filter(i => i !== up!.it); if (up.old) bag.push(up.old)
  }
  return any ? eq : null
}
/** each branch ends in a big talent; only one of the three can be learned */
export const capTaken = (p: Profile, id: string) => !!talentById[id]?.big && TALENTS[p.cls].some(t => t.big && t.id !== id && p.talents[t.id])
export const canLearnAny = (p: Profile) => TALENTS[p.cls].some(t => canLearn(p, t.id))
