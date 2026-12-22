import type { Skill } from './skills'
/** skill cuts: from level 18 on, every second level grants a point that opens one of three versions of a skill */
export const CUT_FROM = 18
export const CUTS = ['Schnelle Fassung', 'Harte Fassung', 'Lange Fassung'] as const
export const cutTotal = (lvl: number) => lvl < CUT_FROM ? 0 : Math.floor((lvl - CUT_FROM) / 2) + 1
export const cutUsed = (f: Record<string, number>) => Object.keys(f).filter(k => k.startsWith('v:') && f[k] > 0).length
/** what each version does beyond the numbers; the sim reads `v` and plays it */
const HARD: Partial<Record<Skill['kind'], string>> = { nova: 'Der Boden glüht drei Sekunden nach.', proj: 'Durchschlägt drei Gegner mehr.', zone: 'Explodiert am Ende.', turret: 'Explodiert am Ende.', buff: 'Stößt beim Auslösen alle Gegner in der Nähe weg.', pull: 'Gezogene Gegner erleiden vier Sekunden 15 % mehr Schaden.', beam: 'Am Ende des Strahls folgt eine Explosion.', chain: 'Beim letzten Ziel folgt eine Explosion.', meteor: 'Schlägt an derselben Stelle ein zweites Mal ein.', decoy: 'Explodiert zweimal.', rewind: 'Hinterlässt am Ziel eine brennende Fläche.', dash: 'Endet mit einer Druckwelle.', blink: 'Endet mit einer Druckwelle.', spin: 'Saugt Gegner heran.' }
const LONG: Partial<Record<Skill['kind'], string>> = { nova: 'Eine halbe Sekunde später folgt ein Nachhall mit halber Kraft.', proj: 'Zwei Geschosse mehr, danach folgt eine zweite, schwächere Salve.', zone: '25 % länger. Die Fläche kriecht auf Gegner zu.', turret: '25 % länger. Folgt dir durch den Raum.', buff: '50 % längere Wirkung.', pull: 'Zieht aus allen Richtungen.', beam: 'Eine halbe Sekunde später folgt ein zweiter Strahl mit halber Kraft.', chain: 'Zwei Ziele mehr, danach folgt eine zweite, schwächere Entladung.', meteor: 'Zwei kleinere Einschläge wandern in Zielrichtung weiter.', decoy: '30 % länger und größer.', rewind: '30 % größer. Heilt den ganzen Schaden der letzten drei Sekunden.', dash: '30 % weiter. Zieht eine brennende Spur.', blink: 'Zwei Ziele mehr.', spin: '40 % länger. Du läufst dabei in vollem Tempo.' }
const doses = (s: Skill) => !s.ult && !s.cast
export function cutText(s: Skill, v: number): string {
  if (s.ult) return v === 1 ? (s.dmg ? '15 % mehr Schaden, größerer Rückstoß.' : '15 % längere Wirkung.') : v === 2 ? (s.dmg ? '30 % mehr Schaden.' : '30 % längere Wirkung.') : s.dur ? '40 % längere Wirkung.' : '30 % größere Fläche.'
  if (v === 1) return doses(s) ? 'Zwei Ladungen, 10 % weniger Kosten.' : 'Wirkt sofort. 25 % kürzere Abklingzeit, 10 % weniger Kosten.'
  return v === 2 ? `${s.dmg ? '15 % mehr Schaden.' : '20 % stärkere Wirkung.'} ${HARD[s.kind] ?? ''}` : LONG[s.kind] ?? ''
}
export function cut(s: Skill, v = 0): Skill {
  if (!v) return s; const o: Skill = { ...s }
  if (s.ult) { if (v === 1) { if (s.dmg) { o.dmg *= 1.15; if (s.knock) o.knock = s.knock * 1.3 } else o.dur = (s.dur ?? 1) * 1.15 } else if (v === 2) { if (s.dmg) o.dmg *= 1.3; else o.dur = (s.dur ?? 1) * 1.3 } else if (s.dur) o.dur = s.dur * 1.4; else o.r = s.r! * 1.3; return o }
  o.v = v
  if (v === 1) { o.cost = Math.round(s.cost * .9); if (!doses(s)) { o.cd *= .75; o.cast = 0 } }
  else if (v === 2) { if (s.dmg) o.dmg *= 1.15; else { if (s.shield) o.shield = s.shield * 1.2; if (s.mods) o.mods = Object.fromEntries(Object.entries(s.mods).map(([k, n]) => [k, n * 1.2])) } if (s.kind === 'proj') o.pierce = (s.pierce ?? 0) + 3 }
  else switch (s.kind) {
    case 'proj': case 'chain': case 'blink': o.n = (s.n ?? 1) + 2; break
    case 'zone': case 'turret': o.dur = s.dur! * 1.25; break
    case 'buff': o.dur = s.dur! * 1.5; break
    case 'spin': o.dur = s.dur! * 1.4; break
    case 'pull': o.arc = 6.28; break
    case 'decoy': o.dur = s.dur! * 1.3; o.r = s.r! * 1.3; break
    case 'rewind': o.r = s.r! * 1.3; break
    case 'dash': o.range = s.range! * 1.3; break
  }
  return o
}
