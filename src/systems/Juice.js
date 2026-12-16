import Phaser from 'phaser';
import { COLORS } from '../config.js';

export default class Juice {
  constructor(scene) {
    this.scene = scene;
    this.sparks = scene.add.group({
      classType: Phaser.GameObjects.Image,
      maxSize: 180,
      runChildUpdate: false,
    });
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;
    this.destroyed = false;
    this.lastShootSound = 0;
    this.lastNumberAt = 0;
  }

  unlock() {
    if (this.destroyed) return;
    this.unlocked = true;
    this.ensureAudio();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.11;
    if (!this.muted) this.unlock();
    return this.muted;
  }

  ensureAudio() {
    if (this.destroyed || !this.unlocked || this.muted) return;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.11;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    if (this.master) {
      try {
        this.master.disconnect();
      } catch {
        // Already disconnected.
      }
      this.master = null;
    }

    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      if (ctx.state !== 'closed') {
        try {
          const closing = ctx.close();
          if (closing && typeof closing.catch === 'function') closing.catch(() => {});
        } catch {
          // Context was already closing/closed.
        }
      }
    }
  }

  tone(freq, duration, type = 'square', volume = 0.4, slideTo = null) {
    this.ensureAudio();
    if (!this.ctx || this.muted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  shoot() {
    const now = this.scene.time.now;
    if (now - this.lastShootSound < 70) return;
    this.lastShootSound = now;
    this.tone(760, 0.05, 'square', 0.22, 320);
  }

  hit() {
    this.tone(240, 0.04, 'sawtooth', 0.14, 170);
  }

  kill() {
    this.tone(130, 0.12, 'triangle', 0.3, 50);
  }

  hurt() {
    this.tone(150, 0.22, 'sawtooth', 0.4, 55);
  }

  pickup() {
    this.tone(880, 0.06, 'sine', 0.24, 1320);
  }

  levelUp() {
    this.tone(540, 0.1, 'square', 0.26, 800);
    this.scene.time.delayedCall(95, () => this.tone(810, 0.14, 'square', 0.26, 1080));
  }

  shake(duration = 90, intensity = 0.006) {
    this.scene.cameras.main.shake(duration, intensity);
  }

  burst(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const s = this.sparks.get(x, y, 'spark');
      if (!s) return;
      this.scene.tweens.killTweensOf(s);
      s.setActive(true).setVisible(true).setTint(color).setAlpha(0.95);
      s.setScale(0.35 + Math.random() * 0.55);

      const angle = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * 34;
      this.scene.tweens.add({
        targets: s,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.05,
        duration: 220 + Math.random() * 180,
        ease: 'Quad.Out',
        onComplete: () => s.setActive(false).setVisible(false),
      });
    }
  }

  muzzle(x, y, angle) {
    this.burst(x, y, COLORS.bullet, 3);
  }

  edgeWarn(x, y, color) {
    const s = this.sparks.get(x, y, 'spark');
    if (!s) return;
    this.scene.tweens.killTweensOf(s);
    s.setActive(true).setVisible(true).setTint(color).setAlpha(0.9).setScale(1.6);
    this.scene.tweens.add({
      targets: s,
      alpha: 0,
      scale: 3,
      duration: 260,
      ease: 'Quad.Out',
      onComplete: () => s.setActive(false).setVisible(false),
    });
  }

  damageNumber(x, y, amount, crit = false) {
    const now = this.scene.time.now;
    if (!crit && now - this.lastNumberAt < 55) return;
    this.lastNumberAt = now;

    const text = this.scene.add
      .text(x, y, `${amount}`, {
        fontFamily: 'monospace',
        fontSize: crit ? '20px' : '14px',
        color: crit ? '#ffe066' : '#ffffff',
        fontStyle: crit ? 'bold' : 'normal',
      })
      .setOrigin(0.5)
      .setDepth(60);

    this.scene.tweens.add({
      targets: text,
      y: y - (crit ? 52 : 38),
      alpha: 0,
      duration: crit ? 620 : 460,
      ease: 'Quad.Out',
      onComplete: () => text.destroy(),
    });
  }
}
