// Reto «El puente de las falacias» (Juntas). Mensajes virales inventados para el juego.
export const P = { rosalba: { nombre: 'Doña Rosalba', color: '#2a9d8f' }, narrador: { nombre: '', color: '#584C9A' } };
export const INTRO = [
  ['narrador', 'Junto al puente colgante de Juntas, doña Rosalba mira su celular preocupada. Seis tablas del puente están flojas y alguien las marcó con mensajes.'],
  ['rosalba', 'Soy la administradora del grupo «Vecinos del Cañón». Desde anoche no paran de llegar mensajes sobre una supuesta creciente. La gente está asustada.'],
  ['rosalba', 'Los del puente dicen que cada tabla floja es como un mensaje falaz: parece que sostiene, pero no aguanta. Ayúdame a descubrir qué falla en cada uno.'],
];
export const FALACIAS = [
  { id: 'hominem', t: 'Ataque a la persona', def: 'Ataca a quien habla en lugar de discutir lo que dice.' },
  { id: 'generalizacion', t: 'Generalización apresurada', def: 'Saca una conclusión sobre todos a partir de uno o pocos casos.' },
  { id: 'causa', t: 'Falsa causa', def: 'Supone que, como algo pasó después de otra cosa, fue causado por ella.' },
  { id: 'dilema', t: 'Falso dilema', def: 'Presenta solo dos opciones cuando hay más.' },
  { id: 'populum', t: 'Apelación a la mayoría', def: 'Da algo por cierto porque mucha gente lo cree o lo comparte.' },
  { id: 'autoridad', t: 'Autoridad irrelevante', def: 'Se apoya en alguien famoso que no es experto en el tema.' },
];
export const MENSAJES = [
  { id: 'm1', t: '«No le crean al ingeniero que dice que el puente está bien. Ese señor ni siquiera es de aquí y se viste como de ciudad».', ok: 'hominem', opciones: ['hominem', 'autoridad', 'populum'], fb: 'Critica de dónde es y cómo se viste el ingeniero, no su revisión del puente.' },
  { id: 'm2', t: '«Mi primo se resbaló en el río en Juntas. Conclusión: TODOS los ríos del Tolima son mortales».', ok: 'generalizacion', opciones: ['generalizacion', 'causa', 'dilema'], fb: 'De un solo caso salta a «todos los ríos». Un caso no basta para generalizar.' },
  { id: 'm3', t: '«Desde que llegan tantos turistas de la ciudad, llueve más. ¡Los turistas traen la lluvia!».', ok: 'causa', opciones: ['causa', 'generalizacion', 'hominem'], fb: 'Que dos cosas coincidan en el tiempo no significa que una cause la otra.' },
  { id: 'm4', t: '«O cerramos el puente para siempre o nos vamos a morir todos. No hay otra opción».', ok: 'dilema', opciones: ['dilema', 'populum', 'causa'], fb: 'Hay más opciones: revisarlo, repararlo, cerrarlo solo en alerta…' },
  { id: 'm5', t: '«Este mensaje ya lo compartieron más de 3.000 personas: tiene que ser verdad».', ok: 'populum', opciones: ['populum', 'autoridad', 'generalizacion'], fb: 'Que muchos lo compartan no lo hace verdadero. Los rumores también se vuelven virales.' },
  { id: 'm6', t: '«Un actor famoso de la televisión dijo en sus redes que el Combeima se va a desbordar esta semana».', ok: 'autoridad', opciones: ['autoridad', 'hominem', 'populum'], fb: 'Ser famoso no lo convierte en experto en ríos. Para esto hay que oír a quienes los vigilan.' },
];
export const TRAMPA = {
  id: 'trampa', pregunta: 'Nivel 2 · Llegó un séptimo mensaje: «La Defensa Civil emitió alerta naranja por lluvias y recomienda no bañarse en el río hasta nuevo aviso. Fuente: boletín oficial publicado hoy». ¿Qué falacia tiene?', opciones: [
    { id: 'a', t: 'Ninguna: cita una fuente responsable, da una recomendación concreta y dice de cuándo es.', ok: true, fb: 'Exacto. No todo lo que preocupa es una falacia: este mensaje se puede verificar y viene de quien tiene la información.' },
    { id: 'b', t: 'Autoridad irrelevante.', ok: false, fb: 'La Defensa Civil sí es una autoridad pertinente para alertas por lluvias. No es un famoso hablando de lo que no sabe.' },
    { id: 'c', t: 'Apelación al miedo.', ok: false, fb: 'Advertir un riesgo con datos no es manipular con el miedo. Revisa si se puede verificar y quién lo dice.' },
  ] };
export const REESCRIBIR = {
  id: 'reescribir', pregunta: 'Nivel 2 · ¿Cuál sería una versión sin falacia del mensaje del primo?', opciones: [
    { id: 'a', t: 'Mi primo se resbaló en el río; conviene preguntar a la Defensa Civil qué tramos son peligrosos y cuándo.', ok: true, fb: 'Bien: cuenta el caso sin generalizar y busca información confiable.' },
    { id: 'b', t: 'Muchos primos se han resbalado, así que todos los ríos son mortales.', ok: false, fb: 'Sigue generalizando, solo que con más casos inventados.' },
    { id: 'c', t: 'Mi primo se resbaló porque el ingeniero no es de aquí.', ok: false, fb: 'Ahora mezcla una falsa causa con un ataque a la persona.' },
  ] };
export const FINAL = [
  ['narrador', 'Con cada falacia descubierta, la tabla floja se cambia por una nueva. El puente queda firme.'],
  ['rosalba', 'Voy a escribir en el grupo: «Antes de reenviar, preguntémonos quién lo dice, cómo lo sabe y si hay otra explicación». Y voy a fijar el boletín oficial.'],
];
