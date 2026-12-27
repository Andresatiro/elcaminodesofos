// Interfaz de los retos: diálogos y decisiones en un panel inferior que no tapa todo el mundo 3D.
// Accesible con teclado (Tab, Enter, Esc) y lectores de pantalla (aria-live).
export function crearUI({ pausar, reanudar }) {
  const box = document.createElement('section');
  box.id = 'retoUI'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false'); box.setAttribute('aria-label', 'Reto');
  box.innerHTML = `<div class="rhead"><span class="rquien" aria-hidden="true"></span><b class="rnom"></b><span class="rpaso"></span><button class="rx" aria-label="Cerrar el reto (puedes volver luego)">Cerrar</button></div><div class="rbody" aria-live="polite"></div><div class="racts"></div>`;
  document.body.appendChild(box);
  const $ = s => box.querySelector(s);
  let cancelar = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function abrir() { if (box.hidden) { box.hidden = false; pausar(); } }
  function cerrar() { box.hidden = true; reanudar(); const c = cancelar; cancelar = null; c?.(); }
  $('.rx').onclick = cerrar;
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } });
  function pintar({ quien, nombre, color, paso, html, botones, multi }) {
    abrir(); $('.racts').onclick = null;
    $('.rquien').style.background = color || '#584C9A'; $('.rnom').textContent = nombre || ''; $('.rpaso').textContent = paso || '';
    $('.rbody').innerHTML = html;
    $('.racts').innerHTML = botones.map((b, i) => `<button class="btn ${b.pri ? 'pri' : ''} ${b.op ? 'rop' : ''}" data-i="${i}" ${b.op && multi ? 'aria-pressed="false"' : ''}>${esc(b.t)}</button>`).join('');
    setTimeout(() => $('.racts button')?.focus(), 20);
    return new Promise((res, rej) => {
      cancelar = () => rej(new Error('cerrado'));
      const sel = new Set();
      $('.racts').querySelectorAll('button').forEach(btn => btn.onclick = () => {
        const b = botones[+btn.dataset.i];
        if (multi && b.op) { const on = btn.getAttribute('aria-pressed') !== 'true'; if (on && sel.size >= multi) return; btn.setAttribute('aria-pressed', on); on ? sel.add(b.v) : sel.delete(b.v); return; }
        cancelar = null; res(multi ? { v: b.v, sel: [...sel] } : b.v);
      });
    });
  }
  return {
    cerrar, abierta: () => !box.hidden, esc,
    // muestra líneas de diálogo una por una
    async dialogo(lineas, P, paso) {
      for (let k = 0; k < lineas.length; k++) {
        const [q, t] = lineas[k], p = P[q];
        await pintar({ quien: q, nombre: p.nombre, color: p.color, paso, html: `<p class="rline ${q === 'narrador' ? 'nar' : ''}">${esc(t)}</p>`, botones: [{ t: k < lineas.length - 1 ? 'Siguiente' : 'Continuar', pri: true, v: 'sig' }].concat(k < lineas.length - 1 ? [{ t: 'Saltar diálogo', v: 'saltar' }] : []) }).then(v => { if (v === 'saltar') k = lineas.length; });
      }
    },
    // una pregunta de selección única
    elegir({ nombre = '', color, paso, titulo = '', texto = '', pregunta, opciones, extra = [] }) {
      const html = `${titulo ? `<h3>${esc(titulo)}</h3>` : ''}${texto ? `<p>${esc(texto)}</p>` : ''}<p class="rq">${esc(pregunta)}</p>`;
      return pintar({ nombre, color, paso, html, botones: opciones.map(o => ({ t: o.t, v: o.id, op: true })).concat(extra) });
    },
    // varias opciones (premisas)
    marcar({ nombre = '', paso, pregunta, nota = '', opciones, max }) {
      const html = `<p class="rq">${esc(pregunta)}</p>${nota ? `<p class="rnota">${esc(nota)}</p>` : ''}`;
      return pintar({ nombre, paso, html, multi: max, botones: opciones.map(o => ({ t: o.t, v: o.id, op: true })).concat([{ t: 'Comprobar mi razonamiento', pri: true, v: 'ok' }]) });
    },
    // retroalimentación formativa
    aviso({ nombre = '', color, paso, ok, titulo, texto, botones = [{ t: 'Continuar', pri: true, v: 'ok' }] }) {
      const html = `<div class="rfb ${ok === true ? 'bien' : ok === false ? 'mejorar' : ''}">${titulo ? `<b>${esc(titulo)}</b>` : ''}<p>${esc(texto)}</p></div>`;
      return pintar({ nombre, color, paso, html, botones });
    },
    html({ nombre = '', color, paso, html, botones }) { return pintar({ nombre, color, paso, html, botones }); },
    // ordenar piezas tocándolas en secuencia
    ordenar({ nombre = '', color, paso, pregunta, nota = '', piezas, extra = [] }) {
      abrir();
      $('.rquien').style.background = color || '#584C9A'; $('.rnom').textContent = nombre; $('.rpaso').textContent = paso || '';
      const orden = [];
      const dibujar = () => {
        $('.rbody').innerHTML = `<p class="rq">${esc(pregunta)}</p>${nota ? `<p class="rnota">${esc(nota)}</p>` : ''}<div class="rorden" aria-live="polite">${orden.length ? orden.map((id, k) => `<span class="rpieza">${k + 1}. ${esc(piezas.find(p => p.id === id).t)}</span>`).join('') : '<span class="rvacio">Toca las piezas en el orden correcto</span>'}</div>`;
        const libres = piezas.filter(p => !orden.includes(p.id));
        $('.racts').innerHTML = libres.map(p => `<button class="btn rop" data-p="${p.id}">${esc(p.t)}</button>`).join('') +
          `<button class="btn" data-a="borrar" ${orden.length ? '' : 'disabled'}>Borrar</button><button class="btn pri" data-a="ok" ${libres.length ? 'disabled' : ''}>Comprobar el orden</button>` +
          extra.map((b, i) => `<button class="btn" data-x="${i}">${esc(b.t)}</button>`).join('');
      };
      dibujar(); setTimeout(() => $('.racts button')?.focus(), 20);
      return new Promise((res, rej) => {
        cancelar = () => rej(new Error('cerrado'));
        $('.racts').onclick = e => {
          const b = e.target.closest('button'); if (!b || !$('.racts').contains(b)) return;   // ignora el clic que abrió este paso
          if (b.dataset.p) { orden.push(b.dataset.p); dibujar(); $('.racts button')?.focus(); return; }
          if (b.dataset.a === 'borrar') { orden.length = 0; dibujar(); $('.racts button')?.focus(); return; }
          $('.racts').onclick = null; cancelar = null;
          if (b.dataset.a === 'ok') res(orden.slice()); else res(extra[+b.dataset.x].v);
        };
      });
    },
    // tablero libre: html con controles propios; devuelve el valor del botón y un lector de los controles
    tablero({ nombre = '', color, paso, html, botones }) {
      abrir(); $('.racts').onclick = null;
      $('.rquien').style.background = color || '#584C9A'; $('.rnom').textContent = nombre; $('.rpaso').textContent = paso || '';
      $('.rbody').innerHTML = html;
      $('.racts').innerHTML = botones.map((b, i) => `<button class="btn ${b.pri ? 'pri' : ''}" data-i="${i}">${esc(b.t)}</button>`).join('');
      setTimeout(() => $('.rbody select, .racts button')?.focus(), 20);
      return new Promise((res, rej) => {
        cancelar = () => rej(new Error('cerrado'));
        $('.racts').querySelectorAll('button').forEach(b => b.onclick = () => { cancelar = null; const datos = {}; $('.rbody').querySelectorAll('select').forEach(s => datos[s.name] = s.value); res({ v: botones[+b.dataset.i].v, datos }); });
      });
    },
    // respuesta escrita (anagramas, hipótesis libre)
    escribir({ nombre = '', color, paso, html = '', pregunta, placeholder = '', min = 1, largo = false, extra = [] }) {
      abrir();
      $('.rquien').style.background = color || '#584C9A'; $('.rnom').textContent = nombre; $('.rpaso').textContent = paso || '';
      $('.rbody').innerHTML = `${html}<label class="rq" for="rIn">${esc(pregunta)}</label>${largo ? `<textarea id="rIn" rows="3" placeholder="${esc(placeholder)}"></textarea>` : `<input id="rIn" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${esc(placeholder)}">`}`;
      $('.racts').innerHTML = `<button class="btn pri" data-a="ok">Comprobar</button>` + extra.map((b, i) => `<button class="btn" data-x="${i}">${esc(b.t)}</button>`).join('');
      const inp = $('#rIn'); setTimeout(() => inp.focus(), 20);
      return new Promise((res, rej) => {
        cancelar = () => rej(new Error('cerrado'));
        const ok = () => { const v = inp.value.trim(); if (v.length < min) { inp.focus(); inp.setAttribute('aria-invalid', 'true'); return; } cancelar = null; res({ v: 'ok', texto: v }); };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !largo) { e.preventDefault(); ok(); } });
        $('.racts').querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.a === 'ok') ok(); else { cancelar = null; res({ v: extra[+b.dataset.x].v, texto: inp.value }); } });
      });
    },
  };
}
