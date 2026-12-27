// Escena del puente: doña Rosalba con su celular y un caballete con seis tablas (flojas → nuevas).
import * as THREE from 'three';
import { npc, gesto, globo, V, mirar } from './props.js?v=12';

export function crearEscenaPuente(scene, x, z, yaw) {
  const ros = npc(scene, { figura: 'mujer', piel: '#d9a77c', pelo: 'rizado', colorPelo: '#4a2e1f', camiseta: '#2a9d8f', estampado: 'rio', pantalon: 'jean', zapatos: '#f4f1ea', cabeza: 'sombrero', cara: 'ninguna', espalda: 'ninguno' }, x, z, yaw);
  const tel = new THREE.Mesh(new THREE.BoxGeometry(.06, .12, .015), new THREE.MeshLambertMaterial({ color: '#111' })); tel.position.set(0, -.56, .06); ros.parts.armL.add(tel);
  const g = new THREE.Group(); const bx = x + Math.cos(yaw) * 1.8, bz = z - Math.sin(yaw) * 1.8; g.position.copy(V(bx, bz)); g.rotation.y = yaw; scene.add(g);
  const madera = new THREE.MeshLambertMaterial({ color: '#5a3d22' });
  for (const sx of [-.9, .9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.4, .1), madera); p.position.set(sx, .7, 0); g.add(p); }
  const travesaño = new THREE.Mesh(new THREE.BoxGeometry(1.9, .08, .08), madera); travesaño.position.y = 1.35; g.add(travesaño);
  const floja = new THREE.MeshLambertMaterial({ color: '#4a3a2a' }), nueva = new THREE.MeshLambertMaterial({ color: '#d9b07a' });
  const tablas = [];
  for (let k = 0; k < 6; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.24, 1.2, .05), floja); t.position.set(-.75 + k * .3, .7, .08); t.rotation.z = (k % 2 ? 1 : -1) * .08; g.add(t); tablas.push(t); }
  const glob = globo('!'); scene.add(glob);
  return {
    centro: V(x, z), puntos: () => [{ tipo: 'npc', id: 'rosalba', x, z, r: 3 }],
    tablas(n) { tablas.forEach((t, k) => { t.material = k < n ? nueva : floja; t.rotation.z = k < n ? 0 : (k % 2 ? 1 : -1) * .08; }); },
    reiniciar() { this.tablas(0); }, terminar() { this.tablas(6); },
    update(dt, t) { gesto(ros, t, 'espera', 1); ros.parts.armL.rotation.x = -1.3; ros.head.rotation.x = .2; glob.position.set(x, ros.root.position.y + 2.1 + Math.sin(t * 2) * .05, z); },
  };
}
