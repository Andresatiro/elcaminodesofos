// Mochila y tienda: semillas de frailejón, objetos útiles y de estilo, insignias y registro de retos.
import { TIENDA } from './estado.js?v=12';

export function tiendaHTML(ctx) {
  const { estado, S, esc } = ctx;
  const d = estado.datos();
  const equipado = it => it.montura ? estado.montura() === it.id : it.slot ? S.av[it.slot] === it.id : it.id === 'brujula' || it.id === 'lector' && S.av.cara === 'lector';
  const tarjeta = it => {
    const tiene = d.inventario.includes(it.id), alcanza = d.semillas >= it.precio;
    const btn = !tiene ? `<button class="btn ${alcanza ? 'pri' : ''}" data-buy="${it.id}" ${alcanza ? '' : 'disabled'} aria-label="Cambiar por ${it.precio} semillas">${it.precio} semillas</button>`
      : it.id === 'brujula' ? '<span class="tok">Activa en el minimapa</span>' : it.id === 'binoculos' ? '<span class="tok">Activos al oír pájaros</span>' : it.id === 'neumatico' ? '<span class="tok">Úsalo junto al río del cañón o a la quebrada del páramo</span>'
        : `<button class="btn" data-eq="${it.id}" aria-pressed="${equipado(it)}">${equipado(it) ? 'Quitar' : it.montura ? 'Usar' : 'Ponerme'}</button>`;
    return `<li class="item ${tiene ? 'tiene' : ''}"><div><b>${esc(it.nombre)}</b> <span class="tag">${it.tipo === 'util' ? 'Útil' : 'Estilo'}</span><p>${esc(it.desc)}</p></div>${btn}</li>`;
  };
  return `<p>Cambia tus semillas por objetos útiles o de estilo. Las semillas se ganan en los retos, con los gatos y con la libreta de aves; no cambian tus resultados de las misiones.</p>
    <ul class="tienda">${TIENDA.map(tarjeta).join('')}</ul>`;
}
export function enlazarTienda(box, ctx, redibujar) {
  const { estado, S, aplicar, toast } = ctx;
  const equipado = it => it.montura ? estado.montura() === it.id : it.slot ? S.av[it.slot] === it.id : false;
  box.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const it = TIENDA.find(t => t.id === b.dataset.buy);
    if (estado.comprar(it.id)) { toast(`Conseguiste: ${it.nombre}`); if (it.slot) S.av[it.slot] = it.id; if (it.montura) estado.montura(it.id); aplicar(); }
    redibujar();
  });
  box.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => {
    const it = TIENDA.find(t => t.id === b.dataset.eq), on = equipado(it);
    if (it.montura) estado.montura(on ? '' : it.id);
    else if (it.slot) S.av[it.slot] = on ? (it.slot === 'cara' ? 'ninguna' : 'ninguno') : it.id;
    aplicar(); redibujar();
  });
}
