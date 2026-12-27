// Escena del caso del Panóptico: inspectora, vigilante, charcos, ventana del ala sur y caseta con el tablero de la luz.
import * as THREE from 'three';
import { npc, gesto, destello, cerca, V, mirar, textura, globo } from './props.js?v=12';
import { solid, open, isWalk } from '../mundo.js?v=12';

export function crearEscenaPanoptico(scene) {
  const grupo = new THREE.Group(); scene.add(grupo);
  // abre la portada del muro (calle 10) para poder entrar al jardín del Panóptico
  open(-332.6, -7.5, -327.4, -3.5);
  const [ix, iz] = cerca(-330, -9), [rx, rz] = cerca(-324.5, -13);
  const insp = npc(scene, { figura: 'mujer', piel: '#8d5a3b', pelo: 'mono', colorPelo: '#1d1512', camiseta: '#1d3557', estampado: 'ninguno', pantalon: 'negro', zapatos: '#2b2b2b', cabeza: 'ninguno', cara: 'gafas', espalda: 'ninguno' }, ix, iz);
  const ramiro = npc(scene, { figura: 'hombre', piel: '#d9a77c', pelo: 'rapado', colorPelo: '#8e8e8e', camiseta: '#3d4a5c', estampado: 'ninguno', pantalon: 'negro', zapatos: '#111111', cabeza: 'gorra', cara: 'ninguna', espalda: 'ninguno' }, rx, rz);
  mirar(insp, rx, rz); mirar(ramiro, ix, iz);
  const glob = globo('?'); glob.position.copy(V(ix, iz, 2.1)); scene.add(glob);
  // charcos
  const charco = new THREE.MeshLambertMaterial({ color: '#6d5a4a', transparent: true, opacity: .75, depthWrite: false });
  const brillo = new THREE.MeshBasicMaterial({ color: '#9fb4c4', transparent: true, opacity: .35, depthWrite: false });
  for (const [x, z, r] of [[-328, -16, 1.6], [-331.5, -19, 1.1], [-325, -20.5, .9], [-334, -14, 1.2], [-322.5, -17.5, .8], [-330, -11, .7]]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), charco); m.rotation.x = -Math.PI / 2; m.scale.set(1, .7 + Math.random() * .3, 1); m.position.set(x, .035, z); grupo.add(m);
    const b = new THREE.Mesh(new THREE.CircleGeometry(r * .55, 14), brillo); b.rotation.x = -Math.PI / 2; b.position.set(x + .2, .04, z - .1); grupo.add(b);
  }
  // ventana con rejas en la cara sur del brazo de la cruz
  {
    const zf = -26.42, x0 = -330;
    const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshLambertMaterial({ color: '#2b3440' })); vidrio.position.set(x0, 2.6, zf); grupo.add(vidrio);
    const marco = new THREE.MeshLambertMaterial({ color: '#7a5a3c' });
    for (const [w, h, x, y] of [[1.6, .12, 0, 3.55], [1.6, .12, 0, 1.65], [.12, 2, -.75, 2.6], [.12, 2, .75, 2.6]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), marco); b.position.set(x0 + x, y, zf + .03); grupo.add(b); }
    const hierro = new THREE.MeshLambertMaterial({ color: '#2a2a2a' });
    for (let k = -2; k <= 2; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.85, 6), hierro); b.position.set(x0 + k * .28, 2.6, zf + .12); grupo.add(b); }
    const alf = new THREE.Mesh(new THREE.BoxGeometry(1.7, .08, .35), new THREE.MeshLambertMaterial({ color: '#cfc7b8' })); alf.position.set(x0, 1.6, zf + .18); grupo.add(alf);
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshBasicMaterial({ map: textura(64, 64, g => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a / 16 * Math.PI) * 64, Math.sin(a / 16 * Math.PI) * 64); g.stroke(); } for (let r = 10; r < 64; r += 10) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI / 2); g.stroke(); } }), transparent: true, depthWrite: false })); tela.position.set(x0 - .55, 3.35, zf + .14); grupo.add(tela);
    // cinta de la escena
    const cinta = new THREE.MeshBasicMaterial({ color: '#f2d21b' });
    for (const x of [-333.5, -326.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1, 6), new THREE.MeshLambertMaterial({ color: '#333' })); p.position.set(x, .5, -24); grupo.add(p); }
    const c = new THREE.Mesh(new THREE.BoxGeometry(7, .08, .01), cinta); c.position.set(-330, .9, -24); grupo.add(c);
  }
  // caseta del vigilante junto al muro occidental
  const cx0 = -345.6, cz0 = -14;
  {
    const pared = new THREE.MeshLambertMaterial({ color: '#d8cdb4' }), techo = new THREE.MeshLambertMaterial({ color: '#9e5a3c' });
    const cas = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 2.4), pared); cas.position.set(cx0 + .6, 1.2, cz0); cas.castShadow = true; grupo.add(cas);
    const tc = new THREE.Mesh(new THREE.BoxGeometry(2.6, .15, 2.8), techo); tc.position.set(cx0 + .6, 2.47, cz0); grupo.add(tc);
    const puerta = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.9), new THREE.MeshLambertMaterial({ color: '#5a3d22', side: THREE.DoubleSide })); puerta.position.set(cx0 + 1.71, .95, cz0 - .5); puerta.rotation.y = Math.PI / 2 + .9; grupo.add(puerta);
    solid(cx0 - .5, cz0 - 1.2, cx0 + 1.7, cz0 + 1.2, 2.5);
  }
  const tablero = new THREE.Group(); tablero.position.set(cx0 + 1.72, 1.4, cz0 + .55); tablero.rotation.y = Math.PI / 2;
  { const caja = new THREE.Mesh(new THREE.BoxGeometry(.45, .6, .1), new THREE.MeshLambertMaterial({ color: '#8a9096' })); tablero.add(caja); const pal = new THREE.Mesh(new THREE.BoxGeometry(.06, .22, .06), new THREE.MeshLambertMaterial({ color: '#c0392b' })); pal.position.set(0, -.08, .08); pal.rotation.x = .6; tablero.add(pal); }
  tablero.visible = false; grupo.add(tablero);
  const P = { charcos: [-328, -16], botas: [rx, rz], ventana: [-330, -24.6], tablero: [cx0 + 2.6, cz0 + .55] };
  const dest = {};
  for (const [id, [x, z]] of Object.entries(P)) { const s = destello(); s.position.copy(V(x, z, id === 'ventana' ? 2.4 : id === 'botas' ? .5 : id === 'tablero' ? 1.6 : .4)); grupo.add(s); dest[id] = s; }
  return {
    centro: V(ix, iz),
    puntos: () => [{ tipo: 'npc', id: 'inspectora', x: ix, z: iz, r: 2.6 }, ...Object.entries(P).map(([id, [x, z]]) => ({ tipo: 'pista', id, x, z, r: id === 'charcos' ? 2.6 : 2.2 }))],
    mostrarTablero(v) { tablero.visible = v; },
    reiniciar() { },
    update(dt, t, jug, fase, alcance, vistas) {
      glob.visible = fase !== 'hecho'; glob.position.y = insp.root.position.y + 2.1 + Math.sin(t * 2) * .05;
      gesto(insp, t, 'charla', 0); gesto(ramiro, t, 'espera', 3);
      ramiro.parts.armL.rotation.x = ramiro.parts.armR.rotation.x = -.15;
      for (const [id, s] of Object.entries(dest)) {
        const d = Math.hypot(s.position.x - jug.x, s.position.z - jug.z);
        s.visible = fase === 'investigar' && !vistas.includes(id) && (id !== 'tablero' || tablero.visible) && d < alcance;
        s.material.opacity = .55 + .45 * Math.sin(t * 3 + d);
      }
    },
  };
}
