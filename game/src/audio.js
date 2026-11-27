// audio.js — all sound is synthesised live with WebAudio: no audio files, no network.
// Gobble, pickup chirp, thud, dash whoosh, farmer shout, escape fanfare, caught sting.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
  }
  ensure() {
    if (!this.context) {
      try { this.context = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.context = null; }
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
    return this.context;
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }
  gobble() { // the turkey's signature: three descending clucks
    [520, 430, 350].forEach((f, i) => setTimeout(() => this.tone(f, 0.09, 'square', 0.10, f * 0.7), i * 90));
  }
  pickup() { this.tone(880, 0.12, 'sine', 0.12, 1320); }
  nearMiss() { this.tone(1200, 0.08, 'triangle', 0.10, 1600); }
  thud() { this.tone(140, 0.25, 'sawtooth', 0.18, 60); }
  dash() { this.tone(300, 0.25, 'sawtooth', 0.10, 900); }
  jump() { this.tone(420, 0.14, 'sine', 0.08, 700); }
  shout() { this.tone(180, 0.3, 'square', 0.12, 90); }
  caught() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.14), i * 220)); }
  escaped() { // a little Thanksgiving fanfare
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, 'triangle', 0.14), i * 160));
  }
  startMusic() {
    if (this.musicTimer || this.muted) return;
    const notes = [262, 330, 392, 330, 294, 330, 392, 523];
    let i = 0;
    this.musicTimer = setInterval(() => {
      if (!this.muted) this.tone(notes[i % notes.length], 0.22, 'triangle', 0.035);
      i += 1;
    }, 260);
  }
  stopMusic() { if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; } }
}
