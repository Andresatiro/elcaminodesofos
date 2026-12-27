// Envío del registro de retos a la base de datos de la plataforma (tabla retos_registro en Supabase).
// Solo se usa la clave pública (publishable). Si no hay conexión, los registros esperan en el navegador.
const SUPA = { url: 'https://xpfscanzhwwuspvtkadm.supabase.co', key: 'sb_publishable_5yqasWXhxkZAlJ3CrzrzWw_h5i15TMi' };
const COLA = 'sofos-retos-pend';

export function crearSync({ codigo, activo, estado, misiones }) {
  let estadoEnvio = 'local', timer = 0;
  const leer = () => { try { return JSON.parse(localStorage.getItem(COLA) || '[]'); } catch (e) { return []; } };
  const escribir = l => { try { localStorage.setItem(COLA, JSON.stringify(l.slice(-200))); } catch (e) { } };
  async function vaciar() {
    if (!activo() || !codigo()) { estadoEnvio = 'local'; return; }
    const cola = leer(); if (!cola.length) { estadoEnvio = 'ok'; return; }
    try {
      const r = await fetch(SUPA.url + '/rest/v1/retos_registro', { method: 'POST', headers: { apikey: SUPA.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(cola) });
      if (r.ok) { escribir(leer().slice(cola.length)); estadoEnvio = 'ok'; }
      else estadoEnvio = r.status === 404 ? 'sin-tabla' : 'pendiente';
    } catch (e) { estadoEnvio = 'pendiente'; }
  }
  const poner = fila => { if (!codigo()) return; escribir([...leer(), { codigo: codigo(), ...fila }]); clearTimeout(timer); timer = setTimeout(vaciar, 1500); };
  function resumen() {
    const d = estado.datos();
    poner({ reto: 'bitacora', tipo: 'resumen', semillas: d.semillas, datos: {
      insignias: d.insignias, inventario: d.inventario, misiones: misiones().filter(Boolean).length,
      retos: Object.fromEntries(Object.entries(d.retos).map(([id, r]) => [id, { completado: r.completado, intentos: r.intentos, veces: r.veces || 0, nivel: r.mejor?.nivel ?? null, ayudas: r.mejor?.ayudas ?? null }])),
      anagramas: Object.fromEntries(Object.entries(d.gatos || {}).map(([id, g]) => [id, g.resueltas.length])), aves: (d.aves || []).length, maximas: (d.maximas || []).length,
    } });
  }
  return {
    completado(id, res) {
      const r = estado.reto(id), h = r?.historial?.[r.historial.length - 1] || {};
      poner({ reto: id, tipo: 'completado', nivel: h.nivel ?? null, ayudas: h.ayudas ?? null, errores: h.errores ?? null, semillas: res?.semillas ?? 0, datos: { conclusion: h.conclusion || null, premisas: h.premisas || null, pistas: h.pistas || [], calidad: h.calidad || null, textoLibre: h.textoLibre || null, intento: r?.intentos || 1 } });
      resumen();
    },
    resumen, vaciar, estado: () => estadoEnvio, pendientes: () => leer().length,
  };
}
