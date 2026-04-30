import { SCENES } from '../core/SceneManager.js';
import { Pokemon } from '../systems/Pokemon.js';
import { getPokemon } from '../data/pokemons.js';
import { pickEncounter, getZone } from '../data/zones.js';
import { ITEMS, getItem } from '../data/items.js';
import { STAT_KEYS } from '../systems/Stats.js';

/**
 * Écran de choix entre deux vagues.
 * Propose 3 options aléatoires parmi : recrutement, soins, EVs, item, boost HP max.
 */
export class ChoiceScene {
  constructor(game) { this.game = game; }

  enter(payload = {}) {
    this.comeBackTo = payload.comeBackTo || SCENES.ARENA;
    this.waveNum = payload.waveNum ?? this.game.state.currentWaveNum ?? 0;
    this.zone = getZone(this.game.state.currentZone);
    this.choices = this._buildChoices();
    this.hover = 0;
  }

  exit() {}

  _buildChoices() {
    const out = [];
    const team = (this.game.state.team || []).map(p => (p instanceof Pokemon) ? p : Pokemon.fromJSON(p));
    const inv  = this.game.state.inventory || [];

    if (team.length < 6) {
      const enc = pickEncounter(this.zone);
      const data = getPokemon(enc.speciesId);
      out.push({
        kind: 'recruit',
        title: `Recruter ${data.name}`,
        desc: `Niveau ${enc.level} · ${data.types.join('/')}`,
        speciesId: enc.speciesId,
        level: enc.level,
        color: '#42a5f5',
      });
    }

    out.push({
      kind: 'heal',
      title: 'Centre Pokémon',
      desc: 'Soigne toute l\'équipe et le dresseur',
      color: '#66bb6a',
    });

    if (team.length > 0) {
      const target = team[Math.floor(Math.random() * team.length)];
      const stat = STAT_KEYS[Math.floor(Math.random() * STAT_KEYS.length)];
      const labels = { hp: 'PV', atk: 'Atk', def: 'Déf', spe: 'Vit' };
      out.push({
        kind: 'ev',
        title: `Boost ${labels[stat]}`,
        desc: `+40 EV ${labels[stat]} pour ${target.name}`,
        targetName: target.name,
        stat,
        amount: 40,
        color: '#ffeb3b',
      });
    }

    const owned = new Set(inv);
    const available = ITEMS.filter(it => !owned.has(it.id));
    if (available.length > 0) {
      const item = available[Math.floor(Math.random() * available.length)];
      out.push({
        kind: 'item',
        title: item.name,
        desc: item.description,
        itemId: item.id,
        color: '#ab47bc',
      });
    }

    out.push({
      kind: 'hpmax',
      title: '+20 PV max',
      desc: 'Augmente vos PV max et soigne',
      color: '#ef5350',
    });

    out.sort(() => Math.random() - 0.5);
    return out.slice(0, 3);
  }

  _applyChoice(c) {
    const state = this.game.state;
    state.team = state.team || [];
    state.inventory = state.inventory || [];

    switch (c.kind) {
      case 'recruit': {
        const poke = Pokemon.create(c.speciesId, { level: c.level });
        state.team.push(poke.toJSON());
        break;
      }
      case 'heal': {
        state.team = state.team.map(p => {
          const po = (p instanceof Pokemon) ? p : Pokemon.fromJSON(p);
          po.fullHeal();
          return po.toJSON();
        });
        state.playerHp = state.playerHpMax || 100;
        break;
      }
      case 'ev': {
        state.team = state.team.map(p => {
          const po = (p instanceof Pokemon) ? p : Pokemon.fromJSON(p);
          if (po.name === c.targetName) po.gainEV(c.stat, c.amount);
          return po.toJSON();
        });
        break;
      }
      case 'item': {
        state.inventory.push(c.itemId);
        const item = getItem(c.itemId);
        if (item && item.apply) item.apply(state);
        break;
      }
      case 'hpmax': {
        state.playerHpMax = (state.playerHpMax || 100) + 20;
        state.playerHp = state.playerHpMax;
        break;
      }
    }
    this.game.storage.save(state);
  }

  update(dt) {
    const i = this.game.input;
    if (i.wasPressed('ArrowLeft') || i.wasPressed('q')) this.hover = (this.hover - 1 + this.choices.length) % this.choices.length;
    if (i.wasPressed('ArrowRight') || i.wasPressed('d')) this.hover = (this.hover + 1) % this.choices.length;
    if (i.wasPressed('Enter') || i.wasPressed(' ')) {
      this._applyChoice(this.choices[this.hover]);
      this.game.scenes.switchTo(this.comeBackTo, { waveNum: this.waveNum });
    }

    const m = i.mouse;
    if (m && m.justClicked) {
      this.choices.forEach((c, idx) => {
        const x = 60 + idx * 130;
        const y = 90;
        if (m.x >= x && m.x <= x + 120 && m.y >= y && m.y <= y + 160) {
          this.hover = idx;
          this._applyChoice(c);
          this.game.scenes.switchTo(this.comeBackTo, { waveNum: this.waveNum });
        }
      });
    }
  }

  render(ctx) {
    ctx.fillStyle = '#0e0e16';
    ctx.fillRect(0, 0, 480, 320);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Choisis ta récompense', 240, 40);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText(`Vague ${this.waveNum} terminée · ${this.zone.name}`, 240, 60);

    this.choices.forEach((c, idx) => {
      const x = 60 + idx * 130;
      const y = 90;
      const selected = idx === this.hover;
      ctx.fillStyle = selected ? '#1f1f2e' : '#16161f';
      ctx.fillRect(x, y, 120, 160);
      ctx.strokeStyle = selected ? c.color : '#444';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.strokeRect(x, y, 120, 160);

      ctx.fillStyle = c.color;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      this._wrap(ctx, c.title, x + 60, y + 30, 110, 14);

      ctx.fillStyle = '#ddd';
      ctx.font = '9px monospace';
      this._wrap(ctx, c.desc, x + 60, y + 80, 110, 12);
    });

    ctx.lineWidth = 1;
    ctx.fillStyle = '#888';
    ctx.font = '9px monospace';
    ctx.fillText('← → pour choisir · Entrée pour valider', 240, 290);
  }

  _wrap(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, yy);
        line = w;
        yy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }
}
