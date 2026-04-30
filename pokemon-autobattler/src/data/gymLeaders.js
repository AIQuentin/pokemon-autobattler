/**
 * Champions d'arène de Kanto + Giovanni + Red.
 * Chaque boss possède une équipe (espèces + niveau) et un nom affiché.
 */
export const BOSSES = {
  BROCK: {
    name: 'Pierre',
    badge: 'Roche',
    palette: { primary: '#a1887f' },
    team: [
      { speciesId: 74, level: 12 }, // Racaillou
      { speciesId: 95, level: 14 }, // Onix
    ],
  },
  ONDINE: {
    name: 'Ondine',
    badge: 'Cascade',
    palette: { primary: '#42a5f5' },
    team: [
      { speciesId: 120, level: 18 }, // Stari
      { speciesId: 121, level: 21 }, // Staross
    ],
  },
  MAJOR_BOB: {
    name: 'Major Bob',
    badge: 'Foudre',
    palette: { primary: '#ffeb3b' },
    team: [
      { speciesId: 100, level: 21 },
      { speciesId: 25,  level: 18 },
      { speciesId: 26,  level: 24 },
    ],
  },
  ERIKA: {
    name: 'Erika',
    badge: 'Prisme',
    palette: { primary: '#66bb6a' },
    team: [
      { speciesId: 71, level: 29 },
      { speciesId: 114, level: 24 },
      { speciesId: 45,  level: 29 },
    ],
  },
  KOGA: {
    name: 'Koga',
    badge: 'Âme',
    palette: { primary: '#7e57c2' },
    team: [
      { speciesId: 109, level: 37 },
      { speciesId: 89,  level: 39 },
      { speciesId: 109, level: 37 },
      { speciesId: 110, level: 43 },
    ],
  },
  MORALI: {
    name: 'Morali',
    badge: 'Marais',
    palette: { primary: '#ec407a' },
    team: [
      { speciesId: 64, level: 38 },
      { speciesId: 122,level: 37 },
      { speciesId: 49, level: 38 },
      { speciesId: 65, level: 43 },
    ],
  },
  AUGUSTE: {
    name: 'Auguste',
    badge: 'Volcan',
    palette: { primary: '#ff7043' },
    team: [
      { speciesId: 58, level: 42 },
      { speciesId: 37, level: 40 },
      { speciesId: 78, level: 42 },
      { speciesId: 59, level: 47 },
    ],
  },
  GIOVANNI: {
    name: 'Giovanni',
    badge: 'Terre',
    palette: { primary: '#8d6e63' },
    team: [
      { speciesId: 111, level: 45 },
      { speciesId: 51,  level: 42 },
      { speciesId: 31,  level: 44 },
      { speciesId: 34,  level: 45 },
      { speciesId: 112, level: 50 },
    ],
  },
  RED: {
    name: 'Red',
    badge: 'Champion',
    palette: { primary: '#ef5350' },
    team: [
      { speciesId: 25,  level: 81, shiny: true }, // Pikachu shiny
      { speciesId: 143, level: 83 },              // Ronflex
      { speciesId: 130, level: 84 },              // Léviator
      { speciesId: 131, level: 80 },              // Lokhlass
      { speciesId: 6,   level: 84 },              // Dracaufeu
      { speciesId: 9,   level: 84 },              // Tortank (variantes Or/Argent)
    ],
  },
};

export function getBoss(key) { return BOSSES[key] ?? null; }
