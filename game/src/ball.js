// Ball physics: carries, passes, shots, elevation with a ground shadow that
// separates from the ball as it rises, and a motion trail at speed.
export class Ball {
  constructor(scene) {
    this.scene = scene;
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 20, 14),
      new THREE.MeshLambertMaterial({ color: 0xffffff }));
    this.mesh.castShadow = true;
    scene.add(this.mesh);
    // Dark patches so the ball reads at speed.
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0x111111, transparent: true, opacity: 0.85 }));
    patch.scale.set(0.45, 0.45, 0.45); patch.position.set(0.18, 0.18, 0.1);
    this.mesh.add(patch);
    // Ground shadow: a flat dark disc that stays on the pitch.
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.65, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 }));
    this.shadow.rotation.x = -Math.PI / 2;
    scene.add(this.shadow);
    // Trail: fading spheres behind a fast ball.
    this.trail = [];
    for (let i = 0; i < 6; i++) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
      scene.add(t); this.trail.push(t);
    }
    this.pos = new THREE.Vector3(0, 0.5, 0);
    this.vel = new THREE.Vector3();
    this.vy = 0;                 // vertical speed
    this.carrier = null;         // player holding the ball
    this.free = true;            // loose ball
    this.freeTimer = 0;          // grace after a release (v4 bug: instant re-grab)
    this.lastKicker = null;
    this.pendingShot = false;    // a shot in flight: keeper may not trap it
    this.height = 0;
  }
  place(x, z, y = 0.5) {
    this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.vy = 0; this.height = y - 0.5;
    this.free = true; this.carrier = null; this.pendingShot = false;
    this.sync();
  }
  // Kick the ball toward (tx, tz) with speed and a target arrival height.
  // isShot marks a shot in flight: only the goal line resolves it.
  kick(tx, tz, speed, targetH = 0, isShot = false) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    this.vel.set(dx / d * speed, 0, dz / d * speed);
    // Rise then fall so the ball arrives at targetH at the target point.
    const t = d / speed;
    this.vy = (targetH - this.height + 4.9 * t * t) / t;
    this.free = true; this.carrier = null;
    this.freeTimer = 0.6;        // 0.6 s grace, kicker skipped in pickup
    this.pendingShot = isShot;
  }
  update(dt) {
    if (this.carrier) {
      this.pos.copy(this.carrier.mesh.position);
      this.pos.y = 0.5; this.height = 0;
      this.pos.x += this.carrier.facing.x * 0.7;
      this.pos.z += this.carrier.facing.z * 0.7;
    } else {
      if (this.freeTimer > 0) this.freeTimer -= dt;
      this.pos.addScaledVector(this.vel, dt);
      this.height += this.vy * dt;
      this.vy -= 9.8 * dt;
      if (this.height <= 0) {
        this.height = 0;
        if (this.vy < 0) { this.vy = -this.vy * 0.5; if (Math.abs(this.vy) < 1) this.vy = 0; }
        this.vel.multiplyScalar(Math.max(0, 1 - 2.2 * dt)); // ground friction
        if (this.vel.length() < 0.4) { this.vel.set(0, 0, 0); this.pendingShot = false; }
      }
      this.pos.y = 0.5 + this.height;
      // Out of bounds: stop at the apron.
      if (Math.abs(this.pos.x) > 62 || Math.abs(this.pos.z) > 44) {
        this.vel.multiplyScalar(0.5);
      }
    }
    this.sync();
  }
  sync() {
    this.mesh.position.copy(this.pos);
    this.shadow.position.set(this.pos.x, 0.03, this.pos.z);
    const s = Math.max(0.4, 1 - this.height * 0.12);
    this.shadow.scale.set(s, s, 1);
    this.shadow.material.opacity = 0.5 * s;
    // Trail follows only at speed.
    const speed = this.vel.length();
    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i];
      const back = (i + 1) * 0.5;
      const len = speed > 6 ? 1 : 0;
      t.position.set(this.pos.x - this.vel.x * 0.02 * back, this.pos.y, this.pos.z - this.vel.z * 0.02 * back);
      t.material.opacity = len * (0.5 - i * 0.07);
    }
  }
}
