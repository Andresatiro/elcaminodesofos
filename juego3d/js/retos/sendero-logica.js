// Lógica y evaluación del reto «El sendero de las razones».
// Controla el flujo (diálogo → pistas → conclusión justificada), la retroalimentación formativa
// y la adaptatividad. No toca las misiones de la plataforma.
import * as D from './sendero-datos.js?v=12';

const minus = t => t[0].toLowerCase() + t.slice(1);
const ID = 'sendero';
const nuevoProgreso = () => ({ fase: 'inicio', vistas: [], erroresPista: 0, confusiones: 0, apoyoVisto: false, erroresCierre: 0, erroresPremisas: 0, refuerzo: false, ayudasCierre: 0 });

export function crearReto({ ui, estado, escena, toast, celebrar, sonido }) {
  let G = nuevoProgreso();
  // si había un intento a medias, retomarlo
  const r0 = estado.reto(ID);
  if (r0?.actual?.progreso) G = Object.assign(nuevoProgreso(), r0.actual.progreso);
  else if (r0?.completado) G.fase = 'hecho';
  if (G.nivel2) escena.mostrarAviso(true);
  const guardar = () => estado.guardar(ID, G);
  const ev = (tipo, info) => estado.evento(ID, tipo, info);
  const P = D.PERSONAJES;
  const pasoTxt = () => ({ inicio: 'Reto 1 · El sendero de las razones', investigar: `Pistas revisadas: ${G.vistas.length} de ${pistasNecesarias().length}`, cerrar: 'Construye una conclusión justificada', hecho: 'Reto superado' }[G.fase]);
  const pistasNecesarias = () => Object.keys(D.PISTAS).filter(k => D.PISTAS[k].nivel === 1 || G.nivel2);
  const cerradoOk = e => { if (e?.message !== 'cerrado') throw e; };

  // pregunta con ayudas progresivas; repite hasta acertar (sin castigo)
  async function preguntar(Q, quien = 'camila') {
    let ayudas = 0;
    for (; ;) {
      const v = await ui.elegir({ nombre: P[quien].nombre, color: P[quien].color, paso: pasoTxt(), pregunta: Q.pregunta, opciones: Q.opciones, extra: ayudas < Q.ayudas.length ? [{ t: 'Pedir una pista', v: 'ayuda' }] : [] });
      if (v === 'ayuda') { ev('ayuda', { en: Q.id }); await ui.aviso({ nombre: 'Pista', paso: pasoTxt(), texto: Q.ayudas[ayudas++], botones: [{ t: 'Volver a intentarlo', pri: true, v: 'ok' }] }); continue; }
      const o = Q.opciones.find(o => o.id === v);
      ev('respuesta', { en: Q.id, op: v, ok: o.ok });
      await ui.aviso({ nombre: P[quien].nombre, color: P[quien].color, paso: pasoTxt(), ok: o.ok, titulo: o.ok ? 'Bien razonado' : 'Revisemos', texto: o.fb, botones: [{ t: o.ok ? 'Continuar' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
      if (o.ok) return;
    }
  }

  async function hablar() {
    if (G.fase === 'inicio') {
      if (!estado.reto(ID)?.actual) estado.iniciar(ID);
      await ui.dialogo(D.INTRO, P, pasoTxt());
      await preguntar(D.P_RELATO);
      await preguntar(D.P_CONCLUSION_J);
      G.fase = 'investigar'; ev('fase', { fase: 'investigar' }); guardar();
      await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: pasoTxt(), texto: 'Ya sabemos qué quiere Julián y con qué razones. Ahora revisa las tres pistas del claro: el letrero de la bifurcación, las huellas del camino de la derecha y el volante del árbol, a la entrada. Cuando te acerques, brillan un poco. Después vuelve con nosotros.', botones: [{ t: 'A investigar', pri: true, v: 'ok' }] });
      ui.cerrar(); return;
    }
    if (G.fase === 'investigar') {
      const faltan = pistasNecesarias().filter(k => !G.vistas.includes(k)).map(k => minus(D.PISTAS[k].titulo));
      await ui.aviso({ nombre: 'Julián', color: P.julian.color, paso: pasoTxt(), texto: `Todavía falta revisar: ${faltan.join(', ')}. Camila no me deja mover hasta que lo hagas.`, botones: [{ t: 'Voy', pri: true, v: 'ok' }] });
      ui.cerrar(); return;
    }
    if (G.fase === 'cerrar') return cierre();
    if (G.fase === 'hecho') {
      const r = estado.reto(ID);
      const v = await ui.aviso({ nombre: 'Camila y Julián', paso: pasoTxt(), ok: true, titulo: 'Detective de argumentos', texto: `Ya resolviste este reto ${r?.veces || 1} ${r?.veces > 1 ? 'veces' : 'vez'}. Puedes repetirlo para practicar: el registro guarda cada intento, pero las semillas se ganan solo la primera vez.`, botones: [{ t: 'Repetir el reto', pri: true, v: 'rep' }, { t: 'Seguir explorando', v: 'no' }] });
      if (v === 'rep') { G = nuevoProgreso(); escena.reiniciar(); escena.limpiar(); escena.mostrarAviso(false); estado.iniciar(ID); guardar(); return hablar(); }
      ui.cerrar();
    }
  }

  async function examinar(id) {
    const pi = D.PISTAS[id];
    if (G.fase === 'inicio') { toast('Primero habla con Camila y Julián, en el centro del claro.'); return; }
    if (G.vistas.includes(id) || G.fase === 'hecho') {
      await ui.aviso({ nombre: pi.titulo, paso: pasoTxt(), texto: pi.texto + ' — ' + pi.fb[pi.correcta], botones: [{ t: 'Seguir', pri: true, v: 'ok' }] });
      ui.cerrar(); return;
    }
    let errores = 0;
    for (; ;) {
      const v = await ui.elegir({ nombre: pi.titulo, paso: pasoTxt(), titulo: '', texto: pi.texto, pregunta: '¿Qué tipo de pista es?', opciones: D.CATEGORIAS, extra: [{ t: 'Pedir una pista', v: 'ayuda' }] });
      if (v === 'ayuda') { ev('ayuda', { en: id }); await ui.aviso({ nombre: 'Pista', paso: pasoTxt(), texto: pi.apoyo, botones: [{ t: 'Volver a intentarlo', pri: true, v: 'ok' }] }); continue; }
      const ok = v === pi.correcta;
      ev('pista', { pista: id, op: v, ok });
      if (!ok) {
        errores++; G.erroresPista++;
        if ((v === 'evidencia' && pi.correcta === 'testimonio') || (v === 'testimonio' && pi.correcta === 'evidencia') || (v === 'evidencia' && pi.correcta === 'indicio')) G.confusiones++;
      }
      await ui.aviso({ nombre: pi.titulo, paso: pasoTxt(), ok, titulo: ok ? 'Pista leída' : 'Revisemos esta pista', texto: pi.fb[v] + (!ok && errores >= 2 ? ' ' + pi.apoyo : ''), botones: [{ t: ok ? 'Guardar la pista' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
      // apoyo cuando se confunden evidencia y opinión
      if (!ok && G.confusiones >= 2 && !G.apoyoVisto) {
        G.apoyoVisto = true; ev('nivel', { nivel: 0, motivo: 'apoyo evidencia/opinión' });
        await ui.html({ nombre: 'Tarjeta de apoyo', paso: pasoTxt(), html: `<div class="rcard"><h3>¿Evidencia u opinión?</h3><ul><li><b>Evidencia:</b> la puedes comprobar tú, aquí y ahora (un letrero, un dato, un aviso). Puede estar incompleta.</li><li><b>Testimonio u opinión:</b> depende de lo que alguien dice. Pregúntate quién lo dice y qué gana si le crees.</li><li><b>Indicio:</b> es real, pero admite varias explicaciones. Necesita otra pista que lo interprete.</li></ul><p>Truco: antes de responder, pregúntate «¿lo puedo verificar sin creerle a nadie?».</p></div>`, botones: [{ t: 'Entendido', pri: true, v: 'ok' }] });
      }
      if (ok) break;
    }
    G.vistas.push(id); sonido?.('pista'); guardar();
    const faltan = pistasNecesarias().filter(k => !G.vistas.includes(k));
    if (faltan.length) { ui.cerrar(); toast(`Pista guardada · ${G.vistas.length} de ${pistasNecesarias().length}`); return; }
    // adaptatividad: si identificó bien la evidencia, sube al nivel 2 (una pista más)
    if (!G.nivel2 && G.erroresPista === 0) {
      G.nivel2 = true; ev('nivel', { nivel: 2, motivo: 'clasificó las tres pistas sin errores' }); guardar();
      escena.mostrarAviso(true);
      await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: 'Nivel 2 · Desafío del detective', ok: true, titulo: 'Lees las pistas como una detective', texto: 'Clasificaste las tres pistas sin equivocarte, así que te reto a algo más: unos metros adentro del camino de la derecha hay una placa medio tapada por el musgo. ¿Puede explicar por qué hay huellas que se devuelven?', botones: [{ t: 'Buscar la placa', pri: true, v: 'ok' }] });
      ui.cerrar(); return;
    }
    G.fase = 'cerrar'; ev('fase', { fase: 'cerrar' }); guardar();
    await ui.aviso({ nombre: 'Julián', color: P.julian.color, paso: pasoTxt(), texto: 'Ya revisaste todo. Ven y dinos: ¿por dónde seguimos y por qué?', botones: [{ t: 'Volver con ellos', pri: true, v: 'ok' }] });
    ui.cerrar();
  }

  async function refuerzo() {
    G.refuerzo = true; ev('nivel', { nivel: 0, motivo: 'refuerzo tras dificultades reiteradas' }); guardar();
    await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: 'Refuerzo', texto: D.REFUERZO.intro, botones: [{ t: 'Empezar', pri: true, v: 'ok' }] });
    for (const f of D.REFUERZO.frases) {
      for (; ;) {
        const v = await ui.elegir({ nombre: 'Práctica', paso: 'Refuerzo', pregunta: `«${f.t}»`, opciones: D.REFUERZO.tipos.map(([id, t]) => ({ id, t })) });
        const ok = v === f.ok;
        await ui.aviso({ nombre: 'Práctica', paso: 'Refuerzo', ok, texto: ok ? f.exp : 'Casi. ' + f.exp, botones: [{ t: 'Continuar', pri: true, v: 'ok' }] });
        if (ok) break;
      }
    }
    await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: 'Refuerzo', texto: 'En el claro pasa lo mismo: Julián cuenta un relato y da razones débiles. Tu conclusión necesita razones que se puedan comprobar.', botones: [{ t: 'Volver a decidir', pri: true, v: 'ok' }] });
  }

  async function cierre() {
    const concl = D.CONCLUSIONES.filter(c => !c.nivel || G.nivel2);
    const prem = D.PREMISAS.filter(p => !p.nivel || G.nivel2);
    for (; ;) {
      if (G.erroresCierre >= 2 && !G.refuerzo) await refuerzo();
      const ayudas = ['Descarta las conclusiones que se apoyan en lo que alguien dice sin comprobarlo o en el relato del viaje.', 'Pregúntate qué pista podrías verificar tú misma o tú mismo sin creerle a nadie. ¿Hacia dónde apunta?'];
      const c = await ui.elegir({ nombre: 'Camila y Julián', paso: pasoTxt(), pregunta: '¿Qué conclusión les propones?', opciones: concl, extra: G.ayudasCierre < ayudas.length ? [{ t: 'Pedir una pista', v: 'ayuda' }] : [] });
      if (c === 'ayuda') { ev('ayuda', { en: 'conclusion' }); await ui.aviso({ nombre: 'Pista', paso: pasoTxt(), texto: ayudas[G.ayudasCierre++], botones: [{ t: 'Volver a decidir', pri: true, v: 'ok' }] }); guardar(); continue; }
      const C = D.CONCLUSIONES.find(x => x.id === c);
      ev('conclusion', { c });
      if (C.camino !== 'izq') {
        G.erroresCierre++; guardar();
        const lineas = D.CONSECUENCIAS[C.camino](G.nivel2 ? 2 : 1);
        if (C.camino === 'der') { await ui.dialogo(lineas.slice(0, 1), P, 'Consecuencia'); ui.cerrar(); await escena.caminar('der'); await ui.dialogo(lineas.slice(1), P, 'Consecuencia'); }
        else await ui.dialogo(lineas, P, 'Consecuencia');
        await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: pasoTxt(), ok: false, titulo: 'Reconsideremos', texto: C.camino === 'der' ? 'Esa conclusión se apoyaba en un testimonio interesado, en un indicio ambiguo o en el relato del viaje. Ninguno prueba hacia dónde queda la cascada. ¿Qué pista sí se puede comprobar?' : 'Que no haya certeza total no significa que todas las opciones valgan lo mismo. Algunas pistas pesan más que otras.', botones: [{ t: 'Decidir otra vez', pri: true, v: 'ok' }] });
        continue;
      }
      // premisas que sostienen la conclusión
      const m = await ui.marcar({ nombre: 'Camila', paso: pasoTxt(), pregunta: 'Elige las premisas que de verdad sostienen esa conclusión.', nota: G.nivel2 ? 'Puedes marcar hasta tres.' : 'Puedes marcar hasta dos.', opciones: prem, max: G.nivel2 ? 3 : 2 });
      const sel = m.sel; ev('premisas', { sel });
      if (!sel.length) { await ui.aviso({ nombre: 'Camila', paso: pasoTxt(), texto: 'Una conclusión sin premisas es solo una opinión. Marca al menos una razón.', botones: [{ t: 'Volver', pri: true, v: 'ok' }] }); continue; }
      const tieneLetrero = sel.includes('P1'), tieneAviso = sel.includes('P6');
      // las huellas solo cuentan si el aviso las interpreta (conclusión C5)
      const malas = sel.filter(id => D.PREMISAS.find(p => p.id === id).apoya !== 'izq' && !(c === 'C5' && id === 'P5' && tieneAviso));
      if (malas.length || !tieneLetrero) {
        G.erroresPremisas++; G.erroresCierre++; guardar();
        const p = D.PREMISAS.find(p => p.id === malas[0]);
        const txt = !tieneLetrero ? 'La conclusión va bien encaminada, pero falta la razón principal: la única pista que se puede comprobar y que señala el camino.' : p.tipo === 'relato' ? `«${p.t}» es parte del relato: cuenta lo que pasó, pero no apoya la conclusión.` : p.tipo === 'testimonio' ? `«${p.t}» apoya el camino contrario y además viene de alguien con interés en que le creas.` : `«${p.t}» es un indicio: por sí solo no dice hacia dónde ir, así que no sostiene tu conclusión.`;
        await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: pasoTxt(), ok: false, titulo: 'La conclusión está bien; revisa las razones', texto: txt, botones: [{ t: 'Elegir otra vez', pri: true, v: 'ok' }] });
        continue;
      }
      // conclusión justificada
      const calidad = G.nivel2 ? (c === 'C5' && tieneAviso ? 'solida' : 'aceptable') : 'solida';
      if (G.nivel2 && calidad !== 'solida') {
        const v = await ui.aviso({ nombre: 'Camila', color: P.camila.color, paso: pasoTxt(), ok: true, titulo: 'Conclusión válida', texto: 'Tu conclusión está bien sostenida por el letrero. Pero Julián todavía podría decir: «¿y entonces por qué hay huellas que se devuelven?». Con el aviso de la Junta puedes responderle. ¿Quieres completar el argumento?', botones: [{ t: 'Completar el argumento', pri: true, v: 'mas' }, { t: 'Así está bien', v: 'ok' }] });
        if (v === 'mas') continue;
      }
      const fin = D.CONSECUENCIAS.izq();
      await ui.dialogo(fin.slice(0, 1), P, 'El sendero de las razones');
      ui.cerrar(); await escena.caminar('izq');
      await ui.dialogo(fin.slice(1), P, 'El sendero de las razones');
      const res = estado.completar(ID, { conclusion: c, premisas: sel, calidad, errores: G.erroresPista + G.erroresCierre });
      G = nuevoProgreso(); G.fase = 'hecho';
      ui.cerrar(); celebrar(res, calidad, { reto: 'El sendero de las razones', texto: `Separaste el relato de las razones, distinguiste evidencias, testimonios e indicios y llegaste a una conclusión ${calidad === 'solida' ? 'bien sostenida' : 'válida'}. Camila y Julián llegaron a la cascada.` });
      setTimeout(() => escena.reiniciar(), 9000);   // vuelven de la cascada y se quedan en el claro
      return;
    }
  }

  return {
    fase: () => G.fase, vistas: () => G.vistas,
    async interactuar(punto) {
      try { if (punto.tipo === 'npc') await hablar(); else await examinar(punto.id); }
      catch (e) { cerradoOk(e); guardar(); toast('Puedes retomar el reto cuando quieras: tu avance quedó guardado.'); }
    },
    etiqueta(punto) {
      if (escena.andando()) return null;
      if (punto.tipo === 'npc') return G.fase === 'inicio' ? 'Hablar con Camila y Julián' : G.fase === 'cerrar' ? 'Proponer una conclusión' : G.fase === 'hecho' ? 'Saludar a Camila y Julián' : 'Hablar con Camila y Julián';
      if (G.fase === 'inicio') return null;
      if (punto.id === 'aviso' && !G.nivel2) return null;
      return (G.vistas.includes(punto.id) ? 'Releer: ' : 'Examinar: ') + minus(D.PISTAS[punto.id].titulo);
    },
  };
}
