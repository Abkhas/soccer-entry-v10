// Match clock: two 45:00 halves, halftime fork, full time at 90:00.
// Extra time and penalties live in extra_time.js; this file owns the clock itself.
import { HALF_LEN, FULL_REG, fmtClock } from './config.js';

export class MatchClock {
  constructor() {
    this.seconds = 0;          // match seconds, 0 .. 120:00
    this.phase = 'play';       // play | halftime | break | fulltime | pens
    this.half = 1;             // 1 | 2 | 3 (ET1) | 4 (ET2)
    this.paused = false;
    this._lastNow = null;
  }
  halfLabel() {
    if (this.phase === 'fulltime') return 'FULL TIME (AET)';
    if (this.phase === 'halftime') return 'HALF TIME';
    if (this.half <= 2) return this.half === 1 ? '1ST HALF' : '2ND HALF';
    return 'EXTRA TIME';
  }
  // Advance by real dt (seconds). Returns an event string or null.
  // Guards the v5 bug: a negative / non-finite dt (first rAF stamp predating
  // module evaluation) must never move the clock backwards or snap a phase.
  tick(dt) {
    if (this.paused || this.phase === 'fulltime' || this.phase === 'pens') return null;
    if (!Number.isFinite(dt) || dt <= 0) return null;
    const prev = this.seconds;
    this.seconds += dt;
    if (this.phase === 'halftime') return null;
    // Forward crossings only: halftime at 45:00, full time at 90:00 (or 120:00 in ET).
    if (prev < HALF_LEN && this.seconds >= HALF_LEN && this.half === 1) {
      this.seconds = HALF_LEN;
      this.phase = 'halftime';
      this.half = 2;
      return 'halftime';
    }
    if (this.half === 2 && prev < FULL_REG && this.seconds >= FULL_REG) {
      this.seconds = FULL_REG;
      return 'reg-end';
    }
    if (this.half >= 3 && prev < FULL_REG + 2 * 15 * 60 && this.seconds >= FULL_REG + 2 * 15 * 60) {
      this.seconds = FULL_REG + 2 * 15 * 60;
      return 'et-end';
    }
    return null;
  }
  startSecondHalf() { this.phase = 'play'; }
  startExtraTime() { this.half = 3; this.phase = 'play'; }
  label() { return fmtClock(Math.min(this.seconds, 120 * 60)); }
}
