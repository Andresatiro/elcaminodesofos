// Lógica de «El ensayo que se llevó el viento»: recoger hojas → reconocer la función de cada una → estrategias → contraargumento → (conclusión).
import * as D from './ensayo-datos.js?v=12';
import { preguntar, clasificar, tarjetaApoyo, crearRetoPorPasos } from './motor.js?v=12';

export function crearEnsayo(ctx) {
  const Q = D.P.lucia, paso = 'Reto · El ensayo que se llevó el viento';
  const reto = crearRetoPorPasos({
    ...ctx, id: 'ensayo', quien: Q, nombre: 'El ensayo que se llevó el viento',
    logro: 'Reconstruiste un ensayo argumentativo: tesis, argumentos, contraargumento y conclusión, y reconociste sus estrategias.',
    restaurar: G => ctx.escena.hojas(G.paso === 'buscar' ? (G.x.vistas || []) : G.paso === 'inicio' ? [] : D.HOJAS.map(h => h.id)),
    etiqueta: (p, G) => {
      if (p.tipo === 'npc') return G.paso === 'hecho' ? 'Saludar a Lucía' : G.paso === 'buscar' ? `Hablar con Lucía (${(G.x.vistas || []).length} de 6 hojas)` : 'Hablar con Lucía, la guardaparques';
      return G.paso === 'buscar' && !(G.x.vistas || []).includes(p.id) ? 'Recoger la hoja' : null;
    },
    objeto: async (p, G, a) => {
      G.x.vistas = G.x.vistas || []; if (G.x.vistas.includes(p.id)) return;
      G.x.vistas.push(p.id); ctx.escena.hojas(G.x.vistas); a.ev('pista', { pista: p.id }); a.guardar(); ctx.sonido?.();
      const h = D.HOJAS.find(x => x.id === p.id);
      ctx.toast(G.x.vistas.length < 6 ? `Hoja recogida (${G.x.vistas.length} de 6): «${h.titulo}»` : '¡Tienes las seis hojas! Llévaselas a Lucía.', 3200);
      if (G.x.vistas.length === 6) a.ir('ordenar');
    },
    pasos: {
      inicio: async (G) => { await ctx.ui.dialogo(D.INTRO, D.P, paso); G.x.vistas = []; return 'buscar'; },
      buscar: async (G) => { await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, texto: `Llevas ${(G.x.vistas || []).length} de 6 hojas. Buscan entre los frailejones: brillan un poco.`, botones: [{ t: 'Seguir buscando', pri: true, v: 'ok' }] }); return 'pausa'; },
      ordenar: async (G, a) => {
        await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, texto: '¡Las seis! Pero se revolvieron. Cada hoja es una parte del ensayo: léela y dime qué función cumple. Las palabras en negrita son la pista.', botones: [{ t: 'Empezar', pri: true, v: 'ok' }] });
        const items = [...D.HOJAS].sort(() => Math.random() - .5).map(h => ({ id: h.id, t: h.t.replace(/<\/?b>/g, ''), ok: h.fn, fb: { [h.fn]: D.FB_FUNCION[h.fn].ok, ok: D.FB_FUNCION[h.fn].otra }, ayuda: D.FB_FUNCION[h.fn].otra }));
        const r = await clasificar(ctx.ui, a.ev, { items, categorias: D.FUNCIONES, pregunta: '¿Qué función cumple esta hoja en el ensayo?', quien: Q, paso: 'Las partes del ensayo', apoyo: tarjetaApoyo('Las partes de un ensayo argumentativo', D.APOYO_FUNCION), ayuda: 'Mira las primeras palabras de la hoja.' });
        G.errores += r.errores; if (r.errores) a.ev('orden', { ok: false, errores: r.errores });
        await ctx.ui.html({ nombre: Q.nombre, color: Q.color, paso: 'El ensayo armado', html: `<div class="rcard"><h3>${D.TITULO}</h3>${D.HOJAS.map(h => `<p><small style="color:#5A1745;font-weight:700;text-transform:uppercase;letter-spacing:.04em">${D.ETIQUETA[h.fn]}</small><br>${h.t}</p>`).join('')}<p class="rnota">Mira el camino: tema → tesis → razones → objeción respondida → síntesis y propuesta. Las expresiones en negrita son los conectores que guían al lector.</p></div>`, botones: [{ t: 'Continuar', pri: true, v: 'ok' }] });
        return 'estrategias';
      },
      estrategias: async (G, a) => {
        const r = await clasificar(ctx.ui, a.ev, { items: D.FRAGMENTOS, categorias: D.ESTRATEGIAS, pregunta: '¿Qué estrategia argumentativa usa este fragmento?', quien: Q, paso: 'Estrategias argumentativas', apoyo: tarjetaApoyo('Estrategias argumentativas', ['<b>Pregunta retórica:</b> no espera respuesta; ya la trae implícita.', '<b>Analogía:</b> compara con algo conocido.', '<b>Cita de autoridad:</b> suma la voz de un experto.', '<b>Causa y consecuencia:</b> presenta una idea como resultado lógico («por eso», «en consecuencia»).']), ayuda: 'Fíjate en la forma: ¿es una pregunta?, ¿compara?, ¿cita a alguien?, ¿usa «por eso» o «en consecuencia»?' });
        G.errores += r.errores; G.errores += await preguntar(ctx.ui, a.ev, D.CONTRA, Q, 'Contraargumento');
        if (G.errores <= 1) { G.nivel2 = true; a.ev('nivel', { nivel: 2 }); return 'conclusion'; }
        return 'final';
      },
      conclusion: async (G, a) => { await preguntar(ctx.ui, a.ev, D.CONCLUSIONES, Q, 'Nivel 2 · La conclusión'); return 'final'; },
      final: async () => { await ctx.ui.dialogo(D.FINAL, D.P, paso); return 'fin'; },
    },
  });
  return reto;
}
