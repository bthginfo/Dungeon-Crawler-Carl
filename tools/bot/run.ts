// npm run bot -- [runs] [maxEpisode] : plays the campaign headless with synthetic players and prints balance data
import { EPISODES } from '../../src/data/world'
import { Bot, autoGear } from '../../src/sim/bot'
import { Sim } from '../../src/sim/game'
import { newProfile } from '../../src/sim/profile'
import type { Cls } from '../../src/data/skills'
const runs = +(process.argv[2] ?? 2), max = +(process.argv[3] ?? 3), only = process.argv[4]
const PL = [['Anfänger', .25], ['Mittel', .6], ['Profi', .95]] as const
for (const cls of ['brecher', 'klinge', 'resonanz'] as Cls[]) for (const [name, skill] of PL) {
  if (only && only !== cls) continue
  const agg = EPISODES.slice(0, max).map(() => ({ n: 0, win: 0, t: 0, dth: 0, lvl: 0, q: 0, falls: 0, slams: 0, pots: 0, stuck: 0, kills: 0, dps: 0, hurt: 0, bt: 0 }))
  for (let r = 0; r < runs; r++) { const p = newProfile(cls, 'bot', 7 + r); for (let e = 0; e < max; e++) { const A = agg[e]; A.n++; for (let tr = 0; tr < 5; tr++) { const s = new Sim({ profile: p, ep: EPISODES[e], seed: 100 * r + e * 17 + tr * 3 + 5 }), b = new Bot(s, skill, r % 3); let n = 0, bs = 0; const lim = 60 * 60 * 14; while (!s.done && n++ < lim) { s.step(1 / 60, b.think(1 / 60)); for (const v of s.ev) { if (v.t === 'slam') A.slams++; if (v.t === 'potion') A.pots++; if (v.t === 'boss') bs = s.time; if (v.t === 'bossdown') A.bt += s.time - bs } s.ev.length = 0 } autoGear(p, s.loot, r % 3); A.falls += s.falls; A.hurt += s.dmgTaken / s.S.maxHp; A.kills += s.kills; if (n >= lim) { A.stuck++; if (process.env.DBG) console.log('STUCK', cls, EPISODES[e].id, 'seed', 100 * r + e * 17 + tr * 3 + 5, b.goal, s.P.x.toFixed(1), s.P.z.toFixed(1), 'rooms', s.roomSt.join(''), 'alive', s.mobs.filter(m => s.alive(m)).map(m => m.d.id + ':' + m.st).join().slice(0, 200)) } if (s.won) { A.win++; A.t += s.time; A.q += s.tierMax; A.lvl += p.lvl; break } A.dth++; p.flags['f:' + EPISODES[e].id] = (p.flags['f:' + EPISODES[e].id] ?? 0) + 1; } } }
  console.log(`\n${cls} / ${name}`); agg.forEach((a, i) => console.log(`  ${EPISODES[i].id} ziel L${EPISODES[i].lvl}  sieg ${a.win}/${a.n}  tode ${(a.dth / a.n).toFixed(1)}  zeit ${(a.t / Math.max(1, a.win) / 60).toFixed(1)}min  lvl ${(a.lvl / Math.max(1, a.win)).toFixed(1)}  quote ${(a.q / Math.max(1, a.win)).toFixed(1)}  kills ${(a.kills / a.n).toFixed(0)}  schacht ${(a.falls / a.n).toFixed(1)}  wand ${(a.slams / a.n).toFixed(1)}  tränke ${(a.pots / a.n).toFixed(1)}  schaden ${(a.hurt / a.n).toFixed(1)}x  boss ${(a.bt / a.n).toFixed(0)}s  fest ${a.stuck}`))
}
