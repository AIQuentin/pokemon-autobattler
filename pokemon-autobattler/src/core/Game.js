import { SceneManager, SCENES } from './SceneManager.js';
import { Input } from './Input.js';
import { Storage } from './Storage.js';

import { MenuScene } from '../scenes/MenuScene.js';
import { ArenaScene } from '../scenes/ArenaScene.js';
import { BossScene } from '../scenes/BossScene.js';
import { ChoiceScene } from '../scenes/ChoiceScene.js';
import { GameOverScene } from '../scenes/GameOverScene.js';
import { VictoryScene } from '../scenes/VictoryScene.js';
import { ITEMS } from '../data/items.js';

export class Game {
  constructor(canvas, hud) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.hud = hud;

    this.input = new Input(canvas);
    this.storage = new Storage('kanto-survivors-save');
    this.scenes = new SceneManager(this);

    // État global du run
    this.state = {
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

    this._lastTime = 0;
    this._fps = 0;
    this._frames = 0;
    this._fpsTimer = 0;

    // Enregistrement des scènes
    this.scenes.register(SCENES.MENU,      new MenuScene(this));
    this.scenes.register(SCENES.ARENA,     new ArenaScene(this));
    this.scenes.register(SCENES.BOSS,      new BossScene(this));
    this.scenes.register(SCENES.CHOICE,    new ChoiceScene(this));
    this.scenes.register(SCENES.GAME_OVER, new GameOverScene(this));
    this.scenes.register(SCENES.VICTORY,   new VictoryScene(this));
  }

  start() {
    this.scenes.switchTo(SCENES.MENU);
    requestAnimationFrame(this._loop.bind(this));
  }

  _loop(time) {
    const dt = Math.min((time - this._lastTime) / 1000, 0.1); // cap à 100ms
    this._lastTime = time;

    // FPS counter
    this._frames++;
    this._fpsTimer += dt;
    if (this._fpsTimer >= 1) {
      this._fps = this._frames;
      this._frames = 0;
      this._fpsTimer = 0;
    }

    this.update(dt);
    this.render();

    this.input.endFrame();
    requestAnimationFrame(this._loop.bind(this));
  }

  update(dt) {
    this.scenes.current?.update(dt);
  }

  render() {
    const { ctx, canvas } = this;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.scenes.current?.render(ctx);

    // HUD overlay
    this.hud.textContent = `FPS:${this._fps}  Scène:${this.scenes.currentName}`;
  }
}
