import Phaser from 'phaser';
import { PLAYER } from '../config.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.stats = { ...PLAYER.stats };
    this.maxHp = this.stats.maxHp;
    this.hp = this.maxHp;
    this.invulnUntil = 0;
    this.aimAngle = 0;

    this.setDepth(20);
    this.setCollideWorldBounds(true);
    this.setCircle(PLAYER.radius, 7, 7);
    this.setDamping(false);
    this.setDrag(this.stats.moveDrag, this.stats.moveDrag);
    this.setMaxVelocity(this.stats.maxSpeed, this.stats.maxSpeed);
    this.body.setMaxSpeed(this.stats.maxSpeed);
  }

  update(time, delta, input) {
    const { dir, pointer } = input;

    this.setAcceleration(dir.x * this.stats.moveAcceleration, dir.y * this.stats.moveAcceleration);

    // Keep movement feeling crisp as upgrades change speed.
    this.setDrag(this.stats.moveDrag, this.stats.moveDrag);
    this.setMaxVelocity(this.stats.maxSpeed, this.stats.maxSpeed);
    this.body.setMaxSpeed(this.stats.maxSpeed);

    this.aimAngle = Math.atan2(pointer.y - this.y, pointer.x - this.x);
    this.setRotation(this.aimAngle);

    this.setAlpha(time < this.invulnUntil && Math.floor(time / 70) % 2 === 0 ? 0.35 : 1);
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  hurt(amount) {
    this.hp = Math.max(0, this.hp - amount);
  }
}
