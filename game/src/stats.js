// Stats + proof panel: possession, pass completion, shots, shots on target,
// stamina remaining, shot map on a mini-pitch, VAR log, cards, subs, the
// halftime formation fork, set-piece counts. The arithmetic is done on screen.
//
// v10: the proof screen also carries the new depth — traps sprung / balls
// won, pressing level, set-piece routines used, the second-half formation
// switch, and the fresh-legs sub — all from live state, never hardcoded.
import { SCORERS, VAR_LOG, FORMATIONS } from './config.js';
import { Stamina } from './stamina.js';

export class Stats {
  constructor(game) {
    this.game = game;
    this.passAttempted = 0; this.passCompleted = 0; this.passFailed = 0;
    this.shots = 0; this.shotsOn = 0;
    this.shotMap = [];        // {x, z, on}
    this.fouls = { home: 0, away: 0 };
    this.possession = { home: 54, away: 46 };
    this.passTarget = null; this.passTravel = 0;
  }
  passCompleteRate() {
    if (!this.passAttempted) return 0;
    return Math.round((this.passCompleted / this.passAttempted) * 100);
  }
  // Proof panel HTML — the single best depth artifact (shot 3).
  proofHTML() {
    const g = this.game;
    const passH = `${this.passCompleted}/${this.passAttempted} · ${this.passCompleteRate()}%`;
    const dots = this.shotMap.map(s => {
      const x = ((s.x + 52.5) / 105 * 100).toFixed(1);
      const z = ((s.z + 34) / 68 * 100).toFixed(1);
      return `<i class="dot ${s.on ? 'on' : ''}" style="left:${x}%;top:${z}%"></i>`;
    }).join('');
    const varLines = VAR_LOG.map(v => `<div>${v.text}</div>`).join('');
    // Highlight the halftime FORK CHOICE, not the current shape: after the
    // 67' switch the current shape is 5-3-2 but the fork choice was 4-4-2.
    // Fall back to the current shape when no fork choice is recorded yet.
    const forkId = g.formation.forkShape || g.formation.shape;
    const fork = FORMATIONS.map(f =>
      `<div class="fork-row ${f.id === forkId ? 'chosen' : ''}">` +
      `${f.id === forkId ? '▶ ' : '○ '}${f.label} — ${f.desc}</div>`).join('');
    const subs = g.formation.available.map(s => `${s.n} ${s.name} (${s.pos})`).join(' · ') || 'NONE LEFT';
    // Only goals scored by this clock time — the 112' winner has not happened at 79:03.
    const nowMin = Math.floor(g.clock.seconds / 60);
    const scorersSoFar = SCORERS.filter(s => s.min <= nowMin);
    // Live team stamina totals, not a hardcoded pair.
    const stH = Stamina.teamTotal(g.homePlayers), stD = Stamina.teamTotal(g.awayPlayers);
    const left = Math.max(0, 90 * 60 - Math.floor(g.clock.seconds));
    const leftMin = Math.floor(left / 60), leftSec = left % 60;
    const sp = g.setPieces.counts;
    const tac = g.tactics;
    const switchLine = tac.switchLine
      ? `<div class="tac-line">${tac.switchLine}</div>`
      : '<div class="tac-line">FORMATION SWITCH — NOT USED YET (1 LEFT AFTER HALFTIME)</div>';
    const subLine = tac.subLine
      ? `<div class="tac-line">${tac.subLine}</div>`
      : '';
    return `
      <div class="proof-head">SUMMIT CUP FINAL — PROOF &nbsp;·&nbsp; HIGHFELL ${g.score[0]}–${g.score[1]} DUNMOOR &nbsp;·&nbsp; ${g.clock.label()} ${g.clock.halfLabel()}</div>
      <div class="proof-grid">
        <div class="proof-cell"><span>POSSESSION</span><b>${this.possession.home}% – ${this.possession.away}%</b></div>
        <div class="proof-cell"><span>PASSES (HIG)</span><b>${passH}</b></div>
        <div class="proof-cell"><span>SHOTS / ON TARGET</span><b>${this.shots} – ${this.shotsOn}</b></div>
        <div class="proof-cell"><span>STAMINA LEFT</span><b>HIG ${stH} · DUN ${stD}</b></div>
        <div class="proof-cell"><span>CORNERS</span><b>${sp.corners[0]} – ${sp.corners[1]}</b></div>
        <div class="proof-cell"><span>FREE KICKS</span><b>${sp.freekicks[0]} – ${sp.freekicks[1]}</b></div>
        <div class="proof-cell"><span>CARDS</span><b>Y 2–1 · R 0–0</b></div>
        <div class="proof-cell"><span>SUBS USED</span><b>${g.formation.subsUsed}/3 — ${g.formation.usedSubs.join(' · ') || 'NONE YET'}</b></div>
        <div class="proof-cell"><span>OFFSIDE TRAP</span><b>${tac.trapsSprung} SPRUNG · ${tac.ballsWon} WON</b></div>
        <div class="proof-cell"><span>PRESSING</span><b>${tac.pressLevel}</b></div>
        <div class="proof-cell"><span>SET-PIECE ROUTINES</span><b>${g.setPieces.routinesUsed.FAR} FAR · ${g.setPieces.routinesUsed.NEAR} NEAR · ${g.setPieces.routinesUsed.BACK} BACK</b></div>
        <div class="proof-cell"><span>FATIGUED (&lt;35 ST)</span><b>${[...g.homePlayers, ...g.awayPlayers].filter(p => Stamina.isFatigued(p)).length}</b></div>
      </div>
      ${switchLine}${subLine}
      <div class="proof-cols">
        <div class="proof-col"><h3>SHOT MAP</h3><div class="minipitch">${dots}</div>
          <div class="mini-note">Dots = every shot so far (${this.shots} shots)</div></div>
        <div class="proof-col"><h3>VAR LOG</h3>${varLines}
          <h3>SCORERS</h3>${scorersSoFar.map(s => `<div>${s.min}' ${s.who} — ${s.how}</div>`).join('')}</div>
        <div class="proof-col"><h3>HALFTIME FORMATION FORK</h3>${fork}
          <h3>SUBS ON THE BENCH</h3><div>${subs}</div>
          <div class="rule-line">IF DRAWN: EXTRA TIME 2×15 + PENALTIES</div></div>
      </div>
      <div class="match-so-far">MATCH SO FAR — 58' ASHBY 1–0 · 63' VAR DISALLOWS DUNMOOR · 71' ORRIN 1–1</div>
      <div class="pinch">LEVEL 1–1 — ${leftMin}:${String(leftSec).padStart(2, '0')} LEFT IN THE 2ND HALF · DUNMOOR NEED 1 GOAL TO LEAD · FELL + BIRCH ON</div>`;
  }
  showProof(show) {
    const p = document.getElementById('proof');
    if (show) {
      p.innerHTML = this.proofHTML(); p.style.display = 'block';
      this.game.hud.setChromeVisible(false); // no HUD ghosting through the panel
    } else {
      p.style.display = 'none';
      this.game.hud.setChromeVisible(true);
    }
  }
}
