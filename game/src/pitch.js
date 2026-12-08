// Pitch, goals, markings, stadium, snow peaks, pines, crowd stands.
// Bright alpine daylight: the Summit Bowl, a place no other entry is.
import { PITCH } from './config.js';

export class Pitch {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.crowdDots = [];
    this.buildGround();
    this.buildMarkings();
    this.buildGoals();
    this.buildStands();
    this.buildMountains();
    this.buildPines();
    this.buildFloodlights();
  }
  mat(color, opts = {}) { return new THREE.MeshLambertMaterial({ color, ...opts }); }
  box(w, h, d, color, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mat(color));
    m.position.set(x, y, z); this.group.add(m); return m;
  }
  buildGround() {
    // Mown stripes: alternating light/dark green bands along the length.
    const bands = 14;
    for (let i = 0; i < bands; i++) {
      const w = PITCH.len / bands;
      const g = new THREE.Mesh(
        new THREE.PlaneGeometry(w, PITCH.wid),
        this.mat(i % 2 ? 0x3da33d : 0x359236));
      g.rotation.x = -Math.PI / 2;
      g.position.set(-PITCH.len / 2 + w / 2 + i * w, 0, 0);
      g.receiveShadow = true;
      this.group.add(g);
    }
    // Apron around the pitch.
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(PITCH.len + 24, PITCH.wid + 20),
      this.mat(0x2e7d32));
    apron.rotation.x = -Math.PI / 2; apron.position.y = -0.05;
    this.group.add(apron);
  }
  line(x1, z1, x2, z2, w = 0.18) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), this.mat(0xffffff));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = -Math.atan2(dz, dx);
    m.position.set((x1 + x2) / 2, 0.02, (z1 + z2) / 2);
    this.group.add(m);
  }
  circle(cx, cz, r) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0.02, cz + Math.sin(a) * r));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    this.group.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffffff })));
  }
  buildMarkings() {
    const L = PITCH.len / 2, W = PITCH.wid / 2;
    // Boundary
    this.line(-L, -W, L, -W); this.line(-L, W, L, W);
    this.line(-L, -W, -L, W); this.line(L, -W, L, W);
    this.line(0, -W, 0, W); // halfway
    this.circle(0, 0, 9.15);
    // Penalty boxes (16.5m) and goal areas (5.5m), both ends.
    for (const s of [-1, 1]) {
      const gx = s * L;
      this.line(gx, -20.15, gx - s * 16.5, -20.15);
      this.line(gx, 20.15, gx - s * 16.5, 20.15);
      this.line(gx - s * 16.5, -20.15, gx - s * 16.5, 20.15);
      this.line(gx, -9.16, gx - s * 5.5, -9.16);
      this.line(gx, 9.16, gx - s * 5.5, 9.16);
      this.line(gx - s * 5.5, -9.16, gx - s * 5.5, 9.16);
      this.circle(gx - s * 11, 0, 9.15); // penalty arc (full circle, cheap)
    }
    // Centre spot + penalty spots
    for (const [x, z] of [[0, 0], [-L + 11, 0], [L - 11, 0]]) {
      const spot = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), this.mat(0xffffff));
      spot.rotation.x = -Math.PI / 2; spot.position.set(x, 0.02, z);
      this.group.add(spot);
    }
  }
  buildGoals() {
    const L = PITCH.len / 2, gw = PITCH.goalW, gh = PITCH.goalH;
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      const post = new THREE.CylinderGeometry(0.09, 0.09, gh, 8);
      const pm = this.mat(0xffffff);
      for (const dz of [-gw / 2, gw / 2]) {
        const p = new THREE.Mesh(post, pm); p.position.set(0, gh / 2, dz); g.add(p);
      }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, gw, 8), pm);
      bar.rotation.x = Math.PI / 2; bar.position.set(0, gh, 0); g.add(bar);
      // Net: translucent box behind the goal line.
      const net = new THREE.Mesh(new THREE.BoxGeometry(2.2, gh, gw),
        new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }));
      net.position.set(-s * 1.1, gh / 2, 0); g.add(net);
      g.position.set(s * L, 0, 0);
      this.group.add(g);
    }
  }
  buildStands() {
    // Four stands: long sides tall, ends lower, crowd dots instanced on top.
    const L = PITCH.len / 2, W = PITCH.wid / 2;
    const stand = (w, d, x, z, h, color) => {
      const s = this.box(w, h, d, color, x, h / 2, z);
      return s;
    };
    stand(PITCH.len + 30, 10, 0, W + 14, 7, 0x274b8f);   // near side
    stand(PITCH.len + 30, 10, 0, -W - 14, 7, 0x274b8f);  // far side
    stand(10, PITCH.wid + 8, L + 14, 0, 5, 0x1e3a6e);    // east end
    stand(10, PITCH.wid + 8, -L - 14, 0, 5, 0x1e3a6e);   // west end
    // Crowd: thousands of tiny coloured dots on the stand faces (reads as a crowd at thumbnail).
    const geo = new THREE.BoxGeometry(0.35, 0.55, 0.35);
    const colors = [0xffd54f, 0xef5350, 0x42a5f5, 0xffffff, 0x66bb6a, 0xff8a65];
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 2600; i++) {
      const side = i % 4;
      const m = new THREE.Mesh(geo, this.mat(colors[i % colors.length]));
      if (side === 0) m.position.set(-L - 12 + rnd() * (PITCH.len + 24), 7.4, W + 11 + rnd() * 5);
      else if (side === 1) m.position.set(-L - 12 + rnd() * (PITCH.len + 24), 7.4, -W - 11 - rnd() * 5);
      else if (side === 2) m.position.set(L + 11 + rnd() * 5, 5.4, -W - 2 + rnd() * (PITCH.wid + 4));
      else m.position.set(-L - 11 - rnd() * 5, 5.4, -W - 2 + rnd() * (PITCH.wid + 4));
      this.group.add(m);
      this.crowdDots.push(m);
    }
  }
  buildMountains() {
    // Snow peaks behind the east end, layered cones with white caps.
    const peak = (x, z, h, r) => {
      const rock = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), this.mat(0x5b6b7a));
      rock.position.set(x, h / 2 - 1, z); this.group.add(rock);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.36, 7), this.mat(0xffffff));
      cap.position.set(x, h - h * 0.18 - 1, z); this.group.add(cap);
    };
    peak(95, -38, 46, 26); peak(108, 8, 58, 32); peak(96, 42, 40, 24);
    peak(-98, -30, 42, 26); peak(-110, 18, 52, 30);
    // Distant ridge behind the far side.
    for (let i = 0; i < 6; i++) peak(-70 + i * 28, -72, 30 + (i % 3) * 8, 20);
  }
  buildPines() {
    // Pine forest behind the west end.
    let seed = 31;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 60; i++) {
      const x = -78 - rnd() * 22, z = -40 + rnd() * 80;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2, 6), this.mat(0x5d4037));
      trunk.position.set(x, 1, z); this.group.add(trunk);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.8, 5.5, 7), this.mat(0x1b5e20));
      cone.position.set(x, 4.4, z); this.group.add(cone);
    }
  }
  buildFloodlights() {
    for (const [x, z] of [[-58, -46], [58, -46], [-58, 46], [58, 46]]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 16, 6), this.mat(0x37474f));
      mast.position.set(x, 8, z); this.group.add(mast);
      const head = this.box(4, 1.2, 1.2, 0xf5f5f5, x, 16.4, z);
      head.rotation.y = Math.atan2(-x, -z);
    }
  }
  // Crowd jumps on a goal: dots near the goal end bounce once.
  crowdBounce(t) {
    for (let i = 0; i < this.crowdDots.length; i += 7) {
      const m = this.crowdDots[i];
      m.position.y = (m.position.y > 6 ? 7.4 : 5.4) + Math.abs(Math.sin(t * 6 + i)) * 0.7;
    }
  }
}
