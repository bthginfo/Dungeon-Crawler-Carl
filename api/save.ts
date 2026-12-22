import { del } from '@vercel/blob'
import { body, CLS, code, db, init, json, limited, owner } from './_lib/db.js'
const CODE = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/
export async function GET(req: Request) {
  if (limited(req, 'load', 20)) return json({ error: 'Zu viele Versuche' }, 429); let c = (new URL(req.url).searchParams.get('code') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''); c = c.match(/.{1,4}/g)?.join('-') ?? ''; if (!CODE.test(c)) return json({ error: 'Code unbekannt' }, 404)
  try { await init(); const r = await db()`select data from saves where code = ${c}`; return r.length ? json({ code: c, data: r[0].data }) : json({ error: 'Code unbekannt' }, 404) } catch (e) { console.error(e); return json({ error: 'Speicher nicht erreichbar' }, 503) }
}
export async function POST(req: Request) {
  if (limited(req, 'save', 30)) return json({ error: 'Zu viele Anfragen' }, 429); let b: any; try { b = await body(req, 40_000) } catch { return json({ error: 'Ungültige Daten' }, 400) }
  const d = b?.data; if (!d || d.v !== 1 || !CLS.includes(d.cls) || typeof d.lvl !== 'number' || !Array.isArray(d.bag)) return json({ error: 'Ungültiger Spielstand' }, 400)
  try { await init(); const sql = db(); const c = typeof b.code === 'string' && CODE.test(b.code) ? b.code : null; if (c) { const r = await sql`update saves set data = ${JSON.stringify(d)}::jsonb, updated = now() where code = ${c} returning code`; if (r.length) return json({ code: c }) } const day = await sql`select count(*)::int as n from saves where made > now() - interval '1 day'`; if (day[0].n >= 1500) return json({ error: 'Tageslimit erreicht' }, 429); await sql`delete from saves where updated < now() - interval '18 months'`; const n = code(); await sql`insert into saves (code, data) values (${n}, ${JSON.stringify(d)}::jsonb)`; return json({ code: n }, 201) } catch (e) { console.error(e); return json({ error: 'Speicher nicht erreichbar' }, 503) }
}

/** deletes the cloud save with these codes plus all scores and cards uploaded with the browser's secret */
export async function DELETE(req: Request) {
  if (limited(req, 'del', 10)) return json({ error: 'Zu viele Anfragen' }, 429); let b: any; try { b = await body(req, 1000) } catch { return json({ error: 'Ungültige Daten' }, 400) }
  try {
    await init(); const sql = db(), o = await owner(b?.own); let n = 0
    for (const c of (Array.isArray(b?.codes) ? b.codes : []).slice(0, 3)) if (typeof c === 'string' && CODE.test(c)) n += (await sql`delete from saves where code = ${c} returning code`).length
    if (o) { const c = await sql`select id, url from cards where own = ${o}`; for (const x of c) { await del(x.url as string); await sql`delete from cards where id = ${x.id}` } n += c.length; n += (await sql`delete from scores where own = ${o} returning id`).length }
    return json({ n })
  } catch (e) { console.error(e); return json({ error: 'Löschen hat nicht geklappt' }, 503) }
}
