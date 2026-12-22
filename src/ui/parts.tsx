import type { ComponentChildren } from 'preact'
import { useState } from 'preact/hooks'
import { game } from '../app/session'
import { baseById, fmtMod, itemMods, itemPower, RARITY, SETS, SLOTS, UNIQUES, type Item } from '../data/items'
import { thumb } from '../render/thumb'
import { slotFor, type Profile } from '../sim/profile'
import { Ic } from './icons'
export function Pic({ it, model }: { it?: Item; model?: string }) { const m = model ?? baseById[it!.base].model; const [src] = useState(() => thumb(game.st.r, m)); return src ? <img src={src} alt="" draggable={false} /> : null }
export const usable = (p: Profile, it: Item) => { const c = baseById[it.base].cls; return !c || c === p.cls }
export const worn = (p: Profile, it: Item) => p.equip[slotFor(p, it, baseById[it.base].slot)]
export const better = (p: Profile, it: Item) => usable(p, it) && itemPower(it) > (worn(p, it) ? itemPower(worn(p, it)!) : 0)
export function Cell({ it, sel, p, on, dbl, over, price }: { it: Item; sel?: boolean; p?: Profile; on?: () => void; dbl?: () => void; over?: (i: Item | null) => void; price?: number }) { return <button class={'it' + (sel ? ' sel' : '')} style={{ '--c': RARITY[it.rar].col }} aria-label={it.name} onClick={on} onDblClick={dbl} onPointerEnter={e => e.pointerType === 'mouse' && over?.(it)} onPointerLeave={() => over?.(null)}><Pic it={it} key={it.base} />{p && better(p, it) && <span class="up"><Ic n="up" /></span>}{it.fresh && <span class="new" />}{it.up > 0 && <span class="plus">+{it.up}</span>}{it.lock && <span class="up" style={{ color: '#fff' }}><Ic n="lock" /></span>}{price !== undefined ? <small>{price}</small> : null}</button> }
export function Detail({ it, p, cmp, children }: { it: Item; p: Profile; cmp?: Item | null; children?: ComponentChildren }) {
  const b = baseById[it.base], R = RARITY[it.rar], u = it.uq ? UNIQUES.find(x => x.id === it.uq) : null, set = it.set ? SETS[it.set] : null; const M = sum(itemMods(it)).map(([k, v]) => fmtMod(k, v)).filter(Boolean); const d = cmp ? diff(it, cmp) : []; const have = set ? new Set(SLOTS.map(s => p.equip[s.id]).filter(x => x?.set === it.set).map(x => x!.base)).size : 0
  return <div class="det" style={{ '--c': R.col }}><div class="big"><Pic it={it} key={it.base} /><div><h3>{it.name}{it.up ? ` +${it.up}` : ''}</h3><span class="dim">{R.name}, Stufe {it.lvl}<br />{SLOTS.find(s => s.kind === b.slot)!.name.replace(' 1', '')}{b.cls && b.cls !== p.cls ? ', für andere Klasse' : ''}</span></div></div>
    <ul>{M.map(m => <li>{m}</li>)}</ul>{b.desc && <p>{b.desc}</p>}{u && <><p class="leg">{u.text}</p><q>{u.lore}</q></>}{set && <p><b style={{ color: '#58ff8a' }}>{set.name} ({have} von 4)</b><br /><span class="dim">2 Teile: {set.b2.map(([k, v]) => fmtMod(k, k === 'hp' || k === 'armor' || k === 'regen' ? v * 1.08 ** (p.lvl - 1) : v)).join(', ')}<br />4 Teile: {set.b4.text}</span></p>}
    {cmp && cmp !== it && <div class="dl"><span class="dim">Im Vergleich zu {cmp.name}</span><b />{d.length ? d.map(([l, v, g]) => <><span>{l}</span><b class={g ? 'pos' : 'neg'}>{v}</b></>) : <span>Kein Unterschied</span>}</div>}{children && <div class="acts">{children}</div>}</div>
}
const sum = (l: [string, number][]) => { const m: Record<string, number> = {}; for (const [k, v] of l) m[k] = (m[k] ?? 0) + v; return Object.entries(m) }
function diff(a: Item, b: Item): [string, string, boolean][] { const m: Record<string, number> = {}; for (const [k, v] of itemMods(a)) m[k] = (m[k] ?? 0) + v; for (const [k, v] of itemMods(b)) m[k] = (m[k] ?? 0) - v; return Object.entries(m).filter(([k, v]) => Math.abs(v) > .0005 && fmtMod(k, v)).map(([k, v]) => { const t = fmtMod(k, Math.abs(v)), i = t.search(/[A-ZÄÖÜ]/); return [t.slice(i), ((v > 0) !== /^−/.test(t) ? '+' : '−') + t.slice(0, i).replace(/^[+−]/, '').trim(), v > 0] }) }
export const Stars = ({ n }: { n: number }) => <span class="stars" aria-label={`${n} von 3 Sternen`}>{[1, 2, 3].map(i => <span class={i <= n ? 'o' : ''}><Ic n="star" /></span>)}</span>
export const Money = ({ p }: { p: Profile }) => <span class="row num" style={{ gap: '16px' }}>{([['gold', p.gold, '#ffb02e'], ['scrap', p.scrap, '#a3b6c4'], ['core', p.core, '#c18bff']] as const).map(([n, v, c]) => <span class="row" style={{ gap: '6px', color: c, fontWeight: 700 }}><Ic n={n} s={17} />{v.toLocaleString('de-DE')}</span>)}</span>
