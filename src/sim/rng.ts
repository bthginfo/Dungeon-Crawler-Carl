/** Small deterministic RNG (mulberry32). */
export class Rng {
  s: number
  constructor(seed: number) { this.s = seed >>> 0 }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  range(a: number, b: number) { return a + this.next() * (b - a) }
  int(a: number, b: number) { return Math.floor(this.range(a, b + 1)) }
  chance(p: number) { return this.next() < p }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)] }
  weighted<T>(a: readonly T[], w: (t: T) => number): T { let s = 0; for (const x of a) s += w(x); let r = this.next() * s; for (const x of a) { r -= w(x); if (r <= 0) return x } return a[a.length - 1] }
  shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
}
