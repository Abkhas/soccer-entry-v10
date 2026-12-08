// Player: a readable 3D figure (body, head, number disc) with stamina.
// Kits: ice-blue HIGHFELL vs charcoal+amber DUNMOOR — countable at a glance.
import { PITCH } from './config.js';

export class Player {
  constructor(scene, team, spec) {
    this.team = team;            // 'home' | 'away'
    this.spec = spec;
    this.number = spec.n;
    this.name = spec.name;
    this.pos = spec.pos;
    this.home = { x: spec.x, z: spec.z }; // formation anchor
    this.x = spec.x; this.z = spec.z;
    this.facing = { x: team === 'home' ? 1 : -1, z: 0 };
    this.speed = 7.5;
    this.stamina = 100;
    this.sentOff = false;
    this.yellows = 0;
    this.mesh = new THREE.Group();
    const kit = team === 'home' ? 0x7fc4e8 : 0x2b2b33;
    const trim = team === 'home' ? 0xffffff : 0xf5a623;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.15, 10),
      new THREE.MeshLambertMaterial({ color: kit }));
    body.position.y = 0.95; body.castShadow = true; this.mesh.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10),
      new THREE.MeshLambertMaterial({ color: 0xe8b88a }));
    head.position.y = 1.85; head.castShadow = true; this.mesh.add(head);
    // Number disc on the chest: readable at thumbnail.
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16),
      new THREE.MeshBasicMaterial({ color: trim }));
    disc.position.set(0, 1.15, 0.46); this.mesh.add(disc);
    // Legs.
    for (const dz of [-0.2, 0.2]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.75, 6),
        new THREE.MeshLambertMaterial({ color: team === 'home' ? 0x1d4e6b : 0x111114 }));
      leg.position.set(0, 0.38, dz); this.mesh.add(leg);
    }
    // Selection ring (only the controlled player shows it).
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.85, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide }));
    this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.05;
    this.ring.visible = false; this.mesh.add(this.ring);
    // Pressing marker.
    this.pressMark = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 4),
      new THREE.MeshBasicMaterial({ color: 0xff5252 }));
    this.pressMark.position.y = 2.5; this.pressMark.visible = false;
    this.pressMark.rotation.x = Math.PI; this.mesh.add(this.pressMark);
    this.mesh.position.set(this.x, 0, this.z);
    scene.add(this.mesh);
  }
  setPos(x, z) { this.x = x; this.z = z; this.mesh.position.set(x, 0, z); }
  move(dx, dz, dt, sprint) {
    const drain = sprint ? 1 : 0;
    const pace = this.speed * (0.55 + 0.45 * (this.stamina / 100)) * (sprint ? 1.35 : 1);
    const len = Math.hypot(dx, dz) || 1;
    this.x += (dx / len) * pace * dt;
    this.z += (dz / len) * pace * dt;
    this.x = Math.max(-PITCH.len / 2 - 4, Math.min(PITCH.len / 2 + 4, this.x));
    this.z = Math.max(-PITCH.wid / 2 - 4, Math.min(PITCH.wid / 2 + 4, this.z));
    if (dx || dz) this.facing = { x: dx / len, z: dz / len };
    this.mesh.position.set(this.x, 0, this.z);
    return drain;
  }
  distTo(x, z) { return Math.hypot(this.x - x, this.z - z); }
}
