// Shooting: hold to charge, aim with the mouse, release to shoot.
// The ball rises (target-height arrival) and the shadow separates from it.
import { PITCH } from './config.js';

export class Shooting {
  constructor(game) {
    this.game = game;
    this.charging = false;
    this.charge = 0;
  }
  startCharge() { this.charging = true; this.charge = 0; }
  updateCharge(dt) {
    if (!this.charging) return;
    this.charge = Math.min(1, this.charge + dt * 1.2);
    this.game.hud.setShotMeter(this.charge);
  }
  release() {
    const g = this.game, c = g.controlled;
    this.charging = false;
    g.hud.setShotMeter(0);
    if (!c) return;
    const goalX = PITCH.len / 2; // home attacks +x
    const aimZ = Math.max(-3.2, Math.min(3.2, g.aim.z * 6 + c.z * 0.4));
    const dist = Math.hypot(goalX - c.x, aimZ - c.z);
    const speed = 16 + this.charge * 18;
    // Far shots rise toward the top corner; close shots stay low.
    const targetH = dist > 18 ? 1.6 + this.charge * 0.8 : 0.4;
    g.ball.lastKicker = c;
    g.ball.kick(goalX, aimZ, speed, targetH, true);
    g.stats.shots++;
    g.stats.shotMap.push({ x: c.x, z: c.z, on: true });
    g.crowd.bump(12);
  }
}
