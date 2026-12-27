// Mundo: centro de Ibagué (calle 10, de la carrera 9 a la carrera 1) en estilo low-poly.
// Trazado en damero simplificado; las ubicaciones de los lugares se tomaron de fuentes públicas
// (Panóptico: Cl 10 con Cra 8; Parque Centenario: Cl 10 con Cra 5-7; Parque de la Música:
// Cra 1 entre Cl 9 y 10; Conservatorio del Tolima: Cl 9 n.º 1-18).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const B = 44;          // distancia entre ejes de calles (m, comprimida)
export const W = 10;          // ancho total de la vía con andenes
export const SIDE = 1.8;      // ancho del andén
export const cx = n => -(n - 1) * B;   // eje de la carrera n
export const cz = m => -(m - 10) * B;  // eje de la calle m
export const BOUNDS = { x0: -400, x1: 120, z0: -135, z1: 135 };
const CS = 1;
// grilla de caminabilidad: una por territorio
export function makeGrid(b, ground = null) {
  const GW = Math.ceil((b.x1 - b.x0) / CS), GH = Math.ceil((b.z1 - b.z0) / CS);
  return { b, GW, GH, walk: new Uint8Array(GW * GH), hgt: new Float32Array(GW * GH), ground };
}
export const G1 = makeGrid(BOUNDS);
let G = G1;
export const useGrid = g => { G = g; };
export const groundY = (x, z) => G.ground ? G.ground(x, z) : 0;
export const cellOf = (x, z) => {
  const i = Math.floor((x - G.b.x0) / CS), j = Math.floor((z - G.b.z0) / CS);
  return (i < 0 || j < 0 || i >= G.GW || j >= G.GH) ? -1 : j * G.GW + i;
};
export const isWalk = (x, z) => { const k = cellOf(x, z); return k >= 0 && G.walk[k] === 1; };
export const heightAt = (x, z) => { const k = cellOf(x, z); return k < 0 ? 300 : G.hgt[k]; };
export const cellCenter = k => [G.b.x0 + (k % G.GW + .5) * CS, G.b.z0 + (Math.floor(k / G.GW) + .5) * CS];

function rectCells(x0, z0, x1, z1, fn) {
  const i0 = Math.max(0, Math.ceil((Math.min(x0, x1) - G.b.x0) / CS - .5));
  const i1 = Math.min(G.GW - 1, Math.floor((Math.max(x0, x1) - G.b.x0) / CS - .5));
  const j0 = Math.max(0, Math.ceil((Math.min(z0, z1) - G.b.z0) / CS - .5));
  const j1 = Math.min(G.GH - 1, Math.floor((Math.max(z0, z1) - G.b.z0) / CS - .5));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * G.GW + i);
}
export const open = (x0, z0, x1, z1) => rectCells(x0, z0, x1, z1, k => { G.walk[k] = 1; });
export const solid = (x0, z0, x1, z1, h = 3) => rectCells(x0, z0, x1, z1, k => { G.walk[k] = 0; G.hgt[k] = Math.max(G.hgt[k], h); });
export const solidCircle = (x, z, r, h = 3) => rectCells(x - r, z - r, x + r, z + r, k => {
  const [px, pz] = cellCenter(k); if ((px - x) ** 2 + (pz - z) ** 2 <= r * r) { G.walk[k] = 0; G.hgt[k] = Math.max(G.hgt[k], h); }
});
export const openCircle = (x, z, r) => rectCells(x - r, z - r, x + r, z + r, k => { const [px, pz] = cellCenter(k); if ((px - x) ** 2 + (pz - z) ** 2 <= r * r) G.walk[k] = 1; });

// ---------- generador pseudoaleatorio estable ----------
let seed = 20261217;
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const pick = a => a[Math.floor(rnd() * a.length)];
const rr = (a, b) => a + rnd() * (b - a);

// ---------- texturas dibujadas ----------
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}
const texWin = canvasTex(64, 64, (g) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#e9e4dc'; g.fillRect(0, 58, 64, 6);           // cornisa de piso
  g.fillStyle = '#d8d2c8'; g.fillRect(16, 12, 32, 36);          // marco
  g.fillStyle = '#56687a'; g.fillRect(19, 15, 26, 30);          // vidrio
  g.fillStyle = '#7d93a6'; g.fillRect(19, 15, 26, 10);
  g.fillStyle = '#d8d2c8'; g.fillRect(31, 15, 2, 30);
  g.fillStyle = '#cfc8bd'; g.fillRect(13, 48, 38, 4);           // repisa
});
const texShop = canvasTex(64, 64, (g) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#4a4f55'; g.fillRect(8, 18, 48, 46);           // vano
  g.fillStyle = '#8b9299'; for (let y = 20; y < 64; y += 4) g.fillRect(10, y, 44, 1.5); // persiana
  g.fillStyle = '#e8e2d8'; g.fillRect(0, 0, 64, 6);
});
const texArch = canvasTex(64, 64, (g) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#d9cdb2'; g.beginPath(); g.moveTo(18, 50); g.lineTo(18, 26); g.arc(32, 26, 14, Math.PI, 0); g.lineTo(46, 50); g.fill();
  g.fillStyle = '#4b5563'; g.beginPath(); g.moveTo(21, 48); g.lineTo(21, 26); g.arc(32, 26, 11, Math.PI, 0); g.lineTo(43, 48); g.fill();
  g.fillStyle = '#d9cdb2'; g.fillRect(0, 56, 64, 8);
});

// ---------- constructor de cajas con UV en metros (fachadas) ----------
class Builder {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, nrm, uv, col) {
    for (const [v, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]], [a, uv[0]], [c, uv[2]], [d, uv[3]]]) {
      this.p.push(...v); this.n.push(...nrm); this.u.push(...t); this.c.push(col.r, col.g, col.b);
    }
  }
  // caja con fachadas texturizadas: bay = ancho de módulo, fl = alto de piso
  box(x0, z0, x1, z1, y0, y1, col, roofCol, bay = 3, fl = 3.2, top = true) {
    const W_ = x1 - x0, D = z1 - z0, Hh = (y1 - y0) / fl, v0 = 0;
    const uw = W_ / bay, ud = D / bay;
    // sur (+z)
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [[0, v0], [uw, v0], [uw, Hh], [0, Hh]], col);
    // norte (-z)
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [[0, v0], [uw, v0], [uw, Hh], [0, Hh]], col);
    // este (+x)
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [[0, v0], [ud, v0], [ud, Hh], [0, Hh]], col);
    // oeste (-x)
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [[0, v0], [ud, v0], [ud, Hh], [0, Hh]], col);
    if (top) { const t = [.02, .02]; this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [t, t, t, t], roofCol || col); }
  }
  // cubierta a dos aguas sobre un rectángulo
  gable(x0, z0, x1, z1, y, h, col, alongX = true) {
    const t = [.02, .02], T = [t, t, t, t];
    if (alongX) {
      const zm = (z0 + z1) / 2, o = .5;
      const A = [x0 - o, y, z0 - o], Bp = [x1 + o, y, z0 - o], C = [x1 + o, y + h, zm], D = [x0 - o, y + h, zm];
      const E = [x0 - o, y, z1 + o], F = [x1 + o, y, z1 + o];
      const nN = new THREE.Vector3(0, (z1 - z0) / 2 + o, -h).normalize().toArray();
      const nS = new THREE.Vector3(0, (z1 - z0) / 2 + o, h).normalize().toArray();
      this.quad(Bp, A, D, C, nN, T, col); this.quad(E, F, C, D, nS, T, col);
      this.tri([x0, y, z0], [x0, y, z1], [x0, y + h, zm], [-1, 0, 0], col);
      this.tri([x1, y, z1], [x1, y, z0], [x1, y + h, zm], [1, 0, 0], col);
    } else {
      const xm = (x0 + x1) / 2, o = .5;
      const A = [x0 - o, y, z1 + o], Bp = [x0 - o, y, z0 - o], C = [xm, y + h, z0 - o], D = [xm, y + h, z1 + o];
      const E = [x1 + o, y, z0 - o], F = [x1 + o, y, z1 + o];
      const nW = new THREE.Vector3(-h, (x1 - x0) / 2 + o, 0).normalize().toArray();
      const nE = new THREE.Vector3(h, (x1 - x0) / 2 + o, 0).normalize().toArray();
      this.quad(A, Bp, C, D, nW, T, col); this.quad(E, F, D, C, nE, T, col);
      this.tri([x1, y, z0], [x0, y, z0], [xm, y + h, z0], [0, 0, -1], col);
      this.tri([x0, y, z1], [x1, y, z1], [xm, y + h, z1], [0, 0, 1], col);
    }
  }
  tri(a, b, c, nrm, col) {
    const t = [.02, .02];
    for (const v of [a, b, c]) { this.p.push(...v); this.n.push(...nrm); this.u.push(...t); this.c.push(col.r, col.g, col.b); }
  }
  flat(x0, z0, x1, z1, y, col) { const t = [.02, .02]; this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [t, t, t, t], col); }
  // copia otra construcción rotada (ang, en radianes, alrededor de y) y trasladada
  append(o, x, y, z, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i < o.p.length; i += 3) {
      const px = o.p[i], py = o.p[i + 1], pz = o.p[i + 2];
      this.p.push(px * c + pz * s + x, py + y, -px * s + pz * c + z);
      const nx = o.n[i], ny = o.n[i + 1], nz = o.n[i + 2];
      this.n.push(nx * c + nz * s, ny, -nx * s + nz * c);
    }
    this.u.push(...o.u); this.c.push(...o.c);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return g;
  }
}
const col = h => new THREE.Color(h);
const WALLS = ['#f3ead8', '#f6e7b8', '#e9b97a', '#d98c64', '#cfe3e8', '#bfdcc8', '#f2c9c4', '#fbf6ee', '#e6d3ef', '#f0d58c', '#c9d6e8', '#e7a98f'];
const ROOFS = ['#9e5a3c', '#a8643f', '#8f4e33'];
const FLAT = ['#b9b4ab', '#a9a49b', '#c4beb3'];

// ---------- datos públicos que usa el resto del juego ----------
export const STATIONS = [
  { id: 1, x: -325.5, z: -3.4, lugar: 'Panóptico de Ibagué', destino: 'la entrada del Panóptico', ref: 'calle 10 con carrera 8' },
  { id: 2, x: -220, z: 58.5, lugar: 'Concha acústica Garzón y Collazos', destino: 'la concha acústica del Parque Centenario', ref: 'calle 10, carreras 5 a 7' },
  { id: 3, x: 27, z: 10, lugar: 'Parque de la Música', destino: 'el Parque de la Música', ref: 'carrera 1 entre calles 9 y 10' },
];
export const GATE = { x: 79, z: 0 };
export const SPAWN = { x: -343, z: 1.5, yaw: Math.PI / 2 };
export const PLAQUES = [];          // placas informativas: {x,z,titulo,texto,fuente}
export const LABELS = [];           // rótulos flotantes: {x,y,z,t,size}
export const NPC_LOOPS = [];        // recorridos de peatones: rectángulos
export const PARK_SPOTS = [];       // puntos de paseo dentro de parques
export const PIGEON_SPOTS = [];     // bandadas de palomas
export const BIRD_SOURCES = [];     // fuentes de cantos (parques y arboledas)
export const MAPDATA = { streets: [], parks: [], blocks: [], water: [], pois: [] };

// ---------- trazado: calles ----------
const CARRERAS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const CALLES = [8, 9, 10, 11, 12];
const STREETS = [];
function addStreet(x0, z0, x1, z1, name, main = false) { STREETS.push({ x0, z0, x1, z1, name, main }); }
const zN = cz(12) - W / 2, zS = cz(8) + W / 2, xW = cx(9) - W / 2, xE = cx(1) + W / 2;
const PARK = { x0: cx(7) + W / 2, x1: cx(5) - W / 2, z0: cz(10) + W / 2, z1: cz(8) - W / 2 };
const PANO = { x0: cx(9) + W / 2, x1: cx(8) - W / 2, z0: cz(12) + W / 2, z1: cz(10) - W / 2 };
// sector norte del Parque Centenario (entre calles 10 y 11): la calle 10 cruza el parque sobre un terraplén
const PARK_N = { x0: PARK.x0, x1: PARK.x1, z0: cz(11) + W / 2, z1: cz(10) - W / 2 };
// relieve del parque: el terreno baja desde los andenes hasta el fondo (antiguo lago de la quebrada La Pioja)
const HONDO = 5.2, TALUD = 9;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function alturaParque(x, z) {
  for (const [P, d] of [[PARK, HONDO], [PARK_N, HONDO * .7]]) {
    if (x <= P.x0 || x >= P.x1 || z <= P.z0 || z >= P.z1) continue;
    const de = Math.min(x - P.x0, P.x1 - x, z - P.z0, P.z1 - z);
    return -d * smooth(0, TALUD, de);
  }
  return 0;
}
G1.ground = alturaParque;
for (const n of CARRERAS) {
  const x = cx(n);
  if (n === 6) { addStreet(x - W / 2, zN, x + W / 2, cz(11) + W / 2, 'Carrera 6'); addStreet(x - W / 2, cz(8) - W / 2, x + W / 2, zS, 'Carrera 6'); }
  else addStreet(x - W / 2, zN, x + W / 2, zS, 'Carrera ' + n);
}
for (const m of CALLES) {
  const z = cz(m);
  if (m === 9) { addStreet(xW, z - W / 2, PARK.x0, z + W / 2, 'Calle 9'); addStreet(PARK.x1, z - W / 2, xE, z + W / 2, 'Calle 9'); }
  else if (m === 11) { addStreet(PANO.x1, z - W / 2, xE, z + W / 2, 'Calle 11'); addStreet(xW, z - W / 2, PANO.x0, z + W / 2, 'Calle 11'); }
  else if (m === 10) addStreet(xW, z - W / 2, GATE.x - 1.2, z + W / 2, 'Calle 10', true);
  else addStreet(xW, z - W / 2, xE, z + W / 2, 'Calle ' + m);
}
for (const s of STREETS) { open(s.x0, s.z0, s.x1, s.z1); MAPDATA.streets.push(s); }

// ---------- escena ----------
export function buildWorld(scene, quality) {
  const hi = quality === 'alta';
  const urb = new Builder(), shop = new Builder(), plain = new Builder(), arch = new Builder();
  const ground = new Builder();
  const matWin = new THREE.MeshLambertMaterial({ map: texWin, vertexColors: true });
  const matShop = new THREE.MeshLambertMaterial({ map: texShop, vertexColors: true });
  const matArch = new THREE.MeshLambertMaterial({ map: texArch, vertexColors: true });
  const matPlain = new THREE.MeshLambertMaterial({ vertexColors: true });
  const out = { update: [], gate: null, water: null, stationMeshes: [], dispose: [] };

  // suelo base
  const base = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ color: '#7d9a5a' }));
  base.rotation.x = -Math.PI / 2; base.position.y = -.02; base.receiveShadow = true; scene.add(base);
  // vías y andenes
  const asphalt = col('#55595f'), asphaltMain = col('#4d5157'), sidewalk = col('#cdc6ba'), curb = col('#e8e2d6'), zebra = col('#f4f1ea'), yellow = col('#e9c43a');
  for (const s of STREETS) ground.flat(s.x0, s.z0, s.x1, s.z1, .01, s.main ? asphaltMain : asphalt);
  // prolongación visual de las vías fuera del área de juego, con vallas de obra en los bordes
  const barriers = [];
  for (const m of CALLES) { ground.flat(BOUNDS.x0 - 40, cz(m) - W / 2, xW, cz(m) + W / 2, .01, asphalt); barriers.push([xW + .6, cz(m), Math.PI / 2]); }
  for (const n of CARRERAS) { ground.flat(cx(n) - W / 2, BOUNDS.z0 - 40, cx(n) + W / 2, zN, .01, asphalt); ground.flat(cx(n) - W / 2, zS, cx(n) + W / 2, BOUNDS.z1 + 40, .01, asphalt); barriers.push([cx(n), zN + .6, 0], [cx(n), zS - .6, 0]); }
  for (const m of [8, 11, 12]) barriers.push([xE - .6, cz(m), Math.PI / 2]);
  out.barriers = barriers;

  // ---------- manzanas ----------
  const blocks = [];
  for (let n = 1; n <= 9; n++) for (let m = 7; m <= 12; m++) {
    const b = { x0: cx(n + 1) + W / 2, x1: cx(n) - W / 2, z0: cz(m + 1) + W / 2, z1: cz(m) - W / 2, n, m, type: 'urb' };
    if (n === 8 && (m === 10 || m === 11)) { if (m === 10) blocks.push({ ...PANO, type: 'panoptico' }); continue; }
    if ((n === 5 || n === 6) && (m === 8 || m === 9 || m === 10)) { if (n === 5 && m === 9) blocks.push({ ...PARK, type: 'parque' }); if (n === 5 && m === 10) blocks.push({ ...PARK_N, type: 'parque' }); continue; }
    if (n === 2 && m === 9) b.type = 'plaza';
    if (n === 1 && m === 9) b.type = 'catedral';
    if (n === 2 && m === 10) b.type = 'gobernacion';
    if (n === 3 && m === 10) b.type = 'murillo';
    if (n === 3 && m === 11) b.type = 'teatro';
    blocks.push(b);
  }
  // zona oriental (más allá de la carrera 1)
  blocks.push({ x0: xE, x1: 49, z0: cz(10) + W / 2, z1: 40, type: 'musica' });
  blocks.push({ x0: xE, x1: 49, z0: 40, z1: 84, type: 'conservatorio' });

  for (const b of blocks) {
    MAPDATA.blocks.push(b);
    // andén perimetral (todas las manzanas)
    const e = SIDE;
    ground.flat(b.x0 - e, b.z0 - e, b.x1 + e, b.z0, .03, sidewalk);
    ground.flat(b.x0 - e, b.z1, b.x1 + e, b.z1 + e, .03, sidewalk);
    ground.flat(b.x0 - e, b.z0, b.x0, b.z1, .03, sidewalk);
    ground.flat(b.x1, b.z0, b.x1 + e, b.z1, .03, sidewalk);
    // bordillo
    ground.flat(b.x0 - e - .18, b.z0 - e - .18, b.x1 + e + .18, b.z0 - e, .025, curb);
    ground.flat(b.x0 - e - .18, b.z1 + e, b.x1 + e + .18, b.z1 + e + .18, .025, curb);
    ground.flat(b.x0 - e - .18, b.z0 - e, b.x0 - e, b.z1 + e, .025, curb);
    ground.flat(b.x1 + e, b.z0 - e, b.x1 + e + .18, b.z1 + e, .025, curb);
    const outer = b.m === 7 || b.m === 12 || b.n === 9;
    const L = { x0: b.x0 - .9, z0: b.z0 - .9, x1: b.x1 + .9, z1: b.z1 + .9 };
    const okLoop = [[L.x0, L.z0], [L.x1, L.z0], [L.x0, L.z1], [L.x1, L.z1], [(L.x0 + L.x1) / 2, L.z0], [(L.x0 + L.x1) / 2, L.z1], [L.x0, (L.z0 + L.z1) / 2], [L.x1, (L.z0 + L.z1) / 2]].every(([x, z]) => isWalk(x, z));
    if (!outer && okLoop) NPC_LOOPS.push(L);
    if (b.type === 'urb') urbanBlock(b, urb, shop, plain, outer);
  }

  // pasos de cebra y línea central en la calle 10
  for (const n of CARRERAS) {
    const x = cx(n);
    for (const side of [-1, 1]) for (let k = -2.6; k <= 2.6; k += 1.05) ground.flat(x + side * (W / 2 + .6) - .9, k - .3, x + side * (W / 2 + .6) + .9, k + .3, .02, zebra);
  }
  for (let x = xW + 2; x < GATE.x - 4; x += 5) ground.flat(x, -.08, x + 2.6, .08, .02, yellow);

  // parque Centenario, plazas y lugares
  const trees = [], ocobos = [], palms = [], benches = [], lamps = [], cars = [];
  parqueCentenario(scene, ground, plain, trees, ocobos, benches, out);
  panoptico(scene, plain, arch, ground, out);
  plazaBolivar(scene, ground, plain, palms, benches, trees, out);
  catedral(plain, arch, ground, out);
  gobernacion(blocks.find(b => b.type === 'gobernacion'), urb, shop, plain);
  murilloToro(blocks.find(b => b.type === 'murillo'), ground, trees, ocobos, benches);
  parqueMusica(scene, ground, plain, trees, ocobos, benches, out);
  conservatorio(plain, arch, ground, out);
  teatroBiblioteca(blocks.find(b => b.type === 'teatro'), scene, plain, arch, ground, urb, shop, benches, trees);
  ladera(scene, trees, ocobos);
  puerta(scene, plain, out);

  // arborización y faroles de la calle 10 (ocobos rosados)
  for (let x = xW + 6; x < xE - 2; x += 11) {
    if (CARRERAS.some(n => Math.abs(x - cx(n)) < W / 2 + 2.5)) continue;
    for (const z of [-3.55, 3.55]) {
      if (z > 0 && x > PARK.x0 - 1 && x < PARK.x1 + 1) continue;
      if (z < 0 && Math.abs(x + 330) < 5) continue;
      if (STATIONS.some(st => Math.hypot(st.x - x, st.z - z) < 4) || PLAQUES.some(pl => Math.hypot(pl.x - x, pl.z - z) < 3)) continue;
      ocobos.push([x, z, rr(.9, 1.15)]);
      solidCircle(x, z, .45, 0);
    }
    for (const z of [-4.3, 4.3]) if (!STATIONS.some(st => Math.hypot(st.x - x - 5.5, st.z - z) < 3)) lamps.push([x + 5.5, z]);
  }
  // árboles dispersos en otras calles
  for (const s of STREETS) {
    if (s.main) continue;
    const vertical = s.x1 - s.x0 < s.z1 - s.z0;
    for (let k = 0; k < 4; k++) {
      if (rnd() < .45) continue;
      const t = rr(.15, .85);
      if (vertical) { const z = s.z0 + (s.z1 - s.z0) * t; if (Math.abs(z % B) < 8) continue; const x = (s.x0 + s.x1) / 2 + (rnd() < .5 ? -3.55 : 3.55); if (isWalk(x, z)) { trees.push([x, z, rr(.7, 1)]); solidCircle(x, z, .45, 0); } }
      else { const x = s.x0 + (s.x1 - s.x0) * t; const z = (s.z0 + s.z1) / 2 + (rnd() < .5 ? -3.55 : 3.55); if (isWalk(x, z) && !CARRERAS.some(n => Math.abs(x - cx(n)) < 8)) { trees.push([x, z, rr(.7, 1)]); solidCircle(x, z, .45, 0); } }
    }
  }
  // carros estacionados (taxis amarillos incluidos) en calles secundarias
  const carCols = ['#f2c21b', '#f2c21b', '#ffffff', '#c0392b', '#2f4f7f', '#8a8f96', '#1f2a33', '#f2c21b'];
  for (const s of STREETS) {
    if (s.main) continue;
    const vertical = s.x1 - s.x0 < s.z1 - s.z0;
    const L = vertical ? s.z1 - s.z0 : s.x1 - s.x0;
    for (let k = 0; k < L / 14; k++) {
      if (rnd() < .55) continue;
      const t = (k + .5) * 14 / L;
      if (vertical) {
        const z = s.z0 + (s.z1 - s.z0) * t, x = (s.x0 + s.x1) / 2 + 2.1;
        if (CALLES.some(m => Math.abs(z - cz(m)) < W / 2 + 3)) continue;
        cars.push([x, z, 0, pick(carCols)]); solid(x - 1, z - 2.1, x + 1, z + 2.1, 1.5);
      } else {
        const x = s.x0 + (s.x1 - s.x0) * t, z = (s.z0 + s.z1) / 2 + 2.1;
        if (CARRERAS.some(n => Math.abs(x - cx(n)) < W / 2 + 3)) continue;
        cars.push([x, z, Math.PI / 2, pick(carCols)]); solid(x - 2.1, z - 1, x + 2.1, z + 1, 1.5);
      }
    }
  }

  // ---------- mallas fusionadas ----------
  const add = (b, m, shadow = true) => { if (!b.p.length) return; const me = new THREE.Mesh(b.geometry(), m); me.castShadow = shadow && hi; me.receiveShadow = hi; scene.add(me); return me; };
  add(ground, matPlain, false).receiveShadow = hi;
  add(urb, matWin); add(shop, matShop); add(plain, matPlain); add(arch, matArch);

  instTrees(scene, trees, ocobos, palms, hi);
  instSimple(scene, benches, new THREE.BoxGeometry(2, .45, .6).translate(0, .45, 0), '#8a5a3b', hi);
  instLamps(scene, lamps, hi);
  vallas(scene, out.barriers);
  instCars(scene, cars, hi);
  fondo(scene);
  signs(scene);
  return out;
}

// ---------- manzana urbana ----------
function urbanBlock(b, urb, shop, plain, outer) {
  const D = rr(9, 13);
  const central = Math.abs(b.z0 + b.z1) / 2 < 50;
  const lot = (x0, z0, x1, z1) => {
    const tower = !outer && rnd() < (central ? .1 : .05);
    const floors = tower ? Math.floor(rr(6, 10)) : Math.floor(rr(1, central ? 4.6 : 3.6));
    const h = floors * 3.2;
    const c = col(tower ? pick(['#c9cfd6', '#d9d4cc', '#b8c4cc']) : pick(WALLS));
    const roof = col(pick(FLAT));
    shop.box(x0, z0, x1, z1, 0, 3.2, c.clone().multiplyScalar(.93), roof, 3.4, 3.2, floors === 1);
    if (floors > 1) urb.box(x0, z0, x1, z1, 3.2, h, c, roof, 3, 3.2, true);
    if (!tower && floors <= 2 && rnd() < .7) plain.gable(x0, z0, x1, z1, h, rr(1.2, 1.8), col(pick(ROOFS)), (x1 - x0) >= (z1 - z0));
    solid(x0, z0, x1, z1, h);
  };
  // lados norte y sur
  for (const side of ['n', 's']) {
    let x = b.x0;
    while (x < b.x1 - .5) {
      const w = Math.min(rr(6, 11), b.x1 - x); const x1 = (b.x1 - x - w < 4) ? b.x1 : x + w;
      if (side === 'n') lot(x, b.z0, x1, b.z0 + D); else lot(x, b.z1 - D, x1, b.z1);
      x = x1;
    }
  }
  for (const side of ['w', 'e']) {
    let z = b.z0 + D;
    while (z < b.z1 - D - .5) {
      const w = Math.min(rr(6, 11), b.z1 - D - z); const z1 = (b.z1 - D - z - w < 4) ? b.z1 - D : z + w;
      if (side === 'w') lot(b.x0, z, b.x0 + D, z1); else lot(b.x1 - D, z, b.x1, z1);
      z = z1;
    }
  }
  // patio interior cubierto (tejados bajos)
  if (b.x1 - b.x0 - 2 * D > 1 && b.z1 - b.z0 - 2 * D > 1) {
    plain.box(b.x0 + D, b.z0 + D, b.x1 - D, b.z1 - D, 0, 2.6, col('#b07a55'), col(pick(ROOFS)));
    solid(b.x0 + D, b.z0 + D, b.x1 - D, b.z1 - D, 2.6);
  }
}

// ---------- Panóptico: planta en cruz griega con torre central ----------
function panoptico(scene, plain, arch, ground, out) {
  const b = PANO, cxp = (b.x0 + b.x1) / 2, czp = -40;
  open(b.x0 + .8, b.z0 + .8, b.x1 - .8, b.z1 - .8);
  ground.flat(b.x0, b.z0, b.x1, b.z1, .02, col('#b9c48f'));
  ground.flat(cxp - 3, czp, cxp + 3, b.z1, .025, col('#d9cfbd'));   // sendero desde la entrada
  const wall = col('#efe5cf'), base = col('#c99a5b'), roof = col('#9e5a3c');
  // muro perimetral con portada en la calle 10
  const wh = 2.4, t = .5;
  plain.box(b.x0, b.z0, b.x1, b.z0 + t, 0, wh, wall, base);
  plain.box(b.x0, b.z0, b.x0 + t, b.z1, 0, wh, wall, base);
  plain.box(b.x1 - t, b.z0, b.x1, b.z1, 0, wh, wall, base);
  plain.box(b.x0, b.z1 - t, cxp - 3, b.z1, 0, wh, wall, base);
  plain.box(cxp + 3, b.z1 - t, b.x1, b.z1, 0, wh, wall, base);
  plain.box(cxp - 3.8, b.z1 - .9, cxp - 3, b.z1 + .1, 0, 4.2, base, wall);
  plain.box(cxp + 3, b.z1 - .9, cxp + 3.8, b.z1 + .1, 0, 4.2, base, wall);
  solid(b.x0, b.z0, b.x1, b.z0 + 1, wh); solid(b.x0, b.z0, b.x0 + 1, b.z1, wh); solid(b.x1 - 1, b.z0, b.x1, b.z1, wh);
  solid(b.x0, b.z1 - 1, cxp - 3, b.z1, wh); solid(cxp + 3, b.z1 - 1, b.x1, b.z1, wh);
  // brazos de la cruz
  const L = 13.5, A = 4.6, H = 8.4;
  const arms = [[cxp - L, czp - A, cxp + L, czp + A, true], [cxp - A, czp - L, cxp + A, czp + L, false]];
  for (const [x0, z0, x1, z1, ax] of arms) {
    plain.box(x0, z0, x1, z1, 0, 1, base, wall);
    arch.box(x0, z0, x1, z1, 1, H, wall, wall, 3.2, 3.7);
    plain.gable(x0, z0, x1, z1, H, 2.4, roof, ax);
    solid(x0, z0, x1, z1, H + 2);
  }
  // torre central octogonal
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.8, 15, 8), new THREE.MeshLambertMaterial({ color: '#f3ead6' }));
  tower.position.set(cxp, 7.5, czp); tower.castShadow = true; scene.add(tower);
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(6.1, 6.1, .6, 8), new THREE.MeshLambertMaterial({ color: '#c99a5b' }));
  cornice.position.set(cxp, 15.2, czp); scene.add(cornice);
  const roofT = new THREE.Mesh(new THREE.ConeGeometry(6.2, 4.5, 8), new THREE.MeshLambertMaterial({ color: '#9e5a3c' }));
  roofT.position.set(cxp, 17.7, czp); roofT.castShadow = true; scene.add(roofT);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2, 8), new THREE.MeshLambertMaterial({ color: '#f3ead6' }));
  lantern.position.set(cxp, 20.6, czp); scene.add(lantern);
  const lr = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 8), new THREE.MeshLambertMaterial({ color: '#9e5a3c' }));
  lr.position.set(cxp, 22.4, czp); scene.add(lr);
  solidCircle(cxp, czp, 6.2, 22);
  // jardín
  for (const [x, z] of [[b.x0 + 4, b.z1 - 5], [b.x1 - 4, b.z1 - 5], [b.x0 + 4, b.z0 + 5], [b.x1 - 4, b.z0 + 5]]) solidCircle(x, z, .4, 0);
  LABELS.push({ x: cxp, y: 26, z: czp, t: 'Panóptico', size: 1.25 });
  PLAQUES.push({ x: cxp - 6, z: b.z1 + 1.4, titulo: 'Panóptico de Ibagué',
    texto: 'Antigua cárcel construida a finales del siglo XIX con planta en cruz griega: desde el centro se vigilaba todo el edificio. Después de años de abandono, fue restaurado y reabierto en 2022 como museo y centro cultural.',
    fuente: 'Radio Nacional de Colombia; Cifuentes (2015), Revista Apuntes' });
  MAPDATA.pois.push({ x: cxp, z: czp, t: 'Panóptico' });
  PARK_SPOTS.push([cxp - 10, b.z1 - 6], [cxp + 10, b.z1 - 6], [cxp, b.z1 - 8]);
  BIRD_SOURCES.push([cxp, czp + 15]);
}

// ---------- Parque Centenario y concha acústica ----------
function parqueCentenario(scene, ground, plain, trees, ocobos, benches, out) {
  const p = PARK, mx = (p.x0 + p.x1) / 2;
  open(p.x0 - SIDE, p.z0 - SIDE, p.x1 + SIDE, p.z1 + SIDE);
  open(PARK_N.x0 - SIDE, PARK_N.z0 - SIDE, PARK_N.x1 + SIDE, PARK_N.z1 + SIDE);
  // terreno del parque con su desnivel y senderos (malla con colores por vértice)
  const cesped = new THREE.Color('#6f9b4d'), cesped2 = new THREE.Color('#5e8a42'), sendero = new THREE.Color('#d8c9a8'), talud = new THREE.Color('#3f6a2e'), tmp = new THREE.Color();
  const enSendero = (x, z) => Math.abs(x - mx) < 2.2 || (z > 22 && z < 25) || (z > 50 && z < 58 && Math.abs(x - mx) < 14) || (z < -5 && z > -39 && (Math.abs(z + 22) < 1.6 || Math.hypot(x - mx, z + 22) < 9 && Math.hypot(x - mx, z + 22) > 6.4));
  for (const P of [PARK, PARK_N]) {
    const nx = Math.ceil(P.x1 - P.x0), nz = Math.ceil(P.z1 - P.z0);
    const g = new THREE.PlaneGeometry(P.x1 - P.x0, P.z1 - P.z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((P.x0 + P.x1) / 2, 0, (P.z0 + P.z1) / 2);
    const pos = g.attributes.position, cols = [];
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), z = pos.getZ(k), h = alturaParque(x, z);
      pos.setY(k, h + .02);
      const de = Math.min(x - P.x0, P.x1 - x, z - P.z0, P.z1 - z), enTalud = de > .3 && de < TALUD - .3;
      tmp.copy(enSendero(x, z) ? sendero : cesped).lerp(cesped2, enSendero(x, z) ? 0 : Math.max(0, Math.min(.8, -h / HONDO * .35 + Math.sin(x * .3) * Math.cos(z * .27) * .2)));
      if (enTalud && !enSendero(x, z)) tmp.lerp(talud, .55 * Math.sin(Math.PI * de / TALUD));
      cols.push(tmp.r, tmp.g, tmp.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); mesh.receiveShadow = true; scene.add(mesh);
  }
  // escaleras que bajan desde la calle 10 hacia los dos sectores del parque
  const piedra = new THREE.MeshLambertMaterial({ color: '#c9c0b0' }), baranda = new THREE.MeshLambertMaterial({ color: '#3b3f45' });
  for (const sg of [1, -1]) {
    const zIni = sg > 0 ? p.z0 : PARK_N.z1;
    for (let k = 0; k < TALUD; k++) {
      const z = zIni + sg * (k + .5), top = alturaParque(mx, z) + .02;
      const st = new THREE.Mesh(new THREE.BoxGeometry(4.4, .35, 1.02), piedra); st.position.set(mx, top - .15, z); st.receiveShadow = true; scene.add(st);
    }
    for (const sx of [-2.4, 2.4]) {
      const za = zIni, zb = zIni + sg * TALUD, ya = 1, yb = alturaParque(mx, zb) + 1;
      const L = Math.hypot(zb - za, yb - ya), rail = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, L), baranda);
      rail.position.set(mx + sx, (ya + yb) / 2, (za + zb) / 2); rail.rotation.x = Math.atan2(ya - yb, zb - za) * (sg > 0 ? 1 : -1) * (sg > 0 ? 1 : 1); rail.lookAt(mx + sx, yb, zb); scene.add(rail);
      for (const t of [0, .5, 1]) { const zz = za + (zb - za) * t, yy = alturaParque(mx, zz); const po = new THREE.Mesh(new THREE.BoxGeometry(.06, 1, .06), baranda); po.position.set(mx + sx, yy + .5, zz); scene.add(po); }
    }
  }
  // baranda de piedra a lo largo del terraplén de la calle 10 (miradores sobre el parque hondo)
  for (const zE of [p.z0 + .35, PARK_N.z1 - .35]) for (const [xa, xb] of [[p.x0 + 1, mx - 2.6], [mx + 2.6, p.x1 - 1]]) {
    const L = xb - xa, mur = new THREE.Mesh(new THREE.BoxGeometry(L, .55, .35), piedra); mur.position.set((xa + xb) / 2, .28, zE); mur.castShadow = true; scene.add(mur);
    const tope = new THREE.Mesh(new THREE.BoxGeometry(L + .2, .1, .5), new THREE.MeshLambertMaterial({ color: '#e2dbcd' })); tope.position.set((xa + xb) / 2, .6, zE); scene.add(tope);
    solid(xa, zE - .2, xb, zE + .2, .7);
  }
  // fuente circular del sector norte
  { const yN = alturaParque(mx, -22); const f = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, .6, 28), piedra); f.position.set(mx, yN + .3, -22); scene.add(f);
    const ag = new THREE.Mesh(new THREE.CircleGeometry(5.2, 28), new THREE.MeshLambertMaterial({ color: '#6fb7d6' })); ag.rotation.x = -Math.PI / 2; ag.position.set(mx, yN + .62, -22); scene.add(ag); solidCircle(mx, -22, 6, .6); }
  MAPDATA.parks.push({ ...p, t: 'Parque Centenario' });
  MAPDATA.pois.push({ x: mx, z: 16, t: 'Parque Centenario' });
  // concha acústica: media cúpula abierta hacia la calle 10
  const ccx = mx, ccz = 72, hb = alturaParque(ccx, ccz - 10);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(11, 28, 12, 0, Math.PI, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#f7f4ee', side: THREE.DoubleSide }));
  shell.position.set(ccx, hb + .9, ccz); shell.castShadow = true; scene.add(shell);
  const ribs = new THREE.Mesh(new THREE.TorusGeometry(11.05, .25, 6, 28, Math.PI), new THREE.MeshLambertMaterial({ color: '#584C9A' }));
  ribs.position.set(ccx, hb + .9, ccz); scene.add(ribs);
  plain.box(ccx - 11.5, ccz - 8, ccx + 11.5, ccz + 1, hb - 2, hb + .9, col('#bfb6a8'), col('#9a7b5b'));
  solid(ccx - 11.5, ccz - 8, ccx + 11.5, ccz + 11, 11);
  // graderías en arco
  const seat = new THREE.BoxGeometry(2.2, .45, .9);
  const seats = [];
  for (let k = 0; k < 4; k++) {
    const R = 17 + k * 2.3;
    for (let a = -1.05; a <= 1.05; a += 2.5 / R) {
      if (Math.abs(a) < .14) continue;                // pasillo central
      const x = ccx + Math.sin(a) * R, z = ccz - Math.cos(a) * R;
      seats.push([x, z, -a, .45 * (k + 1)]);
      solidCircle(x, z, 1.1, .5 * (k + 1));
    }
  }
  const im = new THREE.InstancedMesh(seat, new THREE.MeshLambertMaterial({ color: '#b3aca1' }), seats.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  seats.forEach(([x, z, r, y], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r); s.set(1, (y + 1.2) / .45, 1); m4.compose(new THREE.Vector3(x, alturaParque(x, z) + y / 2 - .8, z), q, s); im.setMatrixAt(i, m4); });
  im.receiveShadow = true; scene.add(im);
  LABELS.push({ x: ccx, y: hb + 13.5, z: ccz - 2, t: 'Concha acústica Garzón y Collazos', size: 1.05 });
  LABELS.push({ x: mx, y: 8, z: 14, t: 'Parque Centenario', size: 1.15 });
  LABELS.push({ x: mx, y: 6, z: -22, t: 'Parque Centenario · sector norte', size: .9 });
  PLAQUES.push({ x: mx + 4, z: 7.5, titulo: 'Un parque en hondonada',
    texto: 'El Parque Centenario tiene una gran pendiente respecto al centro de la ciudad. En su parte baja hubo un lago que canalizaba la quebrada La Pioja; después se secó y en 1983 se construyó allí la concha acústica. La calle 10 lo atraviesa sobre un terraplén, con escaleras que bajan a los dos sectores. En el juego, el relieve está simplificado.',
    fuente: 'Pinzón, Muñoz y Moncaleano, «Diseño y renovación del Parque Centenario y la concha acústica Garzón y Collazos», Universidad del Tolima' });
  PLAQUES.push({ x: mx + 4, z: 50.5, titulo: 'Concha acústica Garzón y Collazos',
    texto: 'Escenario al aire libre del Parque Centenario, nombrado en honor al dueto tolimense Garzón y Collazos. Aquí se presentan conciertos y actos del Festival Folclórico Colombiano. Fue renovado y reabierto en 2026.',
    fuente: 'El Espectador (2026); Colombia Travel' });
  MAPDATA.pois.push({ x: ccx, z: ccz, t: 'Concha acústica' });
  // árboles del parque
  for (let i = 0; i < 70; i++) {
    const x = rr(p.x0 + 2, p.x1 - 2), z = rr(p.z0 + 2, p.z1 - 2);
    if (Math.abs(x - mx) < 4 || (z > 20 && z < 27) || (z > 44 && Math.abs(x - ccx) < 26) || z < 14) continue;
    (rnd() < .25 ? ocobos : trees).push([x, z, rr(1, 1.5)]);
    solidCircle(x, z, .5, 0);
  }
  for (let i = 0; i < 10; i++) { const x = rr(p.x0 + 4, p.x1 - 4), z = rr(16, 42); if (Math.abs(x - mx) < 5) continue; benches.push([x, z, rnd() * 3]); solid(x - 1, z - .4, x + 1, z + .4, .5); }
  // árboles y bancas del sector norte
  for (let i = 0; i < 38; i++) {
    const x = rr(PARK_N.x0 + 2, PARK_N.x1 - 2), z = rr(PARK_N.z0 + 2, PARK_N.z1 - 2);
    if (Math.abs(x - mx) < 4 || Math.abs(z + 22) < 2.5 || Math.hypot(x - mx, z + 22) < 10 || z > -14) continue;
    (rnd() < .3 ? ocobos : trees).push([x, z, rr(1, 1.5)]); solidCircle(x, z, .5, 0);
  }
  for (const [x, z, r] of [[mx - 8, -30, 0], [mx + 8, -30, 0], [mx - 12, -22, Math.PI / 2], [mx + 12, -22, Math.PI / 2]]) { benches.push([x, z, r]); solid(x - 1, z - .4, x + 1, z + .4, .5); }
  PARK_SPOTS.push([mx, -28], [mx - 10, -22], [mx + 10, -16]);
  MAPDATA.parks.push({ ...PARK_N, t: '' });
  PARK_SPOTS.push([mx, 10], [mx, 23], [p.x0 + 8, 23], [p.x1 - 8, 23], [mx - 10, 54], [mx + 10, 54], [mx, 38]);
  PIGEON_SPOTS.push([mx + 5, 30], [mx - 8, 53]);
  BIRD_SOURCES.push([mx - 20, 30], [mx + 20, 40]);
}

// ---------- Plaza de Bolívar ----------
function plazaBolivar(scene, ground, plain, palms, benches, trees, out) {
  const b = { x0: cx(3) + W / 2, x1: cx(2) - W / 2, z0: cz(10) + W / 2, z1: cz(9) - W / 2 };
  const mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
  open(b.x0, b.z0, b.x1, b.z1);
  ground.flat(b.x0, b.z0, b.x1, b.z1, .02, col('#d8d0c2'));
  ground.flat(mx - 8, mz - 8, mx + 8, mz + 8, .03, col('#c9bfae'));
  plain.box(mx - 1.6, mz - 1.6, mx + 1.6, mz + 1.6, 0, 3.2, col('#d6cfc2'), col('#bdb5a7'));
  solid(mx - 2, mz - 2, mx + 2, mz + 2, 3.2);
  // estatua (silueta en bronce)
  const bronze = new THREE.MeshLambertMaterial({ color: '#4f5a4c' });
  const st = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.45, .6, 2.1, 8), bronze); body.position.y = 1.05; st.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), bronze); head.position.y = 2.45; st.add(head);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.2, 6), bronze); arm.position.set(.55, 2.1, 0); arm.rotation.z = -1; st.add(arm);
  st.position.set(mx, 3.2, mz); st.scale.setScalar(1.3); scene.add(st);
  for (const [x, z] of [[b.x0 + 3, b.z0 + 3], [b.x1 - 3, b.z0 + 3], [b.x0 + 3, b.z1 - 3], [b.x1 - 3, b.z1 - 3], [mx, b.z0 + 3], [mx, b.z1 - 3], [b.x0 + 3, mz], [b.x1 - 3, mz]]) { palms.push([x, z, rr(.9, 1.1)]); solidCircle(x, z, .4, 0); }
  for (const [x, z, r] of [[mx - 10, mz, Math.PI / 2], [mx + 10, mz, Math.PI / 2], [mx, mz - 10, 0], [mx, mz + 10, 0]]) { benches.push([x, z, r]); }
  LABELS.push({ x: mx, y: 10, z: mz, t: 'Plaza de Bolívar', size: 1.05 });
  MAPDATA.parks.push({ ...b, t: 'Plaza de Bolívar', plaza: true });
  MAPDATA.pois.push({ x: mx, z: mz, t: 'Plaza de Bolívar' });
  PARK_SPOTS.push([mx - 9, mz - 9], [mx + 9, mz + 9], [mx - 9, mz + 9], [mx + 9, mz - 9]);
  PIGEON_SPOTS.push([mx + 5, mz + 5]);
}


// ---------- Teatro Tolima y Biblioteca Darío Echandía (carrera 3 entre calles 11 y 12; ubicación aproximada en la manzana) ----------
function teatroBiblioteca(b, scene, plain, arch, ground, urb, shop, benches, trees) {
  const crema = col('#efe3c6'), ocre = col('#d9b77a'), vino = col('#7a2f3a'), gris = col('#bdb6aa');
  // Teatro Tolima: volumen art déco con torre escalonada sobre la carrera 3
  const tx0 = b.x1 - 21, tz0 = b.z0 + 1, tz1 = b.z0 + 19, tzm = (tz0 + tz1) / 2;
  plain.box(tx0, tz0, b.x1 - .5, tz1, 0, 13, crema, crema);
  plain.box(tx0 - .2, tz0 - .2, b.x1 - .3, tz1 + .2, 13, 13.6, ocre, ocre);
  for (let z = tz0 + 1.5; z < tz1 - 1; z += 2.2) if (Math.abs(z - tzm) > 3.6) plain.box(b.x1 - .6, z - .35, b.x1 - .35, z + .35, 5.4, 12.2, col('#9e8a63'), col('#9e8a63'));
  plain.box(b.x1 - 3.4, tzm - 3.2, b.x1 - .3, tzm + 3.2, 0, 18, ocre, crema);
  plain.box(b.x1 - 2.8, tzm - 2.2, b.x1 - .5, tzm + 2.2, 18, 21, ocre, ocre);
  plain.box(b.x1 - 2.2, tzm - 1.2, b.x1 - .8, tzm + 1.2, 21, 23, crema, crema);
  for (const dz of [-5.5, -4.2, 4.2, 5.5]) plain.box(b.x1 - .9, tzm + dz - .25, b.x1 - .2, tzm + dz + .25, 0, 14.5, ocre, ocre);
  plain.box(b.x1 - .5, tzm - 6.5, b.x1 + 1.6, tzm + 6.5, 4.2, 4.6, vino, vino);   // marquesina
  solid(tx0, tz0, b.x1, tz1, 14);
  const letrero = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#7a2f3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7e7b0'; g.font = 'bold 58px Quicksand, sans-serif'; g.textAlign = 'center'; g.fillText('TEATRO TOLIMA', w / 2, 70); }, false);
  const lt = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshLambertMaterial({ map: letrero })); lt.position.set(b.x1 + .02, 6.1, tzm); lt.rotation.y = Math.PI / 2; scene.add(lt);
  const puerta = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.6), new THREE.MeshLambertMaterial({ color: '#3a2a22' })); puerta.position.set(b.x1 + .01, 1.8, tzm); puerta.rotation.y = Math.PI / 2; scene.add(puerta);
  LABELS.push({ x: b.x1 - 6, y: 27, z: tzm, t: 'Teatro Tolima', size: .95 });
  PLAQUES.push({ x: b.x1 + 1.2, z: tz1 + 2, titulo: 'Teatro Tolima',
    texto: 'Construido entre 1938 y 1942 con planos del arquitecto Elí Moreno, es un teatro de estilo art déco con capacidad para unas mil personas. Fue declarado Monumento Nacional en 1996. En el juego, su lugar dentro de la manzana es aproximado.',
    fuente: 'Decreto 708 de 1996 (Presidencia de la República); Location Colombia' });
  MAPDATA.pois.push({ x: b.x1 - 10, z: tzm, t: 'Teatro Tolima' });
  // Plazoleta y Biblioteca Darío Echandía, hacia la calle 11
  const pz0 = b.z1 - 13, px0 = b.x1 - 18;
  ground.flat(px0, pz0, b.x1, b.z1, .035, col('#d6cbb6'));
  ground.flat(px0 + 2, pz0 + 2, b.x1 - 2, b.z1 - 2, .04, col('#c9bca3'));
  open(px0, pz0, b.x1, b.z1);
  for (const [x, z] of [[px0 + 3, pz0 + 3], [b.x1 - 3, pz0 + 3], [px0 + 3, b.z1 - 3], [b.x1 - 3, b.z1 - 3]]) { trees.push([x, z, 1.1]); solidCircle(x, z, .5, 0); }
  benches.push([px0 + 9, pz0 + 4, 0], [px0 + 9, b.z1 - 4, 0]);
  const bx0 = b.x0 + 1, bx1 = px0 - .5, bz0 = b.z1 - 15, bz1 = b.z1 - .5;
  arch.box(bx0, bz0, bx1, bz1, 0, 10, col('#b4653f'), col('#c97a52'), 4.2, 3.6);
  plain.box(bx1 - 1.2, bz0 + 3, bx1 + .3, bz1 - 3, 0, 11.2, gris, gris);
  solid(bx0, bz0, bx1 + .3, bz1, 10);
  const lb = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5A1745'; g.font = 'bold 40px Quicksand, sans-serif'; g.textAlign = 'center'; g.fillText('BIBLIOTECA DARÍO ECHANDÍA', w / 2, 62); }, false);
  const lbm = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1.6), new THREE.MeshLambertMaterial({ map: lb })); lbm.position.set(bx1 + .33, 8.2, (bz0 + bz1) / 2); lbm.rotation.y = Math.PI / 2; scene.add(lbm);
  LABELS.push({ x: (bx0 + bx1) / 2, y: 17, z: (bz0 + bz1) / 2, t: 'Biblioteca Darío Echandía', size: .85 });
  PLAQUES.push({ x: px0 + 4, z: b.z1 - 1.5, titulo: 'Biblioteca Darío Echandía',
    texto: 'Es el Centro Cultural del Banco de la República en Ibagué. Abrió el 20 de marzo de 1984 y guarda más de 70.000 materiales, entre ellos la colección personal de Darío Echandía. En el juego, su lugar dentro de la manzana es aproximado.',
    fuente: 'Banco de la República, Centro Cultural de Ibagué' });
  MAPDATA.pois.push({ x: (bx0 + bx1) / 2, z: (bz0 + bz1) / 2, t: 'Biblioteca' });
  // resto de la manzana: casas
  urbanBlock({ ...b, x1: tx0 - 1, z1: bz0 - 1 }, urb, shop, plain, false);
}

// ---------- Catedral (calle 10 entre carreras 1 y 2, frente a la Plaza de Bolívar) ----------
function catedral(plain, arch, ground, out) {
  const b = { x0: cx(2) + W / 2, x1: cx(1) - W / 2, z0: cz(10) + W / 2, z1: cz(9) - W / 2 };
  const mz = (b.z0 + b.z1) / 2;
  const c = col('#f1ead9'), trim = col('#cdbf9f'), roof = col('#8f4e33');
  ground.flat(b.x0, b.z0, b.x0 + 7, b.z1, .025, col('#d8d0c2'));
  open(b.x0, b.z0, b.x0 + 7, b.z1);
  ground.flat(b.x0 + 7, b.z0, b.x1, b.z1, .02, col('#7f9f58'));
  arch.box(b.x0 + 7, mz - 8, b.x1 - 2, mz + 8, 0, 13, c, c, 3.4, 4.3);
  plain.gable(b.x0 + 7, mz - 8, b.x1 - 2, mz + 8, 13, 4, roof, true);
  for (const sz of [-1, 1]) {
    const z0 = mz + sz * 8 - (sz > 0 ? 4.5 : 0), z1 = z0 + 4.5;
    arch.box(b.x0 + 7.5, z0, b.x0 + 12, z1, 0, 22, c, trim, 2.25, 4.4);
    plain.box(b.x0 + 7.2, z0 - .3, b.x0 + 12.3, z1 + .3, 22, 22.8, trim, trim);
    plain.gable(b.x0 + 7.5, z0, b.x0 + 12, z1, 22.8, 4.5, roof, false);
  }
  plain.box(b.x0 + 7, mz - 3.6, b.x0 + 7.6, mz + 3.6, 0, 15, c, trim);
  solid(b.x0 + 7, mz - 12.5, b.x1 - 1, mz + 12.5, 22);
  solid(b.x0 + 7, b.z0, b.x1, b.z1, 3);
  LABELS.push({ x: b.x0 + 10, y: 30, z: mz, t: 'Catedral', size: .95 });
  MAPDATA.pois.push({ x: (b.x0 + b.x1) / 2, z: mz, t: 'Catedral' });
}
function gobernacion(b, urb, shop, plain) {
  const c = col('#c9d1d8'), mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
  shop.box(mx - 13, mz - 9, mx + 13, mz + 9, 0, 3.2, col('#b7c0c8'), c, 3.4);
  urb.box(mx - 12, mz - 8, mx + 12, mz + 8, 3.2, 35, c, col('#9aa3ab'), 3, 3.2);
  solid(mx - 13, mz - 9, mx + 13, mz + 9, 35);
  plain.flat(b.x0, b.z0, b.x1, b.z1, .02, col('#cfc8bc'));
  LABELS.push({ x: mx, y: 39, z: mz, t: 'Gobernación del Tolima', size: 1 });
  MAPDATA.pois.push({ x: mx, z: mz, t: 'Gobernación' });
  solid(b.x0, b.z0, b.x1, b.z1, 2);
}
function murilloToro(b, ground, trees, ocobos, benches) {
  const mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
  open(b.x0, b.z0, b.x1, b.z1);
  ground.flat(b.x0, b.z0, b.x1, b.z1, .02, col('#79a656'));
  ground.flat(mx - 1.6, b.z0, mx + 1.6, b.z1, .03, col('#d8c9a8'));
  ground.flat(b.x0, mz - 1.6, b.x1, mz + 1.6, .03, col('#d8c9a8'));
  for (let i = 0; i < 16; i++) { const x = rr(b.x0 + 2, b.x1 - 2), z = rr(b.z0 + 2, b.z1 - 2); if (Math.abs(x - mx) < 3 || Math.abs(z - mz) < 3) continue; (rnd() < .3 ? ocobos : trees).push([x, z, rr(.9, 1.3)]); solidCircle(x, z, .5, 0); }
  benches.push([mx - 6, mz + 2.4, 0], [mx + 6, mz - 2.4, 0]);
  LABELS.push({ x: mx, y: 8, z: mz, t: 'Parque Murillo Toro', size: .95 });
  MAPDATA.parks.push({ ...b, t: 'Parque Murillo Toro' });
  PARK_SPOTS.push([mx - 8, mz], [mx + 8, mz], [mx, mz - 8], [mx, mz + 8]);
  PIGEON_SPOTS.push([mx + 3, mz + 3]);
  BIRD_SOURCES.push([mx, mz]);
}

// ---------- Parque de la Música ----------
function parqueMusica(scene, ground, plain, trees, ocobos, benches, out) {
  const b = { x0: xE, x1: 49, z0: cz(10) + W / 2, z1: 40 };
  open(b.x0, b.z0, b.x1, b.z1);
  ground.flat(b.x0, b.z0, b.x1, b.z1, .02, col('#ddd3c1'));
  MAPDATA.parks.push({ ...b, t: 'Parque de la Música', plaza: true });
  MAPDATA.pois.push({ x: 28, z: 36, t: 'P. de la Música' });
  // espejo de agua
  const pool = { x0: 13, x1: 43, z0: 17, z1: 31 };
  const rim = col('#cfc6b6'), rimTop = col('#eee8dc');
  plain.box(pool.x0 - .6, pool.z0 - .6, pool.x1 + .6, pool.z0, 0, .55, rim, rimTop);
  plain.box(pool.x0 - .6, pool.z1, pool.x1 + .6, pool.z1 + .6, 0, .55, rim, rimTop);
  plain.box(pool.x0 - .6, pool.z0, pool.x0, pool.z1, 0, .55, rim, rimTop);
  plain.box(pool.x1, pool.z0, pool.x1 + .6, pool.z1, 0, .55, rim, rimTop);
  plain.flat(pool.x0, pool.z0, pool.x1, pool.z1, .04, col('#2f6f8f'));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(pool.x1 - pool.x0, pool.z1 - pool.z0, 30, 14), new THREE.MeshPhongMaterial({ color: '#5aa7c9', shininess: 90, specular: '#cfefff', transparent: true, opacity: .92 }));
  water.rotation.x = -Math.PI / 2; water.position.set((pool.x0 + pool.x1) / 2, .32, (pool.z0 + pool.z1) / 2); scene.add(water);
  out.water = water;
  solid(pool.x0 - .5, pool.z0 - .5, pool.x1 + .5, pool.z1 + .5, .5);
  MAPDATA.water.push(pool);
  // chorros de la fuente
  const jetMat = new THREE.MeshLambertMaterial({ color: '#e9f6fc', transparent: true, opacity: .8 });
  const jets = [];
  for (let x = pool.x0 + 3; x < pool.x1 - 1; x += 4) { const j = new THREE.Mesh(new THREE.ConeGeometry(.18, 2.2, 6), jetMat); j.position.set(x, 1.5, (pool.z0 + pool.z1) / 2); scene.add(j); jets.push(j); }
  out.update.push(t => jets.forEach((j, i) => { const s = 1 + .25 * Math.sin(t * 3 + i); j.scale.set(1, s, 1); j.position.y = .45 + 1.1 * s; }));
  for (const [x, z] of [[b.x0 + 3, b.z0 + 3], [b.x0 + 3, b.z1 - 3], [b.x1 - 3, b.z0 + 3], [b.x1 - 3, b.z1 - 3], [b.x0 + 3, 24], [b.x1 - 3, 24]]) { (rnd() < .5 ? ocobos : trees).push([x, z, rr(1, 1.3)]); solidCircle(x, z, .5, 0); }
  benches.push([20, 36, 0], [36, 36, 0], [20, 12.5, 0]);
  LABELS.push({ x: 28, y: 7, z: 24, t: 'Parque de la Música', size: 1.1 });
  PLAQUES.push({ x: 40, z: 11, titulo: 'Parque de la Música',
    texto: 'Ubicado en la carrera 1 entre las calles 9 y 10, junto a la sede histórica del Conservatorio del Tolima. Su espejo de agua y su fuente buscan reforzar la designación de Ibagué como Ciudad Musical. Desde aquí se abre la vista hacia el cañón del Combeima.',
    fuente: 'Cortés-Buitrago (2025), Revista B33, Universidad del Tolima' });
  PARK_SPOTS.push([10, 12], [46, 12], [10, 36], [46, 36], [28, 36]);
  PIGEON_SPOTS.push([30, 12.5]);
  BIRD_SOURCES.push([46, 24]);
}

// ---------- Conservatorio del Tolima ----------
function conservatorio(plain, arch, ground, out) {
  const b = { x0: xE, x1: 49, z0: 40, z1: 84 };
  const c = col('#f3e7c7'), white = col('#fbf8f1'), roof = col('#9e5a3c');
  ground.flat(b.x0, b.z0, b.x1, b.z1, .02, col('#7f9f58'));
  arch.box(b.x0 + 3, 44, b.x1 - 3, 58, 0, 9.6, c, c, 3.6, 4.8);
  plain.gable(b.x0 + 3, 44, b.x1 - 3, 58, 9.6, 2.6, roof, true);
  // pórtico central con columnas y frontón
  const mx = (b.x0 + b.x1) / 2;
  plain.box(mx - 7, 41.2, mx + 7, 44, 9.2, 10, white, white);
  for (let x = mx - 6; x <= mx + 6.01; x += 2.4) plain.box(x - .35, 41.4, x + .35, 42.1, 0, 9.2, white, white);
  plain.gable(mx - 7, 41.2, mx + 7, 44, 10, 2.2, white, true);
  plain.box(b.x0 + 3, 58, b.x1 - 3, b.z1 - 2, 0, 6.4, c.clone().multiplyScalar(.95), col('#a9a49b'));
  solid(b.x0 + 3, 41, b.x1 - 3, b.z1, 12);
  solid(b.x0, b.z0, b.x0 + 3, b.z1, 2); solid(b.x1 - 3, b.z0, b.x1, b.z1, 2);
  LABELS.push({ x: mx, y: 16, z: 50, t: 'Conservatorio del Tolima', size: 1.05 });
  PLAQUES.push({ x: mx - 9, z: 39, titulo: 'Conservatorio del Tolima',
    texto: 'Institución fundada en 1906, origen de la tradición que le dio a Ibagué el nombre de Ciudad Musical de Colombia. Su sede histórica está en la calle 9 n.º 1-18, al lado del Parque de la Música.',
    fuente: 'EcuRed; Conservatorio del Tolima' });
  MAPDATA.pois.push({ x: mx, z: 51, t: 'Conservatorio' });
}

// ---------- ladera oriental y puerta al cañón ----------
function ladera(scene, trees, ocobos) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#6f9550' }));
  for (let i = 0; i < 90; i++) {
    const x = rr(8, 115), z = rnd() < .5 ? rr(-125, -8) : rr(88, 125);
    (rnd() < .2 ? ocobos : trees).push([x, z, rr(1.1, 1.7)]);
  }
  for (let i = 0; i < 40; i++) { const x = rr(52, 115), z = rr(8, 90); trees.push([x, z, rr(1.1, 1.7)]); }
  open(xE, -W / 2, GATE.x - 1.5, W / 2);
}
function puerta(scene, plain, out) {
  const stone = col('#bba98d'), dark = col('#584C9A');
  plain.box(GATE.x - 1, -6.2, GATE.x + 1, -4.6, 0, 7, stone, stone);
  plain.box(GATE.x - 1, 4.6, GATE.x + 1, 6.2, 0, 7, stone, stone);
  solid(GATE.x - 1, -6.2, GATE.x + 1, -4.6, 7); solid(GATE.x - 1, 4.6, GATE.x + 1, 6.2, 7);
  const archM = new THREE.Mesh(new THREE.TorusGeometry(5.4, .55, 6, 20, Math.PI), new THREE.MeshLambertMaterial({ color: '#bba98d' }));
  archM.rotation.y = Math.PI / 2; archM.position.set(GATE.x, 7, 0); scene.add(archM);
  const barrier = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 11), new THREE.MeshBasicMaterial({ color: '#584C9A', transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }));
  barrier.rotation.y = Math.PI / 2; barrier.position.set(GATE.x, 5.5, 0); scene.add(barrier);
  out.gate = barrier;
  out.update.push(t => { if (barrier.visible) barrier.material.opacity = .32 + .14 * Math.sin(t * 2); });
  // camino que sigue hacia el cañón
  const road = new THREE.Mesh(new THREE.PlaneGeometry(220, 7), new THREE.MeshLambertMaterial({ color: '#8b7d68' }));
  road.rotation.x = -Math.PI / 2; road.position.set(GATE.x + 110, .02, 0); scene.add(road);
  LABELS.push({ x: GATE.x, y: 14.5, z: 0, t: 'Puerta al Cañón del Combeima', size: 1.1 });
  MAPDATA.pois.push({ x: GATE.x + 14, z: -10, t: 'Al cañón' });
}

// ---------- árboles, bancas, faroles, carros (instanciados) ----------
// las copas cercanas a la cámara se disuelven para no tapar la vista
function nearFade(m) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    // tramado ordenado (Bayer 4×4): se ve como una transparencia pareja en lugar de un granulado
    sh.fragmentShader = 'varying vec3 vWp;\nfloat bayer4(vec2 p){ ivec2 q = ivec2(mod(p, 4.0)); int i = q.x + q.y * 4; const float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i] + .5) / 16.; }\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n float dcam = distance(vWp, cameraPosition);\n if (dcam < 6.5) { float th = smoothstep(2.0, 6.5, dcam); if (bayer4(gl_FragCoord.xy) > th) discard; }');
  };
  return m;
}
function instTrees(scene, trees, ocobos, palms, hi) {
  const trunkG = new THREE.CylinderGeometry(.18, .28, 3, 6).translate(0, 1.5, 0);
  const crownG = new THREE.IcosahedronGeometry(2.2, 1).scale(1, .8, 1).translate(0, 4.2, 0);
  const all = [...trees.map(t => [...t, 0]), ...ocobos.map(t => [...t, 1])];
  const trunk = new THREE.InstancedMesh(trunkG, new THREE.MeshLambertMaterial({ color: '#6b4a32' }), all.length + palms.length);
  const crown = new THREE.InstancedMesh(crownG, nearFade(new THREE.MeshLambertMaterial({ color: '#ffffff' })), all.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  const greens = ['#4f8a3c', '#5d9845', '#3f7a35', '#6aa34d', '#4c7f3a'], pinks = ['#f06aa8', '#ee82b5', '#e85d9e', '#f59ac3'];
  all.forEach(([x, z, k, kind], i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6);
    p.set(x, groundY(x, z), z); s.set(k, k, k); m.compose(p, q, s); trunk.setMatrixAt(i, m);
    s.set(k * rr(.9, 1.15), k * rr(.85, 1.1), k * rr(.9, 1.15)); m.compose(p, q, s); crown.setMatrixAt(i, m);
    crown.setColorAt(i, c.set(kind ? pick(pinks) : pick(greens)));
  });
  // palmas: tronco alto + hojas
  const leafG = new THREE.ConeGeometry(2.6, 1.6, 7, 1, true).rotateX(Math.PI).translate(0, 7.6, 0);
  const leaves = new THREE.InstancedMesh(leafG, nearFade(new THREE.MeshLambertMaterial({ color: '#4d8a3a', side: THREE.DoubleSide })), Math.max(1, palms.length));
  palms.forEach(([x, z, k], i) => {
    p.set(x, groundY(x, z), z); q.identity(); s.set(k * .8, k * 2.5, k * .8); m.compose(p, q, s); trunk.setMatrixAt(all.length + i, m);
    s.set(k, k, k); m.compose(p, q, s); leaves.setMatrixAt(i, m);
  });
  leaves.count = palms.length;
  for (const im of [trunk, crown, leaves]) { im.castShadow = hi; im.receiveShadow = false; scene.add(im); }
}
function instSimple(scene, list, geo, color, hi) {
  if (!list.length) return;
  const im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color }), list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  list.forEach(([x, z, r], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r || 0); p.set(x, groundY(x, z), z); m.compose(p, q, s); im.setMatrixAt(i, m); });
  im.castShadow = hi; scene.add(im);
}
function instLamps(scene, lamps, hi) {
  instSimple(scene, lamps, new THREE.CylinderGeometry(.08, .1, 5, 6).translate(0, 2.5, 0), '#2f3439', hi);
  instSimple(scene, lamps, new THREE.SphereGeometry(.32, 8, 6).translate(0, 5.1, 0), '#fff3c4', false);
}
function instCars(scene, cars, hi) {
  if (!cars.length) return;
  const bodyG = new THREE.BoxGeometry(1.8, .75, 4.1).translate(0, .55, 0);
  const cabG = new THREE.BoxGeometry(1.6, .6, 2.1).translate(0, 1.2, -.2);
  const body = new THREE.InstancedMesh(bodyG, new THREE.MeshLambertMaterial({ color: '#fff' }), cars.length);
  const cab = new THREE.InstancedMesh(cabG, new THREE.MeshLambertMaterial({ color: '#33414d' }), cars.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), c = new THREE.Color();
  cars.forEach(([x, z, r, k], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r); p.set(x, 0, z); m.compose(p, q, s); body.setMatrixAt(i, m); cab.setMatrixAt(i, m); body.setColorAt(i, c.set(k)); });
  body.castShadow = hi; scene.add(body, cab);
}

function vallas(scene, list) {
  const g = [];
  const tex = canvasTex(128, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e4572e'; c.beginPath(); c.moveTo(i * 20 - 10, h); c.lineTo(i * 20 + 6, 0); c.lineTo(i * 20 + 22, 0); c.lineTo(i * 20 + 6, h); c.fill(); } });
  for (const [x, z, r] of list) {
    g.push(new THREE.BoxGeometry(7.6, .55, .12).translate(0, .95, 0).rotateY(r).translate(x, 0, z));
  }
  const legs = [];
  for (const [x, z, r] of list) for (const o of [-3.4, 3.4]) legs.push(new THREE.BoxGeometry(.1, 1.2, .1).translate(o, .6, 0).rotateY(r).translate(x, 0, z));
  scene.add(new THREE.Mesh(mergeGeometries(g), new THREE.MeshLambertMaterial({ map: tex })));
  scene.add(new THREE.Mesh(mergeGeometries(legs), new THREE.MeshLambertMaterial({ color: '#555' })));
}

// ---------- montañas, nevado, cielo ----------
function fondoCielo(scene) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1600, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#6fb2e6') }, bot: { value: new THREE.Color('#e7f1f3') } },
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(0.,.45,h)),1.);}',
  }));
  scene.add(sky);
  const cg = [];
  for (let i = 0; i < 14; i++) { const x = rr(-700, 900), z = rr(-700, 700), y = rr(140, 230); for (let k = 0; k < 4; k++) cg.push(new THREE.IcosahedronGeometry(rr(14, 26), 1).scale(1.6, .6, 1).translate(x + k * 18, y + rr(-4, 4), z + rr(-8, 8))); }
  scene.add(new THREE.Mesh(mergeGeometries(cg), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#d9e6ee', flatShading: true })));
}
function fondo(scene) {
  fondoCielo(scene);
  const hillMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const geos = [];
  const mk = (x, z, r, h, c) => {
    const g = new THREE.ConeGeometry(r, h, 7, 2).translate(x, h / 2 - 2, z);
    const cc = new THREE.Color(c); const arr = [];
    for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i); const k = .8 + .3 * (y / h); arr.push(cc.r * k, cc.g * k, cc.b * k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3)); geos.push(g);
  };
  // cordillera al oriente y norte (hacia el cañón), lomas al occidente y sur
  for (let i = 0; i < 26; i++) { const a = -1.2 + i * .1; mk(160 + Math.cos(a) * rr(60, 150) + 140, Math.sin(a) * 420, rr(70, 120), rr(80, 170), pick(['#5f8a48', '#6a9550', '#557f42'])); }
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; const R = rr(520, 700); mk(Math.cos(a) * R - 100, Math.sin(a) * R, rr(90, 160), rr(60, 160), pick(['#7f9f6a', '#86a874', '#7a9a68'])); }
  const hills = new THREE.Mesh(mergeGeometries(geos), hillMat); scene.add(hills);
  // Nevado del Tolima, al fondo del cañón
  const nev = new THREE.Mesh(new THREE.ConeGeometry(230, 330, 9, 3), new THREE.MeshLambertMaterial({ color: '#7f8f9c', flatShading: true }));
  nev.position.set(820, 120, -380); scene.add(nev);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(105, 150, 9, 2), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }));
  snow.position.set(820, 213, -380); scene.add(snow);
}

// ---------- señales de nomenclatura (una malla por rótulo) ----------
function signs(scene) {
  const byText = new Map();
  const post = [];
  for (const n of CARRERAS) for (const m of CALLES) {
    const x = cx(n) + W / 2 - .6, z = cz(m) - W / 2 + .6;
    if (!isWalk(x, z) || (n === 6 && m === 9)) continue;
    post.push([x, z]);
    const add = (t, geo) => { if (!byText.has(t)) byText.set(t, []); byText.get(t).push(geo); };
    add('Calle ' + m, new THREE.PlaneGeometry(1.5, .42).translate(x - .7, 3.05, z + .04));
    add('Calle ' + m, new THREE.PlaneGeometry(1.5, .42).rotateY(Math.PI).translate(x - .7, 3.05, z - .04));
    add('Carrera ' + n, new THREE.PlaneGeometry(1.5, .42).rotateY(Math.PI / 2).translate(x + .04, 2.55, z + .7));
    add('Carrera ' + n, new THREE.PlaneGeometry(1.5, .42).rotateY(-Math.PI / 2).translate(x - .04, 2.55, z + .7));
  }
  for (const [t, geos] of byText) {
    const tex = canvasTex(256, 72, (g, w, h) => {
      g.fillStyle = '#1f5f3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 2);
    }, false);
    scene.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshBasicMaterial({ map: tex })));
  }
  instSimple(scene, post.map(([x, z]) => [x, z, 0]), new THREE.CylinderGeometry(.05, .05, 3.3, 6).translate(0, 1.65, 0), '#3a3f44', false);
}

// ---------- búsqueda de rutas (A*) sobre la grilla ----------
export function findPath(sx, sz, tx, tz) {
  let s = cellOf(sx, sz), t = cellOf(tx, tz);
  if (s < 0 || t < 0) return null;
  if (!G.walk[t]) { t = nearestWalk(t); if (t < 0) return null; }
  if (!G.walk[s]) { s = nearestWalk(s); if (s < 0) return null; }
  const N = G.GW * G.GH, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = []; const push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const tx_ = t % G.GW, tz_ = Math.floor(t / G.GW);
  const hfn = k => { const dx = Math.abs(k % G.GW - tx_), dz = Math.abs(Math.floor(k / G.GW) - tz_); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
  g[s] = 0; push(s, hfn(s));
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let it = 0;
  while (heap.length && it++ < 200000) {
    const [, k] = pop(); if (closed[k]) continue; closed[k] = 1;
    if (k === t) break;
    const i = k % G.GW, j = Math.floor(k / G.GW);
    for (const [di, dj, c] of D) {
      const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= G.GW || nj >= G.GH) continue;
      const nk = nj * G.GW + ni; if (!G.walk[nk] || closed[nk]) continue;
      if (di && dj && (!G.walk[j * G.GW + ni] || !G.walk[nj * G.GW + i])) continue;
      const ng = g[k] + c; if (ng < g[nk]) { g[nk] = ng; from[nk] = k; push(nk, ng + hfn(nk)); }
    }
  }
  if (from[t] < 0 && t !== s) return null;
  const cells = []; for (let k = t; k !== -1; k = from[k]) { cells.push(k); if (k === s) break; }
  cells.reverse();
  // suavizado por línea de visión
  const pts = cells.map(cellCenter), outp = [pts[0]];
  let a = 0;
  while (a < pts.length - 1) {
    let b = pts.length - 1;
    while (b > a + 1 && !lineWalk(pts[a], pts[b])) b--;
    outp.push(pts[b]); a = b;
  }
  outp[outp.length - 1] = [tx, tz].every(Number.isFinite) && isWalk(tx, tz) ? [tx, tz] : outp[outp.length - 1];
  return outp;
}
function lineWalk(a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .5);
  for (let i = 1; i < n; i++) { const t = i / n; const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (!isWalk(x, z) || !isWalk(x + .35, z) || !isWalk(x - .35, z) || !isWalk(x, z + .35) || !isWalk(x, z - .35)) return false; }
  return true;
}
function nearestWalk(k) {
  const i0 = k % G.GW, j0 = Math.floor(k / G.GW);
  for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= G.GW || j >= G.GH) continue;
    if (G.walk[j * G.GW + i]) return j * G.GW + i;
  }
  return -1;
}
export { rnd, rr, pick, canvasTex, Builder, col, texWin, texShop, texArch, WALLS, ROOFS, nearFade, instTrees, instSimple, fondoCielo };
