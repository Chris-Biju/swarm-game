export function fireIntervalMs(stats) {
  return stats.fireInterval;
}

export function buildShot(stats, baseAngle) {
  const count = Math.max(1, Math.round(stats.projectiles));
  const spread = stats.spread ?? 0;
  const mid = (count - 1) / 2;
  const shots = [];

  for (let i = 0; i < count; i++) {
    shots.push({
      angle: baseAngle + (i - mid) * spread,
      damage: stats.bulletDamage,
      speed: stats.bulletSpeed,
      pierce: stats.pierce ?? 0,
      radius: stats.bulletRadius ?? 5,
    });
  }

  return shots;
}
