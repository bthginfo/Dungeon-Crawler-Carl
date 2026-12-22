import * as THREE from 'three'
import type { MaterialLibrary } from './assets'
/** One uber PBR shader for everything. Static lighting comes from a world-space irradiance map (rgb + dominant direction). */
export const G = {
  tqAlb: { value: null as any }, tqSurf: { value: null as any }, tqScr: { value: null as any }, tqLM: { value: null as any }, tqLD: { value: null as any }, tqLMs: { value: new THREE.Vector4(1, 1, 0, 0) },
  tqTime: { value: 0 }, tqWet: { value: .6 }, tqHaze: { value: new THREE.Color(1, 1, 1) }, tqHazeK: { value: .1 }, tqFogC: { value: new THREE.Color(0x070d14) }, tqPl: { value: new THREE.Vector3() }, tqCam: { value: new THREE.Vector3() },
  tqRefl: { value: null as any }, tqReflOn: { value: 0 }, tqRes: { value: new THREE.Vector2(1, 1) }, tqAmb: { value: new THREE.Color(.02, .03, .04) }, tqGlitch: { value: 0 }, tqClip: { value: 0 }, tqCut: { value: 1 }, tqCutR: { value: 2.5 }, tqFar: { value: new THREE.Vector2(11, 27) },
}
export function bindLibrary(l: MaterialLibrary, scr: THREE.Texture) { G.tqAlb.value = l.c; G.tqSurf.value = l.s; G.tqScr.value = scr }
export interface TqOpts { floor?: boolean; wall?: boolean; creature?: boolean; quality: number; ghost?: boolean }
export interface TqMat extends THREE.MeshStandardMaterial { own: { flash: { value: THREE.Color }; rim: { value: THREE.Color }; dis: { value: number }; tint: { value: THREE.Color } } }
const COMMON = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray tqAlb, tqSurf; uniform sampler2D tqScr, tqLM, tqLD, tqRefl; uniform vec4 tqLMs; uniform float tqTime, tqWet, tqHazeK, tqReflOn, tqGlitch; uniform vec3 tqHaze, tqFogC, tqPl, tqCam, tqAmb; uniform vec2 tqRes; uniform float tqClip, tqCut, tqCutR; uniform vec2 tqFar;
uniform vec3 oFlash, oRim, oTint; uniform float oDis;
varying vec4 vC; varying vec4 vR; varying vec3 vW; varying vec2 vU; flat varying float vL;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return vn(p)*.5+vn(p*2.13+7.)*.27+vn(p*4.7+3.)*.15+vn(p*9.6)*.08; }
// alpha holds the share of light that comes from faulty lamps
vec3 lmc(vec3 p){ vec4 l=texture2D(tqLM, p.xz*tqLMs.xy); float a=h21(vec2(floor(tqTime*13.),3.)), b=h21(vec2(floor(tqTime*9.),11.)); float w=.5+.5*sin(p.x*.21+p.z*.17); float f=mix(a>.28?1.:.25+a,b>.22?1.:.15+b,w); return l.rgb*mix(1.,f,clamp(l.a,0.,1.)*.85); }
vec3 tqScreen(float id, vec2 uv){
  float i=id-32.; vec2 u=clamp(uv,.012,.988); float gl=step(.985,vn(vec2(floor(tqTime*9.),floor(u.y*14.)+i*7.)))+tqGlitch*step(.6,vn(vec2(floor(tqTime*20.),floor(u.y*22.)))); u.x=clamp(u.x+gl*.07*sin(tqTime*60.),.012,.988);
  vec2 cell=vec2(mod(i,4.),floor(i/4.)); vec2 a=(cell+vec2(u.x,1.-u.y))/vec2(4.,3.); a.y=1.-a.y; vec3 c=texture2D(tqScr,a).rgb;
  if(i<.5){ float n=h21(floor(uv*vec2(110.,80.))+floor(tqTime*24.)); float pic=step(.55,vn(vec2(floor(tqTime*.7+vW.x*.3+vW.z*.2),3.))); c=mix(vec3(.55,.75,.9)*n,c,pic); }
  c*=.82+.18*sin(uv.y*420.+tqTime*8.); c*=.94+.06*sin(tqTime*31.+i); return c; }
`
export function makeMaterial(o: TqOpts): TqMat {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 }) as TqMat
  m.own = { flash: { value: new THREE.Color(0, 0, 0) }, rim: { value: new THREE.Color(0, 0, 0) }, dis: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) } }
  if (o.ghost) { m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { oFlash: m.own.flash, oRim: m.own.rim, oDis: m.own.dis, oTint: m.own.tint })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 tqC; attribute vec4 tqR; varying vec4 vC; varying vec4 vR; varying vec3 vW; varying vec2 vU; flat varying float vL;`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n vec4 wp4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wp4=instanceMatrix*wp4;\n#endif\n vW=(modelMatrix*wp4).xyz; vC=tqC; vR=tqR; vU=uv; vL=floor(tqR.w*255.+.5);\n#ifdef USE_INSTANCING\n if(vL>34.5&&vL<35.5){ float ih=fract(sin(dot(floor(instanceMatrix[3].xz*2.+.5),vec2(12.9898,78.233)))*43758.5453); vL=ih<.3?35.:ih<.5?34.:ih<.66?40.:ih<.82?39.:ih<.92?41.:42.; }\n#endif\n`)
      .replace('void main() {', 'void main() {')
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON)
    f = f.replace('#include <map_fragment>', /* glsl */`
      if(tqClip>.5&&vW.y<.01) discard;
      ${o.wall ? `if(tqClip<.5&&tqCut>.5){ vec3 cd=tqPl+vec3(0.,1.,0.)-tqCam; float cl=length(cd); cd/=cl; float t=dot(vW-tqCam,cd); float d=length(vW-tqCam-cd*t); float k=smoothstep(tqCutR,tqCutR*.85,d+.18*sin(atan(vW.x-tqPl.x,vW.y)*3.))*smoothstep(-.3,-.9,t-cl)*smoothstep(.28,.42,vW.y); if(k>.02 && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<k*1.02) discard; }` : ''}
      bool scr=vL>31.5; float lay=min(vL,31.); vec4 tA=texture(tqAlb,vec3(vU,scr?0.:lay)), tS=texture(tqSurf,vec3(vU,scr?0.:lay));
      vec3 vcl=pow(vC.rgb,vec3(2.2)); float env=step(15.5,lay); vec3 alb=scr?vec3(.01):mix(vcl*tA.rgb*4.4,tA.rgb*vcl,env);
      float mac=fb(vW.xz*.45+vW.y*.3); alb*=mix(1.,.55+.8*mac,.55*env+.25);
      float ao=vC.a*mix(1.,tS.a,.9); float met=scr?0.:(lay<.5?vR.y:tA.a); float rou=clamp(tS.b+(vR.x-.6)*.45,.05,1.);
      vec2 nm=scr?vec2(0.):(tS.rg*2.-1.); float pud=0.;
      vec3 gx=cross(dFdx(vW),dFdy(vW)); vec3 gn=gx/max(length(gx),1e-9);
      float up=smoothstep(.75,.97,abs(gn.y));
      ${o.floor ? `{ float pn=fb(vW.xz*.33+11.)+.16*(1.-tS.a)-.05*fb(vW.xz*3.); pud=smoothstep(.56-.2*tqWet,.66-.2*tqWet,pn)*step(.05,tqWet); float damp=tqWet*(.45+.55*smoothstep(.3,.6,pn)); alb*=mix(1.,.5,damp); rou=mix(rou,rou*.5,damp); rou=mix(rou,.035,pud); nm*=mix(1.,.06,pud);
         float rp=0.; for(int i=0;i<2;i++){ vec2 q=vW.xz*1.7+float(i)*31.7; vec2 c=floor(q); float r=h21(c); vec2 e=fract(q)-.5-(vec2(h21(c+3.),h21(c+9.))-.5)*.5; float ph=fract(tqTime*.55+r*7.); float d=length(e); rp+=step(.72,r)*sin((d-ph*.5)*70.)*smoothstep(.05,0.,abs(d-ph*.5))*(1.-ph); } nm+=normalize(vW.xz-tqCam.xz)*rp*.35*pud; }`
        : `{ float w=tqWet*up*.5*env; alb*=1.-.35*w; rou*=1.-.5*w; }`}
      diffuseColor.rgb=max(alb*oTint,vec3(0.)); diffuseColor.a=1.;
      ${o.creature ? `if(oDis>0.){ float dn=fb(vU*9.+vW.xy*3.); if(dn<oDis*1.02) discard; }` : ''}`)
    f = f.replace('#include <color_fragment>', '')
    f = f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rou;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
    f = f.replace('#include <normal_fragment_maps>', /* glsl */`{
      vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 s0=dFdx(vU), s1=dFdy(vU); vec3 N=normal; vec3 a=cross(q1,N), b=cross(N,q0); vec3 T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float det=max(dot(T,T),dot(B,B)); float sc=det==0.?0.:inversesqrt(det);
      float ns=${o.creature ? '.55' : '1.15'}; normal=normalize(T*(nm.x*sc*ns)+B*(nm.y*sc*ns)+N*sqrt(max(0.,1.-dot(nm,nm)))); }`)
    f = f.replace('#include <emissivemap_fragment>', /* glsl */`
      float em=vR.z*8.; if(scr) totalEmissiveRadiance=tqScreen(vL,vU)*em*1.25; else totalEmissiveRadiance=vcl*em*1.6;
      ${o.creature ? `if(oDis>0.){ float dn=fb(vU*9.+vW.xy*3.); totalEmissiveRadiance+=oRim*6.*smoothstep(oDis+.09,oDis,dn)+vec3(1.,.45,.15)*3.*smoothstep(oDis+.05,oDis,dn); }` : ''}`)
    f = f.replace('#include <lights_fragment_end>', /* glsl */`#include <lights_fragment_end>
      vec3 Vw=normalize(tqCam-vW), Nw=inverseTransformDirection(normal,viewMatrix); vec3 sp=vW+vec3(Nw.x,0.,Nw.z)*.45; vec3 Lc=lmc(sp); vec4 Ld=texture2D(tqLD,sp.xz*tqLMs.xy); vec3 Ldir=Ld.xyz*2.-1.; float foc=clamp(length(Ldir),0.,1.); Ldir=normalize(Ldir+vec3(0.,.001,0.)); Ldir.y=mix(Ldir.y,Ldir.y-vW.y*.32,.8); Ldir=normalize(Ldir);
      float hf=mix(1.,.35,smoothstep(1.6,3.6,vW.y))*smoothstep(-2.6,0.,vW.y);
      { float nl=dot(Nw,Ldir); float dif=mix(.55+.2*Nw.y,max(nl,0.)*1.25+.1,foc*.85); vec3 irr=Lc*dif*hf+tqAmb*(.6+.4*Nw.y); reflectedLight.indirectDiffuse+=irr*diffuseColor.rgb*(1.-metalnessFactor)*ao;
        vec3 F0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor); vec3 H=normalize(Ldir+Vw); float r=max(roughnessFactor,.09), a2=r*r*r*r; float nh=max(dot(Nw,H),0.), nv=clamp(dot(Nw,Vw),.05,1.), nL=max(nl,0.); float dd=nh*nh*(a2-1.)+1.; float D=a2/(3.14159*dd*dd+1e-5); float k2=(r+1.)*(r+1.)/8.; float vis=1./((nL*(1.-k2)+k2)*(nv*(1.-k2)+k2)*4.); vec3 F=F0+(1.-F0)*pow(1.-clamp(dot(H,Vw),0.,1.),5.);
        reflectedLight.indirectSpecular+=min(Lc*F*D*vis*nL*2.2,vec3(6.))*foc*ao*hf;
        vec3 R=reflect(-Vw,Nw); vec3 rc=lmc(vW+vec3(R.x,0.,R.z)*(1.2+2.*(1.-r)))*(.35+.65*(1.-r)); reflectedLight.indirectSpecular+=rc*(F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.))*ao*hf*(.6+.8*metalnessFactor); }
      ${o.creature ? `{ float ll=.35+.65*clamp(dot(Lc,vec3(.33))*1.4,0.,1.); vec3 Kd=normalize(vec3(.05,.75,.95)), Bd=normalize(vec3(-.62,.5,-.62)); float kd=max(dot(Nw,Kd),0.); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.97,.93)*kd*.62*ll*ao*(1.-metalnessFactor*.6); vec3 Hk=normalize(Kd+Vw); float rk=max(roughnessFactor,.22); reflectedLight.indirectSpecular+=(vec3(.04)+diffuseColor.rgb*metalnessFactor)*pow(max(dot(Nw,Hk),0.),2./(rk*rk*rk*rk)+1.)*(.25/(rk*rk))*ll*ao; float bk=max(dot(Nw,Bd),0.); reflectedLight.indirectSpecular+=(mix(vec3(.75,.88,1.),normalize(Lc+.05)*1.4,.45))*bk*bk*(1.-.55*max(dot(Nw,Vw),0.))*.42*ll*mix(1.,ao,.5); }
      { float fr=pow(1.-clamp(dot(Nw,Vw),0.,1.),3.2); reflectedLight.indirectSpecular+=(Lc*.9+vec3(.05,.08,.1))*fr*(.4+.6*max(Nw.y,0.))*ao+oRim*fr*1.6; }` : ''}`)
    f = f.replace('#include <aomap_fragment>', `reflectedLight.directDiffuse*=mix(1.,ao,.6); reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(${o.floor ? '.7' : '3.'}))*ao;`)
    f = f.replace('#include <opaque_fragment>', /* glsl */`
      ${o.floor && o.quality > 1 ? `if(tqReflOn>.5){ vec2 su=gl_FragCoord.xy/tqRes; vec2 off=(Nw.xz)*vec2(.05,.05); vec2 e=min(su,1.-su); off*=smoothstep(0.,.08,min(e.x,e.y)); float lod=clamp(roughnessFactor*7.5,0.,6.); vec3 rf=max(textureLod(tqRefl,vec2(su.x,su.y)+off,lod).rgb,vec3(0.)); float nv=clamp(dot(Nw,Vw),0.,1.); float fr=mix(.055,.42,pud)+pow(1.-nv,4.)*.6; outgoingLight+=min(rf,vec3(9.))*fr*(1.-.75*smoothstep(.12,.6,roughnessFactor))*mix(1.,ao,.5); }` : ''}
      outgoingLight+=oFlash;
      #include <opaque_fragment>`)
    f = f.replace('#include <fog_fragment>', /* glsl */`{ vec3 rd=normalize(tqCam-vW); vec3 sc=vec3(0.);
      ${o.quality > 1 ? `for(int i=0;i<5;i++){ float t=.5+float(i)*.95; vec3 p=vW+rd*t; float n=.55+.9*vn(p.xz*.55+vec2(tqTime*.12,p.y*.7)); sc+=lmc(p)*exp(-max(p.y,0.)*.42)*n; } sc*=.2;` : `vec3 p=vW+rd*1.6; sc=lmc(p)*.62;`}
      float dp=length(vW.xz-tqPl.xz); float fg=smoothstep(tqFar.x,tqFar.y,dp)*.92; float dn=smoothstep(0.,-16.,vW.y); gl_FragColor.rgb=mix(gl_FragColor.rgb,tqFogC,max(fg*.8,dn)); if(tqClip>.5) gl_FragColor.rgb=min(max(gl_FragColor.rgb,vec3(0.)),vec3(24.)); gl_FragColor.rgb+=sc*tqHazeK*tqHaze*(1.+.8*fg); uvec3 bt=floatBitsToUint(gl_FragColor.rgb)&uvec3(0x7f800000u); if(any(equal(bt,uvec3(0x7f800000u)))) gl_FragColor=vec4(0.,0.,0.,1.); gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,80.); }`)
    s.fragmentShader = f
  }
  m.customProgramCacheKey = () => `tq2${o.floor ? 'f' : ''}${o.wall ? 'w' : ''}${o.creature ? 'c' : ''}${o.ghost ? 'g' : ''}${o.quality}`
  return m
}
