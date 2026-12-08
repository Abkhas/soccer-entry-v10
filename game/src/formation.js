// Formation + roster fork: at 45:00 the halftime panel offers three shapes
// (4-3-3 ATTACK / 4-4-2 BALANCED / 5-3-2 HOLD) and three named substitutes.
// Each sub is a real decision — once used, gone. A change re-shapes the team:
// different players on the pitch, different anchors on the mini-pitch.
//
// v10 adds the SECOND-HALF SWITCH: after halftime the player may change
// shape once more (same three shapes, keys 1/2/3). The switch is recorded
// with its minute on the proof screen — one extra decision point the
// halftime fork alone does not give. A sub now comes on at 96% stamina
// and visibly restores his flank: nearby teammates gain stamina too.
import { FORMATIONS, HOME } from './config.js';

const SHAPES = {
  '433': [[-32, 22], [-36, 8], [-36, -8], [-32, -22], [-18, 0], [-2, 24], [-12, 10], [6, 0], [-8, -10], [-2, -24]],
  '442': [[-32, 22], [-36, 8], [-36, -8], [-32, -22], [-18, 8], [-18, -8], [0, 24], [2, 0], [0, -24], [8, 0]],
  '532': [[-34, 24], [-36, 12], [-36, 0], [-36, -12], [-34, -24], [-16, 10], [-16, -10], [-6, 0], [4, 8], [4, -8]],
};

export class Formation {
  constructor(game) {
    this.game = game;
    this.shape = '433';
    this.forkShape = null; // halftime fork choice, separate from the current
    // shape: a second-half switch changes the shape, not the fork the
    // proof screen highlights.
    this.subsUsed = 0;
    this.subsMax = 3;
    this.usedSubs = [];      // names of subs already on
    this.available = HOME.subs.map(s => ({ ...s }));
    this.switchUsed = false; // one second-half switch per match
  }
  chooseShape(id) {
    if (!SHAPES[id]) return;
    const g = this.game;
    const prev = this.shape;
    const prevLabel = FORMATIONS.find(f => f.id === prev).label;
    this.shape = id;
    const anchors = SHAPES[id];
    // Re-anchor the outfield (skip GK at index 0 of the players list).
    const out = g.homePlayers.filter(p => p.pos !== 'GK' && !p.sentOff);
    out.forEach((p, i) => {
      if (anchors[i]) { p.home = { x: anchors[i][0], z: anchors[i][1] }; }
    });
    // Second-half switch: a real shape change after the halftime fork,
    // once per match, recorded with its minute for the proof screen.
    // (phase must be 'play': the halftime fork itself is not a switch.)
    const min = Math.floor(g.clock.seconds / 60);
    if (g.clock.half >= 2 && g.clock.phase === 'play' && prev !== id && !this.switchUsed) {
      this.switchUsed = true;
      const toLabel = FORMATIONS.find(f => f.id === id).label;
      g.tactics.recordSwitch(prevLabel, toLabel, min);
      g.hud.setBanner(`FORMATION SWITCH ${min}' — ${prevLabel} → ${toLabel}`, '#ffd54f');
    } else {
      g.hud.setBanner(`FORMATION — ${FORMATIONS.find(f => f.id === id).label}`, '#ffffff');
    }
    // Record the fork choice separately from the current shape: any shape
    // chosen outside second-half play is a fork choice (the halftime panel,
    // or a first-half change); a second-half in-play change is the switch
    // (recorded above) and must not overwrite the fork.
    if (!(g.clock.half >= 2 && g.clock.phase === 'play')) this.forkShape = id;
    g.hud.renderScoreboard();
  }
  // Substitute a named sub for the most drained outfield player. The sub
  // comes on at 96% and lifts his flank: teammates within 15 m gain 15
  // stamina — fresh legs you can read on the stamina strip.
  useSub(subName) {
    const g = this.game;
    if (this.subsUsed >= this.subsMax) return null;
    const sub = this.available.find(s => s.name === subName);
    if (!sub) return null;
    const tired = g.homePlayers.filter(p => p.pos !== 'GK' && !p.sentOff)
      .sort((a, b) => a.stamina - b.stamina)[0];
    if (!tired) return null;
    const oldName = tired.name;
    tired.name = sub.name; tired.number = sub.n; tired.stamina = 96;
    tired.spec = { ...tired.spec, name: sub.name, n: sub.n };
    for (const p of g.homePlayers) {
      if (p !== tired && !p.sentOff && p.distTo(tired.x, tired.z) < 15) {
        p.stamina = Math.min(100, p.stamina + 15);
      }
    }
    this.available = this.available.filter(s => s !== sub);
    this.usedSubs.push(sub.name);
    this.subsUsed++;
    const min = Math.floor(g.clock.seconds / 60);
    g.tactics.recordSub(sub.name, min, 96);
    g.hud.setBanner(`SUB ${min}' — ${sub.name} ON, FRESH LEGS, STAMINA 96%`, '#ffd54f');
    g.hud.renderScoreboard();
    return sub;
  }
  subsLine() { return `SUBS ${this.subsUsed}/3 — ${this.usedSubs.join(', ') || 'NONE YET'}`; }
}
