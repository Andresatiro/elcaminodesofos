// Medios de transporte del camino: ala delta (con sus atalayas de despegue) y la chiva del cañón.
import * as THREE from 'three';
import { groundY } from './mundo.js?v=12';

const M = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// vela del ala delta (triángulo con franjas) y barra de control
export function alaDelta() {
  const g = new THREE.Group();
  const vela = new THREE.BufferGeometry();
  vela.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 1.6, -3.4, 0, -1.2, 0, .35, -.9, 0, 0, 1.6, 0, .35, -.9, 3.4, 0, -1.2], 3));
  vela.setAttribute('uv', new THREE.Float32BufferAttribute([.5, 1, 0, 0, .5, .1, .5, 1, .5, .1, 1, 0], 2));
  vela.computeVertexNormals();
  const franjas = tex(128, 64, (c, w, h) => { const cols = ['#5A1745', '#E8E017', '#584C9A', '#E8E017', '#5A1745']; cols.forEach((k, i) => { c.fillStyle = k; c.fillRect(i * w / 5, 0, w / 5 + 1, h); }); });
  g.add(new THREE.Mesh(vela, new THREE.MeshLambertMaterial({ map: franjas, side: THREE.DoubleSide })));
  const tubo = M('#2b2b2b');
  for (const [a, b] of [[[0, -.05, 1.6], [0, -.05, -.9]], [[-3.3, -.05, -1.15], [3.3, -.05, -1.15]], [[0, -.05, .2], [0, -1.5, .1]], [[-.6, -1.5, .1], [.6, -1.5, .1]]]) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, L, 6), tubo); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m);
  }
  return g;
}

// atalaya de madera con plataforma, escalera y manga de viento
export function atalaya(scene, x, z, nombre, alto = 7) {
  const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); scene.add(g);
  const madera = M('#7a5a3c'), oscura = M('#5a3d22');
  for (const [px, pz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.22, alto, .22), oscura); p.position.set(px, alto / 2, pz); g.add(p); }
  const piso = new THREE.Mesh(new THREE.BoxGeometry(3.4, .2, 3.4), madera); piso.position.y = alto; g.add(piso);
  for (const [w, d, px, pz] of [[3.4, .1, 0, -1.65], [3.4, .1, 0, 1.65], [.1, 3.4, -1.65, 0], [.1, 3.4, 1.65, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, .1, d), madera); b.position.set(px, alto + .9, pz); g.add(b); }
  const esc = new THREE.Mesh(new THREE.BoxGeometry(.7, .1, alto * 1.15), madera); esc.position.set(0, alto / 2, 1.3 + alto * .28); esc.rotation.x = -1.05; g.add(esc);
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.4, 6), oscura); mastil.position.set(1.4, alto + 1.2, -1.4); g.add(mastil);
  const manga = new THREE.Mesh(new THREE.ConeGeometry(.22, .9, 10, 1, true), new THREE.MeshLambertMaterial({ color: '#e4572e', side: THREE.DoubleSide })); manga.rotation.z = Math.PI / 2; manga.position.set(1.85, alto + 2.2, -1.4); g.add(manga);
  const cartel = tex(256, 64, (c, w, h) => { c.fillStyle = '#5A1745'; c.fillRect(0, 0, w, h); c.fillStyle = '#E8E017'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.fillText(nombre.toUpperCase(), w / 2, 40); });
  const t = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshLambertMaterial({ map: cartel, side: THREE.DoubleSide })); t.position.set(0, alto + 1.5, 1.7); g.add(t);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, manga, alto };
}

// chiva escalera: carrocería de madera pintada, bancas abiertas y parrilla con equipaje
export function chiva() {
  const g = new THREE.Group();
  const pint = tex(256, 64, (c, w, h) => { const cols = ['#c0392b', '#E8E017', '#2e86ab', '#3d8b40', '#e07a2c', '#5A1745']; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(0, i * h / 6, w, h / 6 + 1); } c.fillStyle = '#fff'; c.font = 'bold 20px sans-serif'; c.fillText('LA CONSENTIDA DEL COMBEIMA', 8, 26); for (let k = 0; k < 8; k++) { c.fillStyle = '#E8E017'; c.beginPath(); c.arc(16 + k * 32, 52, 6, 0, 7); c.fill(); } });
  const lat = new THREE.MeshLambertMaterial({ map: pint }), techo = M('#f4f1ea'), negro = M('#1b1b1b');
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 7.2), [lat, lat, techo, negro, M('#E8E017'), M('#c0392b')]); base.position.y = 1.0; g.add(base);
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.2, 1.8), M('#c0392b')); cabina.position.set(0, 1.1, 4.4); g.add(cabina);
  const capo = new THREE.Mesh(new THREE.BoxGeometry(1.8, .7, 1.3), M('#E8E017')); capo.position.set(0, .85, 5.9); g.add(capo);
  for (const z of [-3.4, 3.4]) for (const x of [-1.2, 1.2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.3, .12), M('#7a5a3c')); p.position.set(x, 2.1, z); g.add(p); }
  for (const z of [-2.2, -1, .2, 1.4, 2.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.3, .1), M('#7a5a3c')); p.position.set(-1.2, 2.1, z); g.add(p); const q = p.clone(); q.position.x = 1.2; g.add(q); }
  const t = new THREE.Mesh(new THREE.BoxGeometry(2.6, .15, 7.6), techo); t.position.y = 2.8; g.add(t);
  const colores = ['#2e86ab', '#e07a2c', '#3d8b40', '#5A1745', '#8a5a2b'];
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5 + Math.random() * .3, .35, .5), M(colores[k % 5])); b.position.set((Math.random() - .5) * 1.6, 3.05, -3 + k * .9); g.add(b); }
  const rueda = new THREE.CylinderGeometry(.48, .48, .35, 14); rueda.rotateZ(Math.PI / 2);
  for (const z of [-2.5, 4.4]) for (const x of [-1.15, 1.15]) { const r = new THREE.Mesh(rueda, negro); r.position.set(x, .48, z); g.add(r); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// letrero de paradero
export function paradero(scene, x, z, yaw, nombre) {
  const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = yaw; scene.add(g);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.4, 6), M('#3b3f45')); p.position.y = 1.2; g.add(p);
  const c = tex(256, 96, (cx, w, h) => { cx.fillStyle = '#2e86ab'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#fff'; cx.font = 'bold 26px sans-serif'; cx.textAlign = 'center'; cx.fillText('PARADERO', w / 2, 36); cx.font = 'bold 22px sans-serif'; cx.fillText(nombre, w / 2, 72); });
  const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .42), new THREE.MeshLambertMaterial({ map: c, side: THREE.DoubleSide })); t.position.y = 2.3; g.add(t);
  return g;
}
