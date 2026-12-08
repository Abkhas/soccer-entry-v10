// Tactics: the visible offside trap, pressing intensity, and the
// second-half formation switch. Every one of these is a real simulation
// state with a HUD readout — not a menu label. The trap is a band on the
// pitch ahead of the defensive line; pressing is a three-level setting
// with a real stamina trade-off; the switch is a one-time second-half
// decision recorded on the proof screen.
import { PITCH } from './config.js';

export const PRESS_LEVELS = ['HIGH PRESS', 'BALANCED', 'DROP OFF'];

export class Tactics {
  constructor(game) {
    this.game = game;
    this.pressLevel = 'BALANCED';   // HIGH PRESS | BALANCED | DROP OFF
    this.trapArmed = false;
    this.trapsSprung = 0;
    this.ballsWon = 0;
    this._trapCooldown = 0;
    this.switchLine = '';           // e.g. FORMATION SWITCH 67' — 4-4-2 → 5-3-2
    this.subLine = '';              // e.g. SUB 71' — FRESH LEGS, STAMINA 96%
    this._buildZoneMesh();
  }

  // Stamina cost of pressing, per second, by level. HIGH PRESS wins the
  // ball higher up but burns stamina; DROP OFF saves legs but concedes space.
  pressDrain() {
    if (this.pressLevel === 'HIGH PRESS') return 7;
    if (this.pressLevel === 'DROP OFF') return 2;
    return 4;
  }
  // How hard the AI presser closes the carrier, by level.
  pressUrgency() {
    if (this.pressLevel === 'HIGH PRESS') return 1.0;
    if (this.pressLevel === 'DROP OFF') return 0.35;
    return 0.75;
  }
  cyclePress() {
    const i = PRESS_LEVELS.indexOf(this.pressLevel);
    this.pressLevel = PRESS_LEVELS[(i + 1) % PRESS_LEVELS.length];
    const g = this.game;
    g.hud.setBanner(`PRESSING — ${this.pressLevel}`, '#ffd54f');
    this.renderHud();
    return this.pressLevel;
  }
  pressLabel() { return this.pressLevel; }

  toggleTrap() {
    this.trapArmed = !this.trapArmed;
    this._zoneMesh.visible = this.trapArmed;
    const g = this.game;
    if (this.trapArmed) {
      g.hud.setBanner('TRAP ZONE — ARMED', '#ffd54f');
    } else {
      g.hud.setBanner('TRAP ZONE — OFF', '#ffffff');
    }
    this.renderHud();
    return this.trapArmed;
  }

  // The trap zone: a translucent amber band just ahead of the offside line,
  // with a floating label. It follows the live defensive line.
  _buildZoneMesh() {
    const g = this.game;
    const geo = new THREE.PlaneGeometry(12, PITCH.wid);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf5a623, transparent: true, opacity: 0.28, side: THREE.DoubleSide,
    });
    this._zoneMesh = new THREE.Mesh(geo, mat);
    this._zoneMesh.rotation.x = -Math.PI / 2;
    this._zoneMesh.position.set(0, 0.05, 0);
    this._zoneMesh.visible = false;
    g.scene.add(this._zoneMesh);
    // No floating label: at this camera a sprite label lands behind the
    // centred banner/VAR line or clips at the frame edge. The amber band
    // plus the tactics line ("TRAP ZONE — ARMED") name the zone instead.
  }

  // Place the trap-zone band over a given defensive line (used by the
  // staged shots, where the live update loop is frozen).
  placeTrapZone(lineX) {
    this._zoneMesh.position.x = lineX + 6;
    this._zoneMesh.visible = this.trapArmed;
  }

  // The trap line is the defensive line WITHOUT the keeper and WITHOUT
  // the ball carrier: a carrier ahead of his own defenders is exactly
  // what the trap catches. (The offside line cannot be used here — it
  // counts the carrier himself, so carrier.x > lineX could never hold.)
  trapLineX() {
    const g = this.game;
    const carrier = g.ball.carrier;
    const xs = g.awayPlayers
      .filter(p => !p.sentOff && p.pos !== 'GK' && p !== carrier)
      .map(p => p.x).sort((a, b) => a - b);
    if (xs.length >= 2) return xs[xs.length - 2];
    if (xs.length === 1) return xs[0];
    return PITCH.len / 2;
  }

  // Live trap check, run every frame: an away carrier who dribbles into
  // the armed zone is caught — the trap springs, the nearest home player
  // wins the ball, the counters move.
  update(dt) {
    if (this._trapCooldown > 0) this._trapCooldown -= dt;
    const g = this.game;
    const lineX = this.trapLineX();
    this._zoneMesh.position.x = lineX + 6;
    if (!this.trapArmed || this._trapCooldown > 0) return;
    const carrier = g.ball.carrier;
    if (!carrier || carrier.team !== 'away' || g.ball.pendingShot) return;
    if (carrier.x > lineX && carrier.x < lineX + 12) this.springTrap(carrier);
  }

  springTrap(carrier) {
    const g = this.game;
    this.trapsSprung++;
    this.ballsWon++;
    this._trapCooldown = 6; // one spring per passage of play
    // Nearest home outfield player wins the ball on the spot.
    let best = null, bd = 1e9;
    for (const p of g.homePlayers) {
      if (p.sentOff || p.pos === 'GK') continue;
      const d = p.distTo(carrier.x, carrier.z);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) {
      g.ball.carrier = best; g.ball.free = false; g.ball.freeTimer = 0.6;
      g.setControlled(best);
    }
    g.hud.setBanner('TRAP SPRUNG! — BALL WON', '#ffd54f');
    g.crowd.bump(10);
    this.renderHud();
  }

  recordSwitch(fromLabel, toLabel, min) {
    this.switchLine = `FORMATION SWITCH ${min}' — ${fromLabel} → ${toLabel}`;
  }
  recordSub(name, min, stamina) {
    this.subLine = `SUB ${min}' — ${name}, FRESH LEGS, STAMINA ${stamina}%`;
  }
  trapsLine() { return `TRAPS SPRUNG ${this.trapsSprung} · BALLS WON ${this.ballsWon}`; }

  renderHud() {
    const g = this.game;
    const trap = this.trapArmed ? 'TRAP ZONE — ARMED' : 'TRAP ZONE — OFF';
    g.hud.setTactics(
      `PRESS ${this.pressLevel} · ${trap} · TRAPS ${this.trapsSprung} · WON ${this.ballsWon}`);
  }
}
