// Look-dev harness: /dev.html?seed=1&room=2&q=3
import * as THREE from 'three'
import { loadPack, MaterialLibrary } from './render/assets'
import { bindLibrary, G } from './render/material'
import { Stage } from './render/stage'
import { LevelBuilder } from './sim/level'
import { LevelView } from './render/levelview'
import { Actor } from './render/actor'
const u = new URLSearchParams(location.search), n = (k: string, d: number) => +(u.get(k) ?? d)
const st = new Stage(document.querySelector('canvas')!, n('q', 3) as any); const lib = new MaterialLibrary(512, 8)
const scr = await new THREE.TextureLoader().loadAsync('/assets/screens.webp'); scr.colorSpace = THREE.SRGBColorSpace; bindLibrary(lib, scr)
await Promise.all([lib.generic(), lib.set(1), ...['heroes', 'companion', 'mobs1', 'boss1', 'props0', 'props1'].map(loadPack)])
const L = new LevelBuilder(n('hub', 0) ? { set: 0, seed: 3, main: 1, side: 0, hub: true } : { set: 1, seed: n('seed', 5), main: 6, side: 3 }).build(); const v = new LevelView(L, st.q); st.scene.add(v.group); st.lamps = L.lights
const r = L.rooms[n('room', 1)]; st.target.set(r.cx + n('dx', 0), 0, r.cz + n('dz', 2)); st.focus.copy(st.target); for (let i = 0; i < 60; i++) st.place(.1); st.zoom = n('zoom', 1)
const put = (m: string, x: number, z: number, ry = .6) => { const a = new Actor(m, st.q); a.root.position.set(st.target.x + x, 0, st.target.z + z); a.root.rotation.y = ry; if (a.bones.armL) a.pose({ armL: [-.35, 0, .16], armR: [-.2, 0, -.2], foreL: [-.6, 0, 0], foreR: [-.5, 0, 0], legL: [-.18, 0, .06], legR: [.16, 0, -.06], shinR: [.2, 0, 0], spine: [.05, .1, 0] }, 1); st.scene.add(a.root); return a }
put('monteur', 0, 0); put('stunt', 1.7, .3); put('tontechnik', -1.6, .5); if (!n('hub', 0)) { put('statist', 3.4, -2.4, .2); put('kontrolleur', -3.6, -2, .9); put('kabelratte', 2.8, 2, .3); put('scheinwerfer', -1, -3.6, .6) } const k = put('kamera7', .9, 1.2); k.root.position.y = 1.7
addEventListener('resize', () => st.resize(innerWidth, innerHeight, devicePixelRatio)); st.resize(innerWidth, innerHeight, devicePixelRatio); v.update(st.target.x, st.target.z, true)
if (n('norefl', 0)) { st.refl = null; G.tqReflOn.value = 0 } if (n('nosh', 0)) { st.key.castShadow = st.hero.castShadow = false }
;(window as any).st = st; let i = 0; const loop = () => { st.place(.016); st.render(.016); (window as any).frames = ++i; if (i < n('frames', 4)) requestAnimationFrame(loop); else (window as any).done = st.r.info.render }; loop()
