/**
 * Objets passifs : restent dans l'inventaire et appliquent des effets globaux.
 * apply(state, team) : appliqué une fois à la prise (modifie stats si nécessaire)
 * tick(state, team, dt) : appelé chaque frame (effets continus, ex : régen)
 */
export const ITEMS = [
  {
    id: 'lunettes_noires', name: 'Lunettes Noires',
    desc: '+10% dégâts pour toute l\'équipe',
    rarity: 'common',
    apply: (state) => { state.dmgMul = (state.dmgMul ?? 1) * 1.1; },
  },
  {
    id: 'amulette_macho', name: 'Amulette Macho',
    desc: 'Double les EVs gagnés',
    rarity: 'uncommon',
    apply: (state) => { state.evMul = (state.evMul ?? 1) * 2; },
  },
  {
    id: 'baie_oran', name: 'Baie Oran',
    desc: 'Régénère 1 HP/s à toute l\'équipe',
    rarity: 'common',
    tick: (state, team, dt) => {
      state._oranTick = (state._oranTick ?? 0) + dt;
      if (state._oranTick >= 1) {
        state._oranTick = 0;
        team.alive().forEach(p => p.heal(1));
      }
    },
  },
  {
    id: 'ceinture_force', name: 'Ceinture Force',
    desc: '+15% Atk pour toute l\'équipe',
    rarity: 'uncommon',
    apply: (state) => { state.atkMul = (state.atkMul ?? 1) * 1.15; },
  },
  {
    id: 'rune_protect', name: 'Rune Protection',
    desc: '+15% Def pour toute l\'équipe',
    rarity: 'uncommon',
    apply: (state) => { state.defMul = (state.defMul ?? 1) * 1.15; },
  },
  {
    id: 'bracelet_macho', name: 'Bracelet Macho',
    desc: '+20% Vitesse',
    rarity: 'uncommon',
    apply: (state) => { state.speMul = (state.speMul ?? 1) * 1.2; },
  },
  {
    id: 'charme_chance', name: 'Charme Chance',
    desc: 'Taux shiny ×4',
    rarity: 'rare',
    apply: (state) => { state.shinyMul = (state.shinyMul ?? 1) * 4; },
  },
  {
    id: 'pierre_eternelle', name: 'Pierre Éternelle',
    desc: 'Heal complet entre chaque vague',
    rarity: 'rare',
    apply: (state) => { state.healBetweenWaves = true; },
  },
];

export function randomItems(n, rng = Math.random) {
  const pool = [...ITEMS];
  const out = [];
  for (let i = 0; i < n && pool.length; i++) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export function getItem(id) { return ITEMS.find(i => i.id === id); }
