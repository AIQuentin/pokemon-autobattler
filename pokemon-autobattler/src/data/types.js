// Types Gen 1 (sans Acier, Fée, Ténèbres)
export const TYPES = Object.freeze({
  NORMAL:   'Normal',
  FEU:      'Feu',
  EAU:      'Eau',
  PLANTE:   'Plante',
  ELECTRIK: 'Électrik',
  GLACE:    'Glace',
  COMBAT:   'Combat',
  POISON:   'Poison',
  SOL:      'Sol',
  VOL:      'Vol',
  PSY:      'Psy',
  INSECTE:  'Insecte',
  ROCHE:    'Roche',
  SPECTRE:  'Spectre',
  DRAGON:   'Dragon',
});

// Couleurs UI par type
export const TYPE_COLORS = {
  Normal:   '#A8A878',
  Feu:      '#F08030',
  Eau:      '#6890F0',
  Plante:   '#78C850',
  'Électrik': '#F8D030',
  Glace:    '#98D8D8',
  Combat:   '#C03028',
  Poison:   '#A040A0',
  Sol:      '#E0C068',
  Vol:      '#A890F0',
  Psy:      '#F85888',
  Insecte:  '#A8B820',
  Roche:    '#B8A038',
  Spectre:  '#705898',
  Dragon:   '#7038F8',
};

// Table d'efficacité (attaquant -> défenseur -> multiplicateur)
// Valeurs : 0 (immune), 0.5 (peu efficace), 1 (normal), 2 (super efficace)
export const TYPE_CHART = {
  Normal:   { Roche: 0.5, Spectre: 0 },
  Feu:      { Feu: 0.5, Eau: 0.5, Plante: 2, Glace: 2, Insecte: 2, Roche: 0.5, Dragon: 0.5 },
  Eau:      { Feu: 2, Eau: 0.5, Plante: 0.5, Sol: 2, Roche: 2, Dragon: 0.5 },
  Plante:   { Feu: 0.5, Eau: 2, Plante: 0.5, Poison: 0.5, Sol: 2, Vol: 0.5, Insecte: 0.5, Roche: 2, Dragon: 0.5 },
  'Électrik': { Eau: 2, Plante: 0.5, 'Électrik': 0.5, Sol: 0, Vol: 2, Dragon: 0.5 },
  Glace:    { Feu: 0.5, Eau: 0.5, Plante: 2, Glace: 0.5, Sol: 2, Vol: 2, Dragon: 2 },
  Combat:   { Normal: 2, Glace: 2, Poison: 0.5, Vol: 0.5, Psy: 0.5, Insecte: 0.5, Roche: 2, Spectre: 0 },
  Poison:   { Plante: 2, Poison: 0.5, Sol: 0.5, Roche: 0.5, Spectre: 0.5 },
  Sol:      { Feu: 2, 'Électrik': 2, Plante: 0.5, Poison: 2, Vol: 0, Insecte: 0.5, Roche: 2 },
  Vol:      { 'Électrik': 0.5, Plante: 2, Combat: 2, Insecte: 2, Roche: 0.5 },
  Psy:      { Combat: 2, Poison: 2, Psy: 0.5 },
  Insecte:  { Feu: 0.5, Plante: 2, Combat: 0.5, Poison: 2, Vol: 0.5, Psy: 2, Spectre: 0.5 },
  Roche:    { Feu: 2, Glace: 2, Combat: 0.5, Sol: 0.5, Vol: 2, Insecte: 2 },
  Spectre:  { Normal: 0, Psy: 0, Spectre: 2 },
  Dragon:   { Dragon: 2 },
};

/** Multiplicateur entre attaquant et types défenseurs */
export function effectiveness(attackingType, defendingTypes) {
  let m = 1;
  for (const def of defendingTypes) {
    const v = TYPE_CHART[attackingType]?.[def];
    m *= (v === undefined ? 1 : v);
  }
  return m;
}
