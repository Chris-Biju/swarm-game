import { SPAWN, WORLD } from '../config.js';
import {
  spawnInterval,
  difficulty,
  chooseEnemyType,
  spawnPoint,
  randomEdge,
  waveNumber,
} from './waves.js';
import Enemy from '../entities/Enemy.js';

export default class Spawner {
  constructor(scene) {
    this.scene = scene;
    this.startTime = scene.time.now;
    this.lastSpawn = 0;
    this.wave = 1;
    this.enabled = true;
  }

  get elapsed() {
    return (this.scene.time.now - this.startTime) / 1000;
  }

  update(time, delta) {
    if (!this.enabled) return;

    const elapsed = this.elapsed;
    const wave = waveNumber(elapsed);
    if (wave !== this.wave) {
      this.wave = wave;
      this.scene.events.emit('wave', wave);
    }

    const interval = spawnInterval(elapsed);
    if (time - this.lastSpawn < interval) return;

    this.lastSpawn = time;
    if (this.scene.enemies.countActive(true) < SPAWN.maxEnemies) {
      this.spawnOne(elapsed);
    }
  }

  spawnOne(elapsed) {
    const edge = randomEdge();
    const point = spawnPoint(edge, WORLD.width, WORLD.height, SPAWN.margin);
    const type = chooseEnemyType(elapsed, Math.random());

    const enemy = new Enemy(this.scene, point.x, point.y, type);
    enemy.scaleTo(difficulty(elapsed));
    this.scene.enemies.add(enemy);

    const warnX = Math.min(WORLD.width - 18, Math.max(18, point.x));
    const warnY = Math.min(WORLD.height - 18, Math.max(18, point.y));
    this.scene.juice.edgeWarn(warnX, warnY, enemy.def.color);
  }
}
