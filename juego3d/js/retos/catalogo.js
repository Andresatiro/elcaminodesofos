// Catálogo de los nueve retos del camino (para la bitácora y el panel docente).
export const CATALOGO = [
  { id: 'panoptico', nombre: 'El caso del Panóptico', territorio: 1, lugar: 'Jardín del Panóptico', despuesDe: 1, tema: 'Contrastar un testimonio con las pistas' },
  { id: 'semaforo', nombre: 'El semáforo de la calle 10', territorio: 1, lugar: 'Calle 10 con carrera 4', despuesDe: 2, tema: 'Hipótesis: saber y suponer' },
  { id: 'voceador', nombre: 'El voceador de la plaza', territorio: 1, lugar: 'Plaza de Bolívar', despuesDe: 3, tema: 'Aptitud verbal' },
  { id: 'sendero', nombre: 'El sendero de las razones', territorio: 2, lugar: 'Claro entre Llanitos y Pastales', despuesDe: 4, tema: 'Relato, evidencia y conclusión' },
  { id: 'cartelera', nombre: 'La cartelera de Villa Restrepo', territorio: 2, lugar: 'Plaza de Villa Restrepo', despuesDe: 5, tema: 'Opinar y argumentar, tesis' },
  { id: 'puente', nombre: 'El puente de las falacias', territorio: 2, lugar: 'Puente colgante de Juntas', despuesDe: 6, tema: 'Falacias en mensajes virales' },
  { id: 'refugio', nombre: 'El acertijo del refugio', territorio: 3, lugar: 'La Cueva', despuesDe: 7, tema: 'Deducción lógica' },
  { id: 'eco', nombre: 'El eco de la montaña', territorio: 3, lugar: 'Peña del Eco', despuesDe: 8, tema: 'Analogías' },
  { id: 'ensayo', nombre: 'El ensayo que se llevó el viento', territorio: 3, lugar: 'Cerca del glaciar', despuesDe: 9, tema: 'Ensayo argumentativo' },
];
export const INSIGNIAS_MISION = [
  { nombre: 'Guardián de la línea', misiones: [0, 1, 2], texto: 'Territorio 1 · La línea' },
  { nombre: 'Rastreador entre líneas', misiones: [3, 4, 5, 6], texto: 'Territorio 2 · Entre líneas' },
  { nombre: 'Lector de lo oculto', misiones: [7, 8], texto: 'Territorio 3 · Detrás de las líneas' },
  { nombre: 'SOFOS, el lector sabio', misiones: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], texto: 'Las diez misiones' },
];
