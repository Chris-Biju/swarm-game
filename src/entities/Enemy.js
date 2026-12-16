import Phaser from 'phaser';
import { ENEMIES } from '../config.js';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, typeKey) {
    super(scene, x, y, `enemy-${typeKey}`);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const def = ENEMIES[typeKey];
    this.typeKey = typeKey;
    this.def = def;
    this.hp = def.hp;
    this.maxHp = def.hp;
    this.speed = def.speed;
    this.damage = def.damage;
    this.xpValue = def.xp;
    this.scoreValue = def.score;

    this.setDepth(10);
    this.setCircle(def.radius, 6, 6);
    this.setScale(0.25);
    scene.tweens.add({ targets: this, scale: 1, duration: 190, ease: 'Back.Out' });
  }

  scaleTo(difficulty) {
    this.hp = this.def.hp * difficulty.hp;
    this.maxHp = this.hp;
    this.speed = this.def.speed * difficulty.speed;
    this.damage = this.def.damage * difficulty.damage;
    return this;
  }

  update(time, delta, target) {
    if (!this.active) return;
    const angle = Math.atan2(target.y - this.y, target.x - this.x);
    this.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
    this.setRotation(angle);
  }

  flash() {
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(60, () => {
      if (!this.active) return;
      this.clearTint();
      this.setTintMode(Phaser.TintModes.MULTIPLY);
    });
  }
}
