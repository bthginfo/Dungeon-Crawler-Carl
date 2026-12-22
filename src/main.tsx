import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/hanken-grotesk'
import './ui/style.css'
import { render } from 'preact'
import { effect } from '@preact/signals'
import { device, fatal, game, panel, screen, talk } from './app/session'
import { arrows } from './ui/panels'
import { App } from './ui/screens'
import { snd } from './audio'
const $ = (id: string) => document.getElementById(id)!
render(<App />, $('ui'))
// a tap that opened a sheet must not press what appears under the finger; keyboard focus follows the sheet
let opened = 0
effect(() => { void panel.value; void talk.value; void screen.value; opened = performance.now(); document.body.classList.toggle('touch', device.value === 'touch'); setTimeout(() => { if (device.value !== 'kbm') return; const b = document.querySelector<HTMLElement>('.talk .b.p,.sheet .b.p:not([disabled]),.sheet button,.title .b.p,.create .cl.on'); if (b && !b.closest('.hud') && document.activeElement?.closest('.sheet,.talk,input') == null) b.focus({ preventScroll: true }) }, 60) })
$('ui').addEventListener('click', e => { if (e.isTrusted && (e as PointerEvent).pointerType !== 'mouse' && e.detail > 0 && performance.now() - opened < 320 && (e.target as HTMLElement).closest('.sheet,.talk')) { e.stopPropagation(); e.preventDefault() } }, true)
addEventListener('keydown', e => { arrows(e); if (e.key !== 'Tab') return; const box = document.querySelector('.sheet,.talk'); if (!box) return; const L = [...box.querySelectorAll<HTMLElement>('button:not([disabled]),input')]; if (!L.length) return; const i = L.indexOf(document.activeElement as HTMLElement); if (i < 0 || (e.shiftKey ? i === 0 : i === L.length - 1)) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus() } })
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { snd.start(); game.skip() })
const gl = $('gl') as HTMLCanvasElement
gl.addEventListener('webglcontextlost', e => { e.preventDefault(); game.save(); fatal.value = 'Die Grafikkarte hat die Verbindung verloren.' })
if (!document.createElement('canvas').getContext('webgl2')) fatal.value = 'Dein Browser unterstützt WebGL 2 nicht. Aktuelle Versionen von Chrome, Safari, Firefox und Edge können das.'
else game.boot(gl, $('overlay') as HTMLCanvasElement).catch(e => { console.error(e); fatal.value = String(e?.message ?? e) })
addEventListener('pagehide', () => game.save()); document.addEventListener('visibilitychange', () => { if (document.hidden) { game.save(); if (screen.value === 'run' && game.live() && !game.bot) game.open('pause') } })
if (import.meta.env.DEV || location.search.includes('dbg')) { (globalThis as any).tq = game; void Promise.all([import('./app/session'), import('./sim/profile'), import('./data/items'), import('./sim/rng'), import('./data/world')]).then(([sess, prof, items, rng, world]) => { (game as any).M = { sess, prof, items, rng, world } }) }
