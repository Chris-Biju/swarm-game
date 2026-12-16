import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildShot, fireIntervalMs } from '../src/systems/weapons.js';

const baseStats = {
  projectiles: 1,
  spread: 0.06,
  bulletDamage: 12,
  bulletSpeed: 760,
  pierce: 0,
  bulletRadius: 5,
  fireInterval: 260,
};

test('a single projectile fires straight down the aim angle', () => {
  const shots = buildShot(baseStats, 0);

  assert.equal(shots.length, 1);
  assert.equal(shots[0].angle, 0);
  assert.equal(shots[0].damage, 12);
  assert.equal(shots[0].speed, 760);
});

test('multiple projectiles fan out symmetrically around the aim angle', () => {
  const stats = { ...baseStats, projectiles: 3, pierce: 1 };

  const shots = buildShot(stats, 1.0);

  assert.equal(shots.length, 3);
  assert.ok(Math.abs(shots[0].angle - (1.0 - 0.06)) < 1e-9);
  assert.ok(Math.abs(shots[1].angle - 1.0) < 1e-9);
  assert.ok(Math.abs(shots[2].angle - (1.0 + 0.06)) < 1e-9);
  assert.equal(shots[0].pierce, 1);
});

test('fireIntervalMs returns the stat in milliseconds', () => {
  assert.equal(fireIntervalMs(baseStats), 260);
});
