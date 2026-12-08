// Set pieces: corners + free kicks with a wall, an aim arrow, and now a
// CHOICE. Every dead ball offers three routines — NEAR POST / FAR POST /
// BACK POST (keys 1/2/3) — the chosen routine is named on screen and the
// runners visibly move to that zone. On a defensive free kick the wall
// can jump: press J at the right moment and the wall rises; mistime it
// and the wall stays down. Counts and routines used are tracked and shown
// on the proof screen.
import { PITCH } from './config.js';

export const ROUTINES = [
  { id: 'NEAR', label: 'NEAR POST', keys: '1' },
  { id: 'FAR', label: 'FAR POST', keys: '2' },
  { id: 'BACK', label: 'BACK POST', keys: '3' },
];
// Delivery targets at the attacking goal (+x), by routine.
const ROUTINE_TARGET = {
  NEAR: { x: PITCH.len / 2 - 6, z: -2.5 },
  FAR: { x: PITCH.len / 2 - 6, z: 2.5 },
  BACK: { x: PITCH.len / 2 - 14, z: 12 },
};

export class SetPieces {
  constructor(game) {
    this.game = game;
    this.phase = null;        // null | 'freekick' | 'corner'
    this.counts = { corners: [5, 3], freekicks: [8, 6] };
    this.routine = null;      // 'NEAR' | 'FAR' | 'BACK'
    this.routinesUsed = { NEAR: 0, FAR: 0, BACK: 0 };
    this.wall = [];           // wall player meshes
    this.arrow = null;
    this.wallJumped = false;  // did the wall jump on this free kick?
    this._wallJumpTimer = 0;
    this._wallBaseY = 0;
  }
  freeKick(defending, x, z) {
    const g = this.game;
    this.phase = 'freekick';
    this.counts.freekicks[defending === 'home' ? 0 : 1]++;
    this.routine = null;
    this.wallJumped = false;
    // Ball at the offence spot, taker behind it, wall between ball and goal.
    g.ball.place(Math.max(-40, Math.min(40, x)), Math.max(-20, Math.min(20, z)));
    this.buildWall(g.ball.pos.x, g.ball.pos.z, defending);
    this.buildArrow(g.ball.pos.x, g.ball.pos.z);
    g.hud.setBanner('FREE KICK — PICK A ROUTINE: 1 NEAR · 2 FAR · 3 BACK POST', '#ffffff');
    g.hud.setRoutine('SET PIECE — CHOOSE A ROUTINE (1/2/3)');
    // Taker: nearest home player behind the ball.
    const taker = g.homePlayers.filter(p => !p.sentOff && p.pos !== 'GK')
      .sort((a, b) => a.distTo(g.ball.pos.x, g.ball.pos.z) - b.distTo(g.ball.pos.x, g.ball.pos.z))[0];
    if (taker) { taker.setPos(g.ball.pos.x - 3, g.ball.pos.z + 1); g.controlled = taker; g.controlled.ring.visible = true; }
  }
  corner(attacking) {
    const g = this.game;
    this.phase = 'corner';
    this.counts.corners[attacking === 'home' ? 0 : 1]++;
    this.routine = null;
    const cx = attacking === 'home' ? PITCH.len / 2 - 1 : -PITCH.len / 2 + 1;
    const cz = PITCH.wid / 2 - 1;
    g.ball.place(cx, cz);
    this.buildArrow(cx, cz);
    g.hud.setBanner('CORNER — PICK A ROUTINE: 1 NEAR · 2 FAR · 3 BACK POST', '#ffffff');
    g.hud.setRoutine('SET PIECE — CHOOSE A ROUTINE (1/2/3)');
  }
  // Choose a delivery routine: runners move to the zone, the choice is
  // named on screen, the count is kept for the proof screen.
  chooseRoutine(id, silent = false) {
    const g = this.game;
    if (!this.phase) return null;
    const r = ROUTINES.find(x => x.id === id);
    if (!r) return null;
    this.routine = id;
    this.routinesUsed[id]++;
    const kind = this.phase === 'corner' ? 'CORNER' : 'FREE KICK';
    const t = ROUTINE_TARGET[id];
    // Runners visibly move to the chosen zone near the attacking goal —
    // never the flagged forward beyond the offside line (he stays put).
    const lineX = g.offside.lineX('away');
    const runners = g.homePlayers
      .filter(p => !p.sentOff && p.pos !== 'GK' && p !== g.controlled && p.x <= lineX)
      .sort((a, b) => a.distTo(t.x, t.z) - b.distTo(t.x, t.z)).slice(0, 3);
    runners.forEach((p, i) => p.setPos(t.x - 4 - i * 3, t.z + (i - 1) * 4));
    this.buildArrow(g.ball.pos.x, g.ball.pos.z, t);
    g.hud.setRoutine(`${kind} — ${r.label} ROUTINE`);
    if (!silent) g.hud.setBanner(`${kind} — ${r.label} ROUTINE`, '#ffd54f');
    return r;
  }
  routinesLine() {
    const u = this.routinesUsed;
    return `ROUTINES  NEAR ×${u.NEAR} · FAR ×${u.FAR} · BACK ×${u.BACK}`;
  }
  // Wall jump (defensive free kick): press J while the taker is set. The
  // wall rises for half a second — timed right it blocks the shot's line,
  // mistimed (pressed twice, or after the kick) it stays down.
  jumpWall() {
    const g = this.game;
    if (this.phase !== 'freekick' || this.wall.length === 0) return false;
    if (this._wallJumpTimer > 0) { // already jumped — second press is too late
      g.hud.setBanner('WALL STAYS DOWN — TOO LATE', '#ff5252');
      return false;
    }
    this.wallJumped = true;
    this._wallJumpTimer = 0.5;
    for (const p of this.wall) p.mesh.position.y = 0.9;
    g.hud.setBanner('WALL JUMP! — TIMED', '#ffd54f');
    return true;
  }
  update(dt) {
    if (this._wallJumpTimer > 0) {
      this._wallJumpTimer -= dt;
      if (this._wallJumpTimer <= 0) {
        for (const p of this.wall) p.mesh.position.y = this._wallBaseY;
      }
    }
  }
  // Take the set piece: the ball is delivered to the chosen routine's zone
  // (or straight on if no routine was picked), with the charged power.
  take(charge) {
    const g = this.game;
    const t = this.routine ? ROUTINE_TARGET[this.routine] : null;
    const tx = t ? t.x : PITCH.len / 2;
    const tz = t ? t.z : 0;
    const speed = 14 + charge * 16;
    g.ball.kick(tx, tz, speed, 1.2, false);
    g.stats.shots++;
    g.stats.shotMap.push({ x: g.ball.pos.x, z: g.ball.pos.z, on: true });
    const kind = this.phase === 'corner' ? 'CORNER' : 'FREE KICK';
    const rn = this.routine ? ` — ${this.routine} POST ROUTINE` : '';
    g.hud.setBanner(`${kind} DELIVERED${rn}`, '#ffd54f');
    this.clear();
  }
  buildWall(bx, bz, defending) {
    const g = this.game;
    this.clearWall();
    const goalX = defending === 'home' ? -PITCH.len / 2 : PITCH.len / 2;
    const defs = (defending === 'home' ? g.homePlayers : g.awayPlayers)
      .filter(p => !p.sentOff && p.pos !== 'GK').slice(0, 4);
    defs.forEach((p, i) => {
      const t = (i - 1.5) * 1.1;
      const wx = bx + (goalX - bx) * 0.12;
      p.setPos(wx, bz + t);
      this.wall.push(p);
    });
  }
  buildArrow(bx, bz, target = null) {
    const g = this.game;
    if (this.arrow) { g.scene.remove(this.arrow); this.arrow = null; }
    const tx = target ? target.x : bx + 12;
    const tz = target ? target.z : bz;
    const pts = [new THREE.Vector3(bx, 0.4, bz), new THREE.Vector3(tx, 1.2, tz)];
    this.arrow = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xffd54f }));
    g.scene.add(this.arrow);
  }
  clearWall() {
    for (const p of this.wall) p.mesh.position.y = this._wallBaseY;
    this.wall = [];
  }
  clear() {
    this.phase = null;
    this._wallJumpTimer = 0;
    const g = this.game;
    if (this.arrow) { g.scene.remove(this.arrow); this.arrow = null; }
    g.hud.setRoutine('');
  }
}
