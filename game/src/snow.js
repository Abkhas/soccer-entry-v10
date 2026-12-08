// Snow: light flurries that begin in the second half. Small white points,
// drifting down slowly — atmosphere only. The pitch, the ball and every
// marking stay exactly as bright and readable as in the first half.
export class Snow {
  constructor(scene) {
    this.scene = scene;
    this.count = 140;
    // Seeded flake positions: every capture of a staged shot is identical.
    let seed = 20261208;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const pos = new Float32Array(this.count * 3);
    for (let i = 0; i < this.count; i++) {
      pos[i * 3] = -55 + rnd() * 110;
      pos[i * 3 + 1] = rnd() * 24;
      pos[i * 3 + 2] = -34 + rnd() * 68;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.32, transparent: true, opacity: 0.55,
      depthWrite: false,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.visible = false;
    this.active = false;
    scene.add(this.points);
  }
  setActive(on) {
    this.active = on;
    this.points.visible = on;
  }
  update(dt) {
    if (!this.active) return;
    const arr = this.points.geometry.attributes.position.array;
    for (let i = 0; i < this.count; i++) {
      arr[i * 3 + 1] -= 2.2 * dt;              // fall
      arr[i * 3] += Math.sin(arr[i * 3 + 1]) * 0.3 * dt; // drift
      if (arr[i * 3 + 1] < 0) {
        arr[i * 3 + 1] = 22 + Math.random() * 2;
        arr[i * 3] = -55 + Math.random() * 110;
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
