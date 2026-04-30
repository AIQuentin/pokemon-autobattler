import { loadSprite } from '../data/sprites.js';
import { moveFor } from '../data/moves.js';
import { computeDamage, xpReward, evReward } from '../systems/Combat.js';

/**
 * Entité visible dans l'arène : un Pokémon (allié ou ennemi) qui se déplace
 * et tire des projectiles automatiquement.
 */
export class PokemonEntity {
  constructor(pokemon, { x, y, isEnemy = false, owner = null }) {
    this.poke    = pokemon;
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.isEnemy = isEnemy;
    this.owner   = owner; // référence au joueur (allié) ou null (ennemi)

    this.move    = moveFor(pokemon.types);
    this.cd      = Math.random() * this.move.cooldown;
    this.range   = this.move.range;
    this.target  = null;
    this.hitFlash = 0;

    this.sprite  = loadSprite(pokemon.speciesId, { shiny: pokemon.shiny });
    this.size    = isEnemy ? 28 : 26;
  }

  isDead() { return this.poke.isFainted(); }

  /** Trouve la cible la plus proche dans la liste opposée */
  pickTarget(opponents) {
    let best = null, bestD = Infinity;
    for (const e of opponents) {
      if (e.isDead()) continue;
      const d = (e.x - this.x) ** 2 + (e.y - this.y) ** 2;
      if (d < bestD) { best = e; bestD = d; }
    }
    this.target = best;
    this.targetDist = best ? Math.sqrt(bestD) : Infinity;
  }

  /** Update : déplacement IA + cooldown attaque */
  update(dt, ctxScene) {
    this.hitFlash = Math.max(0, this.hitFlash - dt);

    if (this.isEnemy) this._enemyAI(dt, ctxScene);
    else              this._allyAI(dt, ctxScene);

    // Cooldown
    this.cd -= dt;
    if (this.cd <= 0 && this.target && this.targetDist <= this.range) {
      this._fire(ctxScene);
      this.cd = this.move.cooldown;
    }
  }

  _allyAI(dt, scene) {
    // Suit le joueur en restant à une certaine distance, légère orbite
    const px = scene.player.x, py = scene.player.y;
    const idx = scene.allies.indexOf(this);
    const angle = (performance.now() / 2000) + (idx * (Math.PI * 2 / Math.max(1, scene.allies.length)));
    const dx = px + Math.cos(angle) * 32 - this.x;
    const dy = py + Math.sin(angle) * 32 - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const speed = 60 + this.poke.stats.spe * 0.5;
    this.x += (dx / d) * Math.min(speed * dt, d);
    this.y += (dy / d) * Math.min(speed * dt, d);
  }

  _enemyAI(dt, scene) {
    // Va vers le joueur
    const tx = scene.player.x, ty = scene.player.y;
    const dx = tx - this.x, dy = ty - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const speed = 30 + this.poke.stats.spe * 0.4;
    this.x += (dx / d) * speed * dt;
    this.y += (dy / d) * speed * dt;

    // Contact avec le joueur : dégâts
    if (d < 18) {
      scene.damagePlayer(0.5 + this.poke.level * 0.2);
    }
  }

  _fire(scene) {
    if (!this.target || this.target.isDead()) return;
    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const v = this.move.speed;
    scene.spawnProjectile({
      x: this.x, y: this.y,
      vx: (dx / d) * v, vy: (dy / d) * v,
      owner: this,
      move: this.move,
      isFromEnemy: this.isEnemy,
    });
  }

  hit(damage, fromEntity, scene) {
    const fainted = this.poke.takeDamage(damage);
    this.hitFlash = 0.15;
    scene.spawnFloatingText(this.x, this.y - 14, `-${damage}`, this.isEnemy ? '#ffeb3b' : '#ff5252');
    if (fainted) {
      if (this.isEnemy) {
        scene.onEnemyDefeated(this);
      } else {
        scene.onAllyFainted(this);
      }
    }
  }

  render(ctx) {
    // Ombre
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + this.size/2, this.size/2.5, 4, 0, 0, Math.PI*2);
    ctx.fill();

    // Sprite
    if (this.sprite.complete && this.sprite.naturalWidth) {
      const s = this.size;
      const flip = this.isEnemy; // ennemi face au joueur, allié dos -> ne flip pas
      ctx.save();
      if (this.hitFlash > 0) {
        ctx.filter = 'brightness(2)';
      }
      if (flip) ctx.translate(this.x + s/2, this.y - s/2);
      else      ctx.translate(this.x - s/2, this.y - s/2);
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(this.sprite, 0, 0, s, s);
      ctx.restore();
    } else {
      // Fallback (pas encore chargé) : disque coloré
      ctx.fillStyle = this.isEnemy ? '#ef5350' : '#42a5f5';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size/2, 0, Math.PI*2);
      ctx.fill();
    }

    // Barre de vie
    const w = this.size, h = 3;
    const ratio = Math.max(0, this.poke.hp / this.poke.stats.hp);
    ctx.fillStyle = '#000';
    ctx.fillRect(this.x - w/2, this.y - this.size - 6, w, h);
    ctx.fillStyle = ratio > 0.5 ? '#66bb6a' : ratio > 0.25 ? '#ffeb3b' : '#ef5350';
    ctx.fillRect(this.x - w/2, this.y - this.size - 6, w * ratio, h);

    // Étoile shiny
    if (this.poke.shiny) {
      ctx.fillStyle = '#fff59d';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★', this.x + w/2, this.y - this.size - 8);
    }
  }
}
