// Stamina: per-player drain and recovery. Sprinting and pressing drain it;
// drained players are slower and misplace passes. Players recover SLOWLY
// when they are off the ball (far from play) — a tired winger who stops
// chasing gets his legs back, a presser who never stops does not.
// Halftime restores some. A substitution swaps a drained player for a
// fresh one at 96% and lifts the stamina of his flank.
export class Stamina {
  static drainSprint(p, dt) { p.stamina = Math.max(0, p.stamina - 9 * dt); }
  static drainPress(p, dt, rate = 4) { p.stamina = Math.max(0, p.stamina - rate * dt); }
  // Slow recovery, only for players off the ball — the visible trade-off
  // behind HIGH PRESS: pressers never get this recovery.
  static recover(p, dt) { p.stamina = Math.min(100, p.stamina + 0.8 * dt); }
  static halftime(players) {
    for (const p of players) p.stamina = Math.min(100, p.stamina + 18);
  }
  // Below 35 a player is FATIGUED: the tag shows on the HUD strip.
  static isFatigued(p) { return p.stamina < 35; }
  // Pace and pass accuracy both scale with stamina.
  static paceFactor(p) { return 0.55 + 0.45 * (p.stamina / 100); }
  static passError(p) { return (100 - p.stamina) / 100 * 2.2; } // metres of error
  static teamTotal(players) {
    return Math.round(players.reduce((a, p) => a + p.stamina, 0) / players.length);
  }
}
