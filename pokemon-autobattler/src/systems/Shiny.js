// 1/512 par défaut — ajuste si besoin
export const SHINY_RATE = 1 / 512;

export function rollShiny(rng = Math.random, rate = SHINY_RATE) {
  return rng() < rate;
}
