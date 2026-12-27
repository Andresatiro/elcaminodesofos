// Escena del eco: una peña grande con letrero; ondas que salen cuando el eco habla.
import * as THREE from 'three';
import { V, textura } from './props.js?v=12';
import { solidCircle } from '../mundo.js?v=12';

export function crearEscenaEco(scene, px, pz, rx, rz) {
  const peña = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 1), new THREE.MeshLambertMaterial({ color: '#7d7a72', flatShading: true }));
  peña.scale.set(1.4, 1.1, .8); peña.position.copy(V(rx, rz, 2.5)); peña.rotation.y = Math.atan2(px - rx, pz - rz); peña.castShadow = true; scene.add(peña); solidCircle(rx, rz, 6.5, 8);
  const g = new THREE.Group(); g.position.copy(V(px, pz)); g.rotation.y = Math.atan2(rx - px, rz - pz) + Math.PI; scene.add(g);
  const madera = new THREE.MeshLambertMaterial({ color: '#6b4a32' });
  const poste = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.3, .1), madera); poste.position.y = .65; g.add(poste);
  const tx = textura(256, 96, (c, w, h) => { c.fillStyle = '#a07a4e'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b2a20'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('PEÑA DEL ECO', w / 2, 42); c.font = '18px sans-serif'; c.fillText('Habla fuerte…', w / 2, 74); });
  const tabla = new THREE.Mesh(new THREE.BoxGeometry(1.2, .45, .05), [madera, madera, madera, madera, new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx })]); tabla.position.y = 1.35; g.add(tabla);
  const ondas = [0, 1, 2].map(k => { const o = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 6, 40), new THREE.MeshBasicMaterial({ color: '#E8E017', transparent: true, opacity: 0, depthWrite: false })); o.position.copy(V(rx, rz, 4)); o.lookAt(V(px, pz, 4)); scene.add(o); return o; });
  let habla = false;
  return {
    centro: V(px, pz), puntos: () => [{ tipo: 'npc', id: 'eco', x: px, z: pz, r: 3.2 }],
    hablar(v) { habla = v; }, reiniciar() { },
    update(dt, t) { ondas.forEach((o, k) => { const f = ((t * .6 + k / 3) % 1); o.scale.setScalar(1 + f * 5); o.material.opacity = (habla ? .5 : .18) * (1 - f); }); },
  };
}
