// node tools/play.mjs <script.js> [WxH] [touch]  – drives the running game for visual checks; script gets {page, shot, sleep, ev}
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { readFileSync } from 'node:fs'
const [, , file, size = '1280x720', touch] = process.argv, [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const errs = []
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text().slice(0, 700)) }); page.on('pageerror', e => errs.push('PAGE ' + (e.stack ?? e.message).slice(0, 900)))
const sleep = ms => new Promise(r => setTimeout(r, ms)), out = process.env.OUT ?? '/tmp/claude-0/s/850643702500/scratchpad/'; const shot = async n => { await page.screenshot({ path: out + n + '.png' }); console.log('shot', n) }, ev = (f, a) => page.evaluate(f, a)
const t0 = Date.now()
try { const q = process.env.Q; if (q) await page.addInitScript(q => { if (!localStorage.getItem('tq.set')) localStorage.setItem('tq.set', JSON.stringify({ q: +q })) }, q); await page.goto(process.env.URL ?? 'http://localhost:5173/', { waitUntil: 'domcontentloaded' }); await page.waitForSelector('.title', { timeout: 90000 }).catch(() => errs.push('Titel nicht erreicht')); console.log('title after', Date.now() - t0); await new (Object.getPrototypeOf(async function () { }).constructor)('page', 'shot', 'sleep', 'ev', readFileSync(file, 'utf8'))(page, shot, sleep, ev) } catch (e) { errs.push('SCRIPT ' + e.stack); await shot('fail') }
console.log([...new Set(errs)].slice(0, 12).join('\n') || 'keine Fehler', '\ntotal', Date.now() - t0); await b.close()
