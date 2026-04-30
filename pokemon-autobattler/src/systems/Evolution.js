import { getPokemon } from '../data/pokemons.js';

/**
 * Détermine si un Pokémon peut évoluer maintenant (par niveau ou avec un objet).
 * Renvoie l'id de l'évolution cible ou null.
 */
export function canEvolve(pokemon, { item = null, traded = false } = {}) {
  const data = getPokemon(pokemon.speciesId);
  if (!data?.evolution) return null;
  const evo = data.evolution;
  if (evo.level && pokemon.level >= evo.level) return evo.to;
  if (evo.item  && item === evo.item)          return evo.to;
  if (evo.trade && traded)                      return evo.to;
  return null;
}

/**
 * Retourne true si l'évolution a été appliquée.
 * Mute le Pokémon en place (speciesId/baseStats/types).
 */
export function evolve(pokemon, targetId) {
  const target = getPokemon(targetId);
  if (!target) return false;
  pokemon.speciesId = target.id;
  pokemon.name      = target.name;
  pokemon.types     = [...target.types];
  pokemon.baseStats = { ...target.baseStats };
  pokemon._dirty = true; // forcer recalcul stats
  return true;
}
