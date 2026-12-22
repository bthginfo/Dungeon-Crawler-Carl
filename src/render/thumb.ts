/** Renders the real 3D item models into small transparent images for the interface. */
import * as THREE from 'three'
import { models } from './assets'
import { G } from './material'
const cache = new Map<string, string>(); let rt: THREE.WebGLRenderTarget | null = null, sc: THREE.Scene, cam: THREE.OrthographicCamera, mat: THREE.ShaderMaterial
const S = 144
function init() {
  rt = new THREE.WebGLRenderTarget(S * 2, S * 2, { samples: 4 }); sc = new THREE.Scene(); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -20, 20)
  mat = new THREE.ShaderMaterial({ uniforms: { tqAlb: G.tqAlb, tqSurf: G.tqSurf }, vertexShader: `attribute vec4 tqC; attribute vec4 tqR; varying vec4 vC,vR; varying vec3 vN; varying vec2 vU; varying float vL; void main(){ vC=tqC; vR=tqR; vU=uv; vL=floor(tqR.w*255.+.5); vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray tqAlb,tqSurf; varying vec4 vC,vR; varying vec3 vN; varying vec2 vU; varying float vL;
    vec3 L(vec3 n,vec3 l,vec3 c,vec3 F,vec3 d,float r){ l=normalize(l); vec3 h=normalize(l+vec3(0,0,1)); float nl=max(dot(n,l),0.); float a=r*r*r*r; float nh=max(dot(n,h),0.); float q=nh*nh*(a-1.)+1.; return c*nl*(d+F*a/(3.14*q*q+1e-4)*.28); }
    void main(){ float lay=min(floor(vL+.5),31.); bool scr=vL>31.5; vec4 a=texture(tqAlb,vec3(vU,scr?0.:lay)),s=texture(tqSurf,vec3(vU,scr?0.:lay)); vec3 v=pow(vC.rgb,vec3(2.2)); vec3 al=scr?vec3(.02):mix(v*a.rgb*4.4,a.rgb*v,step(15.5,lay)); float m=lay<.5?vR.y:a.a; float r=clamp(s.b+(vR.x-.6)*.45,.16,1.); vec3 n=normalize(vN); n.xy+=(s.rg*2.-1.)*.25; n=normalize(n); vec3 F=mix(vec3(.04),al,m), d=al*(1.-m*.8);
      vec3 c=L(n,vec3(-.6,.8,.7),vec3(3.4,3.3,3.2),F,d,r)+L(n,vec3(.9,.1,.25),vec3(.5,2.6,3.4),F,d,r)+L(n,vec3(-.9,-.4,.1),vec3(2.6,.5,1.),F,d,r); c+=al*(.34+.25*n.y)*vC.a+F*(.3+.5*pow(1.-n.z,2.)); c+=v*vR.z*9.; c=c*1.15; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }` })
}
export function thumb(r: THREE.WebGLRenderer, model: string, pose?: [number, number, number]): string {
  const k = cache.get(model); if (k) return k; const d = models.get(model); if (!d || !G.tqAlb.value) return ''; if (!rt) init()
  const w = model.startsWith('w_'), rot = pose ?? (w ? [.15, -.75, -.72] : model.startsWith('g_boot') ? [.35, -.9, 0] : model.startsWith('g_glove') ? [.2, -.35, .25] : model.startsWith('g_helm') ? [.15, -.5, 0] : model.startsWith('g_torso') ? [.05, -.4, 0] : [.5, -.7, 0]) as [number, number, number]
  const m = new THREE.Mesh(d.geo, mat); m.rotation.set(rot[0], rot[1], rot[2], 'ZXY'); if (w) m.rotation.set(0, rot[1], rot[2], 'ZYX'); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m, true), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), h = Math.max(z.x, z.y) * .53; cam.left = c.x - h; cam.right = c.x + h; cam.top = c.y + h; cam.bottom = c.y - h; cam.updateProjectionMatrix(); sc.add(m)
  const old = r.getRenderTarget(), cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(), ac = r.autoClear, tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); r.render(sc, cam); const n = S * 2, px = new Uint8Array(n * n * 4); r.readRenderTargetPixels(rt!, 0, 0, n, n, px); r.setRenderTarget(old); r.setClearColor(cc, ca); r.autoClear = ac; r.toneMapping = tm; sc.remove(m)
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d')!, im = x.createImageData(n, n); for (let y = 0; y < n; y++) im.data.set(px.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4); x.putImageData(im, 0, 0); const o = document.createElement('canvas'); o.width = o.height = S; const g = o.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, S, S); const u = o.toDataURL('image/webp', .9); cache.set(model, u); return u
}
