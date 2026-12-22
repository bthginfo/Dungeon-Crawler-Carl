/** Game session: owns profile, simulation and view, translates sim events into UI, sound and progress. */
import { batch, signal } from '@preact/signals'
import * as THREE from 'three'
import { MEALS, type Boon } from '../data/boons'
import { CUT_FROM, cutTotal, cutUsed } from '../data/cuts'
import { ENEMIES, enemyById } from '../data/enemies'
import { baseById, itemPower, rollItem, scrapValue, sellPrice, SETS, SLOTS, upCost, rollAffix, AFFIX, type Item, type Slot } from '../data/items'
import { ACHS, NPC, QUESTS, questById, REGIE, TIPS, type Quest } from '../data/quests'
import { CLASSES, skillById, SKILLS, type Cls } from '../data/skills'
import { actOf, ACTS, DIFF, epById, EPISODES, introOf, MUTS, nightEp, type Episode } from '../data/world'
import { COL } from '../render/fx'
import { snd } from '../audio'
import { Controls } from '../input'
import { loadPack, MaterialLibrary } from '../render/assets'
import { GameView } from '../render/gameview'
import { G } from '../render/material'
import { Overlay } from '../render/overlay'
import { loadPhysics } from '../render/physics'
import { Stage, type Quality, type Shot } from '../render/stage'
import { Bot } from '../sim/bot'
import { QTIER, qTier, Sim } from '../sim/game'
import { BAG, bestGear, canLearn, knownSkills, newProfile, power, restore, slotFor, ultOf, xpNeed, type Profile } from '../sim/profile'
import { Rng } from '../sim/rng'
import type { Ev, Poi } from '../sim/types'
import { noInput } from '../sim/types'
export const BUILT = 6
/** where an evening stands in the programme */
export const epLabel = (e: Episode) => e.id === 'a0' ? 'Vor der ersten Folge' : e.zone ? 'Offenes Gebiet' : `${ACTS[e.act - 1].name}, Folge ${e.n}`
export type Screen = 'load' | 'title' | 'create' | 'intro' | 'hub' | 'run' | 'result' | 'ending'
export type Panel = 'inv' | 'talents' | 'skills' | 'quests' | 'plan' | 'bench' | 'shop' | 'doc' | 'meal' | 'sponsor' | 'settings' | 'pause' | 'offer' | 'archive' | null
export interface Hud { hp: number; max: number; sh: number; en: number; ult: number; lvl: number; xp: number; pots: number; dodge: number; maxDodge: number; dodgeT: number; q: number; tier: number; gold: number; sk: { id: string | null; cd: number; max: number; ok: boolean; ch: number }[]; use: string | null; boss: { name: string; title: string; f: number; ph: number; marks: number[] } | null; chal: { text: string; have: number; need: number; t: number } | null; buffs: { id: string; f: number }[]; combo: number; fight: boolean; slow: boolean; mission: { text: string; done: boolean }[] }
export interface Toast { id: number; kind: string; text: string; sub?: string; col?: string; item?: Item; n?: number }
export interface Result { won: boolean; ep: Episode; xp: number; gold: number; loot: Item[]; kills: number; combo: number; falls: number; time: number; quote: number; medal: number; best: boolean; lvl0: number; lvl1: number; night?: number; cont: boolean }
export interface Settings { q: 0 | Quality; music: number; sfx: number; shake: boolean; nums: boolean; labels: boolean; big: boolean; hints: boolean; fps: boolean; dang: 0 | 1 | 2 }
/** from here on the wardrobe is open: the casting is behind you */
export const HOME = 1
const DEF: Settings = { q: 0, music: .55, sfx: .8, shake: true, nums: true, labels: true, big: false, hints: true, fps: false, dang: 0 }
/** true when the browser refuses to store: full or blocked */
export const unsaved = signal(false)
const LS = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); unsaved.value = false } catch { unsaved.value = true } }, del: (k: string) => { try { localStorage.removeItem(k) } catch { /* ignore */ } } }
/** random secret of this browser; the server keeps only its hash, so uploads can be deleted from here later */
export const own = () => { let k = LS.get('tq.own'); if (!k) { k = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); LS.set('tq.own', k) } return k }
const DANGER: [number, number, number][] = [[1, .12, .1], [1, .1, .85], [.92, .96, 1]]
export const undo = signal<Profile['equip'] | null>(null)
export const settings = signal<Settings>({ ...DEF, ...(() => { try { return JSON.parse(LS.get('tq.set') ?? '{}') } catch { return {} } })() })
export const film = signal(false), screen = signal<Screen>('load'), panel = signal<Panel>(null), load = signal({ f: 0, text: 'Signal wird gesucht', tip: TIPS[0] }), hud = signal<Hud | null>(null), profile = signal<Profile | null>(null), rev = signal(0), toasts = signal<Toast[]>([]), voice = signal<{ who: string; text: string; id: number } | null>(null), talk = signal<{ npc: string; lines: string[]; i: number; quest?: Quest; mode?: 'ask' | 'done' } | null>(null), result = signal<Result | null>(null), banner = signal<{ id: number; big: string; sub?: string; col?: string; kind?: string } | null>(null), hint = signal<{ id: string; k: string; t: string } | null>(null), device = signal<'kbm' | 'touch' | 'pad'>('kbm'), cloud = signal<{ code: string | null; st: 'off' | 'ok' | 'busy' | 'err' }>({ code: null, st: 'off' }), slots = signal<(Profile | null)[]>([]), fatal = signal<string | null>(null), offer = signal<Boon[] | null>(null), fade = signal(true), fps = signal(0), quoteLog: number[] = []
let tid = 1
export const quality = (): Quality => { const s = settings.value.q; if (s) return s; const m = matchMedia('(pointer:coarse)').matches, c = navigator.hardwareConcurrency ?? 4, mem = (navigator as any).deviceMemory ?? 8; return m ? (c >= 8 && mem >= 6 ? 2 : c >= 6 ? 2 : 1) : c >= 8 ? 3 : 2 }
export const fresh = () => { rev.value++ }
export function toast(kind: string, text: string, o: Partial<Toast> = {}) { const t: Toast = { id: tid++, kind, text, ...o }; const same = toasts.value.find(x => x.kind === kind && kind !== 'item' && x.text === text); if (same) { toasts.value = toasts.value.map(x => x === same ? { ...x, n: (x.n ?? 1) + (o.n ?? 1) } : x); return } toasts.value = [...toasts.value.slice(-5), t]; setTimeout(() => { toasts.value = toasts.value.filter(x => x.id !== t.id) }, kind === 'item' ? 4200 : 3400) }
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
export class Session {
  st!: Stage; ov!: Overlay; ctl!: Controls; lib!: MaterialLibrary; sim: Sim | null = null; view: GameView | null = null; acc = 0; hudT = 0; vq: { who: string; text: string }[] = []; vT = 0; sayCd = 0; idleT = 0; saveT = 0; slot = 0; lvl0 = 1; hinted = new Set<string>(); fp = { n: 0, t: 0, bad: 0, good: 0 }; bot: Bot | null = null; phys = false; cont = false; busy = false; camMode = ''; lowT = 0; lastT = 0; night = 0
  // ---------- boot
  async boot(gl: HTMLCanvasElement, ov: HTMLCanvasElement) {
    const P = (f: number, text: string) => { load.value = { ...load.value, f, text } }; load.value = { ...load.value, tip: pick(TIPS) }
    this.st = new Stage(gl, quality()); this.ov = new Overlay(ov, this.st); this.ctl = new Controls(this.st, gl); device.value = this.ctl.dev; this.ov.touch = device.value === 'touch'; this.ctl.onDev = d => { device.value = d; this.ov.touch = d === 'touch' }; this.ctl.onAct = a => this.act(a); this.applySettings(); const size = () => { if (this.st.cine?.hold && (this.st.w > this.st.h) !== (innerWidth > innerHeight)) this.skip(); this.st.resize(innerWidth, innerHeight, devicePixelRatio); this.ov.resize(innerWidth, innerHeight, devicePixelRatio); if (this.camMode) this.cam(this.camMode) }; addEventListener('resize', size); size()
    P(.05, 'Kameras fahren hoch'); this.lib = new MaterialLibrary(this.st.q > 1 ? 512 : 256, this.st.q > 1 ? 8 : 2); let n = 0; const jobs: Promise<unknown>[] = [this.lib.generic(), this.lib.set(1), ...['heroes', 'companion', 'props0', 'props1', 'haz', 'hub', 'items', 'items2', 'npcs'].map(loadPack), new THREE.TextureLoader().loadAsync('/assets/screens.webp').then(t => { t.colorSpace = THREE.SRGBColorSpace; G.tqAlb.value = this.lib.c; G.tqSurf.value = this.lib.s; G.tqScr.value = t }), document.fonts.ready]; const T = ['Requisite wird ausgeladen', 'Maske wird aufgetragen', 'Licht wird eingerichtet', 'Publikum wird bestellt']; for (const j of jobs) void j.then(() => { n++; P(.05 + .8 * n / jobs.length, T[Math.min(3, Math.floor(n / jobs.length * 4))]) }); await Promise.all(jobs)
    this.loadSlots(); P(.9, 'Generalprobe'); await new Promise(r => setTimeout(r, 30)); this.openHub(slots.value.find(Boolean) ?? newProfile('klinge', 'Kandidat', 3), true); this.cam('title'); this.st.place(.016); this.st.render(.016); P(1, 'Auf Sendung'); requestAnimationFrame(t => { this.lastT = t; this.loop(t) }); screen.value = 'title'; fade.value = false; void this.loadPhys()
  }
  /** the physics engine is big and the title does without it */
  physP: Promise<void> | null = null
  loadPhys() { return this.physP ??= loadPhysics().then(() => { this.phys = true }, e => { console.warn('Physik nicht verfügbar', e) }) }
  applySettings() { const s = settings.value; COL.danger.splice(0, 3, ...DANGER[s.dang ?? 0]); snd.volume(s.music, s.sfx); if (this.ov) this.ov.showNums = s.nums; if (this.view) this.view.reduce = !s.shake; document.documentElement.classList.toggle('big', s.big) }
  set(p: Partial<Settings>) { settings.value = { ...settings.value, ...p }; LS.set('tq.set', JSON.stringify(settings.value)); this.applySettings() }
  // ---------- saves
  loadSlots() { const old = LS.get('tq.code'); if (old) { const l = LS.get('tq.last') ?? '0'; if (!LS.get('tq.code' + l)) LS.set('tq.code' + l, old); LS.del('tq.code') } slots.value = [0, 1, 2].map(i => { const r = LS.get('tq.p' + i); if (!r) return null; try { return restore(JSON.parse(r)) } catch { return null } }) }
  save(up = false) { const p = profile.value; if (!p || screen.value === 'title') return; LS.set('tq.p' + this.slot, JSON.stringify(p)); LS.set('tq.last', String(this.slot)); if (up && cloud.value.code) void this.push() }
  async push() { const p = profile.value, i = this.slot; if (!p) return; cloud.value = { ...cloud.value, st: 'busy' }; try { const r = await fetch('/api/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: cloud.value.code, data: p }) }); if (!r.ok) throw new Error(String(r.status)); const j = await r.json(); LS.set('tq.code' + i, j.code); if (this.slot === i) cloud.value = { code: j.code, st: 'ok' } } catch { cloud.value = { ...cloud.value, st: 'err' } } }
  /** removes everything this browser ever uploaded: the cloud save, leaderboard rows and result cards */
async forget() {
    const codes = [0, 1, 2].map(i => LS.get('tq.code' + i)).filter(Boolean); const r = await fetch('/api/save', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ codes, own: own() }) }); if (!r.ok) throw new Error(String(r.status))
    for (const i of [0, 1, 2]) LS.del('tq.code' + i); cloud.value = { ...cloud.value, code: null }; return (await r.json()).n as number
  }
  /** every slot has its own cloud code */
  useSlot(i: number) { this.slot = i; cloud.value = { code: LS.get('tq.code' + i), st: LS.get('tq.code' + i) ? 'ok' : 'off' } }
  async pull(code: string) { const r = await fetch('/api/save?code=' + encodeURIComponent(code.trim().toUpperCase())); if (!r.ok) throw new Error(r.status === 404 ? 'Diesen Code kennt der Sender nicht. Prüf die Schreibweise.' : 'Der Server antwortet nicht. Versuch es gleich noch einmal.'); const j = await r.json(); const p = restore(j.data); let i = [0, 1, 2].findIndex(k => slots.value[k] && LS.get('tq.code' + k) === j.code); if (i < 0) i = slots.value.indexOf(null); if (i < 0) throw new Error('Alle drei Plätze sind belegt. Lösch zuerst einen Spielstand.'); LS.set('tq.p' + i, JSON.stringify(p)); LS.set('tq.code' + i, j.code); cloud.value = { code: j.code, st: 'ok' }; this.loadSlots(); return i }
  wipe(i: number) { LS.del('tq.p' + i); LS.del('tq.code' + i); this.loadSlots() }
  // ---------- flow
  async cut(f: () => void | Promise<void>) { if (this.busy) return; this.busy = true; fade.value = true; snd.fx('static'); await new Promise(r => setTimeout(r, 330)); try { await f() } catch (e) { console.error(e); fatal.value = String((e as Error)?.message ?? e) } await new Promise(r => setTimeout(r, 90)); fade.value = false; this.busy = false; this.lastT = performance.now() }
  clearView() { this.view?.dispose(); this.view = null; this.sim = null; toasts.value = []; voice.value = null; this.vq = []; banner.value = null; hint.value = null; offer.value = null; quoteLog.length = 0 }
  openHub(p: Profile, title = false) { this.clearView(); this.sim = new Sim({ profile: p, ep: EPISODES[0], seed: 3, hub: true }); if (!p.flags['c:tag:koechin']) this.sim.pois = this.sim.pois.filter(q => q.tag !== 'mika'); this.view = new GameView(this.st, this.sim, this.ov, { ev: e => this.event(e), step: () => snd.fx('step') }, false); this.applySettings(); if (!title) { profile.value = p; panel.value = null } snd.play('hub'); snd.boss = false; snd.heatT = .3; this.ctl.clear(); this.goalHub() }
  /** surfaces and cast of the hub, needed again after another set was on stage */
  async hubAssets(p: Profile) { await Promise.all([this.lib.set(1), loadPack('props1'), p.flags['c:tag:koechin'] ? loadPack('mika') : null]) }
  start(cls: Cls, name: string) { const i = Math.max(0, slots.value.indexOf(null)); LS.del('tq.code' + i); this.useSlot(i); const p = newProfile(cls, name, Date.now() & 0xffff); profile.value = p; for (let k = 0; k < 1; k++) this.stock(p); LS.set('tq.p' + i, JSON.stringify(p)); this.loadSlots(); void this.cut(() => { this.openHub(p); this.cam('intro'); screen.value = 'intro' }) }
  resume(i: number) { const p = slots.value[i]; if (!p) return; this.useSlot(i); void this.cut(async () => { await this.hubAssets(p); if (p.shop.length === 0) this.stock(p); this.openHub(p); this.cam(''); this.st.snap(); screen.value = 'hub'; this.greet() }) }
  afterIntro() { this.cam(''); void this.play(EPISODES[0]) }
  /** one evening of the night programme; contracts, health and potions carry over from hour to hour */
  run13: { h: number; boons: Boon[]; hp: number; pots: number; t: number; rv?: number } | null = null; mut: (typeof MUTS)[number] | null = null
  nightStart() { this.run13 = { h: 1, boons: [], hp: 1, pots: -1, t: 0 }; this.nightHour() }
  nightNext() { const r = this.run13, s = this.sim; if (!r || !s || this.busy || r.h !== s.o.night) return; r.h++; r.boons = [...s.boons]; r.rv = s.revive & 2; r.hp = Math.min(1, s.P.hp / s.S.maxHp + .35); r.pots = Math.min(s.maxPots(), s.P.pots + 1); r.t += s.time; this.nightHour() }
  nightHour() { const p = profile.value!, r = this.run13!, { ep, mut } = nightEp(r.h, p.lvl, p.ep, Math.random, r.h > 1 ? this.mut?.id : undefined, r.h > 1 ? this.sim?.o.ep.act : 0); this.mut = mut; void this.play(ep, { night: r.h, mut: mut.id }) }
  async play(ep: Episode, o: { night?: number; mut?: string } = {}) {
    const p = profile.value!; const hard = DIFF[p.flags.df ?? 0].hard, packs = [...new Set([ep.act, ...ep.mobs.map(m => enemyById[m].act)])]; if (!o.night) this.run13 = null; panel.value = null; talk.value = null; await this.cut(async () => {
      load.value = { f: 0, text: 'Kulisse wird aufgebaut', tip: pick(TIPS) }; const act = ep.act; await Promise.all([this.loadPhys(), ...packs.flatMap(a => a < 6 ? [loadPack('mobs' + a), loadPack(`mobs${a}b`)] : [loadPack('mobs6')]), act === 6 ? loadPack('haz6') : null, loadPack('boss' + act), loadPack('props' + act), ep.zone || ep.rule === 'kalt' ? loadPack('city') : null, ep.zone ? loadPack(ep.zone.pack) : null, ep.zone ? loadPack('props1') : null, act === 2 ? loadPack('mika') : null, this.lib.set(ep.set)]); this.clearView(); this.sim = new Sim({ profile: p, ep, seed: (Math.random() * 1e9) | 0, hard, night: o.night, mut: o.mut }); if (o.night && this.run13) { const s = this.sim, r = this.run13; s.boons = [...r.boons]; s.revive = r.rv ?? 0; s.restat(); s.P.hp = s.S.maxHp * r.hp; if (r.pots >= 0) s.P.pots = r.pots; s.P.dodge = s.maxDodge() } if (p.flags.meal) { const s = this.sim; s.boons.push(MEALS[p.flags.meal - 1]); delete p.flags.meal; const f = s.P.hp / s.S.maxHp; s.restat(); s.P.hp = s.S.maxHp * f } this.view = new GameView(this.st, this.sim, this.ov, { ev: e => this.event(e), step: () => snd.fx(ep.set === 1 || ep.zone?.rain ? 'splash' : 'step') }, this.phys); this.applySettings(); this.lvl0 = p.lvl; this.cont = true; this.idleT = 0; snd.play('a' + act); snd.boss = false; snd.heatT = .1; this.cam(''); this.ctl.clear(); screen.value = 'run'; result.value = null; this.sayCd = 6; this.updHud()
      if ((globalThis as any).__bot !== undefined) this.bot = new Bot(this.sim, (globalThis as any).__bot)
      this.warm()
      this.st.snap(); this.shoot('start')
    }); const id = tid++; banner.value = { id, big: ep.title, sub: o.night ? `${this.mut!.name}. ${this.mut!.text}` : epLabel(ep), col: ACTS[ep.act - 1].col, kind: 'epi' + (this.st.cine ? ' low' : '') }; setTimeout(() => { if (banner.value?.id === id) banner.value = null }, this.st.cine ? 2300 : 2600); for (const l of introOf(ep, p.flags.end)) this.say(l); if (ep.id === 'a1e1' && settings.value.hints) this.hinted.clear(); else for (const k of ['move', 'atk', 'dodge']) this.hinted.add(k)
  }
  /** any input ends a film shot early */
  skip() { const c = this.st.cine; if (c?.hold && c.t > .25 && c.t < c.hold && !this.busy) { const h = Math.min(1, c.t / (c.hold + c.out * .4)), e = h * (2 - h), P = c.a.p.clone().lerp(c.b.p, e), l = c.a.l.clone().lerp(c.b.l, e), q = { p: P, l, fov: c.a.fov + (c.b.fov - c.a.fov) * e }; this.st.film(q, q, 0, .7) } }
  warm() { this.st.place(.5); this.st.render(.016) }
  async home() { await this.cut(async () => { const p = profile.value!; await this.hubAssets(p); this.openHub(p); this.cam(''); screen.value = 'hub'; this.save(true); this.greet() }) }
  quit() { this.save(true); void this.cut(async () => { await this.hubAssets(profile.value!); this.loadSlots(); this.openHub(profile.value!, true); this.cam('title'); panel.value = null; screen.value = 'title' }) }
  greet() { const p = profile.value!; const d = QUESTS.find(q => this.qState(q) === 'ready'); if (d) hint.value = { id: 'ready', k: '', t: `${NPC[d.npc].name} wartet auf dich: „${d.name}“ ist erledigt.` }; else if (p.ep === 1 && !p.flags.h1) { p.flags.h1 = 1; this.say('k7:Das ist Garderobe 13. Ohm verbessert Ausrüstung, Frau Pfand verkauft sie. Der Aufzug hinten bringt dich zur nächsten Folge.') } }
  // ---------- quests and counters
  c(p = profile.value!) { return p.flags }
  count(k: string, n = 1) { const p = profile.value; if (!p) return; const f = p.flags; f['c:' + k] = (f['c:' + k] ?? 0) + n; let ch = false; for (const s of p.quests) { if (s.done || s.claimed) continue; const q = questById[s.id]; q?.goals.forEach((g, i) => { if (g.k === k && s.n[i] < g.n) { s.n[i] = Math.min(g.n, s.n[i] + n); ch = true; if (s.n[i] === g.n || g.n <= 10 || s.n[i] % 5 === 0) toast('quest', g.l, { sub: `${s.n[i]} von ${g.n}` }) } }); if (q && q.goals.every((g, i) => s.n[i] >= g.n)) { s.done = true; ch = true; toast('done', q.name, { sub: `Erledigt. Zurück zu ${NPC[q.npc].name}.` }); snd.fx('quest') } } const cs: Record<string, number> = {}; for (const x in f) if (x.startsWith('c:')) cs[x.slice(2)] = f[x]; for (const a of ACHS) if (!p.ach.includes(a.id) && a.ok(cs)) { p.ach.push(a.id); toast('ach', a.name, { sub: a.text }); snd.fx('clap', { v: .5 }) } if (ch) fresh() }
  qState(q: Quest): 'locked' | 'open' | 'active' | 'ready' | 'done' { const p = profile.value!; const s = p.quests.find(s => s.id === q.id); if (s) return s.claimed ? 'done' : s.done ? 'ready' : 'active'; const act = actOf(p.ep); if (q.act > act || q.act > BUILT || p.ep < HOME || (q.after && !p.quests.find(s => s.id === q.after)?.claimed) || (q.npc === 'mika' && !p.flags['c:tag:koechin'])) return 'locked'; return 'open' }
  accept(q: Quest) { const p = profile.value!; const s = { id: q.id, n: q.goals.map(g => g.k.startsWith('tag:') || g.k.startsWith('tier:') ? Math.min(g.n, p.flags['c:' + g.k] ?? 0) : 0), done: false }; s.done = q.goals.every((g, i) => s.n[i] >= g.n); p.quests.push(s); snd.fx('open'); toast('quest', q.name, { sub: 'Auftrag angenommen' }); fresh(); this.save() }
  claim(q: Quest) { const p = profile.value!, s = p.quests.find(s => s.id === q.id); if (!s?.done || s.claimed) return; s.claimed = true; p.gold += q.gold; p.scrap += q.scrap ?? 0; p.core += q.core ?? 0; if (q.tp) p.flags.tp = (p.flags.tp ?? 0) + q.tp; if (q.rar !== undefined) { const it = rollItem(new Rng(Date.now() & 0xffffff), Math.max(1, p.lvl), q.rar, p.cls); this.give(it) } snd.fx('quest'); this.count('claim'); fresh(); this.save(true) }
  give(it: Item) { const p = profile.value!; if (p.bag.length >= BAG) { const v = scrapValue(it); p.scrap += v.scrap; p.core += v.core; toast('scrap', 'Tasche voll', { sub: `${it.name} zerlegt: ${v.scrap} Schrott` }); return } p.bag.push(it); toast('item', it.name, { item: it }) }
  // ---------- items
  equip(it: Item, slot?: Slot) { const p = profile.value!, k = baseById[it.base]; if (k.cls && k.cls !== p.cls) return; const s = slot ?? slotFor(p, it, k.slot), old = p.equip[s]; p.bag = p.bag.filter(x => x !== it); if (old) p.bag.push(old); p.equip[s] = it; it.fresh = false; undo.value = null; snd.fx('item'); this.changed(s === 'waffe') }
  /** put on whatever in the bag is stronger than what is worn */
/** puts on the best outfit and remembers the old one until the next change */
  best() { const p = profile.value!, e = bestGear(p); if (!e) return; undo.value = { ...p.equip }; this.wear(e) }
  undoBest() { const o = undo.value; if (!o) return; undo.value = null; this.wear(o) }
  wear(e: Profile['equip']) { const p = profile.value!, all = [...Object.values(p.equip), ...p.bag] as Item[], on = new Set(Object.values(e)); if ([...on].some(i => i && !all.includes(i))) return; p.equip = { ...e }; p.bag = all.filter(i => !on.has(i)); for (const i of on) if (i) i.fresh = false; snd.fx('item'); this.changed(true) }
  unequip(s: Slot) { const p = profile.value!, it = p.equip[s]; if (!it || p.bag.length >= BAG) return; delete p.equip[s]; p.bag.push(it); snd.fx('close'); this.changed(s === 'waffe') }
  changed(w = false) { if (this.sim) { this.sim.restat(); this.sim.dirty = true } if (w) this.view?.gear(); this.updHud(); fresh(); this.save() }
  sell(it: Item) { const p = profile.value!; if (it.lock) return; p.bag = p.bag.filter(x => x !== it); p.gold += sellPrice(it); snd.fx('gold'); fresh(); this.save() }
  scrap(it: Item) { const p = profile.value!; if (it.lock) return; const v = scrapValue(it); p.bag = p.bag.filter(x => x !== it); p.scrap += v.scrap; p.core += v.core; snd.fx('break'); fresh(); this.save() }
  scrapBelow(r: number) { const p = profile.value!; let n = 0; for (const it of [...p.bag]) if (it.rar <= r && !it.lock) { const v = scrapValue(it); p.scrap += v.scrap; p.core += v.core; p.bag = p.bag.filter(x => x !== it); n++ } if (n) snd.fx('break'); fresh(); this.save(); return n }
  upgrade(it: Item) { const p = profile.value!, c = upCost(it); if (it.up >= 10 || p.gold < c.gold || p.scrap < c.scrap || p.core < c.core) { snd.fx('deny'); return false } p.gold -= c.gold; p.scrap -= c.scrap; p.core -= c.core; it.up++; snd.fx('anvil'); this.count('up'); this.changed(); return true }
/** swaps one property; where no other fits (camera modules) its value is rolled again */
  reroll(it: Item, i: number) {
    const p = profile.value!, cost = { core: 1, gold: 40 + it.lvl * 12 }; if (p.core < cost.core || p.gold < cost.gold) { snd.fx('deny'); return false }
    const r = new Rng((Math.random() * 1e9) | 0), s = baseById[it.base].slot, ks = Object.keys(AFFIX).filter(k => AFFIX[k].on.includes(s) && !it.aff.some(a => a[0] === k)), k = ks.length ? r.weighted(ks, x => AFFIX[x].w) : it.aff[i][0]
    it.aff[i] = [k, rollAffix(r, k, it.lvl, it.rar)]; p.core -= cost.core; p.gold -= cost.gold; snd.fx('anvil'); this.changed(); return true
  }
  stock(p: Profile) { const r = new Rng((Math.random() * 1e9) | 0); p.shop = Array.from({ length: 8 }, (_, i) => rollItem(r, Math.max(1, p.lvl + r.int(-1, 1)), i < 3 ? 1 : i < 6 ? (r.chance(.6) ? 2 : 1) : r.chance(.35) ? 3 : 2, p.cls, i === 0 ? { slot: 'waffe' } : {})); { const K = Object.keys(SETS), set = K[Math.min(K.length - 1, Math.max(0, r.int(Math.max(0, actOf(p.ep) - 2), actOf(p.ep) - 1)))], pc = r.pick(SETS[set].pieces); p.shop[7] = rollItem(r, Math.max(1, p.lvl), r.chance(.3) ? 3 : 2, p.cls, { slot: baseById[pc].slot, set }) } p.shopT = Date.now() }
  price(it: Item) { return Math.round(sellPrice(it) * 4.2) }
  buy(it: Item) { const p = profile.value!, c = this.price(it); if (p.gold < c || p.bag.length >= BAG) { snd.fx('deny'); return } p.gold -= c; p.shop = p.shop.filter(x => x !== it); p.bag.push(it); snd.fx('buy'); fresh(); this.save() }
  mealCost() { return 25 + 18 * profile.value!.lvl }
  eatMeal(i: number) { const p = profile.value!, c = this.mealCost(); if (p.gold < c) { snd.fx('deny'); return } p.gold -= c; p.flags.meal = i + 1; snd.fx('heal'); toast('done', MEALS[i].name, { sub: 'Wirkt in der nächsten Folge.' }); fresh(); this.save() }
  potCost() { return 180 * 3 ** (profile.value!.flags.pots ?? 0) }
  buyPot() { const p = profile.value!; if ((p.flags.pots ?? 0) >= 3 || p.gold < this.potCost()) { snd.fx('deny'); return } p.gold -= this.potCost(); p.flags.pots = (p.flags.pots ?? 0) + 1; snd.fx('buy'); fresh(); this.save() }
  learn(id: string) { const p = profile.value!; if (!canLearn(p, id)) { snd.fx('deny'); return } p.talents[id] = (p.talents[id] ?? 0) + 1; snd.fx('perfect'); this.changed() }
  respecCost() { return profile.value!.lvl * 25 }
  respec() { const p = profile.value!; if (p.gold < this.respecCost()) { snd.fx('deny'); return } p.gold -= this.respecCost(); p.talents = {}; snd.fx('quest'); this.changed() }
  setCut(id: string, v: number) { const p = profile.value!, k = 'v:' + id; if (p.flags[k] === v) delete p.flags[k]; else if (p.flags[k] || cutUsed(p.flags) < cutTotal(p.lvl)) p.flags[k] = v; else { snd.fx('deny'); return } snd.fx('ui'); this.updHud(); fresh(); this.save() }
  bind(i: number, id: string) { const p = profile.value!; const j = p.slots.indexOf(id); if (j >= 0) p.slots[j] = p.slots[i]; p.slots[i] = id; snd.fx('ui'); this.updHud(); fresh(); this.save() }
  // ---------- voices
  say(l: string) { const i = l.indexOf(':'); this.vq.push({ who: l.slice(0, i), text: l.slice(i + 1) }); if (this.vq.length > 5) this.vq.splice(0, this.vq.length - 5) }
  regie(k: string, force = false) { if (this.sayCd > 0 && !force) return; if (this.vq.length > 1) return; const a = REGIE[k]; if (!a) return; this.sayCd = 11; this.say('regie:' + pick(a)) }
  // ---------- panels
  act(a: string) {
    if (screen.value === 'title' || screen.value === 'create' || screen.value === 'intro' || screen.value === 'result' || screen.value === 'load' || this.busy) return; if (a === 'back' || (a === 'pause' && (panel.value || talk.value))) { if (panel.value === 'offer') return; if (talk.value) { this.endTalk(); return } if (panel.value) { this.close(); return } return } if (offer.value || talk.value) return; const m: Record<string, Panel> = { inv: 'inv', talents: 'talents', skills: 'skills', quests: 'quests', plan: screen.value === 'hub' ? 'plan' : 'quests', pause: 'pause' }; const p = m[a]; if (!p) return; if (panel.value === p) this.close(); else this.open(p)
  }
  open(p: Panel) { panel.value = p; snd.fx('open'); snd.muffle(true); this.ctl.clear(); if (p === 'inv') this.cam('inv') }
  close() { panel.value = null; snd.fx('close'); snd.muffle(false); this.cam(''); this.ctl.clear() }
  use(p: Poi | null) { if (p?.type) { /* handled by the sim's open event */ } }
  opened(e: Ev) { if (screen.value !== 'hub') return; const T: Record<string, Panel> = { lift: 'plan', werkbank: 'bench', kiosk: 'shop', schminktisch: 'inv', monitorwall: 'archive' }; if (e.type === 'npc') { this.speak(e.tag); return } const by = e.type === 'kiosk' ? 'pfand' : e.type === 'werkbank' ? 'ohm' : ''; if (by && this.wants(by)) { this.speak(by); return } if (T[e.type]) this.open(T[e.type]) }
  /** does this person have a new or finished job for the player? */
  wants(n: string) { return QUESTS.some(q => q.npc === n && /open|ready/.test(this.qState(q))) }
  speak(n: string) { const q = QUESTS.filter(q => q.npc === n), r = q.find(q => this.qState(q) === 'ready'), o = q.find(q => this.qState(q) === 'open'); snd.fx('open'); this.cam('npc:' + n); if (r) talk.value = { npc: n, lines: [r.done], i: 0, quest: r, mode: 'done' }; else if (o) talk.value = { npc: n, lines: [o.ask], i: 0, quest: o, mode: 'ask' }; else talk.value = { npc: n, lines: [pick(NPC[n].hi)], i: 0 } }
  endTalk() { talk.value = null; this.cam(''); snd.fx('close'); this.ctl.clear() }
  // ---------- cameras
  cam(m: string) {
    this.camMode = m; const v = this.view, st = this.st; if (v) { v.hero.root.visible = v.k7.root.visible = !m.startsWith('npc:'); v.talk = m.startsWith('npc:') ? m.slice(4) : '' } if (!v || !m) { st.free = null; return } const h = v.hero.root.position, port = st.w / st.h < .9, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    if (m === 'title' || m === 'intro' || m === 'create') { const f = Math.PI * .22; this.sim!.P.face = f; const d = m === 'title' ? 4.6 : 3.6, a = m === 'title' ? .55 : .2; const sd = port ? 0 : m === 'title' ? -1.25 : m === 'create' ? (st.h < 520 ? .72 : st.w < 1240 ? .3 : .06) : 0; const p = V(h.x + Math.sin(a) * d, 1.55, h.z + Math.cos(a) * d); const rx = Math.cos(a), rz = -Math.sin(a); st.free = { p, l: V(h.x + rx * sd, port ? (m === 'title' ? .35 : .5) : 1.12, h.z + rz * sd), fov: 32 } }
    else if (m === 'end') { const L = this.sim!.L, r = L.rooms.find(r => r.kind === 'boss') ?? L.rooms[L.rooms.length - 1], P = this.sim!.P; P.x = r.cx; P.z = r.cz + 1.2; P.face = Math.PI + .5; h.x = P.x; h.z = P.z; const d = port ? 7 : 5.4, a = .5; st.free = { p: V(P.x + Math.sin(a) * d, 2.1, P.z + Math.cos(a) * d), l: V(P.x - (port ? 0 : 1.1), port ? .4 : 1.15, P.z), fov: 36 } }
    else if (m === 'inv') { const f = this.sim!.P.face, w = Math.PI / 4; void f; this.sim!.P.face = w + .35; const d = 4.2, rx = Math.cos(w), rz = -Math.sin(w), off = port ? 0 : st.w / st.h > 1.5 ? 1.15 : .95; st.free = { p: V(h.x + Math.sin(w) * d, 1.75, h.z + Math.cos(w) * d), l: V(h.x + rx * off, port ? .1 : .95, h.z + rz * off), fov: 34 } }
    else if (m.startsWith('npc:')) { const n = m.slice(4), p = this.sim!.pois.find(p => p.tag === n); const r0 = n === 'glanz' || n === 'doc' ? .9 : .5; if (p) { const a = r0 + .25, d = 2.7, rx = Math.cos(a), rz = -Math.sin(a); st.free = { p: V(p.x + Math.sin(a) * d, 1.75, p.z + Math.cos(a) * d), l: V(p.x - rx * (port ? 0 : .5), port ? 1.05 : 1.35, p.z - rz * (port ? 0 : .5)), fov: 32 } } }
  }
  /** camera moves for the start of an episode and a boss entrance; walls only stand north and west, so shots come from the open side */
  shoot(k: 'start' | 'boss') {
    const s = this.sim, v = this.view, st = this.st; if (!s || !v || !settings.value.shake || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const port = st.w / st.h < .9, m = k === 'boss' ? s.boss : null, y = st.yaw, F = port ? 1.5 : 1; if (k === 'boss' && !m) return
    const o = m ?? s.P, h = m ? Math.max(1.9, m.d.h) : 1.8, S = (a: number, d: number, up: number, ly: number, fov: number): Shot => ({ p: new THREE.Vector3(o.x + Math.sin(y + a) * d, up, o.z + Math.cos(y + a) * d), l: new THREE.Vector3(o.x + (port ? 0 : Math.cos(y + a) * h * .22), ly, o.z - (port ? 0 : Math.sin(y + a) * h * .22)), fov: fov * F })
    // a column or a tree may stand in front of the boss: swing the camera until the view is free
    let sw = 0; if (m) for (const q of [0, -.45, .45, -.85, .85]) { const free = [[-.42, 1.75], [-.15, 1.9], [.12, 2.1]].every(([a, d]) => s.los(o.x + Math.sin(y + a + q) * h * d, o.z + Math.cos(y + a + q) * h * d, o.x, o.z)); if (free) { sw = q; break } }
    if (m) { m.face = y + sw - .05; st.film(S(sw - .42, h * 1.75, .45, h * .7, 40), S(sw + .12, h * 2.1, h * .42, h * .56, 40), 2, .9) } else { s.P.face = y - .1; st.film(S(-.62, 3.1, .75, 1.22, 38), S(.1, 4.3, 1.55, 1.1, 38), 1.7, 1.3) } film.value = true; this.ctl.clear()
  }
  /** swap the hero shown on the create screen */
  preview(c: Cls) { const s = this.sim; if (!s) return; const p = newProfile(c, '', 5); s.p = p; s.restat(); this.view!.rebirth(); this.cam('create'); (this.view as any).col = new THREE.Color().toArray() }
  // ---------- events from the sim
  event(e: Ev) {
    const s = this.sim!, P = s.P, p = s.p, pan = 'x' in e ? (e.x - P.x) / 12 : 0; switch (e.t) {
      case 'hit': if (e.dot) break; snd.fx(e.crit ? 'crit' : p.cls === 'brecher' && e.src === 'basic' ? 'heavy' : 'hit', { x: pan }); break
      case 'swing': snd.fx(p.cls === 'resonanz' ? 'shot' : p.cls === 'brecher' ? 'swingB' : 'swing'); break
      case 'die': snd.fx('die', { x: pan }); this.count('kill'); this.count('kill:' + e.mob); if (e.src === 'technik') this.count('technik'); if (s.p.seen[e.mob] === 1 && !s.p.flags['c:alle'] && ENEMIES.every(d => s.p.seen[d.id])) this.count('alle'); if (e.elite) this.count('elite'); if (e.fall && s.falls % 4 === 1) this.regie('fall'); break
      case 'fall': this.count('fall'); break
      case 'multi': { if (e.n === 5 || e.n === 8) this.count('multi:' + e.n); if (e.n === 5 || e.n === 8 || e.n === 12) { this.flash(`${e.n} auf einmal`, undefined, '#ffb02e'); this.regie('multi'); snd.fx('clap', { v: .6 }) } break }
      case 'cast': { const k = skillById[e.id]; snd.fx(k.kind === 'dash' || k.kind === 'spin' ? 'dash' : k.kind === 'buff' ? 'shield' : 'swingB'); this.done('skill'); break }
      case 'nova': case 'boom': snd.fx(e.e === 'shock' ? 'shock' : e.e === 'frost' ? 'frost' : e.e === 'sound' ? 'sound' : e.e === 'acid' ? 'acid' : e.big ? 'bigboom' : e.soft ? 'fire' : 'boom', { x: pan, v: e.id === 'boje' ? .4 : e.soft ? .6 : 1 }); break
      case 'beam': snd.fx('sound'); snd.fx('shock'); break
      case 'chain': case 'bolt': snd.fx(e.rope ? 'swingB' : 'shock', { x: pan }); break
      case 'cone': snd.fx(e.e === 'fire' ? 'fire' : 'boom', { x: pan }); break
      case 'slam': snd.fx('slam', { x: pan }); break
      case 'ouch': snd.fx('ouch', { v: e.dot ? .4 : 1 }); navigator.vibrate?.(e.dot ? 8 : 25); break
      case 'dodge': snd.fx('dodge'); this.done('dodge'); break
      case 'perfect': snd.fx('perfect'); this.count('perfect'); p.st.perfect++; this.flash('Perfekt ausgewichen', undefined, '#35dcff', 'small'); break
      case 'block': case 'shieldhit': snd.fx('shield', { v: .6 }); break
      case 'break': snd.fx('break', { x: pan }); this.count('break'); p.st.breaks++; break
      case 'level': snd.fx('level'); this.flash(`Stufe ${e.lvl}`, this.unlocks(e.lvl), '#ffb02e', 'level'); this.save(); break
      case 'tier': { if (e.up) { snd.fx('tierup'); this.count('tier:' + e.tier); if (s.quote > p.st.maxQuote) p.st.maxQuote = s.quote; this.flash(QTIER[e.tier], ['', 'Jemand schaut zu.', 'Bessere Beute, mehr Erfahrung.', 'Die Sponsoren zahlen.', 'Das ganze Universum schaut zu.'][e.tier], ['#8fa3b0', '#35dcff', '#58ff8a', '#ffb02e', '#ff2a55'][e.tier], s.boss && s.roomSt[s.boss.room] === 1 ? 'small' : 'tier'); this.regie('tier' + e.tier) } break }
      case 'chal': if (e.new) { snd.fx('talk', { v: 1.4 }); this.flash('Regieanweisung', e.c.text, '#35dcff', 'chal') } else if (e.ok) { snd.fx('quest'); this.count('chal'); toast('done', 'Regieanweisung erfüllt', { sub: `+${e.c.gold} Credits, Geschenk unterwegs` }) } break
      case 'gift': snd.fx('chest'); this.regie('gift', true); break
      case 'say': this.vq = []; this.vT = 0; this.say(e.who + ':' + e.text); break
      case 'wind': if (e.k === 'lunge' || e.k === 'nova' || e.k === 'lines') snd.fx('warn'); break
      case 'mshot': snd.fx('shot', { v: .6 }); break
      case 'cam': snd.fx('cam'); break
      case 'potion': break
      case 'heal': if (e.d > s.S.maxHp * .06) snd.fx('heal'); break
      case 'deny': snd.fx('deny', { v: .6 }); break
      case 'gate': snd.fx('gate'); break
      case 'boss': { snd.fx('boss'); snd.boss = true; const b = enemyById[e.id]; this.shoot('boss'); this.flash(b.name, b.title, '#ff2a55', this.st.cine?.hold ? 'boss low' : 'boss'); this.done('boss'); break }
      case 'phase': snd.fx('bigboom'); this.flash('Programmänderung', ({ fahrdienstleiter: 'Er wird schneller. Und wütender.', brodem: 'Die Küche kocht über.', mulch: 'Sie treibt neu aus.', jahresendmann: 'Jetzt gibt es Bescherung.', zuschauer: ['Er dreht den Ton lauter.', 'Er hat das hier schon hundertmal gesehen.', 'Er weigert sich, umzuschalten.'][e.n - 1], vesper: ['Sie schreibt das Drehbuch um.', 'Das steht nicht im Ablaufplan.', 'Sie redet nicht mehr. Sie sendet.'][e.n - 1] } as Record<string, string>)[e.boss] ?? 'Ab jetzt ohne Drehbuch.', '#ff2a55', 'phase'); break
      case 'bossdown': snd.boss = false; snd.fx('bigboom'); snd.fx('clap'); this.flash('Abgesetzt', enemyById[e.id].name, '#ffb02e', 'boss'); setTimeout(() => { if (this.sim === s && !s.done) hint.value = { id: 'exit', k: '', t: 'Der Aufzug ist offen. Sammle ein, was dir gehört, und steig ein.' } }, 2600); break
      case 'horn': snd.fx('horn'); break
      case 'flare': snd.fx('fire', { x: pan, v: .8 }); break
      case 'blow': case 'magnet': snd.fx('wind', { x: pan }); break
      case 'train': snd.fx('train'); break
      case 'pick': { if (e.kind === 'gold') snd.fx('gold'); else if (e.kind === 'item') { this.give(e.item); snd.fx(e.item.rar === 4 ? 'legend' : 'item'); if (e.item.rar === 4) { this.count('leg'); this.regie('legend', true) } this.need('inv') } else if (e.kind === 'scrap') { toast('scrap', 'Schrott', { n: e.amt }); snd.fx('ui') } else if (e.kind === 'core') { toast('core', 'Kern', { n: e.amt }); snd.fx('item') } break }
      case 'drop': if (e.rar >= 4) snd.fx('perfect'); break
      case 'chest': snd.fx('chest'); this.count('chest'); break
      case 'offer': offer.value = s.offer; panel.value = 'offer'; snd.fx('offer'); this.ctl.clear(); this.oid = e.id; break
      case 'boon': this.count('boon'); break
      case 'quest': { this.count('tag:' + e.tag); snd.fx('quest'); const N: Record<string, string> = { signalkern: 'Signalkern geborgen', band: 'Archivband gesichert', schluessel: 'Lagerschlüssel gefunden', verteiler: 'Verteiler abgeschaltet', koechin: 'Köchin befreit', spule: 'Masterspule angehalten', kamera6: 'Kamera 6 gefunden' }; this.flash(N[e.tag] ?? 'Gefunden', undefined, '#35dcff', 'small'); break }
      case 'event': { const N: Record<string, [string, string]> = { uhr: ['Überstunden', 'Halte 28 Sekunden durch. Mehr Ausschaltungen, mehr Lohn.'], kaefig: ['Revanche', 'Wer im Käfig sitzt, hat auf dich gewartet.'] }, n = N[e.tag] ?? ['Live-Sonderausgabe', 'Zwei Wellen. Keine Ausgänge.']; this.flash(n[0], n[1], '#ff2a55', 'small'); snd.fx('gate'); break }
      case 'overtime': this.flash('Sendezeit überzogen', 'Ab jetzt treffen beide Seiten immer härter.', '#ff2a55', 'small'); snd.fx('gate'); break
      case 'spin': snd.fx('ui'); for (let i = 0; i < 9; i++) setTimeout(() => this.sim === s && snd.fx('step'), 60 * i + 14 * i * i); break
      case 'won': { const N: Record<string, [string, string]> = { haupt: ['Hauptgewinn', '#ffb02e'], ware: ['Sachpreis', '#58ff8a'], geld: ['Geldpreis', '#ffb02e'], kern: ['Trostpreis, brauchbar', '#c18bff'], arzt: ['Ein Arztbesuch', '#58ff8a'], gast: ['Überraschungsgäste', '#ff2a55'] }; this.flash(N[e.k][0], undefined, N[e.k][1], 'small'); snd.fx(e.k === 'gast' ? 'gate' : 'chest'); if (e.k === 'haupt') this.count('jackpot'); break }
      case 'wave': this.regie('wave', true); break
      case 'room': { if (e.kind === 'elite') this.regie('elite'); const h = s.haz.find(h => s.roomSt[h.room] === 1), T: Record<string, string> = { zug: 'Hier fährt noch ein Geisterzug. Er überrollt auch Gegner.', gas: 'Die Gasroste zünden reihum. Lock Gegner darauf.', spray: 'Der Sprenger verteilt Säure an alle. Lauf mit dem Strahl mit.', wind: 'Die Schneekanone schiebt jeden vor sich her, auch in den Schacht.', laser: 'Der Zensurlaser dreht sich. Roll durch den Strahl oder stell dich hinter eine Wand.', magnet: 'Der Löschmagnet zieht jeden heran und entlädt sich. Lock Gegner in seine Nähe.' }; if (h && !p.flags['h:haz:' + h.kind]) { p.flags['h:haz:' + h.kind] = 1; this.hintT = 0; hint.value = { id: 'haz', k: '', t: T[h.kind] } } break }
      case 'clear': if (e.kind === 'elite' || e.kind === 'event') { this.flash('Raum gesichert', undefined, '#58ff8a', 'small'); this.regie('clear'); if (e.kind === 'event') this.count('event') } break
      case 'spawn': snd.fx('spawn', { x: pan, v: .5 }); break
      case 'use': if (e.p) this.done('use0'); break
      case 'open': this.opened(e); break
      case 'toast': toast('info', e.text); break
      case 'freeze': snd.fx('frost', { v: .5 }); break
      case 'revive': snd.fx('level'); this.flash(e.why, 'Noch einmal von vorn. Fast.', '#ffb02e', 'small'); break
      case 'dead': snd.fx('dead'); snd.boss = false; this.count('death'); this.regie('dead', true); setTimeout(() => { if (this.sim === s) this.finish(false) }, 2300); break
      case 'end': if (e.won) { snd.fx('clap'); this.finish(true) } break
    }
  }
  oid = 0
  flash(big: string, sub?: string, col?: string, kind = 'mid') { const id = tid++; if (kind === 'small' && banner.value && banner.value.kind !== 'small' || kind !== 'boss' && banner.value?.big === 'Programmänderung' && kind !== 'phase') return; banner.value = { id, big, sub, col, kind: kind === 'phase' ? 'small' : kind }; setTimeout(() => { if (banner.value?.id === id) banner.value = null }, kind === 'boss' ? 3200 : kind === 'level' || kind === 'chal' || kind === 'tier' ? 2600 : 1500) }
  unlocks(l: number) { if (l >= CUT_FROM && (l - CUT_FROM) % 2 === 0) return l === CUT_FROM ? 'Schnittfassungen für Fähigkeiten sind frei.' : 'Ein Schnittpunkt mehr.'; const s = SKILLS.find(s => s.cls === profile.value!.cls && s.lvl === l); return s ? `Neu: ${s.name}` : 'Ein Talentpunkt für dich.' }
  choose(b: Boon | null) { this.sim?.takeBoon(b, this.oid); offer.value = null; panel.value = null; if (b) { snd.fx('quest'); toast('boon', b.name, { sub: b.text }) } this.ctl.clear() }
  /** result as a picture: the last frame of the show with its numbers, stored in Blob behind a short link */
  async share(): Promise<string> {
    const r = result.value!, p = profile.value!, W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, g = this.st.r.domElement; this.st.render(0); const k = Math.max(W / g.width, H / g.height); x.drawImage(g, (W - g.width * k) / 2, (H - g.height * k) / 2, g.width * k, g.height * k)
    const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(6,11,16,.96)'); gr.addColorStop(.62, 'rgba(6,11,16,.6)'); gr.addColorStop(1, 'rgba(6,11,16,.1)'); x.fillStyle = gr; x.fillRect(0, 0, W, H); const T = (t: string, X: number, Y: number, f: string, col: string) => { x.font = f; x.fillStyle = col; x.fillText(t, X, Y) }
    T('Todesquote', 60, 104, "900 44px 'Anybody Variable'", '#ff2a55'); T(r.night !== undefined ? `Stunde ${r.night} überlebt` : r.ep.title, 60, 200, "900 60px 'Anybody Variable'", '#e9f2f7'); T(`${p.name}, ${CLASSES[p.cls].name}, Stufe ${p.lvl}`, 60, 250, "600 30px 'Hanken Grotesk Variable'", CLASSES[p.cls].col); T(`${r.quote} %`, 60, 420, "900 130px 'Anybody Variable'", '#35dcff'); T('höchste Quote', 64, 462, "600 28px 'Hanken Grotesk Variable'", '#a3b6c4'); T(`${r.kills} ausgeschaltet, ${r.falls} im Schacht, beste Serie ${r.combo}`, 60, 560, "600 28px 'Hanken Grotesk Variable'", '#e9f2f7')
    const b = await new Promise<Blob>((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Bild')), 'image/jpeg', .84)); const q = await fetch(`/api/card?name=${encodeURIComponent(p.name)}&ep=${r.ep.id}&quote=${r.night ?? r.quote}`, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'x-own': own() }, body: b }); if (!q.ok) throw new Error('Karte'); const j = await q.json(); return new URL(j.page ?? `/api/card?id=${j.id}`, location.origin).href
  }
  toDesk() { voice.value = null; this.vq = []; toasts.value = []; banner.value = null; this.sim!.mobs = this.sim!.mobs.filter(m => m.d.boss); this.cam('end'); screen.value = 'ending' }
  setDiff(i: number) { const p = profile.value!; p.flags.df = i; this.save(); rev.value++ }
  ending(n: number) { const p = profile.value!; p.flags.end = n; this.count('ende'); this.save(true) }
  comeback() { const s = this.sim; if (!s || !this.cont) return; this.cont = false; result.value = null; screen.value = 'run'; s.comeback(); this.view!.rebirth(); this.ctl.clear() }
  finish(won: boolean) {
    const s = this.sim!, p = s.p, ep = s.o.ep; if (result.value) return; if (s.o.night) { const h = won ? s.o.night : s.o.night - 1; const rec = h > p.night; if (rec) { p.night = h; this.count('night', h - (p.flags['c:night'] ?? 0)) } result.value = { won, ep, xp: Math.round(s.xp), gold: s.gold, loot: s.loot, kills: s.kills, combo: s.maxCombo, falls: s.falls, time: s.time + (this.run13?.t ?? 0), quote: Math.round(s.peak), medal: 0, best: rec, lvl0: this.lvl0, lvl1: p.lvl, night: h, cont: false }; panel.value = null; screen.value = 'result'; hint.value = null; banner.value = null; snd.heatT = 0; if (!won) this.stock(p); this.save(true); return } if (!won) p.flags['f:' + ep.id] = (p.flags['f:' + ep.id] ?? 0) + 1; else delete p.flags['f:' + ep.id]; const medal = won ? s.medal() : 0, first = won && !p.medals[ep.id]; if (won) { const i = EPISODES.indexOf(ep); if (i === p.ep && !s.o.night) { p.ep++; this.count('ep:' + ep.id) } if (medal === 3) this.count('star3'); p.medals[ep.id] = Math.max(p.medals[ep.id] ?? 0, medal); if (EPISODES.every(e => p.medals[e.id] === 3)) this.count('voll'); if (first) { p.flags.tp = (p.flags.tp ?? 0) + (ep.boss ? 1 : 0); p.gold += 40 * ep.lvl; s.gold += 40 * ep.lvl } if (first || s.kills >= 14) this.stock(p); for (const l of ep.outro) this.say(l) } const pk = Math.round(s.peak); const best = pk > (p.best[ep.id] ?? 0); if (best) p.best[ep.id] = pk
    result.value = { won, ep, xp: Math.round(s.xp), gold: s.gold, loot: s.loot, kills: s.kills, combo: s.maxCombo, falls: s.falls, time: s.time, quote: pk, medal, best, lvl0: this.lvl0, lvl1: p.lvl, cont: this.cont && !won }; panel.value = null; screen.value = 'result'; hint.value = null; banner.value = null; snd.heatT = 0; this.save(true)
  }
  // ---------- tutorial hints
  need(id: string) { if (!settings.value.hints || this.hinted.has(id) || hint.value) return; const p = profile.value!; if (p.flags['t:' + id]) return; this.showHint(id) }
  showHint(id: string) { const d = device.value, H: Record<string, [string, string, string, string]> = { move: ['W A S D', 'Linker Daumen', 'Linker Stick', 'Lauf los. Die Regie wartet nicht.'], atk: ['Linke Maustaste', 'Großer Knopf', 'RT', 'Halten für eine Schlagkette. Der letzte Schlag schleudert Gegner weg.'], dodge: ['Leertaste', 'Pfeil-Knopf', 'A', 'Rote Fläche? Raus da. Beim Ausweichen bist du kurz unverwundbar.'], skill: ['1 oder rechte Maustaste', 'Oberer Knopf, ziehen zum Zielen', 'X', 'Setz deine Fähigkeit ein. Sie kostet Energie, normale Treffer füllen sie auf.'], shaft: ['Tipp', 'Tipp', 'Tipp', 'Wer mit Schwung über die Kante fliegt, kommt nicht wieder. Die Quote liebt das.'], inv: ['I', 'Taschen-Knopf', 'Select', 'Neue Beute. Schau in deine Tasche und leg an, was stärker ist.'], quote: ['Tipp', 'Tipp', 'Tipp', 'Oben rechts steht deine Quote. Abwechslung, Serien und Abgänge in den Schacht heben sie. Je höher, desto besser die Beute.'], pot: ['Q', 'Ampullen-Knopf', 'LB', 'Du bist angeschlagen. Trink etwas.'] }; const h = H[id]; if (!h) return; hint.value = { id, k: h[d === 'kbm' ? 0 : d === 'touch' ? 1 : 2], t: h[3] } }
  done(id: string) { if (hint.value?.id === id || (id === 'dodge' && hint.value?.id === 'dodge')) hint.value = null; if (!this.hinted.has(id)) { this.hinted.add(id); const p = profile.value; if (p) p.flags['t:' + id] = 1 } }
  hints(dt: number) { const s = this.sim!, P = s.P, h = hint.value; if (!settings.value.hints) { if (h) hint.value = null; return } if (h) { this.hintT += dt; if (h.id === 'pot' && (P.pots <= 0 || P.hp > s.S.maxHp * .6)) this.done('pot'); else if (h.id === 'move' && P.walk > 4) this.done('move'); else if (h.id === 'atk' && P.atkN > 3) this.done('atk'); else if (this.hintT > 11) this.done(h.id) } else { this.hintT = 0; const near = s.closest(P.x, P.z, 9); if (!this.hinted.has('move') && s.time > .8) this.showHint('move'); else if (near && !this.hinted.has('atk')) this.showHint('atk'); else if (near && P.atkN > 5 && !this.hinted.has('skill') && !s.p.flags['t:skill']) this.showHint('skill'); else if (s.teles.some(t => t.mob) && !this.hinted.has('dodge') && s.kills > 1) this.showHint('dodge'); else if (P.hp < s.S.maxHp * .42 && P.pots > 0) this.need('pot'); else if (s.kills > 5 && !this.hinted.has('quote') && !s.p.flags['t:quote']) this.need('quote'); else if (s.kills > 14) this.need('shaft') } }
  hintT = 0
  // ---------- frame
  goalHub() { if (!this.view || !this.sim?.hub) return; const p = this.sim.pois.find(p => p.type === 'lift'); this.view.objective = p ? { x: p.x, z: p.z, text: 'Aufzug', col: '#ffb02e' } : null }
  objective() { const s = this.sim!, v = this.view!; if (s.hub) return; let g: { x: number; z: number } | null = null, text = '', col = '#35dcff'; const q = s.pois.filter(p => p.type === 'quest' && !p.used); if (s.mobs.some(m => m.st !== 'sleep' && s.alive(m))) { v.objective = null; return } if (q.length) { g = q.sort((a, b) => Math.hypot(a.x - s.P.x, a.z - s.P.z) - Math.hypot(b.x - s.P.x, b.z - s.P.z))[0]; text = 'Ziel' } else { const e = s.pois.find(p => p.type === 'exit' && !p.used), b = s.boss; if (b) { g = b; text = 'Boss'; col = '#ff2a55' } else if (e) { g = e; text = 'Aufzug'; col = '#58ff8a' } } v.objective = g ? { x: g.x, z: g.z, text, col } : null }
  updHud() {
    const s = this.sim; if (!s) return; const P = s.P, p = s.p, S = s.S; const names: Record<string, string> = { chest: 'Kiste öffnen', shrine: 'Werbedeal ansehen', event: 'Sonderausgabe starten', exit: 'Aufzug nehmen', quest: 'Einsammeln', lift: 'Sendeplan öffnen', werkbank: s.hub && this.wants('ohm') ? 'Mit Ohm reden' : 'Werkbank', kiosk: s.hub && this.wants('pfand') ? 'Mit Frau Pfand reden' : 'Kiosk', schminktisch: 'Ausrüstung', monitorwall: 'Archiv', npc: P.use?.tag ? `Mit ${NPC[P.use.tag]?.name ?? ''} reden` : '' }; if (P.use?.tag === 'koechin') names.quest = 'Befreien'
    const M: { text: string; done: boolean }[] = []; if (!s.hub) { const qs = s.pois.filter(q => q.type === 'quest'); if (qs.length) { const n = qs.filter(q => q.used).length, N: Record<string, string> = { signalkern: 'Signalkern bergen', band: 'Archivbänder sichern', schluessel: 'Lagerschlüssel finden', verteiler: 'Verteiler abschalten', koechin: 'Köchin finden', spule: 'Masterspulen anhalten', kamera6: 'Kamera 6 finden' }; M.push({ text: `${N[qs[0].tag!] ?? 'Suchen'}${qs.length > 1 ? ` (${n} von ${qs.length})` : ''}`, done: n === qs.length }) } if (s.o.night && !s.o.ep.boss && s.crowd) M.push({ text: `Gäste ausschalten (${Math.min(s.kills, s.crowd)} von ${s.crowd})`, done: !s.crowdLeft() }); if (s.evt) M.unshift({ text: `Noch ${Math.ceil(s.evt.t)} Sekunden durchhalten`, done: false }); if (s.o.ep.boss) M.push({ text: `${enemyById[s.o.ep.boss].name.replace(/^Der (Erste )?/, (_, q) => q ? 'Den Ersten ' : 'Den ')} absetzen`, done: !s.boss }); M.push({ text: 'Den Aufzug erreichen', done: false }) } else M.push({ text: p.ep >= BUILT * 3 ? 'Alle verfügbaren Folgen gespielt' : `Nächste Folge: ${EPISODES[p.ep].title}`, done: false })
    const b = s.boss && s.roomSt[s.boss.room] === 1 ? s.boss : null; const u = ultOf(p.cls); hud.value = { hp: P.hp, max: S.maxHp, sh: P.shield, en: P.en, ult: p.lvl >= u.lvl ? P.ult : -1, lvl: p.lvl, xp: p.xp / xpNeed(p.lvl), pots: P.pots, dodge: P.dodge, maxDodge: s.maxDodge(), dodgeT: P.dodgeT, q: s.quote, tier: qTier(s.quote), gold: p.gold, sk: p.slots.map(id => { if (!id) return { id: null, cd: 0, max: 1, ok: false, ch: 1 }; const k = s.sk(id); return { id, cd: Math.max(0, P.cds[id] ?? 0), max: k.cd * (1 - S.cdr), ok: s.ready(k), ch: s.charges(id) > 1 ? P.ch[id] ?? 2 : 1 } }), use: P.use ? P.use.type === 'event' && P.use.tag === 'rad' ? `Drehen für ${s.wheelCost(P.use).toLocaleString('de-DE')} Credits` : P.use.type === 'event' && P.use.tag === 'uhr' ? 'Überstunden antreten' : P.use.type === 'event' && P.use.tag === 'kaefig' ? 'Käfig öffnen' : names[P.use.type] ?? 'Benutzen' : null, boss: b ? { name: b.d.name, title: b.d.title ?? '', f: Math.max(0, b.hp / b.max), ph: b.d.phases?.length ?? 0, marks: b.d.phases ?? [] } : null, chal: s.chal ? { text: s.chal.text, have: s.chal.have, need: s.chal.need, t: s.chal.t / s.chal.dur } : null, buffs: P.buffs.filter(b => skillById[b.id] || ['finale', 'dodgecrit', 'sugar'].includes(b.id)).map(b => ({ id: b.id, f: b.t / b.dur })), combo: s.mult.n, fight: s.mobs.some(m => m.st !== 'sleep' && s.alive(m)), slow: s.slowmo > 0, mission: M }
  }
  live() { return (screen.value === 'hub' || screen.value === 'run') && !panel.value && !talk.value && !this.busy && !this.st.filming }
  loop = (ts: number) => {
    requestAnimationFrame(this.loop); const raw = Math.min(.25, (ts - this.lastT) / 1000); this.lastT = ts; const dt = Math.min(.05, raw); const s = this.sim, v = this.view; if (!s || !v || (this.busy && fade.value && screen.value !== 'load' && false)) return
    if (film.value !== (this.st.filming && !!this.st.cine!.hold)) film.value = !film.value; const live = this.live(); this.ctl.enabled = live; if (live && !this.bot) { if (v.stop > 0) v.stop -= raw; else { this.acc = Math.min(.1, this.acc + raw); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; const I = this.ctl.sample(s.P.x, s.P.z), a0 = s.P.act, d0 = s.P.dodge, pot = s.P.pots; s.step(1 / 60, I); if (s.P.dodge < d0) this.ctl.eat('dodge'); if (s.P.act !== a0) { for (const k of ['s0', 's1', 's2', 's3', 'ult', 'atk']) this.ctl.eat(k) } if (s.P.pots !== pot) this.ctl.eat('pot'); if (I.use) this.ctl.eat('use'); if (s.offer || s.done) break } } const m = this.ctl.mouse; if (device.value === 'kbm' && m.seen) { const w = this.ctl.world((m.x / this.st.w - .5) * 2, (m.y / this.st.h - .5) * 2); v.aimT.x += (w[0] * 1.5 - v.aimT.x) * dt * 3; v.aimT.y += (w[1] * 1.5 - v.aimT.y) * dt * 3 } else v.aimT.multiplyScalar(1 - dt * 3) } else if (this.bot && live) { for (let i = 0; i < ((globalThis as any).__botx ?? 1); i++) { if (!s.done) s.step(1 / 60, this.bot.think(1 / 60)) } } else { this.ctl.sample(s.P.x, s.P.z); if (s.P.act) s.P.act = null; s.P.spd = 0; if (s.hub) s.step(dt, noInput()) }
    v.aimD = this.ctl.skAim && live ? this.ctl.world(this.ctl.skAim.x, this.ctl.skAim.y) : null; v.update(live || s.hub || this.st.cine || screen.value === 'result' ? dt * (s.slowmo > 0 ? .8 : 1) : dt * .12, live)
    if (!panel.value || panel.value === 'inv') { this.st.place(dt) } v.draw(dt, { labels: settings.value.labels && live, npcNames: NAMES }); if (!live && screen.value !== 'result') this.ov.begin()
    this.st.render(dt); this.tick(dt, raw, live)
  }
  tick(dt: number, raw: number, live: boolean) {
    const s = this.sim!; this.fp.n++; this.fp.t += raw; if (this.fp.t >= 1) { const f = this.fp.n / this.fp.t; fps.value = Math.round(f); this.fp.n = this.fp.t = 0; if (live && !document.hidden) { if (f < 42) { this.fp.bad++; this.fp.good = 0 } else { this.fp.bad = Math.max(0, this.fp.bad - 1); this.fp.good = f > 57 ? this.fp.good + 1 : 0 } if (this.fp.bad >= 3 && this.st.scale > .56) { this.st.scale = Math.max(.55, this.st.scale - .12); this.fp.bad = 0; this.st.resize(innerWidth, innerHeight, devicePixelRatio) } else if (this.fp.good >= 14 && this.st.scale < 1) { this.st.scale = Math.min(1, this.st.scale + .08); this.fp.good = 0; this.st.resize(innerWidth, innerHeight, devicePixelRatio) } } }
    if ((this.hudT -= dt) <= 0) { this.hudT = .06; if (screen.value === 'run' || screen.value === 'hub') { this.updHud(); this.objective(); const h = hud.value!; snd.heatT = s.hub ? .3 : h.boss ? 1 : h.fight ? .55 + h.tier * .12 : .12; if (!s.hub && live) { s.peak = Math.max(s.peak, s.quote) } } }
    if (live && !s.hub) { this.hints(dt); if ((this.qT -= dt) <= 0) { this.qT = .5; quoteLog.push(s.quote); if (quoteLog.length > 60) quoteLog.shift() } this.sayCd -= dt; const fight = hud.value?.fight; this.idleT = fight ? 0 : this.idleT + dt; if (this.idleT > 38) { this.idleT = 0; this.regie('idle') } if (s.P.hp < s.S.maxHp * .28 && !s.P.dead && (this.lowT -= dt) <= 0) { this.lowT = 40; this.regie('low') } }
    if ((this.vT -= dt) <= 0) { const n = this.vq.shift(); if (n && (screen.value === 'run' || screen.value === 'hub' || screen.value === 'result')) { voice.value = { ...n, id: tid++ }; this.vT = Math.min(7, 1.7 + n.text.length * .048); this.blab = Math.min(16, n.text.length / 5) } else if (voice.value) voice.value = null } if (this.blab > 0 && (this.blT -= dt) <= 0) { this.blT = .075; this.blab--; const w = voice.value?.who; snd.fx('talk', { v: w === 'k7' ? 2 : w === 'regie' ? 1.05 : .6 }) }
    if (screen.value === 'run' && (this.saveT -= dt) <= 0) { this.saveT = 15; this.save() }
  }
  qT = 0; blab = 0; blT = 0
  power() { return profile.value ? power(profile.value) : 0 }
}
const NAMES = Object.fromEntries(Object.entries(NPC).map(([k, v]) => [k, v.name]))
export const game = new Session(); void SLOTS; void itemPower; void epById; void knownSkills
