import { useEffect, useRef, useState } from 'preact/hooks'
import { banner, device, fps, game, hint, hud, panel, profile, quoteLog, rev, screen, settings, talk, toasts, voice } from '../app/session'
import { RARITY } from '../data/items'
import { CLASSES, ELEM, skillById } from '../data/skills'
import { NPC } from '../data/quests'
import { enemyById } from '../data/enemies'
import { coach, coachBig, compact } from '../app/guide'
import { canLearnAny, heroCol, heroTitle, ultOf, talentPoints } from '../sim/profile'
import { QTIER } from '../sim/game'
import { fmt } from '../render/overlay'
import { Ic } from './icons'
import { Pic } from './parts'
import { Mini } from './map'
export const TCOL = ['#8fa3b0', '#35dcff', '#58ff8a', '#ffb02e', '#ff2a55']
export const WHO: Record<string, { n: string; c: string }> = { regie: { n: 'Die Regie', c: '#ffb02e' }, k7: { n: 'Kamera 7', c: '#35dcff' }, vesper: { n: 'Vesper Null', c: '#c18bff' } }
export const who = (k: string) => WHO[k] ?? (NPC[k] ? { n: NPC[k].name, c: NPC[k].col } : enemyById[k] ? { n: enemyById[k].name, c: '#ff5a78' } : { n: k, c: '#e9f2f7' })
export function Graph({ data, w = 190, h = 34, col }: { data: number[]; w?: number; h?: number; col?: string }) {
  const r = useRef<HTMLCanvasElement>(null); const last = data[data.length - 1] ?? 0
  useEffect(() => { const cv = r.current; if (!cv) return; const W = cv.clientWidth || w, H = cv.clientHeight || h, d = Math.min(2, devicePixelRatio); cv.width = W * d; cv.height = H * d; const c = cv.getContext('2d')!; c.scale(d, d); c.strokeStyle = 'rgba(233,242,247,.2)'; c.lineWidth = 1; for (const t of [25, 50, 75, 95]) { const y = H - 2 - t / 100 * (H - 5); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() } if (data.length < 2) return; const n = Math.max(24, data.length), X = (i: number) => W - 5 - (data.length - 1 - i) / (n - 1) * (W - 8), Y = (v: number) => H - 2 - v / 100 * (H - 5); const k = col ?? TCOL[last >= 95 ? 4 : last >= 75 ? 3 : last >= 50 ? 2 : last >= 25 ? 1 : 0]; c.beginPath(); data.forEach((v, i) => i ? c.lineTo(X(i), Y(v)) : c.moveTo(X(i), Y(v))); c.strokeStyle = k; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.lineTo(X(data.length - 1), H); c.lineTo(X(0), H); c.globalAlpha = .18; c.fillStyle = k; c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(X(data.length - 1), Y(last), 3, 0, 7); c.fill() })
  return <canvas ref={r} style={{ width: w ? undefined : '100%' }} />
}
const KEY = ['1', '2', '3', '4'], PADK = ['X', 'Y', 'B', 'RB']
function Slot({ i }: { i: number }) { const s = hud.value!.sk[i], k = s.id ? skillById[s.id] : null, was = useRef(0), [f, sf] = useState(false); useEffect(() => { if (was.current > 0 && s.cd <= 0) { sf(true); const t = setTimeout(() => sf(false), 320); was.current = 0; return () => clearTimeout(t) } was.current = s.cd }, [s.cd <= 0]); return <div class={'sq' + (k && !s.ok ? ' no' : '') + (f ? ' fl' : '')} data-g={'sk' + i} style={{ '--c': k ? ELEM[k.elem].col : '#4d6373' }}>{k && <Ic n={k.id} />}{s.cd > 0 && <div class="cd" style={{ '--a': `${360 * (1 - s.cd / s.max)}deg` }}>{s.cd >= 1 ? Math.ceil(s.cd) : ''}</div>}{s.ch > 1 && <em>{s.ch}</em>}<kbd>{device.value === 'pad' ? PADK[i] : KEY[i]}</kbd></div> }
export function Hud() {
  const h = hud.value; if (!h) return null; const p = profile.value!, touch = device.value === 'touch', run = screen.value === 'run', u = ultOf(p.cls), pad = device.value === 'pad'; const inst = 62 + h.q * .88
  return <div class={'hud' + (touch ? ' touch' : '') + (h.hp < h.max * .3 ? ' low' : '') + (h.use ? ' hasuse' : '')}>
    {compact.value ? <Goal /> : <div class="mis">{h.mission.map(m => <div class={m.done ? 'ok' : ''}>{m.text}</div>)}{h.chal && <div class="chal" style={{ display: 'block' }}>{h.chal.text} <b class="num">{h.chal.need > 1 ? `${Math.min(h.chal.need, Math.floor(h.chal.have))}/${h.chal.need}` : ''}</b><i style={{ transform: `scaleX(${h.chal.t})` }} /></div>}{h.gauge && <div class={'gau' + (h.gauge.warn ? ' w' : '')} style={{ '--c': h.gauge.col }}>{h.gauge.text}<i><u style={{ transform: `scaleX(${h.gauge.f})` }} /></i></div>}</div>}
    {run && (compact.value ? <div class="quote" data-g="quote"><b style={{ fontStretch: inst + '%', color: TCOL[h.tier] }}>{QTIER[h.tier]}</b><i style={{ '--c': TCOL[h.tier] }}><u style={{ transform: `scaleX(${h.q / 100})` }} /></i>{Math.min(innerWidth, innerHeight) >= 600 && <Mini />}</div> : <div class="quote" data-g="quote"><b style={{ fontStretch: inst + '%', color: TCOL[h.tier] }}>{QTIER[h.tier]}</b><Graph data={[...quoteLog, h.q]} /><Mini /></div>)}
    {h.boss && <div class="bossb"><b>{h.boss.name}</b><div class="bar"><u class="g" style={{ transform: `scaleX(${h.boss.f})` }} /><u class="h" style={{ transform: `scaleX(${h.boss.f})` }} />{h.boss.marks.map(m => <s style={{ left: m * 100 + '%' }} />)}</div></div>}
    {run && h.combo > 2 && <div class="combo">{h.combo}<span>in Folge</span></div>}
    <div class="bot">
      <div class="vit"><div class="bar"><u class="g" style={{ transform: `scaleX(${h.hp / h.max})` }} /><u class="h" style={{ transform: `scaleX(${h.hp / h.max})` }} />{h.sh > 0 && <u class="sh" style={{ transform: `scaleX(${Math.min(1, h.sh / h.max)})` }} />}<span class="num">{Math.ceil(h.hp)} / {h.max}</span></div><div class="bar en"><u class="e" style={{ transform: `scaleX(${h.en / 100})` }} /></div></div>
      {!touch && <div class="act">
        <div data-g="pot" class={'sq' + (h.pots ? '' : ' no')} style={{ '--c': '#ff5a78' }}><Ic n="pot" /><em>{h.pots}</em><kbd>{pad ? 'LB' : 'Q'}</kbd></div><div class="gap" />
        {[0, 1, 2, 3].map(i => <Slot i={i} key={i} />)}
        {h.ult >= 0 && <div class={'sq u' + (h.ult >= 100 ? ' rdy' : ' no')} style={{ '--c': CLASSES[p.cls].col }}><div class="fill" style={{ height: h.ult + '%' }} /><Ic n={u.id} /><kbd>{pad ? 'LT' : 'R'}</kbd></div>}
        <div class="gap" /><div data-g="dodge" class={'sq' + (h.dodge ? '' : ' no')}><Ic n="dodge" /><kbd>{device.value === 'pad' ? 'A' : 'Leer'}</kbd><div class="dg">{Array.from({ length: h.maxDodge }, (_, i) => <i class={i < h.dodge ? 'o' : ''} />)}</div></div>
      </div>}
      <div class="xp"><i style={{ transform: `scaleX(${h.xp})` }} /></div>
    </div>
    {!touch && <div class="lvl"><b>{h.lvl}</b><span>{p.name}<br /><span style={{ color: heroCol(p) }}>{heroTitle(p)}</span></span></div>}
    <Buttons />
    {h.use && !touch && <div class="use" data-g="use"><kbd>{pad ? '↑' : 'E'}</kbd>{h.use}</div>}{h.use && touch && <button class="use" data-g="use" onPointerUp={() => game.ctl.tap('use')} onTouchEnd={e => e.preventDefault()}><Ic n="use" s={20} />{h.use}</button>}
    {touch && <Touch />}
    {settings.value.fps && <div class="fps num">{fps.value} Bilder pro Sekunde, Auflösung {Math.round(game.st.scale * 100)} %</div>}
  </div>
}
/** phones get a single line: whatever matters most right now. While the coach is talking, its card says it all */
function Goal() { const h = hud.value!, m = h.mission.find(m => !m.done); if (h.gauge) return <div class="mis"><div class={'gau' + (h.gauge.warn ? ' w' : '')} style={{ '--c': h.gauge.col }}>{h.gauge.text}<i><u style={{ transform: `scaleX(${h.gauge.f})` }} /></i></div></div>; if (coach.value) return null; if (h.chal) return <div class="mis"><div class="chal" style={{ display: 'block' }}>{h.chal.text}{h.chal.need > 1 && <b class="num"> {Math.min(h.chal.need, Math.floor(h.chal.have))}/{h.chal.need}</b>}<i style={{ transform: `scaleX(${h.chal.t})` }} /></div></div>; return m ? <div class="mis"><div><span>{m.text}</span></div></div> : null }
function Buttons() { rev.value; const h = hud.value!, p = profile.value!, tp = canLearnAny(p) ? talentPoints(p) : 0, nw = p.bag.filter(i => i.fresh).length; const B = (n: string, a: string, t: string, c = 0) => <button class="tb" data-g={a} title={t} aria-label={t} onClick={() => game.act(a)}><Ic n={n} />{c > 0 && <i>{c}</i>}</button>; return <div class="top"><span class="cash num"><Ic n="gold" s={17} />{fmt(h.gold)}</span>{screen.value === 'run' && h && device.value === 'touch' && Math.min(innerWidth, innerHeight) < 600 && !coach.value && B('map', 'map', 'Karte')}{B('bag', 'inv', 'Tasche (I)', compact.value ? nw + tp : nw)}{(!compact.value || coach.value?.hl === 'talents') && B('tree', 'talents', 'Talente (T)', tp)}{B('pause', 'pause', 'Pause (Esc)')}</div> }
// ---------- touch
const POS: [number, number][] = [[101, 18], [78, 78], [169, 18], [154, 85]]
function Touch() {
  const h = hud.value!, p = profile.value!, c = game.ctl, z = useRef<HTMLDivElement>(null), [st, set] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null), id = useRef(-1), o = useRef({ x: 0, y: 0 })
  const mv = (e: PointerEvent) => { if (e.pointerId !== id.current) return; let dx = e.clientX - o.current.x, dy = e.clientY - o.current.y; const l = Math.hypot(dx, dy), R = 50; if (l > R) { if (l > R * 1.7) { o.current.x += dx * (1 - R * 1.7 / l); o.current.y += dy * (1 - R * 1.7 / l) } dx *= R / l; dy *= R / l } const k = Math.min(1, Math.hypot(dx, dy) / R); c.stick.x = k < .16 ? 0 : dx / R; c.stick.y = k < .16 ? 0 : dy / R; c.stick.on = true; set({ x: o.current.x, y: o.current.y, dx, dy }) }
  const up = (e: PointerEvent) => { if (e.pointerId !== id.current) return; id.current = -1; c.stick = { x: 0, y: 0, on: false }; set(null) }
  useEffect(() => () => { c.stick = { x: 0, y: 0, on: false }; c.tAtk = false; c.skAim = null; c.tAim = null }, [])
  const u = ultOf(p.cls)
  return <><div class="stickz on" ref={z} onPointerDown={e => { if (id.current >= 0) return; id.current = e.pointerId; z.current!.setPointerCapture(e.pointerId); o.current = { x: e.clientX, y: e.clientY }; c.setDev('touch'); mv(e) }} onPointerMove={mv} onPointerUp={up} onPointerCancel={up} />
    <div class="stick" data-g="stick" style={st ? { left: st.x + 'px', top: st.y + 'px' } : { left: 'calc(var(--sx,84px) + var(--sl))', bottom: 'calc(84px + var(--sb))', opacity: .55 }}><i style={st ? { transform: `translate(${st.dx}px,${st.dy}px)` } : {}} /></div>
    {screen.value === 'run' && <div class="pad"><Hold /><TB x={19} y={102} n="dodge" k="dodge" off={!h.dodge} t={h.dodge > 1 ? String(h.dodge) : ''} />{[0, 1, 2, 3].map(i => { const s = h.sk[i]; return s.id ? <TB key={i} x={POS[i][0]} y={POS[i][1]} n={s.id} k={'s' + i} col={ELEM[skillById[s.id].elem].col} off={!s.ok} cd={s.cd} max={s.max} aim t={s.ch > 1 ? String(s.ch) : ''} /> : null })}<TB x={50} y={166} n="pot" k="pot" col="#ff5a78" off={!h.pots} t={String(h.pots)} />{h.ult >= 100 && <TB x={111} y={138} n={u.id} k="ult" col={CLASSES[p.cls].col} aim rdy />}</div>}</>
}
function Hold() { const [d, s] = useState(false), id = useRef(-1), o = useRef({ x: 0, y: 0 }); const end = () => { id.current = -1; s(false); game.ctl.tAtk = false; game.ctl.tAim = null }; return <div data-g="atk" class={'tbn atk on' + (d ? ' dn' : '')} onPointerDown={e => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); id.current = e.pointerId; o.current = { x: e.clientX, y: e.clientY }; s(true); game.ctl.setDev('touch'); game.ctl.tAtk = true; game.ctl.tap('atk') }} onPointerMove={e => { if (e.pointerId !== id.current) return; const x = e.clientX - o.current.x, y = e.clientY - o.current.y, l = Math.hypot(x, y); game.ctl.tAim = l > 26 ? { x: x / l, y: y / l } : null }} onPointerUp={end} onPointerCancel={end}><Ic n="atk" /></div> }
function TB({ x, y, n, k, col, off, cd = 0, max = 1, t, aim, rdy }: { x: number; y: number; n: string; k: string; col?: string; off?: boolean; cd?: number; max?: number; t?: string; aim?: boolean; rdy?: boolean }) {
  const [d, s] = useState(false), [ab, sab] = useState(false), id = useRef(-1), o = useRef({ x: 0, y: 0 }), a = useRef<{ x: number; y: number } | null>(null), far = useRef(false); const fire = () => { game.ctl.tap(k); if (a.current) { const v = a.current; game.ctl.skAim = v; setTimeout(() => { if (game.ctl.skAim === v) game.ctl.skAim = null }, 220) } }
  return <div data-g={/^s\d$/.test(k) ? 'sk' + k[1] : k} class={'tbn on' + (off ? ' no' : '') + (d ? ' dn' : '') + (rdy ? ' rdy' : '') + (ab ? ' ab' : '')} style={{ right: x + 'px', bottom: y + 'px', '--c': col }} onPointerDown={e => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); id.current = e.pointerId; o.current = { x: e.clientX, y: e.clientY }; a.current = null; far.current = false; s(true); game.ctl.setDev('touch'); if (!aim) game.ctl.tap(k) }} onPointerMove={e => { if (e.pointerId !== id.current || !aim) return; const X = e.clientX - o.current.x, Y = e.clientY - o.current.y, l = Math.hypot(X, Y); a.current = l > 20 ? { x: X / l * Math.min(1, l / 80), y: Y / l * Math.min(1, l / 80) } : null; if (l > 34) far.current = true; sab(far.current && !a.current); game.ctl.skAim = a.current }} onPointerUp={() => { if (id.current < 0) return; id.current = -1; s(false); sab(false); if (!aim) return; if (far.current && !a.current) { game.ctl.skAim = null; return } fire() }} onPointerCancel={() => { id.current = -1; s(false); sab(false); game.ctl.skAim = null }}><Ic n={ab ? 'x' : n} />{cd > 0 && <div class="cd" style={{ '--a': `${360 * (1 - cd / max)}deg` }}>{cd >= 1 ? Math.ceil(cd) : ''}</div>}{t && <em>{t}</em>}</div>
}
// ---------- overlays shared by hub and run
export function Voice() { const v = voice.value; if (!v || talk.value || screen.value === 'result' || (panel.value && panel.value !== 'offer')) return null; const w = who(v.who); return <div class="voice" key={v.id}><p style={{ '--c': w.c }}><b>{w.n}</b> {v.text}</p></div> }
export function Banner() { const b = banner.value; if (!b || panel.value || (compact.value && /tier|chal/.test(b.kind ?? ''))) return null; return <div class={'ban ' + (b.kind ?? '')} key={b.id} style={{ '--c': b.col }}><b style={{ '--n': Math.max(8, b.big.length) }}>{b.big}</b>{b.sub && <span>{b.sub}</span>}</div> }
export function Toasts() { const C: Record<string, string> = { quest: '#35dcff', done: '#58ff8a', ach: '#ffb02e', boon: '#ff2a55', scrap: '#a3b6c4', core: '#c18bff' }, N: Record<string, string> = { quest: 'list', done: 'check', ach: 'trophy', boon: 'gift', scrap: 'scrap', core: 'core', info: 'eye' }; return <div class="toasts" aria-live="polite">{toasts.value.map(t => <div class="toast" key={t.id} style={{ '--c': t.item ? RARITY[t.item.rar].col : C[t.kind] }}>{t.item ? <Pic it={t.item} /> : <Ic n={N[t.kind] ?? 'eye'} s={20} />}<div><b>{t.text}{t.n && t.n > 1 ? ` +${t.n}` : ''}</b>{t.item ? <span>{RARITY[t.item.rar].name}, Stufe {t.item.lvl}</span> : t.sub ? <span>{t.sub}</span> : null}</div></div>)}</div> }
/** phones have room for one text at a time: open coach card, then the speaker, then a hint. The folded card stays as a slim line */
export function Msgs() { const c = coach.value, talks = !!voice.value && !(c && coachBig.value); return <><div class="slot">{c ? <Coach /> : !talks && <Hint />}{talks && <Voice />}</div>{c?.hl && !talk.value && !panel.value && <Spot k={c.hl} key={c.hl + screen.value} />}</> }
export function Hint() { const h = hint.value; if (!h || coach.value || panel.value || talk.value ) return null; return <div class="hint" key={h.id}>{h.k && <kbd>{h.k}</kbd>}<span>{h.t}</span></div> }
/** the instruction card of the guided start; inside a panel it becomes a strip at the top of it */
export function Coach({ strip }: { strip?: boolean }) {
  const t = coach.value; if (!t || talk.value || !!panel.value !== !!strip) return null; const run = screen.value === 'run'
  if (compact.value && !strip && !coachBig.value) return <button class="fold" aria-label={`${t.title}, Anleitung zeigen`} onClick={() => game.coachFold()}><b>{t.title}</b>{t.need! > 1 && <span class="num">{t.have} von {t.need}</span>}<i>?</i></button>
  return <><section class={'coach' + (strip ? ' strip' : '')} key={t.id} aria-live="polite"><div class="cin"><h3>{t.title}{t.need! > 1 && <span class="num">{t.have} von {t.need}</span>}</h3><p>{t.text}</p></div>{!strip && !!t.keys?.length && <div class="ks">{t.keys.map(k => <kbd>{k}</kbd>)}</div>}
    <div class="cft"><div class="stp" role="img" aria-label={`Schritt ${t.step} von ${t.of}`}>{Array.from({ length: t.of ?? 0 }, (_, i) => <i class={i + 1 < t.step! ? 'o' : i + 1 === t.step ? 'n' : ''} />)}</div>{t.next && <button class="b p s" onClick={() => game.coachNext()}>Verstanden</button>}{t.skip && !strip && <button class="lk" onClick={() => game.coachSkip()}>{t.skip}</button>}</div></section>{!strip && !compact.value && t.hl && <Spot k={t.hl} key={t.hl + run} />}</>
}
/** a pulsing frame around the control the card talks about */
function Spot({ k }: { k: string }) {
  const [r, set] = useState<DOMRect | null>(null); useEffect(() => { let o = ''; const f = () => { const e = document.querySelector(`[data-g="${k}"]`), q = e?.getBoundingClientRect() ?? null, n = q ? [q.x, q.y, q.width, q.height].map(Math.round).join() : ''; if (n !== o) { o = n; set(q) } }; f(); const i = setInterval(f, 160); return () => clearInterval(i) }, [k])
  if (!r || !r.width) return null; const round = device.value === 'touch' && !/quote|use|inv|talents/.test(k); return <div class={'spot' + (round ? ' rd' : '')} style={{ left: r.x - 7 + 'px', top: r.y - 7 + 'px', width: r.width + 14 + 'px', height: r.height + 14 + 'px' }} />
}
