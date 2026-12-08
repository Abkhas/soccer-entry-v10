// VAR: after every goal a review panel checks offside / goal-line, then a
// verdict — GOAL STANDS or NO GOAL — OFFSIDE. A disallowed goal returns the
// match to the pre-goal state with a free-kick restart. The log persists to
// the proof screen. The staged story: 63' disallowed, 71' stands.
export class VarReview {
  constructor(game) {
    this.game = game;
    this.log = [];            // {min, text}
    this.pending = null;      // goal awaiting a verdict
    this.timer = 0;
  }
  // Called on a goal. offside = whether the scorer was offside.
  reviewGoal(scorer, min, offside) {
    this.pending = { scorer, min, offside };
    this.timer = 2.2;
    this.game.hud.setVar('VAR CHECKING — OFFSIDE / GOAL-LINE…');
    return this.pending;
  }
  update(dt) {
    if (!this.pending) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    const p = this.pending;
    this.pending = null;
    const g = this.game;
    if (p.offside) {
      const text = `VAR ${p.min}' — OFFSIDE, GOAL DISALLOWED`;
      this.log.push({ min: p.min, text });
      g.hud.setVar('VAR: NO GOAL — OFFSIDE');
      g.score[p.scorer.team === 'home' ? 0 : 1] -= 1; // erase the goal
      g.setPieces.freeKick(p.scorer.team === 'home' ? 'away' : 'home', p.scorer.x, p.scorer.z);
      // Banner AFTER the free-kick setup, or the setup text overwrites it.
      g.hud.setBanner('NO GOAL — OFFSIDE', '#ff5252');
    } else {
      const text = `VAR ${p.min}' — GOAL STANDS`;
      this.log.push({ min: p.min, text });
      g.hud.setVar('VAR: GOAL STANDS');
      g.hud.setBanner('GOAL!', '#ffd54f');
      g.crowd.bump(40);
      g.crowd.celebrate();
    }
    g.hud.renderScoreboard();
  }
  // The staged story's log, used by the proof screen.
  seedStory() {
    this.log = [
      { min: 63, text: "VAR 63' — OFFSIDE, GOAL DISALLOWED" },
      { min: 71, text: "VAR 71' — GOAL STANDS" },
    ];
  }
}
