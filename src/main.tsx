import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/hanken-grotesk'
import './ui/style.css'
import { render } from 'preact'
import { fatal, game, screen } from './app/session'
import { App } from './ui/screens'
import { snd } from './audio'
const $ = (id: string) => document.getElementById(id)!
render(<App />, $('ui'))
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => snd.start())
const gl = $('gl') as HTMLCanvasElement
gl.addEventListener('webglcontextlost', e => { e.preventDefault(); game.save(); fatal.value = 'Die Grafikkarte hat die Verbindung verloren.' })
if (!document.createElement('canvas').getContext('webgl2')) fatal.value = 'Dein Browser unterstützt WebGL 2 nicht. Aktuelle Versionen von Chrome, Safari, Firefox und Edge können das.'
else game.boot(gl, $('overlay') as HTMLCanvasElement).catch(e => { console.error(e); fatal.value = String(e?.message ?? e) })
addEventListener('pagehide', () => game.save()); document.addEventListener('visibilitychange', () => { if (document.hidden) { game.save(); if (screen.value === 'run' && game.live() && !game.bot) game.open('pause') } })
if (import.meta.env.DEV || location.search.includes('dbg')) { (globalThis as any).tq = game; void Promise.all([import('./app/session'), import('./sim/profile'), import('./data/items'), import('./sim/rng'), import('./data/world')]).then(([sess, prof, items, rng, world]) => { (game as any).M = { sess, prof, items, rng, world } }) }
