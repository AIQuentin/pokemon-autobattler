import { SCENES } from '../core/SceneManager.js';
import { ITEMS } from '../data/items.js';

export class MenuScene {
  constructor(game) { this.game = game; }

  enter() {
    this.options = ['Nouvelle partie', 'Continuer', 'Effacer la sauvegarde'];
    this.selected = 0;
    this.t = 0;
    this.message = '';
  }

  update(dt) {
    this.t += dt;
    const i = this.game.input;
    if (i.wasPressed('ArrowDown') || i.wasPressed('s')) {
      this.selected = (this.selected + 1) % this.options.length;
    }
    if (i.wasPressed('ArrowUp') || i.wasPressed('z')) {
      this.selected = (this.selected - 1 + this.options.length) % this.options.length;
    }
    if (i.wasPressed('Enter') || i.wasPressed(' ')) {
      this._choose();
    }
  }

  _choose() {
    switch (this.selected) {
      case 0:
        this.game.state = {
          team: [],
          inventory: [],
          currentZone: 0,
          currentWaveNum: 0,
          playerHp: 100,
          playerHpMax: 100,
          atkMul: 1,
          dmgMul: 1,
          evMul: 1,
          shinyMul: 1,
          healBetweenWaves: false,
          itemsCatalog: Object.fromEntries(ITEMS.map(it => [it.id, it])),
          seed: Date.now(),
        };
        this.game.scenes.switchTo(SCENES.ARENA, { waveNum: 0 });
        break;
      case 1: {
        const save = this.game.storage.load();
        if (save) {
          this.game.state = {
            ...save,
            itemsCatalog: Object.fromEntries(ITEMS.map(it => [it.id, it])),
          };
          this.game.scenes.switchTo(SCENES.ARENA, { waveNum: save.currentWaveNum ?? 0 });
        } else {
          this.message = 'Aucune sauvegarde trouvée';
        }
        break;
      }
      case 2:
        this.game.storage.clear();
        this.message = 'Sauvegarde effacée';
        break;
    }
  }

  render(ctx) {
    // Titre
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KANTO SURVIVORS', 240, 80);

    ctx.fillStyle = '#9aff9a';
    ctx.font = '12px monospace';
    ctx.fillText('— auto-battler Gen 1 —', 240, 100);

    // Menu
    ctx.font = '16px monospace';
    this.options.forEach((opt, i) => {
      const y = 160 + i * 28;
      const isSelected = i === this.selected;
      ctx.fillStyle = isSelected ? '#ffe066' : '#bbb';
      const prefix = isSelected ? '▶ ' : '  ';
      ctx.fillText(prefix + opt, 240, y);
    });

    if (this.message) {
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '11px monospace';
      ctx.fillText(this.message, 240, 250);
    }

    ctx.fillStyle = '#666';
    ctx.font = '10px monospace';
    ctx.fillText('Z/S ou ↑/↓ pour naviguer · Entrée pour valider', 240, 290);
    ctx.fillText('Déplacement en jeu : ZQSD ou flèches', 240, 305);
  }
}
