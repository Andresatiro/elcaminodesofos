// Lógica de «El puente de las falacias».
import * as D from './puente-datos.js?v=12';
import { preguntar, tarjetaApoyo, crearRetoPorPasos } from './motor.js?v=12';

export function crearPuente(ctx) {
  const Q = D.P.rosalba, paso = 'Reto · El puente de las falacias';
  const F = id => D.FALACIAS.find(f => f.id === id);
  return crearRetoPorPasos({
    ...ctx, id: 'puente', quien: Q, nombre: 'El puente de las falacias',
    logro: 'Reconociste seis falacias en mensajes virales y distinguiste una advertencia confiable de un rumor.',
    restaurar: G => ctx.escena.tablas(G.paso === 'hecho' ? 6 : (G.x.arregladas || 0)),
    etiqueta: (p, G) => G.paso === 'hecho' ? 'Saludar a doña Rosalba' : 'Hablar con doña Rosalba',
    pasos: {
      inicio: async () => { await ctx.ui.dialogo(D.INTRO, D.P, paso); await ctx.ui.html({ nombre: 'Las falacias más comunes', paso, html: tarjetaApoyo('Tablas flojas del razonamiento', D.FALACIAS.map(f => `<b>${f.t}:</b> ${f.def}`)), botones: [{ t: 'A revisar las tablas', pri: true, v: 'ok' }] }); return 'mensajes'; },
      mensajes: async (G, a) => {
        G.x.arregladas = G.x.arregladas || 0; let apoyo = false;
        for (let k = G.x.arregladas; k < D.MENSAJES.length; k++) {
          const M = D.MENSAJES[k];
          for (; ;) {
            const v = await ctx.ui.elegir({ nombre: Q.nombre, color: Q.color, paso: `Tabla ${k + 1} de ${D.MENSAJES.length}`, texto: M.t, pregunta: '¿Qué falacia tiene este mensaje?', opciones: M.opciones.map(id => ({ id, t: F(id).t })), extra: [{ t: 'Ver las falacias', v: 'lista' }] });
            if (v === 'lista') { a.ev('ayuda', { en: M.id }); await ctx.ui.html({ nombre: 'Las falacias', paso, html: tarjetaApoyo('Tablas flojas del razonamiento', D.FALACIAS.map(f => `<b>${f.t}:</b> ${f.def}`)), botones: [{ t: 'Volver al mensaje', pri: true, v: 'ok' }] }); continue; }
            const ok = v === M.ok; a.ev('falacia', { en: M.id, op: v, ok }); if (!ok) G.errores++;
            await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso, ok, titulo: ok ? `${F(M.ok).t}: tabla cambiada` : 'Esa tabla sigue floja', texto: ok ? M.fb : `No es exactamente «${F(v).t.toLowerCase()}»: ${F(v).def.toLowerCase()} Revisa qué hace el mensaje.`, botones: [{ t: ok ? 'Siguiente tabla' : 'Intentar de nuevo', pri: true, v: 'ok' }] });
            if (!ok && G.errores >= 2 && !apoyo) { apoyo = true; a.ev('nivel', { nivel: 0, motivo: 'apoyo falacias' }); await ctx.ui.html({ nombre: 'Tarjeta de apoyo', paso, html: tarjetaApoyo('Tres preguntas antes de reenviar', ['¿Ataca a alguien o discute la idea?', '¿Cuántos casos tiene y de quién viene?', '¿Hay otra explicación u otras opciones?']), botones: [{ t: 'Entendido', pri: true, v: 'ok' }] }); }
            if (ok) break;
          }
          G.x.arregladas = k + 1; ctx.escena.tablas(k + 1); a.guardar();
        }
        if (G.errores === 0) { G.nivel2 = true; a.ev('nivel', { nivel: 2 }); return 'nivel2'; }
        return 'final';
      },
      nivel2: async (G, a) => { await ctx.ui.aviso({ nombre: Q.nombre, color: Q.color, paso: 'Nivel 2', ok: true, titulo: '¡Ni una tabla floja!', texto: 'Cambiaste las seis sin equivocarte. Ahora, cuidado: no todo mensaje alarmante es falaz.', botones: [{ t: 'Continuar', pri: true, v: 'ok' }] }); await preguntar(ctx.ui, a.ev, D.TRAMPA, Q, 'Nivel 2 · ¿Falacia o advertencia?'); await preguntar(ctx.ui, a.ev, D.REESCRIBIR, Q, 'Nivel 2 · Sin falacia'); return 'final'; },
      final: async () => { await ctx.ui.dialogo(D.FINAL, D.P, paso); return 'fin'; },
    },
  });
}
