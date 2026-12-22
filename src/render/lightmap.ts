import * as THREE from 'three'
import type { Level, Light } from '../sim/level'
import { CELL } from '../sim/level'
/** Bakes every static lamp into a world-space map: shadowed direct light, dominant direction and two diffuse bounces. */
export function bakeLight(L: Level, res: number) {
  const px = 96 * CELL / res, N = Math.round(L.w * CELL / px), NZ = Math.round(L.h * CELL / px), A0 = N * NZ, rgb = new Float32Array(A0 * 3), fl = new Float32Array(A0), dir = new Float32Array(A0 * 4), M = L.nw / N
  const occ = new Uint8Array(A0); for (let y = 0; y < NZ; y++) for (let x = 0; x < N; x++) { let t = 0; const a = Math.floor(x * M), b = Math.floor(y * M), k = Math.max(1, Math.ceil(M)); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) t |= L.tall[(b + j) * L.nw + a + i]; occ[y * N + x] = t }
  for (const l0 of L.lights) {
    const m0 = Math.max(l0.r, l0.g, l0.b), l = { ...l0, r: l0.r * .72 + m0 * .28, g: l0.g * .72 + m0 * .28, b: l0.b * .72 + m0 * .28 }
    const R = l.rad, x0 = Math.max(0, Math.floor((l.x - R) / px)), x1 = Math.min(N - 1, Math.ceil((l.x + R) / px)), y0 = Math.max(0, Math.floor((l.z - R) / px)), y1 = Math.min(NZ - 1, Math.ceil((l.z + R) / px)), lx = l.x / px - .5, ly = l.z / px - .5
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy) * px; if (d > R) continue
      const n = Math.ceil(Math.hypot(dx, dy) * .9); let v = 1; const fade = Math.min(1, 2.2 / Math.max(l.y, .5))
      for (let i = 1; i < n; i++) { const t = i / n, X = Math.round(lx + dx * t), Y = Math.round(ly + dy * t); if (occ[Y * N + X] && (Math.hypot(X - lx, Y - ly) * px > .7)) { v *= .55 - .25 * fade; if (v < .03) { v = 0; break } } }
      if (!v) continue
      const h = Math.max(.5, l.y * .8), d2 = d * d + h * h, w = Math.max(0, 1 - (d / R) ** 4); const a = v * w * w * 5.2 / (d2 + .8), k = y * N + x, lum = (l.r + l.g + l.b) * a, q = Math.sqrt(d2)
      rgb[k * 3] += l.r * a; rgb[k * 3 + 1] += l.g * a; rgb[k * 3 + 2] += l.b * a; dir[k * 4] -= (dx * px / q) * lum; dir[k * 4 + 1] += (h / q) * lum; dir[k * 4 + 2] -= (dy * px / q) * lum; dir[k * 4 + 3] += lum; if (l0.flick) fl[k] += lum
    }
  }
  // two diffuse bounces: wide separable blur that does not cross walls much
  const blur = (src: Float32Array, r: number) => { const t = new Float32Array(src.length), o = new Float32Array(src.length); for (let p = 0; p < 2; p++) { const A = p ? t : src, B = p ? o : t, n1 = p ? NZ : N, n2 = p ? N : NZ; for (let y = 0; y < n2; y++) for (let c = 0; c < 3; c++) { let s = 0; const at = (i: number) => A[(p ? Math.min(n1 - 1, Math.max(0, i)) * N + y : y * N + Math.min(n1 - 1, Math.max(0, i))) * 3 + c]; for (let i = -r; i <= r; i++) s += at(i); for (let x = 0; x < n1; x++) { B[(p ? x * N + y : y * N + x) * 3 + c] = s / (2 * r + 1); s += at(x + r + 1) - at(x - r) } } } return o }
  const r1 = Math.round(1.3 / px), b1 = blur(blur(rgb, r1), r1), r2 = Math.round(3.4 / px), b2 = blur(b1, r2)
  const pale = L.set === 4, gain = pale ? .5 : 1, knee = pale ? 1.1 : 3.2; const half = THREE.DataUtils.toHalfFloat, O = new Uint16Array(A0 * 4), D = new Uint8Array(A0 * 4)
  for (let i = 0; i < A0; i++) {
    const e = [0, 1, 2].map(c => (rgb[i * 3 + c] * .8 + b1[i * 3 + c] * .3 + b2[i * 3 + c] * .28) * gain), m = Math.max(e[0], e[1], e[2]), s = m > knee ? (knee + (m - knee) / (1 + (m - knee) / (knee * 1.6))) / m : 1; for (let c = 0; c < 3; c++) O[i * 4 + c] = half(Math.min(40, e[c] * s)); O[i * 4 + 3] = half(Math.min(1, fl[i] / (dir[i * 4 + 3] + .05)))
    const w = dir[i * 4 + 3] + .02; D[i * 4] = (dir[i * 4] / w * .5 + .5) * 255; D[i * 4 + 1] = ((dir[i * 4 + 1] + .015) / w * .5 + .5) * 255; D[i * 4 + 2] = (dir[i * 4 + 2] / w * .5 + .5) * 255; D[i * 4 + 3] = 255
  }
  const mk = (d: any, type: THREE.TextureDataType) => { const t = new THREE.DataTexture(d, N, NZ, THREE.RGBAFormat, type); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t }
  return { lm: mk(O, THREE.HalfFloatType), ld: mk(D, THREE.UnsignedByteType), sx: 1 / (N * px), sz: 1 / (NZ * px), sample: (x: number, z: number, out: THREE.Color) => { const X = Math.min(N - 1, Math.max(0, Math.floor(x / px))), Y = Math.min(NZ - 1, Math.max(0, Math.floor(z / px))), k = (Y * N + X) * 3; return out.setRGB(rgb[k], rgb[k + 1], rgb[k + 2]) } }
}
