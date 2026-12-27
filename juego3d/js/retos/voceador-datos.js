// Reto «El voceador de la Plaza de Bolívar» (aptitud verbal). Ítems originales para El camino del SOFOS.
// Tipos de ítem habituales en pruebas de aptitud verbal: homófonos y parónimos, orden de frases, conectores y sinónimos en contexto.
// «La Gaceta del Centro» es un periódico inventado.
export const P = { anibal: { nombre: 'Don Aníbal, el voceador', color: '#c0392b' }, narrador: { nombre: '', color: '#584C9A' } };
export const INTRO = [
  ['narrador', 'En la esquina de la Plaza de Bolívar, junto a la calle 10, don Aníbal mira su carrito de periódicos con cara de tragedia.'],
  ['anibal', '¡Ay, mijo! La imprenta me mandó La Gaceta del Centro llena de errores. Si grito estos titulares así, la gente se me ríe en la cara.'],
  ['anibal', 'Usted que lee bonito: ayúdeme a corregirlos. Cuando estén bien, los grito y vendo todo.'],
];
export const HOMOFONOS = [
  { id: 'h1', pregunta: 'Titular: «El ___ Municipal aprobó la restauración de la fuente del Parque de la Música».', opciones: [
    { id: 'a', t: 'Concejo', ok: true, fb: 'Bien: «concejo» con c es la corporación de los concejales de un municipio.' },
    { id: 'b', t: 'Consejo', ok: false, fb: '«Consejo» con s es una recomendación o un grupo asesor. La corporación municipal es el «Concejo».' },
  ], ayudas: ['Concejal → concejo. ¿Qué letra comparten?'] },
  { id: 'h2', pregunta: 'Titular: «La Policía espera ___ pronto al responsable del robo de la llave del Panóptico».', opciones: [
    { id: 'a', t: 'aprender', ok: false, fb: '«Aprender» es adquirir un conocimiento. Para capturar a alguien se usa «aprehender».' },
    { id: 'b', t: 'aprehender', ok: true, fb: 'Exacto: «aprehender» es detener o capturar (también, captar una idea).' },
  ], ayudas: ['Uno de los dos verbos tiene una h que viene de «prender», atrapar.'] },
  { id: 'h3', pregunta: 'Titular: «Las obras en la calle 10 causan ___ a los comerciantes».', opciones: [
    { id: 'a', t: 'perjuicio', ok: true, fb: 'Bien: «perjuicio» es un daño. «Prejuicio» es una opinión formada antes de conocer algo.' },
    { id: 'b', t: 'prejuicio', ok: false, fb: 'Un «prejuicio» es juzgar antes de tiempo. Las obras causan un daño: «perjuicio».' },
  ], ayudas: ['Pre-juicio: juicio antes de tiempo. ¿Eso causan unas obras?'] },
  { id: 'h4', pregunta: 'Titular: «Tal ___ llueva esta tarde: ¿no ___ las nubes sobre el Machín?».', opciones: [
    { id: 'a', t: 'vez … ves', ok: true, fb: 'Correcto: «tal vez» (ocasión, posibilidad) y «ves» (del verbo ver).' },
    { id: 'b', t: 'ves … vez', ok: false, fb: 'Al revés: «tal vez» lleva z; «ves» del verbo ver lleva s.' },
    { id: 'c', t: 'vez … vez', ok: false, fb: 'El segundo es el verbo ver («tú ves»): va con s.' },
  ], ayudas: ['El segundo espacio es un verbo: ¿qué haces con los ojos?'] },
];
export const APOYO_HOMOFONOS = ['<b>concejo</b> (municipio) / <b>consejo</b> (recomendación)', '<b>aprehender</b> (capturar) / <b>aprender</b> (estudiar)', '<b>perjuicio</b> (daño) / <b>prejuicio</b> (juicio anticipado)', '<b>vez</b> (ocasión) / <b>ves</b> (verbo ver)', 'Truco: busca una palabra de la misma familia (concejal, prender, ver).'];
export const ORDEN = [
  { id: 'o1', piezas: [{ id: '1', t: 'durante seis meses,' }, { id: '2', t: 'La biblioteca del barrio,' }, { id: '3', t: 'reabre hoy con nuevos libros' }, { id: '4', t: 'que estuvo cerrada' }], correcto: '2413',
    pista: 'La mayúscula marca el comienzo. Lo que va entre comas («que estuvo cerrada durante seis meses») es un inciso que explica al sujeto.' },
  { id: 'o2', piezas: [{ id: '1', t: 'de la concha acústica' }, { id: '2', t: 'se volvió la mascota' }, { id: '3', t: 'Un perro callejero' }, { id: '4', t: 'de los músicos' }], correcto: '3241',
    pista: 'Busca quién hace la acción (empieza con mayúscula), qué le pasó y luego de quién y de dónde.' },
];
export const CONECTORES = [
  { id: 'c1', pregunta: '«Llovió toda la tarde; ___, el concierto se trasladó al teatro».', opciones: [
    { id: 'a', t: 'por eso', ok: true, fb: 'Bien: la lluvia es la causa del traslado. «Por eso» une causa y consecuencia.' },
    { id: 'b', t: 'sin embargo', ok: false, fb: '«Sin embargo» opone ideas. Aquí la segunda es consecuencia de la primera.' },
    { id: 'c', t: 'es decir', ok: false, fb: '«Es decir» explica lo mismo con otras palabras; aquí hay causa y consecuencia.' },
  ], ayudas: ['¿La segunda idea se opone a la primera o es su consecuencia?'] },
  { id: 'c2', pregunta: '«La alcaldía anunció el plan con entusiasmo; ___, los vecinos todavía tienen dudas».', opciones: [
    { id: 'a', t: 'por lo tanto', ok: false, fb: 'Las dudas no son consecuencia del entusiasmo: se oponen a él.' },
    { id: 'b', t: 'sin embargo', ok: true, fb: 'Exacto: «sin embargo» introduce una idea que contrasta con la anterior.' },
    { id: 'c', t: 'además', ok: false, fb: '«Además» suma una idea en la misma dirección; aquí hay contraste.' },
  ], ayudas: ['Entusiasmo / dudas: ¿van en la misma dirección?'] },
  { id: 'c3', pregunta: '«El cierre de la calle será temporal». ¿Qué palabra puede reemplazar «temporal» sin cambiar el sentido?', opciones: [
    { id: 'a', t: 'pasajero', ok: true, fb: 'Sí: «temporal» y «pasajero» significan que dura poco.' },
    { id: 'b', t: 'permanente', ok: false, fb: 'Es justo lo contrario: un antónimo.' },
    { id: 'c', t: 'urgente', ok: false, fb: '«Urgente» habla de prisa, no de duración.' },
  ], ayudas: ['Piensa en algo que tiene fecha de fin.'] },
  { id: 'c4', pregunta: '«Don Aníbal es muy locuaz con los turistas». ¿Cuál palabra significa lo contrario de «locuaz»?', opciones: [
    { id: 'a', t: 'hablador', ok: false, fb: 'Ese es un sinónimo: locuaz = que habla mucho.' },
    { id: 'b', t: 'callado', ok: true, fb: 'Bien: el antónimo de «locuaz» es «callado» o «parco».' },
    { id: 'c', t: 'amable', ok: false, fb: '«Amable» habla del trato, no de cuánto se habla.' },
  ], ayudas: ['Locuaz viene del latín «loqui», hablar.'] },
];
export const AMBIGUO = [
  { id: 'a1', pregunta: 'Titular: «Venden bicicletas para niños de aluminio». ¿Qué problema tiene?', opciones: [
    { id: 'a', t: 'Parece que los niños son de aluminio.', ok: true, fb: 'Exacto: «de aluminio» quedó pegado a «niños». Es una ambigüedad por el orden de las palabras.' },
    { id: 'b', t: 'Tiene un error de ortografía.', ok: false, fb: 'Todas las palabras están bien escritas. El problema es el orden.' },
    { id: 'c', t: 'No tiene ningún problema.', ok: false, fb: 'Léelo despacio: ¿qué es de aluminio, las bicicletas o los niños?' },
  ] },
  { id: 'a2', pregunta: '¿Cómo queda mejor el titular?', opciones: [
    { id: 'a', t: 'Venden bicicletas de aluminio para niños.', ok: true, fb: 'Perfecto: el complemento va junto a la palabra que describe.' },
    { id: 'b', t: 'De aluminio venden para niños bicicletas.', ok: false, fb: 'Ahora es confuso de otra manera. Pon «de aluminio» junto a «bicicletas».' },
    { id: 'c', t: 'Venden para niños de aluminio bicicletas.', ok: false, fb: 'Sigue pegado a «niños». Muévelo junto a «bicicletas».' },
  ] },
];
export const FINAL = (nivel) => [
  ['anibal', '¡EXTRA, EXTRA! ¡El Concejo aprueba la restauración de la fuente! ¡La Policía busca al responsable del robo de la llave del Panóptico! ¡Un perro callejero se volvió la mascota de los músicos de la concha acústica!'],
  ['narrador', 'En pocos minutos, el carrito queda vacío. Las palomas de la plaza alzan el vuelo con el grito.'],
  ['anibal', nivel >= 2 ? '¡Y nadie se rió con lo de los niños de aluminio! Usted tiene buen ojo para las palabras.' : 'Usted tiene buen ojo para las palabras. Venga cuando quiera, que la imprenta siempre se equivoca.'],
];
