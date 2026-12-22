import * as THREE from 'three'
import { models } from './assets'
import { makeMaterial, type TqMat } from './material'
export type Pose = Record<string, [number, number, number]>
const E = new THREE.Euler(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3()
/** Skinned character with world-aligned rest pose. Poses are plain {bone:[x,y,z]} euler maps, blended procedurally. */
export class Actor {
  root = new THREE.Group(); mesh: THREE.SkinnedMesh; bones: Record<string, THREE.Bone> = {}; mat: TqMat; rest: Record<string, THREE.Vector3> = {}; cur: Record<string, THREE.Quaternion> = {}; sway: Record<string, { v: THREE.Vector2; p: THREE.Vector2 }> = {}
  sock: Record<string, THREE.Object3D> = {}; prev = new THREE.Vector3(); prevYaw = 0
  constructor(public model: string, q: number, o: { ghost?: boolean } = {}) {
    const d = models.get(model); if (!d) throw new Error('Modell fehlt: ' + model)
    this.mat = makeMaterial({ creature: true, quality: q, ghost: o.ghost }); const list: THREE.Bone[] = []
    for (const [n, p, pos] of d.bones ?? [['root', -1, [0, 0, 0]] as [string, number, [number, number, number]]]) { const b = new THREE.Bone(); b.name = n; const par = p >= 0 ? d.bones![p][2] : [0, 0, 0]; b.position.set(pos[0] - par[0], pos[1] - par[1], pos[2] - par[2]); if (p >= 0) list[p].add(b); list.push(b); this.bones[n] = b; this.rest[n] = b.position.clone(); this.cur[n] = new THREE.Quaternion() }
    if (!d.geo.hasAttribute('skinIndex')) { const n = d.geo.attributes.position.count, w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) w[i * 4] = 255; d.geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); d.geo.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)) } this.mesh = new THREE.SkinnedMesh(d.geo, this.mat); this.mesh.add(list[0]); this.mesh.bind(new THREE.Skeleton(list)); this.mesh.castShadow = !o.ghost; this.mesh.receiveShadow = !o.ghost; this.mesh.frustumCulled = false; this.root.add(this.mesh)
    for (const k in d.sock ?? {}) { const [bi, p] = d.sock![k]; const s = new THREE.Object3D(), bp = d.bones![bi][2]; s.position.set(p[0] - bp[0], p[1] - bp[1], p[2] - bp[2]); list[bi].add(s); this.sock[k] = s }
    for (const k in this.bones) if (/^(tail|scarf|coat)/.test(k)) this.sway[k] = { v: new THREE.Vector2(), p: new THREE.Vector2() }
  }
  attach(sock: string, model: string, rot: [number, number, number] = [0, 0, 0], scale = 1) { const d = models.get(model); if (!d || !this.sock[sock]) return null; const m = new THREE.Mesh(d.geo, this.mat); m.castShadow = true; m.renderOrder = this.mesh.renderOrder; m.rotation.set(...rot); m.scale.setScalar(scale); this.sock[sock].clear(); this.sock[sock].add(m); return m }
  ghost: THREE.SkinnedMesh | null = null
  /** flat silhouette where something stands in front; drawn after the world and before the figure itself */
  xray(col: string) {
    const m = new THREE.MeshBasicMaterial({ color: col, opacity: .42, depthWrite: false, depthFunc: THREE.GreaterDepth, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false })
    // measured half a metre closer, so soles in the floor and the figure's own weapon never count as cover
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 nearer = projectionMatrix * (mvPosition + vec4(0., 0., .5, 0.)); gl_Position.z = nearer.z / nearer.w * gl_Position.w;') }
    const g = this.ghost = new THREE.SkinnedMesh(this.mesh.geometry, m); g.bind(this.mesh.skeleton, this.mesh.bindMatrix); g.frustumCulled = false; g.renderOrder = 1; g.layers.set(1); this.mesh.renderOrder = 2; this.root.add(g)
  }
  /** blend towards pose with rate k (0..1) */
  pose(p: Pose, k: number, y = 0, x = 0) {
    for (const n in this.bones) { if (this.sway[n]) continue; const r = p[n]; E.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, 'YXZ'); this.cur[n].slerp(Q.setFromEuler(E), k); this.bones[n].quaternion.copy(this.cur[n]) }
    const h = this.bones.hips ?? this.bones.body; if (h) { const r = this.rest[h.name]; h.position.y += (r.y + y - h.position.y) * Math.max(k, .4); h.position.z += (r.z + x - h.position.z) * Math.max(k, .4) }
  }
  /** spring-driven cloth/hair bones reacting to velocity and turning */
  physics(dt: number, moving = 0) {
    const yaw = this.root.rotation.y; V.copy(this.root.position).sub(this.prev).divideScalar(Math.max(dt, .001)); if (V.length() > 30) V.set(0, 0, 0); this.prev.copy(this.root.position); let dy = yaw - this.prevYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)) / Math.max(dt, .001); this.prevYaw = yaw
    const c = Math.cos(yaw), s = Math.sin(yaw), fwd = V.x * s + V.z * c, side = V.x * c - V.z * s, t = performance.now() / 1000
    for (const n in this.sway) { const w = this.sway[n], tail = n.startsWith('tail'), stiff = tail ? 60 : 85; const tx = THREE.MathUtils.clamp(fwd * (n === 'coatB' ? .13 : tail ? .07 : .1), -.35, 1.15) + Math.sin(t * 9 + n.length) * .05 * Math.min(1, Math.abs(fwd) / 4) + Math.sin(t * 1.4 + n.length) * .015, tz = THREE.MathUtils.clamp(-side * .06 - dy * .035, -.6, .6) + (n === 'coatL' ? .03 + Math.abs(fwd) * .015 : n === 'coatR' ? -.03 - Math.abs(fwd) * .015 : 0)
      w.v.x += ((tx - w.p.x) * stiff - w.v.x * 8) * dt; w.v.y += ((tz - w.p.y) * stiff - w.v.y * 8) * dt; w.p.addScaledVector(w.v, dt); if (!isFinite(w.p.x + w.p.y)) { w.p.set(0, 0); w.v.set(0, 0) } E.set(w.p.x, 0, w.p.y); this.bones[n].quaternion.setFromEuler(E) }
  }
  dispose() { (this.ghost?.material as THREE.Material | undefined)?.dispose(); this.root.removeFromParent(); this.mat.dispose(); this.mesh.skeleton.dispose() }
}
