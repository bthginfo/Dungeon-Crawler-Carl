import { signal } from '@preact/signals'
import type { Sim } from '../sim/game'
import { STEPS, type StepId } from '../sim/course'
import { CLASSES, skillById } from '../data/skills'
import { talentPoints, type Profile } from '../sim/profile'
/** one instruction at a time, with the thing it talks about lit up on screen */
export interface Tip { id: string; title: string; text: string; keys?: string[]; hl?: string; have?: number; need?: number; step?: number; of?: number; next?: boolean; skip?: string; mark?: { x: number; z: number; text: string } | null }
export const coach = signal<Tip | null>(null)
/** `compact` is the tidy layout for phones and tablets, `coachBig` says whether the card is open or folded to its title */
export const compact = signal(false), coachBig = signal(true)
type Dev = 'kbm' | 'touch' | 'pad'
const D = (d: Dev, k: string, t: string, p: string) => d === 'kbm' ? k : d === 'touch' ? t : p
export const LINES: Partial<Record<StepId | 'start', string[]>> = {
  start: ['regie:Kandidatin, Kandidat, egal. Du stehst im falschen Licht. Geh ins richtige.'],
  lauf: ['k7:Hallo. Ich bin Kamera 7. Ich fliege hinter dir her und sage dir, was die anderen verschweigen.'],
  schlag: ['regie:Die Puppen waren mal Komparsen. Schau nicht zu genau hin.'],
  rolle: ['k7:Merk dir das Rot. Alles, was hier wehtut, malt vorher einen roten Fleck. Das ist Vorschrift.'],
  skill: ['regie:Oh, das kann was. Nächstes Set, die Kante.'],
  schacht: ['k7:Elf Stockwerke. Unten sammelt Frau Pfand die Schuhe ein. Du wirst sie mögen.'],
  quote: ['regie:Ohne Quote kein Strom. Ohne Strom kein Aufzug. So einfach ist Fernsehen.'],
  anlegen: ['k7:Achtung, Pyrotechnik! Zu spät. Entschuldige, das war im Ablaufplan.'],
  trank: ['regie:Letztes Set. Die Casting-Leitung entscheidet selbst, wer weiterkommt. Mit einer Zange.'],
  kampf: ['k7:Du hast das Casting überlebt. Von zweihundert heute Morgen bist du Nummer vier.'],
}
export const MISS = { hit: 'Zu spät. Roll, sobald die rote Fläche auftaucht.', walk: 'Weglaufen klappt manchmal auch. Hier zählt nur die Rolle.' }
export function castingTip(s: Sim, d: Dev, inBag: boolean, miss: string): Tip | null {
  const c = s.course; if (!c) return null; const st = c.step, k = STEPS.indexOf(st), base = { step: k + 1, of: STEPS.length, skip: 'Casting überspringen', mark: c.mark ? { ...c.mark, text: '' } : null }, ranged = s.p.cls === 'resonanz' || s.p.cls === 'pyro', sk = skillById[s.p.slots[0]!]
  if (!c.near && c.i) return { id: 'weiter', title: 'Weiter ins nächste Set', text: 'Der Durchgang ist offen. Folge dem Pfeil.', ...base }
  const T: Record<StepId, Partial<Tip> & { title: string; text: string }> = {
    lauf: { title: 'Laufen', text: D(d, 'Lauf zum leuchtenden Kreis, dann zum nächsten.', 'Schieb den linken Daumen über den Bildschirm. Lauf zum leuchtenden Kreis, dann zum nächsten.', 'Lauf mit dem linken Stick zum leuchtenden Kreis, dann zum nächsten.'), keys: D(d, 'W A S D', '', 'Linker Stick').split(' ').filter(Boolean), hl: d === 'touch' ? 'stick' : undefined, have: c.n, need: 2 },
    schlag: { title: 'Angreifen', text: ranged ? D(d, 'Ziel mit der Maus auf die Puppen und halte die Taste gedrückt.', 'Halte den großen Knopf gedrückt. Du zielst automatisch, ziehen lenkt den Schuss.', 'Halte RT gedrückt. Der rechte Stick zielt.') : D(d, 'Geh nah ran, ziel mit der Maus und halte die Taste gedrückt. Der dritte Schlag trifft am härtesten.', 'Geh nah ran und halte den großen Knopf gedrückt. Der dritte Schlag trifft am härtesten.', 'Geh nah ran und halte RT gedrückt. Der dritte Schlag trifft am härtesten.'), keys: d === 'touch' ? [] : [D(d, 'Linke Maustaste', '', 'RT')], hl: 'atk', have: c.n, need: 3 },
    rolle: { title: 'Ausweichen', text: miss || D(d, 'Rote Fläche heißt: Gleich knallt es genau hier. Roll dich raus. In der Rolle trifft dich nichts.', 'Rote Fläche heißt: Gleich knallt es genau hier. Tipp auf den Pfeil-Knopf und roll dich raus.', 'Rote Fläche heißt: Gleich knallt es genau hier. Roll dich mit A raus.'), keys: d === 'touch' ? [] : [D(d, 'Leertaste', '', 'A')], hl: 'dodge', have: c.n, need: 3 },
    skill: { title: `Fähigkeit: ${sk?.name ?? ''}`, text: `Räum die ganze Gruppe damit ab. Fähigkeiten kosten Energie, das ist der blaue Balken. Normale Treffer füllen ihn wieder auf.${d === 'touch' ? ' Den Knopf ziehen, um zu zielen.' : ''}`, keys: d === 'touch' ? [] : [D(d, '1', '', 'X')], hl: 'sk0', have: c.n, need: 4 },
    schacht: { title: 'Der Schacht', text: c.tried > 1 ? 'Stell dich mit dem Rücken zur Raummitte. Die Puppe steht vor der Kante, und der letzte Schlag deiner Kette schleudert sie hinunter.' : 'Stoß die Puppe über die Kante. Der letzte Schlag deiner Kette schleudert Gegner weg. Wer fällt, ist sofort erledigt.' },
    quote: { title: 'Deine Quote', text: 'Oben rechts steht, wie viele zusehen. Serien, Abwechslung und Stürze treiben die Quote hoch. Je höher sie ist, desto besser wird die Beute.', hl: 'quote', next: true, keys: d === 'touch' ? [] : [D(d, 'E', '', 'Steuerkreuz hoch')] },
    kiste: c.used ? { title: 'Einsammeln', text: 'Lauf über die Waffe, dann landet sie in deiner Tasche.' } : { title: 'Beute', text: 'In der Kiste liegt deine erste richtige Waffe. Geh hin und mach sie auf.', keys: d === 'touch' ? [] : [D(d, 'E', '', 'Steuerkreuz hoch')], hl: 'use' },
    anlegen: inBag ? { title: 'Waffe anlegen', text: 'Wähl unten in der Tasche die neue Waffe aus und drück auf „Anlegen“. Grüne Werte sind besser als deine alten.' } : { title: 'Waffe anlegen', text: 'Mach deine Tasche auf.', keys: d === 'touch' ? [] : [D(d, 'I', '', 'Select')], hl: 'inv' },
    trank: { title: 'Trinken', text: 'Der rote Balken ist fast leer. Trink etwas. Du startest in jede Folge mit drei Ampullen.', keys: d === 'touch' ? [] : [D(d, 'Q', '', 'LB')], hl: 'pot' },
    kampf: { title: 'Dein Vorsprechen', text: 'Jetzt alles zusammen: schlagen, rausrollen, wenn es rot wird, und deine Fähigkeit nicht vergessen.' },
    aufzug: { title: 'Bestanden', text: 'Steig in den Aufzug. Er bringt dich nach Hause.', keys: d === 'touch' ? [] : [D(d, 'E', '', 'Steuerkreuz hoch')], hl: 'use' },
  }
  return { id: st.id + (inBag ? 'b' : ''), ...base, ...T[st.id] }
}
/** first evening in the wardrobe: workbench, talent, kiosk, programme */
export function hubTip(p: Profile, s: Sim, d: Dev, panel: string | null): Tip | null {
  if ((p.flags.tour ?? 9) >= 9 || p.ep !== 1) return null; const at = (t: string, text: string) => { const q = s.pois.find(q => q.type === t); return q ? { x: q.x, z: q.z, text } : null }, E = d === 'touch' ? [] : [D(d, 'E', '', 'Steuerkreuz hoch')], base = { of: 4, skip: 'Rundgang überspringen' }
  if (!p.flags['c:up']) return panel === 'bench' ? { id: 'up1', step: 1, ...base, title: 'Waffe verstärken', text: 'Wähl deine Waffe aus und verstärk sie. Das kostet Schrott und Credits, beides findest du in jeder Folge.' } : { id: 'up0', step: 1, ...base, title: 'Garderobe 13', text: 'Das ist dein Zuhause zwischen den Folgen. Ohm an der Werkbank macht deine Ausrüstung stärker. Er hat auch einen Auftrag für dich.', keys: E, mark: at('werkbank', 'Ohm') }
  if (!Object.keys(p.talents).length && talentPoints(p) > 0) return panel === 'talents' ? { id: 'ta1', step: 2, ...base, title: 'Talent lernen', text: `Als ${CLASSES[p.cls].name} hast du drei Richtungen. Such dir in der obersten Reihe ein Talent aus und lern es. Doc kann alles wieder rückgängig machen.` } : { id: 'ta0', step: 2, ...base, title: 'Stufe 2', text: 'Jede Stufe bringt dir einen Talentpunkt. Mach den Talentbaum auf.', keys: d === 'touch' ? [] : [D(d, 'T', '', 'Start, dann Talente')], hl: 'talents' }
  if (!p.flags['tour:k']) return panel === 'shop' ? { id: 'ki1', step: 3, ...base, title: 'Frau Pfands Kiosk', text: 'Das Angebot wechselt nach jeder Folge. Kauf dir etwas oder mach das Fenster wieder zu.' } : { id: 'ki0', step: 3, ...base, title: 'Frau Pfand', text: 'Sie verkauft Ausrüstung und zusätzliche Ampullen. Schau kurz bei ihr vorbei.', keys: E, mark: at('kiosk', 'Frau Pfand') }
  return panel === 'plan' ? { id: 'pl1', step: 4, ...base, title: 'Der Sendeplan', text: 'Hier siehst du alle Folgen. Jede hat ihre eigenen Regeln, und alle paar Folgen geht es nach draußen. Wähl die erste und geh auf Sendung.' } : { id: 'pl0', step: 4, ...base, title: 'Auf Sendung', text: 'Du bist bereit. Am Aufzug liegt der Sendeplan.', keys: E, mark: at('lift', 'Aufzug') }
}
