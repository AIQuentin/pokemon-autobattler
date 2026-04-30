/**
 * 9 zones de Kanto. Chacune a :
 *  - une table de rencontres (ids Pokémon possibles)
 *  - un niveau cible (utilisé pour les ennemis)
 *  - un nombre de vagues avant boss
 *  - un boss (champion d'arène ou Red à la fin)
 *  - un palette pour le décor
 *
 * Les boss sont définis dans gymLeaders.js
 */
export const ZONES = [
  {
    id: 0, name: 'Bourg Palette → Route 1',
    levelMin: 3, levelMax: 6, waves: 4,
    encounters: [16, 19, 10, 13, 21], // Roucool, Rattata, Chenipan, Aspicot, Piafabec
    boss: 'BROCK',
    palette: { ground: '#3aa346', shade: '#2e8a3a' },
  },
  {
    id: 1, name: 'Forêt de Jade',
    levelMin: 6, levelMax: 10, waves: 4,
    encounters: [10, 11, 13, 14, 25, 16],
    boss: 'ONDINE',
    palette: { ground: '#2e7d32', shade: '#1b5e20' },
  },
  {
    id: 2, name: 'Mont Sélénite',
    levelMin: 10, levelMax: 14, waves: 5,
    encounters: [41, 74, 35, 27, 39],
    boss: 'MAJOR_BOB',
    palette: { ground: '#6d4c41', shade: '#4e342e' },
  },
  {
    id: 3, name: 'Routes 5–8',
    levelMin: 14, levelMax: 18, waves: 5,
    encounters: [52, 23, 32, 29, 43, 48, 84],
    boss: 'ERIKA',
    palette: { ground: '#558b2f', shade: '#33691e' },
  },
  {
    id: 4, name: 'Tour Pokémon',
    levelMin: 18, levelMax: 22, waves: 5,
    encounters: [92, 93, 109, 19, 20],
    boss: 'KOGA',
    palette: { ground: '#37474f', shade: '#263238' },
  },
  {
    id: 5, name: 'Parc Safari',
    levelMin: 22, levelMax: 27, waves: 6,
    encounters: [111, 102, 47, 84, 113, 115, 128],
    boss: 'MORALI',
    palette: { ground: '#9e9d24', shade: '#827717' },
  },
  {
    id: 6, name: 'Île Cramoisie',
    levelMin: 25, levelMax: 30, waves: 6,
    encounters: [60, 79, 116, 72, 90, 138, 140],
    boss: 'AUGUSTE',
    palette: { ground: '#0277bd', shade: '#01579b' },
  },
  {
    id: 7, name: 'Manoir / Centrale',
    levelMin: 28, levelMax: 33, waves: 6,
    encounters: [81, 100, 109, 88, 58, 77, 126, 125],
    boss: 'GIOVANNI',
    palette: { ground: '#424242', shade: '#212121' },
  },
  {
    id: 8, name: 'Ligue → Mont Argenté',
    levelMin: 35, levelMax: 50, waves: 7,
    encounters: [147, 148, 142, 144, 145, 146, 113, 143, 132],
    boss: 'RED',
    palette: { ground: '#1a237e', shade: '#0d113d' },
  },
];

export function getZone(idx) { return ZONES[idx] ?? null; }

export function pickEncounter(zone, rng = Math.random) {
  const id = zone.encounters[Math.floor(rng() * zone.encounters.length)];
  const lvl = Math.floor(zone.levelMin + rng() * (zone.levelMax - zone.levelMin + 1));
  return { speciesId: id, level: lvl };
}
