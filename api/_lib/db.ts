import { neon } from '@neondatabase/serverless'
let ready: Promise<unknown> | null = null
export function db() { const url = process.env.DATABASE_URL; if (!url) throw new Error('DATABASE_URL fehlt'); return neon(url) }
/** creates the tables once per instance */
export function init() { const sql = db(); return ready ??= (async () => { await sql`create table if not exists saves (code text primary key, data jsonb not null, updated timestamptz not null default now())`; await sql`create table if not exists scores (id bigserial primary key, ep text not null, name text not null, cls text not null, lvl int not null, quote int not null, secs int not null, at timestamptz not null default now())`; await sql`create index if not exists scores_ep on scores (ep, quote desc, secs asc)`; await sql`create table if not exists cards (id text primary key, url text not null, name text not null, ep text not null, quote int not null, at timestamptz not null default now())`; await sql`alter table scores add column if not exists own text`; await sql`alter table cards add column if not exists own text`; await sql`alter table scores add column if not exists diff int not null default 0`; await sql`alter table saves add column if not exists made timestamptz not null default now()` })().catch(e => { ready = null; throw e }) }
export const json = (d: unknown, status = 200, h: Record<string, string> = {}) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } })
/** small per-instance limiter; keys live only in memory */
const hits = new Map<string, { n: number; t: number }>()
export function limited(req: Request, kind: string, max: number, ms = 60000) { const k = kind + (req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0] ?? ''), now = Date.now(), h = hits.get(k); if (hits.size > 5000) hits.clear(); if (!h || now - h.t > ms) { hits.set(k, { n: 1, t: now }); return false } return ++h.n > max }
/** hash of the browser's own secret; null when the client sent none */
export const owner = async (s: unknown) => /^[0-9a-f]{32}$/.test(String(s ?? '')) ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tq:' + s)))].map(b => b.toString(16).padStart(2, '0')).join('') : null
const A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
export function code(n = 12) { const b = crypto.getRandomValues(new Uint8Array(n * 2)); let s = ''; for (const x of b) { if (x < 248 && s.length < n) s += A[x % 31] } while (s.length < n) s += A[crypto.getRandomValues(new Uint8Array(1))[0] % 31]; return s.match(/.{1,4}/g)!.join('-') }
export const cleanName = (s: unknown) => String(s ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 14)
export const CLS = ['brecher', 'klinge', 'resonanz', 'pyro', 'maske', 'dompteur']
export const isEp = (s: unknown) => /^a[1-6]e[1-3]$|^z[1-4]$|^nacht$/.test(String(s))
export async function body(req: Request, max: number) { const t = await req.text(); if (t.length > max) throw new RangeError('zu groß'); return JSON.parse(t) }
