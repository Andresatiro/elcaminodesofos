// Escena del reto del semáforo: esquina de la calle 10 con carrera 4, Tomás, la joven del violín y un semáforo peatonal.
import * as THREE from 'three';
import { npc, gesto, caminarA, globo, cerca, V, mirar } from './props.js?v=12';
import { cx } from '../mundo.js?v=12';

export function crearEscenaSemaforo(scene) {
  const X = cx(4) + 6.5;                     // esquina oriental de la carrera 4
  const [tx, tz] = cerca(X, 4.4), [jx, jz] = cerca(X, -4.4);
  const tomas = npc(scene, { figura: 'hombre', piel: '#d9a77c', pelo: 'rizado', colorPelo: '#1d1512', camiseta: '#e9a23b', estampado: 'sol', pantalon: 'jean', zapatos: '#c0392b', cabeza: 'gorra', cara: 'ninguna', espalda: 'morral' }, tx, tz, Math.PI);
  tomas.root.scale.setScalar(.8);
  const joven = npc(scene, { figura: 'mujer', piel: '#b98257', pelo: 'cola', colorPelo: '#1d1512', camiseta: '#ffffff', estampado: 'nota', pantalon: 'negro', zapatos: '#2b2b2b', cabeza: 'ninguno', cara: 'ninguna', espalda: 'ninguno' }, jx, jz, 0);
  // estuche de violín y sombrilla
  const est = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .5, 4, 10), new THREE.MeshLambertMaterial({ color: '#1b1b1b' })); est.scale.set(1, 1, .5); est.position.set(.05, 1.2, -.2); est.rotation.z = .35; joven.body.add(est);
  const somb = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, .8, 6), new THREE.MeshLambertMaterial({ color: '#584C9A' })); somb.position.set(0, -.5, .05); joven.parts.armR.add(somb);
  const carpeta = new THREE.Mesh(new THREE.BoxGeometry(.03, .3, .22), new THREE.MeshLambertMaterial({ color: '#dfe9f5', transparent: true, opacity: .8 })); carpeta.position.set(-.08, -.35, .05); joven.parts.armL.add(carpeta);
  // semáforos peatonales en las dos esquinas
  const luz = c => new THREE.MeshBasicMaterial({ color: c });
  const semaforos = [[tx + 1.4, tz + .6, Math.PI], [jx + 1.4, jz - .6, 0]].map(([x, z, yaw]) => {
    const g = new THREE.Group(); g.position.copy(V(x, z)); g.rotation.y = yaw;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, 2.6, 8), new THREE.MeshLambertMaterial({ color: '#3b3f45' })); poste.position.y = 1.3; g.add(poste);
    const caja = new THREE.Mesh(new THREE.BoxGeometry(.32, .62, .22), new THREE.MeshLambertMaterial({ color: '#23262b' })); caja.position.y = 2.75; g.add(caja);
    const roja = new THREE.Mesh(new THREE.CircleGeometry(.1, 16), luz('#ff3b2f')); roja.position.set(0, 2.9, -.115); roja.rotation.y = Math.PI; g.add(roja);
    const verde = new THREE.Mesh(new THREE.CircleGeometry(.1, 16), luz('#1d3b23')); verde.position.set(0, 2.6, -.115); verde.rotation.y = Math.PI; g.add(verde);
    scene.add(g); return { roja, verde };
  });
  const setVerde = on => semaforos.forEach(s => { s.roja.material.color.set(on ? '#3a1714' : '#ff3b2f'); s.verde.material.color.set(on ? '#3dff6a' : '#1d3b23'); });
  mirar(tomas, jx, jz); mirar(joven, tx, tz);
  const g = globo('?'); scene.add(g);
  const tel = new THREE.Mesh(new THREE.BoxGeometry(.05, .1, .02), new THREE.MeshLambertMaterial({ color: '#111' })); tel.position.set(0, -.55, .05); tel.visible = false; joven.parts.armL.add(tel);
  let anim = null, llamando = false;
  return {
    centro: V(tx, tz), puntos: () => [{ tipo: 'npc', id: 'tomas', x: tx, z: tz, r: 3.2 }],
    ocupada: () => !!anim,
    llamada(on) { llamando = on; tel.visible = on; },
    cruzar() {
      setVerde(true);
      return new Promise(res => { anim = { ruta: [[jx, 0], [jx + 8, tz], [jx + 40, tz]], k: 0, res, t: 0, fin: false }; });
    },
    reiniciar() { anim = null; joven.root.visible = true; joven.root.position.copy(joven.casa); mirar(joven, tx, tz); setVerde(false); },
    update(dt, t) {
      g.position.set(tomas.root.position.x, tomas.root.position.y + 1.75, tomas.root.position.z); g.visible = !anim;
      gesto(tomas, t, 'charla', 1);
      if (anim) {
        anim.t += dt; const [x, z] = anim.ruta[anim.k];
        if (caminarA(joven, x, z, dt, 2.6, anim.t)) {
          anim.k++;
          if (anim.k === 2 && !anim.fin) { anim.fin = true; const r = anim.res; setTimeout(r, 50); }
          if (anim.k >= anim.ruta.length) { joven.root.visible = false; anim = null; setTimeout(() => this.reiniciar(), 15000); }
        }
      } else if (joven.root.visible) {
        if (llamando) { joven.parts.armL.rotation.x = -2.6; joven.head.rotation.y = .3; } else { gesto(joven, t, 'espera', 2); joven.parts.armL.rotation.x = Math.sin(t * .8) > .7 ? -1.2 : -.2; }
      }
    },
  };
}
