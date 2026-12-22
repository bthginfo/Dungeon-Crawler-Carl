/** The four open districts between the acts: map, people and what has to be done there. */
import type { ZoneSpec } from '../sim/zone'
import type { Mood } from '../sim/level'
export interface ZGoal { tag: string; n: number; text: string; where: string }
export interface ZoneDef extends ZoneSpec { set: number; pack: string; mood: Mood; goals: ZGoal[]; hunt: { mob: string; name: string; title: string }; people: string[]; rain?: boolean }
const Z1: ZoneDef = {
  id: 'z1', theme: 'altstadt', set: 7, pack: 'city7', rain: true, roam: 15, funds: 6,
  map: ['#JxE#', 'Q#T#V', '##K#x', 'R#x#W', '#S##F'],
  places: {
    S: { kind: 'safe', name: 'Lager Linie 13', npcs: ['nadja', 'kessler'], halt: true }, E: { kind: 'exit', name: 'Endhaltestelle', packs: 1 },
    Q: { kind: 'quest', name: 'Umspannwerk', tag: 'sicherung', packs: 2 }, W: { kind: 'combat', name: 'Stellwerk', hold: 'stellwerk', packs: 1, halt: true }, J: { kind: 'elite', name: 'Fundbüro', elite: 'jagd', packs: 1 },
    K: { kind: 'combat', name: 'Marktplatz', packs: 2, halt: true, chest: 'small' }, R: { kind: 'combat', name: 'Hinterhof', tag: 'leute1', packs: 1 }, T: { kind: 'treasure', name: 'Pfandhaus', chest: 'big', packs: 2, tag: 'leute1' }, V: { kind: 'shrine', name: 'Litfaßplatz' }, F: { kind: 'event', name: 'Parkdeck', tag: 'leute1' },
  },
  goals: [{ tag: 'sicherung', n: 1, text: 'Hauptsicherung aus dem Umspannwerk holen', where: 'Q' }, { tag: 'stellwerk', n: 1, text: 'Stellwerk halten, bis die Weiche liegt', where: 'W' }, { tag: 'jagd', n: 1, text: 'Oberkontrolleur Zapp im Fundbüro stellen', where: 'J' }],
  hunt: { mob: 'kontrolleur', name: 'Oberkontrolleur Zapp', title: 'Fahrscheine. Alle. Jetzt.' }, people: ['nadja', 'kessler'],
  mood: { k: 1, sun: { col: '#7f9fd0', k: .62, dir: [7, 22, -4] }, amb: '#0a121c', far: [18, 40], haze: .11 },
}
const Z2: ZoneDef = {
  id: 'z2', theme: 'hafen', set: 8, pack: 'city8', roam: 15, funds: 6,
  map: ['E#J#x', '#V##Q', 'x#K#W', 'T##x#', '#F#S#'],
  places: {
    S: { kind: 'safe', name: 'Kai 9', npcs: ['juri', 'smilla'], halt: true }, E: { kind: 'exit', name: 'Lastenaufzug Nord', packs: 1 },
    Q: { kind: 'quest', name: 'Zollhof', tag: 'frachtbrief', packs: 2 }, W: { kind: 'combat', name: 'Kranplatz', hold: 'kran', packs: 1, halt: true }, J: { kind: 'elite', name: 'Kühlhalle 4', elite: 'jagd', packs: 1 },
    K: { kind: 'combat', name: 'Containerhof', packs: 2, halt: true, tag: 'kiste' }, T: { kind: 'treasure', name: 'Schmugglerlager', chest: 'big', packs: 2, tag: 'kiste' }, V: { kind: 'shrine', name: 'Werbeturm' }, F: { kind: 'event', name: 'Trockendock', tag: 'kiste' },
  },
  goals: [{ tag: 'frachtbrief', n: 1, text: 'Frachtbrief im Zollhof finden', where: 'Q' }, { tag: 'kran', n: 1, text: 'Kranplatz halten, bis die Brücke hängt', where: 'W' }, { tag: 'jagd', n: 1, text: 'Schichtleiterin Hackbeil in Kühlhalle 4 stellen', where: 'J' }],
  hunt: { mob: 'fleischwolf', name: 'Schichtleiterin Hackbeil', title: 'Hier wird umgepackt' }, people: ['juri', 'smilla'],
  mood: { k: 1.05, sun: { col: '#ff9a50', k: 1.05, dir: [16, 13, -6] }, amb: '#1c140e', far: [15, 34], haze: .2 },
}
const Z3: ZoneDef = {
  id: 'z3', theme: 'vorstadt', set: 9, pack: 'city9', roam: 15, funds: 6,
  map: ['Q#x#E', '#K#V#', 'J##F#', '#x#W#', 'S#T##'],
  places: {
    S: { kind: 'safe', name: 'Gemeindehaus', npcs: ['wanda', 'timo'], halt: true }, E: { kind: 'exit', name: 'Wendehammer', packs: 1 },
    Q: { kind: 'quest', name: 'Haus 18', tag: 'zaehler', packs: 2 }, W: { kind: 'combat', name: 'Spielplatz', hold: 'rasen', packs: 1, halt: true }, J: { kind: 'elite', name: 'Vereinsheim', elite: 'jagd', packs: 1 },
    K: { kind: 'combat', name: 'Grillwiese', packs: 2, halt: true, tag: 'pizza' }, T: { kind: 'treasure', name: 'Garage', chest: 'big', packs: 2, tag: 'pizza' }, V: { kind: 'shrine', name: 'Musterhaus' }, F: { kind: 'event', name: 'Trampolin', tag: 'pizza' },
  },
  goals: [{ tag: 'zaehler', n: 1, text: 'Den Stromzähler von Haus 18 ausbauen', where: 'Q' }, { tag: 'rasen', n: 1, text: 'Die Kulissensonne am Spielplatz abschalten', where: 'W' }, { tag: 'jagd', n: 1, text: 'Den Vorsitzenden im Vereinsheim stellen', where: 'J' }],
  hunt: { mob: 'komposter', name: 'Der Vorsitzende', title: 'Zwischen eins und drei ist Ruhe' }, people: ['wanda', 'timo'],
  mood: { k: .55, sun: { col: '#ffb878', k: 3.1, dir: [17, 11, -3] }, amb: '#3a2c30', far: [20, 44], haze: .16 },
}
const Z4: ZoneDef = {
  id: 'z4', theme: 'vorfeld', set: 10, pack: 'city10', roam: 16, funds: 6,
  map: ['x#E#x', 'J#V#Q', '#K##L', 'W#x#T', 'F#S##'],
  places: {
    S: { kind: 'safe', name: 'Bunker 3', npcs: ['aydin', 'iwo'], halt: true }, E: { kind: 'exit', name: 'Haupttor', packs: 2 },
    Q: { kind: 'quest', name: 'Wachstube', tag: 'ausweis', packs: 2 }, W: { kind: 'combat', name: 'Richtfunkmast', hold: 'mast', packs: 1, halt: true }, J: { kind: 'elite', name: 'Appellplatz', elite: 'jagd', packs: 1 },
    K: { kind: 'combat', name: 'Fuhrpark', packs: 2, tag: 'spule6' }, L: { kind: 'combat', name: 'Antennenfeld', packs: 2, halt: true, tag: 'spule6' }, T: { kind: 'treasure', name: 'Requisitendepot', chest: 'big', packs: 2, tag: 'spule6' }, V: { kind: 'shrine', name: 'Pressetribüne' }, F: { kind: 'event', name: 'Schießstand' },
  },
  goals: [{ tag: 'ausweis', n: 1, text: 'Dienstausweis aus der Wachstube holen', where: 'Q' }, { tag: 'mast', n: 1, text: 'Richtfunkmast halten, bis der Störton läuft', where: 'W' }, { tag: 'jagd', n: 1, text: 'Hauptwachtmeister Funke auf dem Appellplatz stellen', where: 'J' }],
  hunt: { mob: 'ladenhueter', name: 'Hauptwachtmeister Funke', title: 'Sperrzone. Auch für Hauptrollen.' }, people: ['aydin', 'iwo'],
  mood: { k: 1.05, sun: { col: '#9a90e0', k: .7, dir: [5, 22, -9] }, amb: '#0f0d1a', far: [18, 40], haze: .13 },
}
export const ZONES: Record<string, ZoneDef> = { z1: Z1, z2: Z2, z3: Z3, z4: Z4 }
/** tags of side quests that count once per zone visit, never needed for the exit */
export const zoneGoals = (id: string) => ZONES[id]?.goals ?? []
