// Reto «El caso del Panóptico» (caso detectivesco). Caso original para El camino del SOFOS.
// La mecánica —contrastar el relato de un testigo con las pistas del lugar— se inspira en los acertijos de detectives
// tipo «¿Cómo lo supo…?», pero el caso, los personajes y las pistas son nuevos.
export const P = {
  inspectora: { nombre: 'Inspectora Valbuena', color: '#1d3557' },
  ramiro: { nombre: 'Don Ramiro, vigilante', color: '#7a5a3c' },
  narrador: { nombre: '', color: '#584C9A' },
};
export const INTRO = [
  ['narrador', 'Frente al Panóptico hay una cinta amarilla. Anoche robaron una llave de hierro del siglo XIX, una de las piezas de la exposición sobre la antigua cárcel.'],
  ['inspectora', 'Tú debes ser quien va por el camino del SOFOS. Necesito unos ojos que lean bien. El único testigo es don Ramiro, el vigilante de la noche.'],
  ['ramiro', 'Yo hacía la ronda por el patio a las nueve. Llovía a cántaros. De pronto se fue la luz, como media hora.'],
  ['ramiro', 'Cuando volvió, vi la vitrina rota. Corrí por el patio, bajo el aguacero, hasta el ala sur… y alcancé a ver al ladrón saltando por la ventana. No pude hacer nada.'],
  ['inspectora', 'Gracias, don Ramiro. (A ti, en voz baja) Un relato no es una prueba. Revisa el lugar y dime qué pistas confirman lo que contó y cuáles no.'],
];
export const AFIRMACIONES = [
  { id: 'A1', t: 'Llovía a cántaros.' },
  { id: 'A2', t: 'Se fue la luz durante media hora.' },
  { id: 'A3', t: 'Corrió por el patio, bajo el aguacero.' },
  { id: 'A4', t: 'El ladrón escapó saltando por la ventana del ala sur.' },
];
export const CATS = [{ id: 'confirma', t: 'Confirma parte del relato' }, { id: 'contradice', t: 'Contradice parte del relato' }, { id: 'nada', t: 'No dice nada sobre el relato' }];
export const PISTAS = {
  charcos: { titulo: 'Charcos en el patio', nivel: 1, correcta: 'confirma', toca: 'A1',
    texto: 'El patio de entrada todavía tiene charcos y barro rojizo. Anoche sí llovió fuerte.',
    fb: { confirma: 'Bien: los charcos confirman la lluvia (A1). Y guarda este dato: quien corrió por este patio anoche tuvo que embarrarse.', contradice: 'Al contrario: los charcos muestran que sí llovió, como dijo don Ramiro.', nada: 'Sí dice algo: confirma que llovió. Y ese detalle será útil para revisar otra parte del relato.' },
    apoyo: 'Compara la pista con cada afirmación del relato: ¿con cuál tiene que ver?' },
  botas: { titulo: 'Las botas de don Ramiro', nivel: 1, correcta: 'contradice', toca: 'A3',
    texto: 'Don Ramiro lleva botas negras limpias y brillantes. Su pantalón está seco y planchado. Dice que no se ha cambiado desde anoche.',
    fb: { contradice: 'Exacto. Si corrió por el patio embarrado bajo el aguacero, ¿cómo tiene las botas limpias y el pantalón seco? Esto contradice A3.', confirma: '¿Qué confirma? Él dijo que corrió bajo la lluvia por el patio lleno de barro. Unas botas impecables no encajan.', nada: 'Sí dice algo: compáralo con lo que contó sobre correr por el patio bajo el aguacero.' },
    apoyo: 'Piensa en los charcos del patio. ¿Cómo quedan las botas de alguien que corre por ahí bajo la lluvia?' },
  ventana: { titulo: 'La ventana del ala sur', nivel: 1, correcta: 'contradice', toca: 'A4',
    texto: 'La ventana tiene rejas de hierro completas, sin una sola barra doblada. En el alféizar hay una capa pareja de polvo y telarañas, sin marcas.',
    fb: { contradice: 'Muy bien. Rejas intactas y polvo sin tocar: nadie salió por aquí anoche. Esto contradice A4.', confirma: 'Míralo otra vez: con las rejas completas y el polvo intacto, ¿pudo alguien saltar por esa ventana?', nada: 'Sí dice algo, y mucho: revisa la afirmación sobre por dónde escapó el ladrón.' },
    apoyo: 'Si alguien hubiera saltado por esa ventana, ¿qué huellas habría dejado?' },
  tablero: { titulo: 'El tablero de la luz', nivel: 2, correcta: 'contradice', toca: 'A2',
    texto: 'En la caseta del vigilante está el tablero eléctrico. La palanca general tiene huellas de dedos y la empresa de energía informa que anoche no hubo cortes en el sector.',
    fb: { contradice: 'Exacto: no se «fue» la luz; alguien bajó la palanca a mano desde la caseta. Eso cambia el relato de A2.', confirma: 'Ojo: sí hubo oscuridad, pero no fue un corte del sector. Alguien la apagó a mano: eso no es lo que dijo.', nada: 'Sí dice algo: explica cómo se produjo el apagón del que habló don Ramiro.' },
    apoyo: 'Don Ramiro dijo que «se fue la luz». ¿Fue un corte o la apagó alguien?' },
};
export const APOYO = ['<b>Confirma:</b> la pista coincide con algo que dijo el testigo.', '<b>Contradice:</b> la pista no puede ser cierta al mismo tiempo que lo que dijo.', '<b>No dice nada:</b> la pista no tiene relación con ninguna afirmación.', 'Truco: pon la pista al lado de cada afirmación del relato, una por una.'];
export const PREMISAS = [
  { id: 'P1', t: 'Las botas y el pantalón de don Ramiro están limpios y secos.', vale: true },
  { id: 'P2', t: 'Las rejas y el polvo de la ventana del ala sur están intactos.', vale: true },
  { id: 'P3', t: 'El patio quedó lleno de charcos y barro.', vale: true },
  { id: 'P4', t: 'Don Ramiro lleva doce años trabajando en el museo.', vale: false, fb: 'Los años de trabajo no dicen nada sobre lo que pasó anoche: ni a favor ni en contra.' },
  { id: 'P5', t: 'A la inspectora don Ramiro le parece «cara de culpable».', vale: false, fb: 'Una impresión sobre la cara de alguien no es evidencia: es un prejuicio.' },
  { id: 'P6', t: 'La palanca de la luz se bajó a mano y no hubo cortes en el sector.', vale: true, nivel: 2 },
];
export const CONCLUSIONES = [
  { id: 'C1', t: 'Don Ramiro robó la llave.', ok: false, cons: [['inspectora', 'Cuidado. Sabemos que su relato tiene contradicciones, no que él se haya llevado la llave. Mentir no es lo mismo que robar.'], ['inspectora', 'Si lo acusamos sin pruebas y resulta inocente, el verdadero ladrón se nos escapa. ¿Qué podemos afirmar con lo que tenemos?']] },
  { id: 'C2', t: 'El relato de don Ramiro no es confiable: dos pistas lo contradicen. Hay que investigarlo más antes de acusar a nadie.', ok: true },
  { id: 'C3', t: 'El ladrón escapó por la ventana del ala sur mientras se fue la luz.', ok: false, cons: [['narrador', 'La inspectora te lleva otra vez hasta la ventana y señala el polvo intacto del alféizar.'], ['inspectora', 'Esa conclusión repite el relato sin contrastarlo. Las pistas dicen otra cosa.']] },
  { id: 'C4', t: 'No se puede concluir nada porque nadie más vio al ladrón.', ok: false, cons: [['inspectora', 'Que no haya otro testigo no significa que no sepamos nada. Las pistas hablan: dos de ellas no cuadran con el relato.']] },
  { id: 'C5', t: 'El apagón se hizo a mano desde la caseta del vigilante y el relato de don Ramiro no cuadra con las pistas: hay que averiguar quién entró a la caseta y por qué él mintió.', ok: true, nivel: 2 },
];
export const AYUDAS = ['Una contradicción muestra que alguien no dijo la verdad, pero no prueba de qué es culpable.', 'Busca la conclusión que afirma solo lo que las pistas permiten afirmar.'];
export const REFUERZO = {
  intro: 'Practiquemos con un caso pequeño. ¿Qué se puede concluir?',
  casos: [
    { pregunta: 'Sara dice que estuvo toda la tarde en la biblioteca, pero la biblioteca cerró a mediodía. ¿Qué podemos concluir?', opciones: [
      { id: 'a', t: 'Que Sara no dijo la verdad sobre dónde estuvo.', ok: true, fb: 'Exacto: solo eso. No sabemos dónde estuvo ni por qué lo dijo.' },
      { id: 'b', t: 'Que Sara se escapó del colegio.', ok: false, fb: 'Eso es un salto: no sabemos dónde estuvo.' },
      { id: 'c', t: 'Nada, porque no hay testigos.', ok: false, fb: 'El horario de la biblioteca es una prueba: algo sí sabemos.' },
    ] },
  ],
};
export const FINAL = (nivel) => nivel >= 2 ? [
  ['inspectora', 'Exacto: no basta con decir que mintió. Hay que preguntar por la caseta. Don Ramiro, ¿quién más tenía la llave?'],
  ['ramiro', '(Bajando la cabeza) Me quedé dormido en la caseta… y la dejé abierta. Cuando desperté estaba oscuro. Me inventé lo del patio por miedo a perder el trabajo. Yo no bajé esa palanca.'],
  ['inspectora', 'Su relato era falso, pero eso no lo convertía en ladrón. Ahora sabemos qué buscar: alguien que conocía la caseta. Gracias, detective.'],
] : [
  ['inspectora', 'Bien dicho: el relato no cuadra, pero eso no basta para acusar. Don Ramiro, ¿quiere contarnos lo que de verdad pasó?'],
  ['ramiro', '(Bajando la cabeza) Me quedé dormido en la caseta. Cuando desperté estaba oscuro y la vitrina rota. Me inventé lo del patio por miedo a perder el trabajo.'],
  ['inspectora', 'Mintió, pero no por lo que pensábamos. Ahora la investigación empieza de verdad. Gracias, detective.'],
];
