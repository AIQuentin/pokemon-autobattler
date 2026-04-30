import { Pokemon } from './Pokemon.js';
import { PokemonEntity } from '../entities/PokemonEntity.js';
import { pickEncounter } from '../data/zones.js';
import { getPokemon } from '../data/pokemons.js';

/**
 * Spawn d'ennemis par vagues, autour du joueur (en dehors de l'écran).
 */
export class WaveSpawner {
  constructor(scene) {
    this.scene = scene;
    this.waveIndex = 0;
    this.enemiesToSpawn = 0;
    this.spawnTimer = 0;
    this.active = false;
  }

  startWave(zone, waveNumber) {
    this.zone = zone;
    this.waveIndex = waveNumber;
    // Plus d'ennemis dans les vagues plus tardives
    this.enemiesToSpawn = 6 + waveNumber * 2;
    this.spawnTimer = 0.6;
    this.active = true;
  }

  isFinished() {
    return !this.active && this.scene.enemies.every(e => e.isDead());
  }

  update(dt) {
    if (!this.active) return;
    if (this.enemiesToSpawn <= 0) {
      if (this.scene.enemies.length === 0 || this.scene.enemies.every(e => e.isDead())) {
        this.active = false;
      }
      return;
    }
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnOne();
      this.spawnTimer = Math.max(0.3, 0.7 - this.waveIndex * 0.05);
    }
  }

  _spawnOne() {
    const { speciesId, level } = pickEncounter(this.zone);
    const data = getPokemon(speciesId);
    const poke = Pokemon.create(speciesId, { level });
    poke.yield = data?.yield ?? 'hp';
    const px = this.scene.player.x, py = this.scene.player.y;
    const angle = Math.random() * Math.PI * 2;
    const dist = 280;
    const x = px + Math.cos(angle) * dist;
    const y = py + Math.sin(angle) * dist;
    this.scene.enemies.push(new PokemonEntity(poke, { x, y, isEnemy: true }));
    this.enemiesToSpawn--;
  }
}
