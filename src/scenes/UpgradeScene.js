import Phaser from 'phaser';
import { WORLD } from '../config.js';

const MONO = 'monospace';

export default class UpgradeScene extends Phaser.Scene {
  constructor() {
    super('UpgradeScene');
  }

  init(data) {
    this.choices = data.choices || [];
    this.level = data.level || 1;
    this.onPick = data.onPick;
    this.picked = false;
  }

  create() {
    const cx = WORLD.width / 2;

    this.add.rectangle(cx, WORLD.height / 2, WORLD.width, WORLD.height, 0x05060a, 0.72);

    this.add
      .text(cx, 118, `LEVEL ${this.level}`, {
        fontFamily: MONO,
        fontSize: '20px',
        color: '#7dff8a',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 162, 'CHOOSE AN UPGRADE', {
        fontFamily: MONO,
        fontSize: '40px',
        color: '#eaf6ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const n = this.choices.length || 1;
    const cardW = 280;
    const cardH = 260;
    const gap = 28;
    const totalW = n * cardW + (n - 1) * gap;
    const startX = cx - totalW / 2 + cardW / 2;

    this.choices.forEach((upgrade, i) => {
      this.makeCard(startX + i * (cardW + gap), 430, cardW, cardH, upgrade);
    });

    this.add
      .text(cx, WORLD.height - 54, 'CLICK A CARD TO CONTINUE', {
        fontFamily: MONO,
        fontSize: '14px',
        color: '#7f95b3',
      })
      .setOrigin(0.5);
  }

  makeCard(x, y, w, h, upgrade) {
    const bg = this.add
      .rectangle(x, y, w, h, 0x111a2b, 0.98)
      .setStrokeStyle(2, 0x2a3a55)
      .setInteractive({ useHandCursor: true });

    this.add.text(x, y - 92, '◆', { fontFamily: MONO, fontSize: '30px', color: '#4fe3ff' }).setOrigin(0.5);

    this.add
      .text(x, y - 28, upgrade.name, {
        fontFamily: MONO,
        fontSize: '22px',
        color: '#eaf6ff',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: w - 34 },
      })
      .setOrigin(0.5);

    this.add
      .text(x, y + 48, upgrade.desc, {
        fontFamily: MONO,
        fontSize: '16px',
        color: '#9fc3e0',
        align: 'center',
        wordWrap: { width: w - 44 },
      })
      .setOrigin(0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0x16233a, 0.98);
      bg.setStrokeStyle(2, 0x4fe3ff);
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(0x111a2b, 0.98);
      bg.setStrokeStyle(2, 0x2a3a55);
    });
    bg.on('pointerdown', () => this.pick(upgrade));
  }

  pick(upgrade) {
    if (this.picked) return;
    this.picked = true;
    if (this.onPick) this.onPick(upgrade);
    this.scene.resume('GameScene');
    this.scene.stop();
  }
}
