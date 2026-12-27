// Lógica del reto «El semáforo de la calle 10»: observación → saber/suponer → segurómetro → (revisión) → expresar → fantasía.
import * as D from './semaforo-datos.js?v=12';
import { preguntar, clasificar, cerrado, tarjetaApoyo } from './motor.js?v=12';

const ID = 'semaforo', PASOS = ['inicio', 'saber', 'seguro', 'revision', 'expresar', 'fantasia', 'hecho'];
const nuevo = () => ({ paso: 'inicio', errores: 0, nivel2: false });

export function crearSemaforo({ ui, estado, escena, toast, celebrar }) {
  let G = nuevo();
  const r0 = estado.reto(ID);
  if (r0?.actual?.progreso) G = Object.assign(nuevo(), r0.actual.progreso); else if (r0?.completado) G.paso = 'hecho';
  const guardar = () => estado.guardar(ID, G), ev = (t, i) => estado.evento(ID, t, i);
  const T = D.P.tomas, paso = () => `Reto · El semáforo de la calle 10`;
  const avanzar = p => { G.paso = p; ev('fase', { fase: p }); guardar(); };

  async function observar(lista) {
    const vistos = new Set();
    for (; ;) {
      const faltan = lista.filter(d => !vistos.has(d.id));
      const v = await ui.elegir({ nombre: 'Observa', paso: paso(), texto: vistos.size ? [...vistos].map(id => lista.find(d => d.id === id).t).join(' ') : 'Desde tu esquina ves a la joven con claridad. ¿Qué quieres mirar?', pregunta: faltan.length ? 'Mira cada detalle:' : 'Ya observaste todo.', opciones: faltan.map(d => ({ id: d.id, t: 'Mirar: ' + d.titulo.toLowerCase() })), extra: faltan.length ? [] : [{ t: 'Continuar', pri: true, v: 'fin' }] });
      if (v === 'fin') return;
      vistos.add(v); ev('pista', { pista: v });
      const d = lista.find(x => x.id === v);
      await ui.aviso({ nombre: d.titulo, paso: paso(), texto: d.t, botones: [{ t: 'Seguir mirando', pri: true, v: 'ok' }] });
    }
  }

  async function flujo() {
    if (G.paso === 'inicio') {
      if (!estado.reto(ID)?.actual) estado.iniciar(ID);
      await ui.dialogo(D.INTRO, D.P, paso());
      await observar(D.DETALLES);
      avanzar('saber');
    }
    if (G.paso === 'saber') {
      await ui.aviso({ nombre: T.nombre, color: T.color, paso: paso(), texto: 'Bueno, bueno… entonces ¿qué sabemos de verdad y qué nos estamos inventando? Ayúdame a separar.', botones: [{ t: 'Separar', pri: true, v: 'ok' }] });
      const r = await clasificar(ui, ev, { items: D.SABER, categorias: D.CATS_SABER, pregunta: '¿Lo sabes o lo supones?', quien: T, paso: 'Lo que sé y lo que supongo', apoyo: tarjetaApoyo('¿Lo sé o lo supongo?', D.APOYO_SABER), ayuda: 'Pregúntate: ¿lo estoy viendo, oyendo o leyendo, o lo estoy completando con mi cabeza?' });
      G.errores += r.errores; avanzar('seguro');
    }
    if (G.paso === 'seguro') {
      await ui.html({ nombre: T.nombre, color: T.color, paso: paso(), html: `<p>Las suposiciones no valen todas lo mismo. Vamos a medirlas con el <b>segurómetro</b>:</p>${tarjetaApoyo('Segurómetro', D.APOYO_SEGURO)}`, botones: [{ t: 'Medir hipótesis', pri: true, v: 'ok' }] });
      const r = await clasificar(ui, ev, { items: D.HIPOTESIS, categorias: D.NIVELES, pregunta: '¿Qué tan segura es esta hipótesis?', quien: T, paso: 'Segurómetro', apoyo: tarjetaApoyo('Segurómetro', D.APOYO_SEGURO, 'Cuenta los indicios a favor y en contra antes de decidir.'), ayuda: 'Cuenta los indicios: ¿cuántos detalles de los que observaste apoyan esta hipótesis? ¿Alguno la contradice?' });
      G.errores += r.errores;
      // adaptatividad: sin errores en las dos clasificaciones, aparece un dato nuevo que obliga a revisar
      if (G.errores === 0) { G.nivel2 = true; ev('nivel', { nivel: 2, motivo: 'clasificó sin errores' }); avanzar('revision'); } else avanzar('expresar');
    }
    if (G.paso === 'revision') {
      escena.llamada(true);
      await ui.aviso({ nombre: 'Nivel 2 · Un dato nuevo', paso: paso(), ok: true, titulo: D.NUEVO.titulo, texto: D.NUEVO.t, botones: [{ t: 'Revisar hipótesis', pri: true, v: 'ok' }] });
      await preguntar(ui, ev, { id: 'revision', ...D.REVISION }, T, 'Revisar con datos nuevos');
      escena.llamada(false); avanzar('expresar');
    }
    if (G.paso === 'expresar') {
      await ui.aviso({ nombre: T.nombre, color: T.color, paso: paso(), texto: 'Mi profe dice que el lenguaje también tiene segurómetro: no es lo mismo «sin duda» que «quizá».', botones: [{ t: 'A ver', pri: true, v: 'ok' }] });
      for (const Q of D.EXPRESAR) await preguntar(ui, ev, Q, T, 'Decir cuánto sabemos');
      avanzar('fantasia');
    }
    if (G.paso === 'fantasia') {
      const c = await ui.elegir({ nombre: T.nombre, color: T.color, paso: 'Hipótesis fantástica', texto: D.FANTASIA.intro, pregunta: 'Elige un comienzo:', opciones: D.FANTASIA.comienzos.map((t, k) => ({ id: String(k), t })) });
      const inicio = D.FANTASIA.comienzos[+c];
      let txt = '';
      for (; ;) {
        const r = await ui.escribir({ nombre: T.nombre, color: T.color, paso: 'Hipótesis fantástica', pregunta: inicio, placeholder: 'Continúa la pregunta e imagina qué pasaría…', largo: true, min: 20 });
        txt = r.texto; if (txt.split(/\s+/).filter(Boolean).length >= 10) break;
        await ui.aviso({ nombre: T.nombre, color: T.color, paso: 'Hipótesis fantástica', texto: '¡Un poquito más! Escribe al menos 10 palabras: qué pasaría primero, y qué pasaría después.', botones: [{ t: 'Seguir escribiendo', pri: true, v: 'ok' }] });
      }
      ev('fantasia', { texto: txt });
      await ui.aviso({ nombre: T.nombre, color: T.color, paso: 'Hipótesis fantástica', ok: true, texto: `«${inicio} ${txt}» ¡Me encanta! Esta no se mide con el segurómetro: sirve para imaginar consecuencias, que también es pensar.`, botones: [{ t: 'Continuar', pri: true, v: 'ok' }] });
      const nivel = G.nivel2 ? 2 : 1;
      await ui.dialogo(D.FINAL(nivel).slice(0, 1), D.P, paso());
      ui.cerrar(); await escena.cruzar();
      await ui.dialogo(D.FINAL(nivel).slice(1), D.P, paso());
      const res = estado.completar(ID, { nivel, calidad: 'solida', errores: G.errores, textoLibre: `${inicio} ${txt}` });
      G = nuevo(); G.paso = 'hecho'; ui.cerrar();
      celebrar(res, 'solida', { reto: 'El semáforo de la calle 10', texto: 'Separaste lo que sabías de lo que suponías, mediste tus hipótesis con el segurómetro y las dijiste con las palabras justas.' });
      return;
    }
    if (G.paso === 'hecho') {
      const v = await ui.aviso({ nombre: T.nombre, color: T.color, paso: 'Reto superado', ok: true, texto: '¿Otra vez esperando el semáforo? Podemos repetir el juego de las hipótesis: queda en tu registro, aunque ya no da semillas.', botones: [{ t: 'Repetir el reto', pri: true, v: 'rep' }, { t: 'Seguir explorando', v: 'no' }] });
      if (v === 'rep') { G = nuevo(); escena.reiniciar(); estado.iniciar(ID); guardar(); return flujo(); }
      ui.cerrar();
    }
  }
  return {
    id: ID, fase: () => G.paso === 'inicio' ? 'inicio' : G.paso === 'hecho' ? 'hecho' : 'investigar',
    etiqueta: () => escena.ocupada() ? null : G.paso === 'hecho' ? 'Saludar a Tomás' : G.paso === 'inicio' ? 'Hablar con Tomás' : 'Seguir con Tomás',
    async interactuar() { try { await flujo(); } catch (e) { cerrado(e); guardar(); toast('Puedes retomar el reto cuando quieras: tu avance quedó guardado.'); } },
  };
}
