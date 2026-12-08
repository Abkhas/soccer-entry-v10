// Staged states: the four screenshots are taken from fixed, reproducible
// match states so the numbers are exact and re-captures are byte-identical.
// Live play stays live; the SHOTS are staged. ?shot=1..4 in the URL.
//
// v10 stages the new depth too: shot 2 shows the armed trap zone, a FAR
// POST routine and a 62% power meter; shot 3's proof screen carries traps
// sprung, pressing level, routines used, the 67' formation switch and the
// 71' fresh-legs sub; shot 4 keeps the v6 full-time story exactly.
import { STORY, SCORERS } from './config.js';

export function applyShot(game, n) {
  const s = STORY[n];
  if (!s) return false;
  game.staged = n;
  game.clock.seconds = s.clock;
  game.clock.half = n === 1 ? 1 : (n === 4 ? 4 : 2);
  game.clock.phase = n === 4 ? 'fulltime' : 'play';
  game.score = [...s.score];
  // Deterministic story numbers for the proof screen.
  game.stats.passAttempted = 46; game.stats.passCompleted = 37;
  game.stats.shots = 7; game.stats.shotsOn = 4;
  game.stats.shotMap = [
    { x: -8, z: 4, on: true }, { x: 12, z: -6, on: true }, { x: 28, z: 2, on: true },
    { x: 34, z: -10, on: false }, { x: 18, z: 12, on: true }, { x: -20, z: -8, on: false },
    { x: 40, z: 6, on: false },
  ];
  game.varReview.seedStory();
  // Story numbers, per shot — the scoreboard must agree with its own clock.
  // Subs happen at 71' and 78', so shots 1–2 (before 71') show 0 used;
  // the halftime fork is chosen at 45', so shots 1–2 show the opening 4-3-3.
  // After the 67' switch the shape is 5-3-2 (fork 4-4-2 → switch 5-3-2).
  if (n <= 2) {
    game.formation.subsUsed = 0; game.formation.usedSubs = [];
    game.formation.available = [{ n: 14, name: 'FELL', pos: 'ST' }, { n: 15, name: 'BIRCH', pos: 'CM' }, { n: 16, name: 'SLOAN', pos: 'CB' }];
    game.formation.shape = '433';
    game.formation.forkShape = null; // fork not chosen yet — proof falls back to the opening shape
  } else {
    game.formation.subsUsed = 2; game.formation.usedSubs = ['FELL 71\'', 'BIRCH 78\''];
    game.formation.available = [{ n: 16, name: 'SLOAN', pos: 'CB' }];
    game.formation.shape = '532';
    game.formation.forkShape = '442'; // halftime fork choice (the 67' switch changed the shape to 5-3-2, not the fork)
  }
  // Stamina variation: some drained, some fresh (visible in the strip).
  const stams = [58, 91, 74, 66, 88, 79, 63, 95, 71, 82, 69];
  game.homePlayers.forEach((p, i) => { p.stamina = stams[i % stams.length]; });
  const astams = [63, 84, 70, 59, 90, 77, 68, 86, 61, 80, 72];
  game.awayPlayers.forEach((p, i) => { p.stamina = astams[i % astams.length]; });
  game.crowd.level = n === 4 ? 95 : n === 1 ? 62 : 71;
  // Reset the v10 tactics state, then stage it per shot.
  game.tactics.trapArmed = false;
  game.tactics.trapsSprung = 0; game.tactics.ballsWon = 0;
  game.tactics.pressLevel = 'BALANCED';
  game.tactics.switchLine = ''; game.tactics.subLine = '';
  game.setPieces.routinesUsed = { NEAR: 0, FAR: 0, BACK: 0 };
  game.setPieces.routine = null;
  game.tactics._zoneMesh.visible = false;
  game.snow.setActive(false);

  if (n === 1) {
    // Cover: rising shot toward the top corner, keeper at full stretch.
    game.controlled = game.homePlayers.find(p => p.number === 9); // ASHBY
    game.controlled.setPos(30, 3);
    game.ball.place(33, 2);
    game.ball.vel.set(14, 0, 0.5);
    game.ball.height = 1.9; game.ball.pos.y = 0.5 + 1.9; game.ball.vy = 2.5;
    game.ball.pendingShot = true;
    game.ball.free = true; game.ball.carrier = null;
    game.ball.sync();
    const gk = game.awayPlayers.find(p => p.pos === 'GK');
    gk.setPos(50.5, 2.6); // keeper at full stretch, off his line
    // Forwards spread, a defender closing.
    game.homePlayers.find(p => p.number === 7).setPos(38, 20);
    game.homePlayers.find(p => p.number === 11).setPos(36, -18);
    game.awayPlayers.find(p => p.number === 4).setPos(42, 6);
    game.awayPlayers.find(p => p.number === 3).setPos(40, -6);
    game.hud.setShotHeight(1.9);
    game.hud.setShotMeter(0.85); // SHOT POWER 85% on the rising shot
    game.hud.setBanner('SHOT! — ASHBY RISING TO THE TOP CORNER', '#ffd54f');
  }
  if (n === 2) {
    // Offside moment: forward beyond the line, flag up, free-kick wall forming.
    const lineX = 18;
    const fwd = game.homePlayers.find(p => p.number === 9);
    fwd.setPos(24, 2); // beyond the line
    game.controlled = game.homePlayers.find(p => p.number === 10);
    game.controlled.setPos(10, -4);
    game.ball.place(10, -4);
    game.ball.carrier = game.controlled;
    game.ball.free = false;
    // Defenders hold the line at 18.
    game.awayPlayers.find(p => p.number === 4).setPos(18, 6);
    game.awayPlayers.find(p => p.number === 3).setPos(18, -6);
    game.awayPlayers.find(p => p.number === 2).setPos(18, 18);
    game.awayPlayers.find(p => p.number === 5).setPos(18, -18);
    // Pressing defender highlighted — and FATIGUED from the high press.
    const press = game.awayPlayers.find(p => p.number === 6);
    press.setPos(13, -2);
    press.stamina = 28; // FATIGUED tag shows on the stamina strip
    game.pressing = press;
    press.pressMark.visible = true;
    // Place the dashed line at the real second-last defender (18) BEFORE
    // the wall forms — staged mode never re-runs offside.update().
    game.offside.update();
    // Pass lane red toward the offside receiver.
    game.passing.receiver = fwd;
    game.passing.charging = true; game.passing.charge = 0.62;
    game.passing.drawLane();
    game.hud.setPassMeter(0.62, true);
    // v10: trap armed over the line, HIGH PRESS, FAR POST routine chosen.
    game.tactics.trapArmed = true;
    game.tactics.trapsSprung = 1; game.tactics.ballsWon = 1;
    game.tactics.pressLevel = 'HIGH PRESS';
    game.tactics.placeTrapZone(lineX);
    // Wall forming for the free-kick restart.
    game.setPieces.buildWall(24, 2, 'away');
    game.setPieces.buildArrow(24, 2);
    game.setPieces.phase = 'freekick';
    game.setPieces.chooseRoutine('FAR', true); // silent: banner stays OFFSIDE
    game.hud.setBanner('OFFSIDE — NO GOAL', '#ff5252');
    game.hud.setVar("VAR 63' — OFFSIDE, GOAL DISALLOWED");
    game.hud.setPress('VOSS (DUN 6)');
    game.offside.flagged = fwd; game.offside.flagTimer = 999;
    game.tactics.renderHud();
  }
  if (n === 3) {
    // Proof screen over a dimmed pitch.
    game.tactics.trapsSprung = 2; game.tactics.ballsWon = 2;
    game.tactics.pressLevel = 'HIGH PRESS';
    game.tactics.recordSwitch('4-4-2', '5-3-2', 67);
    game.tactics.recordSub('FELL', 71, 96);
    game.setPieces.routinesUsed = { NEAR: 2, FAR: 3, BACK: 1 };
    game.homePlayers.find(p => p.number === 7).stamina = 31; // PIKE FATIGUED
    game.snow.setActive(true); // light flurries in the second half
    game.stats.showProof(true);
    game.ball.place(0, 0);
    game.hud.setBanner('', '#ffffff');
    game.hud.setVar("VAR 71' — GOAL STANDS");
  }
  if (n === 4) {
    // Full time (AET): 2–1, scorers listed, confetti, crowd spiked.
    game.tactics.trapsSprung = 2; game.tactics.ballsWon = 2;
    game.tactics.pressLevel = 'HIGH PRESS';
    game.tactics.recordSwitch('4-4-2', '5-3-2', 67);
    game.tactics.recordSub('FELL', 71, 96);
    game.setPieces.routinesUsed = { NEAR: 2, FAR: 3, BACK: 1 };
    game.snow.setActive(true);
    game.ball.place(44, 8);
    const fell = game.homePlayers.find(p => p.number === 9);
    fell.setPos(40, 6); // FELL (sub, scored 112') celebrating
    fell.name = 'FELL'; // subbed on at 71' — the strip must not still say ASHBY
    const gk = game.awayPlayers.find(p => p.pos === 'GK');
    gk.setPos(49, 4); // keeper on the ground
    game.crowd.celebrate();
    game.hud.setBanner('FULL TIME (AET) — HIGHFELL 2–1 DUNMOOR', '#ffd54f');
    game.hud.setVar("VAR 71' — GOAL STANDS");
    document.getElementById('fulltime').style.display = 'block';
    game.hud.setChromeVisible(false); // no HUD ghosting through the overlay
    document.getElementById('ft-score').textContent = '2–1';
    document.getElementById('ft-scorers').textContent =
      SCORERS.map(s => `${s.min}' ${s.who}`).join('  ·  ');
  }
  game.hud.renderScoreboard();
  game.hud.setCrowd(game.crowd.level);
  // Shots 3–4 hide all HUD chrome behind their overlays — do not re-show it.
  if (n !== 3 && n !== 4) game.tactics.renderHud();
  // Shot 2 keeps the line placed mid-shot (at 18, the moment of the pass);
  // the wall forms after, and must not drag the line forward.
  if (n !== 2) game.offside.update();
  game.cameraFrame(n);
  return true;
}
