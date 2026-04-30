import { Game } from './core/Game.js';

const canvas = document.getElementById('game');
const hud = document.getElementById('hud');
const game = new Game(canvas, hud);
game.start();

// Debug global (utile au dev)
window.__game = game;
