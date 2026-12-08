// Scoreboard + HUD: score, clock, half, cards, stamina strip, pass/shot
// meters, crowd meter, banners, VAR line. Every number on a shot must match
// its own HUD — this file is the single writer for all of them.
//
// v10: the stamina strip tags FATIGUED players (stamina < 35) in red, the
// tactics line shows press level + trap state + traps sprung / balls won,
// and the routine line names the set-piece routine in play. Both meters
// always print the charged power as a number (POWER 62%).
import { Stamina } from './stamina.js';

export class Scoreboard {
  constructor(game) {
    this.game = game;
    this.el = id => document.getElementById(id);
  }
  renderScoreboard() {
    const g = this.game;
    this.el('sb-home').textContent = 'HIGHFELL';
    this.el('sb-away').textContent = 'DUNMOOR';
    this.el('sb-score').textContent = `${g.score[0]}–${g.score[1]}`;
    this.el('sb-clock').textContent = g.clock.label();
    this.el('sb-half').textContent = g.clock.halfLabel();
    const y = g.cards.count('home', 'yellow'), ya = g.cards.count('away', 'yellow');
    const r = g.cards.count('home', 'red'), ra = g.cards.count('away', 'red');
    this.el('sb-cards').textContent =
      (y || r) || (ya || ra) ? `CARDS  HIG Y${y} R${r} · DUN Y${ya} R${ra}` : 'CARDS  HIG Y0 R0 · DUN Y0 R0';
    this.el('sb-subs').textContent = g.formation.subsLine();
    this.renderStamina();
  }
  renderStamina() {
    const g = this.game;
    const near = [...g.homePlayers, ...g.awayPlayers]
      .filter(p => !p.sentOff)
      .sort((a, b) => a.distTo(g.ball.pos.x, g.ball.pos.z) - b.distTo(g.ball.pos.x, g.ball.pos.z))
      .slice(0, 5);
    const rows = near.map(p => {
      const tag = p.team === 'home' ? 'HIG' : 'DUN';
      const w = Math.round(p.stamina);
      const fat = Stamina.isFatigued(p) ? '<i class="fat">FATIGUED</i>' : '';
      return `<div class="st-row"><span>${tag} ${p.number} ${p.name}</span>` +
        `<span class="st-bar"><i style="width:${w}%"></i></span><b>ST ${w}</b>${fat}</div>`;
    }).join('');
    this.el('stamina').innerHTML = '<div class="st-title">STAMINA — NEAR BALL</div>' + rows;
    this.el('st-totals').textContent =
      `TEAM STAMINA  HIG ${Stamina.teamTotal(g.homePlayers)} · DUN ${Stamina.teamTotal(g.awayPlayers)}`;
  }
  setPassMeter(charge, offside) {
    const m = this.el('pass-meter');
    m.style.display = charge > 0 ? 'block' : 'none';
    m.querySelector('i').style.width = Math.round(charge * 100) + '%';
    m.querySelector('b').textContent = offside
      ? `PASS POWER ${Math.round(charge * 100)}% — RECEIVER OFFSIDE`
      : `PASS POWER ${Math.round(charge * 100)}%`;
    m.classList.toggle('off', !!offside);
  }
  setShotMeter(charge) {
    const m = this.el('shot-meter');
    m.style.display = charge > 0 ? 'block' : 'none';
    m.querySelector('i').style.width = Math.round(charge * 100) + '%';
    m.querySelector('b').textContent = `SHOT POWER ${Math.round(charge * 100)}%`;
  }
  setBanner(text, color = '#ffffff') {
    const b = this.el('banner');
    b.style.display = text ? 'block' : 'none';
    b.textContent = text;
    b.style.color = color;
    b.style.borderColor = color;
  }
  setVar(text) {
    const v = this.el('var-line');
    v.style.display = text ? 'block' : 'none';
    v.textContent = text;
  }
  setCrowd(level) {
    const c = this.el('crowd-meter');
    c.querySelector('i').style.width = Math.round(level) + '%';
    c.querySelector('b').textContent = `CROWD ${Math.round(level)}`;
  }
  setChromeVisible(v) {
    for (const id of ['scoreboard', 'stamina-box', 'controls', 'crowd-meter',
      'press-line', 'ball-height', 'banner', 'var-line', 'pass-meter', 'shot-meter',
      'tactics-line', 'routine-line']) {
      const e = this.el(id);
      if (e) e.style.display = v ? '' : 'none';
    }
    // Meters that are display:block by default need restoring explicitly.
    if (v) { this.el('crowd-meter').style.display = 'block'; this.el('controls').style.display = 'block'; }
  }
  setPress(name) {
    const p = this.el('press-line');
    p.style.display = name ? 'block' : 'none';
    if (name) p.textContent = `PRESSING — ${name} (T) · PRESS DRAINS STAMINA`;
  }
  // Tactics line (top right): press level, trap state, traps sprung / balls won.
  setTactics(text) {
    const e = this.el('tactics-line');
    e.style.display = text ? 'block' : 'none';
    if (text) e.textContent = text;
  }
  // Set-piece routine line, under the banner.
  setRoutine(text) {
    const e = this.el('routine-line');
    e.style.display = text ? 'block' : 'none';
    if (text) e.textContent = text;
  }
  setShotHeight(h) {
    const e = this.el('ball-height');
    e.style.display = h > 0.3 ? 'block' : 'none';
    if (h > 0.3) e.textContent = `BALL H ${h.toFixed(1)}m`;
  }
}
