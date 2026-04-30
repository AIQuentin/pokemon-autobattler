import { SCENES } from '../core/SceneManager.js';
import { PokemonEntity } from '../entities/PokemonEntity.js';
import { Projectile } from '../entities/Projectile.js';
import { FloatingText } from '../entities/FloatingText.js';
import { WaveSpawner } from '../systems/WaveSpawner.js';
import { Pokemon } from '../systems/Pokemon.js';
import { Team } from '../systems/Team.js';
import { getZone } from '../data/zones.js';
import { getBoss } from '../data/gymLeaders.js';
import { xpReward, evReward } from '../systems/Combat.js';
import { getPokemon } from '../data/pokemons.js';
import { moveFor } from '../data/moves.js';

/**
 * Scène principale du jeu : exploration + combat auto-battler combinés.
 * Le joueur se déplace, ses Pokémon le suivent et combattent automatiquement.
 * Vagues d'ennemis -> choix entre vagues -> boss -> zone suivante.
 */
export class ArenaScene {
  constructor(game) { this.game = game; }

  enter(payload = {}) {
    const zoneIdx = this.game.state.currentZone;
    this.zone = getZone(zoneIdx);
    if (!this.zone) {
      // Aucune zone -> victoire totale
      this.game.scenes.switchTo(SCENES.VICTORY);
      return;
    }

    this.player = { x: 240, y: 160, hp: 100, hpMax: 100, speed: 95, damageCD: 0 };
    if (this.game.state.playerHp != null) {
      this.player.hpMax = this.game.state.playerHpMax || 100;
      this.player.hp = this.game.state.playerHp;
    }

    this.allies     = [];
    this.enemies    = [];
    this.projectiles= [];
    this.floats     = [];

    // Créer les entités alliées depuis l'équipe sauvegardée
    for (const p of (this.game.state.team || [])) {
      const poke = (p instanceof Pokemon) ? p : Pokemon.fromJSON(p);
      poke.fullHeal();
      this.allies.push(new PokemonEntity(poke, { x: this.player.x, y: this.player.y, isEnemy: false }));
    }

    // Si pas d'équipe : starter aléatoire
    if (this.allies.length === 0) {
      const starters = [1, 4, 7, 25];
      const id = starters[Math.floor(Math.random() * starters.length)];
      const starter = Pokemon.create(id, { level: 5 });
      this.allies.push(new PokemonEntity(starter, { x: this.player.x, y: this.player.y, isEnemy: false }));
    }

    this.spawner = new WaveSpawner(this);
    this.waveNum = payload.waveNum ?? 0;
    this.bossMode = false;
    this.bossPending = false;
    this.transitionTimer = 0;
    this.zoneIntroTimer = 2.0;

    this._heal_between_waves_if_item();

    this.spawner.startWave(this.zone, this.waveNum);
  }

  exit() {
    // Sauvegarde HP joueur
    this.game.state.playerHp = this.player.hp;
    this.game.state.playerHpMax = this.player.hpMax;
    this.game.state.team = this.allies.map(a => a.poke.toJSON());
  }

  // ----- Hooks combat -----
  spawnProjectile(args) { this.projectiles.push(new Projectile(args)); }
  spawnFloatingText(x, y, text, color) { this.floats.push(new FloatingText(x, y, text, color)); }

  damagePlayer(amount) {
    if (this.player.damageCD > 0) return;
    this.player.hp = Math.max(0, this.player.hp - amount);
    this.player.damageCD = 0.5;
    this.spawnFloatingText(this.player.x, this.player.y - 16, `-${amount.toFixed(0)}`, '#ff5252');
    if (this.player.hp <= 0) {
      this.game.state.playerHp = 0;
      this.game.scenes.switchTo(SCENES.GAME_OVER);
    }
  }

  onEnemyDefeated(enemyEnt) {
    const xp = xpReward(enemyEnt.poke);
    const ev = evReward(enemyEnt.poke);
    const evMul = this.game.state.evMul ?? 1;
    // Construire un objet Team temporaire pour réutiliser distributeXP
    const aliveAllies = this.allies.filter(a => !a.isDead()).map(a => a.poke);
    const tmpTeam = new Team(aliveAllies);
    const leveled = tmpTeam.distributeXP(xp);
    tmpTeam.distributeEV(ev.key, ev.amount * evMul);
    this.spawnFloatingText(enemyEnt.x, enemyEnt.y - 28, `+${xp} XP`, '#9aff9a');
    for (const p of leveled) {
      this.spawnFloatingText(this.player.x, this.player.y - 30, `${p.name} N.${p.level} !`, '#ffeb3b');
      // Évolution auto par niveau
      if (p.tryEvolve()) {
        this.spawnFloatingText(this.player.x, this.player.y - 44, `${p.name} a évolué !`, '#fff59d');
        const ent = this.allies.find(a => a.poke === p);
        if (ent) {
          ent.poke = p;
          ent.move = moveFor(p.types);
          // Recharger sprite avec nouvel id
          import('../data/sprites.js').then(({ loadSprite }) => {
            ent.sprite = loadSprite(p.speciesId, { shiny: p.shiny });
          });
        }
      }
    }
  }

  onAllyFainted(allyEnt) {
    this.spawnFloatingText(allyEnt.x, allyEnt.y - 22, `${allyEnt.poke.name} K.O.`, '#ef5252');
  }

  _heal_between_waves_if_item() {
    if (this.game.state.healBetweenWaves) {
      this.allies.forEach(a => a.poke.fullHeal());
      this.player.hp = this.player.hpMax;
    }
  }

  // ----- Update -----
  update(dt) {
    // Intro de zone
    if (this.zoneIntroTimer > 0) {
      this.zoneIntroTimer -= dt;
      return;
    }
    if (this.player.damageCD > 0) this.player.damageCD -= dt;

    // Tick objets passifs
    for (const itemId of (this.game.state.inventory || [])) {
      const item = (this.game.state.itemsCatalog || {})[itemId];
      // Items sont gérés par ChoiceScene qui applique apply() au pickup
    }

    // Déplacement joueur
    const i = this.game.input;
    let dx = 0, dy = 0;
    if (i.isDown('ArrowLeft')  || i.isDown('q')) dx -= 1;
    if (i.isDown('ArrowRight') || i.isDown('d')) dx += 1;
    if (i.isDown('ArrowUp')    || i.isDown('z')) dy -= 1;
    if (i.isDown('ArrowDown')  || i.isDown('s')) dy += 1;
    const len = Math.hypot(dx, dy) || 1;
    this.player.x += (dx / len) * this.player.speed * dt;
    this.player.y += (dy / len) * this.player.speed * dt;
    this.player.x = Math.max(12, Math.min(468, this.player.x));
    this.player.y = Math.max(12, Math.min(308, this.player.y));

    if (i.wasPressed('Escape')) {
      this.game.storage.save(this.serializeState());
      this.game.scenes.switchTo(SCENES.MENU);
      return;
    }

    // Spawner
    this.spawner.update(dt);

    // Cibles
    for (const a of this.allies) a.pickTarget(this.enemies);
    for (const e of this.enemies) e.pickTarget(this.allies);

    // Update entités
    for (const a of this.allies) if (!a.isDead()) a.update(dt, this);
    for (const e of this.enemies) if (!e.isDead()) e.update(dt, this);
    for (const p of this.projectiles) p.update(dt, this);
    for (const t of this.floats) t.update(dt);

    // Cleanup
    this.projectiles = this.projectiles.filter(p => !p.dead);
    this.floats = this.floats.filter(t => !t.dead);

    // Wipe team check
    if (this.allies.every(a => a.isDead())) {
      this.game.scenes.switchTo(SCENES.GAME_OVER);
      return;
    }

    // Vague terminée ?
    if (this.spawner.isFinished() && !this.transitionTimer) {
      // Reset enemies cleared
      this.enemies = [];
      this.waveNum++;
      this.transitionTimer = 0.5;
    }

    if (this.transitionTimer > 0) {
      this.transitionTimer -= dt;
      if (this.transitionTimer <= 0) {
        // Si vague suivante = boss
        if (this.waveNum >= this.zone.waves) {
          // Lancer boss
          this.game.state.playerHp = this.player.hp;
          this.game.state.playerHpMax = this.player.hpMax;
          this.game.state.team = this.allies.map(a => a.poke.toJSON());
          this.game.scenes.switchTo(SCENES.BOSS, { bossKey: this.zone.boss });
        } else {
          // Choix entre les vagues
          this.game.state.playerHp = this.player.hp;
          this.game.state.playerHpMax = this.player.hpMax;
          this.game.state.team = this.allies.map(a => a.poke.toJSON());
          this.game.state.currentWaveNum = this.waveNum;
          this.game.scenes.switchTo(SCENES.CHOICE, {
            comeBackTo: SCENES.ARENA,
            waveNum: this.waveNum,
          });
        }
      }
    }
  }

  serializeState() {
    return {
      ...this.game.state,
      playerHp: this.player.hp,
      playerHpMax: this.player.hpMax,
      team: this.allies.map(a => a.poke.toJSON()),
    };
  }

  // ----- Render -----
  render(ctx) {
    const z = this.zone;
    // Sol
    ctx.fillStyle = z.palette.ground;
    ctx.fillRect(0, 0, 480, 320);
    ctx.fillStyle = z.palette.shade;
    for (let y = 0; y < 320; y += 16) {
      for (let x = 0; x < 480; x += 16) {
        if ((x + y) % 32 === 0) ctx.fillRect(x, y, 8, 8);
      }
    }

    // Entités triées par y pour effet 2.5D
    const all = [
      ...this.allies.filter(a => !a.isDead()),
      ...this.enemies.filter(e => !e.isDead()),
    ].sort((a, b) => a.y - b.y);
    for (const e of all) e.render(ctx);

    // Joueur
    this._renderPlayer(ctx);

    // Projectiles
    for (const p of this.projectiles) p.render(ctx);

    // Floating texts
    for (const t of this.floats) t.render(ctx);

    // HUD
    this._renderHUD(ctx);

    // Intro de zone
    if (this.zoneIntroTimer > 0) {
      const a = Math.min(1, this.zoneIntroTimer * 2);
      ctx.fillStyle = `rgba(0,0,0,${0.6 * a})`;
      ctx.fillRect(0, 0, 480, 320);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(z.name, 240, 150);
      ctx.font = '12px monospace';
      ctx.fillText(`Vague ${this.waveNum + 1} / ${z.waves}`, 240, 175);
    }
  }

  _renderPlayer(ctx) {
    // Personnage = dresseur (placeholder pixel)
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(this.player.x, this.player.y + 8, 7, 3, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#ef5350'; // casquette
    ctx.fillRect(this.player.x - 5, this.player.y - 9, 10, 3);
    ctx.fillStyle = '#ffe0b2'; // tête
    ctx.fillRect(this.player.x - 4, this.player.y - 6, 8, 4);
    ctx.fillStyle = '#1976d2'; // corps
    ctx.fillRect(this.player.x - 5, this.player.y - 2, 10, 7);
    ctx.fillStyle = '#212121'; // jambes
    ctx.fillRect(this.player.x - 4, this.player.y + 4, 3, 4);
    ctx.fillRect(this.player.x + 1, this.player.y + 4, 3, 4);
  }

  _renderHUD(ctx) {
    // Top bar
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, 480, 22);
    ctx.fillStyle = '#fff';
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${this.zone.name}  ·  Vague ${this.waveNum + 1}/${this.zone.waves}`, 6, 14);

    // HP joueur
    const hpRatio = Math.max(0, this.player.hp / this.player.hpMax);
    ctx.fillStyle = '#000';
    ctx.fillRect(370, 6, 100, 10);
    ctx.fillStyle = hpRatio > 0.5 ? '#66bb6a' : hpRatio > 0.25 ? '#ffeb3b' : '#ef5252';
    ctx.fillRect(370, 6, 100 * hpRatio, 10);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(370, 6, 100, 10);
    ctx.fillStyle = '#fff';
    ctx.font = '8px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(this.player.hp)}/${this.player.hpMax}`, 468, 14);

    // Compteur ennemis restants
    const remaining = this.spawner.enemiesToSpawn + this.enemies.filter(e => !e.isDead()).length;
    ctx.textAlign = 'left';
    ctx.font = '9px monospace';
    ctx.fillText(`Ennemis : ${remaining}`, 6, 308);
    ctx.fillText(`Équipe : ${this.allies.filter(a=>!a.isDead()).length}/${this.allies.length}`, 6, 318);

    // Bottom bar : équipe (mini barres HP)
    const sx = 110;
    this.allies.forEach((a, i) => {
      const x = sx + i * 60;
      const ratio = a.isDead() ? 0 : a.poke.hp / a.poke.stats.hp;
      ctx.fillStyle = '#222';
      ctx.fillRect(x, 304, 56, 14);
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 1, 313, 54, 4);
      ctx.fillStyle = ratio > 0.5 ? '#66bb6a' : ratio > 0.25 ? '#ffeb3b' : '#ef5252';
      ctx.fillRect(x + 1, 313, 54 * ratio, 4);
      ctx.fillStyle = '#fff';
      ctx.font = '8px monospace';
      ctx.textAlign = 'left';
      const name = a.poke.shiny ? '★' + a.poke.name : a.poke.name;
      ctx.fillText(name.slice(0, 9), x + 2, 311);
      ctx.textAlign = 'right';
      ctx.fillText(`N.${a.poke.level}`, x + 55, 311);
    });
  }
}
