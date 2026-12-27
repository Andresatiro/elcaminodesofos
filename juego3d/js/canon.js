// Territorio 2 · Entre líneas: el Cañón del Combeima, de la salida de Ibagué a Juntas.
// Recorrido simplificado y comprimido: Llanitos → Pastales → Villa Restrepo → Juntas, a orillas del río Combeima,
// con el Nevado del Tolima al fondo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearCorredor } from './corredor.js?v=12';
import { useGrid, open, solid, solidCircle, openCircle, isWalk, rnd, rr, pick, canvasTex, Builder, col, texWin, texShop, WALLS, ROOFS, nearFade, fondoCielo } from './mundo.js?v=12';

export const CB = { x0: -70, x1: 790, z0: -250, z1: 250 };
// eje de la vía (x, z): curvas en S que suben poco a poco hacia el Nevado
const CTRL = [[-70, 0], [-20, 0], [30, 18], [75, 40], [115, 30], [150, -5], [185, -40], [230, -55], [275, -30], [310, 10], [345, 45], [395, 60], [440, 40], [480, 0], [515, -40], [560, -58], [610, -35], [650, 5], [690, 30], [740, 35], [790, 35]];
const ELEV = [[-70, 0], [20, 4], [80, 12], [115, 14], [200, 28], [260, 32], [360, 50], [440, 55], [530, 74], [610, 80], [700, 98], [790, 104]];
const riverS = i => -13 + 2.5 * Math.sin(i * .011) + 1.5 * Math.sin(i * .031);
const noise = (x, z) => Math.sin(x * .045 + 1.3) * Math.cos(z * .052) + .55 * Math.sin(x * .11 + z * .09) + .3 * Math.cos(x * .23 - z * .19);
// claro del bosque para el reto «El sendero de las razones» (entre Llanitos y Pastales)
export const CLARO = { x: 167, sC: 34, ra: 14, rs: 11, alto: 5.1 };
let icClaro = -1, dsClaro = .5;
const segD = (u, s, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (s - a[1]) * dy) / (dx * dx + dy * dy))); return [Math.hypot(u - a[0] - t * dx, s - a[1] - t * dy), t]; };
export const RAMAL = { izq: [[3, 44], [14, 56]], der: [[-3, 44], [-14, 56]] };   // izquierda = +u mirando hacia el bosque
export function claroInfo(i, s, R) {
  if (icClaro < 0) { let b = 0; for (let k = 0; k < R.x.length; k++) if (Math.abs(R.x[k] - CLARO.x) < Math.abs(R.x[b] - CLARO.x)) b = k; icClaro = b; dsClaro = R.len / (R.x.length - 1); }
  const u = (i - icClaro) * dsClaro;
  if (Math.abs(u) > 60 || s < 3 || s > 100) return null;
  const dc = Math.hypot(u / CLARO.ra, (s - CLARO.sC) / CLARO.rs);
  const tv = (s - 6) / 18, dv = tv >= -.05 && tv <= 1.05 ? Math.abs(u - (-6 + tv * 6)) / 1.7 : 99;
  const [dl, tl] = segD(u, s, ...RAMAL.izq), [dr, tr] = segD(u, s, ...RAMAL.der);
  return { u, dc, tv, dv, dl: dl / 1.6, tl, dr: dr / 1.6, tr };
}
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function terrain(i, s, x, z, R) {
  const c = s > 3 ? claroInfo(i, s, R) : null; if (!c) return terrainBase(i, s, x, z, R);
  const e = R.y[i];
  let h = terrainBase(i, s, x, z, R);
  // hombro de montaña suave alrededor del claro (la ladera se aplana para que el bosque sea transitable)
  if (s > 18) { const k = s - 18, f = 1 - .9 * sstep(2.4, .9, Math.hypot(c.u / 24, (s - 38) / 24)); h = e + 1.62 + (Math.pow(k, 1.42) * .68 + noise(x, z) * Math.min(1, k / 10) * 6) * f; }
  const wc = sstep(1.5, 1, c.dc); if (wc > 0) h = h + (e + CLARO.alto - h) * wc;
  return h;
}
function terrainBase(i, s, x, z, R) {
  const e = R.y[i], sr = riverS(i);
  if (s >= -4.5 && s <= 4.5) return e;
  if (s > 4.5) {
    if (s <= 18) return e + (s - 4.5) * .12;
    const k = s - 18; return e + 1.62 + Math.pow(k, 1.42) * .68 + noise(x, z) * Math.min(1, k / 10) * 6;
  }
  if (s >= -9) return e - (-4.5 - s) * .36;
  if (s >= sr + 3.2) { const t = (-9 - s) / (-9 - (sr + 3.2)); return e - 1.62 - t * 1.6; }
  if (s >= sr - 3.2) return e - 4.4;
  if (s >= sr - 9) { const t = (sr - 3.2 - s) / 5.8; return e - 3.3 + t * 3.2; }
  const k = sr - 9 - s; return e - .1 + Math.pow(k, 1.45) * .72 + noise(x, z) * Math.min(1, k / 10) * 6;
}
const K = crearCorredor({ bounds: CB, ctrl: CTRL, elev: ELEV, profile: terrain });
const { NS, LS, LW, LH, LHGT, LSV, LIV, locate, idxAtX, at, angAt, latS } = K;
export const RUTA = K.R;
export { locate };
export const sueloCanon = K.suelo;
export const G2 = K.grid;

// poblados (índices sobre el eje)
const PUEBLOS = [
  { n: 'Llanitos', x: 95, casas: 7 },
  { n: 'Pastales', x: 240, casas: 10 },
  { n: 'Villa Restrepo', x: 420, casas: 14, plaza: true },
  { n: 'Juntas', x: 590, casas: 14, plaza: true },
].map(p => ({ ...p, i: idxAtX(p.x) }));
export const STATIONS2 = PUEBLOS.map((p, k) => { const [x, z] = at(p.i, 7); return { id: 4 + k, x, z, lugar: p.n, destino: p.n, ref: 'Cañón del Combeima' }; });
const iBack = idxAtX(-40), iNext = idxAtX(752);
export const GATES2 = { back: { x: at(iBack, 0)[0], z: at(iBack, 0)[1], i: iBack }, next: { x: at(iNext, 0)[0], z: at(iNext, 0)[1], i: iNext } };
export const SPAWN2 = (() => { const i = idxAtX(-28); const [x, z] = at(i, 1.5); return { x, z, yaw: angAt(i) }; })();
export const MAP2 = { pueblos: PUEBLOS, labels: [] };
export const LABELS2 = [], PLAQUES2 = [], SPOTS2 = [], DOGSPOTS2 = [], HENSPOTS2 = [], HERD2 = [], BIRDS2 = [];

export function buildCanon(scene, quality) {
  const hi = quality === 'alta';
  useGrid(G2);
  const out = { update: [], gateNext: null };
  // ---------- caminabilidad ----------
  for (let j = 0; j < G2.GH; j++) for (let i = 0; i < G2.GW; i++) {
    const x = CB.x0 + i + .5, z = CB.z0 + j + .5, [s, ii] = latS(x, z), k = j * G2.GW + i;
    const h = sueloCanon(x, z);
    if (s > -9.5 && s < 16.5 && ii > 4 && ii < NS - 6) G2.walk[k] = 1;
    else G2.hgt[k] = h;
  }
  // claro, vereda y ramales del reto
  for (let j = 0; j < G2.GH; j++) for (let i = 0; i < G2.GW; i++) {
    const x = CB.x0 + i + .5, z = CB.z0 + j + .5, [s, ii] = latS(x, z); if (s < 3 || s > 70) continue;
    const c = claroInfo(ii, s, RUTA); if (!c) continue;
    if (c.dc < .97 || c.dv < .9 || (c.dl < .85 && c.tl < .75) || (c.dr < .85 && c.tr < .75)) G2.walk[j * G2.GW + i] = 1;
  }
  // límites de los extremos
  for (const [x, z] of [at(iBack, 0)]) { const L = locate(x, z); for (let s = -10; s <= 17; s += .5) { const [px, pz] = at(L.i - 6, s); solidCircle(px, pz, .8, 3); } }
  // ---------- cielo, montañas lejanas y nevado ----------
  fondoCielo(scene);
  const hillMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const geos = [];
  const mk = (x, z, r, h, c) => { const g = new THREE.ConeGeometry(r, h, 7, 2).translate(x, h / 2 - 2, z); const cc = new THREE.Color(c), arr = []; for (let q = 0; q < g.attributes.position.count; q++) { const y = g.attributes.position.getY(q); const kk = .78 + .32 * (y / h); arr.push(cc.r * kk, cc.g * kk, cc.b * kk); } g.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3)); geos.push(g); };
  for (let k = 0; k < 40; k++) { const x = rr(-200, 900), side = rnd() < .5 ? -1 : 1; mk(x, side * rr(260, 420), rr(110, 180), rr(140, 260), pick(['#557f42', '#4f7840', '#5f8a48', '#6a8f58'])); }
  for (let k = 0; k < 10; k++) mk(rr(-500, -250), rr(-300, 300), rr(120, 200), rr(60, 120), '#7f9f6a');
  scene.add(new THREE.Mesh(mergeGeometries(geos), hillMat));
  const nev = new THREE.Mesh(new THREE.ConeGeometry(300, 520, 10, 3), new THREE.MeshLambertMaterial({ color: '#7f8f9c', flatShading: true }));
  nev.position.set(1350, 200, 80); scene.add(nev);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(140, 245, 10, 2), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }));
  snow.position.set(1350, 342, 80); scene.add(snow);
  LABELS2.push({ x: 1350, y: 520, z: 80, t: 'Nevado del Tolima', size: 22, far: true });

  // ---------- terreno ----------
  {
    const cMeadow = col('#86b45a'), cForest = col('#4a7d37'), cForest2 = col('#5c8d3f'), cRock = col('#8d877a'), cBank = col('#9a9b84'), cBed = col('#6f7f80'), cDirt = col('#9b7a52');
    const g = K.malla((c, v) => {
      const s = v.s, sr = riverS(v.i);
      if (s > 4.5 && s < 18) c.copy(cMeadow).lerp(cForest2, Math.max(0, (s - 12) / 6) * .6);
      else if (s < -4.5 && s > sr + 3.2) c.copy(cBank).lerp(cMeadow, .5);
      else if (s <= sr + 3.2 && s >= sr - 3.2) c.copy(cBed);
      else if (s < sr - 3.2 && s > sr - 9) c.copy(cBank);
      else c.copy(v.slope > 1.25 ? cRock : (noise(v.x * 3, v.z * 3) > .2 ? cForest : cForest2)).lerp(cRock, Math.max(0, Math.min(.6, (v.slope - .9))));
      // vereda, claro y ramales del reto: tierra pisada
      const ci = s > 3 ? claroInfo(v.i, s, RUTA) : null;
      if (ci) {
        const tierra = Math.max(sstep(1.1, .6, ci.dv), sstep(1.05, .55, ci.dl), sstep(1.05, .55, ci.dr), sstep(.75, .35, ci.dc) * .55);
        if (tierra > 0) c.lerp(cDirt, tierra * Math.min(1, Math.max(.55, .8 + .12 * noise(v.x * 4, v.z * 4))));
        else if (ci.dc < 1.2) c.lerp(cMeadow, .35);
      }
      c.multiplyScalar(.93 + .1 * Math.sin(v.x * .7 + v.z * 1.3));
    }, hi ? 1 : 2);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = hi; scene.add(m);
  }
  // ---------- vía y río ----------
  const ribbon = (sOff, w, yOff, colFn, step = 2) => {
    const p = [], c = [], u = [], idx = []; let n = 0;
    for (let i = 0; i < NS; i += step) {
      const so = typeof sOff === 'function' ? sOff(i) : sOff;
      for (const side of [-1, 1]) { const [x, z] = at(i, so + side * w / 2); const y = (yOff === 'road' ? RUTA.y[i] + (hi ? .06 : .2) : sueloCanon(at(i, so)[0], at(i, so)[1]) + yOff); p.push(x, y, z); const cc = colFn(i, side); c.push(cc.r, cc.g, cc.b); u.push(side < 0 ? 0 : 1, i * .5 / step); }
      if (n) idx.push((n - 1) * 2, n * 2, (n - 1) * 2 + 1, (n - 1) * 2 + 1, n * 2, n * 2 + 1); n++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const asph = col('#55595f');
  const road = new THREE.Mesh(ribbon(0, 7.4, 'road', () => asph), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); road.receiveShadow = hi; scene.add(road);
  const lines = [];
  for (let i = 0; i < NS - 4; i += 8) { const [x, z] = at(i, 0); lines.push(new THREE.PlaneGeometry(.16, 2.2).rotateX(-Math.PI / 2).rotateY(angAt(i)).translate(x, RUTA.y[i] + (hi ? .08 : .22), z)); }
  for (const s0 of [-3.4, 3.4]) for (let i = 0; i < NS - 4; i += 4) { const [x, z] = at(i, s0); lines.push(new THREE.PlaneGeometry(.12, 2.4).rotateX(-Math.PI / 2).rotateY(angAt(i)).translate(x, RUTA.y[i] + (hi ? .08 : .22), z)); }
  scene.add(new THREE.Mesh(mergeGeometries(lines), new THREE.MeshBasicMaterial({ color: '#ece6c8' })));
  const flowTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#4f9ec4'; g.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(255,255,255,${rr(.15, .55)})`; g.fillRect(rr(0, w), rr(0, h), rr(3, 14), rr(6, 30)); } });
  const river = new THREE.Mesh(ribbon(riverS, 6.8, 1.0, () => col('#ffffff'), 2), new THREE.MeshLambertMaterial({ map: flowTex, transparent: true, opacity: .93, side: THREE.DoubleSide }));
  flowTex.repeat.set(1, .12); scene.add(river);
  out.update.push(t => { flowTex.offset.y = t * .9; });   // el agua baja del Nevado hacia Ibagué
  // ---------- caídas de agua en la ladera opuesta ----------
  const fallTex = canvasTex(32, 128, (g, w, h) => { g.fillStyle = '#dff1f8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(120,170,200,${rr(.2, .5)})`; g.fillRect(rr(0, w), rr(0, h), rr(1, 4), rr(10, 30)); } });
  fallTex.repeat.set(1, 2);
  for (const fx of [180, 470, 640]) {
    const i = idxAtX(fx), sr = riverS(i), [x, z] = at(i, sr - 16), y0 = sueloCanon(...at(i, sr - 7.5)), yTop = sueloCanon(x, z);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(3.2, Math.max(6, yTop - y0 + 4)), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: .85 }));
    f.position.set(...at(i, sr - 11), 0); f.position.set(at(i, sr - 11)[0], (y0 + yTop) / 2 + 1, at(i, sr - 11)[1]); f.rotation.y = angAt(i); f.rotation.x = -.35; scene.add(f);
    BIRDS2.push(at(i, 0));
  }
  out.update.push(t => { fallTex.offset.y = t * 1.6; });

  // ---------- poblados ----------
  const urb = new Builder(), shop = new Builder(), plain = new Builder();
  const trees = [], guaduas = [], platanos = [], benches = [], ponds = [];
  for (const P of PUEBLOS) {
    const ang = angAt(P.i);
    if (P.plaza) {
      const [px, pz] = at(P.i, 12), y = RUTA.y[P.i];
      const sq = new Builder(); sq.flat(-10, -9, 10, 9, .04, col('#d8cfbd')); plain.append(sq, px, y, pz, ang);
      const kiosk = new Builder(); kiosk.box(-1.6, -1.6, 1.6, 1.6, 0, .5, col('#cfc6b6'), col('#e6dfd1')); kiosk.gable(-2, -2, 2, 2, 2.9, 1.2, col('#9e5a3c')); for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) kiosk.box(a - .12, b - .12, a + .12, b + .12, .5, 2.9, col('#f6f1e6')); plain.append(kiosk, px, y, pz, ang);
      solidCircle(px, pz, 2.2, y + 3);
      for (const [a, b] of [[-8, -7], [8, -7], [-8, 7], [8, 7]]) { const [tx, tz] = [px + Math.cos(-ang) * a + Math.sin(ang) * b, pz + Math.sin(-ang) * a + Math.cos(ang) * b]; trees.push([tx, tz, rr(1, 1.3), 1]); solidCircle(tx, tz, .5, 0); }
      SPOTS2.push([[px - 6, pz], [px + 6, pz], [px, pz - 6], [px, pz + 6], ...[-20, -10, 10, 20].map(d => at(P.i + d, 5.5))]);
      HENSPOTS2.push(at(P.i + 30, 9));
      P.radio = [px, pz];
    } else SPOTS2.push([-18, -8, 0, 8, 18].map(d => at(P.i + d, 5.5)));
    DOGSPOTS2.push(at(P.i, 5.5));
    // casas a ambos costados del eje del pueblo (lado del río solo una franja)
    for (let k = 0; k < P.casas; k++) {
      const side = 1;
      let di = Math.round((k - P.casas / 2) * 22 + rr(-4, 4));
      if (P.plaza && side > 0 && Math.abs(di) < 30) di += di < 0 ? -30 : 30;
      const ii = Math.max(10, Math.min(NS - 10, P.i + di)), sOff = side > 0 ? rr(9.5, 12) : -7.2;
      if (side < 0 && riverS(ii) > -10.5) continue;
      const [hx, hz] = at(ii, sOff), y = sueloCanon(hx, hz) - .2, a = angAt(ii);
      const w = rr(6, 9), d = side > 0 ? rr(6, 8) : 4.5, fl = rnd() < .35 ? 2 : 1, h = fl * 3.1;
      const wall = col(pick(['#fbf6ee', '#f6e7b8', '#f2c9c4', '#cfe3e8', '#bfdcc8', '#f0d58c', '#ffffff', '#e9b97a']));
      const hb = new Builder();
      const z0 = side > 0 ? 0 : -d, z1 = side > 0 ? d : 0;
      // en coordenadas locales: x a lo largo de la vía, z hacia afuera
      const base = new Builder(); base.box(-w / 2, z0, w / 2, z1, -1.5, 0, col('#8a7b66'), col('#8a7b66'), 3, 3, false); plain.append(base, hx, y, hz, a + Math.PI / 2 * 0 - Math.PI / 2);
      hb.box(-w / 2, z0, w / 2, z1, 0, 3.1, wall, wall, 3.4, 3.1, fl === 1);
      shop.append(hb, hx, y, hz, a - Math.PI / 2);
      if (fl === 2) { const up = new Builder(); up.box(-w / 2, z0, w / 2, z1, 3.1, h, wall, wall, 3, 3.1); urb.append(up, hx, y, hz, a - Math.PI / 2); }
      const rf = new Builder(); rf.gable(-w / 2, z0, w / 2, z1, h, 1.6, col(pick(ROOFS)), true); plain.append(rf, hx, y, hz, a - Math.PI / 2);
      // huella bloqueada
      for (let q = -w / 2; q <= w / 2; q += 1) for (let r = Math.min(z0, z1); r <= Math.max(z0, z1); r += 1) {
        const c = Math.cos(a - Math.PI / 2), s = Math.sin(a - Math.PI / 2); const X = hx + q * c + r * s, Z = hz - q * s + r * c; solidCircle(X, Z, .7, y + h + 1.5);
      }
      if (rnd() < .6) { const [bx, bz] = at(ii + 6, sOff + (side > 0 ? 1 : -1)); platanos.push([bx, bz]); }
    }
    LABELS2.push({ x: at(P.i, 0)[0], y: RUTA.y[P.i] + 13, z: at(P.i, 0)[1], t: P.n, size: 1.4 });
    MAP2.labels.push({ x: at(P.i, 30)[0], z: at(P.i, 30)[1], t: P.n });
  }
  // estanques junto a Pastales
  { const P = PUEBLOS[1]; for (const d of [36, 46]) { const [x, z] = at(P.i + d, 12.5), y = sueloCanon(x, z); const pond = new THREE.Mesh(new THREE.CircleGeometry(2.6, 16), new THREE.MeshPhongMaterial({ color: '#4f9ec4', shininess: 80 })); pond.rotation.x = -Math.PI / 2; pond.position.set(x, y + .08, z); scene.add(pond); solidCircle(x, z, 2.6, 0); } }
  // ganado en potreros
  for (const [fx, n] of [[330, 5], [515, 4]]) { const i = idxAtX(fx); for (let k = 0; k < n; k++) { const [x, z] = at(i + k * 22 - 40, rr(12, 15.5)); HERD2.push({ x, z, kind: fx === 515 ? "caballo" : (k === 4 ? "caballo" : "vaca") }); } }
  // cerca de potrero
  const fence = [];
  for (const fx of [330, 515]) {
    const i0 = idxAtX(fx) - 40;
    for (let k = 0; k <= 160; k += 4) {
      if (k > 72 && k < 88) continue;                       // portillo de entrada
      const ii = i0 + k, [x, z] = at(ii, 10.2), y = sueloCanon(x, z);
      fence.push(new THREE.BoxGeometry(.12, 1.1, .12).translate(x, y + .55, z));
      if (k % 8 === 0 && !(k + 8 > 72 && k < 88)) { const [mx, mz] = at(ii + 4, 10.2); fence.push(new THREE.BoxGeometry(.06, .06, 4.2).rotateY(angAt(ii)).translate(mx, y + .85, mz)); }
      for (let d = 0; d < 4; d++) { const [fx2, fz2] = at(ii + d, 10.2); if (!(k + d > 72 && k + d < 88)) solidCircle(fx2, fz2, .55, y + 1.2); }
    }
  }
  scene.add(new THREE.Mesh(mergeGeometries(fence), new THREE.MeshLambertMaterial({ color: '#7a5a3c' })));

  // ---------- vegetación ----------
  const nT = hi ? 2200 : 1000;
  for (let k = 0; k < nT; k++) {
    const i = Math.floor(rr(10, NS - 10)), side = rnd() < .5 ? 1 : -1;
    const s = side > 0 ? rr(17, 120) : riverS(i) - rr(9, 120);
    const [x, z] = at(i, s); if (x < CB.x0 + 2 || x > CB.x1 - 2 || z < CB.z0 + 2 || z > CB.z1 - 2) continue;
    if (enClaro(x, z, 2.5)) continue;
    trees.push([x, z, rr(1, 1.8), 0]);
  }
  // bosque denso alrededor del claro y la vereda
  for (let k = 0; k < (hi ? 160 : 90); k++) { const u = rr(-34, 34), so = rr(14, 66); const [x, z] = claroAt(u, so); if (enClaro(x, z, 1.6)) continue; trees.push([x, z, rr(1.1, 1.7), rnd() < .12 ? 1 : 0]); }
  for (let k = 0; k < 70; k++) { const i = Math.floor(rr(20, NS - 20)); const [x, z] = at(i, rr(5.5, 16)); if (!isWalk(x, z) || enClaro(x, z, 2)) continue; trees.push([x, z, rr(1, 1.5), 0]); solidCircle(x, z, .6, 0); }
  for (let k = 0; k < (hi ? 160 : 80); k++) { const i = Math.floor(rr(20, NS - 20)); const sr = riverS(i); const [x, z] = at(i, rnd() < .6 ? rr(sr + 3.6, -7.5) : sr - rr(4, 8)); guaduas.push([x, z]); if (isWalk(x, z)) solidCircle(x, z, .9, 0); }
  // árboles instanciados con su altura de suelo
  {
    const trunkG = new THREE.CylinderGeometry(.22, .32, 3.4, 6).translate(0, 1.7, 0);
    const crownG = new THREE.IcosahedronGeometry(2.4, hi ? 1 : 0).scale(1, .85, 1).translate(0, 4.6, 0);
    const trunk = new THREE.InstancedMesh(trunkG, new THREE.MeshLambertMaterial({ color: '#5d4330' }), trees.length);
    const crown = new THREE.InstancedMesh(crownG, nearFade(new THREE.MeshLambertMaterial({ color: '#ffffff' })), trees.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    trees.forEach(([x, z, k, kind], n) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6); p.set(x, sueloCanon(x, z) - .3, z);
      s.set(k, k, k); m.compose(p, q, s); trunk.setMatrixAt(n, m);
      s.set(k * rr(.85, 1.2), k * rr(.8, 1.2), k * rr(.85, 1.2)); m.compose(p, q, s); crown.setMatrixAt(n, m);
      crown.setColorAt(n, c.set(kind ? pick(['#f06aa8', '#ee82b5', '#f59ac3']) : pick(['#3f7a35', '#4f8a3c', '#2f6a2e', '#5d9845', '#467e38', '#6f9a3c'])));
    });
    trunk.castShadow = crown.castShadow = hi; scene.add(trunk, crown);
    // guaduales
    const gg = []; const gm = new THREE.Matrix4();
    const stem = new THREE.CylinderGeometry(.09, .12, 9, 5).translate(0, 4.5, 0);
    const gIm = new THREE.InstancedMesh(stem, new THREE.MeshLambertMaterial({ color: '#7fa33a' }), guaduas.length * 7);
    let n = 0;
    for (const [x, z] of guaduas) { const y = sueloCanon(x, z); for (let k = 0; k < 7; k++) { q.setFromEuler(new THREE.Euler(rr(-.25, .25), 0, rr(-.25, .25))); p.set(x + rr(-.8, .8), y - .2, z + rr(-.8, .8)); s.set(1, rr(.8, 1.2), 1); gm.compose(p, q, s); gIm.setMatrixAt(n++, gm); } }
    const leafG = new THREE.IcosahedronGeometry(1, 0).scale(.9, 1.6, .9);
    const gl = new THREE.InstancedMesh(leafG, nearFade(new THREE.MeshLambertMaterial({ color: '#8fb34a', flatShading: true })), guaduas.length * 4);
    let nl = 0;
    guaduas.forEach(([x, z]) => { const y = sueloCanon(x, z); for (let k = 0; k < 4; k++) { p.set(x + rr(-1.4, 1.4), y + rr(6.5, 9), z + rr(-1.4, 1.4)); q.setFromEuler(new THREE.Euler(rr(-.5, .5), rnd() * 3, rr(-.5, .5))); s.set(rr(.8, 1.3), rr(.8, 1.2), rr(.8, 1.3)); gm.compose(p, q, s); gl.setMatrixAt(nl++, gm); } });
    scene.add(gIm, gl);
    // matas de plátano
    const ptG = mergeGeometries([new THREE.CylinderGeometry(.14, .2, 2.4, 6).translate(0, 1.2, 0), ...[0, 1, 2, 3, 4].map(k => new THREE.BoxGeometry(.5, .04, 2.2).translate(0, 0, 1.1).rotateX(-.45).rotateY(k * 1.26).translate(0, 2.4, 0))]);
    const ptIm = new THREE.InstancedMesh(ptG, new THREE.MeshLambertMaterial({ color: '#5f9b3a', side: THREE.DoubleSide }), Math.max(1, platanos.length));
    platanos.forEach(([x, z], k) => { p.set(x, sueloCanon(x, z), z); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6); s.set(1, 1, 1); gm.compose(p, q, s); ptIm.setMatrixAt(k, gm); });
    ptIm.count = platanos.length; scene.add(ptIm);
    // piedras del río
    const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#9a978d', flatShading: true }), 260);
    for (let k = 0; k < 260; k++) { const i = Math.floor(rr(5, NS - 5)), sr = riverS(i); const [x, z] = at(i, sr + rr(-4.2, 4.2)); p.set(x, sueloCanon(x, z) + rr(.4, .9), z); q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); const r = rr(.4, 1.3); s.set(r, r * .7, r); gm.compose(p, q, s); rocks.setMatrixAt(k, gm); }
    scene.add(rocks);
  }
  const mats = { urb: new THREE.MeshLambertMaterial({ map: texWin, vertexColors: true }), shop: new THREE.MeshLambertMaterial({ map: texShop, vertexColors: true }), plain: new THREE.MeshLambertMaterial({ vertexColors: true }) };
  for (const [b, mt] of [[urb, mats.urb], [shop, mats.shop], [plain, mats.plain]]) if (b.p.length) { const me = new THREE.Mesh(b.geometry(), mt); me.castShadow = me.receiveShadow = hi; scene.add(me); }

  // ---------- puente colgante en Juntas y sendero al otro lado ----------
  {
    const P = PUEBLOS[3], i = P.i + 40, sr = riverS(i);
    const [ax, az] = at(i, -8), [bx, bz] = at(i, sr - 8.5), ya = sueloCanon(ax, az), yb = sueloCanon(bx, bz);
    const len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az);
    const br = new THREE.Group(); br.position.set(ax, ya, az); br.rotation.y = ang;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.6, .12, len), new THREE.MeshLambertMaterial({ color: '#8a6440' })); plank.position.set(0, .5 + (yb - ya) / 2, len / 2); br.add(plank);
    for (const sx of [-.85, .85]) { const rope = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, len), new THREE.MeshLambertMaterial({ color: '#5a4630' })); rope.position.set(sx, 1.5 + (yb - ya) / 2, len / 2); br.add(rope); for (let q = 0; q <= len; q += 1.5) { const v = new THREE.Mesh(new THREE.BoxGeometry(.03, 1, .03), rope.material); v.position.set(sx, 1 + (yb - ya) * q / len, q); br.add(v); } }
    for (const z of [0, len]) for (const sx of [-.9, .9]) { const post = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.2, .25), new THREE.MeshLambertMaterial({ color: '#6b4a32' })); post.position.set(sx, 1.1 + (z ? yb - ya : 0), z); br.add(post); }
    scene.add(br);
    for (let q = 0; q <= len; q += .5) { const x = ax + Math.sin(ang) * q, z = az + Math.cos(ang) * q; openCircle(x, z, .9); }
    // claro del otro lado con la cascada
    for (let d = -10; d <= 10; d += 1) for (let so = sr - 7.5; so >= sr - 14; so -= 1) { const [x, z] = at(i + d, so); openCircle(x, z, .9); }
    const fi = i, [wx, wz] = at(fi, sr - 19), wy0 = sueloCanon(...at(fi, sr - 12)), wyT = sueloCanon(wx, wz);
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(4, Math.max(8, wyT - wy0 + 6)), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: .9 }));
    fall.position.set(...at(fi, sr - 15), 0); fall.position.set(at(fi, sr - 15)[0], (wy0 + wyT) / 2 + 2, at(fi, sr - 15)[1]); fall.rotation.y = angAt(fi); fall.rotation.x = -.3; scene.add(fall);
    PLAQUES2.push({ x: at(i, -6.5)[0], z: at(i, -6.5)[1], titulo: 'Río Combeima',
      texto: 'El río Combeima nace en el Nevado del Tolima y abre paso a este cañón entre montañas rocosas. Abastece de agua a Ibagué; por eso cuidar su cuenca es cuidar el agua de la ciudad.',
      fuente: 'Pulzo, «Historia del cañón del Combeima»' });
    MAP2.bridge = [[ax, az], [bx, bz]];
  }
  // placas
  PLAQUES2.push({ x: at(PUEBLOS[2].i - 14, 6)[0], z: at(PUEBLOS[2].i - 14, 6)[1], titulo: 'Cañón del Combeima',
    texto: 'El cañón es zona de amortiguación del Parque Nacional Natural Los Nevados. Desde corregimientos como Villa Restrepo se puede ver el Nevado del Tolima, también llamado la Montaña Dulima.',
    fuente: 'Pulzo, «Historia del cañón del Combeima»' });
  PLAQUES2.push({ x: at(PUEBLOS[3].i - 14, 6)[0], z: at(PUEBLOS[3].i - 14, 6)[1], titulo: 'Juntas',
    texto: 'El recorrido por el cañón, de unos 18 kilómetros, va desde la Plaza de Bolívar de Ibagué hasta el corregimiento de Juntas, siempre a orillas del río Combeima.',
    fuente: '360cities, «Canyon Combeima»' });
  PLAQUES2.push({ x: at(iNext - 22, 6)[0], z: at(iNext - 22, 6)[1], titulo: 'Termales del Rancho',
    texto: 'Más arriba, camino al Nevado, quedan los termales del Rancho: aguas termominerales que por décadas atrajeron a familias de Ibagué. Hace unos años el servicio dejó de funcionar por temas de control ambiental.',
    fuente: 'Pulzo, «Historia del cañón del Combeima»' });

  // ---------- puertas: regreso a Ibagué y camino al Nevado ----------
  const gateMesh = (i, label, barrierColor) => {
    const [x, z] = at(i, 0), y = RUTA.y[i], a = angAt(i);
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = a;
    const stone = new THREE.MeshLambertMaterial({ color: '#bba98d' });
    for (const sx of [-5.3, 5.3]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7, 1.6), stone); p.position.set(sx, 3.5, 0); g.add(p); }
    const arc = new THREE.Mesh(new THREE.TorusGeometry(5.3, .55, 6, 20, Math.PI), stone); arc.position.y = 7; g.add(arc);
    let barrier = null;
    if (barrierColor) { barrier = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 11), new THREE.MeshBasicMaterial({ color: barrierColor, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false })); barrier.position.y = 5.5; g.add(barrier); out.update.push(t => { if (barrier.visible) barrier.material.opacity = .3 + .14 * Math.sin(t * 2); }); }
    scene.add(g);
    LABELS2.push({ x, y: y + 14.5, z, t: label, size: 1.1 });
    return barrier;
  };
  gateMesh(iBack, 'Regreso a Ibagué', null);
  out.gateNext = gateMesh(iNext, 'Camino al Nevado del Tolima', '#584C9A');
  for (let s = -10; s <= 17; s += .5) { const [x, z] = at(iNext + 4, s); solidCircle(x, z, .8, RUTA.y[iNext] + 3); }

  BIRDS2.push(...PUEBLOS.map(P => at(P.i, 10)));
  useGrid(G2);
  return out;
}
export const RIVER_S = riverS;
// utilidades del claro: coordenadas locales (u a lo largo de la vía, s hacia el bosque) → mundo
export function claroAt(u, s) { claroInfo(0, 10, RUTA); return at(Math.max(0, Math.min(NS - 1, Math.round(icClaro + u / dsClaro))), s); }
export function enClaro(x, z, margen = 0) { const [s, ii] = latS(x, z); const c = s > 3 ? claroInfo(ii, s, RUTA) : null; if (!c) return false; const k = 1 + margen / 10; return c.dc < k || c.dv < k + .3 || c.dl < k + .2 || c.dr < k + .2; }
export const sueloC = (x, z) => sueloCanon(x, z);
