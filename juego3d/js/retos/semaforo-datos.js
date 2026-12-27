// Reto «El semáforo de la calle 10» (hipótesis). Texto original para El camino del SOFOS.
// Mecánica inspirada en actividades escolares de creación de hipótesis: separar lo que se sabe de lo que se supone,
// graduar la certeza («segurómetro») y la pregunta fantástica «¿Qué pasaría si…?» (Gianni Rodari, Gramática de la fantasía).
export const P = {
  tomas: { nombre: 'Tomás', color: '#e9a23b' },
  joven: { nombre: 'La joven del violín', color: '#2a9d8f' },
  narrador: { nombre: '', color: '#584C9A' },
};
export const INTRO = [
  ['narrador', 'Calle 10 con carrera 4. El semáforo peatonal está en rojo y parece que no va a cambiar nunca.'],
  ['tomas', '¿Ves a esa muchacha del otro lado de la calle? Yo creo que es espía. Mira cómo mira el reloj…'],
  ['tomas', 'O no: ¡es una ladrona de violines! Lleva uno a la espalda. O es famosa. O viene de Pastales…'],
  ['narrador', 'Tomás tiene diez años, mucha imaginación y cero paciencia. Antes de seguirle el juego, mira con atención.'],
];
// detalles que se pueden observar (la información de partida)
export const DETALLES = [
  { id: 'estuche', titulo: 'El estuche', t: 'A la espalda lleva un estuche negro, angosto en un extremo y ancho en el otro, con la forma de un violín.' },
  { id: 'partitura', titulo: 'La carpeta', t: 'Bajo el brazo lleva una carpeta transparente. Se alcanza a leer en una hoja: «Bambuco — ensayo general, 4:00 p. m.».' },
  { id: 'sombrilla', titulo: 'La sombrilla', t: 'En la mano lleva una sombrilla cerrada que todavía gotea, aunque en el centro de Ibagué está haciendo sol.' },
  { id: 'reloj', titulo: 'El reloj', t: 'Mira su reloj una y otra vez, y luego mira el semáforo. Golpea el piso con el pie.' },
];
export const NUEVO = { id: 'llamada', titulo: 'La llamada', t: 'Le suena el celular y contesta en voz alta: «Tranquilos, muchachos, ya casi llego. Empiecen a afinar sin mí, que yo los dirijo desde el primer compás».' };

export const CATS_SABER = [{ id: 'se', t: 'Lo sé: lo veo, lo oigo o lo leo' }, { id: 'supongo', t: 'Lo supongo: lo concluyo a partir de lo que veo' }];
export const SABER = [
  { id: 's1', t: 'Lleva un estuche con forma de violín.', ok: 'se', fb: { se: 'Correcto: es lo que ves.', supongo: 'Esto no lo supones: lo estás viendo. Lo que sí sería suposición es lo que hay dentro del estuche.' } },
  { id: 's2', t: 'Es violinista.', ok: 'supongo', fb: { supongo: 'Exacto. Lo concluyes por el estuche, pero podría llevárselo a otra persona, o tocar la viola.', se: 'Ojo: nadie te lo ha dicho ni la has visto tocar. Lo deduces del estuche: es una suposición, aunque sea razonable.' } },
  { id: 's3', t: 'La sombrilla está goteando.', ok: 'se', fb: { se: 'Así es: lo observas directamente.', supongo: 'Lo puedes ver: el agua cae de la sombrilla. Eso es un dato.' } },
  { id: 's4', t: 'Viene de un lugar donde llovió hace poco.', ok: 'supongo', fb: { supongo: 'Bien: es una explicación de la sombrilla mojada. Buena explicación, pero no la única (pudo mojarla en otro lado).', se: 'Nadie te dijo de dónde viene. Lo explicas a partir de la sombrilla: es una hipótesis.' } },
  { id: 's5', t: 'En una hoja dice «ensayo general, 4:00 p. m.».', ok: 'se', fb: { se: 'Correcto: lo leíste.', supongo: 'Esto lo leíste en la hoja: es un dato del texto, no una suposición.' } },
  { id: 's6', t: 'Es una espía.', ok: 'supongo', fb: { supongo: 'Sí: es una suposición… y además sin ningún indicio que la apoye. Ya veremos qué tan segura es.', se: '¿Qué viste u oíste que diga eso? Nada: es una suposición de Tomás.' } },
];
export const APOYO_SABER = ['<b>Lo sé:</b> lo percibo directamente: lo veo, lo oigo, lo leo.', '<b>Lo supongo:</b> lo concluyo a partir de lo que percibo. Puede ser muy razonable, pero va más allá del dato.', 'Prueba: ¿necesito «completar» algo con mi cabeza para afirmarlo? Entonces es una suposición.'];

// segurómetro
export const NIVELES = [{ id: 'segura', t: 'Segura' }, { id: 'probable', t: 'Probable' }, { id: 'posible', t: 'Posible' }, { id: 'improbable', t: 'Improbable' }];
export const HIPOTESIS = [
  { id: 'h1', t: 'Lleva un violín dentro del estuche.', ok: 'probable', fb: { probable: 'Bien: casi todo apunta a eso, pero no lo hemos visto. El estuche podría estar vacío o llevar una viola.', segura: 'Muy cerca, pero ¿lo viste? El estuche podría estar vacío. Sin ver el violín, lo más honesto es «probable».', posible: 'Te quedas corto: la forma del estuche es un indicio fuerte. Es más que posible.', improbable: '¿Qué indicio va en contra? Ninguno: la forma del estuche lo hace muy probable.' } },
  { id: 'h2', t: 'Va a un ensayo esta tarde.', ok: 'probable', fb: { probable: 'Exacto: la hoja, el estuche y la prisa apuntan a lo mismo. Varios indicios que coinciden hacen fuerte una hipótesis.', segura: 'Muchos indicios, sí, pero la hoja podría ser vieja. «Probable» describe mejor lo que sabemos.', posible: 'Es más que posible: tres indicios distintos apuntan al ensayo.', improbable: 'La hoja dice «ensayo 4:00 p. m.» y mira el reloj: todo va a favor.' } },
  { id: 'h3', t: 'Estudia en el Conservatorio del Tolima.', ok: 'posible', fb: { posible: 'Bien: el Conservatorio queda cerca y lleva partitura, pero hay muchos músicos en Ibagué que no estudian allí. Es posible, nada más.', probable: 'Tenemos música y cercanía, pero nada que la ligue al Conservatorio. Eso la deja en «posible».', segura: 'No hay ningún dato sobre dónde estudia. Sería adivinar.', improbable: 'Nada la descarta: va con música cerca del Conservatorio. Es posible.' } },
  { id: 'h4', t: 'Es una espía.', ok: 'improbable', fb: { improbable: 'Exacto: no hay ningún indicio, y lo que vemos (estuche, partitura, ensayo) tiene una explicación más sencilla.', posible: 'Todo es posible… pero una hipótesis se gradúa por los indicios. Aquí no hay ninguno y sí una explicación más simple.', probable: '¡Tomás estaría feliz! Pero ¿qué indicio la apoya? Ninguno.', segura: 'Tomás aplaude, pero ningún dato apoya esto.' } },
];
export const REVISION = {
  pregunta: 'Con la llamada, ¿cómo queda la hipótesis «Estudia en el Conservatorio del Tolima»?',
  opciones: [
    { id: 'a', t: 'Pasa a improbable: dirige a un grupo («yo los dirijo»), así que es más probable que sea profesora o directora.', ok: true, fb: 'Muy bien: un dato nuevo puede cambiar el grado de una hipótesis. Buen pensamiento: revisar, no aferrarse.' },
    { id: 'b', t: 'Sigue igual: ya la habíamos calificado y no hay que cambiarla.', ok: false, fb: 'Una hipótesis no es un juramento: si aparece un dato nuevo, hay que revisarla. ¿Qué dijo en la llamada?' },
    { id: 'c', t: 'Pasa a segura: si dirige un grupo, estudia en el Conservatorio.', ok: false, fb: 'Dirigir un grupo no prueba que estudie allí; de hecho sugiere que enseña o dirige. Ojo con los saltos.' },
  ],
  ayudas: ['Fíjate en quién da las órdenes en la llamada: «yo los dirijo».'],
};
// expresar el grado de certeza con la lengua
export const EXPRESAR = [
  { id: 'e1', pregunta: '¿Cuál oración expresa bien la hipótesis 3 (posible)?', opciones: [
    { id: 'a', t: 'Sin duda estudia en el Conservatorio.', ok: false, fb: '«Sin duda» es para lo seguro. Esta hipótesis solo es posible.' },
    { id: 'b', t: 'Quizá estudia en el Conservatorio.', ok: true, fb: 'Exacto: «quizá», «tal vez», «puede que» marcan lo posible.' },
    { id: 'c', t: 'Es imposible que estudie en el Conservatorio.', ok: false, fb: 'Eso la descarta del todo, y nada la descarta.' },
  ], ayudas: ['Busca la palabra que deja la puerta abierta sin afirmar.'] },
  { id: 'e2', pregunta: '¿Cuál oración expresa bien la hipótesis 2 (probable)?', opciones: [
    { id: 'a', t: 'Va a un ensayo, y punto.', ok: false, fb: 'Así suena a hecho comprobado. Tus indicios son fuertes, pero no tanto.' },
    { id: 'b', t: 'Seguramente va a un ensayo.', ok: true, fb: 'Bien: «seguramente», «lo más probable es que», «todo indica que» marcan alta probabilidad sin certeza total.' },
    { id: 'c', t: 'A lo mejor, aunque es muy raro, va a un ensayo.', ok: false, fb: '«Es muy raro» le quita fuerza a una hipótesis que tiene tres indicios a favor.' },
  ], ayudas: ['Busca la expresión de alta probabilidad, sin llegar a la certeza.'] },
];
export const APOYO_SEGURO = ['<b>Segura:</b> lo comprobaste («sé que…», «es un hecho que…»).', '<b>Probable:</b> varios indicios coinciden («seguramente…», «todo indica que…»).', '<b>Posible:</b> algún indicio, nada en contra («quizá…», «tal vez…», «puede que…»).', '<b>Improbable:</b> sin indicios o con indicios en contra («es poco probable que…»).'];
export const FANTASIA = {
  intro: 'Ahora una hipótesis fantástica, sin segurómetro: se trata de imaginar consecuencias. Elige un comienzo y continúalo con al menos 10 palabras.',
  comienzos: ['¿Qué pasaría si el estuche no guardara un violín sino…', '¿Qué pasaría si todos los semáforos de Ibagué tocaran bambuco…', '¿Qué pasaría si el semáforo nunca cambiara a verde…'],
};
export const FINAL = (nivel) => [
  ['narrador', 'El semáforo por fin cambia a verde. La joven cruza a paso rápido y se pierde por la calle 10, rumbo a la carrera 1.'],
  ['tomas', nivel >= 2 ? 'Bueno… no era espía. Era directora de una orquesta. O eso suponemos, ¿cierto?' : 'Bueno… no era espía. Seguramente iba a un ensayo. O eso suponemos, ¿cierto?'],
  ['narrador', 'Nunca sabrás quién era. Una buena hipótesis no adivina: ordena lo que sabes y dice cuánto puedes suponer.'],
];
