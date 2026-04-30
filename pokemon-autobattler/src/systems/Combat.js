import { effectiveness } from '../data/types.js';

/**
 * Calcule les dégâts d'une attaque.
 * Inspiré de la formule canon, simplifié pour temps réel :
 *   dmg = ((2*L/5+2) * power * Atk/Def) / 50 + 2
 *   * STAB (1.5 si type partagé), * effectiveness, * random(0.85..1)
 */
export function computeDamage({ attacker, defender, move, rng = Math.random }) {
  const L = attacker.level;
  const power = move.power;
  const atk = attacker.stats.atk;
  const def = Math.max(1, defender.stats.def);

  let dmg = ((2 * L / 5 + 2) * power * (atk / def)) / 50 + 2;

  const moveType = move.type ?? attacker.types[0];
  const stab = attacker.types.includes(moveType) ? 1.5 : 1;
  const eff  = effectiveness(moveType, defender.types);
  const rand = 0.85 + rng() * 0.15;

  dmg *= stab * eff * rand;
  if (defender.shiny) dmg *= 0.9; // les shinies encaissent un peu mieux
  return { dmg: Math.max(1, Math.floor(dmg)), eff };
}

/** Combien d'XP donne un Pokémon vaincu */
export function xpReward(defeated) {
  return Math.floor(20 + defeated.level * 8 + (defeated.shiny ? 50 : 0));
}

/** Quels EVs donne un Pokémon vaincu */
export function evReward(defeated) {
  // 1–3 selon niveau, sur la stat 'yield' de l'espèce
  const yieldKey = defeated.yield ?? 'hp';
  const amount = defeated.shiny ? 3 : (defeated.level >= 20 ? 2 : 1);
  return { key: yieldKey, amount };
}
