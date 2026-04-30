/**
 * Calcul des stats finales à partir des bases / IVs / EVs / niveau.
 * Formule canon Gen 1 simplifiée :
 *   HP   = floor(((2*base + IV + EV/4) * level) / 100) + level + 10
 *   Stat = floor(((2*base + IV + EV/4) * level) / 100) + 5
 */

export const STAT_KEYS = ['hp', 'atk', 'def', 'spe'];

export const EV_CAP_PER_STAT = 252;
export const EV_CAP_TOTAL    = 510;
export const IV_MAX          = 31;
export const LEVEL_MAX       = 100;

/** IVs aléatoires (0–31 par stat) */
export function rollIVs(rng = Math.random) {
  const ivs = {};
  for (const k of STAT_KEYS) ivs[k] = Math.floor(rng() * (IV_MAX + 1));
  return ivs;
}

/** EVs vides */
export function emptyEVs() {
  return { hp: 0, atk: 0, def: 0, spe: 0 };
}

/** Calcule une stat unique */
export function computeStat(key, base, iv, ev, level) {
  const v = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100);
  return key === 'hp' ? v + level + 10 : v + 5;
}

/** Calcule toutes les stats finales */
export function computeStats(baseStats, ivs, evs, level, { shiny = false } = {}) {
  const stats = {};
  for (const k of STAT_KEYS) {
    stats[k] = computeStat(k, baseStats[k], ivs[k], evs[k], level);
  }
  if (shiny) {
    // Bonus shiny : +10% sur toutes les stats (arrondi au plus haut)
    for (const k of STAT_KEYS) stats[k] = Math.ceil(stats[k] * 1.1);
  }
  return stats;
}

/** Ajoute des EVs en respectant les caps. Retourne les EVs réellement ajoutés. */
export function addEV(evs, key, amount) {
  const total = STAT_KEYS.reduce((s, k) => s + evs[k], 0);
  const remainingTotal = EV_CAP_TOTAL - total;
  const remainingStat  = EV_CAP_PER_STAT - evs[key];
  const added = Math.max(0, Math.min(amount, remainingStat, remainingTotal));
  evs[key] += added;
  return added;
}

/** XP nécessaire pour passer de `level` à `level+1` */
export function xpToNext(level) {
  return 50 * level * level; // simple et lisible
}
