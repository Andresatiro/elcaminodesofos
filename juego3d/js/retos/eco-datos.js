// Reto «El eco de la montaña» (analogías). Ítems originales para El camino del SOFOS.
export const P = { eco: { nombre: 'El eco de la peña', color: '#584C9A' }, narrador: { nombre: '', color: '#584C9A' } };
export const INTRO = [
  ['narrador', 'En el páramo hay una peña enorme. Un letrero de madera dice: «Peña del Eco. Habla fuerte… y completa lo que el eco no alcanza a decir».'],
  ['eco', '¡HOOOLA… HOLA… hola…! Soy el eco. Repito todo, pero me canso a la mitad. Yo digo la primera parte de la comparación y tú la completas.'],
];
export const ANALOGIAS = [
  { id: 'a1', rel: 'clase', pregunta: 'Tiple es a cuerdas como tambor es a…', opciones: [{ id: 'a', t: 'percusión', ok: true }, { id: 'b', t: 'madera', ok: false }, { id: 'c', t: 'ruido', ok: false }, { id: 'd', t: 'bambuco', ok: false }], fb: 'El tiple pertenece a la familia de las cuerdas; el tambor, a la de la percusión.' },
  { id: 'a2', rel: 'desarrollo', pregunta: 'Semilla es a árbol como huevo es a…', opciones: [{ id: 'a', t: 'nido', ok: false }, { id: 'b', t: 'ave', ok: true }, { id: 'c', t: 'cáscara', ok: false }, { id: 'd', t: 'yema', ok: false }], fb: 'De la semilla crece el árbol; del huevo nace el ave.' },
  { id: 'a3', rel: 'causa', pregunta: 'Lluvia es a inundación como chispa es a…', opciones: [{ id: 'a', t: 'fósforo', ok: false }, { id: 'b', t: 'linterna', ok: false }, { id: 'c', t: 'incendio', ok: true }, { id: 'd', t: 'agua', ok: false }], fb: 'La lluvia puede causar una inundación; la chispa, un incendio.' },
  { id: 'a4', rel: 'funcion', pregunta: 'Brújula es a orientarse como termo es a…', opciones: [{ id: 'a', t: 'conservar el calor', ok: true }, { id: 'b', t: 'viajar', ok: false }, { id: 'c', t: 'la tapa', ok: false }, { id: 'd', t: 'el café', ok: false }], fb: 'La brújula sirve para orientarse; el termo, para conservar el calor.' },
  { id: 'a5', rel: 'parte', pregunta: 'Página es a libro como pétalo es a…', opciones: [{ id: 'a', t: 'jardín', ok: false }, { id: 'b', t: 'flor', ok: true }, { id: 'c', t: 'perfume', ok: false }, { id: 'd', t: 'tallo', ok: false }], fb: 'La página es parte del libro; el pétalo, parte de la flor.' },
  { id: 'a6', rel: 'antonimia', pregunta: 'Efímero es a duradero como locuaz es a…', opciones: [{ id: 'a', t: 'hablador', ok: false }, { id: 'b', t: 'callado', ok: true }, { id: 'c', t: 'rápido', ok: false }, { id: 'd', t: 'alegre', ok: false }], fb: 'Efímero y duradero son opuestos; locuaz y callado, también.' },
];
export const RELACIONES = [{ id: 'clase', t: 'Elemento y clase a la que pertenece' }, { id: 'causa', t: 'Causa y efecto' }, { id: 'funcion', t: 'Objeto y función' }, { id: 'parte', t: 'Parte y todo' }, { id: 'antonimia', t: 'Opuestos' }, { id: 'desarrollo', t: 'Origen y lo que llega a ser' }, { id: 'materia', t: 'Objeto y material del que está hecho' }];
export const APOYO = ['Paso 1: di en voz alta la relación del primer par con una frase: «el tiple es un instrumento de cuerdas».', 'Paso 2: usa la misma frase con el segundo par: «el tambor es un instrumento de…».', 'Paso 3: descarta las opciones que tienen otra relación (de qué está hecho, qué suena, etc.).'];
export const NIVEL2 = [
  { id: 'r1', t: '«Glaciar es a hielo como nube es a gotas de agua».', ok: 'materia', ops: ['materia', 'parte', 'causa'] },
  { id: 'r2', t: '«Sequía es a incendio forestal como deshielo es a creciente».', ok: 'causa', ops: ['causa', 'antonimia', 'funcion'] },
  { id: 'r3', t: '«Linterna es a alumbrar como cuerda es a asegurar».', ok: 'funcion', ops: ['funcion', 'clase', 'parte'] },
];
export const FINAL = [
  ['eco', '¡GRAAACIAS… gracias… gracias…! Ya me siento completo… completo… completo…'],
  ['narrador', 'En una analogía no importan las palabras sueltas, sino la relación entre ellas. Encontrar la relación es leer entre líneas.'],
];
