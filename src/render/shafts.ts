import * as THREE from 'three'
import { CELL, type Level } from '../sim/level'
import { G } from './material'

/** visible beams of the studio spots: soft cones with drifting dust that sway a little on their rigging */
export class Shafts {
  mesh: THREE.InstancedMesh; mat: THREE.ShaderMaterial; geo: THREE.CylinderGeometry
  constructor(L: Level, q: number, gain = 1) {
    const src: { x: number; z: number; r: number; g: number; b: number; f: number }[] = []
    for (const r of L.rooms) {
      const own = L.lights.filter(l => l.y >= 3.5 && l.x > r.x * CELL && l.x < (r.x + r.w) * CELL && l.z > r.z * CELL && l.z < (r.z + r.h) * CELL)
      const max = Math.min(q > 1 ? 4 : 2, Math.ceil(own.length * .5)); own.sort((a, b) => (Math.sin(a.x * 12.9 + a.z * 78.2) - Math.sin(b.x * 12.9 + b.z * 78.2)))
      for (const l of own.slice(0, max)) { const m = Math.max(l.r, l.g, l.b, .01); src.push({ x: l.x, z: l.z, r: l.r / m, g: l.g / m, b: l.b / m, f: l.flick ? 1 : 0 }) }
    }
    this.geo = new THREE.CylinderGeometry(.16, 1, 1, q > 1 ? 40 : 24, 1, true); this.geo.translate(0, .5, 0)
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { tqTime: G.tqTime, tqCam: G.tqCam, gain: { value: gain * (q > 1 ? .125 : .1) } },
      vertexShader: /* glsl */`
        attribute vec4 aL; uniform float tqTime; varying vec3 vN, vP, vC; varying vec2 vQ; varying float vF;
        void main(){
          vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); vec4 p=instanceMatrix*vec4(position,1.); float h=position.y, ph=o.x*1.7+o.z*2.3;
          vec2 sw=vec2(sin(tqTime*.55+ph),cos(tqTime*.43+ph*1.3))*.34*(1.-h); p.xz+=sw;
          vN=normalize(mat3(instanceMatrix)*vec3(normal.x,.12,normal.z)); vP=p.xyz; vC=aL.rgb; vQ=vec2(atan(position.x,position.z),h);
          float n=fract(sin(floor(tqTime*13.)+ph)*43758.5); vF=mix(1.,n>.3?1.:.18+n,aL.a); gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: /* glsl */`
        uniform float tqTime, gain; uniform vec3 tqCam; varying vec3 vN, vP, vC; varying vec2 vQ; varying float vF;
        float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
        void main(){
          vec3 V=normalize(tqCam-vP); float e=abs(dot(normalize(vN.xz),normalize(V.xz))); float edge=e*e*(3.-2.*e);
          float h=vQ.y; float fall=smoothstep(0.,.22,h)*mix(.45,1.,h*h)*smoothstep(1.,.86,h);
          float haze=.45+.8*vn(vP.xz*.8+vec2(tqTime*.11,vP.y*.9-tqTime*.07))*vn(vP.xz*2.1+vec2(-tqTime*.17,vP.y*1.7));
          vec2 g=vec2((vP.x-vP.z)*7.,vP.y*7.-tqTime*.35+vP.x*2.); vec2 c=floor(g); float s=h21(c); vec2 d=fract(g)-.5-.3*(vec2(h21(c+3.),h21(c+7.))-.5); float dust=step(.955,s)*smoothstep(.13,.0,length(d))*(.5+.5*sin(tqTime*1.6+s*90.));
          gl_FragColor=vec4(vC*(haze+dust*4.)*edge*fall*gain*vF,1.); }` })
    this.mesh = new THREE.InstancedMesh(this.geo, this.mat, Math.max(1, src.length)); this.mesh.count = src.length; this.mesh.frustumCulled = false; this.mesh.renderOrder = 5
    const M = new THREE.Matrix4(), c = new Float32Array(Math.max(1, src.length) * 4); src.forEach((l, i) => { const w = 1.7 + (i % 3) * .3; M.makeScale(w, 7.2, w); M.setPosition(l.x, .03, l.z); this.mesh.setMatrixAt(i, M); c.set([l.r, l.g, l.b, l.f], i * 4) })
    this.geo.setAttribute('aL', new THREE.InstancedBufferAttribute(c, 4))
  }
  dispose() { this.geo.dispose(); this.mat.dispose(); this.mesh.dispose() }
}
