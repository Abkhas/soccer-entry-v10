// Summit Cup Final — boot, game loop, wiring only. The systems live in their
// own files (match_clock, offside, var_review, cards, set_pieces, extra_time,
// formation, stamina, crowd, scoreboard, stats, passing, shooting, team_ai,
// tactics, snow).
import { HOME, AWAY, PITCH, FULL_REG, FULL_AET } from './config.js';
import { MatchClock } from './match_clock.js';
import { ExtraTime } from './extra_time.js';
import { Pitch } from './pitch.js';
import { Ball } from './ball.js';
import { Player } from './player.js';
import { TeamAI } from './team_ai.js';
import { Passing } from './passing.js';
import { Shooting } from './shooting.js';
import { Offside } from './offside.js';
import { VarReview } from './var_review.js';
import { Cards } from './cards.js';
import { SetPieces } from './set_pieces.js';
import { Formation } from './formation.js';
import { Tactics } from './tactics.js';
import { Snow } from './snow.js';
import { Stamina } from './stamina.js';
import { Crowd } from './crowd.js';
import { Scoreboard } from './scoreboard.js';
import { Stats } from './stats.js';
import { AudioSys } from './audio.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

export class Game {
  constructor() {
    this.score = [0, 0];
    this.clock = new MatchClock();
    this.extraTime = new ExtraTime(this.clock);
    this.staged = 0;
    this.aim = { x: 1, z: 0 };
    this.pressing = null;
    this.phase = 'play';
    this.proofOpen = false;
    this.fast = 1;
    this._lastNow = null;
    this._test = { goals: 0 };

    const params = new URLSearchParams(location.search);
    const fast = params.get('fast');
    if (fast !== null) this.fast = fast === '300' ? 300 : 10;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87b5e0); // alpine sky
    this.scene.fog = new THREE.Fog(0x87b5e0, 140, 260);
    this.camera = new THREE.PerspectiveCamera(50, 1280 / 720, 0.1, 500);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(1280, 720);
    this.renderer.shadowMap.enabled = true;
    document.getElementById('stage').appendChild(this.renderer.domElement);

    const sun = new THREE.DirectionalLight(0xfff2d9, 1.25);
    sun.position.set(40, 80, 30); sun.castShadow = true;
    this.scene.add(sun);
    this.scene.add(new THREE.AmbientLight(0xbfd9ff, 0.75));

    this.pitch = new Pitch(this.scene);
    this.ball = new Ball(this.scene);
    this.homePlayers = HOME.players.map(s => new Player(this.scene, 'home', s));
    this.awayPlayers = AWAY.players.map(s => new Player(this.scene, 'away', s));
    this.controlled = this.homePlayers.find(p => p.number === 10);
    this.controlled.ring.visible = true;
    this.ball.place(0, 0);
    this.ball.carrier = this.homePlayers.find(p => p.number === 10);
    this.ball.free = false;

    this.ai = new TeamAI(this);
    this.passing = new Passing(this);
    this.shooting = new Shooting(this);
    this.offside = new Offside(this);
    this.varReview = new VarReview(this);
    this.cards = new Cards(this);
    this.setPieces = new SetPieces(this);
    this.tactics = new Tactics(this);
    this.snow = new Snow(this.scene);
    this.formation = new Formation(this);
    this.crowd = new Crowd(this);
    this.stats = new Stats(this);
    this.audio = new AudioSys();
    this.hud = new Scoreboard(this);
    this.input = new Input(this);

    this.cameraFrame(1);
    this.hud.renderScoreboard();
    this.hud.setCrowd(this.crowd.level);
    this.tactics.renderHud();

    const shot = parseInt(params.get('shot') || '0', 10);
    if (shot >= 1 && shot <= 4) {
      applyShot(this, shot);
      // Staged shots freeze the clock: deterministic frames.
      this.staged = shot;
    }
    // Halftime panel: formation buttons + resume (also keys 1/2/3).
    document.getElementById('resume').addEventListener('click', () => this.resumeSecondHalf());
    document.querySelectorAll('#halftime .fork-btn').forEach(b =>
      b.addEventListener('click', () => this.formation.chooseShape(b.dataset.shape)));
    window.__game = this;
    requestAnimationFrame(t => this.frame(t));
  }

  resumeSecondHalf() {
    document.getElementById('halftime').style.display = 'none';
    this.clock.paused = false;
    this.clock.startSecondHalf();
    for (const p of [...this.homePlayers, ...this.awayPlayers]) {
      p.stamina = Math.min(100, p.stamina + 18); // halftime recovery
    }
    this.snow.setActive(true); // light flurries from the second half on
    this.audio.whistle();
    this.hud.renderScoreboard();
    this.tactics.renderHud();
  }

  cameraFrame(shot) {
    // Elevated broadcast camera: whole pitch, BOTH goals in one frame.
    const c = this.camera;
    if (shot === 4) { c.position.set(18, 30, 58); c.lookAt(10, 0, 0); }
    else if (shot === 2) { c.position.set(10, 26, 50); c.lookAt(16, 0, 0); }
    else { c.position.set(-8, 42, 74); c.lookAt(0, 0, 0); }
  }

  switchPlayer() {
    const c = this.ball.carrier;
    if (c && c.team === 'home') { this.setControlled(c); return; }
    let best = null, bd = 1e9;
    for (const p of this.homePlayers) {
      if (p.sentOff || p.pos === 'GK') continue;
      const d = p.distTo(this.ball.pos.x, this.ball.pos.z);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) this.setControlled(best);
  }
  setControlled(p) {
    if (this.controlled) this.controlled.ring.visible = false;
    this.controlled = p;
    p.ring.visible = true;
  }
  press() {
    // T: nearest home defender presses the carrier; a sprinting press from
    // behind is reckless — a yellow. Tackle resolves at close range.
    const carrier = this.ball.carrier;
    if (!carrier || carrier.team !== 'away') return;
    const d = this.controlled.distTo(carrier.x, carrier.z);
    if (d > 2.2) return;
    const reckless = this.input.keys['ShiftLeft'] || this.input.keys['ShiftRight'];
    const res = this.cards.tackle(this.controlled, carrier, reckless);
    if (res !== 'clean' || Math.random() < 0.6) {
      // Win the ball: 0.6 s grace so the tackler does not instantly re-lose it.
      this.ball.lastKicker = this.controlled;
      this.ball.carrier = this.controlled;
      this.ball.free = false;
      this.ball.freeTimer = 0.6;
      this.audio.kick();
    }
  }
  toggleProof() {
    this.proofOpen = !this.proofOpen;
    this.stats.showProof(this.proofOpen);
  }

  // Goal detection: ball crosses the goal line between the posts, low enough.
  checkGoal() {
    const b = this.ball;
    if (!b.pendingShot) return;
    const gx = PITCH.len / 2;
    if (b.pos.x >= gx - 0.4 && Math.abs(b.pos.z) <= PITCH.goalW / 2 && b.pos.y < PITCH.goalH + 0.6) {
      b.pendingShot = false;
      this.onGoal(this.controlled || this.homePlayers[9]);
    } else if (b.pos.x > gx + 3 || Math.abs(b.pos.z) > 40) {
      // Shot missed / saved: dead ball, goal kick.
      b.pendingShot = false;
      this.stats.shotsOn = Math.max(0, this.stats.shotsOn);
      this.hud.setBanner('WIDE — GOAL KICK', '#ffffff');
      this.ball.place(PITCH.len / 2 - 8, 0);
    }
  }
  onGoal(scorer) {
    const min = Math.floor(this.clock.seconds / 60) + 1;
    this.score[0]++;
    this.stats.shotsOn++;
    this._test.goals++;
    this.audio.crowdSwell();
    this.crowd.celebrate();
    this.crowd.confettiBurst(this.scene);
    this.pitch.crowdBounce(performance.now() / 1000);
    // The scorer is offside only if a forward strayed beyond the line.
    const off = scorer && this.offside.isOffside(scorer, this.ball.pos.x - 4);
    this.varReview.reviewGoal({ ...scorer, team: 'home' }, min, off);
    this.hud.renderScoreboard();
    this.ball.place(0, 0);
    this.ball.carrier = null; this.ball.free = true;
  }

  tryPickup() {
    const b = this.ball;
    if (b.carrier || b.pendingShot) return;
    if (b.freeTimer > 0) return; // 0.6 s grace after every release
    if (b.height > 1.2) return;
    const all = [...this.homePlayers, ...this.awayPlayers];
    let best = null, bd = 1.3;
    for (const p of all) {
      if (p.sentOff) continue;
      if (p === b.lastKicker && b.freeTimer > 0) continue;
      const d = p.distTo(b.pos.x, b.pos.z);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) {
      b.carrier = best; b.free = false;
      if (best.team === 'home') this.setControlled(best);
      if (this.stats.passTarget === best) {
        this.stats.passCompleted++;
        this.stats.passTarget = null;
      }
    }
  }

  frame(now) {
    requestAnimationFrame(t => this.frame(t));
    // Sane forward dt only (v5 bug: a stale first stamp froze the clock).
    if (this._lastNow === null) { this._lastNow = now; }
    let dt = (now - this._lastNow) / 1000;
    this._lastNow = now;
    if (!Number.isFinite(dt) || dt <= 0 || dt > 0.25) dt = 0.016;
    if (this.staged) dt = 0; // staged shots are frozen frames
    const simDt = dt * this.fast;

    if (simDt > 0) {
      // Controlled player movement.
      const mv = this.input.moveVec();
      if ((mv.dx || mv.dz) && this.controlled && !this.passing.charging && !this.shooting.charging) {
        const drain = this.controlled.move(mv.dx, mv.dz, simDt, mv.sprint);
        if (mv.sprint) this.controlled.stamina = Math.max(0, this.controlled.stamina - 9 * simDt);
      }
      this.passing.updateCharge(simDt);
      this.shooting.updateCharge(simDt);
      this.ai.update(simDt);
      this.ball.update(simDt);
      this.tryPickup();
      this.checkGoal();
      this.varReview.update(simDt);
      this.offside.update();
      this.tactics.update(simDt);
      this.setPieces.update(simDt);
      this.snow.update(simDt);
      this.crowd.update(simDt);
      // Clock + phases.
      const ev = this.clock.tick(simDt);
      if (ev === 'halftime') {
        this.audio.whistle();
        document.getElementById('halftime').style.display = 'block';
        this.clock.paused = true;
        this.hud.renderScoreboard();
      } else if (ev === 'reg-end') {
        const drawn = this.score[0] === this.score[1];
        if (this.extraTime.onRegEnd(drawn) === 'fulltime') this.endMatch(false);
        else { this.hud.setBanner('EXTRA TIME — 2×15', '#ffd54f'); this.hud.renderScoreboard(); }
      } else if (ev === 'et-end') {
        const drawn = this.score[0] === this.score[1];
        if (drawn) { this.extraTime.startShootout(); this.clock.phase = 'pens'; this.endMatch(true); }
        else this.endMatch(true);
      }
      // Stamina recovery for players far from the ball — slow, off the ball.
      for (const p of [...this.homePlayers, ...this.awayPlayers]) {
        if (p.distTo(this.ball.pos.x, this.ball.pos.z) > 25) {
          Stamina.recover(p, simDt);
        }
      }
      this.hud.renderStamina();
      this.hud.setCrowd(this.crowd.level);
      this.hud.setShotHeight(this.ball.height);
      if (this.pressing) this.pressing.pressMark.visible = true;
    }
    this.renderer.render(this.scene, this.camera);
  }

  endMatch(aet) {
    this.clock.phase = 'fulltime';
    this.audio.whistle();
    const ft = document.getElementById('fulltime');
    ft.style.display = 'block';
    this.hud.setChromeVisible(false); // no HUD ghosting through the overlay
    document.getElementById('ft-score').textContent = `${this.score[0]}–${this.score[1]}`;
    document.getElementById('ft-scorers').textContent =
      `ASHBY 58' · ORRIN 71' · FELL 112'${aet ? ' (AET)' : ''}`;
    this.hud.setBanner(`FULL TIME${aet ? ' (AET)' : ''} — HIGHFELL ${this.score[0]}–${this.score[1]} DUNMOOR`, '#ffd54f');
    this.hud.renderScoreboard();
  }
}

window.addEventListener('DOMContentLoaded', () => { new Game(); });
