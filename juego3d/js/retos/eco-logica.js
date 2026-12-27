// Lógica de «El eco de la montaña» (analogías).
import * as D from './eco-datos.js?v=12';
import { tarjetaApoyo, crearRetoPorPasos } from './motor.js?v=12';

export function crearEco(ctx) {
  const Q = D.P.eco, paso = 'Reto · El eco de la montaña';
  const R = id => D.RELACIONES.find(r => r.id === id);
  return crearRetoPorPasos({
    ...ctx, id: 'eco', quien: Q, nombre: 'El eco de la montaña',
    logro: 'Completaste analogías descubriendo la relación entre las palabras, no solo su significado.',
    repetir: '¡Otra vez… otra vez… otra vez! ¿Jugamos de nuevo? Queda en tu registro, aunque ya no da semillas.',
    etiqueta: (p, G) => G.paso === 'hecho' ? 'Gritarle a la peña' : 'Hablarle a la peña del eco',
    pasos: {
      inicio: async () => { await ctx.ui.dialogo(D.INTRO, D.P, paso); return 'analogias'; },
      analogias: async (G, a) => {
        let apoyo = false;
        for (let k = G.x.k || 0; k < D.ANALOGIAS.length; k++) {
          const A = D.ANALOGIAS[k]; ctx.escena.hablar(true);
          for (; ;) {
            const v = await ctx.ui.elegir({ nombre: Q.nombre, color: Q.color, paso: `Analogía ${k + 1} de ${D.ANALOGIAS.length}`, texto: (() => { const b = A.pregunta.replace('…', ''), w = b.split(' '); return `«${b.toUpperCase()}… ${w.slice(-2).join(' ')}… ${w.slice(-1)[0]}…»`; })(), pregunta: A.pregunta, opciones: A.opciones, extra: [{ t: 'Pedir una pista', v: 'ayuda' }] });
            if (v === 'ayuda') { a.ev('ayuda', { en: A.id }); await ctx.ui.aviso({ nombre: 'Pista', paso, texto: `Di la relación del primer par en una frase. Aquí es: «${R(A.rel).t.toLowerCase()}».`, botones: [{ t: 'Volver', pri: true, v: 'ok' }] }); continue; }
            const o = A.opciones.find(x => x.id === v); a.ev('analogia', { en: A.id, op: v, ok: o.ok });
            if (!o.ok) G.errores++;
            const completa = A.pregunta.replace('…', ' ' + A.opciones.find(x => x.ok).t);
            await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok: o.ok, titulo: o.ok ? `¡${A.opciones.find(x => x.ok).t.toUpperCase()}… ${A.opciones.find(x => x.ok).t}…!` : `¿${o.t}…? ¿${o.t}…? Mmm…`, texto: o.ok ? `${completa}. ${A.fb}` : 'El eco no queda satisfecho. Piensa en la relación del primer par y busca la misma en el segundo.', botones: [{ t: o.ok ? 'Siguiente' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
            if (!o.ok && G.errores >= 2 && !apoyo) { apoyo = true; a.ev('nivel', { nivel: 0, motivo: 'apoyo analogías' }); await ctx.ui.html({ nombre: 'Tarjeta de apoyo', paso, html: tarjetaApoyo('Cómo resolver una analogía', D.APOYO), botones: [{ t: 'Entendido', pri: true, v: 'ok' }] }); }
            if (o.ok) break;
          }
          G.x.k = k + 1; a.guardar();
        }
        ctx.escena.hablar(false);
        if (G.errores === 0) { G.nivel2 = true; a.ev('nivel', { nivel: 2 }); return 'relaciones'; }
        return 'final';
      },
      relaciones: async (G, a) => {
        await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso: 'Nivel 2', ok: true, titulo: '¡PERFECTO… perfecto… perfecto…!', texto: 'Ahora al revés: yo digo la analogía completa y tú me dices qué relación tiene.', botones: [{ t: 'A ver', pri: true, v: 'ok' }] });
        for (const N of D.NIVEL2) {
          for (; ;) {
            const v = await ctx.ui.elegir({ nombre: Q.nombre, color: Q.color, paso: 'Nivel 2 · Nombrar la relación', texto: N.t, pregunta: '¿Qué relación hay en cada par?', opciones: N.ops.map(id => ({ id, t: R(id).t })) });
            const ok = v === N.ok; a.ev('relacion', { en: N.id, op: v, ok });
            await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok, texto: ok ? `Sí: ${R(N.ok).t.toLowerCase()}.` : 'Dilo en una frase con el primer par y vuelve a intentarlo.', botones: [{ t: ok ? 'Siguiente' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
            if (ok) break;
          }
        }
        return 'final';
      },
      final: async () => { await ctx.ui.dialogo(D.FINAL, D.P, paso); return 'fin'; },
    },
  });
}
