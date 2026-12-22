// removes rows written by automated tests: names that start with ZZTest, plus save codes given as arguments
import { readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'
import { del } from '@vercel/blob'
for (const l of readFileSync('.env.local', 'utf8').split('\n')) { const m = l.match(/^([A-Z_0-9]+)="?(.*?)"?$/); if (m) process.env[m[1]] ??= m[2] }
const sql = neon(process.env.DATABASE_URL); const c = await sql`delete from cards where name like 'ZZTest%' returning url`; for (const r of c) await del(r.url)
const s = await sql`delete from scores where name like 'ZZTest%' returning id`, a = await sql`delete from saves where data->>'name' like 'ZZTest%' returning code`
console.log('gelöscht: Karten', c.length, 'Wertungen', s.length, 'Spielstände', a.length, '| übrig', (await sql`select (select count(*) from cards)::int c,(select count(*) from scores)::int s,(select count(*) from saves)::int a`)[0])
