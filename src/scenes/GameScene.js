import Phaser from 'phaser';
import { WORLD, COLORS, PLAYER, UPGRADES } from '../config.js';
import Player from '../entities/Player.js';
import Spawner from '../systems/Spawner.js';
import Juice from '../systems/Juice.js';
import Hud from '../ui/Hud.js';
import { createTextures } from '../utils/textures.js';
import { buildShot } from '../systems/weapons.js';
import {
  xpForLevel,
  applyUpgrade,
  upgradeAvailable,
  pickUpgrades,
} from '../systems/progression.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.gameOver = false;
    this.restarting = false;
    this.upgrading = false;
    this.pendingLevelUps = 0;
    this.level = 1;
    this.xp = 0;
    this.xpNeeded = xpForLevel(1);
    this.score = 0;
    this.kills = 0;
    this.lastFire = 0;
    this.playTime = 0;
    this._restartHandler = null;
    this.pointerActive = false;

    createTextures(this);
    this.cameras.main.setBackgroundColor(COLORS.bg);
    this.physics.world.setBounds(0, 0, WORLD.width, WORLD.height);
    this.drawBackground();

    this.juice = new Juice(this);
    this.player = new Player(this, WORLD.width / 2, WORLD.height / 2);

    this.enemies = this.physics.add.group();
    this.bullets = this.physics.add.group({ maxSize: 400 });
    this.pickups = this.physics.add.group();

    this.physics.add.collider(this.enemies, this.enemies);
    this.physics.add.overlap(
      this.bullets,
      this.enemies,
      this.onBulletHitsEnemy,
      this.bulletProcess,
      this,
    );
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyTouchesPlayer, undefined, this);
    this.physics.add.overlap(this.player, this.pickups, this.onCollectPickup, undefined, this);

    this.spawner = new Spawner(this);
    this.hud = new Hud(this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });

    this._onRestartKey = () => {
      if (this.gameOver) this.restart();
    };
    this.input.keyboard.on('keydown-R', this._onRestartKey);

    this._onMuteKey = () => {
      const muted = this.juice.toggleMute();
      this.hud.showBanner(muted ? 'SOUND OFF' : 'SOUND ON', '#9fc3e0');
    };
    this.input.keyboard.on('keydown-M', this._onMuteKey);

    this.input.on('pointermove', () => {
      this.pointerActive = true;
    });
    this.input.on('pointerdown', () => {
      this.pointerActive = true;
      this.juice.unlock();
    });

    // Browsers only allow audio after a user gesture.
    this.input.keyboard.once('keydown', () => this.juice.unlock());

    this.events.on('wave', this.onWave, this);
    this.events.once('shutdown', () => {
      this.events.off('wave', this.onWave, this);
      this.input.keyboard.off('keydown-R', this._onRestartKey);
      this.input.keyboard.off('keydown-M', this._onMuteKey);
      this.juice.destroy();
    });

    this.hud.update(this.hudState());
  }

  drawBackground() {
    const g = this.add.graphics().setDepth(-10);
    g.fillStyle(COLORS.bg, 1).fillRect(0, 0, WORLD.width, WORLD.height);
    g.lineStyle(1, COLORS.grid, 0.55);
    for (let x = 0; x <= WORLD.width; x += 64) g.lineBetween(x, 0, x, WORLD.height);
    for (let y = 0; y <= WORLD.height; y += 64) g.lineBetween(0, y, WORLD.width, y);
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * WORLD.width;
      const y = Math.random() * WORLD.height;
      g.fillStyle(0x9fd8ff, 0.06 + Math.random() * 0.1).fillCircle(x, y, 1);
    }
    g.lineStyle(2, 0x2a6f8f, 0.45).strokeRect(1, 1, WORLD.width - 2, WORLD.height - 2);
  }

  hudState() {
    return {
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      level: this.level,
      xp: this.xp,
      xpNeeded: this.xpNeeded,
      score: this.score,
      wave: this.spawner ? this.spawner.wave : 1,
      elapsed: this.playTime / 1000,
      stats: this.player.stats,
    };
  }

  readMoveVector() {
    let x = 0;
    let y = 0;
    if (this.cursors.left.isDown || this.wasd.left.isDown) x -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) x += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) y -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) y += 1;
    const len = Math.hypot(x, y);
    if (len > 0) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  update(time, delta) {
    if (this.gameOver) return;

    // Active play time only: pause (upgrade overlay) must not age gameplay timers.
    this.playTime += delta;
    const now = this.playTime;

    const pointer = this.input.activePointer;
    const dir = this.readMoveVector();
    const aim = this.pointerActive
      ? { x: pointer.worldX, y: pointer.worldY }
      : { x: this.player.x + 100, y: this.player.y };
    this.player.update(now, delta, { dir, pointer: aim });

    for (const enemy of [...this.enemies.getChildren()]) {
      if (enemy.active) enemy.update(time, delta, this.player);
    }

    this.updateBullets(now);
    this.updatePickups(now);
    this.spawner.update(time, delta);

    if (now - this.lastFire >= this.player.stats.fireInterval) {
      this.fire(now);
      this.lastFire = now;
    }

    this.hud.update(this.hudState());
  }

  fire(time) {
    const stats = this.player.stats;
    const angle = this.player.aimAngle;
    const shots = buildShot(stats, angle);
    const muzzleX = this.player.x + Math.cos(angle) * 18;
    const muzzleY = this.player.y + Math.sin(angle) * 18;

    for (const shot of shots) {
      const b = this.bullets.get(muzzleX, muzzleY, 'bullet');
      if (!b) break;

      b.enableBody(true, muzzleX, muzzleY, true, true);
      b.setDepth(15);
      b.setRotation(shot.angle);
      b.setScale(Phaser.Math.Clamp(shot.radius / 6, 0.8, 1.8));
      b.body.setCircle(6, 4, 4);
      b.setData('damage', shot.damage);
      b.setData('pierce', shot.pierce);
      b.setData('bornAt', time);
      b.setData('hits', []);

      this.physics.velocityFromAngle(Phaser.Math.RadToDeg(shot.angle), shot.speed, b.body.velocity);
    }

    this.juice.muzzle(muzzleX, muzzleY, angle);
    this.juice.shoot();
  }

  bulletProcess(bullet, enemy) {
    return bullet.active && enemy.active;
  }

  onBulletHitsEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active) return;

    const hits = bullet.getData('hits');
    if (hits.includes(enemy)) return;
    hits.push(enemy);

    const crit = Math.random() < this.player.stats.critChance;
    const damage = Math.round(
      bullet.getData('damage') * (crit ? this.player.stats.critMultiplier : 1),
    );

    enemy.hp -= damage;
    enemy.flash();
    this.juice.burst(bullet.x, bullet.y, crit ? 0xffe066 : 0xffd0a0, crit ? 9 : 4);
    this.juice.damageNumber(enemy.x, enemy.y - enemy.def.radius, damage, crit);
    this.juice.hit();

    const knock = Math.atan2(enemy.y - bullet.y, enemy.x - bullet.x);
    enemy.x += Math.cos(knock) * 4;
    enemy.y += Math.sin(knock) * 4;

    if (enemy.hp <= 0) this.killEnemy(enemy);

    const pierceLeft = bullet.getData('pierce');
    if (pierceLeft > 0) bullet.setData('pierce', pierceLeft - 1);
    else bullet.disableBody(true, true);
  }

  updateBullets(time) {
    for (const b of [...this.bullets.getChildren()]) {
      if (!b.active) continue;
      const out =
        b.x < -40 || b.x > WORLD.width + 40 || b.y < -40 || b.y > WORLD.height + 40;
      if (out || time - (b.getData('bornAt') ?? time) > 1500) {
        b.disableBody(true, true);
      }
    }
  }

  killEnemy(enemy) {
    const { x, y } = enemy;
    const def = enemy.def;

    this.score += enemy.scoreValue;
    this.kills += 1;
    this.juice.burst(x, y, def.color, 12);
    this.juice.shake(60, 0.004);
    this.juice.kill();

    this.spawnPickup(x, y, 'xp', enemy.xpValue);
    if (this.player.hp < this.player.maxHp && Math.random() < 0.06) {
      this.spawnPickup(x, y, 'health', 20);
    }

    enemy.destroy();
  }

  spawnPickup(x, y, kind, value) {
    const orb = this.pickups.create(x, y, kind);
    if (!orb) return;

    orb.setDepth(8);
    orb.setData('kind', kind);
    orb.setData('value', value);
    orb.setData('bornAt', this.playTime);
    orb.body.setCircle(kind === 'health' ? 8 : 7, kind === 'health' ? 3 : 1, kind === 'health' ? 3 : 1);
    orb.setDrag(260, 260);

    const angle = Math.random() * Math.PI * 2;
    orb.setVelocity(Math.cos(angle) * 45, Math.sin(angle) * 45);
  }

  updatePickups(time) {
    const magnet = this.player.stats.xpMagnet;
    for (const p of [...this.pickups.getChildren()]) {
      if (!p.active) continue;

      if (p.getData('kind') === 'xp') {
        const dx = this.player.x - p.x;
        const dy = this.player.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.001) {
          // Orbs always trickle toward the player; the magnet yanks them in fast.
          const pull =
            dist < magnet ? Phaser.Math.Linear(120, 700, 1 - dist / magnet) : 55;
          p.setVelocity((dx / dist) * pull, (dy / dist) * pull);
        }
      }

      if (time - (p.getData('bornAt') ?? time) > 30000) p.destroy();
    }
  }

  onCollectPickup(player, pickup) {
    if (!pickup.active) return;

    if (pickup.getData('kind') === 'health') {
      this.player.heal(pickup.getData('value'));
      this.juice.burst(pickup.x, pickup.y, COLORS.health, 8);
      this.juice.pickup();
      this.hud.showBanner('+20 HP', '#ff8f8f');
    } else {
      this.juice.burst(pickup.x, pickup.y, COLORS.xp, 4);
      this.juice.pickup();
      this.addXp(pickup.getData('value'));
    }

    pickup.destroy();
  }

  addXp(value) {
    this.xp += value;
    while (this.xp >= this.xpNeeded) {
      this.xp -= this.xpNeeded;
      this.level += 1;
      this.pendingLevelUps += 1;
      this.xpNeeded = xpForLevel(this.level);
    }
    if (this.pendingLevelUps > 0 && !this.upgrading) this.openUpgrade();
  }

  openUpgrade() {
    if (this.upgrading || this.gameOver || this.pendingLevelUps <= 0) return;
    this.upgrading = true;

    const available = UPGRADES.filter((u) => upgradeAvailable(this.player.stats, u));
    const pool = available.length >= 3 ? available : UPGRADES;
    const choices = pickUpgrades(pool, 3);

    this.scene.launch('UpgradeScene', {
      choices,
      level: this.level,
      onPick: (upgrade) => this.applyUpgradeChoice(upgrade),
    });
    this.scene.pause();
  }

  applyUpgradeChoice(upgrade) {
    this.player.stats = applyUpgrade(this.player.stats, upgrade);
    if (upgrade.stat === 'maxHp') {
      this.player.maxHp = this.player.stats.maxHp;
      this.player.heal(upgrade.amount);
    }

    this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
    this.upgrading = false;
    this.juice.levelUp();
    this.hud.showBanner(upgrade.name.toUpperCase(), '#b388ff');

    if (this.pendingLevelUps > 0) {
      this.time.delayedCall(350, () => this.openUpgrade());
    }
  }

  onEnemyTouchesPlayer(player, enemy) {
    if (this.gameOver) return;
    const now = this.playTime;
    if (now < player.invulnUntil) return;

    player.invulnUntil = now + PLAYER.iFrameMs;
    const damage = Math.round(enemy.damage);
    player.hurt(damage);

    this.juice.shake(180, 0.012);
    this.juice.hurt();
    this.juice.burst(player.x, player.y, 0xff5470, 10);
    this.juice.damageNumber(player.x, player.y - 22, damage, false);

    const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
    enemy.x += Math.cos(angle) * 22;
    enemy.y += Math.sin(angle) * 22;

    if (player.hp <= 0) this.endGame();
  }

  onWave(wave) {
    this.hud.showBanner(`WAVE ${wave}`, '#4fe3ff');
    this.juice.shake(120, 0.004);
    this.juice.tone(330, 0.12, 'square', 0.22, 440);
  }

  endGame() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.physics.pause();
    this.player.setAcceleration(0, 0);
    this.player.setVelocity(0, 0);
    this.player.setTint(0x445566);
    this.spawner.enabled = false;
    this.hud.showGameOver(this.score, this.kills, this.level);

    this._restartHandler = () => this.restart();
    this.input.once('pointerdown', this._restartHandler);
  }

  restart() {
    if (this.restarting) return;
    this.restarting = true;
    if (this._restartHandler) {
      this.input.off('pointerdown', this._restartHandler);
      this._restartHandler = null;
    }
    this.physics.resume();
    this.scene.restart();
  }
}
