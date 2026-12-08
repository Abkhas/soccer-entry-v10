// Passing: hold to charge, release to pass. The pass lane is drawn to the
// aimed receiver and turns RED when the receiver is offside — the offside line
// as a live decision tool, not decoration. Completion is tracked in stats.js.
export class Passing {
  constructor(game) {
    this.game = game;
    this.charging = false;
    this.charge = 0;          // 0..1
    this.lane = null;         // THREE.Line for the pass lane
    this.receiver = null;
    this._laneGeo = null;
  }
  startCharge() { this.charging = true; this.charge = 0; }
  updateCharge(dt) {
    if (!this.charging) return;
    this.charge = Math.min(1, this.charge + dt * 1.4);
    this.pickReceiver();
    this.drawLane();
  }
  pickReceiver() {
    const g = this.game, c = g.controlled;
    if (!c) return null;
    let best = null, bd = 1e9;
    // Aim: mouse direction if set, else the carrier's facing.
    const ax = g.aim.x, az = g.aim.z;
    for (const p of g.homePlayers) {
      if (p === c || p.sentOff || p.pos === 'GK') continue;
      const dx = p.x - c.x, dz = p.z - c.z;
      const d = Math.hypot(dx, dz);
      if (d < 2 || d > 45) continue;
      const dot = (dx * ax + dz * az) / (d || 1);
      const score = d - dot * 18; // prefer players in the aim direction
      if (score < bd) { bd = score; best = p; }
    }
    this.receiver = best || g.homePlayers.find(p => p !== c && !p.sentOff && p.pos !== 'GK');
    return this.receiver;
  }
  // Red lane when the receiver is beyond the offside line.
  drawLane() {
    const g = this.game, c = g.controlled, r = this.receiver;
    if (!c || !r) return;
    const off = g.offside.isOffside(r, g.ball.pos.x);
    const color = off ? 0xff2222 : 0xffffff;
    const pts = [new THREE.Vector3(c.x, 0.3, c.z), new THREE.Vector3(r.x, 0.3, r.z)];
    if (this.lane) { g.scene.remove(this.lane); this.lane.geometry.dispose(); }
    this.lane = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color }));
    g.scene.add(this.lane);
    g.hud.setPassMeter(this.charge, off);
  }
  clearLane() {
    if (this.lane) { this.game.scene.remove(this.lane); this.lane = null; }
    this.game.hud.setPassMeter(0, false);
  }
  release() {
    const g = this.game, c = g.controlled, r = this.receiver;
    const charge = this.charge;
    this.charging = false;
    // A dead ball is taken as a set piece, not a pass: the ball is
    // delivered to the chosen routine's zone at the charged power.
    if (g.setPieces.phase) {
      this.clearLane();
      g.setPieces.take(charge);
      return;
    }
    if (!c || !r) { this.clearLane(); return; }
    const off = g.offside.isOffside(r, g.ball.pos.x);
    const speed = 10 + this.charge * 16;
    const dist = Math.hypot(r.x - c.x, r.z - c.z);
    g.ball.lastKicker = c;
    g.ball.kick(r.x, r.z, speed, 0);
    g.stats.passAttempted++;
    // Offside: the pass is played, the flag goes up, free-kick restart.
    if (off) {
      g.offside.flagOffside(r);
      g.stats.passFailed++;
      return;
    }
    g.stats.passTarget = r;
    g.stats.passTravel = dist;
    this.clearLane();
  }
}
