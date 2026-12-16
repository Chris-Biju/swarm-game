import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  xpForLevel,
  applyUpgrade,
  upgradeAvailable,
  pickUpgrades,
} from '../src/systems/progression.js';
import { UPGRADES } from '../src/config.js';

test('xpForLevel requires more experience for each new level', () => {
  const l1 = xpForLevel(1);
  const l2 = xpForLevel(2);
  const l3 = xpForLevel(3);

  assert.ok(l1 > 0);
  assert.ok(l2 > l1);
  assert.ok(l3 > l2);
});

test('applyUpgrade adds to a stat without mutating the source', () => {
  const base = { maxHp: 100, pierce: 0 };
  const hp = UPGRADES.find((u) => u.id === 'hp');

  const next = applyUpgrade(base, hp);

  assert.equal(next.maxHp, 125);
  assert.equal(base.maxHp, 100);
});

test('applyUpgrade multiplies a stat and clamps it at the upgrade max', () => {
  const base = { fireInterval: 260, critChance: 0.58 };
  const crit = UPGRADES.find((u) => u.id === 'crit');

  const next = applyUpgrade(base, crit);

  assert.equal(next.critChance, 0.6);
  assert.equal(base.critChance, 0.58);
});

test('applyUpgrade clamps a multiplier upgrade at its minimum', () => {
  const rapid = UPGRADES.find((u) => u.id === 'firerate');

  assert.equal(applyUpgrade({ fireInterval: 80 }, rapid).fireInterval, 70);
  assert.equal(applyUpgrade({ fireInterval: 260 }, rapid).fireInterval, 260 * 0.86);
});

test('upgradeAvailable respects max caps', () => {
  const crit = UPGRADES.find((u) => u.id === 'crit');
  const damage = UPGRADES.find((u) => u.id === 'damage');

  assert.equal(upgradeAvailable({ critChance: 0.55 }, crit), true);
  assert.equal(upgradeAvailable({ critChance: 0.6 }, crit), false);
  assert.equal(upgradeAvailable({ bulletDamage: 12 }, damage), true);
});

test('pickUpgrades returns the requested number of distinct upgrades', () => {
  const seq = [0.1, 0.5, 0.9];
  let i = 0;
  const rng = () => seq[i++ % seq.length];

  const picks = pickUpgrades(UPGRADES, 3, rng);

  assert.equal(picks.length, 3);
  assert.equal(new Set(picks.map((p) => p.id)).size, 3);
});
