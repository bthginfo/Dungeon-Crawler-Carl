import * as THREE from 'three'
import { CELL, C, type Level, type Prop } from '../sim/level'
import { ENV0, models } from './assets'
import { bakeLight } from './lightmap'
import { G, makeMaterial } from './material'
import { PAL } from '../data/decor'

class Culled { mesh: THREE.InstancedMesh; m: THREE.Matrix4[] = []; ref: (Prop | null)[] = []; constructor(geo: THREE.BufferGeometry, mat: THREE.Material, n: number, shadow: boolean) { this.mesh = new THREE.InstancedMesh(geo, mat, n); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = true }
  update(x: number, z: number, r: number) { let k = 0; for (let i = 0; i < this.m.length; i++) { const e = this.m[i].elements; if (Math.abs(e[12] - x) < r && Math.abs(e[14] - z) < r && !(this.ref[i] as any)?.gone) this.mesh.setMatrixAt(k++, this.m[i]) } this.mesh.count = k; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = k > 0 } }
export class LevelView {
  group = new THREE.Group(); inst = new Map<string, Culled>(); light: ReturnType<typeof bakeLight>; floor!: THREE.Mesh; last = new THREE.Vector2(1e9, 0); disposables: { dispose(): void }[] = []; abyss: THREE.Object3D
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
      const c = L.cells[z * L.w + x]; if (!c) continue; const S = 2, hs = (Math.imul(x + 11, 73856093) ^ Math.imul(z + 7, 19349663)) >>> 3, rt = c === C.Floor || c === C.Alt ? hs & 7 : 0
      for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) {
        const k = pos.length / 3
        for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const u = (a + i) / S, v = (b + j) / S, X = x + u, Z = z + v; pos.push(X * CELL, 0, Z * CELL); nor.push(0, 1, 0); { let p = u - .5, q = v - .5; if (rt & 4) p = -p; for (let n = rt & 3; n > 0; n--) [p, q] = [-q, p]; uv.push(x + p + .5, -(z + q + .5)) }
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
  /** the shaft below: a drowned city, real towers with lit facades, far down in the haze */
  buildAbyss(P: (typeof PAL)[1]) {
    const W = this.L.w * CELL, H = this.L.h * CELL, B: number[][] = [], R = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }, G0 = 9.5
    for (let z = -44; z < H + 44; z += G0) for (let x = -44; x < W + 44; x += G0) { const r = R(x, z); if (r < .16) continue; const w = 4 + R(z, x) * 3.4, d = 4 + R(x + 3, z) * 3.4, top = -9 - R(x, z + 5) ** 1.6 * 34; B.push([x + (R(x, z + 9) - .5) * 2, z + (R(x + 9, z) - .5) * 2, w, d, top]); if (r > .72) B.push([x, z, w * .5, d * .55, top + 2.5 + r * 4 - 1.5 > -7 ? -7.2 : top + 2.5 + r * 2]) }
    const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, -.5, 0); const m = new THREE.ShaderMaterial({ uniforms: { t: G.tqTime, a: { value: new THREE.Color(P.a) }, b: { value: new THREE.Color(P.b) }, f: { value: new THREE.Color(P.fog) } }, vertexShader: 'varying vec3 w,n; varying float s,tp; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y);} void main(){ vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); w=q.xyz; n=normal; vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); s=h(o.xz*.37); tp=o.y; gl_Position=projectionMatrix*viewMatrix*q; }',
      fragmentShader: `varying vec3 w,n; varying float s,tp; uniform float t; uniform vec3 a,b,f; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y);}
      void main(){ float dp=smoothstep(-6.,-46.,w.y); vec3 c; if(abs(n.y)>.5){ vec2 q=w.xz*1.3; float e=h(floor(q)+s*9.); c=vec3(.012,.016,.021)*(.6+.8*e); float bk=smoothstep(.16,.05,length(fract(w.xz*.21+s)-.5)); c+=vec3(1.6,.06,.03)*bk*step(.62,s)*(.5+.5*sin(t*2.+s*30.)); }
        else { float u=(abs(n.x)>.5?w.z:w.x); vec2 q=vec2(u*1.35,w.y*1.15); vec2 i=floor(q),e=fract(q); float fl=step(.28,h(vec2(i.y,s*71.))); float on=step(mix(.9,.55,s*s),h(i+s*37.))*fl; float wi=smoothstep(.12,.2,e.x)*smoothstep(.88,.8,e.x)*smoothstep(.25,.34,e.y)*smoothstep(.85,.76,e.y); vec3 k=mix(vec3(1.,.72,.42),vec3(.62,.82,1.),step(.62,h(i.yy+s*5.))); c=vec3(.011,.015,.02)*(.7+.5*abs(n.x))+k*on*wi*(.16+.5*h(i+7.));
          float st=step(.8,s)*smoothstep(.09,.03,abs(fract(u*.24+s)-.5)); c+=mix(a,b,step(.9,s))*st*.55; }
        vec3 gl=mix(f*.5,mix(a,b,.55)*.05+f*.7,smoothstep(-20.,-52.,w.y)); c=mix(c,gl,clamp(dp*1.02,0.,.985)); gl_FragColor=vec4(c,1.); }` })
    const o = new THREE.InstancedMesh(g, m, B.length), M = new THREE.Matrix4(); B.forEach((q, i) => { M.makeScale(q[2], 60, q[3]); M.setPosition(q[0], q[4], q[1]); o.setMatrixAt(i, M) }); o.frustumCulled = false; o.renderOrder = -10; this.disposables.push(g, m, { dispose: () => o.dispose() })
    const pg = new THREE.PlaneGeometry(700, 700); pg.rotateX(-Math.PI / 2); const fc = new THREE.Color(P.fog).multiplyScalar(.7).lerp(new THREE.Color(P.a).lerp(new THREE.Color(P.b), .55), .045), pm = new THREE.MeshBasicMaterial({ color: fc }); const pl = new THREE.Mesh(pg, pm); pl.position.set(W / 2, -52, H / 2); pl.renderOrder = -11; this.disposables.push(pg, pm); const G1 = new THREE.Group(); G1.add(o, pl); return G1
  }
  update(x: number, z: number, force = false) { if (!force && Math.hypot(this.last.x - x, this.last.y - z) < 3) return; this.last.set(x, z); const r = this.q > 1 ? 26 : 21; for (const c of this.inst.values()) c.update(x, z, r) }
  hide(p: Prop) { (p as any).gone = true; this.inst.get(p.m)?.update(this.last.x, this.last.y, this.q > 1 ? 26 : 21) }
  dispose() { for (const c of this.inst.values()) c.mesh.dispose(); for (const d of this.disposables) d.dispose(); this.group.removeFromParent() }
}
