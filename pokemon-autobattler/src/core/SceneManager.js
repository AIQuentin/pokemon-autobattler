export const SCENES = Object.freeze({
  MENU: 'MENU',
  ARENA: 'ARENA',
  CHOICE: 'CHOICE',
  BOSS: 'BOSS',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
});

export class SceneManager {
  constructor(game) {
    this.game = game;
    this._scenes = new Map();
    this.current = null;
    this.currentName = null;
  }

  register(name, scene) {
    this._scenes.set(name, scene);
  }

  switchTo(name, payload = {}) {
    if (!this._scenes.has(name)) {
      console.warn(`Scène inconnue: ${name}`);
      return;
    }
    this.current?.exit?.();
    this.current = this._scenes.get(name);
    this.currentName = name;
    this.current.enter?.(payload);
  }
}
