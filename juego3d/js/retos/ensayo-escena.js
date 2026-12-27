// Escena del ensayo: Lucía, la guardaparques, y seis hojas que revolotean entre los frailejones.
import * as THREE from 'three';
import { npc, gesto, globo, V, cerca, destello, textura } from './props.js?v=12';

export function crearEscenaEnsayo(scene, lx, lz, puntosHojas) {
  const [ox, oz] = cerca(lx, lz);
  const lucia = npc(scene, { figura: 'mujer', piel: '#d9a77c', pelo: 'trenzas', colorPelo: '#1d1512', camiseta: '#2f6b2a', estampado: 'frailejon', pantalon: 'caqui', zapatos: '#8a5a2b', cabeza: 'gorro', cara: 'ninguna', espalda: 'morral' }, ox, oz);
  const papel = new THREE.MeshLambertMaterial({ map: textura(64, 80, c => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, 64, 80); c.fillStyle = '#9aa'; for (let l = 0; l < 9; l++) c.fillRect(8, 10 + l * 7, 48 - (l % 3) * 6, 2); }), side: THREE.DoubleSide });
  const ids = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
  const hojas = puntosHojas.map(([x, z], k) => { const [hx, hz] = cerca(x, z); const m = new THREE.Mesh(new THREE.PlaneGeometry(.32, .42), papel); m.position.copy(V(hx, hz, .5)); scene.add(m); const d = destello(); d.position.copy(V(hx, hz, 1)); scene.add(d); return { id: ids[k], x: hx, z: hz, m, d, f: Math.random() * 6 }; });
  const glob = globo('!'); scene.add(glob);
  let recogidas = [];
  return {
    centro: V(ox, oz),
    puntos: () => [{ tipo: 'npc', id: 'lucia', x: ox, z: oz, r: 3 }, ...hojas.map(h => ({ tipo: 'hoja', id: h.id, x: h.x, z: h.z, r: 2.2 }))],
    hojas(lista) { recogidas = lista; hojas.forEach(h => { h.m.visible = !lista.includes(h.id); }); },
    reiniciar() { this.hojas([]); },
    update(dt, t, jug, fase, alcance) {
      gesto(lucia, t, 'charla', 3); glob.position.set(ox, lucia.root.position.y + 2.1 + Math.sin(t * 2) * .05, oz);
      for (const h of hojas) {
        if (!h.m.visible) { h.d.visible = false; continue; }
        h.m.position.y = V(h.x, h.z).y + .45 + Math.sin(t * 2 + h.f) * .25; h.m.rotation.set(Math.sin(t * 1.7 + h.f) * .8, t * 1.3 + h.f, Math.cos(t * 1.1 + h.f) * .6);
        const d = Math.hypot(h.x - jug.x, h.z - jug.z); h.d.visible = fase === 'investigar' && d < alcance * 2; h.d.material.opacity = .5 + .4 * Math.sin(t * 3 + h.f);
      }
    },
  };
}
