import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  spawnPoint,
  spawnInterval,
  difficulty,
  chooseEnemyType,
  waveNumber,
} from '../src/systems/waves.js';
import { SPAWN } from '../src/config.js';

test('spawnPoint places enemies just outside each arena edge', () => {
  const W = 1280;
  const H = 720;
  const M = 60;
  const rng = () => 0.5;

  assert.deepEqual(spawnPoint('top', W, H, M, rng), { x: 640, y: -60 });
  assert.deepEqual(spawnPoint('bottom', W, H, M, rng), { x: 640, y: 780 });
  assert.deepEqual(spawnPoint('left', W, H, M, rng), { x: -60, y: 360 });
  assert.deepEqual(spawnPoint('right', W, H, M, rng), { x: 1340, y: 360 });
});

test('spawnInterval ramps down over time and never drops below the floor', () => {
  assert.equal(spawnInterval(0), SPAWN.baseInterval);
  assert.ok(spawnInterval(30) < spawnInterval(0));
  assert.ok(spawnInterval(60) < spawnInterval(30));
  assert.equal(spawnInterval(10_000), SPAWN.minInterval);
});

test('difficulty multipliers start at 1 and climb with elapsed time', () => {
  const early = difficulty(0);
  assert.equal(early.hp, 1);
  assert.equal(early.speed, 1);
  assert.equal(early.damage, 1);

  const late = difficulty(120);
  assert.ok(late.hp > early.hp);
  assert.ok(late.speed > early.speed);
  assert.ok(late.damage > early.damage);
});

test('chooseEnemyType introduces tougher enemies as time passes', () => {
  assert.equal(chooseEnemyType(0, 0.99), 'grunt');

  const earlyRolls = [0.1, 0.5, 0.99].map((r) => chooseEnemyType(12, r));
  assert.ok(earlyRolls.includes('grunt'));
  assert.ok(earlyRolls.includes('swift'));

  const lateRolls = [0.1, 0.5, 0.99].map((r) => chooseEnemyType(60, r));
  assert.ok(lateRolls.includes('brute'));
});

test('waveNumber counts waves from one', () => {
  assert.equal(waveNumber(0, 30), 1);
  assert.equal(waveNumber(29.9, 30), 1);
  assert.equal(waveNumber(30, 30), 2);
  assert.equal(waveNumber(95, 30), 4);
});
