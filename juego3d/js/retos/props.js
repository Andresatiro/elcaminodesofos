// Utilidades de escena para los retos: texturas de texto, destellos, globos, personajes y gato.
import * as THREE from 'three';
import { persona, marcha, sombra, lerpAng } from '../gente.js?v=12';
import { isWalk, groundY } from '../mundo.js?v=12';

export function textura(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const brillo = textura(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,220,1)'); r.addColorStop(.25, 'rgba(255,240,120,.7)'); r.addColorStop(1, 'rgba(255,240,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const globoTex = (txt, fondo = '#fff', tinta = '#5A1745') => textura(128, 80, g => { g.fillStyle = fondo; g.beginPath(); g.ellipse(64, 34, 58, 30, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(48, 58); g.lineTo(40, 78); g.lineTo(66, 60); g.fill(); g.fillStyle = tinta; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 36); });
export function globo(txt = '•••') { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: globoTex(txt), transparent: true, depthWrite: false })); s.scale.set(.95, .6, 1); return s; }
export function destello() { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false })); s.scale.setScalar(.9); s.visible = false; return s; }

// punto caminable más cercano (para no dejar personajes dentro de muros)
export function cerca(x, z, r = 8) {
  if (isWalk(x, z)) return [x, z];
  for (let d = .5; d <= r; d += .5) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a / 16 * 6.283) * d, pz = z + Math.sin(a / 16 * 6.283) * d; if (isWalk(px, pz)) return [px, pz]; }
  return [x, z];
}
export const V = (x, z, dy = 0) => new THREE.Vector3(x, groundY(x, z) + dy, z);

// personaje con sombra, ubicado en el suelo
export function npc(scene, o, x, z, yaw = 0) {
  const p = persona(o); p.root.add(sombra(.45)); p.root.position.copy(V(x, z)); p.root.rotation.y = yaw; scene.add(p.root);
  p.casa = p.root.position.clone(); p.yaw0 = yaw;
  return p;
}
export function mirar(p, x, z) { p.root.rotation.y = Math.atan2(x - p.root.position.x, z - p.root.position.z); }
// gestos de reposo: 'charla' mueve un brazo, 'espera' cambia el peso, 'lee' sostiene algo
export function gesto(p, t, tipo = 'espera', k = 0) {
  marcha(p, 0, 0);
  if (tipo === 'charla') { p.parts.armR.rotation.x = -.4 - Math.max(0, Math.sin(t * 1.3 + k)) * 1.0; p.parts.armR.rotation.z = -.25; p.head.rotation.y = Math.sin(t * .7 + k) * .25; }
  else if (tipo === 'lee') { p.parts.armL.rotation.x = p.parts.armR.rotation.x = -1.0; p.head.rotation.x = .25; }
  else if (tipo === 'grita') { p.parts.armR.rotation.x = -2.4 - Math.sin(t * 3) * .3; p.parts.armL.rotation.x = -1.0; p.head.rotation.x = -.15; }
  else { p.body.rotation.z = Math.sin(t * .6 + k) * .03; p.head.rotation.y = Math.sin(t * .4 + k) * .35; }
}
// caminar hacia un punto; devuelve true al llegar
export function caminarA(p, x, z, dt, vel = 2.4, t = 0) {
  const dx = x - p.root.position.x, dz = z - p.root.position.z, L = Math.hypot(dx, dz);
  if (L < .2) { marcha(p, 0, 0); return true; }
  const s = Math.min(L, dt * vel); p.root.position.x += dx / L * s; p.root.position.z += dz / L * s; p.root.position.y = groundY(p.root.position.x, p.root.position.z);
  p.root.rotation.y = lerpAng(p.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 8)); marcha(p, t * 8, 1); return false;
}

// gato sentado con cola animada
export function gato(scene, x, z, colores = ['#e08a3c', '#fbe3c4'], yaw = 0) {
  const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c });
  const [c1, c2] = colores;
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), m(c1)); cuerpo.scale.set(.85, 1.05, 1.15); cuerpo.position.set(0, .22, -.04); g.add(cuerpo);
  const pecho = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), m(c2)); pecho.position.set(0, .26, .1); g.add(pecho);
  const cab = new THREE.Group(); cab.position.set(0, .48, .08); g.add(cab);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), m(c1)); cr.scale.set(1.1, .95, 1); cab.add(cr);
  const hocico = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), m(c2)); hocico.position.set(0, -.03, .11); cab.add(hocico);
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.ConeGeometry(.05, .1, 4), m(c1)); o.position.set(s * .075, .12, 0); o.rotation.z = -s * .25; cab.add(o);
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), m('#2f6b2a')); ojo.position.set(s * .05, .02, .115); cab.add(ojo);
    const pata = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .12, 3, 6), m(c2)); pata.position.set(s * .07, .08, .12); g.add(pata);
  }
  const cola = new THREE.Group(); cola.position.set(0, .08, -.22); g.add(cola);
  const cm = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .32, 3, 6), m(c1)); cm.position.set(0, 0, -.16); cm.rotation.x = Math.PI / 2; cola.add(cm);
  g.add(sombra(.3)); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(1.4); g.position.copy(V(x, z)); g.rotation.y = yaw; scene.add(g);
  return {
    g, cab, cola,
    update(t, cerca) { cola.rotation.y = Math.sin(t * (cerca ? 4 : 1.5)) * .6; cab.rotation.y = Math.sin(t * .5) * .3; cab.rotation.z = cerca ? Math.sin(t * 2) * .12 : 0; },
  };
}
