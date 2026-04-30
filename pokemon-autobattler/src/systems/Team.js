import { Pokemon } from './Pokemon.js';

export const TEAM_MAX = 6;

export class Team {
  constructor(members = []) { this.members = members; }

  size()      { return this.members.length; }
  isFull()    { return this.members.length >= TEAM_MAX; }
  alive()     { return this.members.filter(p => !p.isFainted()); }
  isWiped()   { return this.alive().length === 0; }

  add(p) {
    if (this.isFull()) return false;
    this.members.push(p);
    return true;
  }
  remove(uid) {
    this.members = this.members.filter(p => p.uid !== uid);
  }

  fullHealAll() { this.members.forEach(p => p.fullHeal()); }

  /** Distribue de l'XP à tous les Pokémon vivants (split) */
  distributeXP(xp) {
    const alive = this.alive();
    if (alive.length === 0) return [];
    const each = Math.floor(xp / alive.length) || 1;
    const leveled = [];
    for (const p of alive) {
      if (p.gainXP(each)) leveled.push(p);
    }
    return leveled;
  }

  /** Distribue des EVs */
  distributeEV(key, amount) {
    for (const p of this.alive()) p.gainEV(key, amount);
  }

  toJSON() { return this.members.map(p => p.toJSON()); }
  static fromJSON(arr) { return new Team((arr ?? []).map(o => Pokemon.fromJSON(o))); }
}
