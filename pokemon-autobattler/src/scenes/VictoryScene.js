import { SCENES } from '../core/SceneManager.js';

/**
 * Écran de victoire finale (Red vaincu).
 */
export class VictoryScene {
  constructor(game) { this.game = game; }

  enter() {
    this.t = 0;
    this.confetti = [];
    for (let i = 0; i < 80; i++) {
      this.confetti.push({
        x: Math.random() * 480,
        y: -Math.random() * 320,
        vy: 30 + Math.random() * 60,
        vx: (Math.random() - 0.5) * 30,
        color: ['#ef5350', '#ffeb3b', '#42a5f5', '#66bb6a', '#ab47bc'][Math.floor(Math.random() * 5)],
        size: 2 + Math.random() * 3,
      });
    }
  }

  exit() {}

  update(dt) {
    this.t += dt;
    for (const c of this.confetti) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.y > 330) { c.y = -10; c.x = Math.random() * 480; }
    }
    const i = this.game.input;
    if (this.t > 2 && (i.wasPressed('Enter') || i.wasPressed(' ') || i.wasPressed('Escape'))) {
      this.game.storage.clear();
      this.game.state = {
        team: [],
        inventory: [],
        currentZone: 0,
        currentWaveNum: 0,
        playerHp: 100,
        playerHpMax: 100,
      };
      this.game.scenes.switchTo(SCENES.MENU);
    }
  }

  render(ctx) {
    ctx.fillStyle = '#0e0e16';
    ctx.fillRect(0, 0, 480, 320);

    for (const c of this.confetti) {
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x, c.y, c.size, c.size);
    }

    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CHAMPION !', 240, 120);

    ctx.fillStyle = '#fff';
    ctx.font = '13px monospace';
    ctx.fillText('Tu as vaincu Red', 240, 155);
    ctx.fillText('et conquis tout Kanto !', 240, 175);

    ctx.fillStyle = '#aaa';
    ctx.font = '11px monospace';
    ctx.fillText(`Équipe finale : ${(this.game.state.team || []).length} Pokémon`, 240, 215);
    ctx.fillText(`Objets collectés : ${(this.game.state.inventory || []).length}`, 240, 232);

    if (this.t > 2) {
      const blink = Math.floor(this.t * 2) % 2 === 0;
      if (blink) {
        ctx.fillStyle = '#ffeb3b';
        ctx.font = '11px monospace';
        ctx.fillText('Appuie sur Entrée pour rejouer', 240, 280);
      }
    }
  }
}
