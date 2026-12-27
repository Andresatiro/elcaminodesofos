// Bitácora del excursionista: logros, retos, mochila, libreta y registro en una sola pantalla.
import { CATALOGO, INSIGNIAS_MISION } from './catalogo.js?v=12';
import { INSIGNIAS_RETO } from './estado.js?v=12';
import { MAXIMAS, AVES } from './maximas.js?v=12';
import { GATOS } from './gatos-datos.js?v=12';
import { tiendaHTML, enlazarTienda } from './tienda.js?v=12';

const PESTAÑAS = [['logros', 'Logros'], ['retos', 'Retos'], ['mochila', 'Mochila'], ['libreta', 'Libreta'], ['registro', 'Registro']];
export function abrirBitacora(ctx, tab = 'logros') {
  const { modal, estado, S, esc, codigo, sync } = ctx, d = estado.datos();
  const barra = (n, total, t) => `<div class="prog"><span>${t}</span><b>${n} de ${total}</b><i style="--p:${Math.round(n / total * 100)}%"></i></div>`;
  const insig = (nombre, ok, sub) => `<li class="ins ${ok ? 'ok' : ''}"><span class="medal" aria-hidden="true">${ok ? '★' : '·'}</span><b>${esc(nombre)}</b><small>${esc(sub)}</small></li>`;
  const anagramas = Object.values(d.gatos || {}).reduce((s, g) => s + g.resueltas.length, 0), totalAn = Object.values(GATOS).reduce((s, g) => s + g.lista.length, 0);
  const retosHechos = CATALOGO.filter(c => d.retos[c.id]?.completado).length;
  let cuerpo = '';
  if (tab === 'logros') cuerpo = `
    ${barra(S.done.filter(Boolean).length, 10, 'Misiones de la plataforma')}${barra(retosHechos, 9, 'Retos del camino')}${barra(anagramas, totalAn, 'Anagramas de los gatos')}${barra((d.aves || []).length, 9, 'Aves en la libreta')}${barra((d.maximas || []).length, MAXIMAS.length, 'Máximas del cuaderno')}
    <p class="note">Boletos de chiva: <b>${d.boletos || 0}</b> · Paraderos conocidos: <b>${(d.paradas || []).length} de 4</b> · ${d.inventario.includes('aladelta') ? 'Tienes el <b>ala delta</b>: vuela desde cualquiera de las seis atalayas.' : 'El ala delta está en la tienda.'}</p>
    <h3>Insignias de las misiones</h3><ul class="insignias">${INSIGNIAS_MISION.map(I => insig(I.nombre, I.misiones.every(k => S.done[k]), I.texto)).join('')}</ul>
    <h3>Insignias de los retos</h3><ul class="insignias">${CATALOGO.map(c => insig(INSIGNIAS_RETO[c.id], !!d.retos[c.id]?.completado, c.nombre)).join('')}</ul>`;
  if (tab === 'retos') cuerpo = `<ul class="lretos">${CATALOGO.map(c => {
    const r = d.retos[c.id], abierto = S.done[c.despuesDe - 1] || r;
    const est = r?.completado ? `<span class="pill ok">Superado · nivel ${r.mejor?.nivel ?? 1}${r.veces > 1 ? ` · ${r.veces} veces` : ''}</span>` : r ? '<span class="pill">En curso</span>' : abierto ? '<span class="pill">Por descubrir</span>' : `<span class="pill gris">Se abre tras la misión ${c.despuesDe}</span>`;
    return `<li><div><b>${esc(c.nombre)}</b><small>Territorio ${c.territorio} · ${esc(c.lugar)} · ${esc(c.tema)}</small></div>${est}</li>`;
  }).join('')}</ul>`;
  if (tab === 'mochila') cuerpo = tiendaHTML(ctx);
  if (tab === 'libreta') cuerpo = `
    <h3>Libreta de aves (${(d.aves || []).length} de 9)</h3>${[1, 2, 3].map(t => `<ul class="lista">${AVES[t].map(([n, dato]) => (d.aves || []).includes(n) ? `<li><b>${esc(n)}</b> · ${esc(dato)}</li>` : `<li class="gris">Territorio ${t}: ave por descubrir</li>`).join('')}</ul>`).join('')}
    <h3>Cuaderno de máximas (${(d.maximas || []).length} de ${MAXIMAS.length})</h3>${(d.maximas || []).length ? `<ol class="lista">${d.maximas.map(i => `<li>${esc(MAXIMAS[i])}</li>`).join('')}</ol>` : '<p>Saluda a los perros del camino: cada uno te regala una máxima.</p>'}
    <h3>Anagramas resueltos (${anagramas} de ${totalAn})</h3><ul class="lista">${Object.entries(GATOS).map(([id, g]) => { const r = d.gatos?.[id]?.resueltas || []; return `<li><b>${esc(g.nombre)}</b> (${g.tema}s): ${r.length ? r.map(esc).join(', ') : 'ninguno todavía'}</li>`; }).join('')}</ul>`;
  if (tab === 'registro') {
    const e = sync.estado(), nota = !codigo() ? 'Juegas sin código de estudiante: el registro se guarda solo en este navegador.' : e === 'ok' ? `Tu bitácora está sincronizada con la plataforma (código ${esc(codigo())}). Tu docente la ve en su panel.` : e === 'sin-tabla' ? 'La plataforma todavía no tiene activado el registro de retos. Tu avance queda guardado aquí.' : `Hay ${sync.pendientes()} registros esperando conexión para enviarse a la plataforma.`;
    cuerpo = `<p class="note">${nota}</p><pre class="log">${esc(estado.texto())}</pre>`;
  }
  modal(`<p class="eyebrow">Bitácora del excursionista${codigo() ? ` · ${esc(codigo())}` : ''}</p><h2>${d.semillas} ${d.semillas === 1 ? 'semilla' : 'semillas'} de frailejón</h2>
    <div class="tabsb" role="tablist">${PESTAÑAS.map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div><div class="bcuerpo">${cuerpo}</div>`,
    [{ t: 'Cerrar', primary: true }].concat(tab === 'registro' ? [{ t: 'Copiar registro', fn: () => navigator.clipboard?.writeText(estado.texto()).then(() => ctx.toast('Registro copiado'), () => ctx.toast('No se pudo copiar')) }] : []));
  document.getElementById('modal').classList.add('ancho');
  const box = document.getElementById('mbody');
  box.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => abrirBitacora(ctx, b.dataset.tab));
  if (tab === 'mochila') enlazarTienda(box, ctx, () => abrirBitacora(ctx, 'mochila'));
  sync.resumen();
}
