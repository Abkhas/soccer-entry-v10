// Audio: original sounds only — whistle, kick thump, crowd swell —
// synthesised with WebAudio. Never blocks loading.
export class AudioSys {
  constructor() { this.ctx = null; this.enabled = true; }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur, type = 'sine', gain = 0.15) {
    if (!this.ctx || !this.enabled) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + dur);
  }
  whistle() { this.ensure(); this.tone(2200, 0.5, 'square', 0.08); setTimeout(() => this.tone(2200, 0.4, 'square', 0.08), 550); }
  kick() { this.ensure(); this.tone(90, 0.12, 'sine', 0.3); }
  crowdSwell() {
    if (!this.ctx || !this.enabled) return;
    const dur = 1.2, buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    src.connect(this.ctx.destination); src.start();
  }
}
