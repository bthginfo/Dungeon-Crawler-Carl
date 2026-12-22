import type { Skill } from './skills'
/** skill cuts: from level 18 on, every second level grants a point that opens one of three versions of a skill */
export const CUT_FROM = 18
export const CUTS = ['Schnelle Fassung', 'Harte Fassung', 'Lange Fassung'] as const
export const cutTotal = (lvl: number) => lvl < CUT_FROM ? 0 : Math.floor((lvl - CUT_FROM) / 2) + 1
export const cutUsed = (f: Record<string, number>) => Object.keys(f).filter(k => k.startsWith('v:') && f[k] > 0).length
const wide = (s: Skill): 'n' | 'dur' | 'r' | 'w' | 'range' => s.kind === 'proj' || s.kind === 'chain' || s.kind === 'blink' ? 'n' : s.kind === 'buff' || s.kind === 'turret' || s.kind === 'slowmo' || s.kind === 'spin' || s.kind === 'zone' ? 'dur' : s.w ? 'w' : s.r ? 'r' : 'range'
export function cutText(s: Skill, v: number): string {
  if (v === 1) return s.ult ? (s.dmg ? '15 % mehr Schaden, größerer Rückstoß.' : '15 % längere Wirkung.') : '25 % kürzere Abklingzeit, 10 % weniger Kosten.'
  if (v === 2) return s.dmg ? '30 % mehr Schaden, dafür 10 % längere Abklingzeit.' : '30 % stärkere Wirkung, dafür 10 % längere Abklingzeit.'
  return { n: s.kind === 'proj' ? 'Zwei Geschosse mehr.' : 'Zwei Ziele mehr.', dur: '40 % längere Wirkung.', r: '30 % größere Fläche.', w: '40 % breiter.', range: '30 % mehr Reichweite.' }[wide(s)]
}
export function cut(s: Skill, v = 0): Skill {
  if (!v) return s; const o = { ...s }
  if (v === 1) { if (s.ult) { if (s.dmg) { o.dmg *= 1.15; if (s.knock) o.knock = s.knock * 1.3 } else if (s.dur) o.dur = s.dur * 1.15 } else { o.cd *= .75; o.cost = Math.round(s.cost * .9) } }
  else if (v === 2) { o.dmg *= 1.3; o.cd *= 1.1; if (!s.dmg) { if (s.shield) o.shield = s.shield * 1.3; if (s.mods) o.mods = Object.fromEntries(Object.entries(s.mods).map(([k, n]) => [k, n * 1.3])); if (!s.shield && !s.mods && s.dur) o.dur = s.dur * 1.3 } }
  else { const k = wide(s); if (k === 'n') o.n = (s.n ?? 1) + 2; else if (k === 'dur') o.dur = (s.dur ?? 1) * 1.4; else if (k === 'w') o.w = s.w! * 1.4; else if (k === 'r') o.r = s.r! * 1.3; else o.range = (s.range ?? 4) * 1.3 }
  return o
}
