import type { Elem } from '../data/skills'
import type { EnemyDef, Move } from '../data/enemies'
import type { Item } from '../data/items'
import type { Boon } from '../data/boons'
import type { Prop } from './level'
export interface Mob {
  /** stands still and takes it: the figures of the casting */
  dummy?: boolean
  /** damage is nearly blocked until this time, used while a boss changes phase */
  guard?: number
  id: number; d: EnemyDef; x: number; z: number; vx: number; vz: number; face: number; r: number; hp: number; max: number; dmg: number; st: 'sleep' | 'spawn' | 'chase' | 'wind' | 'act' | 'rec' | 'stun' | 'fall' | 'dead'; t: number; mv: Move | null; mi: number; cds: number[]; gcd: number; room: number; aff?: string; affT: number; mini?: number
  burn: number; burnD: number; pois: number; poisD: number; bleed: number; bleedD: number; shock: number; chill: number; chillK: number; frz: number; acid: number; dot: number; ax: number; az: number; hitIds: number; phase: number; walk: number; spd: number; ph: number; shield: number; mark: number; tauntT: number; y: number; vy: number; lastHit: number; wall?: number; blind: number; slamT: number; add?: boolean; strafe: number; hx?: number; hz?: number; wx?: number; wz?: number; wt?: number; name?: string; title?: string; tag?: string; stk?: number; sx?: number; sz?: number; nof?: number; fl?: number; jam?: number
}
export interface Proj { id: number; x: number; z: number; y: number; vx: number; vz: number; r: number; dmg: number; mob: boolean; life: number; pierce: number; elem: Elem; hit: Set<number>; kind: string; slow?: number; knock: number; split?: number; src: string; home?: number; blast?: number }
export interface Zone { id: number; x: number; z: number; r: number; t: number; dur: number; tick: number; acc: number; dmg: number; mob: boolean; elem: Elem; slow: number; src: string; seek?: number }
export interface Tele { id: number; shape: 'circle' | 'rect' | 'cone'; x: number; z: number; r: number; w: number; rot: number; arc: number; t: number; dur: number; mob: boolean; own: number; elem: Elem; fire: () => void; kind?: string; follow?: number }
export interface Drop { id: number; kind: 'gold' | 'item' | 'heal' | 'scrap' | 'core' | 'quest'; x: number; z: number; tx: number; tz: number; t: number; amt: number; item?: Item; tag?: string }
export interface Minion { id: number; /** animals and doubles that fight along */ model?: string; perm?: boolean; vx?: number; spd?: number; ph?: number; bite?: number; lost?: number; tgt?: number; knock?: number; own?: string; elem?: Elem; free?: boolean; kind: 'turret' | 'buoy' | 'decoy' | 'batterie' | 'mine' | 'pet'; x: number; z: number; t: number; dur: number; acc: number; face: number; dmg: number; tick: number; range: number; r: number; v?: number }
export interface Break { p: Prop; hp: number; id: number; boom: Elem | null; gone: boolean }
export interface Poi { no?: number; id: number; type: string; x: number; z: number; r: number; room: number; tag?: string; used: boolean; hold: number; offer?: Boon[] }
export interface Input { mx: number; mz: number; aim: number | null; ax: number; az: number; atk: boolean; dodge: boolean; sk: boolean[]; ult: boolean; pot: boolean; use: boolean }
export const noInput = (): Input => ({ mx: 0, mz: 0, aim: null, ax: 0, az: 0, atk: false, dodge: false, sk: [false, false, false, false], ult: false, pot: false, use: false })
export type Ev = { t: string;[k: string]: any }
export interface Challenge { id: string; text: string; need: number; have: number; t: number; dur: number; gold: number }
