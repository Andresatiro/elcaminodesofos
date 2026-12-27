// El camino de Sofos en 3D: territorio 1 (calle 10 de Ibagué) y territorio 2 (Cañón del Combeima).
import * as THREE from 'three';
import { buildWorld, STATIONS, GATE, SPAWN, PLAQUES, LABELS, MAPDATA, BIRD_SOURCES, BOUNDS, G1, useGrid, groundY, isWalk, heightAt, findPath, cx, cz } from './mundo.js?v=12';
import { persona, marcha, sombra, peatones, moverPeatones, perros, moverPerros, palomas, moverPalomas, aves, moverAves, ganado, moverGanado, ciclistas, moverCiclistas, lerpAng, OPCIONES, normalizarAvatar, avatarAleatorio, montura } from './gente.js?v=12';
import { crearEstado } from './retos/estado.js?v=12';
import { crearUI } from './retos/ui.js?v=12';
import { abrirBitacora } from './retos/bitacora.js?v=12';
import { crearSync } from './retos/sync.js?v=12';
import { crearRetos } from './retos/registro.js?v=12';
import { alaDelta, atalaya, chiva, paradero } from './transporte.js?v=12';
import { cerca } from './retos/props.js?v=12';
import { MAXIMAS, AVES } from './retos/maximas.js?v=12';
import { Sonido } from './sonido.js?v=12';

const $ = id => document.getElementById(id);
const MISIONES = {
  1: { titulo: 'La puerta del camino', foco: 'Prueba diagnóstica', texto: '«La luna», de Diego Fallon', tipo: 'Texto literario · Poema (siglo XIX)', intro: 'Lee el poema de Diego Fallon, poeta nacido en Santa Ana (hoy Falan, Tolima). No tiene nota: muestra desde dónde empiezas el camino.', estrategia: 'Leer un poema en tres pasadas' },
  2: { titulo: 'Ibagué, la Capital Musical', foco: 'Localizar información explícita', texto: '«Ibagué, la Capital Musical de Colombia» (Colombia Travel)', tipo: 'Texto informativo · Guía turística', intro: 'Lee los fragmentos de la guía oficial de turismo sobre Ibagué. Responde solo con lo que el texto dice.', estrategia: 'Localizar el dato' },
  3: { titulo: 'Leer datos en una imagen', foco: 'Texto discontinuo y vocabulario en contexto', texto: 'Dos infografías de la prueba (Icfes)', tipo: 'Texto discontinuo · Infografías', intro: 'Lee las dos infografías como lees un texto: título, rótulos, cifras y relaciones entre las partes.', estrategia: 'Leer un texto discontinuo en cuatro pasos' },
  4: { titulo: 'El editorial', foco: 'Tipo de texto e intención', texto: 'Editorial «Cerro Machín: conocerlo para no temerle» (El Nuevo Día, 2026)', tipo: 'Texto argumentativo · Editorial', intro: 'Lee los fragmentos de un editorial de El Nuevo Día, diario de Ibagué, sobre el volcán Cerro Machín. Un editorial expresa la postura del periódico: descubre qué busca lograr en sus lectores.', estrategia: 'Reconocer la intención' },
  5: { titulo: 'Lo que el texto da por sentado', foco: 'Presupuestos y tesis implícita', texto: 'Entrevista «Armero: el reportaje más silencioso» (El Tiempo, 2025)', tipo: 'Entrevista · Prensa nacional', intro: 'Lee los fragmentos de una entrevista al periodista Germán Santamaría, que cubrió la tragedia de Armero. Busca lo que sus palabras dan por sentado sin decirlo.', estrategia: 'Cazar presupuestos' },
  6: { titulo: 'El esqueleto del argumento', foco: 'Tesis, argumentos y conclusión', texto: 'Columna «Ibagué: festival del arraigo fundamental» (El País, 2026)', tipo: 'Columna de opinión · Prensa regional', intro: 'Lee los fragmentos de una columna de opinión sobre un homenaje musical en Ibagué. Tu misión es reconstruir su esqueleto: tesis, argumentos, evidencia, concesión y conclusión.', estrategia: 'Armar el esqueleto' },
  8: { titulo: '¿Quién habla y desde dónde?', foco: 'Contextos y lugar de enunciación', texto: 'La consulta de Cajamarca: tres voces (Portafolio, LET y Semana, 2017)', tipo: 'Dossier de voces', intro: 'En 2017, Cajamarca (Tolima) votó una consulta popular sobre la minería en su territorio. Tres medios hablaron del mismo hecho desde lugares distintos: pregúntate quién habla, desde dónde y qué le preocupa.', estrategia: 'Rastrear el contexto' },
  9: { titulo: 'Tres voces, un mismo hecho', foco: 'Palabras valorativas y multiperspectivismo', texto: 'El agua de Ibagué: tres voces (Consejo de Estado, Radio Nacional e IBAL)', tipo: 'Dossier de voces', intro: 'El agua de Ibagué depende de cuencas como la del río Combeima. Un tribunal, un medio público y la empresa de acueducto hablan del tema. Rastrea sus palabras valorativas y lo que cada uno pone en primer plano.', estrategia: 'Mapa de voces' },
  10: { titulo: 'La prueba del SOFOS', foco: 'Postura propia con distanciamiento', texto: 'Las voces del tercer territorio', tipo: 'Texto argumentativo propio · 150 a 250 palabras', intro: 'Escribe tu postura sobre un fenómeno social o ambiental del territorio: reconstruye con justicia una voz distinta a la tuya, apóyate en fragmentos de las fuentes y explica tus razones.', estrategia: 'Lista de autorrevisión de la prueba final' },
  7: { titulo: '¿Se sostiene el argumento?', foco: 'Validez de los argumentos', texto: '«Ibagué está de fiesta» (El Espectador, 2022, contenido patrocinado)', tipo: 'Contenido patrocinado · Prensa nacional', intro: 'Lee los fragmentos de un artículo sobre el Festival Folclórico Colombiano publicado en El Espectador. Tu misión: decidir qué afirmaciones se sostienen y cuáles necesitan más respaldo.', estrategia: 'La prueba de las tres preguntas' },
};
const TNOM = { 1: 'Territorio 1 · La línea', 2: 'Territorio 2 · Entre líneas', 3: 'Territorio 3 · Detrás de las líneas' };
const TERR_OF = id => id <= 3 ? 1 : id <= 7 ? 2 : 3;
const KEY = 'sofos-ciudad-v1';
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function boot(saved = {}) {
  let stored = {}; try { stored = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
  const S = Object.assign({
    av: { figura: 'mujer', piel: OPCIONES.piel[1], pelo: 'largo', colorPelo: OPCIONES.colorPelo[0], camiseta: '#584C9A', estampado: 'montana', pantalon: 'jean', zapatos: '#2b2b2b', cabeza: 'ninguno', cara: 'ninguna', espalda: 'morral' },
    done: [], pos: [SPAWN.x, SPAWN.z], yaw: SPAWN.yaw, terr: 1, quality: mobile ? 'baja' : 'alta', sound: true, started: false,
  }, stored, saved);
  while (S.done.length < 10) S.done.push(false);
  S.av = normalizarAvatar(S.av);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  window.claude?.hot?.snapshot?.(() => S);

  // ---------- renderizador ----------
  const hi = S.quality === 'alta';
  const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(hi ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = hi; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 3400);
  const owlTex = new THREE.TextureLoader().load('img/owl_purple.png'); owlTex.colorSpace = THREE.SRGBColorSpace;
  const owlWhite = new THREE.TextureLoader().load('img/owl_white.png'); owlWhite.colorSpace = THREE.SRGBColorSpace;
  const snd = new Sonido(); snd.on = S.sound;
  const RET = crearEstado(() => PLAT.codigo());
  const SYNC = crearSync({ codigo: () => PLAT.codigo(), activo: () => PLAT.ok, estado: RET, misiones: () => S.done });
  { // cada reto completado, gato, ave, máxima o compra se registra para el panel docente
    const envolver = (k, despues) => { const f = RET[k]; RET[k] = (...a) => { const r = f(...a); despues(a, r); return r; }; };
    envolver('completar', (a, r) => SYNC.completado(a[0], r));
    for (const k of ['gato', 'ave', 'maxima', 'comprar']) envolver(k, () => SYNC.resumen());
  }
  const ctxRetos = () => ({ ui: retoUI, estado: RET, toast, celebrar: celebrarReto, sonido: () => snd.campana(), mision: k => !!S.done[k - 1] });
  const retoUI = crearUI({ pausar: () => { modalOpen = true; keys.clear(); path = null; dest.visible = false; }, reanudar: () => { modalOpen = false; } });

  // ---------- territorios ----------
  function baseScene(fogColor, near, far) {
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(fogColor, near, far);
    scene.add(new THREE.HemisphereLight('#e4f1ff', '#7a6a4c', 1.9));
    const sun = new THREE.DirectionalLight('#fff0d4', 2.6);
    sun.castShadow = hi; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 320 });
    sun.shadow.bias = -.0006; scene.add(sun, sun.target);
    return { scene, sun };
  }
  function stationMeshes(scene, list) {
    return list.map(st => {
      const y = groundY(st.x, st.z);
      const g = new THREE.Group(); g.position.set(st.x, y, st.z);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2, 40), new THREE.MeshBasicMaterial({ color: '#E8E017', transparent: true, opacity: .9, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = .08; g.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: '#584C9A', transparent: true, opacity: .25, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = .07; g.add(disc);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#E8E017', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      beam.position.y = 30; g.add(beam);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, 1.1, 10), new THREE.MeshLambertMaterial({ color: '#5A1745' })); ped.position.y = .55; g.add(ped);
      const owl = new THREE.Sprite(new THREE.SpriteMaterial({ map: owlTex, transparent: true })); owl.scale.set(1.5, 1.55, 1); owl.position.y = 2.3; g.add(owl);
      const num = labelSprite('Misión ' + st.id, .55, '#E8E017', '#3b0f2e'); num.position.y = 3.6; g.add(num);
      scene.add(g);
      return { ...st, g, ring, disc, beam, owl, num };
    });
  }
  function plaqueMeshes(scene, list) {
    return list.map(p => {
      const g = new THREE.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z);
      const post = new THREE.Mesh(new THREE.BoxGeometry(.12, 1, .12), new THREE.MeshLambertMaterial({ color: '#3a2f35' })); post.position.y = .5; g.add(post);
      const board = new THREE.Mesh(new THREE.BoxGeometry(.9, .6, .06), new THREE.MeshLambertMaterial({ color: '#584C9A' })); board.position.y = 1.1; board.rotation.x = -.5; g.add(board);
      const i = labelSprite('i', .5, '#ffffff', '#584C9A'); i.position.y = 1.9; g.add(i);
      scene.add(g);
      return { ...p, g, i };
    });
  }
  const labelMeshes = (scene, list) => list.map(L => { const s = labelSprite(L.t, L.size, '#5A1745', '#fff'); s.position.set(L.x, L.y, L.z); s.userData.far = !!L.far; scene.add(s); return s; });

  const T = {};
  function buildT1() {
    useGrid(G1);
    const { scene, sun } = baseScene('#e7f1f3', 160, 1500);
    const world = buildWorld(scene, S.quality);
    const t = {
      id: 1, scene, sun, world, grid: G1,
      stations: stationMeshes(scene, STATIONS), plaques: plaqueMeshes(scene, PLAQUES), labels: labelMeshes(scene, LABELS),
      spawn: SPAWN, ids: [1, 2, 3],
      gates: [{ kind: 'next', x: GATE.x - 3, z: 0, near: p => p.x > GATE.x - 6 && Math.abs(p.y) < 5.5, need: [0, 1, 2], to: 2, barrier: world.gate, nombre: 'Puerta al Cañón del Combeima' }],
      npcs: peatones(scene, hi ? 22 : 10), dogs: perros(scene, hi ? 5 : 3), pal: palomas(scene, hi ? 10 : 6), sky: aves(scene, hi ? 12 : 6),
      sounds: p => ({ music: [-220, 70], musicRange: 80, piano: [27, 44], river: null, hum: (p.x > -260 && p.x < -180 && p.y > 5) ? .1 : .22, traffic: 1, birds: BIRD_SOURCES }),
      map: mapT1(),
    };
    t.retos = crearRetos(1, scene, ctxRetos());        // semáforo, Panóptico, voceador y gato Garabato
    t.despegues = [despegue(scene, 'panoptico', -343, -20.5, 1), despegue(scene, 'conservatorio', 64, -26, 1, true)];
    return t;
  }
  async function buildT2() {
    const C = await import('./canon.js?v=12');
    const { scene, sun } = baseScene('#dfeaf0', 140, 1900);
    const world = C.buildCanon(scene, S.quality);
    useGrid(C.G2);
    const t = {
      id: 2, scene, sun, world, grid: C.G2, C,
      stations: stationMeshes(scene, C.STATIONS2), plaques: plaqueMeshes(scene, C.PLAQUES2), labels: labelMeshes(scene, C.LABELS2),
      spawn: C.SPAWN2, ids: [4, 5, 6, 7],
      gates: [
        { kind: 'back', x: C.GATES2.back.x, z: C.GATES2.back.z, near: p => Math.hypot(p.x - C.GATES2.back.x, p.y - C.GATES2.back.z) < 7, to: 1, nombre: 'Regreso a Ibagué' },
        { kind: 'next', x: C.GATES2.next.x, z: C.GATES2.next.z, near: p => Math.hypot(p.x - C.GATES2.next.x, p.y - C.GATES2.next.z) < 7, need: [3, 4, 5, 6], to: 3, barrier: world.gateNext, nombre: 'Camino al Nevado del Tolima' },
      ],
      npcs: peatones(scene, hi ? 16 : 8, { loops: [], groups: C.SPOTS2, spots: C.SPOTS2.flat() }),
      dogs: perros(scene, hi ? 4 : 3, C.DOGSPOTS2),
      pal: palomas(scene, hi ? 7 : 5, C.HENSPOTS2, ['#f4f1ea', '#a0522d', '#7a3b1e', '#f4f1ea', '#2b2522']),
      sky: aves(scene, hi ? 16 : 8, { x0: 0, x1: 740, z0: -80, z1: 80, y0: 55, y1: 90 }),
      herd: ganado(scene, C.HERD2),
      bikes: ciclistas(scene, hi ? 4 : 2, C.RUTA),
      sounds: p => { const L = C.locate(p.x, p.y); const vr = C.STATIONS2[2]; return { music: [vr.x + 6, vr.z + 6], musicRange: 55, piano: null, river: Math.abs(L.s - C.RIVER_S(L.i)), hum: .015, traffic: 0, birds: C.BIRDS2 }; },
      map: null,
    };
    t.map = mapT2(C);
    t.retos = crearRetos(2, scene, ctxRetos(), { C });   // sendero de las razones y gata Tinta
    { const R = C.RUTA, pt = (i, s) => [R.x[i] + R.nx[i] * s, R.z[i] + R.nz[i] * s];
      t.despegues = [despegue(scene, 'llanitos', ...pt(C.GATES2.back.i + 70, 12), 2), despegue(scene, 'juntas', ...pt(C.GATES2.next.i - 50, 12), 2)];
      t.paraderos = C.STATIONS2.map((st, k) => {
        const i = C.locate(st.x, st.z).i - 16, [x, z] = cerca(...pt(i, 6.4)), yaw = Math.atan2(R.tx[i], R.tz[i]);
        paradero(scene, x, z, yaw, st.lugar);
        const ch = chiva(); const [cx2, cz2] = pt(i + 8, 5.6); ch.position.set(cx2, C.sueloCanon(cx2, cz2), cz2); ch.rotation.y = yaw; scene.add(ch);
        return { id: ['llanitos', 'pastales', 'villa', 'juntas'][k], nombre: st.lugar, x, z, i, chiva: ch };
      }); }
    return t;
  }

  async function buildT3() {
    const P = await import('./paramo.js?v=12');
    const { scene, sun } = baseScene('#dfe6ea', 40, 260);
    const world = P.buildParamo(scene, S.quality);
    useGrid(P.G3);
    const fin = P.STATIONS3[2];
    const t = {
      id: 3, scene, sun, world, grid: P.G3, P,
      stations: stationMeshes(scene, P.STATIONS3), plaques: plaqueMeshes(scene, P.PLAQUES3), labels: labelMeshes(scene, P.LABELS3),
      spawn: P.SPAWN3, ids: [8, 9, 10],
      gates: [{ kind: 'back', x: P.GATES3.back.x, z: P.GATES3.back.z, near: p => Math.hypot(p.x - P.GATES3.back.x, p.y - P.GATES3.back.z) < 6, to: 2, nombre: 'Bajar a Juntas' }],
      npcs: peatones(scene, hi ? 10 : 6, { loops: [], groups: P.SPOTS3, spots: P.SPOTS3.flat() }),
      dogs: perros(scene, 1, [P.SPOTS3[0][0]]),
      pal: palomas(scene, 0, []),
      sky: aves(scene, hi ? 10 : 6, { x0: 0, x1: 300, z0: -40, z1: 40, y0: 50, y1: 80 }),
      condor: aves(scene, 2, { x0: 380, x1: 560, z0: -20, z1: 20, y0: 120, y1: 150, scale: 4 }),
      herd: ganado(scene, P.HERD3),
      sounds: p => { const X = P.RUTA3.x[P.locate(p.x, p.y).i], w = P.pesosX(X); return { music: celebT > 0 ? [p.x, p.y] : null, musicRange: 300, piano: null, river: P.streamDist(p.x, p.y), hum: 0, traffic: 0, wind: w[0] * .03 + w[1] * .2 + w[2] * .3 + w[3] * .38, birds: w[0] > .5 ? P.BIRDS3 : [] }; },
      fog: (scene, p) => { const X = P.RUTA3.x[P.locate(p.x, p.y).i], w = P.pesosX(X); scene.fog.near = 40 * w[0] + 90 * w[1] + 140 * w[2] + 200 * w[3]; scene.fog.far = 260 * w[0] + 900 * w[1] + 1500 * w[2] + 2200 * w[3]; },
      map: null,
    };
    t.map = P.mapa3();
    t.retos = crearRetos(3, scene, ctxRetos(), { P });
    { const R = P.RUTA3, pt = (i, s) => [R.x[i] + R.nx[i] * s, R.z[i] + R.nz[i] * s];
      t.despegues = [despegue(scene, 'rancho', ...pt(P.locate(P.SPAWN3.x, P.SPAWN3.z).i + 50, 5), 3), despegue(scene, 'glaciar', ...pt(P.locate(P.STATIONS3[2].x, P.STATIONS3[2].z).i - 40, 6), 3)]; }
    return t;
  }
  let celebT = 0;

  // ---------- avatar ----------
  let cur = null, me = null;
  const pos = new THREE.Vector2(S.pos[0], S.pos[1]);
  let heading = S.yaw;
  function rebuildAvatar() {
    if (me) me.root.parent?.remove(me.root);
    me = persona(S.av); me.root.add(sombra(.5));
    if (Date.now() < (S.barroHasta || 0)) ponerBarro(me);
    me.monta = RET.montura() && RET.tiene(RET.montura()) ? RET.montura() : '';
    if (me.monta) { const m = montura(me.monta); me.root.add(m); }
    me.root.position.set(pos.x, groundY(pos.x, pos.y), pos.y); me.root.rotation.y = heading;
    cur.scene.add(me.root);
  }
  // barro en las piernas (se quita solo o al bajar por el río)
  const barroMat = new THREE.MeshLambertMaterial({ color: '#6b4423' });
  function ponerBarro(p) {
    if (p.barro) return; p.barro = [];
    for (const leg of [p.parts.legL, p.parts.legR]) {
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .3, 4, 10), barroMat); b.position.y = -.58; leg.add(b); p.barro.push(b);
      for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.045 + Math.random() * .03, 6, 5), barroMat); s.position.set((Math.random() - .5) * .16, -.25 - Math.random() * .15, .07 + Math.random() * .04); leg.add(s); p.barro.push(s); }
    }
  }
  function embarrarme() {
    const nuevo = Date.now() > (S.barroHasta || 0); S.barroHasta = Date.now() + 120000; save(); ponerBarro(me);
    if (nuevo) { snd.paso?.(true); toast('¡Te embarraste hasta las rodillas! Por aquí el sendero no sigue…', 3200); }
  }
  function limpiarBarro() { S.barroHasta = 0; save(); if (me?.barro) { me.barro.forEach(b => b.parent?.remove(b)); me.barro = null; } }
  // marcador de destino y flecha guía (se mueven de escena con el avatar)
  const dest = new THREE.Mesh(new THREE.RingGeometry(.35, .55, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9, depthWrite: false }));
  dest.rotation.x = -Math.PI / 2; dest.visible = false;
  const arrowShape = new THREE.Shape(); arrowShape.moveTo(0, .55); arrowShape.lineTo(.32, 0); arrowShape.lineTo(.12, 0); arrowShape.lineTo(.12, -.3); arrowShape.lineTo(-.12, -.3); arrowShape.lineTo(-.12, 0); arrowShape.lineTo(-.32, 0);
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(arrowShape), new THREE.MeshBasicMaterial({ color: '#E8E017', transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide }));
  arrow.rotation.x = -Math.PI / 2;

  function activate(t, at) {
    cur = t; useGrid(t.grid);
    if (at) { pos.set(at.x, at.z); heading = at.yaw; cam.yaw = heading; cam.cur = cam.dist; }
    if (!isWalk(pos.x, pos.y)) { pos.set(t.spawn.x, t.spawn.z); heading = t.spawn.yaw; cam.yaw = heading; }
    S.terr = t.id; S.pos = [pos.x, pos.y]; S.yaw = heading; save();
    rebuildAvatar(); t.scene.add(dest, arrow); path = null; dest.visible = false;
    updateHUD();
  }
  async function travel(to) {
    const from = cur?.id;
    if (rio) { me.root.remove(rio.tubo); rio = null; }
    if (viaje) { cur.scene.remove(viaje.m); viaje.desde.chiva.visible = true; me.root.visible = true; viaje = null; }
    const f = $('fade'); f.classList.add('on'); modalOpen = true; keys.clear();
    await new Promise(r => setTimeout(r, 450));
    if (!T[to]) {
      $('fadeMsg').textContent = to === 2 ? 'Subiendo al Cañón del Combeima…' : to === 3 ? 'Subiendo hacia el Nevado del Tolima…' : 'Bajando a Ibagué…';
      await new Promise(r => setTimeout(r, 30));
      const t0 = performance.now(); T[to] = to === 1 ? buildT1() : to === 2 ? await buildT2() : await buildT3(); console.info('T' + to + ' ms', Math.round(performance.now() - t0));
    }
    if (to === 1) activate(T[1], { x: GATE.x - 8, z: 1.5, yaw: -Math.PI / 2 });
    else if (to === 2 && from === 3) { const C = T[2].C, i = C.RUTA.x.findIndex(x => x > C.GATES2.next.x - 10); activate(T[2], { x: C.RUTA.x[i], z: C.RUTA.z[i], yaw: Math.atan2(-C.RUTA.tx[i], -C.RUTA.tz[i]) }); }
    else activate(T[to], T[to].spawn);
    $('fadeMsg').textContent = '';
    toast(TNOM[cur.id], 2200);
    f.classList.remove('on'); modalOpen = false;
  }

  // ---------- cámara ----------
  const cam = { yaw: heading, pitch: .42, dist: mobile ? 11 : 9.5, cur: 9, lastDrag: 0 };
  let started = false, intro = 0;
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  // ---------- entrada ----------
  const keys = new Set();
  let path = null, run = false, modalOpen = false;
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    const k = e.key.toLowerCase();
    if (modalOpen) { if (k === 'escape') { closeModal(); closeMap(); } return; }
    if (!started) return;
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys.add(k); path = null; dest.visible = false; if (k.startsWith('arrow')) e.preventDefault(); }
    if (k === 'e' || k === 'enter') { if (near) { e.preventDefault(); interact(); } }
    if (k === 'm') openMap();
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  const ptrs = new Map(); let pinch0 = 0, dist0 = 0, downInfo = null;
  const cv = $('c');
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) downInfo = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = cam.dist; if (downInfo) downInfo.moved = true; }
  });
  cv.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) cam.dist = Math.min(30, Math.max(4, dist0 * pinch0 / d)); return; }
    if (downInfo && Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) > 7) downInfo.moved = true;
    if (downInfo?.moved) { cam.yaw -= dx * .006; cam.pitch = Math.min(1.25, Math.max(.12, cam.pitch + dy * .004)); cam.lastDrag = performance.now(); }
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (ptrs.size === 0 && downInfo && !downInfo.moved && performance.now() - downInfo.t < 600 && started && !modalOpen) tap(e.clientX, e.clientY);
    if (ptrs.size === 0) { downInfo = null; pinch0 = 0; }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); downInfo = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.dist = Math.min(30, Math.max(4, cam.dist * (1 + e.deltaY * .001))); }, { passive: false });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
  function tap(x, y) {
    ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects([...cur.stations.map(s => s.g), ...cur.plaques.map(p => p.g)], true);
    if (hits.length) {
      let o = hits[0].object; while (o && !cur.stations.some(s => s.g === o) && !cur.plaques.some(p => p.g === o)) o = o.parent;
      const st = cur.stations.find(s => s.g === o) || cur.plaques.find(p => p.g === o);
      if (st) { goTo(st.x, st.z); return; }
    }
    // intersección con el suelo (plano a la altura del avatar y luego ajuste por relieve)
    const gy = groundY(pos.x, pos.y);
    for (let k = 0; k < 3; k++) {
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -gy - (k ? hitP.y - gy : 0));
      if (!ray.ray.intersectPlane(plane, hitP)) return;
      hitP.y = groundY(hitP.x, hitP.z);
    }
    goTo(hitP.x, hitP.z);
  }
  function goTo(x, z) {
    const p = findPath(pos.x, pos.y, x, z);
    if (!p || p.length < 2) { toast('No hay camino hasta ese punto', 1400); return; }
    path = p.slice(1); const L = path[path.length - 1]; dest.position.set(L[0], groundY(L[0], L[1]) + .09, L[1]); dest.visible = true;
  }

  // ---------- interfaz ----------
  const nextIdx = () => S.done.findIndex(d => !d);
  let near = null;
  function updateHUD() {
    if (!cur) return;
    const n = nextIdx();
    $('tname').textContent = TNOM[cur.id];
    const gNext = cur.gates.find(g => g.kind === 'next');
    $('chips').innerHTML = cur.ids.map(id => { const i = id - 1; return `<span class="chip ${S.done[i] ? 'ok' : i === n ? 'now' : ''}" title="Misión ${id}">${S.done[i] ? '✓' : id}</span>`; }).join('') + (gNext ? `<span class="chip gate ${gNext.need.every(i => S.done[i]) ? 'ok' : ''}" title="${gNext.nombre}">▲</span>` : `<span class="chip gate ${S.done.every(Boolean) ? 'ok' : ''}" title="Insignia SOFOS">★</span>`);
    cur.stations.forEach(s => {
      const i = s.id - 1, done = S.done[i], c = i === n;
      s.ring.material.color.set(done ? '#584C9A' : '#E8E017'); s.beam.visible = c;
      s.owl.material.map = done ? owlWhite : owlTex; s.ring.material.opacity = c ? .95 : .5;
    });
    for (const g of cur.gates) if (g.barrier) g.barrier.visible = !g.need.every(i => S.done[i]);
  }
  function objective() {
    const n = nextIdx();
    if (n >= 0 && cur.ids.includes(n + 1)) { const s = cur.stations.find(s => s.id === n + 1); return { tx: s.x, tz: s.z, txt: `Misión ${s.id}: ve a ${s.destino}` + (innerWidth > 760 ? ` (${s.ref})` : '') }; }
    if (n >= 0 && TERR_OF(n + 1) < cur.id) { const g = cur.gates.find(g => g.kind === 'back'); return { tx: g.x, tz: g.z, txt: `Te falta la misión ${n + 1}: vuelve por la salida «${g.nombre}»` }; }
    const g = cur.gates.find(g => g.kind === 'next');
    if (g) return { tx: g.x, tz: g.z, txt: cur.id === 1 ? 'Territorio superado: ve a la puerta del cañón, al final de la calle 10' : 'Territorio superado: sube hasta el camino al Nevado del Tolima' };
    const s = cur.stations[cur.stations.length - 1];
    return { tx: s.x, tz: s.z, txt: '¡Completaste el camino de Sofos! Disfruta la vista desde el glaciar' };
  }
  function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms); }
  function modal(html, actions) {
    $('modal').classList.remove('ancho');
    $('mbody').innerHTML = html;
    $('macts').innerHTML = actions.map((a, i) => `<button class="btn ${a.primary ? 'pri' : ''}" data-i="${i}">${a.t}</button>`).join('');
    $('macts').querySelectorAll('button').forEach(b => b.onclick = () => { const a = actions[+b.dataset.i]; if (a.fn) a.fn(); else closeModal(); });
    $('modal').hidden = false; modalOpen = true; keys.clear(); path = null; dest.visible = false;
    setTimeout(() => $('macts').querySelector('button')?.focus(), 30);
  }
  function closeModal() { $('modal').hidden = true; modalOpen = false; }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function interact() {
    if (!near) return;
    snd.campana();
    if (near.kind === 'reto') { const { ref: p, R } = near; near = null; R.interactuar(p).then(() => { updateSemillas(); updateHUD(); }); return; }
    if (near.kind === 'perro') { saludarPerro(near.ref); return; }
    if (near.kind === 'ave') { mirarAve(near.ref); return; }
    if (near.kind === 'rio') { bajarRio(); return; }
    if (near.kind === 'despegue') { menuVuelo(near.ref); return; }
    if (near.kind === 'paradero') { menuChiva(near.ref); return; }
    if (near.kind === 'plaque') {
      const p = near.ref;
      modal(`<p class="eyebrow">Placa informativa</p><h2>${esc(p.titulo)}</h2><p>${esc(p.texto)}</p><p class="src">Fuente: ${esc(p.fuente)}</p>`, [{ t: 'Seguir explorando', primary: true }]);
      return;
    }
    if (near.kind === 'gate') {
      const g = near.ref;
      if (g.kind === 'back') {
        if (g.to === 1) modal(`<p class="eyebrow">${esc(TNOM[1])}</p><h2>Regresar a Ibagué</h2><p>Vuelves a la calle 10, junto al Parque de la Música. Tu avance queda guardado.</p>`, [{ t: 'Bajar a Ibagué', primary: true, fn: () => { closeModal(); travel(1); } }, { t: 'Quedarme en el cañón' }]);
        else modal(`<p class="eyebrow">${esc(TNOM[2])}</p><h2>Bajar a Juntas</h2><p>Vuelves al Cañón del Combeima, junto al camino al Nevado. Tu avance queda guardado.</p>`, [{ t: 'Bajar al cañón', primary: true, fn: () => { closeModal(); travel(2); } }, { t: 'Quedarme en la montaña' }]);
        return;
      }
      const falta = g.need.filter(i => !S.done[i]).length;
      if (falta) { modal(`<p class="eyebrow">${esc(g.nombre)}</p><h2>Todavía está cerrada</h2><p>La puerta se abre cuando superas las misiones de este territorio. Te ${falta === 1 ? 'falta 1' : 'faltan ' + falta}.</p>`, [{ t: 'Entendido', primary: true }]); return; }
      if (g.to === 2) { modal(`<p class="eyebrow">Territorio 2 · Entre líneas</p><h2>El Cañón del Combeima</h2><p>Sales de Ibagué por la vía que sube junto al río Combeima, entre Llanitos, Pastales, Villa Restrepo y Juntas. Allí te esperan las misiones 4 a 7: leer lo que los textos sugieren.</p>`, [{ t: 'Subir al cañón', primary: true, fn: () => { closeModal(); travel(2); } }, { t: 'Seguir en la ciudad' }]); return; }
      modal(`<p class="eyebrow">Territorio 3 · Detrás de las líneas</p><h2>El páramo y el Nevado del Tolima</h2><p>Desde El Rancho sube un sendero por el bosque de niebla hasta La Cueva, cruza el páramo de los Cuatromiles entre frailejones y llega al borde del glaciar. Allí te esperan las misiones 8 a 10: reconocer quién habla y desde dónde, comparar voces y tomar tu propia postura.</p>`, [{ t: 'Subir al Nevado', primary: true, fn: () => { closeModal(); travel(3); } }, { t: 'Seguir en el cañón' }]);
      return;
    }
    const s = near.ref, i = s.id - 1, M = MISIONES[s.id], n = nextIdx();
    if (S.done[i]) { modal(`<p class="eyebrow">Misión ${s.id} · superada</p><h2>${esc(M.titulo)}</h2><p>Ya superaste esta misión. Puedes repetirla para practicar.</p>`, PLAT.ok ? [{ t: 'Repetir la misión', primary: true, fn: () => { closeModal(); abrirMision(s.id); } }, { t: 'Seguir explorando' }] : [{ t: 'Seguir explorando', primary: true }]); return; }
    if (n !== i) { modal(`<p class="eyebrow">Misión ${s.id} · bloqueada</p><h2>${esc(M.titulo)}</h2><p>Esta estación se abre después de la <b>misión ${n + 1}</b>. Sigue la flecha amarilla.</p>`, [{ t: 'Entendido', primary: true }]); return; }
    modal(`<p class="eyebrow">Misión ${s.id} · ${esc(s.lugar)}</p><h2>${esc(M.titulo)}</h2>
      <dl><dt>Foco</dt><dd>${esc(M.foco)}</dd><dt>Texto</dt><dd>${esc(M.texto)} · ${esc(M.tipo)}</dd><dt>Estrategia</dt><dd>${esc(M.estrategia)}</dd></dl>
      <p>${esc(M.intro)}</p>
      ${PLAT.ok ? (PLAT.codigo() ? `<p class="note">Vas a entrar a la misión con el código <b>${esc(PLAT.codigo())}</b>. Tu resultado queda guardado en la plataforma y en el panel del docente.</p>` : `<p class="note">Primero entra con tu código de estudiante. Después se abre la misión.</p>`) : `<p class="note">En la plataforma Sofos, esta estación abre la misión real: 6 preguntas con retroalimentación inmediata y la ruta adaptativa (entrenamiento, avance o desafío del sabio). Esta copia es una demostración.</p>`}`,
      PLAT.ok ? [{ t: s.id === 10 ? 'Escribir mi postura' : 'Abrir la misión', primary: true, fn: () => { closeModal(); abrirMision(s.id); } }, { t: 'Seguir explorando' }]
        : [{ t: 'Superar la misión (demo)', primary: true, fn: () => { complete(i); closeModal(); } }, { t: 'Seguir explorando' }]);
  }
  function complete(i) {
    S.done[i] = true; save(); celebrar(i);
  }
  function celebrar(i) {
    snd.fanfarria(); updateHUD();
    const gNext = cur.gates.find(g => g.kind === 'next');
    if (S.done.every(Boolean)) { final(); return; }
    if (gNext && gNext.need.includes(i) && gNext.need.every(k => S.done[k])) {
      snd.puerta();
      const b = RET.territorio(cur.id); if (b) setTimeout(() => toast(`Ganaste ${b} boletos de chiva por superar el territorio`, 3400), 4200);
      const ins = cur.id === 1 ? ['Guardián de la línea', 'La puerta al <b>Cañón del Combeima</b> está abierta al final de la calle 10.'] : ['Rastreador entre líneas', 'El <b>camino al Nevado del Tolima</b> está abierto al final de la vía.'];
      setTimeout(() => modal(`<p class="eyebrow">Insignia del territorio</p><h2>${ins[0]}</h2><p>Superaste las misiones de ${esc(TNOM[cur.id].split('· ')[1])}. ${ins[1]}</p>`, [{ t: 'Ir a la puerta', primary: true }]), 700);
    } else toast(`Misión ${i + 1} superada · sigue la flecha hacia la misión ${i + 2}`, 3200);
  }
  function final() {
    snd.puerta(); celebT = 90; confeti();
    setTimeout(() => modal(`<p class="eyebrow">Insignia final</p><h2>¡Eres SOFOS, el lector sabio!</h2>
      <p>Recorriste los tres territorios del camino: <b>La línea</b> en la calle 10 de Ibagué, <b>Entre líneas</b> en el Cañón del Combeima y <b>Detrás de las líneas</b> en el páramo y el Nevado del Tolima.</p>
      <p>Comprendiste lo que los textos dicen, descubriste lo que sugieren y reconociste quién habla y desde dónde. Ahora tu voz también cuenta.</p>`,
      [{ t: 'Contemplar la vista', primary: true }, { t: 'Reiniciar el recorrido', fn: () => { reset(); closeModal(); } }]), 900);
  }
  function confeti() {
    const box = $('confeti'); box.innerHTML = ''; box.hidden = false;
    if (reduce) return;
    const cols = ['#5A1745', '#584C9A', '#E8E017', '#ffffff', '#e4572e'];
    box.innerHTML = Array.from({ length: 90 }, (_, k) => `<i style="left:${Math.random() * 100}%;background:${cols[k % 5]};animation-delay:${Math.random() * 1.5}s;animation-duration:${2.5 + Math.random() * 2}s"></i>`).join('');
    setTimeout(() => { box.hidden = true; box.innerHTML = ''; }, 6000);
  }
  function reset() { if (!PLAT.codigo()) S.done = S.done.map(() => false); save(); if (cur.id !== 1) travel(1).then(() => { pos.set(SPAWN.x, SPAWN.z); heading = SPAWN.yaw; cam.yaw = heading; }); else { pos.set(SPAWN.x, SPAWN.z); heading = SPAWN.yaw; cam.yaw = heading; } updateHUD(); }

  // ---------- botones ----------
  $('bRun').onclick = () => { run = !run; $('bRun').setAttribute('aria-pressed', run); };
  $('bSnd').onclick = () => { S.sound = !S.sound; snd.setOn(S.sound); $('bSnd').setAttribute('aria-pressed', S.sound); save(); };
  $('bSnd').setAttribute('aria-pressed', S.sound);
  const setQ = () => { S.quality = S.quality === 'alta' ? 'baja' : 'alta'; S.pos = [pos.x, pos.y]; S.yaw = heading; S.resume = true; save(); location.reload(); };
  $('bHelp').onclick = help;
  function updateSemillas() { const n = RET.datos().semillas; $('bMochila').innerHTML = `Bitácora <span class="seed">${n}</span>`; $('bMochila').setAttribute('aria-label', `Bitácora del excursionista: ${n} semillas de frailejón`); }
  const ctxBitacora = (tab) => abrirBitacora({ modal, closeModal, estado: RET, S, toast, esc, codigo: () => PLAT.codigo(), sync: SYNC, aplicar: () => { save(); rebuildAvatar(); updateSemillas(); creator(); } }, tab);
  $('bMochila').onclick = () => ctxBitacora('logros');
  updateSemillas();
  function celebrarReto(res, calidad, info = {}) {
    snd.fanfarria(); updateSemillas(); if (res.semillas) confeti();
    const ins = RET.datos().insignias, nombreIns = { 'El sendero de las razones': 'Detective de argumentos', 'El semáforo de la calle 10': 'Constructor de hipótesis', 'El caso del Panóptico': 'Detective del Panóptico', 'El voceador de la plaza': 'Corrector de titulares', 'La cartelera de Villa Restrepo': 'Lector de tesis', 'El puente de las falacias': 'Cazador de falacias', 'El acertijo del refugio': 'Lógica de montaña', 'El eco de la montaña': 'Oído de analogías', 'El ensayo que se llevó el viento': 'Ensayista del páramo' }[info.reto] || ins[ins.length - 1];
    const det = res.detalle?.length ? `<ul>${res.detalle.map(([t, n]) => `<li>${esc(t)}: <b>${n === 'boleto' ? '+1 boleto' : '+' + n}</b></li>`).join('')}</ul>` : '<p class="note">Ya habías superado este reto: este intento queda en tu registro, pero no suma semillas.</p>';
    modal(`<p class="eyebrow">Reto · ${esc(info.reto || '')}</p><div class="medalla" aria-hidden="true"><img src="img/owl_white.png" alt=""></div><h2>Insignia: ${esc(nombreIns)}</h2>
      <p>${esc(info.texto || '')}</p>
      ${res.semillas ? `<p><b>Ganaste ${res.semillas} semillas de frailejón</b></p>${det}` : det}
      <p class="note">Los retos no cambian tus resultados de las misiones. Abre la <b>Bitácora</b> para ver tus logros, cambiar tus semillas o revisar tu registro.</p>`,
      [{ t: 'Abrir la bitácora', primary: true, fn: () => ctxBitacora('logros') }, { t: 'Seguir explorando' }]);
  }

  // ---------- ala delta: seis atalayas, al comienzo y al final de cada territorio ----------
  const DESP = { panoptico: ['Atalaya del Panóptico', 1], conservatorio: ['Colina del Conservatorio', 1], llanitos: ['Mirador de Llanitos', 2], juntas: ['Mirador de Juntas', 2], rancho: ['Atalaya de El Rancho', 3], glaciar: ['Atalaya del glaciar', 3] };
  const terrAbierto = k => k === 1 || (k === 2 ? [0, 1, 2].every(i => S.done[i]) : [3, 4, 5, 6].every(i => S.done[i]));
  function despegue(scene, id, x, z, terr, colina = false) {
    const [px, pz] = cerca(x, z, 12);
    if (colina) { const m = new THREE.Mesh(new THREE.SphereGeometry(9, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#6f9b4d', flatShading: true })); m.scale.set(1, .32, 1); m.position.set(px + 6, groundY(px, pz) - .2, pz - 6); scene.add(m); }
    atalaya(scene, px, pz, DESP[id][0]);
    return { id, nombre: DESP[id][0], x: px, z: pz, terr };
  }
  let vuelo = null, elegirVuelo = false, viaje = null;
  function premiarTerritorios() { [[1, [0, 1, 2]], [2, [3, 4, 5, 6]], [3, [7, 8, 9]]].forEach(([k, m]) => { if (m.every(i => S.done[i])) RET.territorio(k); }); }
  const paradasVistas = new Set(RET.datos().paradas || []);
  function menuVuelo(d) {
    if (!RET.tiene('aladelta')) { modal(`<p class="eyebrow">${esc(d.nombre)}</p><h2>Una atalaya para volar</h2><p>Desde aquí se despega en <b>ala delta</b>. Hay seis atalayas en el camino: una al comienzo y otra al final de cada territorio. El ala delta se consigue en la tienda de la bitácora con semillas de frailejón.</p>`, [{ t: 'Entendido', primary: true }]); return; }
    const ops = Object.entries(DESP).filter(([id]) => id !== d.id);
    modal(`<p class="eyebrow">Ala delta · ${esc(d.nombre)}</p><h2>¿A dónde quieres volar?</h2><p>Vuelas sobre el camino y aterrizas junto a la atalaya que elijas. También puedes elegir un punto del mapa de este territorio.</p>`,
      ops.map(([id, [n, k]]) => ({ t: terrAbierto(k) ? `${n} (T${k})` : `${n} · se abre al llegar al territorio ${k}`, primary: false, fn: () => { if (!terrAbierto(k)) { toast(`Primero llega caminando al territorio ${k}`); return; } closeModal(); volar({ terr: k, id, nombre: n }); } }))
        .concat([{ t: 'Elegir un punto del mapa', primary: true, fn: () => { closeModal(); elegirVuelo = true; openMap(); $('mnote').textContent = 'Toca el punto donde quieres aterrizar con el ala delta.'; } }, { t: 'Quedarme aquí' }]));
  }
  function volar(meta) {
    modalOpen = true; keys.clear(); path = null; dest.visible = false;
    const ala = alaDelta(); ala.position.y = 2.75; me.root.add(ala);
    const enAtalaya = cur.despegues?.some(d => Math.hypot(d.x - pos.x, d.z - pos.y) < 4);
    vuelo = { dest: meta, ala, y: groundY(pos.x, pos.y) + (enAtalaya ? 7.4 : 0), t: 0, fase: 'sube', otro: meta.terr !== cur.id };
    snd.campana(); toast(meta.terr !== cur.id ? `Vuelas hacia ${meta.nombre}…` : `Rumbo a ${meta.nombre}`, 2400);
  }
  const destinoVuelo = () => { const d = vuelo.dest; if (d.id) { const a = cur.despegues.find(x => x.id === d.id); return [a.x, a.z]; } return [d.x, d.z]; };
  function moverVuelo(dt) {
    vuelo.t += dt;
    const P = me.parts; P.armL.rotation.x = P.armR.rotation.x = -2.9; P.legL.rotation.x = P.legR.rotation.x = .25; me.body.rotation.x = -.9; me.body.position.y = 1.1;
    let tx, tz;
    if (vuelo.otro) { tx = pos.x + Math.sin(heading) * 100; tz = pos.y + Math.cos(heading) * 100; }
    else[tx, tz] = destinoVuelo();
    const dx = tx - pos.x, dz = tz - pos.y, d = Math.hypot(dx, dz);
    if (d > .5) heading = lerpAng(heading, Math.atan2(dx, dz), Math.min(1, dt * 1.6));
    const v = vuelo.fase === 'sube' ? 9 : Math.min(32, 6 + d * .9);
    pos.x += Math.sin(heading) * v * dt; pos.y += Math.cos(heading) * v * dt;
    let suelo = groundY(pos.x, pos.y); for (let k = 1; k <= 4; k++) suelo = Math.max(suelo, groundY(pos.x + Math.sin(heading) * k * 12, pos.y + Math.cos(heading) * k * 12));
    const llegando = !vuelo.otro && d < 30 && vuelo.t > 2;
    const meta = llegando ? groundY(pos.x, pos.y) + Math.max(0, d - 3) * .55 : suelo + 22;
    vuelo.y += (meta - vuelo.y) * Math.min(1, dt * (vuelo.fase === 'sube' ? 1.1 : 1.6));
    if (vuelo.t > 2.2) vuelo.fase = 'crucero';
    if (vuelo.otro && vuelo.t > 3.2) {
      vuelo.pausa = true; const k = vuelo.dest.terr;
      travel(k).then(() => {
        modalOpen = true; vuelo.otro = false; vuelo.t = 2.3; const [ax, az] = destinoVuelo();
        const R = (cur.C?.RUTA || cur.P?.RUTA3), L = R ? (cur.C || cur.P).locate(ax, az) : null;
        const back = L ? [R.x[Math.max(0, L.i - 220)], R.z[Math.max(0, L.i - 220)]] : [GATE.x - 5, 0];
        pos.set(back[0], back[1]); heading = Math.atan2(ax - back[0], az - back[1]); vuelo.y = groundY(pos.x, pos.y) + 24;
        me.root.add(vuelo.ala); vuelo.pausa = false;
      });
      return;
    }
    if (llegando && d < 2.5) aterrizar();
  }
  function aterrizar() {
    const [lx, lz] = cerca(pos.x, pos.y, 16); pos.set(lx, lz);
    me.root.remove(vuelo.ala); me.body.rotation.x = 0; me.body.position.y = 0; const n = vuelo.dest.nombre; vuelo = null; modalOpen = false;
    S.pos = [pos.x, pos.y]; save(); toast(`Aterrizaste en ${n}`, 2400);
  }
  // ---------- la chiva del cañón: viajes entre paraderos conocidos, con boletos ----------
  function menuChiva(p) {
    const conocidos = RET.datos().paradas || [], n = RET.boletos();
    const ops = cur.paraderos.filter(x => x.id !== p.id && conocidos.includes(x.id));
    if (!n) { modal(`<p class="eyebrow">Paradero de ${esc(p.nombre)}</p><h2>La chiva del cañón</h2><p>Cada viaje cuesta <b>1 boleto</b>. Los boletos se ganan resolviendo un reto <b>perfecto</b> (en nivel 2 y con el argumento completo) y superando las misiones de un territorio.</p><p class="note">Todavía no tienes boletos: ¡a caminar el cañón!</p>`, [{ t: 'Entendido', primary: true }]); return; }
    if (!ops.length) { modal(`<p class="eyebrow">Paradero de ${esc(p.nombre)}</p><h2>La chiva del cañón</h2><p>La chiva solo te lleva a paraderos que ya conoces. Camina hasta otro pueblo del cañón y vuelve cuando quieras.</p>`, [{ t: 'Entendido', primary: true }]); return; }
    modal(`<p class="eyebrow">Paradero de ${esc(p.nombre)} · tienes ${n} ${n === 1 ? 'boleto' : 'boletos'}</p><h2>¿A dónde te lleva la chiva?</h2><p>Cada viaje cuesta 1 boleto.</p>`,
      ops.map(x => ({ t: x.nombre, primary: true, fn: () => { closeModal(); tomarChiva(p, x); } })).concat([{ t: 'Seguir caminando' }]));
  }
  function tomarChiva(desde, hasta) {
    RET.boletos(-1); modalOpen = true; keys.clear(); path = null; me.root.visible = false; desde.chiva.visible = false;
    const m = chiva(); cur.scene.add(m);
    viaje = { i: desde.i + 8, fin: hasta.i + 8, m, desde, hasta };
    snd.campana(); toast(`¡Súbase que hay puesto! Rumbo a ${hasta.nombre}`, 2600);
  }
  function moverChiva(dt) {
    const C = cur.C, R = C.RUTA, sg = Math.sign(viaje.fin - viaje.i);
    viaje.i += sg * Math.min(85 * dt, Math.abs(viaje.fin - viaje.i));
    const i = Math.round(viaje.i), x = R.x[i] + R.nx[i] * 1.9 * sg, z = R.z[i] + R.nz[i] * 1.9 * sg;
    viaje.m.position.set(x, R.y[i] + .05, z); viaje.m.rotation.y = Math.atan2(R.tx[i] * sg, R.tz[i] * sg);
    pos.set(x, z); heading = viaje.m.rotation.y;
    if (Math.abs(viaje.fin - viaje.i) < .5) {
      cur.scene.remove(viaje.m); viaje.desde.chiva.visible = true; me.root.visible = true;
      pos.set(viaje.hasta.x, viaje.hasta.z); const n = viaje.hasta.nombre; viaje = null; modalOpen = false; save();
      toast(`La chiva te dejó en ${n}`, 2400);
    }
  }
  // perros: cada uno regala una máxima de lectura crítica
  function saludarPerro(d) {
    d.follow = 0; d.wait = 5; d.target = null; snd.ctx && snd.ladrido(d.pos.x, d.pos.y, { x: camera.position.x, z: camera.position.z, yaw: cam.yaw });
    const vistas = RET.datos().maximas, libres = MAXIMAS.map((_, i) => i).filter(i => !vistas.includes(i));
    const i = libres.length ? libres[Math.floor(Math.random() * libres.length)] : Math.floor(Math.random() * MAXIMAS.length);
    const nueva = RET.maxima(i);
    retoUI.aviso({ nombre: 'Un perro del camino', color: '#8a5a2b', paso: nueva ? `Cuaderno de máximas · ${RET.datos().maximas.length} de ${MAXIMAS.length}` : 'Ya la tenías en tu cuaderno', titulo: 'El perro te mira y parece decirte:', texto: MAXIMAS[i], botones: [{ t: 'Guau', pri: true, v: 'ok' }] }).then(() => retoUI.cerrar(), () => { });
  }
  // binóculos: ver el pájaro que canta y anotarlo en la libreta
  function mirarAve(src) {
    aveAct = null;
    const lista = AVES[cur.id], [nombre, dato] = lista[src.k % lista.length];
    const r = RET.ave(nombre); updateSemillas();
    retoUI.aviso({ nombre: 'Binóculos', color: '#2a9d8f', paso: `Libreta de aves · ${RET.datos().aves.length} de 9`, ok: true, titulo: nombre, texto: dato + (r.nueva ? ' Anotado en tu libreta.' : ' Ya estaba en tu libreta.') + (r.nuevas ? ` Ganaste ${r.nuevas} semilla de frailejón por completar tres aves.` : ''), botones: [{ t: 'Seguir', pri: true, v: 'ok' }] }).then(() => retoUI.cerrar(), () => { });
  }
  // neumático: bajar por el Combeima hasta Llanitos
  let rio = null, aveT = 12, aveAct = null;
  // río Combeima (T2) o quebrada de El Rancho (T3): ruta, cauce y punto de llegada
  function rioCfg() {
    if (cur.id === 2) { const C = cur.C; return { R: C.RUTA, loc: C.locate, sAt: C.RIVER_S, yOff: .85, fin: C.GATES2.back.i + 12, llegada: C.GATES2.back.i + 14, sLleg: 1.5, nombre: 'la entrada del cañón, cerca de Llanitos', min: C.GATES2.back.i + 40, cerca: L => L.s < -5.5 }; }
    if (cur.id === 3) { const P = cur.P, i0 = P.locate(P.SPAWN3.x, P.SPAWN3.z).i; return { R: P.RUTA3, loc: P.locate, sAt: () => P.STREAM_S, yOff: .35, fin: i0 + 10, llegada: i0 + 12, sLleg: .8, nombre: 'El Rancho', min: i0 + 40, cerca: L => Math.abs(L.s - P.STREAM_S) < 4.5 && P.RUTA3.x[L.i] < 300 }; }
    return null;
  }
  function bajarRio() {
    const K = rioCfg(), L = K.loc(pos.x, pos.y);
    rio = { K, i: L.i, fin: K.fin, tubo: new THREE.Mesh(new THREE.TorusGeometry(.55, .22, 10, 20), new THREE.MeshLambertMaterial({ color: '#1b1b1b' })) };
    rio.tubo.rotation.x = Math.PI / 2; rio.tubo.position.y = .3; me.root.add(rio.tubo);
    modalOpen = true; keys.clear(); path = null; dest.visible = false; toast(cur.id === 2 ? '¡Al agua! El río Combeima te lleva cañón abajo' : '¡Al agua! La quebrada te lleva hasta El Rancho', 2600);
  }
  function moverRio(dt) {
    if (!rio.K || rio.K.R !== rioCfg()?.R) { me.root.remove(rio.tubo); rio = null; return; }
    const K = rio.K, R = K.R, step = 95 * dt;   // muestras de la vía por segundo (unos 8 s de bajada)
    rio.i = Math.max(rio.fin, rio.i - step);
    const i = Math.round(rio.i), sr = K.sAt(i), x = R.x[i] + R.nx[i] * sr, z = R.z[i] + R.nz[i] * sr;
    pos.set(x, z); heading = Math.atan2(-R.tx[i], -R.tz[i]); if (performance.now() - cam.lastDrag > 1500) cam.yaw = lerpAng(cam.yaw, heading, dt * 2);
    const P = me.parts; P.legL.rotation.x = P.legR.rotation.x = -1.4; P.armL.rotation.x = P.armR.rotation.x = -.4; me.body.position.y = .25 + Math.sin(performance.now() / 300) * .04;
    if (rio.i <= rio.fin) {
      me.root.remove(rio.tubo); rio = null; modalOpen = false;
      const k = K.llegada; pos.set(R.x[k] + R.nx[k] * K.sLleg, R.z[k] + R.nz[k] * K.sLleg); heading = Math.atan2(R.tx[k], R.tz[k]); cam.yaw = heading;
      limpiarBarro(); rebuildAvatar(); toast(`Llegaste a ${K.nombre}. El agua te dejó limpio.`, 2600);
    }
  }
  $('bMap').onclick = openMap; $('mini').onclick = openMap;
  $('prompt').onclick = interact;
  $('mclose').onclick = () => { elegirVuelo = false; closeMap(); };
  function help() {
    modal(`<p class="eyebrow">Cómo moverte</p><h2>Recorre los tres territorios</h2>
      <ul><li><b>Celular:</b> toca el suelo para caminar; arrastra para girar la vista; pellizca para acercar.</li>
      <li><b>Computador:</b> flechas o W A S D para caminar, Mayús para correr, arrastra con el mouse para girar y usa la rueda para acercar.</li>
      <li>Sigue la <b>flecha amarilla</b> y el haz de luz: marcan la siguiente misión. Toca el mapa para ver toda la zona y elegir a dónde ir.</li>
      <li>Busca las <b>placas moradas</b> (i): cuentan la historia de cada lugar.</li>
      <li>Entre misión y misión hay <b>retos escondidos</b> (cada uno se abre al superar la misión anterior): en la ciudad, Tomás espera el semáforo en la carrera 4, una inspectora investiga en el Panóptico y un voceador necesita ayuda en la Plaza de Bolívar; en el cañón, busca una cinta roja en un árbol entre Llanitos y Pastales, la cartelera de Villa Restrepo y el puente de Juntas; en la montaña, el refugio de La Cueva, la Peña del Eco y una guardaparques cerca del glaciar. Saluda a los perros y a los gatos: también tienen algo para ti. Los retos dan <b>semillas de frailejón</b> para la mochila y no cambian tus resultados.</li></ul>
      <p>Calidad actual: <b>${S.quality === 'alta' ? 'alta (sombras y más detalle)' : 'ligera (para celulares y equipos modestos)'}</b>.</p>
      <p class="note">Los lugares están simplificados: respetan el orden de calles, carreras y poblados y la ubicación de los sitios, pero las fachadas y el relieve son representaciones. La música es un bambuco instrumental original para tiple, bandola y guitarra, creado para este juego. Las distancias y alturas están comprimidas: la ruta real al Nevado toma varios días de caminata.</p>`,
      [{ t: 'A caminar', primary: true }, { t: S.quality === 'alta' ? 'Usar calidad ligera' : 'Usar calidad alta', fn: setQ }, { t: 'Reiniciar el recorrido', fn: () => { reset(); closeModal(); } }]);
  }

  // ---------- mapas ----------
  function mapT1() {
    const MS = 2, b = BOUNDS, W = (b.x1 - b.x0) * MS, H = (b.z1 - b.z0) * MS;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const mx = x => (x - b.x0) * MS, mz = z => (z - b.z0) * MS;
    const g = c.getContext('2d');
    g.fillStyle = '#a9c48e'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f7f4ee'; for (const s of MAPDATA.streets) g.fillRect(mx(s.x0), mz(s.z0), (s.x1 - s.x0) * MS, (s.z1 - s.z0) * MS);
    g.fillStyle = '#f0e2a0'; const c10 = MAPDATA.streets.find(s => s.main); g.fillRect(mx(c10.x0), mz(c10.z0), (c10.x1 - c10.x0) * MS, (c10.z1 - c10.z0) * MS);
    for (const bl of MAPDATA.blocks) { g.fillStyle = bl.type === 'parque' ? '#8fbf6a' : bl.type === 'musica' || bl.type === 'plaza' ? '#e6dccb' : bl.type === 'panoptico' ? '#d7c9a4' : '#e2d3bd'; g.fillRect(mx(bl.x0), mz(bl.z0), (bl.x1 - bl.x0) * MS, (bl.z1 - bl.z0) * MS); }
    for (const p of MAPDATA.parks) { g.fillStyle = p.plaza ? '#e9dfcd' : '#8fbf6a'; g.fillRect(mx(p.x0), mz(p.z0), (p.x1 - p.x0) * MS, (p.z1 - p.z0) * MS); }
    g.fillStyle = '#6fb7d6'; for (const w of MAPDATA.water) g.fillRect(mx(w.x0), mz(w.z0), (w.x1 - w.x0) * MS, (w.z1 - w.z0) * MS);
    g.fillStyle = '#5A1745'; g.font = 'bold 15px Quicksand, sans-serif'; g.textAlign = 'center';
    for (const p of MAPDATA.pois) g.fillText(p.t, mx(p.x), mz(p.z) + 5);
    g.fillStyle = '#6b6b6b'; g.font = '600 13px Atkinson Hyperlegible, sans-serif';
    for (let n = 1; n <= 9; n++) { g.save(); g.translate(mx(cx(n)) + 4, mz(cz(12)) + 70); g.rotate(-Math.PI / 2); g.fillText('Cra ' + n, 0, 0); g.restore(); }
    for (let m = 8; m <= 12; m++) g.fillText('Cl ' + m, mx(-366), mz(cz(m)) + 5);
    return { c, MS, b, titulo: 'Centro de Ibagué · calle 10', nota: 'Trazado simplificado del damero entre las carreras 1 y 9 y las calles 8 y 12.' };
  }
  function mapT2(C) {
    const MS = 1, b = C.CB, W = (b.x1 - b.x0) * MS, H = (b.z1 - b.z0) * MS;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = b.x0 + i / MS, z = b.z0 + j / MS, L = C.locate(x, z), sr = C.RIVER_S(L.i), y = C.sueloCanon(x, z);
      let r, gg, bb;
      if (Math.abs(L.s) < 3.7 && L.i > 2 && L.i < C.RUTA.x.length - 3) { r = 247; gg = 240; bb = 214; }
      else if (Math.abs(L.s - sr) < 3.4) { r = 90; gg = 165; bb = 205; }
      else if (L.s > -9.5 && L.s < 16.5) { r = 170; gg = 200; bb = 130; }
      else { const k = Math.max(0, Math.min(1, (y - L.e) / 80)); r = 96 + k * 60; gg = 140 + k * 30; bb = 80 + k * 60; }
      const o = (j * W + i) * 4; img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = bb; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    if (C.MAP2.bridge) { g.strokeStyle = '#8a6440'; g.lineWidth = 2; g.beginPath(); g.moveTo(C.MAP2.bridge[0][0] - b.x0, C.MAP2.bridge[0][1] - b.z0); g.lineTo(C.MAP2.bridge[1][0] - b.x0, C.MAP2.bridge[1][1] - b.z0); g.stroke(); }
    g.fillStyle = '#5A1745'; g.font = 'bold 13px Quicksand, sans-serif'; g.textAlign = 'center';
    for (const L of C.MAP2.labels) g.fillText(L.t, (L.x - b.x0) * MS, (L.z - b.z0) * MS);
    g.fillStyle = '#2f6f8f'; g.font = 'italic 600 12px Atkinson Hyperlegible, sans-serif';
    const k = 300, sr = C.RIVER_S(k); g.fillText('Río Combeima', (C.RUTA.x[k] + C.RUTA.nx[k] * (sr - 9) - b.x0) * MS, (C.RUTA.z[k] + C.RUTA.nz[k] * (sr - 9) - b.z0) * MS);
    return { c, MS, b, titulo: 'Cañón del Combeima', nota: 'Recorrido comprimido de la vía que sube desde Ibagué junto al río Combeima, con sus poblados.' };
  }
  const mini = $('mini'), mg = mini.getContext('2d');
  function drawMarkers(g, toX, toZ, k) {
    const n = nextIdx();
    cur.stations.forEach(s => { const i = s.id - 1; g.beginPath(); g.arc(toX(s.x), toZ(s.z), 8 * k, 0, 7); g.fillStyle = S.done[i] ? '#584C9A' : i === n ? '#E8E017' : '#ffffff'; g.fill(); g.lineWidth = 2 * k; g.strokeStyle = '#5A1745'; g.stroke(); g.fillStyle = S.done[i] ? '#fff' : '#3b0f2e'; g.font = `bold ${11 * k}px Quicksand, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(S.done[i] ? '✓' : s.id, toX(s.x), toZ(s.z) + .5); });
    for (const gt of cur.gates) { g.beginPath(); g.arc(toX(gt.x), toZ(gt.z), 7 * k, 0, 7); g.fillStyle = gt.kind === 'back' ? '#ffffff' : gt.need.every(i => S.done[i]) ? '#E8E017' : '#c9c3d6'; g.fill(); g.lineWidth = 2 * k; g.strokeStyle = '#5A1745'; g.stroke(); }
    for (const R of cur.retos || []) {
      if (!(RET.tiene('brujula') || R.fase() !== 'inicio') || (R.abierto && !R.abierto())) continue;
      const c = R.centro, hecho = R.fase() === 'hecho', col = R.marca === 'G' ? '#e08a3c' : '#2a9d8f';
      g.save(); g.translate(toX(c.x), toZ(c.z)); g.rotate(Math.PI / 4); g.fillStyle = hecho ? col : '#ffffff'; g.fillRect(-6 * k, -6 * k, 12 * k, 12 * k); g.lineWidth = 2 * k; g.strokeStyle = col; g.strokeRect(-6 * k, -6 * k, 12 * k, 12 * k); g.restore();
      g.fillStyle = hecho ? '#fff' : col; g.font = `bold ${10 * k}px Quicksand, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(R.marca, toX(c.x), toZ(c.z) + .5);
    }
    if (path?.length) { g.setLineDash([5 * k, 4 * k]); g.strokeStyle = '#584C9A'; g.lineWidth = 2.5 * k; g.beginPath(); g.moveTo(toX(pos.x), toZ(pos.y)); path.forEach(p => g.lineTo(toX(p[0]), toZ(p[1]))); g.stroke(); g.setLineDash([]); }
    g.save(); g.translate(toX(pos.x), toZ(pos.y)); g.rotate(-heading + Math.PI); g.beginPath(); g.moveTo(0, -10 * k); g.lineTo(7 * k, 7 * k); g.lineTo(0, 3 * k); g.lineTo(-7 * k, 7 * k); g.closePath(); g.fillStyle = '#e4572e'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2 * k; g.stroke(); g.restore();
  }
  function drawMini() {
    const M = cur.map, w = mini.width, h = mini.height, sc = .9 * w / 170;  // px de pantalla por metro
    mg.fillStyle = '#a9c48e'; mg.fillRect(0, 0, w, h);
    const ox = w / 2 - (pos.x - M.b.x0) * sc, oz = h / 2 - (pos.y - M.b.z0) * sc;
    mg.save(); mg.translate(ox, oz); mg.scale(sc / M.MS, sc / M.MS); mg.drawImage(M.c, 0, 0); mg.restore();
    drawMarkers(mg, x => ox + (x - M.b.x0) * sc, z => oz + (z - M.b.z0) * sc, w / 170);
  }
  const big = $('big'), bg = big.getContext('2d');
  let bigT = null;
  function openMap() {
    if (!cur) return;
    $('mapa').hidden = false; modalOpen = true; keys.clear();
    $('mtitle').textContent = cur.map.titulo; $('mnote').textContent = 'Toca cualquier punto del mapa para caminar hasta allá. ' + cur.map.nota;
    const r = big.getBoundingClientRect(); big.width = r.width * devicePixelRatio; big.height = r.height * devicePixelRatio;
    const M = cur.map, mw = (M.b.x1 - M.b.x0), mh = (M.b.z1 - M.b.z0);
    const sc = Math.min(big.width / mw, big.height / mh), ox = (big.width - mw * sc) / 2, oz = (big.height - mh * sc) / 2;
    bigT = { sc, ox, oz };
    bg.fillStyle = '#a9c48e'; bg.fillRect(0, 0, big.width, big.height);
    bg.drawImage(M.c, ox, oz, mw * sc, mh * sc);
    drawMarkers(bg, x => ox + (x - M.b.x0) * sc, z => oz + (z - M.b.z0) * sc, devicePixelRatio * Math.max(1, sc * 1.2));
  }
  function closeMap() { $('mapa').hidden = true; modalOpen = false; }
  big.addEventListener('click', e => {
    const r = big.getBoundingClientRect(), px = (e.clientX - r.left) * devicePixelRatio, py = (e.clientY - r.top) * devicePixelRatio;
    const M = cur.map, x = (px - bigT.ox) / bigT.sc + M.b.x0, z = (py - bigT.oz) / bigT.sc + M.b.z0;
    closeMap(); if (elegirVuelo) { elegirVuelo = false; volar({ terr: cur.id, x, z, nombre: 'el punto que elegiste' }); return; } goTo(x, z);
  });

  // ---------- creador de avatar ----------
  function creator() {
    const rows = [
      ['figura', 'Figura', OPCIONES.figura, 'chip'], ['piel', 'Tono de piel', OPCIONES.piel, 'sw'], ['pelo', 'Peinado', OPCIONES.pelo, 'chip'],
      ['colorPelo', 'Color de pelo', OPCIONES.colorPelo, 'sw'], ['camiseta', 'Camiseta', OPCIONES.camiseta, 'sw'], ['estampado', 'Dibujo de la camiseta', OPCIONES.estampado, 'chip'],
      ['pantalon', 'Abajo', OPCIONES.pantalon, 'chip'], ['zapatos', 'Zapatos', OPCIONES.zapatos, 'sw'],
      ['cabeza', 'En la cabeza', OPCIONES.cabeza, 'chip'], ['cara', 'En la cara', OPCIONES.cara, 'chip'], ['espalda', 'En la espalda', OPCIONES.espalda, 'chip'],
    ];
    $('opts').innerHTML = rows.map(([k, label, list, kind]) => `<fieldset><legend>${label}</legend><div class="row">${list.map(v => {
      const val = Array.isArray(v) ? v[0] : v, txt = Array.isArray(v) ? v[1] : '', item = Array.isArray(v) ? v[2] : '', bloq = item && !RET.tiene(item);
      return kind === 'sw' ? `<button class="sw" data-k="${k}" data-v="${val}" style="--c:${val}" aria-label="${label} ${val}" aria-pressed="${S.av[k] === val}"></button>` : `<button class="opt ${bloq ? 'lock' : ''}" data-k="${k}" data-v="${val}" aria-pressed="${S.av[k] === val}" ${bloq ? 'disabled title="Se consigue con semillas de frailejón en la mochila"' : ''}>${txt}${bloq ? ' · tienda' : ''}</button>`;
    }).join('')}</div></fieldset>`).join('') + `<p class="hint">Los objetos marcados «tienda» se cambian por semillas de frailejón, que se ganan en los retos del camino.</p>`;
    $('opts').querySelectorAll('button').forEach(b => b.onclick = () => {
      S.av[b.dataset.k] = b.dataset.v;
      if (b.dataset.k === 'figura') { S.av.pelo = b.dataset.v === 'mujer' ? 'largo' : 'corto'; S.av.pantalon = 'jean'; }
      creator(); rebuildAvatar(); save();
    });
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  $('rand').onclick = () => {
    const a = avatarAleatorio(); a.camiseta = pick(OPCIONES.camiseta); a.estampado = pick(OPCIONES.estampado)[0]; a.figura = S.av.figura;
    if (a.cabeza === 'sombrero' && !RET.tiene('sombrero')) a.cabeza = 'ninguno';
    S.av = normalizarAvatar(a); creator(); rebuildAvatar(); save();
  };
  $('go').onclick = () => {
    camera.clearViewOffset(); $('start').hidden = true; $('hud').hidden = false; started = true; intro = 1; S.started = true; save();
    snd.start(); updateHUD();
    toast(mobile ? 'Toca el suelo para caminar · arrastra para girar' : 'Flechas o W A S D para caminar · arrastra para girar', 4200);
  };

  // postura sobre la bicicleta o la patineta
  function postura(p, fase, moving, t) {
    const P = p.parts;
    if (p.monta === 'bici') {
      const a = moving ? fase * .8 : 0;
      P.legL.rotation.x = -1.0 + Math.sin(a) * .45; P.legR.rotation.x = -1.0 - Math.sin(a) * .45;
      P.armL.rotation.x = P.armR.rotation.x = -1.05; p.body.position.y = .12; p.body.rotation.x = .18;
    } else {
      P.legL.rotation.x = .12; P.legR.rotation.x = -.12; P.armL.rotation.x = P.armR.rotation.x = 0;
      P.armL.rotation.z = .35; P.armR.rotation.z = -.35;
      p.body.position.y = .14 + (moving && !reduce ? Math.sin(t * 9) * .015 : 0); p.body.rotation.y = .5;
    }
  }
  // ---------- bucle ----------
  const clock = new THREE.Clock(); let t = 0, stepPhase = 0, lastStep = 0, miniT = 0, saveT = 0;
  const tgt = new THREE.Vector3(), cpos = new THREE.Vector3();
  function frame() {
    requestAnimationFrame(frame);
    if (!cur) return;
    const dt = Math.min(clock.getDelta(), .05); t += dt;
    let vx = 0, vz = 0; const running = run || keys.has('shift');
    if (started && !modalOpen) {
      const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
      const r = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      if (f || r) { const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw); vx = fx * f - fz * r; vz = fz * f + fx * r; }
      else if (path) {
        const p = path[0], dx = p[0] - pos.x, dz = p[1] - pos.y, d = Math.hypot(dx, dz);
        if (d < .45) { path.shift(); if (!path.length) { path = null; dest.visible = false; } }
        else { vx = dx / d; vz = dz / d; }
      }
    }
    if (rio) moverRio(dt);
    if (vuelo && !vuelo.pausa) moverVuelo(dt);
    if (viaje) moverChiva(dt);
    const sp = (running ? 9.5 : 5.2) * (me.monta === 'bici' ? 1.6 : me.monta === 'patineta' ? 1.35 : 1), mag = Math.hypot(vx, vz);
    let moving = false;
    if (mag > 0) {
      vx /= mag; vz /= mag;
      const nx = pos.x + vx * sp * dt, nz = pos.y + vz * sp * dt;
      const ok = (x, z) => isWalk(x + .3, z) && isWalk(x - .3, z) && isWalk(x, z + .3) && isWalk(x, z - .3);
      if (ok(nx, nz)) pos.set(nx, nz), moving = true;
      else if (ok(nx, pos.y)) pos.x = nx, moving = true;
      else if (ok(pos.x, nz)) pos.y = nz, moving = true;
      else if (path) { const L = path[path.length - 1]; goTo(L[0], L[1]); }
      if (moving) heading = lerpAng(heading, Math.atan2(vx, vz), Math.min(1, dt * 12));
    }
    stepPhase += moving ? dt * (running ? 11 : 8.4) : 0;
    if (rio || vuelo || viaje) { }
    else if (me.monta) postura(me, stepPhase, moving, t);
    else marcha(me, stepPhase, moving ? (running ? 1.25 : 1) : 0);
    if (moving && !me.monta && Math.floor(stepPhase / Math.PI) !== lastStep) { lastStep = Math.floor(stepPhase / Math.PI); snd.paso(running); }
    const gy = groundY(pos.x, pos.y);
    me.root.position.set(pos.x, gy + (rio ? rio.K.yOff : 0), pos.y); me.root.rotation.y = heading;
    if (vuelo) me.root.position.y = vuelo.y;
    // cámara
    if (!started) {
      const a = t * .35 + heading, small = innerWidth <= 760, R = small ? 3.3 : 3.6;
      cpos.set(pos.x + Math.sin(a) * R, gy + 1.55, pos.y + Math.cos(a) * R);
      tgt.set(pos.x, gy + 1.0, pos.y);
      camera.position.copy(cpos); camera.lookAt(tgt);
      const w = innerWidth, h = innerHeight;
      if (small) camera.setViewOffset(w, h, 0, h * .31, w, h); else camera.setViewOffset(w, h, -Math.min(440, w * .45) / 2, 0, w, h);
    } else if (vuelo || viaje) {
      // vista aérea casi cenital durante el vuelo; detrás y arriba de la chiva durante el viaje
      const yy = vuelo ? vuelo.y : gy;
      tgt.set(pos.x, yy + 1, pos.y);
      cpos.set(pos.x - Math.sin(heading) * (vuelo ? 15 : 13), yy + (vuelo ? 30 : 8), pos.y - Math.cos(heading) * (vuelo ? 15 : 13));
      camera.position.lerp(cpos, Math.min(1, dt * 2.5)); camera.lookAt(tgt);
    } else {
      if (moving && path && performance.now() - cam.lastDrag > 2500 && !reduce) cam.yaw = lerpAng(cam.yaw, heading, dt * .9);
      tgt.set(pos.x, gy + 1.45, pos.y);
      const cp = Math.cos(cam.pitch), sp2 = Math.sin(cam.pitch);
      let d = cam.dist;
      for (let s = 1; s < cam.dist; s += .5) {
        const x = pos.x - Math.sin(cam.yaw) * cp * s, z = pos.y - Math.cos(cam.yaw) * cp * s, y = gy + 1.45 + sp2 * s;
        const hh = heightAt(x, z); if (hh > gy + 3.2 && hh > y - .4) { d = Math.max(2.2, s - .8); break; }
      }
      cam.cur += (d - cam.cur) * Math.min(1, dt * (d < cam.cur ? 14 : 3));
      if (intro > 0) intro = Math.max(0, intro - dt * .9);
      const dd = cam.cur + intro * 10;
      cpos.set(pos.x - Math.sin(cam.yaw) * cp * dd, gy + 1.45 + sp2 * dd + intro * 6, pos.y - Math.cos(cam.yaw) * cp * dd);
      cpos.y = Math.max(cpos.y, groundY(cpos.x, cpos.z) + .8);
      camera.position.lerp(cpos, intro > 0 ? .08 : Math.min(1, dt * 12)); camera.lookAt(tgt);
    }
    cur.sun.position.set(pos.x + 60, gy + 95, pos.y + 35); cur.sun.target.position.set(pos.x, gy, pos.y);
    // estaciones y guía
    const n = nextIdx(), o = objective();
    cur.stations.forEach((s, i) => { s.owl.position.y = 2.3 + Math.sin(t * 2 + i) * .15; s.ring.scale.setScalar(1 + (s.id - 1 === n ? Math.sin(t * 3) * .06 : 0)); });
    const gdx = o.tx - pos.x, gdz = o.tz - pos.y, gd = Math.hypot(gdx, gdz);
    arrow.visible = started && gd > 6; arrow.position.set(pos.x + gdx / gd * 1.5, gy + .1, pos.y + gdz / gd * 1.5); arrow.rotation.z = Math.atan2(gdx, gdz) + Math.PI;
    if (started) $('obj').textContent = `${o.txt} · ${Math.round(gd)} m`;
    dest.material.opacity = .6 + .3 * Math.sin(t * 6);
    // cercanía
    near = null;
    for (const s of cur.stations) if (Math.hypot(s.x - pos.x, s.z - pos.y) < 2.6) near = { kind: 'station', ref: s };
    if (!near) for (const p of cur.plaques) if (Math.hypot(p.x - pos.x, p.z - pos.y) < 2.4) near = { kind: 'plaque', ref: p };
    if (!near) for (const g of cur.gates) if (g.near(pos)) near = { kind: 'gate', ref: g };
    const jug = { x: pos.x, z: pos.y };
    for (const R of cur.retos || []) {
      if (!near) for (const p of R.puntos()) if (Math.hypot(p.x - pos.x, p.z - pos.y) < p.r && R.etiqueta(p)) { near = { kind: 'reto', ref: p, R }; break; }
      if (Math.hypot(R.centro.x - pos.x, R.centro.z - pos.y) < 120) R.update(dt, t, jug, S.av.cara === 'lector' ? 18 : 8);
    }
    if (!near) for (const d of cur.dogs) if (d.g.visible && Math.hypot(d.pos.x - pos.x, d.pos.y - pos.y) < 1.9) { near = { kind: 'perro', ref: d }; break; }
    // binóculos: de vez en cuando canta un pájaro cerca y hay unos segundos para mirarlo
    if (RET.tiene('binoculos') && started && !modalOpen) {
      aveT -= dt;
      if (aveT <= 0) {
        aveT = 22 + Math.random() * 20; const B = cur.sounds(pos).birds || [];
        let k = -1, dm = 45; B.forEach((b, i) => { const d = Math.hypot(b[0] - pos.x, b[1] - pos.y); if (d < dm) { dm = d; k = i; } });
        if (k >= 0) { aveAct = { k, hasta: t + 9 }; snd.ctx && snd.chirp?.(B[k][0], B[k][1], { x: camera.position.x, z: camera.position.z, yaw: cam.yaw }); toast('Se oye un pájaro cerca: ¡mira con los binóculos!', 2600); }
      }
    }
    if (aveAct && t > aveAct.hasta) aveAct = null;
    if (!near && aveAct) near = { kind: 'ave', ref: { k: aveAct.k } };
    if (cur.id === 2 && !rio) { const L = cur.C.locate(pos.x, pos.y); if (L.s > 30) { const c = cur.C.claroInfo(L.i, L.s, cur.C.RUTA); if (c && c.dr < 1 && c.tr > .45) embarrarme(); } }
    if (me.barro && Date.now() > (S.barroHasta || 0)) limpiarBarro();
    if (!near && cur.despegues) for (const d of cur.despegues) if (Math.hypot(d.x - pos.x, d.z - pos.y) < 3.2) { near = { kind: 'despegue', ref: d }; break; }
    if (cur.paraderos) for (const d of cur.paraderos) { const dd = Math.hypot(d.x - pos.x, d.z - pos.y); if (dd < 30 && !paradasVistas.has(d.id) && (paradasVistas.add(d.id), RET.parada(d.id))) toast(`Conociste el paradero de chiva de ${d.nombre}`, 2600); if (!near && dd < 4) near = { kind: 'paradero', ref: d }; }
    if (!near && (cur.id === 2 || cur.id === 3) && RET.tiene('neumatico') && !rio) { const K = rioCfg(), L = K.loc(pos.x, pos.y); if (K.cerca(L) && L.i > K.min) near = { kind: 'rio' }; }
    const pr = $('prompt');
    if (near && started && !modalOpen) {
      pr.hidden = false;
      const gOpen = near.kind === 'gate' && (near.ref.kind === 'back' || near.ref.need.every(i => S.done[i]));
      pr.textContent = near.kind === 'reto' ? near.R.etiqueta(near.ref) : near.kind === 'perro' ? 'Saludar al perro' : near.kind === 'ave' ? 'Mirar el pájaro con los binóculos' : near.kind === 'rio' ? (cur.id === 2 ? 'Bajar por el río en el neumático' : 'Bajar por la quebrada en el neumático') : near.kind === 'despegue' ? (RET.tiene('aladelta') ? `Volar en ala delta desde ${near.ref.nombre}` : `${near.ref.nombre} · necesitas el ala delta`) : near.kind === 'paradero' ? `Tomar la chiva en ${near.ref.nombre}` : near.kind === 'plaque' ? `Leer la placa: ${near.ref.titulo}` : near.kind === 'gate' ? (near.ref.kind === 'back' ? near.ref.nombre : gOpen ? (near.ref.to === 2 ? 'Subir al Cañón del Combeima' : 'Subir al Nevado del Tolima') : near.ref.nombre) : `Entrar a la misión ${near.ref.id}`;
      const key = near.kind + (near.ref?.id || near.ref?.titulo || near.ref?.kind || '') + (near.kind === 'reto' ? pr.textContent : '');
      if (pr.dataset.k !== key) { pr.dataset.k = key; if (near.kind === 'station') snd.campana(); }
    } else { pr.hidden = true; pr.dataset.k = ''; }
    cur.labels.forEach(s => { const dc = s.position.distanceTo(camera.position); s.visible = s.userData.far || (Math.hypot(s.position.x - pos.x, s.position.z - pos.y) < 170 && dc > 18); });
    cur.plaques.forEach(p => { p.i.position.y = 1.9 + Math.sin(t * 2.4 + p.x) * .08; });
    // vida
    const P = { x: pos.x, z: pos.y }, L = { x: camera.position.x, z: camera.position.z, yaw: cam.yaw };
    moverPeatones(cur.npcs, dt, P);
    moverPerros(cur.dogs, dt, P, t, (x, z) => snd.ctx && snd.ladrido(x, z, L));
    moverPalomas(cur.pal, dt, P, (x, z) => snd.ctx && snd.aleteo(x, z, L), (x, z) => snd.ctx && cur.id === 1 && snd.coo(x, z, L));
    moverAves(cur.sky, t);
    if (cur.herd) moverGanado(cur.herd, dt, P, t, (x, z) => snd.ctx && snd.mugido(x, z, L));
    if (cur.bikes) moverCiclistas(cur.bikes, dt);
    if (cur.condor) moverAves(cur.condor, t * .5);
    if (cur.fog) cur.fog(cur.scene, pos);
    if (celebT > 0) celebT -= dt;
    cur.world.update.forEach(f => f(t));
    const so = cur.sounds(pos); if (celebT > 0 && !so.music) { so.music = [pos.x, pos.y]; so.musicRange = 300; }
    snd.update(dt, { x: pos.x, z: pos.y, yaw: cam.yaw }, so);
    miniT -= dt; if (miniT <= 0 && started) { miniT = .08; drawMini(); }
    saveT -= dt; if (saveT <= 0) { saveT = 1; S.pos = [pos.x, pos.y]; S.yaw = heading; save(); }
    renderer.render(cur.scene, camera);
  }
  // ---------- conexión con la plataforma (misma dirección en GitHub Pages) ----------
  const PLAT = {
    url: '../index.html', ok: false,
    estado() { try { return JSON.parse(localStorage.getItem('sofos2:state') || 'null'); } catch (e) { return null; } },
    codigo() { return this.estado()?.codigo || ''; },
    hechos() { const st = this.estado(); if (!st?.codigo) return null; const r = st.res || {}; return [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => !!r[k]?.completo).concat(!!r.final?.completo); },
  };
  fetch(PLAT.url, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { PLAT.ok = t.includes('codigo_valido') && t.includes('function vMision'); if (PLAT.ok) { sincronizar(false); $('bCode').hidden = false; } }).catch(() => { });
  function sincronizar(avisar) {
    const h = PLAT.hechos(); if (!h) { $('bCode').textContent = 'Entrar con código'; return; }
    $('bCode').textContent = 'Código ' + PLAT.codigo();
    const antes = S.done.slice(); S.done = h; save(); updateHUD();
    premiarTerritorios();
    if (avisar) { const nuevo = h.findIndex((d, k) => d && !antes[k]); if (nuevo >= 0) celebrar(nuevo); }
  }
  let mActual = 0, vigia = null;
  function abrirMision(id) {
    mActual = id;
    const fr = $('pframe'), cod = PLAT.codigo();
    $('ptitle').textContent = id ? `Misión ${id} · ${MISIONES[id].titulo}` : 'Entrar con tu código';
    fr.src = PLAT.url + (cod && id ? '#mision-' + (id === 10 ? 'final' : id) : '#estudiante');
    $('plat').hidden = false; modalOpen = true; keys.clear();
    let pidio = !!cod, visto = false, t0 = Date.now();
    const objetivo = '#mision-' + (id === 10 ? 'final' : id);
    clearInterval(vigia);
    vigia = setInterval(() => {
      let h = '', doc = null; try { h = fr.contentWindow.location.hash; doc = fr.contentDocument; } catch (e) { }
      const c = PLAT.codigo();
      if (!pidio) {
        if (!c || !doc || doc.querySelector('#lf')) return;           // aún en el formulario de ingreso
        pidio = true; t0 = Date.now(); $('bCode').textContent = 'Código ' + c;
        if (!id) { cerrarMision(); return; }
      }
      if (!id) return;
      const enMision = !!(doc && doc.querySelector('#qz, textarea'));
      if (enMision) visto = true;
      // la plataforma puede redibujar su mapa justo después de entrar: insistir hasta ver la misión
      if (!visto && Date.now() - t0 < 10000) { fr.contentWindow.location.hash = h === objetivo ? '#estudiante' : objetivo; return; }
      const hd = PLAT.hechos();
      if (hd && hd[id - 1]) $('pok').hidden = false;
      if (visto && h === '#estudiante') cerrarMision();          // «Volver al mapa» regresa al juego
    }, 300);
  }
  function cerrarMision() { clearInterval(vigia); $('plat').hidden = true; $('pok').hidden = true; $('pframe').src = 'about:blank'; modalOpen = false; sincronizar(true); }
  $('pclose').onclick = cerrarMision; $('pok').onclick = cerrarMision;
  $('bCode').onclick = () => { if (PLAT.codigo()) modal(`<p class="eyebrow">Tu sesión</p><h2>Código ${esc(PLAT.codigo())}</h2><p>Tu avance se toma de la plataforma Sofos: las estaciones se marcan cuando superas allí cada misión.</p>`, [{ t: 'Seguir', primary: true }, { t: 'Cambiar de código', fn: () => { closeModal(); try { const st = PLAT.estado() || {}; localStorage.setItem('sofos2:state', JSON.stringify({ codigo: '', res: {}, demo: false })); } catch (e) { } abrirMision(0); } }]); else abrirMision(0); };
  addEventListener('storage', e => { if (e.key === 'sofos2:state' && $('plat').hidden) sincronizar(true); });

  window.__dbg = { PLAT, SYNC, volar, menuVuelo, menuChiva, tomarChiva, vuelo: () => vuelo, viaje: () => viaje, bajarRio, RET, retoUI, near: () => near, interact, goTo, pos, cam, travel, info: () => renderer.info.render, tp: (x, z, yaw) => { pos.set(x, z); heading = yaw; cam.yaw = yaw; cam.cur = cam.dist; }, openMap, complete, S, cur: () => cur };
  const dpr = Math.min(devicePixelRatio, 2); mini.width = mini.clientWidth * dpr || 170; mini.height = mini.clientHeight * dpr || 170;

  // arranque: construir el territorio guardado
  (async () => {
    T[1] = buildT1();
    if (S.terr === 2) { $('loading').textContent = 'Subiendo al Cañón del Combeima…'; T[2] = await buildT2(); activate(T[2]); }
    else if (S.terr === 3) { $('loading').textContent = 'Subiendo hacia el Nevado del Tolima…'; T[3] = await buildT3(); activate(T[3]); }
    else activate(T[1]);
    creator(); premiarTerritorios();
    $('loading').hidden = true; $('start').hidden = false;
    if ((S.started && saved.started) || S.resume) { S.resume = false; $('go').click(); }
    requestAnimationFrame(frame);
  })().catch(err => { $('loading').hidden = false; $('loading').textContent = 'No se pudo iniciar el mundo 3D: ' + err.message; console.error(err); });
}

// rótulo de texto como sprite
function labelSprite(text, size = 1, bg = '#5A1745', fg = '#fff') {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const fs = 56; g.font = `700 ${fs}px Quicksand, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + 56, h = fs + 34;
  c.width = w; c.height = h; g.font = `700 ${fs}px Quicksand, sans-serif`;
  g.fillStyle = bg; const r = h / 2; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true }));
  s.scale.set(w / h * size, size, 1);
  return s;
}

const start = () => document.fonts.ready.then(() => {
  const h = window.claude?.hot;
  if (h?.ready) h.ready(d => boot(d || {})); else boot(h?.data ?? {});
}).catch(err => { document.getElementById('loading').textContent = 'No se pudo iniciar el mundo 3D: ' + err.message; });
try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('Tu navegador no tiene WebGL activo.'); start(); }
catch (e) { document.getElementById('loading').textContent = e.message; }
