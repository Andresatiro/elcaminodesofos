// Lógica de los gatos de los anagramas: 5 palabras por visita, primero las que no se han resuelto.
import { GATOS, normal } from './gatos-datos.js?v=12';
import { gato, globo } from './props.js?v=12';
import { cerrado } from './motor.js?v=12';

export function crearGato(id, scene, x, z, { ui, estado, toast, sonido }) {
  const D = GATOS[id], G3 = gato(scene, x, z, D.colores, Math.random() * 6);
  const quien = { nombre: D.nombre, color: D.colores[0] };
  const miau = globo('miau'); miau.scale.set(1.2, .75, 1); miau.position.set(x, G3.g.position.y + 1.3, z); scene.add(miau);
  let jugando = false;
  async function jugar() {
    const hechas = estado.datosGato(id).resueltas;
    const pend = D.lista.filter(l => !hechas.includes(l[1])), resto = D.lista.filter(l => hechas.includes(l[1]));
    const ronda = [...pend.sort(() => Math.random() - .5), ...resto.sort(() => Math.random() - .5)].slice(0, 5);
    await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: 'Anagramas', texto: D.intro + ' Te propongo cinco. Por cada dos distintas que resuelvas te doy una semilla de frailejón (hasta tres).', botones: [{ t: 'Jugar', pri: true, v: 'ok' }] });
    let bien = 0;
    for (let k = 0; k < ronda.length; k++) {
      const [pal, sol, pista] = ronda[k]; let ayuda = 0;
      for (; ;) {
        const r = await ui.escribir({ nombre: quien.nombre, color: quien.color, paso: `Anagrama ${k + 1} de ${ronda.length}`, html: `<p class="anagrama" aria-label="Palabra ${pal}">${pal.split('').map(c => c === ' ' ? '<i></i>' : `<b>${c}</b>`).join('')}</p>`, pregunta: `¿Qué ${D.tema} se esconde aquí?`, placeholder: 'Escribe tu respuesta', extra: [{ t: ayuda === 0 ? 'Pista' : ayuda === 1 ? 'Otra pista' : 'Ver la respuesta', v: 'ayuda' }, { t: 'Saltar', v: 'saltar' }] });
        if (r.v === 'saltar') break;
        if (r.v === 'ayuda') {
          if (ayuda === 0) await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: 'Pista', texto: pista, botones: [{ t: 'Volver', pri: true, v: 'ok' }] });
          else if (ayuda === 1) await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: 'Pista', texto: `Empieza por «${sol[0]}» y tiene ${normal(sol).length} letras.`, botones: [{ t: 'Volver', pri: true, v: 'ok' }] });
          else { await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: 'Respuesta', texto: `Era «${sol}». Esta no cuenta, pero ya la conoces para la próxima.`, botones: [{ t: 'Siguiente', pri: true, v: 'ok' }] }); break; }
          ayuda++; continue;
        }
        const resp = normal(r.texto);
        if (resp === normal(sol)) { bien++; const g = estado.gato(id, sol); sonido?.(); await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: `Anagrama ${k + 1}`, ok: true, titulo: '¡Miau, sí!', texto: `${pal} → ${sol}.` + (g.nuevas ? ` Ganaste ${g.nuevas} semilla${g.nuevas > 1 ? 's' : ''} de frailejón.` : ''), botones: [{ t: 'Siguiente', pri: true, v: 'ok' }] }); break; }
        const mismas = [...resp].sort().join('') === [...normal(pal)].sort().join('');
        await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: `Anagrama ${k + 1}`, ok: false, texto: mismas ? `«${r.texto}» usa las mismas letras, ¡bien! Pero no es el ${D.tema} que pienso.` : `Usa solo las letras de ${pal}, todas y una vez cada una.`, botones: [{ t: 'Intentar de nuevo', pri: true, v: 'ok' }] });
      }
    }
    const g = estado.datosGato(id);
    await ui.aviso({ nombre: quien.nombre, color: quien.color, paso: 'Anagramas', ok: bien > 0, texto: `Resolviste ${bien} de ${ronda.length}. En total llevas ${g.resueltas.length} de ${D.lista.length} y ${g.semillas} de 3 semillas conmigo. Vuelve cuando quieras: siempre tengo palabras nuevas.`, botones: [{ t: 'Prrr, gracias', pri: true, v: 'ok' }] });
    ui.cerrar();
  }
  return {
    id: 'gato-' + id, marca: 'G', centro: G3.g.position, nombre: 'Gato ' + D.nombre,
    puntos: () => [{ tipo: 'gato', id, x, z, r: 2.4 }],
    fase: () => estado.datosGato(id).semillas >= 3 ? 'hecho' : 'inicio',
    etiqueta: () => jugando ? null : `Acercarte a ${D.nombre}, el gato`,
    async interactuar() { jugando = true; try { await jugar(); } catch (e) { cerrado(e); } jugando = false; },
    update(dt, t, jug) { const d = Math.hypot(jug.x - x, jug.z - z); G3.update(t, d < 4); miau.visible = !jugando && d < 18 && d > 2.5 && Math.sin(t * 1.3) > -.2; miau.position.y = G3.g.position.y + 1.3 + Math.sin(t * 2) * .05; },
  };
}
