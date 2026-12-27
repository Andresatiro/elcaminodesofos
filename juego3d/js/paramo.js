// Territorio 3 · Detrás de las líneas: de El Rancho al borde del glaciar del Nevado del Tolima.
// Sendero comprimido por los pisos que atraviesa la ruta sur: bosque de niebla, La Cueva (≈3700 m),
// el páramo de los Cuatromiles con sus frailejones, el superpáramo (arenales) y el glaciar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearCorredor } from './corredor.js?v=12';
import { useGrid, solid, solidCircle, openCircle, isWalk, rnd, rr, pick, canvasTex, Builder, col, texShop, nearFade, fondoCielo } from './mundo.js?v=12';

export const PB = { x0: -70, x1: 820, z0: -260, z1: 260 };
const CTRL = [[-70, 0], [-25, 0], [15, 20], [45, -10], [80, 22], [110, -12], [145, 18], [180, -15], [215, 15], [250, -5], [290, 0], [330, 10], [380, -20], [430, 15], [480, -10], [530, 20], [580, 5], [630, -15], [680, 0], [720, 5], [760, 5], [820, 5]];
const ELEV = [[-70, 0], [0, 1], [140, 30], [280, 58], [310, 61], [345, 64], [560, 78], [690, 104], [760, 112], [820, 116]];
const noise = (x, z) => Math.sin(x * .045 + 1.3) * Math.cos(z * .052) + .55 * Math.sin(x * .11 + z * .09) + .3 * Math.cos(x * .23 - z * .19);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// pisos: 0 bosque, 1 páramo, 2 superpáramo, 3 glaciar (con transiciones suaves)
const pesos = x => { const a = smooth(290, 340, x), b = smooth(540, 590, x), c = smooth(680, 705, x); return [1 - a, a * (1 - b), b * (1 - c), c]; };
export const banda = x => { const w = pesos(x); return 4.6 * w[0] + 42 * w[1] + 26 * w[2] + 18 * w[3]; };
const streamS = -9.5;
function perfil(i, s, x, z, R) {
  const e = R.y[i], X = R.x[i], w = pesos(X), a = Math.abs(s), n = noise(x, z);
  const flat = a < 2 ? 0 : 1;
  // bosque: ladera transversal con quebrada en el costado bajo
  let hb = e + flat * (s * .42 + (a > 8 ? Math.pow(a - 8, 1.38) * .5 : 0) + n * Math.min(1, a / 8) * 2.5) - 2.6 * Math.exp(-(((s - streamS) / 2.2) ** 2));
  // páramo: altiplano ondulado que se levanta a lado y lado
  const hp = e + flat * (n * 2.2 * Math.min(1, a / 8) + (a > 46 ? Math.pow(a - 46, 1.38) * .62 : 0));
  // superpáramo: arenales y rocas
  const hs = e + flat * (n * 3 * Math.min(1, a / 6) + (a > 28 ? Math.pow(a - 28, 1.4) * .7 : 0));
  // glaciar: pendiente nevada que sube hacia la cumbre
  const hg = e + flat * (n * 1.5 + (a > 20 ? Math.pow(a - 20, 1.4) * .7 : 0)) + Math.max(0, X - 740) * .6;
  return hb * w[0] + hp * w[1] + hs * w[2] + hg * w[3];
}
const K = crearCorredor({ bounds: PB, ctrl: CTRL, elev: ELEV, profile: perfil, NS: 1900 });
const { NS, LW, LH, LHGT, LSV, LIV, locate, idxAtX, at, angAt, latS } = K;
export const RUTA3 = K.R;
export { locate };
export const suelo3 = K.suelo;
export const G3 = K.grid;
export const pesosX = pesos;

const iCueva = idxAtX(300), iCharca = idxAtX(440), iHito = idxAtX(728), iBack = idxAtX(-52);
const charca = (() => { const [x, z] = at(iCharca, -20); return { x, z, r: 8 }; })();
export const STATIONS3 = [
  (() => { const [x, z] = at(iCueva, 2.6); return { id: 8, x, z, lugar: 'La Cueva', destino: 'La Cueva, al salir del bosque de niebla', ref: 'cerca de 3700 m' }; })(),
  (() => { const [x, z] = at(iCharca, -9); return { id: 9, x, z, lugar: 'Páramo de los Cuatromiles', destino: 'el páramo de los Cuatromiles', ref: 'entre frailejones' }; })(),
  (() => { const [x, z] = at(iHito, 0); return { id: 10, x, z, lugar: 'Borde del glaciar', destino: 'el borde del glaciar', ref: 'Nevado del Tolima' }; })(),
];
export const GATES3 = { back: { x: at(iBack, 0)[0], z: at(iBack, 0)[1] } };
export const SPAWN3 = (() => { const i = idxAtX(-38); const [x, z] = at(i, .8); return { x, z, yaw: angAt(i) }; })();
export const LABELS3 = [], PLAQUES3 = [], SPOTS3 = [], HERD3 = [], BIRDS3 = [], MAP3 = { labels: [] };
export const CUMBRE = { x: 1010, y: 120, z: 10 };
export const STREAM_S = streamS;
export const streamDist = (x, z) => { const L = locate(x, z); return L.e !== undefined && K.R.x[L.i] < 300 ? Math.abs(L.s - streamS) : null; };

export function buildParamo(scene, quality) {
  const hi = quality === 'alta';
  useGrid(G3);
  const out = { update: [] };
  // ---------- caminabilidad ----------
  for (let j = 0; j < G3.GH; j++) for (let i = 0; i < G3.GW; i++) {
    const x = PB.x0 + i + .5, z = PB.z0 + j + .5, [s, ii] = latS(x, z), k = j * G3.GW + i;
    const b = banda(K.R.x[ii]);
    if (Math.abs(s) < b && ii > 6 && ii < NS - 30) G3.walk[k] = 1; else G3.hgt[k] = K.suelo(x, z);
  }
  // claro de El Rancho
  for (let d = -30; d <= 60; d += 1) for (let so = -14; so <= 14; so += 1) { const ii = idxAtX(-52) + d; if (ii < 6) continue; const [x, z] = at(ii, so); if (so > -8) openCircle(x, z, .8); }
  // ---------- cielo, montañas y cumbre ----------
  fondoCielo(scene);
  const geos = [];
  const mk = (x, z, r, h, c, y0 = 0) => { const g = new THREE.ConeGeometry(r, h, 7, 2).translate(x, y0 + h / 2 - 2, z); const cc = new THREE.Color(c), arr = []; for (let q = 0; q < g.attributes.position.count; q++) { const y = g.attributes.position.getY(q) - y0; const kk = .78 + .32 * (y / h); arr.push(cc.r * kk, cc.g * kk, cc.b * kk); } g.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3)); geos.push(g); };
  for (let k = 0; k < 44; k++) { const x = rr(-250, 950), side = rnd() < .5 ? -1 : 1; const far = x > 400; mk(x, side * rr(290, 480), rr(110, 190), rr(140, 260), far ? pick(['#8a7f6e', '#9a9080', '#7d8a6a']) : pick(['#3f6b38', '#4a7840', '#557f42']), x > 400 ? 40 : 0); }
  scene.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(300, 360, 14, 4), new THREE.MeshLambertMaterial({ color: '#8d8a86', flatShading: true }));
  cone.position.set(CUMBRE.x, CUMBRE.y + 140, CUMBRE.z); scene.add(cone);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(205, 247, 14, 3), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }));
  cap.position.set(CUMBRE.x, CUMBRE.y + 140 + 57, CUMBRE.z); scene.add(cap);
  LABELS3.push({ x: CUMBRE.x, y: CUMBRE.y + 340, z: CUMBRE.z, t: 'Cumbre del Nevado del Tolima', size: 20, far: true });

  // ---------- terreno por pisos ----------
  const cBosque = [col('#2f5a2f'), col('#3d6b37'), col('#4a7a3c')], cPar = [col('#a69a5c'), col('#8f9a5a'), col('#b8a868')], cSup = [col('#8a7f72'), col('#9b9184'), col('#766c62')], cNieve = col('#e2e8ee'), cRoca = col('#7c776f'), cSend = col('#8a6a4a'), cTierra = col('#9a8a6a'), cAgua = col('#7c8a7a');
  const tmp = new THREE.Color();
  const geo = K.malla((c, v) => {
    const w = pesos(K.R.x[v.i]), k = (Math.sin(v.x * .9 + v.z * 1.7) + 1) / 2, a = Math.abs(v.s);
    c.setRGB(0, 0, 0);
    const add = (cc, f) => { c.r += cc.r * f; c.g += cc.g * f; c.b += cc.b * f; };
    add(tmp.copy(cBosque[k < .33 ? 0 : k < .66 ? 1 : 2]), w[0]); add(tmp.copy(cPar[k < .33 ? 0 : k < .66 ? 1 : 2]), w[1]); add(tmp.copy(cSup[k < .33 ? 0 : k < .66 ? 1 : 2]), w[2]); add(cNieve, w[3]);
    if (v.slope > 1.1) c.lerp(cRoca, Math.min(.7, v.slope - 1.1));
    if (w[3] < .5 && v.h - v.e > 70) c.lerp(cNieve, Math.min(1, (v.h - v.e - 70) / 40));   // nieve en lo alto de las montañas
    if (a < (w[0] > .5 ? 1.6 : 1.1)) c.copy(w[3] > .5 ? tmp.set('#d9dee3') : w[2] > .5 ? cTierra : cSend);
    if (w[0] > .3 && Math.abs(v.s - streamS) < 1.3) c.lerp(cAgua, .6);
  }, hi ? 1 : 2);
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); ground.receiveShadow = hi; scene.add(ground);

  // ---------- quebrada del bosque ----------
  const flowTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#5c9fbf'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${rr(.15, .5)})`; g.fillRect(rr(0, w), rr(0, h), rr(3, 12), rr(6, 26)); } });
  flowTex.repeat.set(1, .15);
  {
    const p = [], u = [], idx = []; let n = 0; const iEnd = idxAtX(300);
    for (let i = 0; i < iEnd; i += 2) { for (const side of [-1, 1]) { const [x, z] = at(i, streamS + side * 1.4); p.push(x, K.suelo(...at(i, streamS)) + .5, z); u.push(side < 0 ? 0 : 1, i * .25); } if (n) idx.push((n - 1) * 2, n * 2, (n - 1) * 2 + 1, (n - 1) * 2 + 1, n * 2, n * 2 + 1); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: flowTex, side: THREE.DoubleSide, transparent: true, opacity: .9 })));
    out.update.push(t => { flowTex.offset.y = t * .8; });
  }
  // charca del páramo
  {
    const y = K.suelo(charca.x, charca.z);
    const m = new THREE.Mesh(new THREE.CircleGeometry(charca.r, 28), new THREE.MeshPhongMaterial({ color: '#5b8fb0', shininess: 100, specular: '#e8f4ff', transparent: true, opacity: .92 }));
    m.rotation.x = -Math.PI / 2; m.position.set(charca.x, y + .35, charca.z); scene.add(m);
    solidCircle(charca.x, charca.z, charca.r + .5, 0);
    BIRDS3.push([charca.x, charca.z]);
  }

  // ---------- El Rancho: piscina termal antigua y cabañas cerradas ----------
  const plain = new Builder(), shop = new Builder();
  {
    const i0 = idxAtX(-30), [px, pz] = at(i0, 9), y = K.suelo(px, pz);
    const pool = new Builder(); pool.box(-4, -3, 4, -2.6, 0, .6, col('#b7ae9e'), col('#d8d0c2')); pool.box(-4, 2.6, 4, 3, 0, .6, col('#b7ae9e'), col('#d8d0c2')); pool.box(-4, -3, -3.6, 3, 0, .6, col('#b7ae9e'), col('#d8d0c2')); pool.box(3.6, -3, 4, 3, 0, .6, col('#b7ae9e'), col('#d8d0c2'));
    plain.append(pool, px, y, pz, angAt(i0));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.2), new THREE.MeshPhongMaterial({ color: '#8fb9a8', shininess: 60 })); water.rotation.set(-Math.PI / 2, 0, -angAt(i0)); water.position.set(px, y + .4, pz); scene.add(water);
    solidCircle(px, pz, 4.6, y + 1);
    // vapor
    const vt = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false);
    const puffs = [];
    for (let k = 0; k < 10; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: vt, transparent: true, depthWrite: false })); s.userData = { o: rnd() * 4, dx: rr(-3, 3), dz: rr(-2, 2) }; scene.add(s); puffs.push(s); }
    out.update.push(t => puffs.forEach(s => { const f = ((t * .35 + s.userData.o) % 4) / 4; s.position.set(px + s.userData.dx, y + .6 + f * 5, pz + s.userData.dz); s.scale.setScalar(1.5 + f * 3); s.material.opacity = (1 - f) * .8; }));
    for (const [d, so] of [[24, 10], [40, 11], [-12, -6]]) {
      const ii = i0 + d, [hx, hz] = at(ii, so), hy = K.suelo(hx, hz) - .2, a = angAt(ii) - Math.PI / 2;
      const hb = new Builder(); hb.box(-3.5, so > 0 ? 0 : -5, 3.5, so > 0 ? 5 : 0, 0, 3, col('#a8835a'), col('#a8835a'), 3.4, 3); shop.append(hb, hx, hy, hz, a);
      const rf = new Builder(); rf.gable(-3.5, so > 0 ? 0 : -5, 3.5, so > 0 ? 5 : 0, 3, 1.4, col('#6f6a66'), true); plain.append(rf, hx, hy, hz, a);
      solidCircle(...at(ii, so + (so > 0 ? 2.5 : -2.5)), 4.4, hy + 5);
    }
    LABELS3.push({ x: px, y: y + 9, z: pz, t: 'El Rancho', size: 1.3 });
    MAP3.labels.push({ x: at(i0, 26)[0], z: at(i0, 26)[1], t: 'El Rancho' });
    PLAQUES3.push({ x: at(i0 + 12, 3.2)[0], z: at(i0 + 12, 3.2)[1], titulo: 'Bosque de niebla',
      texto: 'La subida al Nevado atraviesa varios ecosistemas: bosque andino, bosque de niebla, páramo y, al final, un glaciar tropical. El bosque de niebla captura la humedad de las nubes y tiene una importancia capital en el ciclo del agua.',
      fuente: 'Tomplanmytrip, «Ascenso a la cumbre Nevado del Tolima»' });
    SPOTS3.push([at(i0 + 10, 3), at(i0 + 40, 5), at(i0 + 70, -3), at(i0 - 10, 4)]);
    HERD3.push({ x: at(i0 + 50, 7)[0], z: at(i0 + 50, 7)[1], kind: 'caballo' }, { x: at(i0 + 64, 8)[0], z: at(i0 + 64, 8)[1], kind: 'caballo' });
  }
  // ---------- La Cueva: alero de roca ----------
  const rocks = [];
  {
    const i = iCueva, [cx0, cz0] = at(i, 9), y = K.suelo(cx0, cz0);
    for (let k = 0; k < 14; k++) { const a = -1.2 + k * .18; rocks.push([cx0 + Math.sin(angAt(i) + a) * 6.5, y + rr(1, 4), cz0 + Math.cos(angAt(i) + a) * 6.5, rr(2.5, 4)]); }
    rocks.push([cx0, y + 7, cz0, 6.5]);
    solidCircle(cx0, cz0, 7.5, y + 9);
    LABELS3.push({ x: cx0, y: y + 15, z: cz0, t: 'La Cueva', size: 1.3 });
    MAP3.labels.push({ x: at(i, 24)[0], z: at(i, 24)[1], t: 'La Cueva' });
    PLAQUES3.push({ x: at(i - 16, 3)[0], z: at(i - 16, 3)[1], titulo: 'La Cueva y los Cuatromiles',
      texto: 'En la ruta sur, el sendero que sale de El Rancho sube por raíces y barro hasta La Cueva, cerca de los 3700 metros. Más arriba, entre los 3900 y los 4200 metros, están los Cuatromiles: terrazas de páramo cubiertas de frailejones.',
      fuente: 'SummitPost, «Normal via Latas»' });
    SPOTS3.push([at(i - 20, 2), at(i + 30, -2), at(i, 1)]);
  }
  // hito final del borde del glaciar
  {
    const [hx, hz] = at(iHito, 4.5), y = K.suelo(hx, hz);
    for (let k = 0; k < 6; k++) rocks.push([hx + rr(-.8, .8), y + .5 + k * .6, hz + rr(-.8, .8), .9 - k * .1]);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 5, 6), new THREE.MeshLambertMaterial({ color: '#3a2f35' })); pole.position.set(hx, y + 5, hz); scene.add(pole);
    const flagT = canvasTex(128, 80, (g, w, h) => { g.fillStyle = '#5A1745'; g.fillRect(0, 0, w, h); g.fillStyle = '#E8E017'; g.font = 'bold 30px Quicksand, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOFOS', w / 2, h / 2 + 2); }, false);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4, 8, 1), new THREE.MeshLambertMaterial({ map: flagT, side: THREE.DoubleSide })); flag.position.set(hx + 1.1, y + 6.6, hz); scene.add(flag);
    const fp = flag.geometry.attributes.position, base = fp.array.slice();
    out.update.push(t => { for (let q = 0; q < fp.count; q++) { const x = base[q * 3]; fp.setZ(q, Math.sin(t * 5 + x * 3) * .12 * (x + 1.1)); } fp.needsUpdate = true; });
    solidCircle(hx, hz, 1.4, y + 4);
    LABELS3.push({ x: hx, y: y + 10, z: hz, t: 'Borde del glaciar', size: 1.2 });
    MAP3.labels.push({ x: at(iHito, -22)[0], z: at(iHito, -22)[1], t: 'Glaciar' });
    PLAQUES3.push({ x: at(iHito - 30, 3)[0], z: at(iHito - 30, 3)[1], titulo: 'Volcán Nevado del Tolima',
      texto: 'Es un volcán activo cubierto por un glaciar, a unos 28 kilómetros al noroeste de Ibagué. Su acceso principal sale de Ibagué por Villa Restrepo, Pastales y Juntas. Cualquier ruta atraviesa páramo y superpáramo, ecosistemas frágiles y de alto valor ecológico.',
      fuente: 'Servicio Geológico Colombiano, «Volcán Nevado del Tolima»' });
  }
  // páramo: rótulos y placa
  {
    LABELS3.push({ x: at(iCharca, 0)[0], y: K.R.y[iCharca] + 14, z: at(iCharca, 0)[1], t: 'Páramo de los Cuatromiles', size: 1.4 });
    MAP3.labels.push({ x: at(iCharca, 40)[0], z: at(iCharca, 40)[1], t: 'Páramo' });
    MAP3.labels.push({ x: at(idxAtX(620), 34)[0], z: at(idxAtX(620), 34)[1], t: 'Superpáramo' });
    MAP3.labels.push({ x: at(idxAtX(150), 26)[0], z: at(idxAtX(150), 26)[1], t: 'Bosque de niebla' });
    PLAQUES3.push({ x: at(iCharca + 24, -4)[0], z: at(iCharca + 24, -4)[1], titulo: 'Frailejones y agua',
      texto: 'Los páramos regulan el flujo del agua en la región andina: sus suelos y plantas, como los frailejones, retienen la humedad y la sueltan poco a poco. Este ecosistema existe solo en cuatro países del mundo.',
      fuente: 'Tomplanmytrip, «Ascenso a la cumbre Nevado del Tolima»' });
    for (const fx of [360, 420, 480, 520, 600, 650]) { const ii = idxAtX(fx); SPOTS3.push([at(ii, rr(-6, 6)), at(ii + 40, rr(-8, 8)), at(ii - 40, rr(-8, 8))]); }
  }

  // ---------- vegetación y rocas ----------
  const trees = [], ferns = [], frail = [], tufts = [];
  for (let k = 0; k < (hi ? 2600 : 1200); k++) {
    const i = Math.floor(rr(2, idxAtX(330))); const s = (rnd() < .5 ? 1 : -1) * rr(5.2, 70);
    if (Math.abs(s - streamS) < 2.2) continue;
    const [x, z] = at(i, s); trees.push([x, z, rr(.9, 1.6)]);
    if (Math.abs(s) < 10) solidCircle(x, z, .6, 0);
  }
  for (let k = 0; k < (hi ? 700 : 300); k++) { const i = Math.floor(rr(2, idxAtX(320))); const [x, z] = at(i, (rnd() < .5 ? 1 : -1) * rr(2.2, 6)); ferns.push([x, z]); }
  for (let k = 0; k < (hi ? 1800 : 800); k++) {
    const x0 = rr(300, 690), i = idxAtX(x0), w = pesos(x0), b = banda(x0) + 30;
    if (w[1] + w[2] * .3 < rnd()) continue;
    const s = rr(-b, b); if (Math.abs(s) < 2) continue;
    const [x, z] = at(i, s); if (Math.hypot(x - charca.x, z - charca.z) < charca.r + 1.5) continue;
    frail.push([x, z, rr(.6, 1.4) * (w[2] > .5 ? .7 : 1)]);
    if (Math.abs(s) < banda(x0)) solidCircle(x, z, .45, 0);
  }
  for (let k = 0; k < (hi ? 1600 : 700); k++) { const x0 = rr(290, 700), i = idxAtX(x0), b = banda(x0) + 20, s = rr(-b, b); if (Math.abs(s) < 1.5) continue; tufts.push(at(i, s)); }
  for (let k = 0; k < (hi ? 420 : 220); k++) { const x0 = rr(330, 760), i = idxAtX(x0), b = banda(x0) + 30, s = rr(-b, b); if (Math.abs(s) < 3) continue; const [x, z] = at(i, s), r = rr(.4, pesos(x0)[2] > .4 ? 2.2 : 1.2); rocks.push([x, K.suelo(x, z) + r * .3, z, r]); if (Math.abs(s) < banda(x0) && r > .8) solidCircle(x, z, r * .8, 0); }
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
  // árboles de bosque de niebla (con musgo)
  {
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .34, 5, 6).translate(0, 2.5, 0), new THREE.MeshLambertMaterial({ color: '#5a5a3a' }), trees.length);
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.3, hi ? 1 : 0).scale(1, 1.1, 1).translate(0, 6, 0), nearFade(new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true })), trees.length);
    trees.forEach(([x, z, k], n) => { P.set(x, K.suelo(x, z) - .3, z); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6); S.set(k, k, k); M4.compose(P, Q, S); trunk.setMatrixAt(n, M4); S.set(k * rr(.8, 1.2), k * rr(.8, 1.3), k * rr(.8, 1.2)); M4.compose(P, Q, S); crown.setMatrixAt(n, M4); crown.setColorAt(n, C.set(pick(['#2d5a2e', '#3a6a35', '#2a4f2c', '#4a7a3c', '#365f34']))); });
    trunk.castShadow = crown.castShadow = hi; scene.add(trunk, crown);
    const fernG = mergeGeometries([0, 1, 2, 3, 4, 5].map(k => new THREE.BoxGeometry(.22, .03, 1.1).translate(0, 0, .55).rotateX(-.75).rotateY(k * 1.05)));
    const fern = new THREE.InstancedMesh(fernG, new THREE.MeshLambertMaterial({ color: '#4f8a3a', side: THREE.DoubleSide }), ferns.length);
    ferns.forEach(([x, z], n) => { P.set(x, K.suelo(x, z), z); Q.identity(); const k = rr(.7, 1.3); S.set(k, k, k); M4.compose(P, Q, S); fern.setMatrixAt(n, M4); });
    scene.add(fern);
  }
  // frailejones: tallo cubierto de hojas secas y roseta plateada
  {
    const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .23, 1, 7).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: '#6e5f4a', flatShading: true }), frail.length);
    const rosG = mergeGeometries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => new THREE.BoxGeometry(.26, .05, .8).translate(0, 0, .38).rotateX(-.55).rotateY(k * .628)).concat([0, 1, 2, 3, 4, 5].map(k => new THREE.BoxGeometry(.22, .05, .55).translate(0, 0, .25).rotateX(-1.0).rotateY(k * 1.05 + .3)), [new THREE.SphereGeometry(.24, 6, 4)]));
    const ros = new THREE.InstancedMesh(rosG, new THREE.MeshLambertMaterial({ color: '#c3ccae' }), frail.length);
    frail.forEach(([x, z, k], n) => { const h = k * 1.6, y = K.suelo(x, z); P.set(x, y - .1, z); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6); S.set(1, h, 1); M4.compose(P, Q, S); stem.setMatrixAt(n, M4); P.set(x, y - .1 + h, z); S.set(k * 1.1, k * 1.1, k * 1.1); M4.compose(P, Q, S); ros.setMatrixAt(n, M4); ros.setColorAt(n, C.set(pick(['#c3ccae', '#b9c4a0', '#d2d6bc', '#aebb94']))); });
    stem.castShadow = ros.castShadow = hi; scene.add(stem, ros);
    const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(.35, .7, 5).translate(0, .3, 0), new THREE.MeshLambertMaterial({ color: '#c2b26a' }), tufts.length);
    tufts.forEach(([x, z], n) => { P.set(x, K.suelo(x, z), z); Q.identity(); const k = rr(.7, 1.4); S.set(k, k, k); M4.compose(P, Q, S); tuft.setMatrixAt(n, M4); tuft.setColorAt(n, C.set(pick(['#c2b26a', '#b5a35a', '#a89a58', '#d1c27a']))); });
    scene.add(tuft);
  }
  {
    const rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#86817a', flatShading: true }), rocks.length);
    rocks.forEach(([x, y, z, r], n) => { P.set(x, y, z); Q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); S.set(r, r * rr(.6, .9), r); M4.compose(P, Q, S); rk.setMatrixAt(n, M4); });
    rk.castShadow = hi; scene.add(rk);
  }
  for (const [b, m] of [[plain, new THREE.MeshLambertMaterial({ vertexColors: true })], [shop, new THREE.MeshLambertMaterial({ map: texShop, vertexColors: true })]]) if (b.p.length) { const me = new THREE.Mesh(b.geometry(), m); me.castShadow = me.receiveShadow = hi; scene.add(me); }

  // puerta de regreso
  {
    const [x, z] = GATES3.back ? [GATES3.back.x, GATES3.back.z] : [0, 0], y = K.suelo(x, z), a = angAt(iBack);
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = a;
    const wood = new THREE.MeshLambertMaterial({ color: '#7a5a3c' });
    for (const sx of [-3, 3]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.5, 4.5, .5), wood); p.position.set(sx, 2.25, 0); g.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(7, .5, .5), wood); top.position.y = 4.4; g.add(top);
    scene.add(g);
    LABELS3.push({ x, y: y + 7.5, z, t: 'Bajar a Juntas', size: 1 });
  }
  // aves de los pisos
  BIRDS3.push(at(idxAtX(60), 0), at(idxAtX(160), 0), at(idxAtX(240), 0));
  useGrid(G3);
  return out;
}

// mapa del territorio
export function mapa3() {
  const W = PB.x1 - PB.x0, H = PB.z1 - PB.z0, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = PB.x0 + i, z = PB.z0 + j, [s, ii] = latS(x, z), X = K.R.x[ii], w = pesos(X), a = Math.abs(s);
    let r = 60 * w[0] + 190 * w[1] + 160 * w[2] + 240 * w[3], gg = 110 * w[0] + 180 * w[1] + 150 * w[2] + 244 * w[3], bb = 60 * w[0] + 110 * w[1] + 135 * w[2] + 248 * w[3];
    if (a > banda(X)) { r *= .82; gg *= .82; bb *= .82; }
    if (a < 1.8 && ii > 3 && ii < NS - 3) { r = 250; gg = 238; bb = 205; }
    if (w[0] > .4 && Math.abs(s - streamS) < 1.4) { r = 90; gg = 160; bb = 200; }
    if (Math.hypot(x - charca.x, z - charca.z) < charca.r) { r = 90; gg = 150; bb = 190; }
    const o = (j * W + i) * 4; img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = bb; img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.fillStyle = '#5A1745'; g.font = 'bold 13px Quicksand, sans-serif'; g.textAlign = 'center';
  for (const L of MAP3.labels) g.fillText(L.t, L.x - PB.x0, L.z - PB.z0);
  return { c, MS: 1, b: PB, titulo: 'Ruta al Nevado del Tolima', nota: 'Sendero comprimido de la ruta sur: de El Rancho al borde del glaciar.' };
}
