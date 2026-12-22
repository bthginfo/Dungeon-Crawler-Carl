/** Everything audible is synthesised here: effects, ambience and the adaptive score. */
type N = AudioNode
const MID = (n: number) => 440 * 2 ** ((n - 69) / 12)
interface Song { bpm: number; root: number; ch: number[][]; bass: number[]; lead: number[]; wave: OscillatorType; col: number }
const SONGS: Record<string, Song> = {
  hub: { bpm: 84, root: 45, ch: [[0, 7, 12, 15, 19], [-4, 3, 8, 12, 15], [-7, 5, 8, 12, 17], [-5, 2, 7, 10, 14]], bass: [0, -1, -1, 0, -1, -1, 7, -1, 0, -1, -1, -1, 5, -1, 3, -1], lead: [24, -1, -1, 19, -1, -1, 22, -1, -1, -1, 15, -1, -1, -1, -1, -1], wave: 'triangle', col: 900 },
  a1: { bpm: 112, root: 40, ch: [[0, 7, 12, 15], [0, 8, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12]], bass: [0, 0, -1, 0, 0, -1, 12, -1, 0, 0, -1, 0, 10, -1, 7, -1], lead: [24, -1, 27, -1, 31, -1, -1, 27, -1, 26, -1, -1, 22, -1, 19, -1], wave: 'sawtooth', col: 1300 },
  a2: { bpm: 120, root: 38, ch: [[0, 6, 12, 15], [1, 8, 13, 16], [0, 6, 12, 15], [-2, 4, 10, 13]], bass: [0, -1, 0, 12, 0, -1, 1, -1, 0, -1, 0, 12, 6, -1, 3, 1], lead: [24, 25, -1, 30, -1, -1, 27, -1, 24, -1, 25, -1, 18, -1, -1, -1], wave: 'square', col: 1100 },
  a3: { bpm: 100, root: 43, ch: [[0, 7, 14, 17], [-3, 4, 9, 14], [5, 9, 12, 16], [-2, 5, 10, 14]], bass: [0, -1, -1, 0, -1, 7, -1, -1, 0, -1, -1, 5, -1, 3, -1, -1], lead: [26, -1, 24, -1, 21, -1, 19, -1, -1, 17, -1, 19, -1, -1, 14, -1], wave: 'triangle', col: 1700 },
  a4: { bpm: 106, root: 42, ch: [[0, 7, 12, 16], [-3, 4, 9, 12], [-7, 5, 9, 12], [-5, 2, 7, 11]], bass: [0, -1, 0, -1, 7, -1, 0, -1, 0, -1, 0, -1, 5, -1, 4, -1], lead: [28, -1, 28, -1, 31, -1, 24, -1, 26, -1, -1, 28, -1, -1, 23, -1], wave: 'sine', col: 2200 },
  a5: { bpm: 128, root: 37, ch: [[0, 7, 12, 15], [1, 8, 13, 17], [-4, 3, 8, 12], [-2, 5, 10, 13]], bass: [0, 0, 12, 0, 0, 10, 0, 12, 0, 0, 12, 0, 1, 0, 13, 1], lead: [27, 24, -1, 31, -1, 27, -1, 24, 25, -1, 29, -1, 25, -1, 20, -1], wave: 'sawtooth', col: 1500 },
  a6: { bpm: 90, root: 41, ch: [[0, 7, 11, 14], [-3, 4, 9, 12], [2, 5, 9, 14], [-5, 2, 7, 11]], bass: [0, -1, -1, -1, 7, -1, 0, -1, -1, 0, -1, -1, 4, -1, -1, 2], lead: [23, -1, -1, 26, -1, 24, -1, -1, 19, -1, -1, 21, -1, -1, 16, -1], wave: 'triangle', col: 1150 },
}
export class Sound {
  c: AudioContext | null = null; out!: GainNode; sfx!: GainNode; mus!: GainNode; duck!: GainNode; rev!: ConvolverNode; nb!: AudioBuffer; song: Song = SONGS.hub; key = 'hub'; next = 0; step = 0; heat = 0; heatT = 0; timer = 0; vol = { m: .55, s: .8 }; last: Record<string, number> = {}; boss = false; lp!: BiquadFilterNode; amb: GainNode | null = null; muted = false
  start() {
    if (this.c) { if (this.c.state === 'suspended') void this.c.resume(); return } const c = this.c = new AudioContext({ latencyHint: 'interactive' }); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .18; this.out = c.createGain(); this.out.gain.value = .9; this.out.connect(comp).connect(c.destination)
    this.sfx = c.createGain(); this.mus = c.createGain(); this.duck = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.sfx.connect(this.out); this.duck.connect(this.lp).connect(this.mus).connect(this.out); this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.rev = c.createConvolver(); const ir = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate); for (let k = 0; k < 2; k++) { const b = ir.getChannelData(k); let lp = 0; for (let i = 0; i < b.length; i++) { const t = i / b.length; lp += ((Math.random() * 2 - 1) - lp) * (.6 - .5 * t); b[i] = lp * (1 - t) ** 3.2 } } this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .5; this.rev.connect(rg).connect(this.out); this.volume(this.vol.m, this.vol.s); this.ambience(); this.next = c.currentTime + .1; this.timer = window.setInterval(() => this.tick(), 60)
    document.addEventListener('visibilitychange', () => { if (document.hidden) void c.suspend(); else void c.resume() })
  }
  volume(m: number, s: number) { this.vol = { m, s }; if (!this.c) return; this.mus.gain.setTargetAtTime(m * m * .9, this.c.currentTime, .05); this.sfx.gain.setTargetAtTime(s * s, this.c.currentTime, .05) }
  play(k: string) { if (SONGS[k] && this.key !== k) { this.key = k; this.song = SONGS[k]; this.step = 0 } }
  muffle(on: boolean) { if (this.c) this.lp.frequency.setTargetAtTime(on ? 520 : 18000, this.c.currentTime, .15) }
  ambience() { const c = this.c!, s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; const g = this.amb = c.createGain(); g.gain.value = .11; s.connect(f).connect(g).connect(this.sfx); s.start(); const o = c.createOscillator(), og = c.createGain(); o.frequency.value = 50; o.type = 'sawtooth'; og.gain.value = .006; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 400; o.connect(bp).connect(og).connect(this.sfx); o.start() }
  // ---------- voices
  env(g: AudioParam, t: number, a: number, pk: number, d: number) { g.setValueAtTime(.0001, t); g.exponentialRampToValueAtTime(Math.max(.0002, pk), t + a); g.exponentialRampToValueAtTime(.0001, t + a + d) }
  tone(t: number, f0: number, f1: number, d: number, v: number, type: OscillatorType = 'sine', o: { a?: number; to?: N; rev?: number; q?: number; cut?: number; det?: number; pan?: number } = {}) { const c = this.c!; const os = c.createOscillator(), g = c.createGain(); os.type = type; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(Math.max(12, f1), t + d); if (o.det) os.detune.value = o.det; this.env(g.gain, t, o.a ?? .003, v, d); let n: N = os; if (o.cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, o.cut * .25), t + d); f.Q.value = o.q ?? 1; n.connect(f); n = f } n.connect(g); let e: N = g; if (o.pan) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); e = p } e.connect(o.to ?? this.sfx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; e.connect(r).connect(this.rev) } os.start(t); os.stop(t + d + (o.a ?? 0) + .05) }
  noise(t: number, d: number, v: number, f0: number, f1: number, type: BiquadFilterType = 'bandpass', o: { q?: number; to?: N; rev?: number; a?: number; pan?: number } = {}) { const c = this.c!; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = type; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); this.env(g.gain, t, o.a ?? .002, v, d); s.connect(f).connect(g); let e: N = g; if (o.pan) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); e = p } e.connect(o.to ?? this.sfx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; e.connect(r).connect(this.rev) } s.start(t, Math.random()); s.stop(t + d + .1) }
  // ---------- score: 16th-note sequencer, layers follow the fight
  tick() {
    const c = this.c!; if (c.state !== 'running') return; this.heat += (this.heatT - this.heat) * .035; const s = this.song, dt = 60 / s.bpm / 4; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; while (this.next < c.currentTime + .18) { this.beat(this.next, this.step++, s, dt); this.next += dt }
  }
  beat(t: number, i: number, s: Song, dt: number) {
    const to = this.duck, q = i % 16, bar = Math.floor(i / 16), ch = s.ch[bar % s.ch.length], r = s.root + ch[0], h = this.boss ? 1 : this.heat, hub = this.key === 'hub'
    if (q === 0) for (const [k, n] of ch.entries()) { this.tone(t, MID(s.root + 12 + n), MID(s.root + 12 + n), dt * 17, .035, s.wave === 'square' ? 'sawtooth' : s.wave, { a: dt * 3, to, cut: s.col * (.5 + h * .6), rev: .6, det: k % 2 ? 7 : -7, pan: (k - 1.5) * .35 }) }
    const b = s.bass[q]; if (b >= 0 && (h > .2 || hub || q % 4 === 0)) this.tone(t, MID(r - 12 + b), MID(r - 12 + b), dt * 1.5, hub ? .13 : .16 + h * .05, hub ? 'triangle' : 'sawtooth', { to, cut: 260 + h * 700, q: 6 })
    const l = s.lead[q]; if (l >= 0 && (hub ? bar % 2 === 0 : bar % 4 > 1 || h > .6)) this.tone(t, MID(s.root + ch[0] + l), MID(s.root + ch[0] + l), dt * (hub ? 5 : 2.2), .035 + h * .018, hub ? 'sine' : 'square', { to, cut: 1400 + h * 1800, rev: .75, pan: q % 4 < 2 ? -.35 : .35 })
    if (hub) { if (q === 0 || q === 10) this.kick(t, .3, to); if (q === 4 || q === 12) this.noise(t, .12, .05, 1800, 900, 'bandpass', { to, rev: .5 }); if (q % 2 === 0) this.noise(t, .03, .018, 8000, 7000, 'highpass', { to }); return }
    if (h > .25 && (q % 4 === 0 || (h > .7 && q === 14))) { this.kick(t, .55 + h * .2, to); this.duck.gain.cancelScheduledValues(t); this.duck.gain.setValueAtTime(.62, t); this.duck.gain.linearRampToValueAtTime(1, t + dt * 3) } if (h > .35 && (q === 4 || q === 12)) { this.noise(t, .16, .2, 2100, 1100, 'bandpass', { to, q: .7, rev: .35 }); this.tone(t, 210, 130, .1, .12, 'triangle', { to }) } if (h > .3 && q % 2 === 0 || h > .75) this.noise(t, q % 4 === 2 ? .08 : .025, q % 4 === 2 ? .05 : .03, 9000, 8000, 'highpass', { to, pan: q % 8 < 4 ? .2 : -.2 }); if (h > .55) { const n = ch[(i * 3) % ch.length]; this.tone(t, MID(s.root + 24 + n), MID(s.root + 24 + n), dt * .9, .026, 'sawtooth', { to, cut: 900 + 2200 * h * (.5 + .5 * Math.sin(i * .19)), q: 7, rev: .3, pan: Math.sin(i) * .5 }) }
    if (this.boss && q === 0 && bar % 2 === 0) this.tone(t, MID(s.root - 12), MID(s.root - 12.5), dt * 14, .13, 'sawtooth', { to, cut: 420, a: .05, rev: .6 })
  }
  kick(t: number, v: number, to: N) { this.tone(t, 150, 42, .26, v, 'sine', { to }); this.noise(t, .012, v * .3, 3000, 1500, 'highpass', { to }) }
  // ---------- effects
  fx(k: string, o: { x?: number; v?: number; e?: string } = {}) {
    const c = this.c; if (!c || c.state !== 'running') return; const now = c.currentTime, lim: Record<string, number> = { hit: .035, spark: .05, gold: .04, shot: .05, step: .12, boom: .05, slam: .08, ouch: .12, die: .05, break: .05 }; if (this.last[k] && now - this.last[k] < (lim[k] ?? .02)) return; this.last[k] = now; const t = now + .001, v = o.v ?? 1, pan = Math.max(-.8, Math.min(.8, o.x ?? 0)), R = (a: number, b: number) => a + Math.random() * (b - a), T = (f0: number, f1: number, d: number, g: number, ty: OscillatorType = 'sine', p: any = {}) => this.tone(t + (p.at ?? 0), f0, f1, d, g * v, ty, { pan, ...p }), N = (d: number, g: number, f0: number, f1: number, ty: BiquadFilterType = 'bandpass', p: any = {}) => this.noise(t + (p.at ?? 0), d, g * v, f0, f1, ty, { pan, ...p })
    switch (k) {
      case 'hit': T(R(170, 210), 60, .1, .32, 'triangle'); N(.06, .3, R(1800, 2600), 700, 'bandpass', { q: .8 }); break
      case 'heavy': T(120, 38, .24, .6); N(.13, .4, 900, 200, 'lowpass'); T(R(300, 360), 180, .3, .06, 'square', { cut: 1400, rev: .3 }); break
      case 'crit': T(150, 48, .16, .48); N(.09, .4, 3200, 1000); T(1450, 1300, .22, .06, 'triangle', { rev: .5 }); break
      case 'swing': N(.14, .16, 700, 2400, 'bandpass', { q: 1.6, a: .04 }); break
      case 'swingB': N(.26, .24, 260, 1200, 'bandpass', { q: 1.2, a: .1 }); break
      case 'shot': T(620, 220, .13, .13, 'sawtooth', { cut: 2600 }); T(1240, 500, .06, .06); break
      case 'die': T(R(180, 230), 50, .26, .2, 'sawtooth', { cut: 900 }); N(.18, .2, 1000, 250); break
      case 'ouch': T(210, 80, .2, .34, 'square', { cut: 800 }); N(.1, .3, 700, 300); break
      case 'dodge': N(.2, .2, 500, 2600, 'bandpass', { q: 1, a: .03 }); break
      case 'perfect': T(880, 1760, .3, .12, 'sine', { rev: .8 }); T(1320, 2640, .36, .08, 'sine', { rev: .8, at: .04 }); break
      case 'boom': T(110, 26, .7, .75); N(.6, .5, 1600, 90, 'lowpass', { rev: .4 }); N(.05, .4, 5000, 2000, 'highpass'); break
      case 'bigboom': T(90, 20, 1.3, .95); N(1.2, .7, 2200, 60, 'lowpass', { rev: .8 }); N(.08, .5, 5000, 2000, 'highpass'); break
      case 'slam': T(95, 34, .3, .6); N(.18, .4, 700, 160, 'lowpass', { rev: .3 }); break
      case 'shock': for (let i = 0; i < 4; i++) N(.05, .24, R(2500, 6000), R(1500, 5000), 'bandpass', { at: i * .035, q: 3 }); T(90, 60, .22, .22, 'sawtooth', { cut: 2400 }); break
      case 'sound': T(68, 36, .55, .7); T(136, 72, .4, .2, 'triangle'); N(.3, .12, 300, 120, 'lowpass'); break
      case 'frost': for (let i = 0; i < 6; i++) T(R(1800, 4200), R(1600, 3800), .3, .045, 'triangle', { at: i * .03, rev: .7 }); N(.35, .2, 6000, 2500, 'highpass'); break
      case 'fire': N(.6, .4, 500, 1400, 'lowpass', { a: .08, rev: .2 }); T(90, 50, .4, .3); break
      case 'acid': N(.4, .24, 900, 300, 'bandpass', { q: 5 }); for (let i = 0; i < 4; i++) T(R(200, 500), R(500, 900), .07, .08, 'sine', { at: i * .06 }); break
      case 'dash': N(.3, .3, 300, 1800, 'bandpass', { a: .02, q: .8 }); T(80, 140, .22, .3); break
      case 'warn': T(1100, 1100, .07, .05, 'square', { cut: 3000 }); break
      case 'gold': T(R(1900, 2300), R(2600, 3000), .09, .06, 'triangle'); T(3100, 3300, .1, .03, 'sine', { at: .03 }); break
      case 'item': T(520, 780, .14, .12, 'triangle'); T(780, 1170, .16, .1, 'triangle', { at: .08, rev: .4 }); break
      case 'legend': [0, 4, 7, 11, 14, 19].forEach((n, i) => T(MID(69 + n), MID(69 + n), .9, .1, 'triangle', { at: i * .07, rev: 1 })); T(55, 55, 1.4, .4); break
      case 'heal': [0, 5, 9].forEach((n, i) => T(MID(72 + n), MID(72 + n), .3, .09, 'sine', { at: i * .06, rev: .6 })); break
      case 'level': [0, 4, 7, 12, 16].forEach((n, i) => { T(MID(60 + n), MID(60 + n), .7, .13, 'sawtooth', { at: i * .075, cut: 3000, rev: .7 }) }); T(65, 40, .8, .5); break
      case 'chest': T(160, 90, .3, .25, 'square', { cut: 600 }); N(.3, .2, 400, 1600); [0, 7, 12, 16].forEach((n, i) => T(MID(67 + n), MID(67 + n), .5, .08, 'triangle', { at: .25 + i * .07, rev: .8 })); break
      case 'quest': [0, 7, 12].forEach((n, i) => T(MID(64 + n), MID(64 + n), .6, .12, 'triangle', { at: i * .12, rev: .8 })); break
      case 'tierup': [0, 3, 7, 10, 14].forEach((n, i) => T(MID(62 + n), MID(62 + n), .3, .09, 'square', { at: i * .05, cut: 2600, rev: .6 })); this.clap(t + .1, 1); break
      case 'clap': this.clap(t, v); break
      case 'ui': T(900, 1200, .045, .06, 'triangle'); break
      case 'open': T(420, 640, .09, .08, 'triangle'); N(.07, .05, 3000, 5000, 'highpass'); break
      case 'close': T(640, 400, .09, .07, 'triangle'); break
      case 'buy': T(1300, 1300, .06, .08, 'triangle'); T(1750, 1750, .2, .08, 'triangle', { at: .07, rev: .4 }); break
      case 'deny': T(170, 140, .12, .14, 'square', { cut: 700 }); break
      case 'anvil': T(1650, 1600, .5, .09, 'triangle', { rev: .6 }); T(2470, 2440, .35, .05, 'sine'); N(.05, .4, 4000, 2000, 'highpass'); T(140, 60, .12, .4); break
      case 'step': N(.045, .06, R(300, 520), 180, 'bandpass', { q: .9 }); break
      case 'splash': N(.09, .07, R(1500, 2200), 700, 'bandpass', { q: .8 }); break
      case 'break': N(.16, .34, 1500, 400, 'bandpass', { q: .6 }); T(R(180, 260), 90, .09, .2, 'triangle'); N(.05, .16, 4500, 3000, 'highpass', { at: .05 }); break
      case 'gate': T(70, 45, .5, .4, 'sawtooth', { cut: 500 }); N(.4, .2, 300, 90, 'lowpass', { rev: .5 }); T(520, 500, .3, .05, 'square', { cut: 1500 }); break
      case 'boss': T(49, 46, 2.4, .5, 'sawtooth', { cut: 500, a: .2, rev: 1 }); T(73.5, 69, 2.4, .3, 'sawtooth', { cut: 700, a: .2, rev: 1 }); this.kick(t, .9, this.sfx); this.kick(t + .5, .9, this.sfx); break
      case 'horn': T(247, 245, .5, .07, 'sawtooth', { cut: 900, rev: .8 }); T(311, 309, .5, .06, 'sawtooth', { cut: 900, rev: .8 }); break
      case 'wind': N(1.7, .3, 500, 1400, 'bandpass', { a: .25 }); break
      case 'train': T(330, 325, 1.1, .16, 'sawtooth', { cut: 1500, rev: .9 }); T(415, 408, 1.1, .14, 'sawtooth', { cut: 1500, rev: .9 }); N(1.2, .6, 200, 700, 'lowpass', { a: .3 }); break
      case 'dead': T(220, 55, 1.8, .3, 'sawtooth', { cut: 900, rev: 1 }); N(1.4, .2, 3000, 100, 'lowpass'); break
      case 'spawn': T(120, 420, .3, .09, 'sawtooth', { cut: 1100, a: .1 }); break
      case 'cam': T(1500, 900, .05, .035, 'square', { cut: 3500 }); break
      case 'talk': T(R(300, 380) * v, R(280, 420) * v, .05, .045 / v, 'square', { cut: 1300 }); break
      case 'static': N(.22, .1, 3000, 5000, 'highpass'); break
      case 'shield': T(300, 700, .3, .14, 'sine', { rev: .5 }); T(600, 1400, .3, .06, 'triangle'); break
      case 'offer': [0, 4, 7, 12].forEach((n, i) => T(MID(72 + n), MID(72 + n), .25, .08, 'square', { at: i * .09, cut: 2200, rev: .5 })); break
    }
  }
  clap(t: number, v: number) { for (let i = 0; i < 26 * v; i++) this.noise(t + Math.random() * .9 * Math.random() + i * .02, .02, .05 * v, 1100 + Math.random() * 900, 900, 'bandpass', { q: 1.6, pan: Math.random() * 1.6 - .8, rev: .3 }) }
}
export const snd = new Sound()
