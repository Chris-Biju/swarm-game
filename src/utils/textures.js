import { COLORS, ENEMIES } from '../config.js';

function drawCircleEnemy(g, size, radius, color) {
  const c = size / 2;
  g.fillStyle(color, 0.16);
  g.fillCircle(c, c, radius + 6);
  g.fillStyle(color, 0.4);
  g.fillCircle(c, c, radius + 2);
  g.fillStyle(color, 1);
  g.fillCircle(c, c, radius);
  g.fillStyle(0x080d16, 0.55);
  g.fillCircle(c, c, radius * 0.55);
  g.lineStyle(2, 0xffffff, 0.22);
  g.strokeCircle(c, c, radius);
}

function drawSwiftEnemy(g, size, radius, color) {
  const c = size / 2;
  g.fillStyle(color, 0.16);
  g.fillCircle(c, c, radius + 6);
  g.fillStyle(color, 1);
  g.fillTriangle(c + radius, c, c - radius * 0.85, c - radius * 0.8, c - radius * 0.85, c + radius * 0.8);
  g.fillStyle(0x080d16, 0.5);
  g.fillTriangle(c + radius * 0.45, c, c - radius * 0.3, c - radius * 0.28, c - radius * 0.3, c + radius * 0.28);
}

function drawBruteEnemy(g, size, radius, color) {
  const c = size / 2;
  drawCircleEnemy(g, size, radius, color);
  g.lineStyle(3, color, 0.85);
  g.strokeCircle(c, c, radius - 7);
  g.lineStyle(2, 0xffffff, 0.16);
  g.strokeCircle(c, c, radius - 3);
}

export function createTextures(scene) {
  if (scene.textures.exists('player')) return;

  const g = scene.make.graphics({ x: 0, y: 0 });
  const make = (key, size, draw) => {
    g.clear();
    draw(g, size);
    g.generateTexture(key, size, size);
  };

  // Player: a bright ship pointing right (angle 0).
  make('player', 44, (gg) => {
    gg.fillStyle(COLORS.player, 0.14);
    gg.fillCircle(22, 22, 21);
    gg.fillStyle(0x0b2230, 1);
    gg.fillTriangle(41, 22, 9, 8, 9, 36);
    gg.fillStyle(COLORS.player, 1);
    gg.fillTriangle(39, 22, 11, 10, 11, 34);
    gg.fillStyle(COLORS.playerCore, 1);
    gg.fillCircle(16, 22, 4.5);
    gg.lineStyle(2, COLORS.playerCore, 0.8);
    gg.strokeCircle(22, 22, 20);
  });

  // Bullet: hot yellow pellet.
  make('bullet', 20, (gg) => {
    gg.fillStyle(COLORS.bullet, 0.22);
    gg.fillCircle(10, 10, 9);
    gg.fillStyle(COLORS.bullet, 1);
    gg.fillCircle(10, 10, 6);
    gg.fillStyle(0xffffff, 1);
    gg.fillCircle(10, 10, 2.8);
  });

  // Spark particle.
  make('spark', 8, (gg) => {
    gg.fillStyle(0xffffff, 1);
    gg.fillCircle(4, 4, 3.4);
  });

  // XP orb.
  make('xp', 16, (gg) => {
    gg.fillStyle(COLORS.xp, 0.22);
    gg.fillCircle(8, 8, 7.5);
    gg.fillStyle(COLORS.xp, 1);
    gg.fillCircle(8, 8, 4.5);
    gg.fillStyle(0xffffff, 0.9);
    gg.fillCircle(8, 8, 2);
  });

  // Health pickup.
  make('health', 22, (gg) => {
    gg.fillStyle(COLORS.health, 0.22);
    gg.fillCircle(11, 11, 10);
    gg.fillStyle(COLORS.health, 1);
    gg.fillRoundedRect(8, 3, 6, 16, 2);
    gg.fillRoundedRect(3, 8, 16, 6, 2);
  });

  // Enemies.
  for (const [key, def] of Object.entries(ENEMIES)) {
    const size = def.radius * 2 + 12;
    const draw =
      key === 'swift' ? drawSwiftEnemy : key === 'brute' ? drawBruteEnemy : drawCircleEnemy;
    make(`enemy-${key}`, size, (gg, s) => draw(gg, s, def.radius, def.color));
  }

  g.destroy();
}
