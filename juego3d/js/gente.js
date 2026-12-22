// Personajes (avatar y peatones) y animales del centro.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NPC_LOOPS, PARK_SPOTS, PIGEON_SPOTS, isWalk, groundY, rnd, rr, pick } from './mundo.js';

export const OPCIONES = {
  figura: [['hombre', 'Hombre'], ['mujer', 'Mujer']],
  piel: ['#f1c9a5', '#d9a77c', '#b98257', '#8d5a3b', '#5e3a26'],
  pelo: [['corto', 'Corto'], ['largo', 'Largo'], ['cola', 'Cola'], ['rizado', 'Rizado'], ['rapado', 'Rapado']],
  colorPelo: ['#1d1512', '#4a2e1f', '#8a5a2b', '#c9a061', '#7a2f1e'],
  camiseta: ['#5A1745', '#584C9A', '#E8E017', '#e4572e', '#2a9d8f', '#ffffff', '#1d3557', '#f4a261'],
  pantalon: [['jean', 'Jean'], ['negro', 'Negro'], ['caqui', 'Caqui'], ['falda', 'Falda']],
  extra: [['ninguno', 'Nada'], ['gorra', 'Gorra'], ['morral', 'Morral'], ['gafas', 'Gafas']],
};
const PANT = { jean: '#355c8a', negro: '#26272b', caqui: '#b59d73', falda: '#3b3f6b' };
const mats = new Map();
const mat = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c })); return mats.get(c); };

export function avatarAleatorio() {
  const figura = rnd() < .5 ? 'hombre' : 'mujer';
  return {
    figura, piel: pick(OPCIONES.piel), colorPelo: pick(OPCIONES.colorPelo),
    pelo: figura === 'mujer' ? pick(['largo', 'cola', 'rizado', 'corto']) : pick(['corto', 'rapado', 'rizado', 'corto']),
    camiseta: pick(['#c0392b', '#2e86ab', '#f6f5f0', '#3d5a40', '#e9c46a', '#6d597a', '#264653', '#e76f51', '#8d99ae']),
    pantalon: figura === 'mujer' && rnd() < .35 ? 'falda' : pick(['jean', 'jean', 'negro', 'caqui']),
    extra: pick(['ninguno', 'ninguno', 'ninguno', 'gorra', 'morral']),
  };
}

// Construye una persona articulada (≈1,7 m). Devuelve {root, parts}.
export function persona(o) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const m = o.figura === 'mujer';
  const skin = mat(o.piel), shirt = mat(o.camiseta), pant = mat(PANT[o.pantalon] || '#355c8a'), hair = mat(o.colorPelo), shoe = mat('#2b2b2b');
  const P = {};
  // piernas con pivote en la cadera
  for (const side of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(side * .1, .82, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.095, .58, 3, 8), o.pantalon === 'falda' ? skin : pant); leg.position.y = -.38; hip.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.13, .09, .26), shoe); foot.position.set(0, -.78, .05); hip.add(foot);
    body.add(hip); P[side < 0 ? 'legL' : 'legR'] = hip;
  }
  if (o.pantalon === 'falda') { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, .42, 10), pant); sk.position.y = .82; body.add(sk); }
  else { const hipM = new THREE.Mesh(new THREE.CylinderGeometry(.19, .2, .2, 10), pant); hipM.position.y = .86; body.add(hipM); }
  // torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(m ? .17 : .19, .44, 4, 10), shirt);
  torso.position.y = 1.18; torso.scale.set(m ? 1 : 1.08, 1, .72); body.add(torso);
  // brazos con pivote en el hombro
  for (const side of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(side * (m ? .22 : .25), 1.42, 0);
    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(.085, 8, 6), shirt); sh.add(sleeve);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .46, 3, 6), skin); arm.position.y = -.28; sh.add(arm);
    sh.rotation.z = side * .08;
    body.add(sh); P[side < 0 ? 'armL' : 'armR'] = sh;
  }
  // cabeza
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .1, 8), skin); neck.position.y = 1.53; body.add(neck);
  const head = new THREE.Group(); head.position.y = 1.67; body.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.15, 14, 12), skin); skull.scale.set(.95, 1.05, 1); head.add(skull);
  const eyeM = mat('#1b1b1b');
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 6), eyeM); e.position.set(s * .055, .02, .135); head.add(e); }
  // peinado
  const cap = (r = .162, th = Math.PI * .55) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, th), hair); h.rotation.x = -.25; h.position.set(0, .02, -.015); return h; };
  if (o.pelo === 'corto') head.add(cap());
  if (o.pelo === 'rapado') head.add(cap(.155, Math.PI * .42));
  if (o.pelo === 'largo') { head.add(cap(.165, Math.PI * .6)); const back = new THREE.Mesh(new THREE.BoxGeometry(.3, .38, .1), hair); back.position.set(0, -.12, -.11); head.add(back); }
  if (o.pelo === 'cola') { head.add(cap(.165, Math.PI * .58)); const t = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .22, 3, 6), hair); t.position.set(0, -.04, -.2); t.rotation.x = .5; head.add(t); }
  if (o.pelo === 'rizado') { const g = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, y = rr(.02, .12); g.push(new THREE.SphereGeometry(.07, 6, 5).translate(Math.cos(a) * .13, y, Math.sin(a) * .12 - .02)); } g.push(new THREE.SphereGeometry(.15, 10, 8).translate(0, .08, -.02)); head.add(new THREE.Mesh(mergeGeometries(g), hair)); }
  // accesorios
  if (o.extra === 'gorra') { const c = new THREE.Mesh(new THREE.SphereGeometry(.168, 12, 8, 0, Math.PI * 2, 0, Math.PI * .5), mat('#5A1745')); c.position.y = .03; head.add(c); const v = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, .14), mat('#5A1745')); v.position.set(0, .05, .17); head.add(v); }
  if (o.extra === 'gafas') { const gl = new THREE.Mesh(new THREE.BoxGeometry(.24, .05, .02), mat('#111111')); gl.position.set(0, .025, .145); head.add(gl); }
  if (o.extra === 'morral') { const bp = new THREE.Mesh(new THREE.BoxGeometry(.3, .38, .16), mat('#584C9A')); bp.position.set(0, 1.22, -.2); body.add(bp); }
  root.traverse(c => { if (c.isMesh) c.castShadow = true; });
  return { root, body, parts: P, head };
}

// Animación de marcha (fase en radianes, intensidad 0..1)
export function marcha(p, fase, k) {
  const a = Math.sin(fase) * .65 * k;
  p.parts.legL.rotation.x = a; p.parts.legR.rotation.x = -a;
  p.parts.armL.rotation.x = -a * .8; p.parts.armR.rotation.x = a * .8;
  p.body.position.y = Math.abs(Math.cos(fase)) * .04 * k;
}

// ---------- sombra suave ----------
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
export function sombra(r = .5) { const s = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .04; return s; }

// ---------- fusión de piezas para peatones (menos llamadas de dibujo) ----------
const vcMat = new THREE.MeshLambertMaterial({ vertexColors: true });
function bake(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), geos = [], rm = [];
  group.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.clone() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const c = o.material.color, n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    geos.push(g.index ? g : g); rm.push(o);
  });
  rm.forEach(o => o.parent.remove(o));
  const geo = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g));
  const mesh = new THREE.Mesh(geo, vcMat);
  group.add(mesh);
}
function compactar(p) {
  const animated = Object.values(p.parts);
  animated.forEach(g => p.body.remove(g));
  bake(p.body);
  animated.forEach(g => { bake(g); p.body.add(g); });
  return p;
}

// ---------- peatones ----------
export function peatones(scene, n, cfg = {}) {
  const loops = cfg.loops || NPC_LOOPS, spots = cfg.spots || PARK_SPOTS;
  const list = [];
  for (let i = 0; i < n; i++) {
    const p = compactar(persona(avatarAleatorio()));
    p.root.add(sombra(.42));
    scene.add(p.root);
    const inPark = (i % 4 === 0 || !loops.length) && spots.length;
    const st = { p, speed: rr(1.1, 1.6), fase: rnd() * 6, pause: 0 };
    st.spots = cfg.groups ? pick(cfg.groups) : spots;
    if (inPark) { st.mode = 'park'; st.spot = pick(st.spots); st.pos = new THREE.Vector2(st.spot[0] + rr(-2, 2), st.spot[1] + rr(-2, 2)); st.target = pick(st.spots); }
    else {
      st.mode = 'loop'; st.loop = pick(loops); st.dir = rnd() < .5 ? 1 : -1;
      const L = st.loop, per = 2 * (L.x1 - L.x0 + L.z1 - L.z0); st.s = rnd() * per; st.per = per;
      st.pos = new THREE.Vector2(); loopPos(L, st.s, st.pos);
    }
    p.root.position.set(st.pos.x, groundY(st.pos.x, st.pos.y), st.pos.y);
    list.push(st);
  }
  return list;
}
function loopPos(L, s, out) {
  const w = L.x1 - L.x0, h = L.z1 - L.z0, per = 2 * (w + h); s = ((s % per) + per) % per;
  if (s < w) out.set(L.x0 + s, L.z0); else if (s < w + h) out.set(L.x1, L.z0 + s - w);
  else if (s < 2 * w + h) out.set(L.x1 - (s - w - h), L.z1); else out.set(L.x0, L.z1 - (s - 2 * w - h));
  return out;
}
const tmp = new THREE.Vector2();
export function moverPeatones(list, dt, player) {
  for (const st of list) {
    const p = st.p;
    const dPlayer = Math.hypot(st.pos.x - player.x, st.pos.y - player.z);
    if (dPlayer > 140) { p.root.visible = false; continue; }
    p.root.visible = true;
    let moving = true;
    if (st.pause > 0) { st.pause -= dt; moving = false; }
    else if (dPlayer < 1.1) { moving = false; }
    if (moving) {
      if (st.mode === 'loop') {
        st.s += st.dir * st.speed * dt;
        loopPos(st.loop, st.s, tmp);
        if (rnd() < .0015) st.pause = rr(1, 4);
        if (rnd() < .0008) st.dir *= -1;
      } else {
        const dx = st.target[0] - st.pos.x, dz = st.target[1] - st.pos.y, d = Math.hypot(dx, dz);
        if (d < .6) { st.target = pick(st.spots); st.pause = rr(1, 5); }
        tmp.set(st.pos.x + dx / (d || 1) * st.speed * dt, st.pos.y + dz / (d || 1) * st.speed * dt);
        if (!isWalk(tmp.x, tmp.y)) { st.target = pick(st.spots); tmp.copy(st.pos); }
      }
      const vx = tmp.x - st.pos.x, vz = tmp.y - st.pos.y;
      if (vx || vz) p.root.rotation.y = lerpAng(p.root.rotation.y, Math.atan2(vx, vz), Math.min(1, dt * 8));
      st.pos.copy(tmp);
      st.fase += dt * st.speed * 5.2;
    }
    marcha(p, st.fase, moving ? 1 : 0);
    p.root.position.set(st.pos.x, groundY(st.pos.x, st.pos.y), st.pos.y);
  }
}
export function lerpAng(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

// ---------- perros criollos ----------
export function perros(scene, n, spots = null) {
  const list = [];
  const cols = ['#8a5a2b', '#2b2522', '#c79a5b', '#e8dcc7', '#6b4a32'];
  for (let i = 0; i < n; i++) {
    const c = mat(pick(cols)), g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(.32, .3, .7), c); body.position.y = .5; g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.24, .24, .28), c); head.position.set(0, .72, .42); g.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(.14, .12, .14), c); snout.position.set(0, .66, .6); g.add(snout);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .03), mat('#111')); nose.position.set(0, .69, .68); g.add(nose);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.06, .14, 4), c); e.position.set(s * .09, .88, .38); g.add(e); }
    const tail = new THREE.Group(); tail.position.set(0, .6, -.35); const tm = new THREE.Mesh(new THREE.CylinderGeometry(.03, .02, .3, 5), c); tm.position.y = .15; tail.add(tm); tail.rotation.x = -.7; g.add(tail);
    const legs = [];
    for (const [x, z] of [[-.11, .25], [.11, .25], [-.11, -.25], [.11, -.25]]) { const l = new THREE.Group(); l.position.set(x, .38, z); const lm = new THREE.Mesh(new THREE.BoxGeometry(.08, .38, .08), c); lm.position.y = -.19; l.add(lm); g.add(l); legs.push(l); }
    g.add(sombra(.45));
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const spot = pick(spots || [...PARK_SPOTS, ...NPC_LOOPS.slice(0, 20).map(L => [L.x0, L.z0])]);
    const pos = new THREE.Vector2(spot[0], spot[1]);
    g.position.set(pos.x, 0, pos.y); scene.add(g);
    list.push({ g, legs, tail, pos, target: null, fase: 0, wait: rr(0, 3), follow: 0, barkT: rr(5, 15) });
  }
  return list;
}
export function moverPerros(list, dt, player, t, onBark) {
  for (const d of list) {
    const dp = Math.hypot(d.pos.x - player.x, d.pos.y - player.z);
    if (dp > 160) { d.g.visible = false; continue; }
    d.g.visible = true;
    d.tail.rotation.z = Math.sin(t * 12) * .5;
    if (dp < 7 && d.follow <= 0 && rnd() < .01) d.follow = rr(6, 12);
    d.barkT -= dt; if (d.barkT < 0) { d.barkT = rr(8, 22); if (dp < 30) onBark(d.pos.x, d.pos.y); }
    let tx, tz, speed = 2.2;
    if (d.follow > 0) { d.follow -= dt; tx = player.x - 1.5; tz = player.z - 1.5; speed = 3.5; if (dp < 2.2) { tx = d.pos.x; tz = d.pos.y; } }
    else {
      if (d.wait > 0) { d.wait -= dt; tx = d.pos.x; tz = d.pos.y; }
      else {
        if (!d.target) { const a = rnd() * 6.28, r = rr(4, 14); d.target = [d.pos.x + Math.cos(a) * r, d.pos.y + Math.sin(a) * r]; if (!isWalk(...d.target)) d.target = null; }
        if (d.target) { tx = d.target[0]; tz = d.target[1]; } else { tx = d.pos.x; tz = d.pos.y; }
      }
    }
    const dx = tx - d.pos.x, dz = tz - d.pos.y, dist = Math.hypot(dx, dz);
    let moving = dist > .3;
    if (moving) {
      const nx = d.pos.x + dx / dist * speed * dt, nz = d.pos.y + dz / dist * speed * dt;
      if (isWalk(nx, nz)) { d.pos.set(nx, nz); d.g.rotation.y = lerpAng(d.g.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 6)); }
      else { d.target = null; moving = false; }
    } else if (d.target) { d.target = null; d.wait = rr(1, 6); }
    d.fase += moving ? dt * speed * 7 : 0;
    d.legs.forEach((l, i) => l.rotation.x = moving ? Math.sin(d.fase + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * .5 : 0);
    d.g.position.set(d.pos.x, groundY(d.pos.x, d.pos.y), d.pos.y);
  }
}

// ---------- palomas (instanciadas) ----------
export function palomas(scene, porGrupo, spots = PIGEON_SPOTS, colores = ['#8f96a3', '#7c8390', '#a3a9b3', '#6e6a6a', '#d9d6d0']) {
  const g = [];
  g.push(new THREE.SphereGeometry(.11, 7, 5).scale(1, .85, 1.5).translate(0, .14, 0));
  g.push(new THREE.SphereGeometry(.065, 6, 5).translate(0, .25, .13));
  g.push(new THREE.ConeGeometry(.06, .14, 4).rotateX(-Math.PI / 2).translate(0, .15, -.2));
  const geo = mergeGeometries(g);
  const total = spots.length * porGrupo;
  const im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), Math.max(1, total));
  const birds = [];
  const c = new THREE.Color();
  spots.forEach(([x, z]) => {
    for (let i = 0; i < porGrupo; i++) {
      const hx = x + rr(-2.5, 2.5), hz = z + rr(-2.5, 2.5), hy = groundY(hx, hz);
      const b = { home: new THREE.Vector3(hx, hy, hz), p: new THREE.Vector3(hx, hy, hz), v: new THREE.Vector3(), mode: 'peck', t: rnd() * 5, yaw: rnd() * 6 };
      im.setColorAt(birds.length, c.set(pick(colores)));
      birds.push(b);
    }
  });
  scene.add(im);
  return { im, birds };
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
export function moverPalomas(pal, dt, player, onFlap, onCoo) {
  pal.birds.forEach((b, i) => {
    b.t += dt;
    const dp = Math.hypot(b.p.x - player.x, b.p.z - player.z);
    if (b.mode === 'peck') {
      if (dp < 3.2) { b.mode = 'fly'; b.v.set(b.p.x - player.x, 0, b.p.z - player.z).normalize().multiplyScalar(rr(4, 6)); b.v.y = rr(4, 6); b.t = 0; if (i % 4 === 0) onFlap(b.p.x, b.p.z); }
      else {
        if (rnd() < .01) b.yaw += rr(-1, 1);
        if (rnd() < .004) { b.p.x += Math.sin(b.yaw) * .3; b.p.z += Math.cos(b.yaw) * .3; }
        if (rnd() < .0008 && dp < 25) onCoo(b.p.x, b.p.z);
      }
      const peck = Math.max(0, Math.sin(b.t * 6 + i)) * .35;
      Q.setFromAxisAngle(UP, b.yaw); M4.compose(b.p, Q, S);
      M4.multiply(new THREE.Matrix4().makeRotationX(peck));
    } else if (b.mode === 'fly') {
      b.v.y -= dt * 1.2; b.p.addScaledVector(b.v, dt);
      if (b.t > rr(3, 4.5)) { b.mode = 'return'; b.t = 0; }
      b.yaw = Math.atan2(b.v.x, b.v.z);
      Q.setFromAxisAngle(UP, b.yaw); S.set(1 + Math.sin(b.t * 30) * .25, 1, 1); M4.compose(b.p, Q, S); S.set(1, 1, 1);
    } else {
      const to = b.home.clone().sub(b.p); const d = to.length();
      if (d < .3 && Math.hypot(b.home.x - player.x, b.home.z - player.z) > 4) { b.p.copy(b.home); b.mode = 'peck'; }
      else if (Math.hypot(b.home.x - player.x, b.home.z - player.z) < 4) { b.p.y = Math.max(b.p.y, b.home.y + 6); b.p.x += Math.sin(b.t) * dt * 4; }
      else { to.normalize(); b.p.addScaledVector(to, dt * 6); b.yaw = Math.atan2(to.x, to.z); }
      Q.setFromAxisAngle(UP, b.yaw); S.set(1 + Math.sin(b.t * 30) * .25, 1, 1); M4.compose(b.p, Q, S); S.set(1, 1, 1);
    }
    pal.im.setMatrixAt(i, M4);
  });
  pal.im.instanceMatrix.needsUpdate = true;
}

// ---------- aves en el cielo ----------
export function aves(scene, n, area = { x0: -330, x1: 60, z0: -60, z1: 60, y0: 28, y1: 45 }) {
  const geo = mergeGeometries([
    new THREE.BoxGeometry(.9, .05, .25).translate(-.42, 0, 0).rotateZ(.25),
    new THREE.BoxGeometry(.9, .05, .25).translate(.42, 0, 0).rotateZ(-.25),
  ]);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#2b2b33' }), n);
  const list = [];
  for (let i = 0; i < n; i++) list.push({ sc: area.scale || 1, cx: rr(area.x0, area.x1), cz: rr(area.z0, area.z1), r: rr(15, 45) * (area.scale ? 2 : 1), y: rr(area.y0, area.y1), w: rr(.15, .3) * (rnd() < .5 ? -1 : 1), a: rnd() * 6 });
  scene.add(im);
  return { im, list };
}
export function moverAves(av, t) {
  av.list.forEach((b, i) => {
    const a = b.a + t * b.w;
    const p = new THREE.Vector3(b.cx + Math.cos(a) * b.r, b.y + Math.sin(t * .7 + i) * 1.5, b.cz + Math.sin(a) * b.r);
    Q.setFromAxisAngle(UP, -a + (b.w > 0 ? 0 : Math.PI));
    const flap = Math.sin(t * 9 + i * 2) * .5;
    S.set(b.sc, b.sc * (1 + flap * (b.sc > 1 ? .25 : 1)), b.sc);
    M4.compose(p, Q, S); av.im.setMatrixAt(i, M4); S.set(1, 1, 1);
  });
  av.im.instanceMatrix.needsUpdate = true;
}

// ---------- ganado: vacas y caballos que pastan ----------
export function ganado(scene, list) {
  const out = [];
  for (const { x, z, kind } of list) {
    const cow = kind === 'vaca';
    const base = cow ? pick(['#f4f1ea', '#5b3a29', '#2b2522', '#c48a4f']) : pick(['#6b4226', '#3b2a20', '#9a6b3f', '#d9d0c0']);
    const m = mat(base), dark = mat(cow ? '#2b2522' : '#2a1e16'), g = new THREE.Group();
    const L = cow ? 1.9 : 1.7, H = cow ? .95 : 1.05;
    const body = new THREE.Mesh(new THREE.BoxGeometry(cow ? .85 : .6, .75, L), m); body.position.y = H + .35; g.add(body);
    if (cow && base === '#f4f1ea') for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.87, rr(.25, .45), rr(.3, .55)), dark); sp.position.set(0, H + .35 + rr(-.1, .15), rr(-.6, .6)); g.add(sp); }
    const neck = new THREE.Group(); neck.position.set(0, H + .55, L / 2 - .05); g.add(neck);
    const nk = new THREE.Mesh(new THREE.BoxGeometry(cow ? .4 : .32, cow ? .45 : .75, .4), m); nk.position.set(0, cow ? .05 : .3, .2); nk.rotation.x = cow ? .3 : -.5; neck.add(nk);
    const head = new THREE.Mesh(new THREE.BoxGeometry(cow ? .45 : .3, cow ? .42 : .34, cow ? .6 : .7), m); head.position.set(0, cow ? -.05 : .6, cow ? .55 : .55); neck.add(head);
    if (cow) for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(.04, .2, 5), mat('#e8e0cc')); h.position.set(s * .2, .2, .45); h.rotation.z = -s * .9; neck.add(h); }
    else { const mane = new THREE.Mesh(new THREE.BoxGeometry(.08, .7, .2), dark); mane.position.set(0, .45, .02); mane.rotation.x = -.5; neck.add(mane); }
    const legs = [];
    for (const [lx, lz] of [[-.25, L / 2 - .2], [.25, L / 2 - .2], [-.25, -L / 2 + .2], [.25, -L / 2 + .2]]) { const l = new THREE.Group(); l.position.set(lx * (cow ? 1.2 : 1), H, lz); const lm = new THREE.Mesh(new THREE.BoxGeometry(.14, H, .14), m); lm.position.y = -H / 2; l.add(lm); g.add(l); legs.push(l); }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.06, .7, .06), dark); tail.position.set(0, H + .2, -L / 2 - .05); tail.rotation.x = .25; g.add(tail);
    g.add(sombra(cow ? 1.1 : 1));
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    g.rotation.y = rnd() * 6.28; scene.add(g);
    out.push({ g, legs, neck, tail, home: [x, z], pos: new THREE.Vector2(x, z), target: null, wait: rr(1, 8), fase: 0, mooT: rr(10, 40), cow });
  }
  return out;
}
export function moverGanado(list, dt, player, t, onMoo) {
  for (const a of list) {
    const dp = Math.hypot(a.pos.x - player.x, a.pos.y - player.z);
    if (dp > 180) { a.g.visible = false; continue; }
    a.g.visible = true;
    a.tail.rotation.z = Math.sin(t * 2 + a.home[0]) * .3;
    a.mooT -= dt; if (a.mooT < 0) { a.mooT = rr(15, 45); if (a.cow && dp < 60) onMoo(a.pos.x, a.pos.y); }
    let moving = false;
    if (a.wait > 0) { a.wait -= dt; a.neck.rotation.x = .6 + Math.sin(t * 1.5 + a.home[1]) * .1; }
    else {
      if (!a.target) { const ang = rnd() * 6.28, r = rr(2, 7); const tx = a.home[0] + Math.cos(ang) * r, tz = a.home[1] + Math.sin(ang) * r; a.target = isWalk(tx, tz) ? [tx, tz] : null; if (!a.target) a.wait = 2; }
      if (a.target) {
        const dx = a.target[0] - a.pos.x, dz = a.target[1] - a.pos.y, d = Math.hypot(dx, dz);
        if (d < .3) { a.target = null; a.wait = rr(4, 12); }
        else { const sp = .7; a.pos.x += dx / d * sp * dt; a.pos.y += dz / d * sp * dt; a.g.rotation.y = lerpAng(a.g.rotation.y, Math.atan2(dx, dz), dt * 2); moving = true; a.neck.rotation.x = lerp(a.neck.rotation.x, 0, dt * 2); }
      }
    }
    a.fase += moving ? dt * 4 : 0;
    a.legs.forEach((l, i) => l.rotation.x = moving ? Math.sin(a.fase + (i === 0 || i === 3 ? 0 : Math.PI)) * .35 : 0);
    a.g.position.set(a.pos.x, groundY(a.pos.x, a.pos.y), a.pos.y);
  }
}
const lerp = (a, b, t) => a + (b - a) * Math.min(1, t);

// ---------- ciclistas subiendo y bajando por la vía ----------
export function ciclistas(scene, n, ruta) {
  const out = [];
  const wheelG = new THREE.TorusGeometry(.33, .04, 6, 18);
  for (let i = 0; i < n; i++) {
    const p = persona({ ...avatarAleatorio(), pantalon: 'negro', extra: 'ninguno' });
    const casco = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(pick(['#e4572e', '#2a9d8f', '#E8E017', '#ffffff'])));
    casco.position.y = .04; p.head.add(casco);
    const bike = new THREE.Group();
    const frameM = mat(pick(['#c0392b', '#1d3557', '#2b2b2b', '#2a9d8f']));
    for (const z of [-.55, .55]) { const w = new THREE.Mesh(wheelG, mat('#1b1b1b')); w.rotation.y = Math.PI / 2; w.position.set(0, .35, z); bike.add(w); }
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 1.0), frameM); f1.position.set(0, .62, 0); f1.rotation.x = .15; bike.add(f1);
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(.05, .55, .05), frameM); f2.position.set(0, .62, -.2); f2.rotation.x = -.3; bike.add(f2);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.45, .04, .04), mat('#1b1b1b')); bar.position.set(0, 1.0, .5); bike.add(bar);
    p.body.position.set(0, .05, -.15); p.body.rotation.x = .35;
    p.parts.armL.rotation.x = p.parts.armR.rotation.x = -1.1;
    const g = new THREE.Group(); g.add(bike, p.root); g.add(sombra(.8));
    scene.add(g);
    out.push({ g, p, u: rnd(), dir: rnd() < .5 ? 1 : -1, speed: rr(4, 6.5), fase: 0 });
  }
  out.ruta = ruta;
  return out;
}
export function moverCiclistas(list, dt) {
  const R = list.ruta, N = R.x.length;
  for (const c of list) {
    c.u += c.dir * c.speed * dt / R.len;
    if (c.u > .985) { c.u = .985; c.dir = -1; } if (c.u < .02) { c.u = .02; c.dir = 1; }
    const k = Math.floor(c.u * (N - 1)), off = c.dir > 0 ? 1.8 : -1.8;
    const x = R.x[k] + R.nx[k] * off, z = R.z[k] + R.nz[k] * off;
    c.g.position.set(x, R.y[k] + .02, z);
    c.g.rotation.y = Math.atan2(R.tx[k] * c.dir, R.tz[k] * c.dir);
    c.fase += dt * c.speed * (c.dir > 0 ? 2.2 : .6);
    c.p.parts.legL.rotation.x = -.9 + Math.sin(c.fase) * .55; c.p.parts.legR.rotation.x = -.9 - Math.sin(c.fase) * .55;
  }
}
