export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicTimer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.stopMusic();
    else this.startMusic();
  }

  startMusic() {
    if (!this.enabled || this.musicTimer) return;
    this.init();
    const notes = [220, 261.63, 329.63, 392.0, 293.66];
    let step = 0;
    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.ctx) return;
      this._playTone(notes[step % notes.length], 0.9, "sine", 0.035);
      step++;
    }, 1100);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playSfx(type) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    if (type === "switch") {
      this._playTone(520, 0.12, "triangle", 0.12);
    } else if (type === "dash") {
      this._playTone(340, 0.18, "sine", 0.1);
    } else if (type === "complete") {
      this._playTone(440, 0.25, "sine", 0.12);
      setTimeout(() => this._playTone(554.37, 0.25, "sine", 0.12), 120);
      setTimeout(() => this._playTone(659.25, 0.4, "sine", 0.14), 240);
    }
  }

  _playTone(freq, duration, wave, volume) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }
}
