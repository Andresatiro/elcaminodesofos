// Lógica de «La cartelera de Villa Restrepo».
import * as D from './cartelera-datos.js?v=12';
import { preguntar, clasificar, tarjetaApoyo, crearRetoPorPasos } from './motor.js?v=12';

export function crearCartelera(ctx) {
  const Q = D.P.gloria, paso = 'Reto · La cartelera de Villa Restrepo';
  const cartas = () => `<div class="rcard">${D.CARTAS.map(c => `<p><b>${c.autor}:</b> ${c.t}</p>`).join('')}</div>`;
  return crearRetoPorPasos({
    ...ctx, id: 'cartelera', quien: Q, nombre: 'La cartelera de Villa Restrepo',
    logro: 'Distinguiste opinar de argumentar, encontraste la tesis y reconstruiste la estructura de un texto argumentativo.',
    repetir: '¿Volvemos a leer las cartas? Queda en tu registro, aunque ya no da semillas.',
    restaurar: G => ctx.escena.nota(G.paso === 'hecho'),
    etiqueta: (p, G) => G.paso === 'hecho' ? 'Saludar a doña Gloria' : 'Leer la cartelera con doña Gloria',
    pasos: {
      inicio: async () => { await ctx.ui.dialogo(D.INTRO, D.P, paso); await ctx.ui.html({ nombre: 'La cartelera', paso, html: cartas(), botones: [{ t: 'Ya las leí', pri: true, v: 'ok' }] }); return 'clasificar'; },
      clasificar: async (G, a) => { const r = await clasificar(ctx.ui, a.ev, { items: D.CLASIFICAR, categorias: D.CATS, pregunta: '¿Esta carta opina o argumenta?', quien: Q, paso: 'Opinar o argumentar', apoyo: tarjetaApoyo('¿Opina o argumenta?', D.APOYO), ayuda: 'Busca palabras como «porque», «primero», «por eso»: suelen anunciar razones.' }); G.errores += r.errores; return 'tesis'; },
      tesis: async (G, a) => { G.errores += await preguntar(ctx.ui, a.ev, D.TESIS, Q, 'La tesis'); return 'orden'; },
      orden: async (G, a) => {
        await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, texto: 'Se me cayó la carta de Marcela y se desordenó. Ármala otra vez: los textos argumentativos tienen una estructura.', botones: [{ t: 'Ordenar', pri: true, v: 'ok' }] });
        let f = 0;
        for (; ;) {
          const r = await ctx.ui.ordenar({ nombre: Q.nombre, color: Q.color, paso: 'Superestructura', pregunta: 'Toca las partes en orden:', piezas: [...D.PIEZAS].sort(() => Math.random() - .5), extra: [{ t: 'Pedir una pista', v: 'ayuda' }] });
          if (r === 'ayuda') { a.ev('ayuda', { en: 'orden' }); await ctx.ui.aviso({ nombre: 'Pista', paso, texto: D.PISTA_ORDEN, botones: [{ t: 'Volver a ordenar', pri: true, v: 'ok' }] }); continue; }
          if (r.join('') === D.ORDEN) { await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok: true, titulo: 'Carta armada', texto: 'Tema, tesis, dos argumentos y conclusión: la superestructura completa.', botones: [{ t: 'Continuar', pri: true, v: 'ok' }] }); break; }
          f++; G.errores++; a.ev('orden', { orden: r.join(''), ok: false });
          await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok: false, titulo: 'Todavía no', texto: f >= 2 ? D.PISTA_ORDEN : 'Lee la carta en voz alta: ¿se entiende primero de qué se habla y luego qué se propone?', botones: [{ t: 'Intentar de nuevo', pri: true, v: 'ok' }] });
        }
        return 'funcion';
      },
      funcion: async (G, a) => { G.errores += await preguntar(ctx.ui, a.ev, D.FUNCION, Q, 'Superestructura'); G.errores += await preguntar(ctx.ui, a.ev, D.TIPO, Q, 'Tipos de texto argumentativo'); if (G.errores === 0) { G.nivel2 = true; a.ev('nivel', { nivel: 2 }); return 'comparar'; } return 'final'; },
      comparar: async (G, a) => { await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso: 'Nivel 2', ok: true, titulo: 'Lees como presidenta de Junta', texto: 'No te equivocaste ni una vez. Entonces te pregunto algo más difícil.', botones: [{ t: 'A ver', pri: true, v: 'ok' }] }); await preguntar(ctx.ui, a.ev, D.COMPARAR, Q, 'Nivel 2 · Comparar argumentos'); return 'final'; },
      final: async () => { await ctx.ui.dialogo(D.FINAL, D.P, paso); ctx.escena.nota(true); return 'fin'; },
    },
  });
}
