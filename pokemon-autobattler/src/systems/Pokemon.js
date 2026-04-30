import { getPokemon } from '../data/pokemons.js';
import { computeStats, rollIVs, emptyEVs, addEV, xpToNext } from './Stats.js';
import { rollShiny } from './Shiny.js';
import { canEvolve, evolve } from './Evolution.js';

let _uid = 1;

/**
 * Instance jouable d'un Pokémon (membre d'équipe ou ennemi).
 */
export class Pokemon {
  static create(speciesId, { level = 5, shiny = null, rng = Math.random } = {}) {
    const data = getPokemon(speciesId);
    if (!data) throw new Error(`Pokémon inconnu: ${speciesId}`);
    const p = new Pokemon();
    p.uid       = _uid++;
    p.speciesId = data.id;
    p.name      = data.name;
    p.types     = [...data.types];
    p.baseStats = { ...data.baseStats };
    p.ivs       = rollIVs(rng);
    p.evs       = emptyEVs();
    p.level     = level;
    p.xp        = 0;
    p.shiny     = shiny ?? rollShiny(rng);
    p._dirty    = true;
    p.recompute();
    p.hp = p.stats.hp;
    return p;
  }

  recompute() {
    this.stats = computeStats(this.baseStats, this.ivs, this.evs, this.level, { shiny: this.shiny });
    this._dirty = false;
  }

  /** Met à jour les stats si données modifiées */
  ensureFresh() { if (this._dirty) this.recompute(); }

  /** Ajoute des EVs (1–3 sur la stat correspondant à la stat yield du vaincu) */
  gainEV(key, amount) {
    const added = addEV(this.evs, key, amount);
    if (added > 0) this._dirty = true;
    return added;
  }

  /** Gagne de l'XP, retourne true si level-up */
  gainXP(amount) {
    this.xp += amount;
    let leveled = false;
    while (this.level < 100 && this.xp >= xpToNext(this.level)) {
      this.xp -= xpToNext(this.level);
      this.level++;
      leveled = true;
      this._dirty = true;
    }
    if (leveled) {
      this.recompute();
      // Heal partiel à chaque level up
      this.hp = this.stats.hp;
    }
    return leveled;
  }

  /** Tente une évolution (par niveau, objet ou échange) */
  tryEvolve(opts = {}) {
    const target = canEvolve(this, opts);
    if (target) {
      evolve(this, target);
      this.recompute();
      this.hp = this.stats.hp;
      return true;
    }
    return false;
  }

  takeDamage(d) {
    this.hp = Math.max(0, this.hp - Math.max(1, Math.floor(d)));
    return this.hp === 0;
  }
  heal(amount) {
    this.hp = Math.min(this.stats.hp, this.hp + amount);
  }
  fullHeal() { this.hp = this.stats.hp; }
  isFainted() { return this.hp <= 0; }

  /** Sérialisation pour localStorage */
  toJSON() {
    return {
      uid: this.uid, speciesId: this.speciesId, name: this.name,
      types: this.types, baseStats: this.baseStats,
      ivs: this.ivs, evs: this.evs,
      level: this.level, xp: this.xp,
      shiny: this.shiny, hp: this.hp,
    };
  }
  static fromJSON(o) {
    const p = new Pokemon();
    Object.assign(p, o);
    p._dirty = true;
    p.recompute();
    return p;
  }
}
