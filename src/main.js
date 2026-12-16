import Phaser from 'phaser';
import { WORLD } from './config.js';
import GameScene from './scenes/GameScene.js';
import UpgradeScene from './scenes/UpgradeScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: WORLD.width,
  height: WORLD.height,
  backgroundColor: '#070a12',
  // All audio is custom WebAudio in Juice; this stops Phaser creating its own
  // AudioContext before a user gesture.
  audio: { noAudio: true },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [GameScene, UpgradeScene],
};

const game = new Phaser.Game(config);
window.__game = game;
