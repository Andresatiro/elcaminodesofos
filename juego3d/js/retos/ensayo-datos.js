// Reto «El ensayo que se llevó el viento» (ensayo argumentativo). Ensayo original; Lucía e Inés Calderón son personajes inventados.
export const P = { lucia: { nombre: 'Lucía, guardaparques', color: '#2f6b2a' }, narrador: { nombre: '', color: '#584C9A' } };
export const INTRO = [
  ['narrador', 'Cerca del borde del glaciar, una guardaparques persigue unas hojas que el viento arrastra entre los frailejones.'],
  ['lucia', '¡Mi ensayo! Lo iba a leer mañana a los estudiantes que suben de Ibagué. Una ráfaga me lo voló: son seis hojas, una por cada parte del ensayo.'],
  ['lucia', '¿Me ayudas a recogerlas? Brillan entre los frailejones. Cuando las tengas, ven y lo armamos juntos.'],
];
export const TITULO = '¿Por qué cuidar el páramo si queda tan lejos?';
// cada hoja cumple una función; las expresiones marcadas (<b>) son las pistas para reconocerla
export const HOJAS = [
  { id: 'h1', fn: 'intro', titulo: 'Cada mañana, miles de personas…', t: 'Cada mañana, miles de personas en Ibagué abren la llave y sale agua. Pocas se preguntan de dónde viene. Buena parte nace muy arriba, en el páramo, ese paisaje frío de frailejones y neblina que desde la ciudad parece un lugar remoto y vacío. Ese contraste entre lo cerca que está el agua y lo lejos que parece su origen es el punto de partida de este ensayo.' },
  { id: 'h2', fn: 'tesis', titulo: 'En este ensayo sostengo…', t: '<b>En este ensayo sostengo</b> una idea: cuidar el páramo no es un asunto solo de quienes viven en la montaña, sino una responsabilidad de toda la ciudad. Para defenderla daré dos argumentos y responderé a una objeción.' },
  { id: 'h3', fn: 'arg1', titulo: 'Mi primer argumento es…', t: '<b>Mi primer argumento es que</b> del páramo depende el agua. El páramo funciona como una esponja: guarda el agua de la lluvia y de la neblina y la suelta poco a poco a las quebradas que alimentan ríos como el Combeima. ¿Quién piensa en el páramo cuando abre la llave?' },
  { id: 'h4', fn: 'arg2', titulo: 'Mi segundo argumento es…', t: '<b>Mi segundo argumento es que</b> el daño en el páramo tarda mucho en repararse. Como explica la bióloga Inés Calderón, que estudia estos ecosistemas, el frailejón crece tan despacio que una planta de un metro puede tener décadas. Lo que se daña en una tarde puede tardar generaciones en recuperarse.' },
  { id: 'h5', fn: 'contra', titulo: 'Algunos dirán que…', t: '<b>Algunos dirán que</b> el páramo está demasiado lejos para que nos afecte lo que pase allí. <b>Sin embargo,</b> el agua no conoce esa distancia: lo que ocurre arriba llega, tarde o temprano, a la ciudad. La lejanía es solo aparente.' },
  { id: 'h6', fn: 'concl', titulo: 'En síntesis…', t: '<b>En síntesis,</b> el páramo nos da el agua y se recupera muy despacio cuando se daña; la distancia no nos libra de esa relación. <b>Por eso,</b> cuidarlo es una decisión práctica: visitarlo con respeto, no salirse de los senderos y apoyar su protección es también cuidar el agua de Ibagué.' },
];
export const FUNCIONES = [
  { id: 'intro', t: 'Introducción: presenta el tema' }, { id: 'tesis', t: 'Tesis: la idea que se defiende' },
  { id: 'arg1', t: 'Primer argumento' }, { id: 'arg2', t: 'Segundo argumento' },
  { id: 'contra', t: 'Contraargumento y respuesta' }, { id: 'concl', t: 'Conclusión o síntesis' },
];
export const ETIQUETA = Object.fromEntries(FUNCIONES.map(f => [f.id, f.t]));
// realimentación por hoja: qué señal mirar
export const FB_FUNCION = {
  intro: { ok: 'Así es: no defiende nada todavía; presenta el tema y despierta la curiosidad («es el punto de partida de este ensayo»).', otra: 'Esta hoja todavía no defiende ni concluye nada: cuenta una situación cotidiana y presenta el tema. Mira la última frase: «es el punto de partida».' },
  tesis: { ok: 'Exacto: «En este ensayo sostengo» anuncia la idea que la autora va a defender. Todo lo demás está al servicio de esta frase.', otra: 'Mira cómo empieza: «En este ensayo sostengo…». ¿Qué parte del ensayo dice qué idea se va a defender?' },
  arg1: { ok: 'Bien: «Mi primer argumento es que…» da la primera razón que apoya la tesis.', otra: 'La hoja empieza con «Mi primer argumento es que…». La propia autora te dice qué función cumple.' },
  arg2: { ok: 'Bien: «Mi segundo argumento» suma otra razón, y la respalda con la voz de una experta.', otra: 'Fíjate en el comienzo: «Mi segundo argumento es que…».' },
  contra: { ok: 'Exacto: «Algunos dirán que» presenta una objeción, y «Sin embargo» la responde. Eso es un contraargumento con su refutación.', otra: '«Algunos dirán que…» introduce lo que podría pensar alguien en contra; «Sin embargo» empieza la respuesta. ¿Cómo se llama esa parte?' },
  concl: { ok: 'Así es: «En síntesis» recoge lo dicho y «Por eso» propone qué hacer. Es la conclusión.', otra: '«En síntesis» y «Por eso» suelen anunciar el cierre: recoger lo dicho y sacar una consecuencia.' },
};
export const APOYO_FUNCION = ['<b>Introducción:</b> presenta el tema, a menudo con una situación cotidiana; aún no defiende nada.', '<b>Tesis:</b> la idea que se defiende («sostengo», «considero», «defiendo»).', '<b>Argumentos:</b> las razones que apoyan la tesis («mi primer argumento», «además», «en segundo lugar»).', '<b>Contraargumento:</b> lo que diría alguien en contra («algunos dirán», «se podría objetar») y su respuesta («sin embargo», «pero»).', '<b>Conclusión:</b> recoge y cierra («en síntesis», «en conclusión», «por eso»).'];
export const ESTRATEGIAS = [{ id: 'retorica', t: 'Pregunta retórica' }, { id: 'analogia', t: 'Analogía' }, { id: 'autoridad', t: 'Cita de autoridad' }, { id: 'causa', t: 'Causa y consecuencia' }];
export const FRAGMENTOS = [
  { id: 'f1', t: '«El páramo funciona como una esponja».', ok: 'analogia', fb: { analogia: 'Exacto: compara el páramo con algo conocido para que se entienda cómo guarda el agua.', retorica: 'No es una pregunta. Compara el páramo con otra cosa.', autoridad: 'No cita a nadie. Compara el páramo con algo conocido.', causa: 'Hay algo de causa (guarda el agua…), pero el recurso principal es la comparación con una esponja.' } },
  { id: 'f2', t: '«¿Quién piensa en el páramo cuando abre la llave?».', ok: 'retorica', fb: { retorica: 'Sí: no espera respuesta; la respuesta («casi nadie») ya está implícita y hace pensar al lector.', analogia: 'No compara: pregunta algo cuya respuesta ya se sabe.', autoridad: 'No cita a nadie: interpela al lector.', causa: 'No plantea causas: es una pregunta que ya trae la respuesta.' } },
  { id: 'f3', t: '«Como explica la bióloga Inés Calderón, que estudia estos ecosistemas…».', ok: 'autoridad', fb: { autoridad: 'Bien: suma la voz de una experta en el tema para respaldar la tesis.', analogia: 'No compara: trae la voz de una experta.', retorica: 'No es una pregunta: cita a una especialista.', causa: 'El recurso es la voz de la experta que respalda lo dicho.' } },
  { id: 'f4', t: '«Por eso, cuidarlo es una decisión práctica».', ok: 'causa', fb: { causa: 'Exacto: «por eso» presenta la propuesta como resultado lógico de lo anterior.', analogia: 'No compara: deduce una consecuencia.', retorica: 'No es pregunta: saca una consecuencia.', autoridad: 'No cita a nadie: concluye a partir de lo dicho.' } },
];
export const CONTRA = {
  id: 'contra', pregunta: 'En la hoja del contraargumento, ¿qué papel cumple la frase que empieza con «Sin embargo»?', opciones: [
    { id: 'a', t: 'Responde a la objeción: muestra por qué no basta para rechazar la tesis.', ok: true, fb: 'Exacto: es la refutación. Un buen ensayo reconoce lo que podrían pensar otros y le responde.' },
    { id: 'b', t: 'Le da la razón a la objeción y cambia la tesis.', ok: false, fb: 'La tesis sigue igual: «Sin embargo» introduce la respuesta de la autora.' },
    { id: 'c', t: 'Es la conclusión.', ok: false, fb: 'La conclusión viene después y empieza con «En síntesis».' },
  ] };
export const CONCLUSIONES = {
  id: 'conclusion', pregunta: 'Nivel 2 · Lucía duda entre tres finales. ¿Cuál cumple mejor la función de conclusión?', opciones: [
    { id: 'a', t: 'El que recoge los argumentos y propone acciones concretas (el que ya tiene el ensayo).', ok: true, fb: 'Bien: una conclusión sintetiza lo dicho y propone una actitud o un plan, sin abrir temas nuevos.' },
    { id: 'b', t: 'Uno que agrega un dato nuevo sobre los osos de anteojos del páramo.', ok: false, fb: 'Un dato nuevo al final sería un argumento más, no una conclusión: deja ideas sueltas.' },
    { id: 'c', t: 'Uno que dice «En fin, cada quien verá qué hace».', ok: false, fb: 'Ese final abandona la tesis: no sintetiza ni propone nada.' },
  ] };
export const FINAL = [
  ['lucia', 'Ahora sí: introducción, tesis, dos argumentos, una objeción respondida y una conclusión que propone algo. ¡Gracias!'],
  ['lucia', 'Mañana les voy a contar a los estudiantes que alguien del camino del SOFOS me ayudó a armarlo. Alguien que sabe leer ensayos.'],
];
