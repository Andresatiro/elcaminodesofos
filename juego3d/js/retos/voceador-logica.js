// Lógica del reto del voceador: homófonos → orden de frases → conectores y sinónimos → (titular ambiguo).
import * as D from './voceador-datos.js?v=12';
import { preguntar, cerrado, tarjetaApoyo } from './motor.js?v=12';

const ID = 'voceador';
const nuevo = () => ({ paso: 'inicio', errores: 0, nivel2: false, apoyo: false });

export function crearVoceador({ ui, estado, escena, toast, celebrar }) {
  let G = nuevo();
  const r0 = estado.reto(ID);
  if (r0?.actual?.progreso) G = Object.assign(nuevo(), r0.actual.progreso); else if (r0?.completado) G.paso = 'hecho';
  const guardar = () => estado.guardar(ID, G), ev = (t, i) => estado.evento(ID, t, i);
  const A = D.P.anibal, paso = 'Reto · El voceador de la plaza';
  const avanzar = p => { G.paso = p; ev('fase', { fase: p }); guardar(); };

  async function flujo() {
    if (G.paso === 'inicio') { if (!estado.reto(ID)?.actual) estado.iniciar(ID); await ui.dialogo(D.INTRO, D.P, paso); avanzar('homofonos'); }
    if (G.paso === 'homofonos') {
      await ui.aviso({ nombre: A.nombre, color: A.color, paso: 'Página 1 · Palabras que suenan igual', texto: 'Primera página: palabras que suenan igual o casi igual, pero no significan lo mismo.', botones: [{ t: 'Corregir', pri: true, v: 'ok' }] });
      let e = 0;
      for (const Q of D.HOMOFONOS) {
        e += await preguntar(ui, ev, Q, A, 'Página 1 · Palabras que suenan igual');
        if (e >= 2 && !G.apoyo) { G.apoyo = true; ev('nivel', { nivel: 0, motivo: 'apoyo homófonos' }); await ui.html({ nombre: 'Tarjeta de apoyo', paso, html: tarjetaApoyo('Parejas que suenan parecido', D.APOYO_HOMOFONOS), botones: [{ t: 'Entendido', pri: true, v: 'ok' }] }); }
      }
      G.errores += e; escena.vender(1); avanzar('orden');
    }
    if (G.paso === 'orden') {
      await ui.aviso({ nombre: A.nombre, color: A.color, paso: 'Página 2 · Titulares desordenados', texto: 'En la segunda página la imprenta revolvió los pedazos de los titulares. Ármelos en orden.', botones: [{ t: 'Ordenar', pri: true, v: 'ok' }] });
      for (const O of D.ORDEN) {
        let fallos = 0;
        for (; ;) {
          const r = await ui.ordenar({ nombre: A.nombre, color: A.color, paso: 'Página 2 · Titulares desordenados', pregunta: 'Toca los pedazos en el orden del titular:', piezas: O.piezas, extra: [{ t: 'Pedir una pista', v: 'ayuda' }] });
          if (r === 'ayuda') { ev('ayuda', { en: O.id }); await ui.aviso({ nombre: 'Pista', paso, texto: O.pista, botones: [{ t: 'Volver a ordenar', pri: true, v: 'ok' }] }); continue; }
          const ok = r.join('') === O.correcto; ev('orden', { en: O.id, orden: r.join(''), ok });
          const frase = O.correcto.split('').map(id => O.piezas.find(p => p.id === id).t).join(' ');
          if (ok) { await ui.aviso({ nombre: A.nombre, color: A.color, paso, ok: true, titulo: 'Titular listo', texto: `«${frase}». ¡Así sí se entiende!`, botones: [{ t: 'Siguiente', pri: true, v: 'ok' }] }); break; }
          fallos++; G.errores++;
          const primero = O.piezas.find(p => p.id === O.correcto[0]).t;
          await ui.aviso({ nombre: A.nombre, color: A.color, paso, ok: false, titulo: 'Todavía suena raro', texto: fallos >= 2 ? `${O.pista} Empieza por «${primero}».` : 'Léalo en voz alta: ¿se entiende quién hace qué? ' + (fallos === 1 ? 'Fíjese en la mayúscula y en las comas.' : ''), botones: [{ t: 'Intentar de nuevo', pri: true, v: 'ok' }] });
        }
      }
      escena.vender(2); avanzar('conectores');
    }
    if (G.paso === 'conectores') {
      await ui.aviso({ nombre: A.nombre, color: A.color, paso: 'Página 3 · Palabras que unen y palabras que cambian', texto: 'Última página: faltan conectores y hay palabras que no sé si sirven.', botones: [{ t: 'Corregir', pri: true, v: 'ok' }] });
      for (const Q of D.CONECTORES) G.errores += await preguntar(ui, ev, Q, A, 'Página 3 · Conectores y sinónimos');
      escena.vender(3);
      if (G.errores === 0) { G.nivel2 = true; ev('nivel', { nivel: 2, motivo: 'tres páginas sin errores' }); avanzar('ambiguo'); } else avanzar('final');
    }
    if (G.paso === 'ambiguo') {
      await ui.aviso({ nombre: A.nombre, color: A.color, paso: 'Nivel 2 · El titular tramposo', ok: true, titulo: 'Usted no se equivoca nunca', texto: 'Entonces le tengo uno difícil: este titular no tiene errores de ortografía, pero algo raro dice.', botones: [{ t: 'A ver', pri: true, v: 'ok' }] });
      for (const Q of D.AMBIGUO) await preguntar(ui, ev, Q, A, 'Nivel 2 · El titular tramposo');
      avanzar('final');
    }
    if (G.paso === 'final') {
      const nivel = G.nivel2 ? 2 : 1;
      escena.gritar(true);
      await ui.dialogo(D.FINAL(nivel), D.P, paso);
      escena.gritar(false);
      const res = estado.completar(ID, { nivel, calidad: 'solida', errores: G.errores });
      G = nuevo(); G.paso = 'hecho'; ui.cerrar();
      celebrar(res, 'solida', { reto: 'El voceador de la plaza', texto: 'Distinguiste palabras que suenan igual, ordenaste frases por su sentido y elegiste los conectores que muestran cómo se relacionan las ideas.' });
      return;
    }
    if (G.paso === 'hecho') {
      const v = await ui.aviso({ nombre: A.nombre, color: A.color, paso: 'Reto superado', ok: true, texto: '¡Mi corrector estrella! ¿Repasamos la Gaceta? Queda en su registro, aunque ya no da semillas.', botones: [{ t: 'Repetir el reto', pri: true, v: 'rep' }, { t: 'Seguir explorando', v: 'no' }] });
      if (v === 'rep') { G = nuevo(); escena.reiniciar(); estado.iniciar(ID); guardar(); return flujo(); }
      ui.cerrar();
    }
  }
  return {
    id: ID, fase: () => G.paso === 'inicio' ? 'inicio' : G.paso === 'hecho' ? 'hecho' : 'investigar',
    etiqueta: () => G.paso === 'hecho' ? 'Saludar a don Aníbal' : 'Hablar con el voceador',
    async interactuar() { try { await flujo(); } catch (e) { cerrado(e); guardar(); toast('Puedes retomar el reto cuando quieras: tu avance quedó guardado.'); } },
  };
}
