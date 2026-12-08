// Crowd: a noise meter driven by match events — rises on shots, spikes on
// goals, falls on dull passages. Stands react visibly on goals (banner,
// confetti dots, camera flashes). The meter is on the HUD.
export class Crowd {
  constructor(game) {
    this.game = game;
    this.level = 55;          // 0..100
    this.celebrating = 0;     // seconds left of celebration
  }
  bump(d) { this.level = Math.max(0, Math.min(100, this.level + d)); }
  update(dt) {
    // Drift back toward a base hum.
    const base = 52;
    this.level += (base - this.level) * 0.08 * dt;
    if (this.celebrating > 0) this.celebrating -= dt;
  }
  celebrate() { this.celebrating = 6; this.bump(40); }
  // Confetti + flash dots over the stands on a goal.
  confettiBurst(scene) {
    const colors = [0xffd54f, 0xffffff, 0x7fc4e8, 0xf5a623];
    for (let i = 0; i < 120; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4),
        new THREE.MeshBasicMaterial({ color: colors[i % 4], side: THREE.DoubleSide }));
      m.position.set(-40 + Math.random() * 80, 6 + Math.random() * 10, -20 + Math.random() * 40);
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      scene.add(m);
      setTimeout(() => scene.remove(m), 4000);
    }
  }
}
