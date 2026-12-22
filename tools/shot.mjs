// node tools/shot.mjs out.png "query" [w h]
import { createRequire } from 'module'; const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright')
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const jobs = process.argv.slice(2).reduce((a, x, i, r) => (i % 2 ? a : [...a, [x, r[i + 1]]]), [])
await Promise.all(jobs.map(async ([out, q]) => { const [query, size] = q.split('@'); const [w, h] = (size ?? '1280x720').split('x').map(Number); const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = []; p.on('console', m => { if (m.type() === 'error' || /ERROR|WebGL|warn/i.test(m.text()) && !m.text().includes('ReadPixels')) errs.push(m.text().slice(0, 1500)) }); p.on('pageerror', e => errs.push(String(e)))
  await p.goto('http://localhost:5173/dev.html?' + query); try { await p.waitForFunction('window.done', null, { timeout: 90000 }) } catch { errs.push('timeout') } console.log(out, JSON.stringify(await p.evaluate('window.done&&{calls:done.calls,tris:done.triangles}')), errs.slice(0, 3).join('\n')); await p.screenshot({ path: out }); await p.close() }))
await b.close()
