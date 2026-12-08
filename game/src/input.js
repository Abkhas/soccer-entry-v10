// Input: keyboard + mouse. WASD move, Space pass (hold to charge), X shoot
// (hold to charge), Shift sprint, Q switch player, T press, U sub, P proof,
// C corner test, mouse aims the pass/shot and clicks a receiver.
// v10: G toggles the offside trap, V cycles pressing intensity
// (HIGH PRESS / BALANCED / DROP OFF), J jumps the defensive wall on a
// free kick, and 1/2/3 are context-sensitive — a set-piece routine
// (NEAR / FAR / BACK POST) while a dead ball is live, a formation shape
// otherwise (halftime fork, or the one second-half switch).
export class Input {
  constructor(game) {
    this.game = game;
    this.keys = {};
    this.mouse = { x: 0, y: 0 };
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      this.keys[e.code] = true;
      const g = this.game;
      if (e.code === 'Space') { e.preventDefault(); g.passing.startCharge(); }
      if (e.code === 'KeyX') g.shooting.startCharge();
      if (e.code === 'KeyQ') g.switchPlayer();
      if (e.code === 'KeyT') g.press();
      if (e.code === 'KeyU') g.formation.useSub(g.formation.available[0]?.name);
      if (e.code === 'KeyP') g.toggleProof();
      if (e.code === 'KeyG') g.tactics.toggleTrap();
      if (e.code === 'KeyV') g.tactics.cyclePress();
      if (e.code === 'KeyJ') g.setPieces.jumpWall();
      if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
        const n = e.code === 'Digit1' ? 1 : e.code === 'Digit2' ? 2 : 3;
        if (g.setPieces.phase) {
          g.setPieces.chooseRoutine(['NEAR', 'FAR', 'BACK'][n - 1]);
        } else {
          g.formation.chooseShape(['433', '442', '532'][n - 1]);
        }
      }
    });
    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
      const g = this.game;
      if (e.code === 'Space') g.passing.release();
      if (e.code === 'KeyX') g.shooting.release();
    });
    window.addEventListener('mousemove', e => {
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      // Aim: screen direction from the controlled player toward the cursor.
      const g = this.game;
      if (!g.controlled) return;
      const r = g.renderer.domElement.getBoundingClientRect();
      const px = (g.controlled.x / 105 + 0.5) * r.width;
      const pz = (g.controlled.z / 68 + 0.5) * r.height;
      const dx = e.clientX - r.left - px, dz = e.clientY - r.top - pz;
      const len = Math.hypot(dx, dz) || 1;
      g.aim = { x: dx / len, z: dz / len };
    });
    window.addEventListener('mousedown', e => {
      const g = this.game;
      if (e.button !== 0) return;
      // Click a teammate to select them as the pass receiver.
      const r = g.renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 105;
      const nz = ((e.clientY - r.top) / r.height - 0.5) * 68;
      let best = null, bd = 8;
      for (const p of g.homePlayers) {
        const d = Math.hypot(p.x - nx, p.z - nz);
        if (d < bd) { bd = d; best = p; }
      }
      if (best && best !== g.controlled) {
        g.passing.receiver = best;
        g.passing.drawLane();
      }
    });
  }
  moveVec() {
    const k = this.keys;
    let dx = 0, dz = 0;
    if (k['KeyW'] || k['ArrowUp']) dz -= 1;
    if (k['KeyS'] || k['ArrowDown']) dz += 1;
    if (k['KeyA'] || k['ArrowLeft']) dx -= 1;
    if (k['KeyD'] || k['ArrowRight']) dx += 1;
    return { dx, dz, sprint: !!(k['ShiftLeft'] || k['ShiftRight']) };
  }
}
