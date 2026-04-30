import { SCENES } from '../core/SceneManager.js';
import { Pokemon } from '../systems/Pokemon.js';
import { PokemonEntity } from '../entities/PokemonEntity.js';
import { Projectile } from '../entities/Projectile.js';
import { FloatingText } from '../entities/FloatingText.js';
import { getBoss } from '../data/gymLeaders.js';
import { getZone } from '../data/zones.js';
import { Team } from '../systems/Team.js';
import { xpReward, evReward } from '../systems/Combat.js';
import { getPokemon } from '../data/pokemons.js';
import { moveFor } from '../data/moves.js';

/**
 * Combat de boss : équipe vs équipe du champion / Red.
 * Tous les Pokémon du boss apparaissent en même temps.
 */
export class BossScene {
  constructor(game) { this.game = game; }

  enter(payload = {}) {
    const zone = getZone(this.game.state.currentZone);
    this.zone = zone;
    this.bossKey = payload.bossKey || zone.boss;
    this.boss = getBoss(this.bossKey);

    this.player = { x: 240, y: 220, hp: this.game.state.playerHp ?? 100, hpMax: this.game.state.playerHpMax ?? 100, speed: 95, damageCD: 0 };
    this.allies = [];
    this.enemies = [];
    this.projectiles = [];
    this.floats = [];

    for (const p of (this.game.state.team || [])) {
      const poke = (p instanceof Pokemon) ? p : Pokemon.fromJSON(p);
      poke.fullHeal();
      this.allies.push(new PokemonEntity(poke, { x: this.player.x, y: this.player.y, isEnemy: false }));
    }

    // Boss team
    this.boss.team.forEach((cfg, i) => {
      const data = getPokemon(cfg.speciesId);
      const poke = Pokemon.create(cfg.speciesId, { level: cfg.level, shiny: cfg.shiny ?? false });
      poke.yield = data?.yield ?? 'hp';
      const x = 80 + (i % 3) * 140;
      const y = 60 + Math.floor(i / 3) * 60;
      this.enemies.push(new PokemonEntity(poke, { x, y, isEnemy: true }));
    });

    this.introTimer = 2.5;
    this.victory = false;
    this.victoryTimer = 0;
  }

  exit() {
    this.game.state.playerHp = this.player.hp;
    this.game.state.playerHpMax = this.player.hpMax;
    this.game.state.team = this.allies.map(a => a.poke.toJSON());
  }

  spawnProjectile(args) { this.projectiles.push(new Projectile(args)); }
  spawnFloatingText(x, y, t, c) { this.floats.push(new FloatingText(x, y, t, c)); }
  damagePlayer(amt) {
    if (this.player.damageCD > 0) return;
    this.player.hp = Math.max(0, this.player.hp - amt);
    this.player.damageCD = 0.5;
    this.spawnFloatingText(this.player.x, this.player.y - 16, `-${amt.toFixed(0)}`, '#ff5252');
    if (this.player.hp <= 0) this.game.scenes.switchTo(SCENES.GAME_OVER);
  }

  onEnemyDefeated(enemyEnt) {
    const xp = xpReward(enemyEnt.poke);
    const ev = evReward(enemyEnt.poke);
    const aliveAllies = this.allies.filter(a => !a.isDead()).map(a => a.poke);
    const tmpTeam = new Team(aliveAllies);
    const leveled = tmpTeam.distributeXP(xp * 1.5);
    tmpTeam.distributeEV(ev.key, ev.amount * 2);
    for (const p of leveled) {
      this.spawnFloatingText(this.player.x, this.player.y - 30, `${p.name} N.${p.level} !`, '#ffeb3b');
      if (p.tryEvolve()) {
        const ent = this.allies.find(a => a.poke === p);
        if (ent) {
          ent.move = moveFor(p.types);
          import('../data/sprites.js').then(({ loadSprite }) => {
            ent.sprite = loadSprite(p.speciesId, { shiny: p.shiny });
          });
        }
        this.spawnFloatingText(this.player.x, this.player.y - 44, `${p.name} a évolué !`, '#fff59d');
      }
    }
  }
  onAllyFainted(a) {
    this.spawnFloatingText(a.x, a.y - 22, `${a.poke.name} K.O.`, '#ef5252');
  }

  update(dt) {
    if (this.introTimer > 0) { this.introTimer -= dt; return; }
    if (this.player.damageCD > 0) this.player.damageCD -= dt;

    if (this.victory) {
      this.victoryTimer += dt;
      if (this.victoryTimer >= 3.5) {
        // Zone suivante
        this.game.state.currentZone++;
        this.game.state.playerHp = this.player.hpMax; // heal full après boss
        this.game.state.playerHpMax = this.player.hpMax;
        this.game.state.team = this.allies.map(a => { a.poke.fullHeal(); return a.poke.toJSON(); });
        this.game.storage.save(this.game.state);

        if (this.bossKey === 'RED') {
          this.game.scenes.switchTo(SCENES.VICTORY);
        } else {
          // Vague reset, prochaine zone
          this.game.state.currentWaveNum = 0;
          this.game.scenes.switchTo(SCENES.ARENA, { waveNum: 0 });
        }
      }
      return;
    }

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
    this.player.y = Math.max(40, Math.min(308, this.player.y));

    for (const a of this.allies) a.pickTarget(this.enemies);
    for (const e of this.enemies) e.pickTarget(this.allies);

    for (const a of this.allies) if (!a.isDead()) a.update(dt, this);
    for (const e of this.enemies) if (!e.isDead()) e.update(dt, this);
    for (const p of this.projectiles) p.update(dt, this);
    for (const t of this.floats) t.update(dt);

    this.projectiles = this.projectiles.filter(p => !p.dead);
    this.floats = this.floats.filter(t => !t.dead);

    if (this.allies.every(a => a.isDead())) {
      this.game.scenes.switchTo(SCENES.GAME_OVER);
      return;
    }
    if (this.enemies.every(e => e.isDead())) {
      this.victory = true;
    }
  }

  render(ctx) {
    // Fond boss
    const c = this.boss.palette.primary;
    ctx.fillStyle = '#0e0e16';
    ctx.fillRect(0, 0, 480, 320);
    // Halo
    const grad = ctx.createRadialGradient(240, 160, 30, 240, 160, 240);
    grad.addColorStop(0, c + '44');
    grad.addColorStop(1, '#0e0e16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 320);

    // Entités
    const all = [
      ...this.allies.filter(a => !a.isDead()),
      ...this.enemies.filter(e => !e.isDead()),
    ].sort((a,b)=>a.y-b.y);
    for (const e of all) e.render(ctx);

    // Joueur
    ctx.fillStyle = '#ef5350';
    ctx.fillRect(this.player.x - 5, this.player.y - 9, 10, 3);
    ctx.fillStyle = '#ffe0b2';
    ctx.fillRect(this.player.x - 4, this.player.y - 6, 8, 4);
    ctx.fillStyle = '#1976d2';
    ctx.fillRect(this.player.x - 5, this.player.y - 2, 10, 7);
    ctx.fillStyle = '#212121';
    ctx.fillRect(this.player.x - 4, this.player.y + 4, 3, 4);
    ctx.fillRect(this.player.x + 1, this.player.y + 4, 3, 4);

    for (const p of this.projectiles) p.render(ctx);
    for (const t of this.floats) t.render(ctx);

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, 480, 22);
    ctx.fillStyle = c;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`⚡ BOSS : ${this.boss.name}`, 6, 14);

    // HP joueur
    const r = this.player.hp / this.player.hpMax;
    ctx.fillStyle = '#000';
    ctx.fillRect(370, 6, 100, 10);
    ctx.fillStyle = r > 0.5 ? '#66bb6a' : r > 0.25 ? '#ffeb3b' : '#ef5252';
    ctx.fillRect(370, 6, 100 * r, 10);

    if (this.introTimer > 0) {
      const a = Math.min(1, this.introTimer / 2.5);
      ctx.fillStyle = `rgba(0,0,0,${0.7 * a})`;
      ctx.fillRect(0, 0, 480, 320);
      ctx.fillStyle = c;
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.boss.name, 240, 150);
      ctx.fillStyle = '#fff';
      ctx.font = '12px monospace';
      ctx.fillText(`Badge ${this.boss.badge}`, 240, 175);
      if (this.bossKey === 'RED') {
        ctx.font = 'bold 11px monospace';
        ctx.fillStyle = '#ffeb3b';
        ctx.fillText('— Combat final —', 240, 200);
      }
    }

    if (this.victory) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, 480, 320);
      ctx.fillStyle = '#ffeb3b';
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VICTOIRE !', 240, 140);
      ctx.fillStyle = '#fff';
      ctx.font = '12px monospace';
      ctx.fillText(`${this.boss.name} est vaincu`, 240, 170);
      ctx.fillText(`Badge ${this.boss.badge} obtenu`, 240, 188);
    }
  }
}
