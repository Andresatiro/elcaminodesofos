// Lógica del reto «El caso del Panóptico»: relato del testigo → pistas (confirma/contradice) → conclusión justificada.
import * as D from './panoptico-datos.js?v=12';
import { preguntar, concluir, cerrado, tarjetaApoyo } from './motor.js?v=12';

const minus = t => t[0].toLowerCase() + t.slice(1);
const ID = 'panoptico';
const nuevo = () => ({ fase: 'inicio', vistas: [], erroresPista: 0, apoyo: false, nivel2: false });

export function crearPanoptico({ ui, estado, escena, toast, celebrar }) {
  let G = nuevo();
  const r0 = estado.reto(ID);
  if (r0?.actual?.progreso) G = Object.assign(nuevo(), r0.actual.progreso); else if (r0?.completado) G.fase = 'hecho';
  if (G.nivel2) escena.mostrarTablero(true);
  const guardar = () => estado.guardar(ID, G), ev = (t, i) => estado.evento(ID, t, i);
  const I = D.P.inspectora, paso = () => ({ inicio: 'Reto · El caso del Panóptico', investigar: `Pistas revisadas: ${G.vistas.length} de ${necesarias().length}`, cerrar: 'Concluye con razones', hecho: 'Caso resuelto' }[G.fase]);
  const necesarias = () => Object.keys(D.PISTAS).filter(k => D.PISTAS[k].nivel === 1 || G.nivel2);
  const relato = () => `<div class="rcard"><h3>Lo que contó don Ramiro</h3><ul>${D.AFIRMACIONES.map(a => `<li><b>${a.id}.</b> ${a.t}</li>`).join('')}</ul></div>`;

  async function hablar() {
    if (G.fase === 'inicio') {
      if (!estado.reto(ID)?.actual) estado.iniciar(ID);
      await ui.dialogo(D.INTRO, D.P, paso());
      await ui.html({ nombre: I.nombre, color: I.color, paso: paso(), html: relato() + '<p>Revisa los charcos del patio, las botas de don Ramiro y la ventana del ala sur (detrás, en el brazo de la cruz). Las pistas brillan cuando te acercas.</p>', botones: [{ t: 'A investigar', pri: true, v: 'ok' }] });
      G.fase = 'investigar'; ev('fase', { fase: 'investigar' }); guardar(); ui.cerrar(); return;
    }
    if (G.fase === 'investigar') {
      const faltan = necesarias().filter(k => !G.vistas.includes(k)).map(k => minus(D.PISTAS[k].titulo));
      await ui.html({ nombre: I.nombre, color: I.color, paso: paso(), html: relato() + `<p>Todavía falta revisar: ${faltan.join(', ')}.</p>`, botones: [{ t: 'Voy', pri: true, v: 'ok' }] }); ui.cerrar(); return;
    }
    if (G.fase === 'cerrar') return cierre();
    const r = estado.reto(ID);
    const v = await ui.aviso({ nombre: I.nombre, color: I.color, paso: paso(), ok: true, titulo: 'Detective del Panóptico', texto: `Resolviste este caso ${r?.veces || 1} ${r?.veces > 1 ? 'veces' : 'vez'}. ¿Lo repasamos? Queda en tu registro, pero ya no da semillas.`, botones: [{ t: 'Repetir el caso', pri: true, v: 'rep' }, { t: 'Seguir explorando', v: 'no' }] });
    if (v === 'rep') { G = nuevo(); escena.reiniciar(); escena.mostrarTablero(false); estado.iniciar(ID); guardar(); return hablar(); }
    ui.cerrar();
  }

  async function examinar(id) {
    const pi = D.PISTAS[id];
    if (G.fase === 'inicio') { toast('Primero habla con la inspectora, frente al Panóptico.'); return; }
    if (G.vistas.includes(id) || G.fase === 'hecho') { await ui.aviso({ nombre: pi.titulo, paso: paso(), texto: pi.texto + ' — ' + pi.fb[pi.correcta], botones: [{ t: 'Seguir', pri: true, v: 'ok' }] }); ui.cerrar(); return; }
    let err = 0;
    for (; ;) {
      const v = await ui.elegir({ nombre: pi.titulo, paso: paso(), texto: pi.texto, pregunta: '¿Qué hace esta pista con el relato de don Ramiro?', opciones: D.CATS, extra: [{ t: 'Ver el relato', v: 'relato' }, { t: 'Pedir una pista', v: 'ayuda' }] });
      if (v === 'relato') { await ui.html({ nombre: 'Relato', paso: paso(), html: relato(), botones: [{ t: 'Volver a la pista', pri: true, v: 'ok' }] }); continue; }
      if (v === 'ayuda') { ev('ayuda', { en: id }); await ui.aviso({ nombre: 'Pista', paso: paso(), texto: pi.apoyo, botones: [{ t: 'Volver a intentarlo', pri: true, v: 'ok' }] }); continue; }
      const ok = v === pi.correcta; ev('pista', { pista: id, op: v, ok });
      if (!ok) { err++; G.erroresPista++; }
      await ui.aviso({ nombre: pi.titulo, paso: paso(), ok, titulo: ok ? 'Pista leída' : 'Revisemos esta pista', texto: pi.fb[v] + (!ok && err >= 2 ? ' ' + pi.apoyo : ''), botones: [{ t: ok ? 'Guardar la pista' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
      if (!ok && G.erroresPista >= 2 && !G.apoyo) { G.apoyo = true; ev('nivel', { nivel: 0, motivo: 'tarjeta de apoyo' }); await ui.html({ nombre: 'Tarjeta de apoyo', paso: paso(), html: tarjetaApoyo('¿Confirma o contradice?', D.APOYO), botones: [{ t: 'Entendido', pri: true, v: 'ok' }] }); }
      if (ok) break;
    }
    G.vistas.push(id); guardar();
    const faltan = necesarias().filter(k => !G.vistas.includes(k));
    if (faltan.length) { ui.cerrar(); toast(`Pista guardada · ${G.vistas.length} de ${necesarias().length}`); return; }
    if (!G.nivel2 && G.erroresPista === 0) {
      G.nivel2 = true; ev('nivel', { nivel: 2, motivo: 'leyó las pistas sin errores' }); guardar(); escena.mostrarTablero(true);
      await ui.aviso({ nombre: I.nombre, color: I.color, paso: 'Nivel 2 · Un detalle más', ok: true, titulo: 'Tienes ojo de detective', texto: 'Leíste las tres pistas sin equivocarte. Una cosa más: la caseta del vigilante está abierta, junto al muro occidental. Revisa el tablero de la luz.', botones: [{ t: 'Ir a la caseta', pri: true, v: 'ok' }] });
      ui.cerrar(); return;
    }
    G.fase = 'cerrar'; ev('fase', { fase: 'cerrar' }); guardar();
    await ui.aviso({ nombre: I.nombre, color: I.color, paso: paso(), texto: 'Ya tienes las pistas. Ven y dime qué podemos concluir.', botones: [{ t: 'Volver con la inspectora', pri: true, v: 'ok' }] });
    ui.cerrar();
  }

  async function cierre() {
    const nivel = G.nivel2 ? 2 : 1;
    const conclusiones = D.CONCLUSIONES.filter(c => !c.nivel || G.nivel2), premisas = D.PREMISAS.filter(p => !p.nivel || G.nivel2);
    const r = await concluir(ui, ev, {
      conclusiones, premisas, max: G.nivel2 ? 3 : 2, quien: I, paso: paso(), ayudas: D.AYUDAS,
      consecuencia: async C => { await ui.dialogo(C.cons, D.P, 'Consecuencia'); },
      refuerzo: async () => {
        await ui.aviso({ nombre: I.nombre, color: I.color, paso: 'Refuerzo', texto: D.REFUERZO.intro, botones: [{ t: 'Empezar', pri: true, v: 'ok' }] });
        for (const Q of D.REFUERZO.casos) await preguntar(ui, ev, { id: 'refuerzo', ...Q }, I, 'Refuerzo');
      },
      evaluar: (c, sel) => {
        const mala = sel.map(id => D.PREMISAS.find(p => p.id === id)).find(p => !p.vale);
        if (mala) return { ok: false, texto: mala.fb };
        if (!sel.includes('P1') && !sel.includes('P2') && !sel.includes('P6')) return { ok: false, texto: 'Los charcos solos confirman la lluvia, pero no muestran ninguna contradicción. ¿Qué pista choca con el relato?' };
        if (c === 'C5' && !sel.includes('P6')) return { ok: false, texto: 'Tu conclusión habla de la caseta y del apagón: necesitas la pista que lo muestra.' };
        if (G.nivel2 && c === 'C2') return { ok: true, calidad: 'aceptable', mejorable: 'Tu conclusión es válida. Pero el tablero de la luz te deja decir algo más preciso sobre cómo se produjo el apagón. ¿Quieres completarla?' };
        return { ok: true, calidad: 'solida' };
      },
    });
    ui.cerrar();
    await ui.dialogo(D.FINAL(r.c === 'C5' ? 2 : 1), D.P, 'Caso resuelto');
    const res = estado.completar(ID, { nivel, conclusion: r.c, premisas: r.sel, calidad: r.calidad, errores: G.erroresPista + r.errores });
    G = nuevo(); G.fase = 'hecho'; ui.cerrar();
    celebrar(res, r.calidad, { reto: 'El caso del Panóptico', texto: 'Contrastaste el relato del testigo con las pistas y concluiste solo lo que las pruebas permitían: una mentira no es, por sí sola, una prueba de culpa.' });
  }

  return {
    id: ID, fase: () => G.fase, vistas: () => G.vistas, nivel2: () => G.nivel2,
    etiqueta(p) {
      if (p.tipo === 'npc') return G.fase === 'cerrar' ? 'Proponer una conclusión' : G.fase === 'hecho' ? 'Saludar a la inspectora' : 'Hablar con la inspectora';
      if (G.fase === 'inicio' || (p.id === 'tablero' && !G.nivel2)) return null;
      return (G.vistas.includes(p.id) ? 'Releer: ' : 'Examinar: ') + minus(D.PISTAS[p.id].titulo);
    },
    async interactuar(p) { try { if (p.tipo === 'npc') await hablar(); else await examinar(p.id); } catch (e) { cerrado(e); guardar(); toast('Puedes retomar el caso cuando quieras: tu avance quedó guardado.'); } },
  };
}
