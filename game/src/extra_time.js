// Extra time + penalties: the fallback when a cup final is drawn.
// 2 x 15:00, then 5 kicks each, sudden death. The staged winner came at 112',
// so the proof screen can promise penalties without ever needing them.
import { FULL_REG, ET_LEN } from './config.js';

export class ExtraTime {
  constructor(clock) { this.clock = clock; this.pens = null; }
  // Called when 90:00 is reached drawn. Returns 'et' or 'fulltime'.
  onRegEnd(drawn) {
    if (!drawn) { this.clock.phase = 'fulltime'; return 'fulltime'; }
    this.clock.startExtraTime();
    return 'et';
  }
  // ET half-time at 105:00; ET end at 120:00.
  onEtTick() {
    const s = this.clock.seconds;
    if (this.clock.half === 3 && s >= FULL_REG + ET_LEN) { this.clock.half = 4; return 'et-halftime'; }
    if (this.clock.half === 4 && s >= FULL_REG + 2 * ET_LEN) return 'et-end';
    return null;
  }
  startShootout() {
    this.clock.phase = 'pens';
    this.pens = { home: 0, away: 0, taken: [0, 0], round: 1, winner: null };
    return this.pens;
  }
  // Deterministic shootout for the live game: alternate kicks, home first.
  takeKick(team, scored) {
    const p = this.pens; if (!p) return null;
    p.taken[team] += 1;
    if (scored) p[team === 0 ? 'home' : 'away'] += 1;
    if (p.taken[0] >= 5 && p.taken[1] >= 5) {
      if (p.home !== p.away) p.winner = p.home > p.away ? 'HIGHFELL' : 'DUNMOOR';
    }
    return p;
  }
  ruleLine() { return 'IF DRAWN: EXTRA TIME 2×15 + PENALTIES'; }
}
