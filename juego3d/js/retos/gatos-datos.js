// Gatos de los anagramas: listas originales (animales, municipios del Tolima y países).
// Cada palabra propuesta contiene exactamente las letras de la respuesta (sin contar tildes ni espacios).
export const GATOS = {
  garabato: {
    nombre: 'Garabato', territorio: 1, colores: ['#e08a3c', '#fbe3c4'],
    intro: 'Miau. Soy Garabato, el gato de la concha acústica. Me sé palabras que esconden animales: cambia el orden de sus letras y aparece uno.',
    tema: 'animal', lista: [
      ['ROLO', 'LORO', 'Ave verde que repite lo que oye.'], ['CREDO', 'CERDO', 'Vive en la finca y le encanta el barro.'], ['GRITE', 'TIGRE', 'Felino grande con rayas.'],
      ['CAVA', 'VACA', 'Da leche en los potreros del cañón.'], ['PASO', 'SAPO', 'Salta en las noches de lluvia.'], ['ROTO', 'TORO', 'Tiene cuernos y mal genio.'],
      ['ARAN', 'RANA', 'Verde, salta y croa.'], ['COMAS', 'MOSCA', 'Zumba alrededor de la fruta.'], ['TARA', 'RATA', 'Roedor de cola larga.'],
    ],
  },
  tinta: {
    nombre: 'Tinta', territorio: 2, colores: ['#2b2522', '#f4f1ea'],
    intro: 'Mrrr. Me llamo Tinta y conozco todo el Tolima. En cada palabra mía se esconde un municipio del departamento.',
    tema: 'municipio del Tolima', lista: [
      ['PODAR', 'PRADO', 'Al sur del Tolima, con una gran represa.'], ['GOTERA', 'ORTEGA', 'Al sur, tierra del pueblo pijao.'], ['FRENOS', 'FRESNO', 'En el norte, tierra de café.'],
      ['BAILÓN', 'LÍBANO', 'En el norte, en la cordillera Central.'], ['LIDERA', 'LÉRIDA', 'En el norte, cerca de Armero.'], ['RÉMORA', 'ARMERO', 'Nombre que recuerda la tragedia de 1985.'],
      ['PEDIRÁS', 'PIEDRAS', 'Cerca de Ibagué, en el valle del Magdalena.'], ['QUITA RIMA', 'MARIQUITA', 'Ciudad histórica del norte.'], ['ACOTA', 'ATACO', 'Al sur del departamento.'],
    ],
  },
  musgo: {
    nombre: 'Musgo', territorio: 3, colores: ['#8e8e8e', '#e9e4da'],
    intro: 'Prrr. Soy Musgo, el gato de El Rancho. Aquí arriba se ve medio mundo: en cada palabra mía se esconde un país.',
    tema: 'país', lista: [
      ['PURÉ', 'PERÚ', 'País andino, vecino de Colombia.'], ['MANO', 'OMÁN', 'País de la península arábiga.'], ['PANEL', 'NEPAL', 'Allí está el monte Everest.'],
      ['LIBRAS', 'BRASIL', 'El país más grande de Suramérica.'], ['CARTA', 'CATAR', 'Pequeño país del golfo Pérsico.'], ['RIGEN', 'NÍGER', 'País de África, como su río.'],
      ['SOLA', 'LAOS', 'País del sudeste asiático, sin mar.'], ['BOGAN', 'GABÓN', 'País de África central, en el Atlántico.'], ['SERIAL', 'ISRAEL', 'País del Mediterráneo oriental.'],
    ],
  },
};
export const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-ZÑ]/g, '');
