// Reto «La cartelera de Villa Restrepo» (argumentación: opinar y argumentar, tesis, superestructura). Texto original.
export const P = { gloria: { nombre: 'Doña Gloria, de la Junta', color: '#7a2f1e' }, narrador: { nombre: '', color: '#584C9A' } };
export const INTRO = [
  ['narrador', 'En la plaza de Villa Restrepo, la cartelera de la Junta de Acción Comunal está llena de cartas de vecinos.'],
  ['gloria', 'El sábado hay asamblea: vamos a decidir si se prohíbe bañarse en el río durante el invierno. Los vecinos pegaron sus cartas.'],
  ['gloria', 'El problema es que en las asambleas todos hablan y pocos dan razones. ¿Me ayudas a leer las cartas antes de la reunión?'],
];
export const CARTAS = [
  { id: 'jairo', autor: 'Don Jairo, tendero', t: 'A mí no me gusta que prohíban nada. Toda la vida me he bañado en el río y me encanta. Que cada quien haga lo que quiera.' },
  { id: 'marcela', autor: 'Marcela, guía turística', t: 'Propongo cerrar el paso al río solo cuando la Defensa Civil declare alerta, y no durante todo el invierno. Primero, porque el peligro real está en las crecientes súbitas, y esas se anuncian con alertas. Segundo, porque muchas familias del corregimiento viven de los turistas que vienen a bañarse. Por eso, una prohibición total castigaría a todos por un riesgo que se puede controlar.' },
  { id: 'ernesto', autor: 'Don Ernesto, pescador', t: 'El río ya no es el mismo. Hace veinte años las crecientes avisaban; ahora bajan de golpe. Yo he visto piedras del tamaño de un carro bajar en minutos. No hay que esperar una tragedia: hay que prohibir bañarse durante todo el invierno.' },
];
export const CATS = [{ id: 'opina', t: 'Solo opina: dice lo que le gusta o siente' }, { id: 'argumenta', t: 'Argumenta: defiende una postura con razones' }];
export const CLASIFICAR = [
  { id: 'jairo', t: 'Carta de don Jairo: «A mí no me gusta que prohíban nada… me encanta… que cada quien haga lo que quiera».', ok: 'opina', fb: { opina: 'Exacto: expresa gustos («no me gusta», «me encanta») pero no da razones que otros puedan evaluar.', argumenta: '¿Qué razón da que sirva a toda la comunidad? Solo dice lo que a él le gusta. Eso es opinar.' } },
  { id: 'marcela', t: 'Carta de Marcela: «Propongo cerrar el paso solo cuando haya alerta… Primero, porque… Segundo, porque… Por eso…».', ok: 'argumenta', fb: { argumenta: 'Bien: tiene una postura y la sostiene con dos razones ordenadas.', opina: 'Fíjate en «primero, porque…» y «segundo, porque…»: está dando razones, no solo gustos.' } },
  { id: 'ernesto', t: 'Carta de don Ernesto: «Las crecientes ahora bajan de golpe… he visto piedras del tamaño de un carro… hay que prohibir».', ok: 'argumenta', fb: { argumenta: 'Sí: defiende una postura (prohibir todo el invierno) con razones sacadas de su experiencia.', opina: 'Aunque habla desde su experiencia, da razones (las crecientes bajan de golpe) para defender una postura. Eso es argumentar.' } },
];
export const APOYO = ['<b>Opinar:</b> mostrar lo que uno cree o siente («me gusta», «no me parece»).', '<b>Argumentar:</b> defender una postura con razones que otros pueden revisar («porque…», «por eso…»).', 'Pregunta clave: ¿esta carta le da a alguien que piensa distinto una razón para cambiar de idea?'];
export const TESIS = {
  id: 'tesis', pregunta: '¿Cuál es la tesis de la carta de Marcela?', opciones: [
    { id: 'a', t: 'El paso al río debe cerrarse solo cuando haya alerta, no todo el invierno.', ok: true, fb: 'Exacto: es la idea que todo lo demás defiende. Las otras frases son razones o la conclusión.' },
    { id: 'b', t: 'Muchas familias viven de los turistas.', ok: false, fb: 'Esa es una de sus razones (un argumento), no la tesis.' },
    { id: 'c', t: 'El río es peligroso en invierno.', ok: false, fb: 'Marcela no lo niega, pero su tesis es más precisa: cuándo cerrar el paso.' },
  ], ayudas: ['La tesis es la idea que la autora quiere que aceptes. Busca la frase que las demás apoyan.'] };
export const PIEZAS = [
  { id: '1', t: 'En la asamblea del sábado se decidirá si se prohíbe bañarse en el río.' },
  { id: '2', t: 'Propongo cerrar el paso solo cuando la Defensa Civil declare alerta.' },
  { id: '3', t: 'Primero, porque el peligro real está en las crecientes súbitas, que se anuncian.' },
  { id: '4', t: 'Segundo, porque muchas familias viven de los turistas.' },
  { id: '5', t: 'Por eso, una prohibición total castigaría a todos por un riesgo controlable.' },
];
export const ORDEN = '12345';
export const PISTA_ORDEN = 'Superestructura: punto de partida (el tema) → tesis → argumentos → conclusión. Los conectores «primero», «segundo» y «por eso» te guían.';
export const FUNCION = {
  id: 'funcion', pregunta: '¿Qué función cumple la frase «Por eso, una prohibición total castigaría a todos por un riesgo controlable»?', opciones: [
    { id: 'a', t: 'Es la conclusión: recoge las razones y muestra su consecuencia.', ok: true, fb: 'Bien: «por eso» anuncia una consecuencia de lo dicho. Cierra el argumento.' },
    { id: 'b', t: 'Es el punto de partida: presenta el tema.', ok: false, fb: 'El tema ya se presentó al inicio. Esta frase llega al final y saca una consecuencia.' },
    { id: 'c', t: 'Es un nuevo argumento.', ok: false, fb: 'No trae una razón nueva: junta las anteriores y saca una consecuencia.' },
  ] };
export const TIPO = {
  id: 'tipo', pregunta: 'Si la Junta publicara en su boletín su propia postura, firmada por la presidenta en nombre de la organización, ¿qué tipo de texto argumentativo sería?', opciones: [
    { id: 'a', t: 'Un editorial: la postura de quien dirige la publicación.', ok: true, fb: 'Exacto: el editorial expresa la postura de la publicación y de quien la dirige.' },
    { id: 'b', t: 'Una crítica: opina sobre la calidad de una obra.', ok: false, fb: 'La crítica evalúa una película, un libro o una obra. Aquí se trata de una postura institucional.' },
    { id: 'c', t: 'Publicidad: convence de comprar algo.', ok: false, fb: 'No vende un producto: fija la postura de la organización.' },
  ] };
export const COMPARAR = {
  id: 'comparar', pregunta: 'Nivel 2 · ¿Qué carta argumenta mejor y por qué?', opciones: [
    { id: 'a', t: 'La de Marcela: da razones que se pueden comprobar y propone una salida que atiende el riesgo y el sustento de las familias.', ok: true, fb: 'Muy bien. La de don Ernesto también argumenta y su experiencia vale, pero generaliza desde lo que él ha visto y no considera otros efectos.' },
    { id: 'b', t: 'La de don Ernesto, porque ha vivido más tiempo cerca del río.', ok: false, fb: 'Su experiencia es valiosa, pero la edad o los años no hacen mejor un argumento: lo hacen mejor las razones y lo que considera.' },
    { id: 'c', t: 'La de don Jairo, porque es la más sincera.', ok: false, fb: 'Sincera sí, pero no da razones. La sinceridad no reemplaza al argumento.' },
  ] };
export const FINAL = [
  ['gloria', 'Voy a poner una nota en la cartelera: «Para el sábado, traigan razones, no solo gustos».'],
  ['gloria', 'Y voy a leer las tres cartas en voz alta. Que la asamblea decida, pero sabiendo qué es una opinión y qué es un argumento.'],
];
