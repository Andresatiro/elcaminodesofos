// Reto «El acertijo del refugio» (La Cueva): el «acertijo de Einstein» original con los elementos cambiados.
export const P = { omar: { nombre: 'Ómar, guía de montaña', color: '#c0392b' }, narrador: { nombre: '', color: '#584C9A' } };
export const COLORES = ['roja', 'verde', 'blanca', 'amarilla', 'azul'];
export const NOMBRES = ['Ana', 'Beto', 'Carla', 'Diego', 'Elena'];
export const BEBIDAS = ['aguapanela', 'café', 'chocolate', 'jugo de lulo', 'agua'];
export const COMIDAS = ['arepas', 'tamal', 'bocadillo', 'empanadas', 'mazorca'];
export const OBJETOS = ['termo', 'cuerda', 'mapa', 'linterna', 'brújula'];
// Adaptación del «acertijo de la cebra» (publicado en Life International, 1962; se atribuye a Einstein sin pruebas).
// Mismas 15 pistas y en el mismo orden; solo cambian los elementos: nacionalidad → persona, bebida → bebida,
// marca de cigarrillos → comida, mascota → objeto y la cebra/el pez → la brújula. Única solución comprobada por computador.
// solución: posición (carpa 1 a 5) → índice
export const SOL = { c: [3, 4, 0, 1, 2], n: [3, 2, 0, 4, 1], b: [4, 0, 2, 1, 3], f: [1, 2, 0, 4, 3], o: [2, 3, 0, 4, 1] };
// tipos: 'mismo' = misma carpa; 'en' = en la carpa número a[2]; 'izqJusto' = A justo a la izquierda de B; 'lado' = carpas vecinas
export const PISTAS = [
  { t: 'Ana acampa en la carpa roja.', k: 'mismo', a: ['n', 0], b: ['c', 0] },
  { t: 'Beto tiene la cuerda.', k: 'mismo', a: ['n', 1], b: ['o', 1] },
  { t: 'Carla toma aguapanela.', k: 'mismo', a: ['n', 2], b: ['b', 0] },
  { t: 'La carpa verde está justo a la izquierda de la carpa blanca.', k: 'izqJusto', a: ['c', 1], b: ['c', 2] },
  { t: 'En la carpa verde se toma café.', k: 'mismo', a: ['c', 1], b: ['b', 1] },
  { t: 'Quien come arepas tiene el termo.', k: 'mismo', a: ['f', 0], b: ['o', 0] },
  { t: 'En la carpa amarilla se come tamal.', k: 'mismo', a: ['c', 3], b: ['f', 1] },
  { t: 'En la carpa del centro (la 3) se toma chocolate.', k: 'en', a: ['b', 2], pos: 2 },
  { t: 'Diego acampa en la primera carpa (la 1, a la izquierda).', k: 'en', a: ['n', 3], pos: 0 },
  { t: 'Quien come bocadillo acampa al lado de quien tiene el mapa.', k: 'lado', a: ['f', 2], b: ['o', 2] },
  { t: 'Quien tiene la linterna acampa al lado de quien come tamal.', k: 'lado', a: ['o', 3], b: ['f', 1] },
  { t: 'Quien come empanadas toma jugo de lulo.', k: 'mismo', a: ['f', 3], b: ['b', 3] },
  { t: 'Elena come mazorca.', k: 'mismo', a: ['n', 4], b: ['f', 4] },
  { t: 'Diego acampa al lado de la carpa azul.', k: 'lado', a: ['n', 3], b: ['c', 4] },
  { t: 'Quien come bocadillo tiene un vecino que toma agua.', k: 'lado', a: ['f', 2], b: ['b', 4] },
];
export const INTRO = [
  ['narrador', 'En La Cueva hay cinco carpas en fila, numeradas del 1 al 5 de izquierda a derecha. Todas tienen puesto el forro gris contra la lluvia: no se ve su color.'],
  ['omar', '¡Qué bueno que llegas! Necesito la brújula para guiar la subida, pero los cinco montañistas se fueron a ver el amanecer y no sé quién la tiene.'],
  ['omar', 'Cada carpa es de un color distinto. En cada una duerme una persona distinta, que toma una bebida distinta, come algo distinto y guarda un objeto distinto.'],
  ['omar', 'Me dejaron quince pistas en la libreta. Es el famoso «acertijo de Einstein», con otros nombres. Dicen que poca gente lo resuelve sin ayuda… ¿Me ayudas a saber quién tiene la brújula?'],
];
export const ESTRATEGIA = [
  'Empieza por las pistas que dicen un número de carpa: la 8 (chocolate en la 3) y la 9 (Diego en la 1). Escríbelas ya en la tabla.',
  'Junta las dos que hablan de Diego: si Diego está en la 1 y vive al lado de la azul (pista 14), ¿qué carpa solo puede ser azul?',
  'La verde va justo a la izquierda de la blanca (pista 4) y en la verde se toma café (pista 5). ¿La verde puede ser la 3, si en la 3 se toma chocolate?',
  'Cuando una fila tenga casi todo, piensa qué valor falta y dónde cabe. Luego vuelve a las pistas de «al lado».',
  'Toca una pista para tacharla cuando ya la hayas usado del todo. Si te atascas, prueba una posibilidad y mira si choca con alguna pista.',
];
export const DONDE = {
  id: 'donde', pregunta: 'Entonces, ¿quién tiene la brújula?', opciones: [
    { id: 'a', t: 'Beto, en la carpa 5, la blanca.', ok: false, fb: 'Revisa tu tabla: Beto tiene la cuerda (pista 2).' },
    { id: 'b', t: 'Elena, en la carpa 4, la verde.', ok: true, fb: '¡Exacto! Ómar ya puede guiar la subida.' },
    { id: 'c', t: 'Ana, en la carpa 3, la roja.', ok: false, fb: 'Revisa tu tabla: Ana come arepas, y quien come arepas tiene el termo (pista 6).' },
  ] };
export const REFLEXION = {
  id: 'reflexion', pregunta: 'En el sendero de las razones la conclusión era «probable». Aquí es «segura». ¿Por qué?', opciones: [
    { id: 'a', t: 'Aquí, si las pistas son verdaderas, la conclusión no puede ser falsa: se deduce. En el sendero, las pistas solo la hacían más probable.', ok: true, fb: 'Exacto: es la diferencia entre deducir (conclusión necesaria) e inferir lo más probable a partir de indicios.' },
    { id: 'b', t: 'Porque aquí hay más pistas que en el sendero.', ok: false, fb: 'No es la cantidad: es el tipo de relación. Aquí cada pista descarta posibilidades hasta que solo queda una.' },
    { id: 'c', t: 'Porque Ómar es guía y sabe más.', ok: false, fb: 'Ómar ni siquiera sabía dónde estaba la brújula. La seguridad viene de la forma del razonamiento.' },
  ] };
export const AGUA = {
  id: 'agua', pregunta: 'Nivel 2 · La pregunta que se hace al final del acertijo original: ¿quién toma agua?', opciones: [
    { id: 'a', t: 'Carla, en la carpa 2.', ok: false, fb: 'Carla toma aguapanela (pista 3).' },
    { id: 'b', t: 'Beto, en la carpa 5.', ok: false, fb: 'En la carpa 5 se come empanadas, y con las empanadas va el jugo de lulo (pista 12).' },
    { id: 'c', t: 'Diego, en la carpa 1.', ok: true, fb: '¡Bien! Y fíjate: ninguna pista lo dice directamente; lo sabes porque es lo único que queda.' },
  ] };
export const FINAL = [
  ['narrador', 'Ómar quita los forros: amarilla, azul, roja, verde y blanca. En la carpa 4, la verde, junto al saco de Elena, está la brújula.'],
  ['omar', 'Pura lógica de montaña. Gracias: cuando las pistas son verdaderas y el razonamiento es bueno, no hace falta adivinar.'],
];
