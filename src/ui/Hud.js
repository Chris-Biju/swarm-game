import Phaser from 'phaser';
import { WORLD } from '../config.js';

const MONO = 'monospace';

export default class Hud {
  constructor(scene) {
    this.scene = scene;

    this.g = scene.add.graphics().setDepth(1000);

    this.levelText = scene.add
      .text(24, 12, '', { fontFamily: MONO, fontSize: '18px', color: '#eaf6ff', fontStyle: 'bold' })
      .setDepth(1001);

    this.hpText = scene.add
      .text(144, 40, '', { fontFamily: MONO, fontSize: '12px', color: '#eaf6ff' })
      .setOrigin(0.5, 0)
      .setDepth(1001);

    this.scoreText = scene.add
      .text(WORLD.width - 24, 10, '', {
        fontFamily: MONO,
        fontSize: '22px',
        color: '#eaf6ff',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setDepth(1001);

    this.waveText = scene.add
      .text(WORLD.width - 24, 40, '', { fontFamily: MONO, fontSize: '14px', color: '#9fc3e0' })
      .setOrigin(1, 0)
      .setDepth(1001);

    this.weaponText = scene.add
      .text(WORLD.width / 2, WORLD.height - 16, '', {
        fontFamily: MONO,
        fontSize: '13px',
        color: '#7f95b3',
      })
      .setOrigin(0.5, 1)
      .setDepth(1001);

    this.banner = scene.add
      .text(WORLD.width / 2, WORLD.height * 0.3, '', {
        fontFamily: MONO,
        fontSize: '38px',
        color: '#7dff8a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(1002);
  }

  update(state) {
    this.levelText.setText(`LEVEL ${state.level}`);
    this.scoreText.setText(`SCORE ${state.score}`);
    this.waveText.setText(`WAVE ${state.wave}    ${this.formatTime(state.elapsed)}`);
    this.hpText.setText(`${Math.ceil(state.hp)} / ${Math.round(state.maxHp)}`);
    this.weaponText.setText(
      `DMG ${Math.round(state.stats.bulletDamage)}  •  SHOTS ${state.stats.projectiles}  •  RATE ${Math.round(
        state.stats.fireInterval,
      )}ms  •  PIERCE ${state.stats.pierce}`,
    );

    const g = this.g;
    g.clear();

    const hpFrac = Phaser.Math.Clamp(state.hp / state.maxHp, 0, 1);
    g.fillStyle(0x162033, 0.95).fillRoundedRect(24, 40, 240, 14, 7);
    if (hpFrac > 0) {
      const hpColor = hpFrac > 0.5 ? 0x53e08a : hpFrac > 0.25 ? 0xffd166 : 0xff5470;
      g.fillStyle(hpColor, 1).fillRoundedRect(24, 40, 240 * hpFrac, 14, 7);
    }

    const xpFrac = Phaser.Math.Clamp(state.xp / state.xpNeeded, 0, 1);
    g.fillStyle(0x162033, 0.95).fillRoundedRect(24, 62, 240, 7, 3.5);
    if (xpFrac > 0) g.fillStyle(0x7dff8a, 1).fillRoundedRect(24, 62, 240 * xpFrac, 7, 3.5);
  }

  formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const m = String(Math.floor(total / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  showBanner(text, color = '#7dff8a') {
    this.banner.setText(text).setColor(color).setAlpha(0).setY(WORLD.height * 0.3);
    this.scene.tweens.killTweensOf(this.banner);
    this.scene.tweens.add({
      targets: this.banner,
      alpha: { from: 0, to: 1 },
      y: WORLD.height * 0.28,
      duration: 220,
      yoyo: true,
      hold: 900,
      ease: 'Quad.Out',
    });
  }

  showGameOver(score, kills, level) {
    const cx = WORLD.width / 2;
    const cy = WORLD.height / 2;

    this.scene.tweens.killTweensOf(this.banner);
    this.banner.setAlpha(0);

    this.scene.add
      .rectangle(cx, cy, WORLD.width, WORLD.height, 0x05060a, 0.76)
      .setDepth(2000);

    this.scene.add
      .text(cx, cy - 90, 'GAME OVER', {
        fontFamily: MONO,
        fontSize: '72px',
        color: '#ff5470',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(2001);

    this.scene.add
      .text(cx, cy + 6, `SCORE ${score}     ${kills} KILLS     LEVEL ${level}`, {
        fontFamily: MONO,
        fontSize: '22px',
        color: '#eaf6ff',
      })
      .setOrigin(0.5)
      .setDepth(2001);

    const hint = this.scene.add
      .text(cx, cy + 78, 'PRESS R OR CLICK TO RESTART', {
        fontFamily: MONO,
        fontSize: '16px',
        color: '#9fc3e0',
      })
      .setOrigin(0.5)
      .setDepth(2001);

    this.scene.tweens.add({
      targets: hint,
      alpha: 0.25,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });
  }
}
