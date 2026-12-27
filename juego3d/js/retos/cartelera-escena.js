// Escena de la cartelera: tablero de corcho con cartas en la plaza de Villa Restrepo y doña Gloria.
import * as THREE from 'three';
import { npc, gesto, globo, V, textura, mirar } from './props.js?v=12';

export function crearEscenaCartelera(scene, x, z, yaw) {
  const g = new THREE.Group(); g.position.copy(V(x, z)); g.rotation.y = yaw; scene.add(g);
  const madera = new THREE.MeshLambertMaterial({ color: '#6b4a32' });
  for (const sx of [-1.1, 1.1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.2, .12), madera); p.position.set(sx, 1.1, 0); g.add(p); }
  const corcho = textura(256, 160, (c, w, h) => {
    c.fillStyle = '#c49a6c'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b0f2e'; c.font = 'bold 15px sans-serif'; c.fillText('JUNTA DE ACCIÓN COMUNAL', 30, 18);
    const cols = ['#fdf7e8', '#e9f2fb', '#fbeaea', '#fdf7e8', '#eef7e6'];
    [[14, 28, 62, 78], [86, 30, 70, 84], [164, 26, 76, 70], [30, 112, 90, 40]].forEach(([a, b, cw, ch], k) => { c.fillStyle = cols[k]; c.fillRect(a, b, cw, ch); c.fillStyle = '#999'; for (let l = 0; l < 6; l++) c.fillRect(a + 6, b + 10 + l * 10, cw - 12, 2); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(a + cw / 2, b + 3, 3, 0, 7); c.fill(); });
  });
  const tab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.45, .08), [madera, madera, madera, madera, new THREE.MeshLambertMaterial({ map: corcho }), madera]); tab.position.y = 1.55; g.add(tab);
  const notaTex = textura(128, 64, (c) => { c.fillStyle = '#E8E017'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#3b0f2e'; c.font = 'bold 13px sans-serif'; c.fillText('Traigan razones,', 10, 28); c.fillText('no solo gustos', 12, 48); });
  const nota = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshLambertMaterial({ map: notaTex })); nota.position.set(.7, 1.0, .05); nota.visible = false; g.add(nota);
  const fx = x + Math.sin(yaw) * 1.6 + Math.cos(yaw) * 1.6, fz = z + Math.cos(yaw) * 1.6 - Math.sin(yaw) * 1.6;
  const gloria = npc(scene, { figura: 'mujer', piel: '#b98257', pelo: 'corto', colorPelo: '#8e8e8e', camiseta: '#7a2f1e', estampado: 'ninguno', pantalon: 'falda', zapatos: '#2b2b2b', cabeza: 'ninguno', cara: 'lector', espalda: 'ruana' }, fx, fz);
  mirar(gloria, x + Math.sin(yaw) * 5, z + Math.cos(yaw) * 5);
  const glob = globo('?'); scene.add(glob);
  return {
    centro: V(fx, fz), puntos: () => [{ tipo: 'npc', id: 'gloria', x: fx, z: fz, r: 3 }],
    nota(v) { nota.visible = v; }, reiniciar() { nota.visible = false; },
    update(dt, t) { gesto(gloria, t, 'charla', 2); glob.position.set(fx, gloria.root.position.y + 2.1 + Math.sin(t * 2) * .05, fz); },
  };
}
