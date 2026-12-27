// Escena del refugio: cinco carpas en fila con forro gris (se ve el color al final) y Ómar, el guía.
import * as THREE from 'three';
import { npc, gesto, globo, V, cerca, textura } from './props.js?v=12';
import { solidCircle } from '../mundo.js?v=12';

const COLOR = ['#c0392b', '#3d8b40', '#f1efe6', '#e9c46a', '#2e86ab'];   // roja, verde, blanca, amarilla, azul
const SOL = [3, 4, 0, 1, 2];
export function crearEscenaRefugio(scene, gx, gz, dx, dz) {
  // fila recta frente a Ómar: carpa 1 a la izquierda y 5 a la derecha, vistas desde él
  const L = Math.hypot(dx, dz); dx /= L; dz /= L;
  const rx = -dz, rz = dx, cx0 = gx + dx * 9, cz0 = gz + dz * 9;
  const puntosCarpa = [0, 1, 2, 3, 4].map(k => [cx0 + rx * (k - 2) * 3.3, cz0 + rz * (k - 2) * 3.3]);
  const forro = new THREE.MeshLambertMaterial({ color: '#8d939a', flatShading: true });
  const carpas = puntosCarpa.map(([x, z], k) => {
    const g = new THREE.Group(); g.position.copy(V(x, z)); g.rotation.y = Math.atan2(dx, dz); scene.add(g); solidCircle(x, z, 1.1, 1.5);
    const geo = new THREE.ConeGeometry(1.25, 1.5, 4); geo.rotateY(Math.PI / 4);
    const m = new THREE.Mesh(geo, forro); m.scale.set(1, 1, 1.5); m.position.y = .75; m.castShadow = true; g.add(m);
    const num = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura(64, 64, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill(); c.fillStyle = '#5A1745'; c.font = 'bold 38px sans-serif'; c.textAlign = 'center'; c.fillText(String(k + 1), 32, 46); }), transparent: true })); num.scale.setScalar(.6); num.position.y = 2.0; g.add(num);
    return { g, m, color: new THREE.MeshLambertMaterial({ color: COLOR[SOL[k]], flatShading: true }) };
  });
  const [ox, oz] = [gx, gz];
  const omar = npc(scene, { figura: 'hombre', piel: '#8d5a3b', pelo: 'corto', colorPelo: '#1d1512', camiseta: '#c0392b', estampado: 'montana', pantalon: 'negro', zapatos: '#8a5a2b', cabeza: 'gorro', cara: 'gafas', espalda: 'morral' }, ox, oz);
  const libreta = new THREE.Mesh(new THREE.BoxGeometry(.02, .16, .12), new THREE.MeshLambertMaterial({ color: '#E8E017' })); libreta.position.set(0, -.56, .06); omar.parts.armL.add(libreta);
  omar.root.rotation.y = Math.atan2(dx, dz);
  // letrero con la orientación
  const sx = gx + dx * 3.2, sz = gz + dz * 3.2, cart = new THREE.Group(); cart.position.copy(V(sx, sz)); cart.rotation.y = Math.atan2(-dx, -dz); scene.add(cart);
  { const m = new THREE.MeshLambertMaterial({ color: '#6b4a32' }); const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1, .08), m); p.position.y = .5; cart.add(p); const tx = textura(256, 64, (c, w, h) => { c.fillStyle = '#a07a4e'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b2a20'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText('1 ← CARPAS → 5', w / 2, 42); }); const t = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide })); t.position.y = 1.05; cart.add(t); }
  const glob = globo('?'); scene.add(glob);
  return {
    centro: V(ox, oz), puntos: () => [{ tipo: 'npc', id: 'omar', x: ox, z: oz, r: 3 }],
    destapar(v) { carpas.forEach(c => c.m.material = v ? c.color : forro); }, reiniciar() { this.destapar(false); },
    update(dt, t) { gesto(omar, t, 'espera', 0); omar.root.rotation.y = Math.atan2(dx, dz); omar.parts.armL.rotation.x = -1.0; glob.position.set(ox, omar.root.position.y + 2.1 + Math.sin(t * 2) * .05, oz); },
  };
}
