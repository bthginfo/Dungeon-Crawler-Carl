import { body, CLS, code, db, init, json, limited } from './_lib/db.js'
const CODE = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/
export async function GET(req: Request) {
  if (limited(req, 'load', 20)) return json({ error: 'Zu viele Versuche' }, 429); let c = (new URL(req.url).searchParams.get('code') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''); c = c.match(/.{1,4}/g)?.join('-') ?? ''; if (!CODE.test(c)) return json({ error: 'Code unbekannt' }, 404)
  try { await init(); const r = await db()`select data from saves where code = ${c}`; return r.length ? json({ code: c, data: r[0].data }) : json({ error: 'Code unbekannt' }, 404) } catch (e) { console.error(e); return json({ error: 'Speicher nicht erreichbar' }, 503) }
}
export async function POST(req: Request) {
  if (limited(req, 'save', 30)) return json({ error: 'Zu viele Anfragen' }, 429); let b: any; try { b = await body(req, 120_000) } catch { return json({ error: 'Ungültige Daten' }, 400) }
  const d = b?.data; if (!d || d.v !== 1 || !CLS.includes(d.cls) || typeof d.lvl !== 'number' || !Array.isArray(d.bag)) return json({ error: 'Ungültiger Spielstand' }, 400)
  try { await init(); const sql = db(); const c = typeof b.code === 'string' && CODE.test(b.code) ? b.code : null; if (c) { const r = await sql`update saves set data = ${JSON.stringify(d)}::jsonb, updated = now() where code = ${c} returning code`; if (r.length) return json({ code: c }) } const n = code(); await sql`insert into saves (code, data) values (${n}, ${JSON.stringify(d)}::jsonb)`; return json({ code: n }, 201) } catch (e) { console.error(e); return json({ error: 'Speicher nicht erreichbar' }, 503) }
}
