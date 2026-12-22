export type Cls = 'brecher' | 'klinge' | 'resonanz'
export type Elem = 'phys' | 'fire' | 'shock' | 'frost' | 'acid' | 'sound'
export const ELEM: Record<Elem, { name: string; col: string }> = { phys: { name: 'Physisch', col: '#ffe2c0' }, fire: { name: 'Feuer', col: '#ff7a1f' }, shock: { name: 'Strom', col: '#58d8ff' }, frost: { name: 'Frost', col: '#a8ecff' }, acid: { name: 'Säure', col: '#9dff3a' }, sound: { name: 'Schall', col: '#c18bff' } }
export interface Skill {
  id: string; cls: Cls; name: string; desc: string; lvl: number; cd: number; cost: number; cast: number; elem: Elem; kind: 'melee' | 'dash' | 'nova' | 'proj' | 'zone' | 'turret' | 'buff' | 'pull' | 'spin' | 'blink' | 'decoy' | 'beam' | 'chain' | 'meteor' | 'rewind' | 'slowmo'
  dmg: number; r?: number; range?: number; arc?: number; n?: number; dur?: number; tick?: number; knock?: number; stun?: number; slow?: number; speed?: number; pierce?: number; shield?: number; waves?: number; w?: number; mods?: Record<string, number>; ult?: boolean; anim?: string; v?: number
}
export const CLASSES: Record<Cls, { name: string; model: string; role: string; desc: string; col: string; weapon: string; stats: { l: string; v: number }[] }> = {
  brecher: { name: 'Brecher', model: 'monteur', role: 'Nahkampf, hält viel aus', col: '#ff9a3c', weapon: 'Hydraulikhammer', desc: 'Früher Abrisstechnik, heute lebende Abrissbirne. Der Exo-Rahmen war für Beton gedacht. Knochen sind weicher. Bosse nehmen mehr Schaden, mit jeder Stufe etwas mehr.', stats: [{ l: 'Schaden', v: 3 }, { l: 'Zähigkeit', v: 5 }, { l: 'Tempo', v: 2 }] },
  klinge: { name: 'Klinge', model: 'stunt', role: 'Schneller Nahkampf, kritische Treffer', col: '#ff3b74', weapon: 'Zwillingsklingen', desc: 'Stuntprofi mit gekündigter Versicherung. Fällt aus Fenstern, landet auf Füßen, meistens auf fremden.', stats: [{ l: 'Schaden', v: 4 }, { l: 'Zähigkeit', v: 2 }, { l: 'Tempo', v: 5 }] },
  resonanz: { name: 'Resonanz', model: 'tontechnik', role: 'Fernkampf, Flächenschaden', col: '#35dcff', weapon: 'Phasenstab', desc: 'Signaltechnik aus dem Sendekeller. Findet für jedes Wesen die Frequenz, bei der es zerspringt.', stats: [{ l: 'Schaden', v: 5 }, { l: 'Zähigkeit', v: 2 }, { l: 'Tempo', v: 3 }] },
}
const K = (cls: Cls, a: Omit<Skill, 'cls'>[]) => a.map(x => ({ ...x, cls }))
export const SKILLS: Skill[] = [
  ...K('brecher', [
    { id: 'ramm', name: 'Rammstoß', desc: 'Stürmt nach vorn, reißt Gegner mit und betäubt sie. Wer an eine Wand oder über die Kante gerät, hat Pech.', lvl: 1, cd: 6, cost: 20, cast: 0, elem: 'phys', kind: 'dash', dmg: 1.5, range: 7, w: 1.5, knock: 13, stun: .8 },
    { id: 'erdung', name: 'Erdung', desc: 'Der Hammer schlägt ein und leitet Starkstrom in den Boden.', lvl: 2, cd: 7, cost: 25, cast: .38, elem: 'shock', kind: 'nova', dmg: 2.3, r: 4, knock: 7, anim: 'slam' },
    { id: 'schirm', name: 'Druckschild', desc: 'Schild in Höhe von 30 % deiner Lebenspunkte. Beim Ablaufen entlädt es sich.', lvl: 4, cd: 14, cost: 20, cast: .15, elem: 'phys', kind: 'buff', dmg: 1.4, dur: 6, shield: .3, r: 3.6, mods: { armorPct: .2 }, anim: 'cast' },
    { id: 'anker', name: 'Kettenanker', desc: 'Zieht alles in einem Kegel zu dir heran.', lvl: 6, cd: 9, cost: 20, cast: .25, elem: 'phys', kind: 'pull', dmg: 1.1, range: 9, arc: 1.1, stun: .5, anim: 'throw' },
    { id: 'drohne', name: 'Nietgeschütz', desc: 'Stellt ein Geschütz auf, das auf Gegner feuert.', lvl: 8, cd: 16, cost: 30, cast: .3, elem: 'phys', kind: 'turret', dmg: .42, dur: 10, tick: .38, range: 9, anim: 'cast' },
    { id: 'schmelz', name: 'Schmelzbad', desc: 'Wirft eine Schmelzkapsel. Der Boden brennt weiter.', lvl: 10, cd: 10, cost: 30, cast: .28, elem: 'fire', kind: 'zone', dmg: .62, r: 3, dur: 5, tick: .4, range: 9, anim: 'throw' },
    { id: 'druck', name: 'Überdruck', desc: 'Schaden +35 %, Angriffstempo +25 %. Heißer Dampf verbrennt Nahe.', lvl: 13, cd: 20, cost: 30, cast: .2, elem: 'fire', kind: 'buff', dmg: .35, dur: 8, tick: .5, r: 2.6, mods: { dmgPct: .35, aspd: .25 }, anim: 'cast' },
    { id: 'wirbel', name: 'Wirbelabriss', desc: 'Dreht sich mit ausgestrecktem Hammer durch die Menge.', lvl: 16, cd: 10, cost: 35, cast: 0, elem: 'phys', kind: 'spin', dmg: .8, dur: 2.2, tick: .22, r: 3, knock: 3 },
    { id: 'abriss', name: 'Abrissgenehmigung', desc: 'Drei gewaltige Einschläge erschüttern die Kulisse.', lvl: 5, cd: 45, cost: 0, cast: .5, elem: 'phys', kind: 'nova', dmg: 5, r: 6.5, knock: 14, stun: 1.2, waves: 3, ult: true, anim: 'slam' },
  ]),
  ...K('klinge', [
    { id: 'schnitt', name: 'Schattenschnitt', desc: 'Schnellt durch Gegner hindurch. Kurz unverwundbar.', lvl: 1, cd: 5, cost: 18, cast: 0, elem: 'phys', kind: 'dash', dmg: 1.9, range: 6.5, w: 1.4 },
    { id: 'faecher', name: 'Messerfächer', desc: 'Wirft sieben Klingen im Fächer.', lvl: 2, cd: 6, cost: 22, cast: .15, elem: 'phys', kind: 'proj', dmg: .8, n: 7, arc: .95, speed: 19, pierce: 1, range: 10, anim: 'throw' },
    { id: 'falle', name: 'Neonfalle', desc: 'Wirft eine Mine, die nach einer Sekunde hochgeht und alles wegschleudert.', lvl: 4, cd: 8, cost: 22, cast: .15, elem: 'shock', kind: 'meteor', dmg: 3, r: 3.2, dur: 1.1, range: 6, knock: 9, anim: 'throw' },
    { id: 'double', name: 'Doppelgänger', desc: 'Ein Hologramm zieht Gegner an und explodiert am Ende.', lvl: 6, cd: 15, cost: 25, cast: .1, elem: 'shock', kind: 'decoy', dmg: 2.6, dur: 4, r: 3.4, anim: 'cast' },
    { id: 'sturm', name: 'Klingensturm', desc: 'Springt zwischen bis zu sechs Gegnern hin und her.', lvl: 8, cd: 12, cost: 32, cast: 0, elem: 'phys', kind: 'blink', dmg: 1.5, n: 6, range: 9 },
    { id: 'saeure', name: 'Säurekapsel', desc: 'Säurelache, die Panzerung zersetzt.', lvl: 10, cd: 9, cost: 26, cast: .2, elem: 'acid', kind: 'zone', dmg: .55, r: 2.8, dur: 6, tick: .4, range: 9, anim: 'throw' },
    { id: 'adrenalin', name: 'Adrenalin', desc: 'Kritische Trefferchance +25 %, Tempo +20 %, Angriffstempo +30 %.', lvl: 13, cd: 18, cost: 25, cast: .1, elem: 'phys', kind: 'buff', dmg: 0, dur: 7, mods: { crit: .25, move: .2, aspd: .3 }, anim: 'cast' },
    { id: 'rewind', name: 'Rückspulen', desc: 'Springt an die Position vor 3 Sekunden zurück und heilt den Schaden dieser Zeit zur Hälfte.', lvl: 16, cd: 18, cost: 25, cast: 0, elem: 'sound', kind: 'rewind', dmg: 2.4, r: 3 },
    { id: 'zeitlupe', name: 'Zeitlupe', desc: 'Verlangsamt alles außer dir für 5 Sekunden. Jeder Treffer ist kritisch.', lvl: 5, cd: 50, cost: 0, cast: .1, elem: 'sound', kind: 'slowmo', dmg: 0, dur: 5, ult: true, anim: 'cast' },
  ]),
  ...K('resonanz', [
    { id: 'bass', name: 'Basswelle', desc: 'Druckwelle, die alles um dich wegschleudert.', lvl: 1, cd: 6, cost: 22, cast: .2, elem: 'sound', kind: 'nova', dmg: 1.7, r: 4.4, knock: 15, anim: 'cast' },
    { id: 'kopplung', name: 'Rückkopplung', desc: 'Entladung, die auf bis zu sechs Gegner überspringt.', lvl: 2, cd: 5, cost: 22, cast: .2, elem: 'shock', kind: 'chain', dmg: 1.7, n: 6, range: 11, anim: 'throw' },
    { id: 'stoerfeld', name: 'Störfeld', desc: 'Rauschzone: verlangsamt um 55 % und schadet.', lvl: 4, cd: 10, cost: 26, cast: .22, elem: 'sound', kind: 'zone', dmg: .5, r: 3.6, dur: 6, tick: .4, slow: .55, range: 10, anim: 'throw' },
    { id: 'kanone', name: 'Schallkanone', desc: 'Gebündelter Strahl durch alles, was davor steht.', lvl: 6, cd: 8, cost: 32, cast: .42, elem: 'sound', kind: 'beam', dmg: 3.6, range: 14, w: 1.5, knock: 9, anim: 'throw' },
    { id: 'boje', name: 'Echo-Boje', desc: 'Sendet alle 0,8 Sekunden eine Schockwelle.', lvl: 8, cd: 15, cost: 30, cast: .2, elem: 'sound', kind: 'turret', dmg: .75, dur: 9, tick: .8, r: 3.6, range: 3.6, anim: 'cast' },
    { id: 'kaelte', name: 'Kältekammer', desc: 'Friert alles im Umkreis ein.', lvl: 10, cd: 13, cost: 32, cast: .25, elem: 'frost', kind: 'nova', dmg: 1.5, r: 4.6, stun: 2, anim: 'cast' },
    { id: 'phase', name: 'Phasenfilter', desc: 'Schild über 25 % deiner Lebenspunkte und 30 % Tempo.', lvl: 13, cd: 16, cost: 24, cast: .1, elem: 'shock', kind: 'buff', dmg: 0, dur: 5, shield: .25, mods: { move: .3 }, anim: 'cast' },
    { id: 'komet', name: 'Kometenton', desc: 'Ein Ton so tief, dass er einschlägt.', lvl: 16, cd: 14, cost: 40, cast: .3, elem: 'fire', kind: 'meteor', dmg: 5.2, r: 4, dur: 1, range: 11, knock: 10, anim: 'throw' },
    { id: 'drop', name: 'Der Drop', desc: 'Stille. Dann fünf Schockwellen.', lvl: 5, cd: 45, cost: 0, cast: .6, elem: 'sound', kind: 'nova', dmg: 3.1, r: 7.5, knock: 9, waves: 5, ult: true, anim: 'cast' },
  ]),
]
export const skillById = Object.fromEntries(SKILLS.map(s => [s.id, s])) as Record<string, Skill>
/** basic attack chains */
export interface Swing { t: number; hit: number; dmg: number; range: number; arc: number; knock: number; anim: string; lunge: number }
export const BASIC: Record<Cls, { swings: Swing[]; ranged?: boolean; gain: number }> = {
  brecher: { gain: 8, swings: [{ t: .56, hit: .25, dmg: 1, range: 2.7, arc: 2.1, knock: 3, anim: 'heavy1', lunge: 2.5 }, { t: .56, hit: .24, dmg: 1.05, range: 2.7, arc: 2.1, knock: 3, anim: 'heavy2', lunge: 2.5 }, { t: .8, hit: .4, dmg: 1.9, range: 3.1, arc: 2.5, knock: 10, anim: 'heavy3', lunge: 4 }] },
  klinge: { gain: 5, swings: [{ t: .28, hit: .1, dmg: .62, range: 2.3, arc: 1.8, knock: 1, anim: 'cut1', lunge: 3 }, { t: .28, hit: .1, dmg: .62, range: 2.3, arc: 1.8, knock: 1, anim: 'cut2', lunge: 3 }, { t: .3, hit: .12, dmg: .7, range: 2.3, arc: 1.8, knock: 1, anim: 'cut1', lunge: 3 }, { t: .46, hit: .2, dmg: 1.3, range: 2.7, arc: 2.6, knock: 5, anim: 'cut3', lunge: 5 }] },
  resonanz: { gain: 6, ranged: true, swings: [{ t: .4, hit: .15, dmg: .82, range: 11, arc: 0, knock: 1.5, anim: 'shoot1', lunge: 0 }, { t: .4, hit: .15, dmg: .82, range: 11, arc: 0, knock: 1.5, anim: 'shoot2', lunge: 0 }, { t: .54, hit: .24, dmg: 1.4, range: 12, arc: .22, knock: 4, anim: 'shoot1', lunge: 0 }] },
}

/** what a full cast adds up to, in multiples of weapon damage, and whether that is a best case */
export function skillTotal(s: Skill): { k: number; max: boolean } {
  if (s.kind === 'zone' || s.kind === 'turret' || s.kind === 'spin') return { k: s.dmg * Math.floor((s.dur ?? 1) / (s.tick ?? 1)), max: true }
  if (s.kind === 'proj') return { k: s.dmg * (s.n ?? 1), max: true }
  if (s.waves) return { k: s.dmg / .36, max: true }
  return { k: s.id === 'druck' ? 0 : s.id === 'rewind' ? s.dmg * 2 : s.dmg, max: s.id === 'rewind' }
}
