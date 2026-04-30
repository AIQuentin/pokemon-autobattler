/**
 * Sources de sprites :
 * - Game Boy Red/Blue (style original Gen 1) : pas de version shiny en Gen 1
 * - Pour le shiny on retombe sur les sprites Crystal (Gen 2 GB couleur) qui
 *   ont le même style 8-bit et possèdent les variantes shiny.
 *
 * Tous les sprites sont servis par le repo PokeAPI/sprites (CDN GitHub).
 */
const BASE_RB     = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-i/red-blue';
const BASE_CRYS   = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-ii/crystal';
const BASE_CRYS_S = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-ii/crystal/shiny';

export function spriteUrl(id, { shiny = false } = {}) {
  if (shiny) return `${BASE_CRYS_S}/${id}.png`;
  // R/B est en niveaux de gris ; on préfère Crystal pour avoir de la couleur GB
  return `${BASE_CRYS}/${id}.png`;
}

/** Sprite "Game Boy original" (gris/beige) si on veut l'effet pur Gen 1. */
export function spriteUrlClassic(id) {
  return `${BASE_RB}/${id}.png`;
}

// Cache d'images pour éviter de re-télécharger
const _cache = new Map();
export function loadSprite(id, { shiny = false } = {}) {
  const key = `${id}-${shiny ? 's' : 'n'}`;
  if (_cache.has(key)) return _cache.get(key);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = spriteUrl(id, { shiny });
  _cache.set(key, img);
  return img;
}
