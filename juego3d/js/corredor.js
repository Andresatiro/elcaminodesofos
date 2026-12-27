// Terreno de corredor: una vía (o sendero) que sube entre montañas. Lo usan el cañón y el páramo.
import * as THREE from 'three';
import { makeGrid } from './mundo.js?v=12';

export function crearCorredor({ bounds, ctrl, elev, profile, LS = 2, NS = 1800, win = 320 }) {
  const elevAtX = x => {
    for (let i = 0; i < elev.length - 1; i++) {
      const [a, ea] = elev[i], [b, eb] = elev[i + 1];
      if (x <= b) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); const s = t * t * (3 - 2 * t); return ea + (eb - ea) * s; }
    }
    return elev[elev.length - 1][1];
  };
  const curve = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const pts = curve.getSpacedPoints(NS - 1);
  const R = { x: new Float32Array(NS), z: new Float32Array(NS), y: new Float32Array(NS), tx: new Float32Array(NS), tz: new Float32Array(NS), nx: new Float32Array(NS), nz: new Float32Array(NS), len: curve.getLength() };
  for (let i = 0; i < NS; i++) {
    const p = pts[i], q = pts[Math.min(NS - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    let tx = q.x - o.x, tz = q.z - o.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    R.x[i] = p.x; R.z[i] = p.z; R.y[i] = elevAtX(p.x); R.tx[i] = tx; R.tz[i] = tz; R.nx[i] = -tz; R.nz[i] = tx;
  }
  // índice de muestra más cercana y distancia con signo al eje
  const locate = (x, z) => {
    let lo = 0, hi = NS - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.x[m] < x) lo = m; else hi = m; }
    let best = 1e12, bi = lo;
    for (let i = Math.max(0, lo - win); i < Math.min(NS, lo + win); i += 2) { const d = (R.x[i] - x) ** 2 + (R.z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
    for (let i = Math.max(0, bi - 2); i < Math.min(NS, bi + 3); i++) { const d = (R.x[i] - x) ** 2 + (R.z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
    const s = (x - R.x[bi]) * R.nx[bi] + (z - R.z[bi]) * R.nz[bi];
    return { i: bi, s, e: R.y[bi] };
  };
  const LW = Math.ceil((bounds.x1 - bounds.x0) / LS) + 1, LH = Math.ceil((bounds.z1 - bounds.z0) / LS) + 1;
  const LHGT = new Float32Array(LW * LH), LSV = new Float32Array(LW * LH), LIV = new Int32Array(LW * LH);
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
    const x = bounds.x0 + i * LS, z = bounds.z0 + j * LS, L = locate(x, z), k = j * LW + i;
    LSV[k] = L.s; LIV[k] = L.i; LHGT[k] = profile(L.i, L.s, x, z, R);
  }
  const suelo = (x, z) => {
    const fx = (x - bounds.x0) / LS, fz = (z - bounds.z0) / LS;
    const i = Math.max(0, Math.min(LW - 2, Math.floor(fx))), j = Math.max(0, Math.min(LH - 2, Math.floor(fz)));
    const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fz - j));
    const a = LHGT[j * LW + i], b = LHGT[j * LW + i + 1], c = LHGT[(j + 1) * LW + i], d = LHGT[(j + 1) * LW + i + 1];
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };
  const latS = (x, z) => { const i = Math.round((x - bounds.x0) / LS), j = Math.round((z - bounds.z0) / LS); const k = Math.max(0, Math.min(LH - 1, j)) * LW + Math.max(0, Math.min(LW - 1, i)); return [LSV[k], LIV[k]]; };
  const idxAtX = x => { let lo = 0, hi = NS - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.x[m] < x) lo = m; else hi = m; } return lo; };
  const at = (i, s) => [R.x[i] + R.nx[i] * s, R.z[i] + R.nz[i] * s];
  const angAt = i => Math.atan2(R.tx[i], R.tz[i]);
  // malla del terreno con color por vértice
  function malla(colorFn, st = 1) {
    const W = Math.floor((LW - 1) / st) + 1, H = Math.floor((LH - 1) / st) + 1;
    const pos = new Float32Array(W * H * 3), colr = new Float32Array(W * H * 3), c = new THREE.Color();
    for (let jj = 0; jj < H; jj++) for (let ii = 0; ii < W; ii++) {
      const i = ii * st, j = jj * st, k = j * LW + i, q = jj * W + ii, x = bounds.x0 + i * LS, z = bounds.z0 + j * LS, h = LHGT[k];
      pos.set([x, h, z], q * 3);
      const hx = LHGT[j * LW + Math.min(LW - 1, i + 1)] - h, hz = LHGT[Math.min(LH - 1, j + 1) * LW + i] - h, slope = Math.hypot(hx, hz) / LS;
      colorFn(c, { x, z, h, s: LSV[k], i: LIV[k], slope, e: R.y[LIV[k]] });
      colr.set([c.r, c.g, c.b], q * 3);
    }
    const idx = new Uint32Array((W - 1) * (H - 1) * 6); let n = 0;
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + 1, c2 = a + W, d = c2 + 1; idx[n++] = a; idx[n++] = c2; idx[n++] = b; idx[n++] = b; idx[n++] = c2; idx[n++] = d; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    return g;
  }
  const grid = makeGrid(bounds, suelo);
  return { R, NS, LS, LW, LH, LHGT, LSV, LIV, locate, suelo, latS, idxAtX, at, angAt, grid, malla, elevAtX };
}
