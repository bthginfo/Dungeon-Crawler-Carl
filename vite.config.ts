import { readFileSync, existsSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
/** serves /api/* locally with the same handlers Vercel runs */
const api = (): Plugin => ({ name: 'api', configureServer(s) {
  if (existsSync('.env.local')) for (const l of readFileSync('.env.local', 'utf8').split('\n')) { const m = l.match(/^([A-Z_0-9]+)="?(.*?)"?$/); if (m) process.env[m[1]] ??= m[2] }
  s.middlewares.use(async (q, r, next) => { let u = q.url ?? ''; const k = u.match(/^\/k\/([a-z0-9]+)/); if (k) u = '/api/card?id=' + k[1]; const m = u.match(/^\/api\/(\w+)/); if (!m) return next(); try { const mod = await s.ssrLoadModule(`/api/${m[1]}.ts`), ch: Buffer[] = []; for await (const c of q) ch.push(c as Buffer); const h = mod[q.method ?? 'GET']; if (!h) { r.statusCode = 405; return r.end() } const x: Response = await h(new Request('http://localhost:5173' + u, { method: q.method, headers: q.headers as any, body: ch.length ? Buffer.concat(ch) : undefined })); r.statusCode = x.status; x.headers.forEach((v, n) => r.setHeader(n, v)); r.end(Buffer.from(await x.arrayBuffer())) } catch (e) { console.error(e); r.statusCode = 500; r.end() } }) } })
export default defineConfig({ plugins: [api()], oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } } as any, build: { target: 'es2022', chunkSizeWarningLimit: 2500 }, server: { host: true, port: 5173 } })
