import { XP_BASE, XP_GROWTH } from '../config.js';

export function xpForLevel(level) {
  return Math.round(XP_BASE * Math.pow(XP_GROWTH, Math.max(0, level - 1)));
}

export function applyUpgrade(stats, upgrade) {
  const next = { ...stats };
  const current = next[upgrade.stat] ?? 0;

  let value = upgrade.amount;
  if (upgrade.mode === 'mul') value = current * upgrade.amount;
  else if (upgrade.mode === 'add') value = current + upgrade.amount;

  if (typeof upgrade.max === 'number') value = Math.min(value, upgrade.max);
  if (typeof upgrade.min === 'number') value = Math.max(value, upgrade.min);

  next[upgrade.stat] = value;
  return next;
}

export function upgradeAvailable(stats, upgrade) {
  if (typeof upgrade.max !== 'number') return true;
  return stats[upgrade.stat] < upgrade.max;
}

export function pickUpgrades(pool, count, rng = Math.random) {
  const remaining = [...pool];
  const picks = [];

  while (picks.length < count && remaining.length > 0) {
    const total = remaining.reduce((sum, u) => sum + (u.weight ?? 1), 0);
    let roll = rng() * total;
    let idx = remaining.length - 1;

    for (let i = 0; i < remaining.length; i++) {
      roll -= remaining[i].weight ?? 1;
      if (roll <= 0) {
        idx = i;
        break;
      }
    }

    picks.push(remaining.splice(idx, 1)[0]);
  }

  return picks;
}
