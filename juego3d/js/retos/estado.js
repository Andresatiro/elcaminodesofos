// Registro de los retos y economía simbólica (semillas de frailejón).
// Capa de evaluación: no toca las calificaciones ni las plumas de las misiones de la plataforma.
export const TIENDA = [
  { id: 'lector', nombre: 'Gafas de lector', precio: 6, tipo: 'util', slot: 'cara', desc: 'Las pistas de los retos brillan y se notan desde más lejos.' },
  { id: 'brujula', nombre: 'Brújula del explorador', precio: 8, tipo: 'util', desc: 'Marca en el minimapa los retos escondidos de cada territorio.' },
  { id: 'binoculos', nombre: 'Binóculos', precio: 6, tipo: 'util', desc: 'Cuando oigas un pájaro, podrás verlo de cerca y anotarlo en tu libreta de aves.' },
  { id: 'neumatico', nombre: 'Neumático flotador', precio: 10, tipo: 'util', desc: 'Baja por el río Combeima hasta Llanitos, o por la quebrada desde La Cueva hasta El Rancho, en pocos segundos.' },
  { id: 'patineta', nombre: 'Patineta', precio: 10, tipo: 'util', montura: true, desc: 'Te mueves más rápido por calles y senderos.' },
  { id: 'aladelta', nombre: 'Ala delta', precio: 16, tipo: 'util', desc: 'Vuela entre las seis atalayas del camino (al comienzo y al final de cada territorio) y mira el mapa desde el aire.' },
  { id: 'bici', nombre: 'Bicicleta', precio: 14, tipo: 'util', montura: true, desc: 'La forma más rápida de subir por el cañón.' },
  { id: 'sombrero', nombre: 'Sombrero de paja', precio: 4, tipo: 'estilo', slot: 'cabeza', desc: 'Para el sol de la calle 10.' },
  { id: 'gorro', nombre: 'Gorro de lana', precio: 3, tipo: 'estilo', slot: 'cabeza', desc: 'Para el frío del páramo.' },
  { id: 'ruana', nombre: 'Ruana', precio: 5, tipo: 'estilo', slot: 'espalda', desc: 'Abrigo tradicional de la montaña.' },
];
export const INSIGNIAS_RETO = {
  sendero: 'Detective de argumentos', semaforo: 'Constructor de hipótesis', panoptico: 'Detective del Panóptico', voceador: 'Corrector de titulares',
  cartelera: 'Lector de tesis', puente: 'Cazador de falacias', refugio: 'Lógica de montaña', eco: 'Oído de analogías', ensayo: 'Ensayista del páramo',
};
// economía: 5 semillas por reto completado, +1 por nivel 2 con argumento sólido, +1 sin ayudas (solo la primera vez);
// cada gato da hasta 3 semillas (1 por cada 2 anagramas distintos) y la libreta de aves hasta 3 (1 por cada 3 especies).
// Con 9 retos (6 + 1 + 1), 3 gatos y 9 aves: 84 semillas posibles; la tienda cuesta 82 (hay que hacer casi todo para tenerlo todo).
// Boletos de chiva: 1 por cada reto terminado en nivel 2 con argumento completo (la primera vez) y 2 por cada territorio superado.
export const ECONOMIA = { base: 6, nivel2: 1, sinAyudas: 1, gatoMax: 3, avesMax: 3, boletoNivel2: 1, boletoTerritorio: 2 };

export function crearEstado(codigoFn) {
  const clave = () => 'sofos-retos-v1:' + (codigoFn() || 'local');
  const vacio = () => ({ semillas: 0, inventario: [], montura: '', retos: {}, insignias: [], gatos: {}, maximas: [], aves: [], semillasAves: 0, boletos: 0, paradas: [], territorios: [] });
  const leer = () => { try { return Object.assign(vacio(), JSON.parse(localStorage.getItem(clave()) || 'null') || {}); } catch (e) { return vacio(); } };
  const escribir = d => { try { localStorage.setItem(clave(), JSON.stringify(d)); } catch (e) { } };
  const api = {
    datos: leer,
    reto(id) { const d = leer(); return d.retos[id] || null; },
    // abre un intento nuevo y lo deja registrado
    iniciar(id) {
      const d = leer(); const r = d.retos[id] || { intentos: 0, completado: false, veces: 0, mejor: null, historial: [] };
      r.intentos++; r.actual = { inicio: new Date().toISOString(), nivel: 1, pistas: [], ayudas: 0, eventos: [] };
      d.retos[id] = r; escribir(d); return r;
    },
    evento(id, tipo, info = {}) {
      const d = leer(), r = d.retos[id]; if (!r || !r.actual) return;
      r.actual.eventos.push({ t: new Date().toISOString(), tipo, ...info });
      if (tipo === 'pista' && !r.actual.pistas.includes(info.pista)) r.actual.pistas.push(info.pista);
      if (tipo === 'ayuda') r.actual.ayudas++;
      if (tipo === 'nivel') r.actual.nivel = info.nivel;
      escribir(d);
    },
    // cierra el intento; devuelve las semillas ganadas (solo la primera vez que se completa)
    completar(id, resumen) {
      const d = leer(), r = d.retos[id]; if (!r) return { semillas: 0 };
      const primera = !r.completado;
      const a = r.actual || { nivel: 1, ayudas: 0, pistas: [], eventos: [] };
      if (resumen.nivel !== undefined) a.nivel = resumen.nivel;
      let semillas = 0, detalle = [];
      if (primera) {
        semillas += ECONOMIA.base; detalle.push(['Reto completado', ECONOMIA.base]);
        if (a.nivel >= 2 && resumen.calidad === 'solida') { semillas += ECONOMIA.nivel2; detalle.push(['Nivel 2 con argumento completo', ECONOMIA.nivel2]); }
        if (a.ayudas === 0) { semillas += ECONOMIA.sinAyudas; detalle.push(['Sin pedir ayudas', ECONOMIA.sinAyudas]); }
        if (a.nivel >= 2 && resumen.calidad === 'solida') { d.boletos = (d.boletos || 0) + ECONOMIA.boletoNivel2; detalle.push(['Boleto de chiva por resolverlo perfecto', 'boleto']); }
      }
      r.completado = true; r.veces = (r.veces || 0) + 1;
      r.historial.push({ ...a, fin: new Date().toISOString(), ...resumen, semillas });
      if (r.historial.length > 12) r.historial.shift();
      r.mejor = { nivel: Math.max(r.mejor?.nivel || 0, a.nivel), ayudas: Math.min(r.mejor?.ayudas ?? 99, a.ayudas) };
      delete r.actual;
      d.semillas += semillas;
      const ins = INSIGNIAS_RETO[id]; if (ins && !d.insignias.includes(ins)) d.insignias.push(ins);
      escribir(d); return { semillas, detalle, primera };
    },
    // gatos de los anagramas: guarda las palabras resueltas y entrega semillas por cada 2 distintas
    gato(id, palabra) {
      const d = leer(), g = d.gatos[id] || (d.gatos[id] = { resueltas: [], semillas: 0, visitas: 0 });
      if (palabra && !g.resueltas.includes(palabra)) g.resueltas.push(palabra);
      const meta = Math.min(ECONOMIA.gatoMax, Math.floor(g.resueltas.length / 2)), nuevas = Math.max(0, meta - g.semillas);
      g.semillas += nuevas; d.semillas += nuevas; escribir(d); return { nuevas, resueltas: g.resueltas.slice(), total: g.semillas };
    },
    datosGato(id) { return leer().gatos[id] || { resueltas: [], semillas: 0, visitas: 0 }; },
    ave(nombre) {
      const d = leer(); if (d.aves.includes(nombre)) return { nueva: false, nuevas: 0 };
      d.aves.push(nombre); const meta = Math.min(ECONOMIA.avesMax, Math.floor(d.aves.length / 3)), nuevas = Math.max(0, meta - d.semillasAves);
      d.semillasAves += nuevas; d.semillas += nuevas; escribir(d); return { nueva: true, nuevas, total: d.aves.length };
    },
    // chiva: boletos, paraderos conocidos y territorios superados
    boletos(delta = 0) { const d = leer(); d.boletos = Math.max(0, (d.boletos || 0) + delta); if (delta) escribir(d); return d.boletos; },
    parada(id) { const d = leer(); d.paradas = d.paradas || []; if (id && !d.paradas.includes(id)) { d.paradas.push(id); escribir(d); return true; } return false; },
    territorio(t) { const d = leer(); d.territorios = d.territorios || []; if (d.territorios.includes(t)) return 0; d.territorios.push(t); d.boletos = (d.boletos || 0) + ECONOMIA.boletoTerritorio; escribir(d); return ECONOMIA.boletoTerritorio; },
    maxima(id) { const d = leer(); const nueva = !d.maximas.includes(id); if (nueva) { d.maximas.push(id); escribir(d); } return nueva; },
    comprar(item) { const d = leer(), it = TIENDA.find(t => t.id === item); if (!it || d.inventario.includes(item) || d.semillas < it.precio) return false; d.semillas -= it.precio; d.inventario.push(item); escribir(d); return true; },
    tiene(item) { return leer().inventario.includes(item); },
    montura(v) { const d = leer(); if (v !== undefined) { d.montura = v; escribir(d); } return d.montura; },
    // guarda el punto en que va el intento (para retomarlo si se cierra el juego)
    guardar(id, progreso) { const d = leer(), r = d.retos[id]; if (!r || !r.actual) return; r.actual.progreso = progreso; escribir(d); },
    texto() {
      const d = leer(), L = [`Registro de retos · ${codigoFn() || 'sin código'}`, `Semillas: ${d.semillas} · Insignias: ${d.insignias.join(', ') || 'ninguna'}`];
      for (const [id, r] of Object.entries(d.retos)) {
        L.push('', `Reto: ${id} · intentos ${r.intentos} · completado ${r.completado ? 'sí' : 'no'} · veces ${r.veces || 0}`);
        for (const h of r.historial) L.push(`- ${h.fin?.slice(0, 16).replace('T', ' ')} · nivel ${h.nivel === 0 ? 'apoyo' : h.nivel} · ayudas ${h.ayudas} · pistas ${h.pistas.join('/')} · conclusión ${h.conclusion || '-'} · premisas ${(h.premisas || []).join('/')} · errores ${h.errores ?? 0} · semillas ${h.semillas}`);
      }
      for (const [id, g] of Object.entries(d.gatos || {})) L.push('', `Gato ${id}: ${g.resueltas.length} anagramas resueltos (${g.resueltas.join(', ')}) · semillas ${g.semillas}`);
      if (d.maximas?.length) L.push('', `Máximas encontradas: ${d.maximas.length}`);
      if (d.aves?.length) L.push(`Aves anotadas: ${d.aves.join(', ')}`);
      for (const [id, r] of Object.entries(d.retos)) for (const h of r.historial) if (h.textoLibre) L.push(`Hipótesis fantástica (${id}): ${h.textoLibre}`);
      return L.join('\n');
    },
  };
  return api;
}
