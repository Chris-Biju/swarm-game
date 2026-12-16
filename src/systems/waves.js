import { SPAWN } from '../config.js';

const EDGES = ['top', 'bottom', 'left', 'right'];

export function randomEdge(rng = Math.random) {
  return EDGES[Math.min(EDGES.length - 1, Math.floor(rng() * EDGES.length))];
}

export function spawnPoint(edge, width, height, margin, rng = Math.random) {
  const t = rng();
  switch (edge) {
    case 'top':
      return { x: t * width, y: -margin };
    case 'bottom':
      return { x: t * width, y: height + margin };
    case 'left':
      return { x: -margin, y: t * height };
    case 'right':
      return { x: width + margin, y: t * height };
    default:
      throw new Error(`Unknown edge: ${edge}`);
  }
}

export function spawnInterval(elapsedSeconds) {
  return Math.max(
    SPAWN.minInterval,
    SPAWN.baseInterval - elapsedSeconds * SPAWN.rampPerSecond,
  );
}

export function difficulty(elapsedSeconds) {
  return {
    hp: 1 + elapsedSeconds / 90,
    speed: 1 + elapsedSeconds / 240,
    damage: 1 + elapsedSeconds / 180,
  };
}

export function chooseEnemyType(elapsedSeconds, roll) {
  if (elapsedSeconds < 8) return 'grunt';
  if (elapsedSeconds < 20) return roll < 0.75 ? 'grunt' : 'swift';
  if (elapsedSeconds < 45) return roll < 0.6 ? 'grunt' : roll < 0.9 ? 'swift' : 'brute';
  return roll < 0.45 ? 'grunt' : roll < 0.8 ? 'swift' : 'brute';
}

export function waveNumber(elapsedSeconds, waveSeconds = SPAWN.waveSeconds) {
  return Math.floor(elapsedSeconds / waveSeconds) + 1;
}
