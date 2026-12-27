// Escena 3D del reto «El sendero de las razones»: claro, bifurcación, senderistas y pistas.
// Solo dibuja y anima; no evalúa nada.
import * as THREE from 'three';
import { persona, marcha, sombra, lerpAng } from '../gente.js?v=12';

function texto(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const brillo = texto(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,220,1)'); r.addColorStop(.25, 'rgba(255,240,120,.7)'); r.addColorStop(1, 'rgba(255,240,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const burbuja = texto(96, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(48, 28, 44, 24, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(36, 46); g.lineTo(30, 62); g.lineTo(50, 48); g.fill(); g.fillStyle = '#5A1745'; for (const x of [30, 48, 66]) { g.beginPath(); g.arc(x, 28, 6, 0, 7); g.fill(); } });

export function crearEscenaSendero(scene, C) {
  const P = (u, s, dy = 0) => { const [x, z] = C.claroAt(u, s); return new THREE.Vector3(x, C.sueloCanon(x, z) + dy, z); };
  const madera = new THREE.MeshLambertMaterial({ color: '#7a5a3c' });
  const grupo = new THREE.Group(); scene.add(grupo);
  const objetos = {};

  // señal discreta en la vía: cinta roja amarrada a un árbol en la entrada de la vereda
  {
    const p = P(-9.5, 7.2);
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 3.2, 6), new THREE.MeshLambertMaterial({ color: '#5d4330' })); tronco.position.copy(p).add(new THREE.Vector3(0, 1.6, 0)); grupo.add(tronco);
    const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), new THREE.MeshLambertMaterial({ color: '#3f7a35', flatShading: true })); copa.position.copy(p).add(new THREE.Vector3(0, 4.2, 0)); grupo.add(copa);
    const cinta = new THREE.Mesh(new THREE.TorusGeometry(.24, .04, 4, 12), new THREE.MeshLambertMaterial({ color: '#c0392b' })); cinta.rotation.x = Math.PI / 2; cinta.position.copy(p).add(new THREE.Vector3(0, 1.4, 0)); grupo.add(cinta);
    const cola = new THREE.Mesh(new THREE.PlaneGeometry(.12, .6), new THREE.MeshLambertMaterial({ color: '#c0392b', side: THREE.DoubleSide })); cola.position.copy(p).add(new THREE.Vector3(.25, 1.15, 0)); grupo.add(cola);
    objetos.cola = cola;
  }
  // letrero de la bifurcación
  {
    const p = P(0, 43.4);
    const poste = new THREE.Mesh(new THREE.BoxGeometry(.14, 2.2, .14), madera); poste.position.copy(p).add(new THREE.Vector3(0, 1.1, 0)); grupo.add(poste);
    const tIzq = texto(256, 64, (g, w, h) => { g.fillStyle = '#a07a4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3d22'; g.font = 'bold 34px sans-serif'; g.fillText('◀ CASC', 14, 44); g.fillStyle = 'rgba(160,122,78,.85)'; g.fillRect(132, 12, 46, 40); g.fillStyle = '#5a3d22'; g.font = 'bold 24px sans-serif'; g.fillText('1,2 km', 182, 44); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(80,60,40,${Math.random() * .25})`; g.fillRect(Math.random() * w, Math.random() * h, 20, 2); } });
    const tDer = texto(256, 64, (g, w, h) => { g.fillStyle = '#9b764c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 50; k++) { g.fillStyle = `rgba(80,60,40,${Math.random() * .3})`; g.fillRect(Math.random() * w, Math.random() * h, 24, 2); } g.fillStyle = '#5a3d22'; g.font = 'bold 30px sans-serif'; g.fillText('▶', 210, 44); });
    const ang = Math.atan2(...(() => { const a = P(-1, 43.4), b = P(1, 43.4); return [b.x - a.x, b.z - a.z]; })());
    for (const [tx, off, dy] of [[tIzq, .55, 1.85], [tDer, -.55, 1.45]]) {
      const tabla = new THREE.Mesh(new THREE.BoxGeometry(1.2, .32, .05), [madera, madera, madera, madera, new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx })]);
      const q = P(off, 43.4); tabla.position.set(q.x, p.y + dy, q.z); tabla.rotation.y = ang - Math.PI / 2 + Math.PI / 2; grupo.add(tabla);
    }
    objetos.letrero = p;
  }
  // huellas que van y vuelven por el camino de la derecha
  {
    const geo = new THREE.CircleGeometry(.11, 8); geo.scale(1, 1.8, 1); geo.rotateX(-Math.PI / 2);
    const n = 46, im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#4a3524', transparent: true, opacity: .8, depthWrite: false }), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
    for (let k = 0; k < n; k++) {
      const t = (k % 23) / 23, ida = k < 23, u = -3 - t * 9 + (ida ? .35 : -.35) * ((k % 2) ? 1 : -1) * .6, so = 44 + t * 10;
      const a = P(u, so, .06), b = P(u - .5, so + .5, .06);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(b.x - a.x, b.z - a.z) + (ida ? 0 : Math.PI));
      m.compose(a, q, s); im.setMatrixAt(k, m);
    }
    grupo.add(im); objetos.huellas = P(-5, 46);
  }
  // volante clavado en un tronco a la entrada del claro
  {
    const p = P(-6.5, 25.5);
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(.3, .38, 4, 7), new THREE.MeshLambertMaterial({ color: '#5d4330' })); tronco.position.copy(p).add(new THREE.Vector3(0, 2, 0)); grupo.add(tronco);
    const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), new THREE.MeshLambertMaterial({ color: '#2f6a2e', flatShading: true })); copa.position.copy(p).add(new THREE.Vector3(0, 5, 0)); grupo.add(copa);
    const tv = texto(128, 160, (g, w, h) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.font = 'bold 15px sans-serif'; g.fillText('PASEOS A', 14, 28); g.fillText('CABALLO', 14, 46); g.fillStyle = '#3b2a20'; g.font = '12px sans-serif'; ['a la cascada', 'Salida: camino', 'de la derecha ▶', '', 'Don Efraín', 'Llanitos'].forEach((l, i) => g.fillText(l, 14, 70 + i * 15)); });
    const hoja = new THREE.Mesh(new THREE.PlaneGeometry(.42, .52), new THREE.MeshLambertMaterial({ map: tv, side: THREE.DoubleSide }));
    const hacia = P(-4, 30); const dir = new THREE.Vector3(hacia.x - p.x, 0, hacia.z - p.z).normalize();
    hoja.position.copy(p).add(new THREE.Vector3(dir.x * .4, 1.5, dir.z * .4)); hoja.lookAt(hoja.position.clone().add(dir)); grupo.add(hoja);
    objetos.volante = P(-5.2, 26.5);
  }
  // aviso de la Junta (solo aparece en el nivel 2)
  {
    const p = P(-10.5, 52.5);
    const tv = texto(160, 112, (g, w, h) => { g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.font = 'bold 18px sans-serif'; g.fillText('PRECAUCIÓN', 18, 28); g.fillStyle = '#2b2b2b'; g.font = '14px sans-serif'; g.fillText('Derrumbe en el sendero', 14, 54); g.fillText('Junta de Acción', 14, 76); g.fillText('Comunal · 20', 14, 96); g.fillStyle = '#8a5a2b'; g.fillRect(104, 82, 40, 18); g.fillStyle = 'rgba(70,120,50,.85)'; g.beginPath(); g.ellipse(140, 20, 40, 26, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(10, 100, 30, 20, 0, 0, 7); g.fill(); });
    const placa = new THREE.Group();
    const poste = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.3, .08), new THREE.MeshLambertMaterial({ color: '#5b5e63' })); poste.position.y = .65; placa.add(poste);
    const lam = new THREE.Mesh(new THREE.PlaneGeometry(.7, .49), new THREE.MeshLambertMaterial({ map: tv, side: THREE.DoubleSide })); lam.position.y = 1.35; placa.add(lam);
    placa.position.copy(p); const hacia = P(-6, 47); placa.lookAt(hacia.x, p.y, hacia.z); placa.visible = false;
    grupo.add(placa); objetos.aviso = p; objetos.placa = placa;
  }
  // arbustos que cierran los ramales
  {
    const geo = new THREE.IcosahedronGeometry(1.4, 0), mt = new THREE.MeshLambertMaterial({ color: '#2d5a2e', flatShading: true });
    for (const [u, so] of [[14, 56.5], [11, 58], [16, 54], [-14, 56.5], [-11, 58], [-16, 54]]) { const b = new THREE.Mesh(geo, mt); b.position.copy(P(u, so, .6)); b.scale.set(1.3, 1, 1.3); grupo.add(b); }
  }
  // rayos de luz y luciérnagas (ambientación ligera)
  const motas = [];
  {
    const rayo = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (const [u, so] of [[4, 33], [-5, 38], [1, 29]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 12), rayo); r.position.copy(P(u, so, 6)); r.rotation.set(.35, Math.random() * 3, .2); grupo.add(r); }
    const sm = new THREE.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let k = 0; k < 14; k++) { const sp = new THREE.Sprite(sm); sp.scale.setScalar(.25); const b = P((Math.random() - .5) * 20, 28 + Math.random() * 18, 1 + Math.random() * 2); sp.userData = { b, f: Math.random() * 6 }; grupo.add(sp); motas.push(sp); }
  }
  // destellos sobre las pistas
  const destellos = {};
  for (const id of ['letrero', 'huellas', 'volante', 'aviso']) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false })); sp.scale.setScalar(.9);
    sp.position.copy(objetos[id]).add(new THREE.Vector3(0, id === 'huellas' ? .6 : 2.4, 0)); sp.visible = false; grupo.add(sp); destellos[id] = sp;
  }
  // senderistas
  const julian = persona({ figura: 'hombre', piel: '#b98257', pelo: 'corto', colorPelo: '#1d1512', camiseta: '#e4572e', estampado: 'montana', pantalon: 'caqui', zapatos: '#8a5a2b', cabeza: 'gorra', cara: 'ninguna', espalda: 'morral' });
  const camila = persona({ figura: 'mujer', piel: '#d9a77c', pelo: 'trenzas', colorPelo: '#4a2e1f', camiseta: '#2a9d8f', estampado: 'frailejon', pantalon: 'negro', zapatos: '#2b2b2b', cabeza: 'ninguno', cara: 'ninguna', espalda: 'morral' });
  const casa = { julian: P(-1.6, 39.6), camila: P(1.6, 39.6) };
  // barro: se ve cuando vuelven del camino equivocado
  const barroMat = new THREE.MeshLambertMaterial({ color: '#5b3a1e' }), barros = [];
  for (const p of [julian, camila]) for (const leg of [p.parts.legL, p.parts.legR]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(.098, .26, 4, 10), barroMat); b.position.y = -.6; b.visible = false; leg.add(b); barros.push(b);
    const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), barroMat); s.position.set(.06, -.28, .08); s.visible = false; leg.add(s); barros.push(s);
  }
  const embarrar = v => barros.forEach(b => b.visible = v);
  for (const [p, k] of [[julian, 'julian'], [camila, 'camila']]) { p.root.add(sombra(.45)); p.root.position.copy(casa[k]); grupo.add(p.root); }
  const mirar = () => { julian.root.rotation.y = Math.atan2(casa.camila.x - casa.julian.x, casa.camila.z - casa.julian.z); camila.root.rotation.y = julian.root.rotation.y + Math.PI; };
  mirar();
  const globo = new THREE.Sprite(new THREE.SpriteMaterial({ map: burbuja, transparent: true })); globo.scale.set(.9, .6, 1); grupo.add(globo);
  let anim = null;   // animación de salida por un ramal

  return {
    centro: P(0, 39.6), entrada: P(-6, 8), objetos,
    puntos() {
      return [{ tipo: 'npc', id: 'senderistas', x: (casa.julian.x + casa.camila.x) / 2, z: (casa.julian.z + casa.camila.z) / 2, r: 4.2 },
      ...['letrero', 'huellas', 'volante', 'aviso'].map(id => ({ tipo: 'pista', id, x: objetos[id].x, z: objetos[id].z, r: 2.4 }))];
    },
    mostrarAviso(v = true) { objetos.placa.visible = v; },
    // anima a los senderistas por un camino; si es la derecha, regresan
    caminar(camino) {
      return new Promise(res => {
        if (camino === 'volver') { res(); return; }
        const sgn = camino === 'izq' ? 1 : -1;
        const ruta = [P(sgn * 1, 43), P(sgn * 6, 48.5), P(sgn * 11, 54)];
        anim = { ruta, k: 0, vuelta: camino === 'der', res, t: 0 };
      });
    },
    andando: () => !!anim,
    limpiar() { embarrar(false); },
    reiniciar() { anim = null; julian.root.position.copy(casa.julian); camila.root.position.copy(casa.camila); julian.root.visible = camila.root.visible = true; mirar(); },
    update(dt, t, jugador, fase, alcance, vistos) {
      globo.position.set((casa.julian.x + casa.camila.x) / 2, casa.julian.y + 2.5 + Math.sin(t * 2) * .05, (casa.julian.z + casa.camila.z) / 2);
      globo.visible = !anim && (fase === 'inicio' || fase === 'cerrar');
      // gestos de la discusión
      if (!anim) {
        julian.parts.armR.rotation.x = -.4 - Math.max(0, Math.sin(t * 1.3)) * 1.1; julian.parts.armR.rotation.z = -.3;
        camila.parts.armL.rotation.x = -.5 + Math.sin(t * .9 + 1) * .25; camila.parts.armR.rotation.x = -.5 + Math.sin(t * .9) * .25;
        julian.head.rotation.y = Math.sin(t * .7) * .25; camila.head.rotation.x = Math.sin(t * 1.1) * .08;
        marcha(julian, 0, 0); marcha(camila, 0, 0);
      } else {
        anim.t += dt; const destino = anim.ruta[Math.min(anim.k, anim.ruta.length - 1)];
        for (const [p, off] of [[julian, -.6], [camila, .6]]) {
          const meta = destino.clone().add(new THREE.Vector3(off * 1.2, 0, off * .4));
          const d = new THREE.Vector3().subVectors(meta, p.root.position); d.y = 0; const L = d.length();
          if (L > .15) { d.normalize(); p.root.position.addScaledVector(d, Math.min(L, dt * 2.6)); p.root.rotation.y = lerpAng(p.root.rotation.y, Math.atan2(d.x, d.z), dt * 6); marcha(p, anim.t * 7 + off, 1); }
          p.root.position.y = C.sueloCanon(p.root.position.x, p.root.position.z);
        }
        if (Math.hypot(julian.root.position.x - destino.x + .72, julian.root.position.z - destino.z + .24) < .3) {
          anim.k++;
          if (anim.k >= anim.ruta.length) {
            if (anim.vuelta) { anim.vuelta = false; embarrar(true); anim.ruta = [anim.ruta[1], anim.ruta[0], casa.julian]; anim.k = 0; julian.root.visible = camila.root.visible = false; setTimeout(() => { julian.root.visible = camila.root.visible = true; }, 1800); }
            else { const r = anim.res; anim = null; if (julian.root.position.distanceTo(casa.julian) < 1) { this.reiniciar(); } else { julian.root.visible = camila.root.visible = false; } r(); }
          }
        }
      }
      // destellos discretos: visibles a corta distancia (más lejos con gafas de lector)
      for (const [id, sp] of Object.entries(destellos)) {
        const d = Math.hypot(sp.position.x - jugador.x, sp.position.z - jugador.z);
        const activa = fase === 'investigar' && !vistos.includes(id) && (id !== 'aviso' || objetos.placa.visible);
        sp.visible = activa && d < alcance; sp.material.opacity = .55 + .45 * Math.sin(t * 3 + d);
      }
      objetos.cola.rotation.z = Math.sin(t * 2.2) * .25;
      motas.forEach(sp => { const f = sp.userData.f + t * .6; sp.position.set(sp.userData.b.x + Math.sin(f) * .8, sp.userData.b.y + Math.sin(f * 1.7) * .4, sp.userData.b.z + Math.cos(f * .8) * .8); });
    },
  };
}
