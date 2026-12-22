import * as THREE from 'three'
import { CELL, C, type Level, type Prop } from '../sim/level'
import { ENV0, models } from './assets'
import { bakeLight } from './lightmap'
import { G, makeMaterial } from './material'
import { PAL } from '../data/decor'

class Culled { mesh: THREE.InstancedMesh; m: THREE.Matrix4[] = []; ref: (Prop | null)[] = []; constructor(geo: THREE.BufferGeometry, mat: THREE.Material, n: number, shadow: boolean) { this.mesh = new THREE.InstancedMesh(geo, mat, n); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = true }
  update(x: number, z: number, r: number) { let k = 0; for (let i = 0; i < this.m.length; i++) { const e = this.m[i].elements; if (Math.abs(e[12] - x) < r && Math.abs(e[14] - z) < r && !(this.ref[i] as any)?.gone) this.mesh.setMatrixAt(k++, this.m[i]) } this.mesh.count = k; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = k > 0 } }
export class LevelView {
  group = new THREE.Group(); inst = new Map<string, Culled>(); light: ReturnType<typeof bakeLight>; floor!: THREE.Mesh; last = new THREE.Vector2(1e9, 0); disposables: { dispose(): void }[] = []; abyss: THREE.Mesh
  special = new Map<Prop, THREE.Object3D>()
  constructor(public L: Level, public q: number) {
    const P = PAL[L.set] ?? PAL[1]; this.light = bakeLight(L, q > 1 ? 768 : 512)
    G.tqLM.value = this.light.lm; G.tqLD.value = this.light.ld; G.tqLMs.value.set(this.light.scale, this.light.scale, 0, 0); G.tqFogC.value.set(P.fog).convertSRGBToLinear().multiplyScalar(.6)
    const wallMat = makeMaterial({ wall: true, quality: q }), propMat = makeMaterial({ wall: true, quality: q }), floorMat = makeMaterial({ floor: true, quality: q }); this.disposables.push(wallMat, propMat, floorMat, this.light.lm, this.light.ld)
    this.buildFloor(floorMat); this.buildWalls(wallMat)
    const add = (m: string, mat: THREE.Matrix4, p: Prop | null, material: THREE.Material, shadow = true) => { const d = models.get(m); if (!d) return; let c = this.inst.get(m); if (!c) { c = new Culled(d.geo, material, L.props.length + L.walls.length + L.edges.length + 8, shadow); this.inst.set(m, c); this.group.add(c.mesh) } c.m.push(mat); c.ref.push(p) }
    const T = (x: number, y: number, z: number, r: number, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r), new THREE.Vector3(s, s, s))
    for (const w of L.walls) add('wall_back', T(w.x * CELL, 0, w.z * CELL, w.side === 'N' ? 0 : Math.PI / 2), null, wallMat)
    for (const e of L.edges) add('edge', T(e.x * CELL, 0, e.z * CELL, e.r), null, propMat, false)
    for (const p of L.props) { const d = models.get(p.m); if (!d || d.bones) continue; add(p.m, T(p.x, p.y, p.z, p.r, p.s), p, propMat) }
    this.abyss = this.buildAbyss(P); this.group.add(this.abyss)
  }
  buildFloor(mat: THREE.Material) {
    const { L } = this, pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], r: number[] = [], idx: number[] = []
    const layer = (c: number) => ENV0 + (c === C.Floor ? 0 : c === C.Alt ? 1 : c === C.Track ? 5 : 1)
    const solidN = (x: number, z: number) => !L.cells[z * L.w + x]
    for (let z = 0; z < L.h; z++) for (let x = 0; x < L.w; x++) {
      const c = L.cells[z * L.w + x]; if (!c) continue; const S = 2
      for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) {
        const k = pos.length / 3
        for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const u = (a + i) / S, v = (b + j) / S, X = x + u, Z = z + v; pos.push(X * CELL, 0, Z * CELL); nor.push(0, 1, 0); uv.push(X, -Z)
          let ao = 1; if (c !== C.Bridge) { if (v === 0 && solidN(x, z - 1)) ao *= .38; if (u === 0 && solidN(x - 1, z)) ao *= .38 }
          col.push(255, 255, 255, ao * 255); r.push(153, 0, 0, layer(c))
        } idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('tqC', new THREE.BufferAttribute(new Uint8Array(col), 4, true)); g.setAttribute('tqR', new THREE.BufferAttribute(new Uint8Array(r), 4, true)); g.setIndex(idx)
    this.floor = new THREE.Mesh(g, mat); this.floor.receiveShadow = true; this.floor.layers.set(1); this.group.add(this.floor); this.disposables.push(g)
  }
  buildWalls(mat: THREE.Material) {
    const { L } = this, pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], r: number[] = [], idx: number[] = [], H = 3.2, D = .035
    const quad = (p: number[][], n: number[], u: number[][], ao: number[], lay: number) => { const k = pos.length / 3; for (let i = 0; i < 4; i++) { pos.push(...p[i]); nor.push(...n); uv.push(...u[i]); col.push(255, 255, 255, ao[i] * 255); r.push(153, 0, 0, lay) } idx.push(k, k + 1, k + 2, k, k + 2, k + 3) }
    for (const w of L.walls) {
      const n = w.side === 'N', X = w.x * CELL, Z = w.z * CELL, lay = ENV0 + 2 + w.layer, a = (n ? w.x - .5 : -w.z - .5), at = (s: number, y: number) => n ? [X + s, y, Z + .01] : [X + .01, y, Z - s], N = n ? [0, 0, 1] : [1, 0, 0]
      const ys = [0, .5, H]; const aos = [.35, .95, .75]
      for (let i = 0; i < 2; i++) quad([at(-1, ys[i]), at(1, ys[i]), at(1, ys[i + 1]), at(-1, ys[i + 1])], N, [[a, ys[i] / 2], [a + 1, ys[i] / 2], [a + 1, ys[i + 1] / 2], [a, ys[i + 1] / 2]], [aos[i], aos[i], aos[i + 1], aos[i + 1]], lay)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('tqC', new THREE.BufferAttribute(new Uint8Array(col), 4, true)); g.setAttribute('tqR', new THREE.BufferAttribute(new Uint8Array(r), 4, true)); g.setIndex(idx)
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.group.add(m); this.disposables.push(g)
  }
  /** the shaft below: a dead city of lit windows far down in the haze */
  buildAbyss(P: (typeof PAL)[1]) {
    const m = new THREE.ShaderMaterial({ uniforms: { t: G.tqTime, a: { value: new THREE.Color(P.a) }, b: { value: new THREE.Color(P.b) }, f: { value: new THREE.Color(P.fog) } }, vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: `varying vec3 w; uniform float t; uniform vec3 a,b,f; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y);} 
      vec3 lay(vec2 p,float s,float k){ vec2 q=p*s; vec2 b0=floor(q/7.); float st=step(.32,h(b0+k)); vec2 c=floor(q),e=fract(q); float on=step(.8,h(c+k*3.))*st; float w=smoothstep(.3,.2,abs(e.x-.5))*smoothstep(.36,.26,abs(e.y-.5)); vec3 col=mix(mix(vec3(1.,.62,.3),b,step(.6,h(b0+4.))),a,step(.86,h(b0+9.))); return col*on*w*(.5+.5*h(c+7.))*(.85+.15*sin(t*3.+h(c)*40.)); }
      void main(){ vec2 v=w.xz; vec3 c=f*.35; vec3 d=normalize(w-cameraPosition); c+=lay(v,2.6,1.)*.6; c+=lay(v+d.xz*9.,1.9,5.)*.3; c+=lay(v+d.xz*22.,1.3,9.)*.14; float tr=pow(.5+.5*sin(v.x*.11+t*.05),20.)*smoothstep(.9,1.,h(vec2(floor(v.x*1.5),floor(v.y*.35-t*6.)))); c+=a*tr*.8; gl_FragColor=vec4(c*.55,1.); }` })
    const g = new THREE.PlaneGeometry(500, 500); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.set(this.L.w, -26, this.L.h); o.renderOrder = -10; this.disposables.push(g, m); return o
  }
  update(x: number, z: number, force = false) { if (!force && Math.hypot(this.last.x - x, this.last.y - z) < 3) return; this.last.set(x, z); const r = this.q > 1 ? 26 : 21; for (const c of this.inst.values()) c.update(x, z, r) }
  hide(p: Prop) { (p as any).gone = true; this.inst.get(p.m)?.update(this.last.x, this.last.y, this.q > 1 ? 26 : 21) }
  dispose() { for (const c of this.inst.values()) c.mesh.dispose(); for (const d of this.disposables) d.dispose(); this.group.removeFromParent() }
}
