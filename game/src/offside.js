// Offside: the live last-defender line, drawn dashed across the pitch and
// labelled. A pass to a receiver beyond it (ahead of the ball and the
// second-last defender, in the attacking half) is flagged: flag up,
// "OFFSIDE — NO GOAL" banner, indirect free-kick restart.
import { PITCH } from './config.js';

export class Offside {
  constructor(game) {
    this.game = game;
    this.lineMesh = null;
    this.flagged = null;      // player currently flagged
    this.flagTimer = 0;
    this.buildLine();
  }
  // Second-last defender of the defending team (attacking +x: away team).
  lineX(defending) {
    const g = this.game;
    const defs = defending === 'away' ? g.awayPlayers : g.homePlayers;
    const xs = defs.filter(p => !p.sentOff).map(p => p.x).sort((a, b) => a - b);
    if (defending === 'away') return xs.length >= 2 ? xs[xs.length - 2] : PITCH.len / 2;
    return xs.length >= 2 ? xs[1] : -PITCH.len / 2;
  }
  isOffside(receiver, ballX) {
    // Attacking half only; receiver ahead of the ball AND ahead of the line.
    if (receiver.x <= 0) return false;
    if (receiver.x <= ballX) return false;
    return receiver.x > this.lineX('away');
  }
  buildLine() {
    const g = this.game;
    const pts = [];
    for (let z = -PITCH.wid / 2; z <= PITCH.wid / 2; z += 2) {
      pts.push(new THREE.Vector3(0, 0.06, z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    this.lineMesh = new THREE.Line(geo, new THREE.LineDashedMaterial({
      color: 0xffd54f, dashSize: 1.6, gapSize: 1.1 }));
    this.lineMesh.computeLineDistances();
    g.scene.add(this.lineMesh);
    // Label sprite: a small canvas texture reading OFFSIDE LINE.
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 48;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, 256, 48);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('OFFSIDE LINE', 128, 34);
    const tex = new THREE.CanvasTexture(cv);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
    spr.scale.set(9, 1.7, 1);
    spr.position.set(0, 3.4, -PITCH.wid / 2 + 2);
    this.label = spr;
    g.scene.add(spr);
  }
  update() {
    const x = this.lineX('away');
    this.lineMesh.position.x = x;
    this.label.position.x = x;
    if (this.flagTimer > 0) {
      this.flagTimer -= 1 / 60;
      if (this.flagTimer <= 0) { this.flagged = null; this.game.hud.setBanner(''); }
    }
  }
  flagOffside(receiver) {
    this.flagged = receiver;
    this.flagTimer = 4;
    const g = this.game;
    g.crowd.bump(-6);
    g.setPieces.freeKick('away', receiver.x, receiver.z);
    // Banner AFTER the free-kick setup, or the setup text overwrites it.
    g.hud.setBanner('OFFSIDE — NO GOAL', '#ff5252');
  }
}
