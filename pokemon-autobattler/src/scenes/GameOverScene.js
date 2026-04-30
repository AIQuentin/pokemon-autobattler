import { SCENES } from '../core/SceneManager.js';
import { getZone } from '../data/zones.js';

export class GameOverScene {
  constructor(game) { this.game = game; }

  enter() {
    this.t = 0;
    // Effacer la save (run terminé)
    this.game.storage.clear();
  }

  update(dt) {
    this.t += dt;
    if (this.t > 1 && (this.game.input.wasPressed('Enter') || this.game.input.wasPressed(' '))) {
      this.game.scenes.switchTo(SCENES.MENU);
    }
  }

  render(ctx) {
    ctx.fillStyle = '#1a0606';
    ctx.fillRect(0, 0, 480, 320);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', 240, 130);

    const zone = getZone(this.game.state.currentZone);
    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    if (zone) ctx.fillText(`Zone : ${zone.name}`, 240, 165);
    ctx.fillText(`Vague atteinte : ${(this.game.state.currentWaveNum ?? 0) + 1}`, 240, 185);
    ctx.fillText(`Pokémon recrutés : ${(this.game.state.team || []).length}`, 240, 205);

    if (this.t > 1) {
      const blink = Math.floor(this.t * 2) % 2 === 0;
      if (blink) {
        ctx.fillStyle = '#ffeb3b';
        ctx.fillText('Entrée pour revenir au menu', 240, 260);
      }
    }
  }
}
