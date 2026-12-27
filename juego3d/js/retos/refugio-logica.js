// Lógica de «El acertijo del refugio»: tabla de deducción con comprobación pista por pista.
import * as D from './refugio-datos.js?v=12';
import { preguntar, tarjetaApoyo, crearRetoPorPasos } from './motor.js?v=12';

const L = { c: D.COLORES, n: D.NOMBRES, b: D.BEBIDAS, f: D.COMIDAS, o: D.OBJETOS }, FILA = { c: 'Color de carpa', n: 'Persona', b: 'Bebida', f: 'Comida', o: 'Objeto' }, FILAS = ['c', 'n', 'b', 'f', 'o'];
const vacia = () => [-1, -1, -1, -1, -1];
// tabla: {c:[...5], n:[...], o:[...]} con índices o -1
function cumple(p, T) {
  const pa = T[p.a[0]].indexOf(p.a[1]);
  if (p.k === 'en') { const v = T[p.a[0]][p.pos]; return pa >= 0 ? pa === p.pos : v >= 0 ? false : null; }
  const pb = T[p.b[0]].indexOf(p.b[1]);
  if (p.k === 'mismo') {   // si una de las dos ya está ubicada y en esa carpa hay otro valor, se rompe
    if (pa >= 0 && pb >= 0) return pa === pb;
    if (pa >= 0 && T[p.b[0]][pa] >= 0) return false;
    if (pb >= 0 && T[p.a[0]][pb] >= 0) return false;
    return null;
  }
  if (pa < 0 || pb < 0) return null;
  if (p.k === 'izqJusto') return pa + 1 === pb;
  return Math.abs(pa - pb) === 1;
}
export function crearRefugio(ctx) {
  const Q = D.P.omar, paso = 'Reto · El acertijo del refugio';
  let usadas = new Set();
  const pistasHtml = () => `<ol class="pistas">${D.PISTAS.map((p, k) => `<li data-k="${k}" class="${usadas.has(k) ? 'usada' : ''}" onclick="this.classList.toggle('usada')" title="Toca para tacharla">${p.t}</li>`).join('')}</ol><p class="rnota">Toca una pista para tacharla cuando ya la hayas usado. Adaptación del «acertijo de la cebra», publicado en <i>Life International</i> (1962) y atribuido a Einstein sin pruebas.</p>`;
  const tablaHtml = T => `<div class="acertijo"><table><thead><tr><th></th>${[1, 2, 3, 4, 5].map(k => `<th>Carpa ${k}</th>`).join('')}</tr></thead><tbody>${FILAS.map(f => `<tr><th>${FILA[f]}</th>${[0, 1, 2, 3, 4].map(k => `<td><select name="${f}${k}" aria-label="${FILA[f]} de la carpa ${k + 1}"><option value="-1">—</option>${L[f].map((v, i) => `<option value="${i}" ${T[f][k] === i ? 'selected' : ''}>${v}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table><p class="rnota">← izquierda · carpas en fila, vistas desde donde está Ómar · derecha → (en el celular, desliza la tabla hacia los lados)</p></div><details open><summary>Las 15 pistas de la libreta</summary>${pistasHtml()}</details>`;
  return crearRetoPorPasos({
    ...ctx, id: 'refugio', quien: Q, nombre: 'El acertijo del refugio',
    logro: 'Resolviste un acertijo de deducción: cada pista descartó posibilidades hasta llegar a una conclusión necesaria.',
    restaurar: G => ctx.escena.destapar(G.paso === 'hecho'),
    etiqueta: (p, G) => G.paso === 'hecho' ? 'Saludar a Ómar' : 'Hablar con Ómar, el guía',
    pasos: {
      inicio: async () => { await ctx.ui.dialogo(D.INTRO, D.P, paso); return 'tabla'; },
      tabla: async (G, a) => {
        if (!G.x.T || !G.x.T.f) G.x.T = { c: vacia(), n: vacia(), b: vacia(), f: vacia(), o: vacia() };
        const T = G.x.T; usadas = new Set(G.x.usadas || []);
        G.x.fallos = G.x.fallos || 0;
        for (; ;) {
          const r = await ctx.ui.tablero({ nombre: Q.nombre, color: Q.color, paso: 'Tabla de deducción', html: `<p class="rq">¿Quién tiene la brújula? Las cinco carpas están en fila: la 1 a la izquierda y la 5 a la derecha. Completa la tabla con las pistas: cada color, persona, bebida, comida y objeto va en una sola carpa.</p>${tablaHtml(T)}`, botones: [{ t: 'Comprobar la tabla', pri: true, v: 'ok' }, { t: '¿Cómo empiezo?', v: 'estrategia' }, { t: 'Revisar lo que llevo', v: 'revisar' }] });
          for (const [k, v] of Object.entries(r.datos)) T[k[0]][+k[1]] = +v;
          G.x.usadas = [...document.querySelectorAll('#retoUI ol.pistas li.usada')].map(li => +li.dataset.k);
          a.guardar();
          if (r.v === 'estrategia') { a.ev('ayuda', { en: 'estrategia' }); await ctx.ui.html({ nombre: Q.nombre, color: Q.color, paso, html: tarjetaApoyo('Cómo atacar un acertijo de lógica', D.ESTRATEGIA), botones: [{ t: 'Volver a la tabla', pri: true, v: 'ok' }] }); continue; }
          if (r.v === 'revisar') {
            a.ev('ayuda', { en: 'revisar' }); let bien = 0, mal = 0;
            for (const f of FILAS) T[f].forEach((v, k) => { if (v >= 0) v === D.SOL[f][k] ? bien++ : mal++; });
            await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, texto: bien + mal === 0 ? 'Todavía no has llenado ninguna casilla.' : `De las ${bien + mal} casillas que llenaste, ${bien} están bien y ${mal} hay que revisarlas.`, botones: [{ t: 'Volver a la tabla', pri: true, v: 'ok' }] });
            continue;
          }
          const vacias = FILAS.reduce((s, f) => s + T[f].filter(v => v < 0).length, 0);
          const repetida = FILAS.find(f => new Set(T[f].filter(v => v >= 0)).size !== T[f].filter(v => v >= 0).length);
          const rota = D.PISTAS.findIndex(p => cumple(p, T) === false);
          let msg = '';
          if (repetida) msg = `En la fila «${FILA[repetida]}» repetiste un valor: cada uno va en una sola carpa.`;
          else if (rota >= 0) msg = `Tu tabla no cumple la pista ${rota + 1}: «${D.PISTAS[rota].t}»`;
          else if (vacias) msg = `Vas bien: lo que llevas no contradice ninguna pista. Faltan ${vacias} casillas.`;
          if (!msg) break;
          if (repetida || rota >= 0) { G.x.fallos++; G.errores++; a.ev('tabla', { ok: false, rota }); }
          await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok: (!repetida && rota < 0) ? undefined : false, texto: msg + (G.x.fallos === 2 ? ' Te dejo una estrategia: pide «¿Cómo empiezo?».' : ''), botones: [{ t: 'Volver a la tabla', pri: true, v: 'ok' }] });
        }
        a.ev('tabla', { ok: true });
        await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok: true, titulo: '¡Tabla completa!', texto: 'Cumple las quince pistas. Y como el acertijo tiene una sola solución, no hay otra posible.', botones: [{ t: 'Continuar', pri: true, v: 'ok' }] });
        return 'preguntas';
      },
      preguntas: async (G, a) => { await preguntar(ctx.ui, a.ev, D.DONDE, Q, 'La brújula'); G.errores += await preguntar(ctx.ui, a.ev, D.REFLEXION, Q, 'Deducir o suponer'); if (G.x.fallos <= 1) { G.nivel2 = true; a.ev('nivel', { nivel: 2 }); return 'agua'; } return 'final'; },
      agua: async (G, a) => { await preguntar(ctx.ui, a.ev, D.AGUA, Q, 'Nivel 2 · ¿Quién toma agua?'); return 'final'; },
      final: async () => { ctx.escena.destapar(true); await ctx.ui.dialogo(D.FINAL, D.P, paso); return 'fin'; },
    },
  });
}
