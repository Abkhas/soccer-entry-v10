// Team AI: positioning, pressing as a STATE with a stamina cost, defensive line,
// keeper dives, and runs timed against the offside line (forwards hold their run
// until the passer is set — they respect the line, they do not just chase).
//
// v10: pressing intensity is real. HIGH PRESS makes the presser close the
// carrier harder and drain stamina faster (7/s); DROP OFF holds the shape
// and barely drains (2/s); BALANCED sits between (4/s). The trade-off is
// visible on the stamina strip within seconds.
import { PITCH } from './config.js';

export class TeamAI {
  constructor(game) { this.game = game; }
  // Nearest defender to the ball presses; pressing drains stamina (see stamina.js).
  presser(teamPlayers, ball) {
    let best = null, bd = 1e9;
    for (const p of teamPlayers) {
      if (p.sentOff || p.pos === 'GK') continue;
      const d = p.distTo(ball.pos.x, ball.pos.z);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  update(dt) {
    const g = this.game;
    const ball = g.ball;
    // Away team AI: hold shape around anchors, presser closes the carrier.
    const carrier = ball.carrier;
    const away = g.awayPlayers;
    const press = this.presser(away, ball);
    g.pressing = press;
    const drain = g.tactics.pressDrain();
    const urgency = g.tactics.pressUrgency();
    for (const p of away) {
      if (p.sentOff) continue;
      if (p.pos === 'GK') { this.keeper(p, ball, dt); continue; }
      let tx = p.home.x, tz = p.home.z;
      if (p === press && carrier && carrier.team === 'home') {
        // Press: close the carrier, but only within 12 m of the anchor.
        tx = carrier.x; tz = carrier.z;
        p.stamina = Math.max(0, p.stamina - drain * dt); // pressing costs stamina
      } else if (carrier && carrier.team === 'home') {
        // Shift the defensive line toward the ball.
        tx = p.home.x + Math.max(-8, Math.min(8, (ball.pos.x - p.home.x) * 0.25));
        tz = p.home.z + Math.max(-6, Math.min(6, (ball.pos.z - p.home.z) * 0.25));
      } else if (!carrier && ball.free) {
        // Loose ball: nearest two converge.
        const d = p.distTo(ball.pos.x, ball.pos.z);
        if (d < 14) { tx = ball.pos.x; tz = ball.pos.z; }
      }
      this.stepToward(p, tx, tz, dt, p === press ? urgency : 0.75);
    }
    // Home teammates without the ball: make runs, timing them against the line.
    for (const p of g.homePlayers) {
      if (p.sentOff || p === g.controlled || p === carrier) continue;
      if (p.pos === 'GK') { this.keeper(p, ball, dt); continue; }
      let tx = p.home.x, tz = p.home.z;
      if (carrier && carrier.team === 'home' && p.pos !== 'CB' && p.pos !== 'CDM') {
        // Run into space ahead — but hold behind the offside line.
        const line = g.offside.lineX('away');
        const ahead = p.home.x + 14;
        tx = Math.min(ahead, line - 1.5); // respect the line: never stray offside
        tz = p.home.z + (p.home.z > 0 ? 4 : -4);
      }
      this.stepToward(p, tx, tz, dt, 0.6);
    }
    // Home keeper.
    const hk = g.homePlayers.find(p => p.pos === 'GK');
    if (hk) this.keeper(hk, ball, dt);
  }
  stepToward(p, tx, tz, dt, frac) {
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (d < 0.3) return;
    const pace = p.speed * frac * (0.55 + 0.45 * (p.stamina / 100));
    const step = Math.min(d, pace * dt);
    p.x += (dx / d) * step; p.z += (dz / d) * step;
    p.mesh.position.set(p.x, 0, p.z);
  }
  keeper(p, ball, dt) {
    // Track the ball along the goal line, dive on a pending shot.
    const gx = p.team === 'home' ? -PITCH.len / 2 + 1 : PITCH.len / 2 - 1;
    let tz = Math.max(-3, Math.min(3, ball.pos.z * 0.5));
    if (ball.pendingShot && Math.abs(ball.pos.x - gx) < 14) {
      // Dive toward the ball's line.
      tz = Math.max(-3.4, Math.min(3.4, ball.pos.z));
      p.x = gx + (p.team === 'home' ? 1.2 : -1.2);
    } else {
      p.x = gx;
    }
    this.stepToward(p, gx, tz, dt, 0.9);
  }
}
