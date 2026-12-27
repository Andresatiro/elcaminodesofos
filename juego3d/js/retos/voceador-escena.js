// Escena del voceador: carrito de periódicos en la esquina de la Plaza de Bolívar con la calle 10.
import * as THREE from 'three';
import { npc, gesto, globo, cerca, V, textura } from './props.js?v=12';
import { cx, cz, solid } from '../mundo.js?v=12';

export function crearEscenaVoceador(scene) {
  const bx0 = cx(3) + 5, bz0 = cz(10) + 5;            // esquina noroccidental de la plaza
  const [ax, az] = cerca(bx0 + 4, bz0 + 2.2);
  const anibal = npc(scene, { figura: 'hombre', piel: '#b98257', pelo: 'corto', colorPelo: '#8e8e8e', camiseta: '#f4f1ea', estampado: 'ninguno', pantalon: 'caqui', zapatos: '#8a5a2b', cabeza: 'sombrero', cara: 'ninguna', espalda: 'ninguno' }, ax, az, 0);
  // carrito
  const g = new THREE.Group(); g.position.copy(V(ax + 1.4, az + .4)); g.rotation.y = -.3; scene.add(g);
  const madera = new THREE.MeshLambertMaterial({ color: '#7a2f1e' });
  const caja = new THREE.Mesh(new THREE.BoxGeometry(1.3, .7, .7), madera); caja.position.y = .75; g.add(caja);
  for (const x of [-.5, .5]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.22, .05, 6, 16), new THREE.MeshLambertMaterial({ color: '#222' })); r.position.set(x, .25, .38); g.add(r); }
  const letrero = textura(256, 64, (c, w, h) => { c.fillStyle = '#E8E017'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b0f2e'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText('LA GACETA DEL CENTRO', w / 2, 42); });
  const tabla = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .32), new THREE.MeshLambertMaterial({ map: letrero })); tabla.position.set(0, 1.55, .0); g.add(tabla);
  const poste = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .05), madera); poste.position.set(0, 1.3, 0); g.add(poste);
  const papel = new THREE.MeshLambertMaterial({ color: '#f3efe4' });
  const pilas = [];
  for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.36, .3, .5), papel); p.position.set(-.4 + k * .4, 1.25, 0); g.add(p); pilas.push(p); }
  solid(ax + .6, az - .2, ax + 2.2, az + 1, 1.2);
  const glob = globo('?'); scene.add(glob);
  let grita = false;
  return {
    centro: V(ax, az), puntos: () => [{ tipo: 'npc', id: 'anibal', x: ax, z: az, r: 2.8 }],
    vender(n) { pilas.forEach((p, k) => { p.scale.y = k < n ? .25 : 1; p.position.y = k < n ? 1.13 : 1.25; }); },
    gritar(v) { grita = v; },
    reiniciar() { this.vender(0); },
    update(dt, t) {
      gesto(anibal, t, grita ? 'grita' : 'lee', 0);
      if (!grita) { anibal.head.rotation.y = Math.sin(t * .5) * .3; }
      glob.position.set(anibal.root.position.x, anibal.root.position.y + 2, anibal.root.position.z); glob.visible = !grita;
    },
  };
}
