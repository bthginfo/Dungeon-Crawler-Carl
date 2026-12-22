/** Cosmetic rigid-body world (Rapier): ragdolls, splintering props, shell casings, coins. Never influences the simulation. */
import type RAPIER from '@dimforge/rapier3d-compat'
import * as THREE from 'three'
import { CELL, type Level } from '../sim/level'
import type { Actor } from './actor'
import { models } from './assets'
type R = typeof RAPIER
let lib: R | null = null
export const loadPhysics = async () => { const m = await import('@dimforge/rapier3d-compat'); const r = (m as any).default ?? m; await r.init(); lib = r as R }
const BONES: Record<string, [string | null, number, number]> = { hips: [null, .13, .1], spine: ['hips', .13, .1], chest: ['spine', .16, .13], head: ['chest', .11, .12], armL: ['chest', .06, .13], foreL: ['armL', .05, .13], armR: ['chest', .06, .13], foreR: ['armR', .05, .13], legL: ['hips', .08, .2], shinL: ['legL', .06, .2], legR: ['hips', .08, .2], shinR: ['legR', .06, .2] }
interface Doll { a: Actor; b: [THREE.Bone, RAPIER.RigidBody][]; t: number; life: number; simple: boolean }
interface Chunk { b: RAPIER.RigidBody; s: THREE.Vector3; t: number; life: number; col: THREE.Color; e: number }
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), M = new THREE.Matrix4()
export class Physics {
  w: RAPIER.World; dolls: Doll[] = []; chunks: Chunk[] = []; mesh: THREE.InstancedMesh; acc = 0; props = new Map<object, RAPIER.RigidBody>(); max: number; hits: { x: number; y: number; z: number; v: number }[] = []
  constructor(public L: Level, public q: number, scene: THREE.Object3D) {
    const r = lib!; this.w = new r.World({ x: 0, y: -17, z: 0 }); this.w.timestep = 1 / 60; this.max = q > 2 ? 260 : q > 1 ? 150 : 70
    // floor slabs: merge runs of cells
    const { w, h, cells } = L, used = new Uint8Array(w * h); for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) { if (!cells[z * w + x] || used[z * w + x]) continue; let a = x; while (a + 1 < w && cells[z * w + a + 1] && !used[z * w + a + 1]) a++; let b = z; for (; b + 1 < h; b++) { let ok = true; for (let i = x; i <= a; i++) if (!cells[(b + 1) * w + i] || used[(b + 1) * w + i]) { ok = false; break } if (!ok) break } for (let j = z; j <= b; j++) for (let i = x; i <= a; i++) used[j * w + i] = 1; this.w.createCollider(r.ColliderDesc.cuboid((a - x + 1) * CELL / 2, .5, (b - z + 1) * CELL / 2).setTranslation((x + a + 1) * CELL / 2, -.5, (z + b + 1) * CELL / 2).setFriction(.8).setRestitution(.15)) }
    for (const s of L.walls) { const n = s.side === 'N'; this.w.createCollider(r.ColliderDesc.cuboid(n ? CELL / 2 : .15, 2, n ? .15 : CELL / 2).setTranslation(s.x * CELL - (n ? 0 : .15), 2, s.z * CELL - (n ? .15 : 0)).setRestitution(.2)) }
    for (const p of L.props) if (p.block) { const b = this.w.createRigidBody(r.RigidBodyDesc.fixed().setTranslation(p.x, .5, p.z)); this.w.createCollider(r.ColliderDesc.cylinder(p.tall ? 1.4 : .5, p.block * .85), b); this.props.set(p, b) }
    const g = new THREE.BoxGeometry(1, 1, 1); this.mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .62, metalness: .35 }), this.max); this.mesh.castShadow = q > 1; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(this.mesh)
  }
  chunk(x: number, y: number, z: number, sx: number, sy: number, sz: number, vx: number, vy: number, vz: number, col: THREE.Color | string, life = 5) {
    const r = lib!; if (this.chunks.length >= this.max) this.drop(this.chunks.shift()!); const b = this.w.createRigidBody(r.RigidBodyDesc.dynamic().setTranslation(x, y, z).setLinvel(vx, vy, vz).setAngvel({ x: (Math.random() - .5) * 18, y: (Math.random() - .5) * 18, z: (Math.random() - .5) * 18 }).setAngularDamping(.6).setCcdEnabled(false)); this.w.createCollider(r.ColliderDesc.cuboid(sx / 2, sy / 2, sz / 2).setDensity(1).setFriction(.7).setRestitution(.28), b)
    this.chunks.push({ b, s: new THREE.Vector3(sx, sy, sz), t: 0, life: life * (.7 + Math.random() * .6), col: new THREE.Color(col as any), e: 1 })
  }
  drop(c: Chunk) { this.w.removeRigidBody(c.b) }
  /** break a prop into planks/plates that keep its momentum */
  shatter(m: string, prop: object, x: number, z: number, dx: number, dz: number, force: number) {
    const f = this.props.get(prop); if (f) { this.w.removeRigidBody(f); this.props.delete(prop) } const d = models.get(m); const w = d ? d.hi[0] - d.lo[0] : .7, h = d ? d.hi[1] : .8, l = Math.hypot(dx, dz) || 1, n = this.q > 2 ? 16 : this.q > 1 ? 10 : 6
    const pal = m === 'crate' ? ['#6b4a2c', '#4b3320', '#7c5a38', '#2b2c30'] : m === 'barrel' ? ['#7a2a1e', '#4a1c18', '#30343a'] : m === 'oldtv' ? ['#2a2c31', '#16181c', '#5b626a', '#7fd8ff'] : ['#3a4046', '#23272c', '#5b626a', '#20404a']
    for (let i = 0; i < n; i++) { const plank = m === 'crate' && i % 2; const a = Math.random() * 6.28, r = Math.random() * w * .35; this.chunk(x + Math.cos(a) * r, .15 + Math.random() * h * .9, z + Math.sin(a) * r, plank ? .1 : .07 + Math.random() * .2, plank ? .035 : .04 + Math.random() * .12, plank ? .3 + Math.random() * .4 : .08 + Math.random() * .2, dx / l * force * (.4 + Math.random()) + Math.cos(a) * 2.4, 1.6 + Math.random() * 4, dz / l * force * (.4 + Math.random()) + Math.sin(a) * 2.4, pal[i % pal.length], 7) }
  }
  impulse(x: number, y: number, z: number, r: number, k: number) {
    const f = (b: RAPIER.RigidBody) => { const t = b.translation(), dx = t.x - x, dy = t.y - y + .5, dz = t.z - z, d = Math.hypot(dx, dy, dz); if (d < r && d > .01) { const s = k * (1 - d / r) * b.mass() / d; b.applyImpulse({ x: dx * s, y: Math.max(.3, dy) * s + b.mass() * k * .25 * (1 - d / r), z: dz * s }, true) } }
    for (const c of this.chunks) f(c.b); for (const d of this.dolls) for (const [, b] of d.b) f(b)
  }
  /** hand a skinned actor over to the physics world */
  ragdoll(a: Actor, vx: number, vy: number, vz: number, life: number) {
    const r = lib!, lim = this.q > 2 ? 12 : this.q > 1 ? 7 : 3; while (this.dolls.length >= lim) this.kill(this.dolls[0]); a.root.updateMatrixWorld(true); const scale = a.root.scale.x, B: [THREE.Bone, RAPIER.RigidBody][] = [], by: Record<string, RAPIER.RigidBody> = {}; const biped = !!a.bones.hips && !!a.bones.legL
    const yaw = Q2.copy(a.root.quaternion).clone(); const spin = (k: number) => ({ x: (Math.random() - .5) * k + vz * .35, y: (Math.random() - .5) * k, z: (Math.random() - .5) * k - vx * .35 })
    if (biped) {
      const big = Math.max(1, (models.get(a.model)!.hi[1]) / 1.85) * scale
      for (const n in BONES) { const [par, rad, half] = BONES[n], bone = a.bones[n]; if (!bone) continue; bone.getWorldPosition(V); bone.getWorldQuaternion(Q); const up = n === 'spine' || n === 'chest' || n === 'head' || n === 'hips' ? 1 : -1; const b = this.w.createRigidBody(r.RigidBodyDesc.dynamic().setTranslation(V.x, Math.max(V.y, .05), V.z).setRotation(Q).setLinvel(vx * (.8 + Math.random() * .4), vy * (.7 + V.y * .35), vz * (.8 + Math.random() * .4)).setAngvel(spin(5)).setLinearDamping(.25).setAngularDamping(1.6)); this.w.createCollider(r.ColliderDesc.capsule(half * big * .75, rad * big).setTranslation(0, up * half * big * .8, 0).setDensity(n === 'chest' || n === 'hips' ? 2 : 1.1).setFriction(.9).setRestitution(.05).setCollisionGroups(0x00020001), b); by[n] = b; B.push([bone, b]); if (par && by[par]) { const pb = a.bones[par], pp = pb.getWorldPosition(V2), pq = pb.getWorldQuaternion(new THREE.Quaternion()).invert(), an = V.clone().sub(pp).applyQuaternion(pq); const j = this.w.createImpulseJoint(r.JointData.spherical({ x: an.x, y: an.y, z: an.z }, { x: 0, y: 0, z: 0 }), by[par], b, true); void j } }
    } else { const n = a.bones.body ? 'body' : 'root', bone = a.bones[n], d = models.get(a.model)!; bone.getWorldPosition(V); bone.getWorldQuaternion(Q); const hx = Math.max(.12, (d.hi[0] - d.lo[0]) * .3) * scale, hz = Math.max(.12, Math.min(1, d.hi[2] - d.lo[2]) * .3) * scale, hy = Math.max(.1, (d.hi[1] - d.lo[1]) * .35) * scale; const b = this.w.createRigidBody(r.RigidBodyDesc.dynamic().setTranslation(V.x, V.y + .05, V.z).setRotation(Q).setLinvel(vx, vy, vz).setAngvel(spin(9)).setAngularDamping(.8)); this.w.createCollider(r.ColliderDesc.cuboid(hx, hy, hz).setTranslation(0, (d.hi[1] * scale) / 2 - (V.y - a.root.position.y), 0).setDensity(1).setFriction(.8).setRestitution(.15), b); B.push([bone, b]) }
    void yaw; this.dolls.push({ a, b: B, t: 0, life, simple: !biped })
  }
  kill(d: Doll) { for (const [, b] of d.b) this.w.removeRigidBody(b); d.a.dispose(); this.dolls.splice(this.dolls.indexOf(d), 1) }
  step(dt: number, moving: { x: number; z: number; vx: number; vz: number }) {
    // the player kicks debris around
    for (const c of this.chunks) { const t = c.b.translation(); const dx = t.x - moving.x, dz = t.z - moving.z; if (t.y < .7 && dx * dx + dz * dz < .3 && Math.hypot(moving.vx, moving.vz) > 1) c.b.applyImpulse({ x: moving.vx * c.b.mass() * .35, y: c.b.mass() * .5, z: moving.vz * c.b.mass() * .35 }, true) }
    this.acc = Math.min(.05, this.acc + dt); let n = 0; while (this.acc >= 1 / 60 && n++ < 3) { this.w.step(); this.acc -= 1 / 60 }
    for (const d of [...this.dolls]) { d.t += dt; if (d.t > d.life) { const k = (d.t - d.life) / .9; d.a.mat.own.dis.value = Math.min(1, k); if (k >= 1) { this.kill(d); continue } } if (d.b[0][1].translation().y < -14) { this.kill(d); continue }
      d.a.root.updateMatrixWorld(); for (const [bone, b] of d.b) { const t = b.translation(), q = b.rotation(); const P = bone.parent!; P.updateWorldMatrix(true, false); M.copy(P.matrixWorld).invert(); V.set(t.x, t.y, t.z).applyMatrix4(M); bone.position.copy(V); P.getWorldQuaternion(Q).invert(); bone.quaternion.copy(Q.multiply(Q2.set(q.x, q.y, q.z, q.w))); bone.updateMatrixWorld(true) } }
    let i = 0; for (let k = this.chunks.length - 1; k >= 0; k--) { const c = this.chunks[k]; c.t += dt; const t = c.b.translation(); if (c.t > c.life || t.y < -12) { this.drop(c); this.chunks.splice(k, 1); continue } const q = c.b.rotation(), s = Math.min(1, (c.life - c.t) * 2); M.compose(V.set(t.x, t.y, t.z), Q.set(q.x, q.y, q.z, q.w), V2.copy(c.s).multiplyScalar(s)); this.mesh.setMatrixAt(i, M); this.mesh.setColorAt(i, c.col); i++ } this.mesh.count = i; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
  dispose() { for (const d of [...this.dolls]) this.kill(d); this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); this.w.free() }
}
