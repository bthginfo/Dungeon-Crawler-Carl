import * as THREE from 'three'
export interface ModelDef { name: string; geo: THREE.BufferGeometry; bones?: [string, number, [number, number, number]][]; sock?: Record<string, [number, [number, number, number]]>; lo: number[]; hi: number[] }
export const models = new Map<string, ModelDef>(); const packs = new Map<string, Promise<void>>()
declare const __ASSETS__: string
/** content hash of all packs, so new code never meets old models from a cache */
const BASE = '/assets/', VER = '?v=' + __ASSETS__
async function gunzip(r: Response) { const b = await r.arrayBuffer(); const u = new Uint8Array(b); if (u[0] !== 0x1f) return b; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() }
export function loadPack(name: string): Promise<void> {
  if (!packs.has(name)) packs.set(name, (async () => {
    const res = await fetch(`${BASE}${name}.tq${VER}`); if (!res.ok) throw new Error(`Paket ${name}: ${res.status}`)
    const buf = await gunzip(res), n = new DataView(buf).getUint32(0, true), hd = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n
    for (const k in hd) {
      const h = hd[k], nv = h.nv, q = new Int16Array(buf, o + h.p, nv * 4), P = new Float32Array(nv * 3)
      for (let i = 0; i < nv; i++) for (let a = 0; a < 3; a++) P[i * 3 + a] = (q[i * 4 + a] / 32767) * h.e + h.c[a]
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o + h.n, nv * 4), 4, true))
      g.setAttribute('tqC', new THREE.BufferAttribute(new Uint8Array(buf, o + h.col, nv * 4), 4, true)); g.setAttribute('tqR', new THREE.BufferAttribute(new Uint8Array(buf, o + h.r, nv * 4), 4, true))
      g.setAttribute('uv', new THREE.Float16BufferAttribute(new Uint16Array(buf, o + h.uv, nv * 2) as any, 2)); g.setIndex(new THREE.BufferAttribute(nv < 65536 ? new Uint16Array(buf, o + h.i, h.ni) : new Uint32Array(buf, o + h.i, h.ni), 1))
      if (h.s !== undefined) { const s = new Uint8Array(buf, o + h.s, nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { si[i * 4] = s[i * 4]; si[i * 4 + 1] = s[i * 4 + 1]; sw[i * 4] = s[i * 4 + 2]; sw[i * 4 + 1] = s[i * 4 + 3] } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)) }
      g.computeBoundingSphere(); models.set(k, { name: k, geo: g, bones: h.bones, sock: h.sock, lo: h.lo, hi: h.hi })
    }
  })())
  return packs.get(name)!
}
export const GENERIC = ['plain', 'fabric', 'leather', 'metal', 'paint', 'hexmesh', 'skin', 'concrete', 'rust', 'wood', 'panel', 'carbon', 'rubber']
export const SET_LAYERS: Record<number, string[]> = Object.fromEntries([1, 2, 3, 4, 5, 6].map(k => [k, ['floor', 'plate', 'wall', 'conc', 'pipes', 'track'].map(n => `s${k}_${n}`)]))
const S = (...a: [number, string][]) => a.map(([k, n]) => `s${k}_${n}`)
SET_LAYERS[7] = S([7, 'floor'], [7, 'plate'], [7, 'wall'], [7, 'conc'], [7, 'pipes'], [7, 'track']); SET_LAYERS[8] = S([8, 'floor'], [7, 'plate'], [8, 'wall'], [8, 'wall'], [8, 'pipes'], [7, 'track'])
SET_LAYERS[9] = S([9, 'floor'], [9, 'plate'], [7, 'wall'], [7, 'conc'], [7, 'pipes'], [9, 'track']); SET_LAYERS[10] = S([10, 'floor'], [5, 'plate'], [10, 'wall'], [10, 'wall'], [7, 'pipes'], [8, 'floor'])
export const ENV0 = 16, NLAYERS = 22
async function img(url: string) { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }) }
/** Two texture arrays: (albedo, metal) and (nx, ny, rough, ao). */
export class MaterialLibrary {
  c: THREE.DataArrayTexture; s: THREE.DataArrayTexture; loaded: string[] = []
  constructor(public size: number, aniso: number) {
    const mk = (srgb: boolean) => { const t = new THREE.DataArrayTexture(new Uint8Array(size * size * 4 * NLAYERS), size, size, NLAYERS); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }
    this.c = mk(true); this.s = mk(false)
  }
  async put(i: number, name: string) {
    if (this.loaded[i] === name) return; const N = this.size
    const [a, b] = await Promise.all([img(`${BASE}mat/${name}_c.webp${VER}`), img(`${BASE}mat/${name}_s.webp${VER}`)])
    const cv = new OffscreenCanvas(N * 2, N * 3), g = cv.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'
    g.drawImage(b, 0, 0, N * 2, N * 3); const S = g.getImageData(0, 0, N * 2, N * 3).data; g.drawImage(a, 0, 0, N, N); const A = g.getImageData(0, 0, N, N).data
    const C = this.c.image.data as Uint8Array, D = this.s.image.data as Uint8Array, W = N * 2, off = i * N * N * 4
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4, o = off + ((N - 1 - y) * N + x) * 4; C[o] = A[k]; C[o + 1] = A[k + 1]; C[o + 2] = A[k + 2]; C[o + 3] = S[((y + 2 * N) * W + x) * 4]; D[o] = S[(y * W + x) * 4]; D[o + 1] = S[(y * W + x + N) * 4]; D[o + 2] = S[((y + N) * W + x) * 4]; D[o + 3] = S[((y + N) * W + x + N) * 4] }
    this.loaded[i] = name; this.c.needsUpdate = this.s.needsUpdate = true
  }
  async generic() { await Promise.all(GENERIC.map((n, i) => this.put(i, n))) }
  async set(k: number) { await Promise.all((SET_LAYERS[k] ?? SET_LAYERS[1]).map((n, i) => this.put(ENV0 + i, n))) }
}
