// Piezas comunes de los retos: preguntas con ayudas, clasificaciones con apoyo y elección de conclusión justificada.
// Cada reto aporta su contenido (datos) y su escena; aquí solo vive la mecánica de evaluación formativa.

export const cerrado = e => { if (e?.message !== 'cerrado') throw e; };

// pregunta de opción única con ayudas progresivas; repite hasta acertar. Devuelve el número de errores.
export async function preguntar(ui, ev, Q, quien, paso) {
  let ayudas = 0, errores = 0;
  for (; ;) {
    const v = await ui.elegir({ nombre: quien.nombre, color: quien.color, paso, titulo: Q.titulo || '', texto: Q.texto || '', pregunta: Q.pregunta, opciones: Q.opciones, extra: ayudas < (Q.ayudas || []).length ? [{ t: 'Pedir una pista', v: 'ayuda' }] : [] });
    if (v === 'ayuda') { ev('ayuda', { en: Q.id }); await ui.aviso({ nombre: 'Pista', paso, texto: Q.ayudas[ayudas++], botones: [{ t: 'Volver a intentarlo', pri: true, v: 'ok' }] }); continue; }
    const o = Q.opciones.find(o => o.id === v);
    ev('respuesta', { en: Q.id, op: v, ok: !!o.ok });
    if (!o.ok) errores++;
    await ui.aviso({ nombre: quien.nombre, color: quien.color, paso, ok: !!o.ok, titulo: o.ok ? 'Bien razonado' : 'Revisemos', texto: o.fb, botones: [{ t: o.ok ? 'Continuar' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
    if (o.ok) return errores;
  }
}

// clasifica una lista de enunciados en categorías; muestra una tarjeta de apoyo cuando se acumulan confusiones.
// items: [{id, t, ok, fb:{cat: texto}}], categorias: [{id,t}]. Devuelve {errores, apoyo}.
export async function clasificar(ui, ev, { items, categorias, pregunta, quien, paso, apoyo, umbral = 2, ayuda }) {
  let errores = 0, mostroApoyo = false;
  for (let k = 0; k < items.length; k++) {
    const it = items[k];
    for (; ;) {
      const v = await ui.elegir({ nombre: quien.nombre, color: quien.color, paso: `${paso} · ${k + 1} de ${items.length}`, texto: `«${it.t}»`, pregunta, opciones: categorias, extra: ayuda ? [{ t: 'Pedir una pista', v: 'ayuda' }] : [] });
      if (v === 'ayuda') { ev('ayuda', { en: it.id }); await ui.aviso({ nombre: 'Pista', paso, texto: it.ayuda || ayuda, botones: [{ t: 'Volver a intentarlo', pri: true, v: 'ok' }] }); continue; }
      const ok = v === it.ok; ev('clasifica', { item: it.id, op: v, ok });
      if (!ok) errores++;
      await ui.aviso({ nombre: quien.nombre, color: quien.color, paso, ok, titulo: ok ? 'Así es' : 'Revisemos', texto: it.fb[v] || it.fb.ok, botones: [{ t: ok ? 'Siguiente' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
      if (!ok && errores >= umbral && apoyo && !mostroApoyo) { mostroApoyo = true; ev('nivel', { nivel: 0, motivo: 'tarjeta de apoyo' }); await ui.html({ nombre: 'Tarjeta de apoyo', paso, html: apoyo, botones: [{ t: 'Entendido', pri: true, v: 'ok' }] }); }
      if (ok) break;
    }
  }
  return { errores, apoyo: mostroApoyo };
}

// elegir conclusión y marcar premisas. evaluar(c, sel) → {ok, calidad, texto, consecuencia}
export async function concluir(ui, ev, { conclusiones, premisas, max, quien, paso, ayudas = [], evaluar, consecuencia, refuerzo }) {
  let usadas = 0, errores = 0, reforzado = false;
  for (; ;) {
    if (errores >= 2 && refuerzo && !reforzado) { reforzado = true; ev('nivel', { nivel: 0, motivo: 'refuerzo' }); await refuerzo(); }
    const c = await ui.elegir({ nombre: quien.nombre, color: quien.color, paso, pregunta: '¿Qué conclusión propones?', opciones: conclusiones, extra: usadas < ayudas.length ? [{ t: 'Pedir una pista', v: 'ayuda' }] : [] });
    if (c === 'ayuda') { ev('ayuda', { en: 'conclusion' }); await ui.aviso({ nombre: 'Pista', paso, texto: ayudas[usadas++], botones: [{ t: 'Volver a decidir', pri: true, v: 'ok' }] }); continue; }
    ev('conclusion', { c });
    const C = conclusiones.find(x => x.id === c);
    if (!C.ok) { errores++; await consecuencia(C); continue; }
    const m = await ui.marcar({ nombre: quien.nombre, paso, pregunta: 'Elige las premisas que de verdad sostienen esa conclusión.', nota: `Puedes marcar hasta ${max}.`, opciones: premisas, max });
    const sel = m.sel; ev('premisas', { sel });
    if (!sel.length) { await ui.aviso({ nombre: quien.nombre, paso, texto: 'Una conclusión sin premisas es solo una opinión. Marca al menos una razón.', botones: [{ t: 'Volver', pri: true, v: 'ok' }] }); continue; }
    const r = evaluar(c, sel);
    if (!r.ok) { errores++; await ui.aviso({ nombre: quien.nombre, color: quien.color, paso, ok: false, titulo: 'La conclusión va bien; revisa las razones', texto: r.texto, botones: [{ t: 'Elegir otra vez', pri: true, v: 'ok' }] }); continue; }
    if (r.mejorable) {
      const v = await ui.aviso({ nombre: quien.nombre, color: quien.color, paso, ok: true, titulo: 'Conclusión válida', texto: r.mejorable, botones: [{ t: 'Completar el argumento', pri: true, v: 'mas' }, { t: 'Así está bien', v: 'ok' }] });
      if (v === 'mas') continue;
    }
    return { c, sel, calidad: r.calidad, errores };
  }
}

// partir una lista de líneas de diálogo para intercalar animaciones
export const tarjetaApoyo = (titulo, items, cierre = '') => `<div class="rcard"><h3>${titulo}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>${cierre ? `<p>${cierre}</p>` : ''}</div>`;

// Reto organizado por pasos con reanudación: cada paso es una función async (G, api) que devuelve el nombre del siguiente,
// 'pausa' (el estudiante debe moverse por el mapa) o 'fin'. Al terminar registra el intento y entrega la insignia.
export function crearRetoPorPasos(cfg) {
  const { id, ui, estado, toast, celebrar, escena, quien } = cfg;
  const nuevo = () => ({ paso: 'inicio', errores: 0, nivel2: false, x: {} });
  let G = nuevo();
  const r0 = estado.reto(id);
  if (r0?.actual?.progreso) G = Object.assign(nuevo(), r0.actual.progreso); else if (r0?.completado) G.paso = 'hecho';
  const api = {
    guardar: () => estado.guardar(id, G), ev: (t, i) => estado.evento(id, t, i),
    ir(p) { G.paso = p; api.ev('fase', { fase: p }); api.guardar(); },
  };
  cfg.restaurar?.(G);
  async function flujo() {
    if (G.paso === 'hecho') {
      const v = await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: 'Reto superado', ok: true, texto: cfg.repetir || '¿Lo repasamos? Queda en tu registro, aunque ya no da semillas.', botones: [{ t: 'Repetir el reto', pri: true, v: 'rep' }, { t: 'Seguir explorando', v: 'no' }] });
      if (v !== 'rep') { ui.cerrar(); return; }
      G = nuevo(); escena.reiniciar?.(); estado.iniciar(id); api.guardar();
    }
    if (G.paso === 'inicio' && !estado.reto(id)?.actual) estado.iniciar(id);
    while (G.paso !== 'fin') {
      const sig = await cfg.pasos[G.paso](G, api);
      if (sig === 'pausa') { ui.cerrar(); return; }
      api.ir(sig);
    }
    const nivel = G.nivel2 ? 2 : 1, calidad = G.calidad || 'solida';
    const res = estado.completar(id, { nivel, calidad, errores: G.errores, ...(G.resumen || {}) });
    G = nuevo(); G.paso = 'hecho'; ui.cerrar(); escena.terminar?.();
    celebrar(res, calidad, { reto: cfg.nombre, texto: cfg.logro });
  }
  return {
    id, G: () => G, vistas: () => G.x.vistas || [],
    fase: () => G.paso === 'inicio' ? 'inicio' : G.paso === 'hecho' ? 'hecho' : 'investigar',
    etiqueta: p => cfg.etiqueta(p, G),
    async interactuar(p) {
      try { if (p.tipo !== 'npc' && cfg.objeto) { await cfg.objeto(p, G, api); return; } await flujo(); }
      catch (e) { cerrado(e); api.guardar(); toast('Puedes retomar el reto cuando quieras: tu avance quedó guardado.'); }
    },
  };
}
