import { computeDamage } from '../systems/Combat.js';

export class Projectile {
  constructor({ x, y, vx, vy, owner, move, isFromEnemy }) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.owner = owner;
    this.move = move;
    this.isFromEnemy = isFromEnemy;
    this.life = 1.5; // sec
    this.dead = false;
  }

  update(dt, scene) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    if (this.x < -8 || this.x > 488 || this.y < -8 || this.y > 328) { this.dead = true; return; }

    // Collisions
    const targets = this.isFromEnemy ? scene.allies : scene.enemies;
    for (const t of targets) {
      if (t.isDead()) continue;
      const d = Math.hypot(t.x - this.x, t.y - this.y);
      if (d < t.size / 2) {
        const move = { ...this.move, type: this.owner.poke.types[0] };
        const { dmg, eff } = computeDamage({
          attacker: this.owner.poke,
          defender: t.poke,
          move,
          rng: Math.random,
        });
        // Bonus globaux (objets)
        const dmgFinal = Math.floor(dmg * (scene.game.state.dmgMul ?? 1) * (this.isFromEnemy ? 1 : (scene.game.state.atkMul ?? 1)));
        t.hit(dmgFinal, this.owner, scene);
        if (eff > 1) scene.spawnFloatingText(t.x, t.y - 22, 'C\'est super efficace !', '#ffeb3b');
        else if (eff < 1 && eff > 0) scene.spawnFloatingText(t.x, t.y - 22, 'Pas très efficace…', '#bbb');
        else if (eff === 0) scene.spawnFloatingText(t.x, t.y - 22, 'Sans effet', '#bbb');
        this.dead = true;
        return;
      }
    }
  }

  render(ctx) {
    ctx.fillStyle = this.move.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fill();
    // glow
    ctx.fillStyle = this.move.color + '66';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}
