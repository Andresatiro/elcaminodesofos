// Contenido narrativo del reto «El sendero de las razones» (texto original para El camino del SOFOS).
// Separado de la escena 3D y de la lógica de evaluación para poder editarlo sin tocar el código.
export const PERSONAJES = {
  julian: { nombre: 'Julián', color: '#e4572e' },
  camila: { nombre: 'Camila', color: '#2a9d8f' },
  narrador: { nombre: '', color: '#584C9A' },
};

export const INTRO = [
  ['narrador', 'En un claro del bosque, entre Llanitos y Pastales, dos senderistas discuten frente a una bifurcación. El sol empieza a esconderse detrás de la montaña.'],
  ['julian', 'Camila, ya sé por dónde es: por la derecha. Vámonos, que se nos hace de noche.'],
  ['camila', '¿Y cómo sabes que la cascada queda por la derecha?'],
  ['julian', 'Pues mira todo lo que hemos pasado: salimos de Llanitos a las dos, subimos por la vereda, cruzamos el potrero, nos embarramos hasta las rodillas y llegamos a esta bifurcación. Una hora caminando, Camila.'],
  ['camila', 'Eso es lo que nos ha pasado, y lo cuentas muy bien. Pero es una historia: no me dice por qué la cascada queda a la derecha.'],
  ['julian', '¿Cómo que no? El camino de la derecha se ve más pisado. Si está más pisado, es porque por ahí va la gente.'],
  ['camila', 'Ahí sí me das una razón. Pero que pase gente no significa que lleve a la cascada: la gente también va a sus fincas… o se devuelve.'],
  ['julian', 'Además, el señor de los caballos nos dijo que era por la derecha. Él vive aquí. ¿Qué más pruebas quieres?'],
  ['camila', 'Quiero saber si lo que dijo se puede comprobar o si es lo que a él le conviene que creamos. Antes de caminar otra hora, revisemos lo que hay en este claro.'],
  ['julian', '(Mirándote) Oye, tú que vas por el camino del SOFOS: ¿nos ayudas a leer este lugar?'],
];

// Paso 1: relato, descripción o argumento
export const P_RELATO = {
  id: 'relato',
  pregunta: 'Cuando Julián dice «salimos de Llanitos a las dos, subimos por la vereda, cruzamos el potrero…», ¿qué está haciendo?',
  opciones: [
    { id: 'a', t: 'Está narrando lo que les pasó: todavía no da una razón que apoye su conclusión.', ok: true,
      fb: 'Exacto. Un relato ordena hechos en el tiempo; un argumento conecta razones con una conclusión. Que hayan salido a las dos no dice nada sobre dónde queda la cascada. Más adelante Julián sí da razones («está más pisado», «el señor lo dijo»): esas son las que hay que examinar.' },
    { id: 'b', t: 'Está argumentando: cada hecho que cuenta prueba que la cascada está a la derecha.', ok: false,
      fb: 'Haz la prueba: ¿que se hayan embarrado hasta las rodillas apoya la idea «la cascada está a la derecha»? Si un enunciado no conecta con la conclusión, no funciona como premisa, aunque sea verdadero.' },
    { id: 'c', t: 'Está describiendo el bosque para que Camila se ubique.', ok: false,
      fb: 'Describir es decir cómo es algo (el bosque, el barro, la luz). Julián no está pintando el lugar: cuenta en orden lo que les pasó para convencer a Camila. ¿Ese relato le da una razón?' },
  ],
  ayudas: ['Pregúntate si la frase responde a «¿por qué la cascada está a la derecha?» o a «¿qué nos pasó?».', 'Fíjate en los verbos: salimos, subimos, cruzamos, llegamos. Son acciones en orden de tiempo.'],
};

// Paso 2: la conclusión de Julián
export const P_CONCLUSION_J = {
  id: 'conclusionJ',
  pregunta: '¿Cuál es la conclusión que Julián quiere que Camila acepte?',
  opciones: [
    { id: 'a', t: 'Que deben tomar el camino de la derecha.', ok: true, fb: 'Sí. Esa es su conclusión. Sus premisas son dos: «el camino de la derecha está más pisado» y «el señor de los caballos dijo que es por la derecha». Ahora toca revisar si esas premisas se sostienen.' },
    { id: 'b', t: 'Que el camino de la derecha está más pisado.', ok: false, fb: 'Eso es algo que Julián usa para convencer a Camila: es una premisa, no la conclusión. La conclusión es lo que quiere que ella acepte al final.' },
    { id: 'c', t: 'Que ya casi es de noche.', ok: false, fb: 'Es un dato del relato que añade urgencia, pero no es lo que Julián intenta demostrar. ¿Qué quiere que hagan?' },
  ],
  ayudas: ['La conclusión suele responder a «¿entonces qué?». Busca lo que Julián propone hacer.'],
};

// Pistas del claro (la cuarta solo aparece en el nivel 2)
export const CATEGORIAS = [
  { id: 'evidencia', t: 'Evidencia que podemos comprobar aquí' },
  { id: 'testimonio', t: 'Testimonio u opinión de alguien (puede tener intereses)' },
  { id: 'indicio', t: 'Indicio que admite varias interpretaciones (por sí solo no basta)' },
];
export const PISTAS = {
  letrero: {
    titulo: 'Letrero de madera', correcta: 'evidencia', nivel: 1,
    texto: 'En el centro de la bifurcación hay un letrero viejo. La tabla con la flecha hacia la izquierda dice «CASC… 1,2 km»: el resto de la palabra se borró con la lluvia. La tabla que apunta a la derecha está en blanco.',
    fb: {
      evidencia: 'Bien. Lo puedes ver con tus ojos aquí mismo: es una evidencia. Está incompleta (falta parte de la palabra), así que su fuerza tiene un límite, pero «CASC…» con una distancia es un buen apoyo para la izquierda.',
      testimonio: 'Ojo: un testimonio depende de lo que alguien dice. El letrero está aquí y lo puedes leer tú mismo. Que esté borroso no lo vuelve opinión: lo vuelve una evidencia incompleta.',
      indicio: 'Es cierto que está borroso, pero la flecha y «CASC… 1,2 km» se pueden comprobar en el lugar. No es un rastro que haya que interpretar, como unas huellas: es un mensaje escrito, aunque incompleto.',
    },
    apoyo: '¿Puedes verificarlo tú mismo, sin depender de lo que otra persona diga?',
  },
  huellas: {
    titulo: 'Huellas en el barro', correcta: 'indicio', nivel: 1,
    texto: 'En el camino de la derecha hay muchas huellas de botas y de herraduras. Si te fijas bien, unas van hacia adentro del bosque y otras, igual de frescas, vienen de regreso.',
    fb: {
      indicio: 'Muy bien visto. Las huellas son reales, pero ¿qué significan? Puede que la gente vaya a la cascada y regrese… o que se devuelva porque el camino no lleva a ninguna parte. Por sí solas no bastan: necesitan otra pista que las interprete.',
      evidencia: 'Las huellas sí se pueden ver, pero lo que discutimos no es si existen, sino qué prueban. Unas van y otras vuelven: admiten varias interpretaciones. Eso las convierte en un indicio, no en una prueba de que la cascada esté a la derecha.',
      testimonio: 'Nadie te está diciendo nada con estas huellas: son un rastro en el lugar. La pregunta es qué se puede concluir de ellas.',
    },
    apoyo: 'Las huellas existen, sí. Pero ¿te dicen con claridad a dónde lleva el camino, o hay varias explicaciones posibles?',
  },
  volante: {
    titulo: 'Volante en un árbol', correcta: 'testimonio', nivel: 1,
    texto: 'Clavado en un tronco, a la entrada del claro, hay un volante: «PASEOS A CABALLO A LA CASCADA. Salida por el camino de la derecha. Pregunte por don Efraín en Llanitos». Es el mismo señor que habló con Julián.',
    fb: {
      testimonio: 'Exacto. Es lo que afirma don Efraín, y tiene un interés: alquilar sus caballos. Eso no prueba que mienta, pero sí que su palabra necesita respaldo antes de tomarla como prueba.',
      evidencia: 'El papel existe, pero lo que dice es la afirmación de una persona que gana dinero si la gente toma su ruta. Lo que puedes comprobar es que alguien lo afirma, no que sea cierto.',
      indicio: 'No es un rastro que haya que interpretar: es lo que alguien dice abiertamente. La pregunta clave es quién lo dice y qué gana con que le creamos.',
    },
    apoyo: '¿Quién dice esto? ¿Gana algo si los senderistas le creen?',
  },
  aviso: {
    titulo: 'Aviso cubierto de musgo', correcta: 'evidencia', nivel: 2,
    texto: 'Unos metros adentro del camino de la derecha hay una placa de metal medio tapada por el musgo: «PRECAUCIÓN. Derrumbe en el sendero. Junta de Acción Comunal». El año está oxidado y no se alcanza a leer.',
    fb: {
      evidencia: 'Bien. Es un aviso físico, de una organización de la comunidad, y lo puedes leer aquí. Tiene un límite (no sabemos de qué año es), pero cambia la lectura de las huellas: quienes se devuelven podrían haber encontrado el derrumbe.',
      testimonio: 'Es la Junta la que lo dice, sí, pero es un aviso público que está aquí y no busca venderte nada. Su límite no es el interés, sino la fecha que no se lee.',
      indicio: 'El aviso no hay que adivinarlo: dice algo concreto. Lo dudoso es si sigue vigente, porque no se lee el año. Es una evidencia con un límite.',
    },
    apoyo: 'Piensa en dos cosas: ¿lo puedes leer aquí mismo? y ¿quién lo puso y con qué propósito?',
  },
};

// Conclusiones y premisas para el cierre
export const PREMISAS = [
  { id: 'P1', t: 'El letrero dice «CASC… 1,2 km» y su flecha señala la izquierda.', tipo: 'evidencia', apoya: 'izq' },
  { id: 'P2', t: 'El camino de la derecha está más pisado.', tipo: 'indicio', apoya: 'der' },
  { id: 'P3', t: 'El volante de don Efraín dice que la salida es por la derecha.', tipo: 'testimonio', apoya: 'der' },
  { id: 'P4', t: 'Salimos de Llanitos a las dos y ya casi es de noche.', tipo: 'relato', apoya: 'nada' },
  { id: 'P5', t: 'Por la derecha hay huellas que van y huellas que vuelven.', tipo: 'indicio', apoya: 'ambiguo' },
  { id: 'P6', t: 'Un aviso de la Junta advierte un derrumbe en el camino de la derecha.', tipo: 'evidencia', apoya: 'izq', nivel: 2 },
];
export const CONCLUSIONES = [
  { id: 'C1', t: 'Vamos por la derecha: está más pisado y don Efraín dice que por ahí es.', camino: 'der' },
  { id: 'C2', t: 'Vamos por la izquierda: el letrero señala la cascada hacia allá, aunque esté borroso.', camino: 'izq' },
  { id: 'C3', t: 'No podemos saber nada con certeza; lo mejor es devolvernos.', camino: 'volver' },
  { id: 'C4', t: 'Vamos por la derecha: ya es tarde y ese camino se ve más despejado.', camino: 'der' },
  { id: 'C5', t: 'Vamos por la izquierda: el letrero la señala y el aviso de derrumbe explica por qué hay huellas que se devuelven por la derecha.', camino: 'izq', nivel: 2 },
];

// Consecuencias narrativas
export const CONSECUENCIAS = {
  der: (nivel) => [
    ['narrador', 'Camila y Julián toman el camino de la derecha. El bosque se cierra y las huellas siguen…'],
    ['narrador', nivel >= 2 ? 'Veinte minutos después regresan llenos de barro: el sendero terminaba en el derrumbe del que hablaba el aviso.' : 'Veinte minutos después regresan llenos de barro: el sendero terminaba en la cerca de una finca. Las huellas que volvían eran de gente que se había devuelto, como ellos.'],
    ['julian', '(Sacudiéndose el barro de las botas) Mírame cómo quedé… Más pisado no quería decir mejor. ¿Lo pensamos otra vez?'],
  ],
  volver: () => [
    ['camila', 'Dudar es sano, pero aquí sí tenemos algo que inclina la balanza. Exigir certeza total antes de decidir también es un error de razonamiento.'],
    ['julian', 'Entonces no nos devolvamos todavía. ¿Qué pista sí podemos comprobar?'],
  ],
  izq: () => [
    ['narrador', 'Camila y Julián toman el camino de la izquierda. Al rato se empieza a oír agua cayendo entre las piedras.'],
    ['julian', '(Desde el sendero, gritando) ¡Se oye la cascada! Tenías razón: no era lo mismo contar el camino que dar razones para tomarlo.'],
    ['camila', 'Y tampoco era lo mismo dudar de todo que revisar las pruebas. Gracias por leer el bosque con nosotros.'],
  ],
};

// Refuerzo con ejemplo resuelto (si hay dificultades reiteradas)
export const REFUERZO = {
  intro: 'Practiquemos con un caso cotidiano antes de volver al claro. Clasifica cada frase.',
  frases: [
    { t: 'Ayer el bus se varó en la Quinta y llegué tarde al colegio.', ok: 'relato', exp: 'Cuenta hechos en orden: es un relato.' },
    { t: 'El bus de la ruta 18 es el más lento, porque cada semana se vara y el mecánico dijo que el motor está gastado.', ok: 'argumento', exp: 'Tiene una conclusión («es el más lento») y razones que la apoyan («se vara cada semana», «el mecánico dijo…»).' },
    { t: 'El bus es verde, tiene treinta puestos y una ventana rota.', ok: 'descripcion', exp: 'Dice cómo es algo, sin intentar demostrar nada: es una descripción.' },
  ],
  tipos: [['relato', 'Relato'], ['argumento', 'Argumento'], ['descripcion', 'Descripción']],
};
