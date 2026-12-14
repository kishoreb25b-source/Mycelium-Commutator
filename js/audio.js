// Web Audio API manager for G1284 – Mycelium Commutator.

const AudioManager = {
  STORAGE_KEY: "g1284_audio_settings",
  ctx: null,
  masterGain: null,
  ambienceNodes: null,
  lastPlayed: {},
  settings: {
    sfxEnabled: true,
    ambienceEnabled: true,
    volume: 0.7
  },

  init() {
    this.loadSettings();
  },

  loadSettings() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.sfxEnabled === "boolean") this.settings.sfxEnabled = parsed.sfxEnabled;
        if (typeof parsed.ambienceEnabled === "boolean") this.settings.ambienceEnabled = parsed.ambienceEnabled;
        if (typeof parsed.volume === "number") {
          this.settings.volume = Math.max(0, Math.min(1, parsed.volume));
        }
      }
    } catch (_err) {
      // Fallback to default settings if localStorage is unavailable.
    }
  },

  saveSettings() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.settings));
    } catch (_err) {
      // Ignore storage errors.
    }
  },

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.settings.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  },

  setVolume(value) {
    this.settings.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.settings.volume, this.ctx.currentTime);
    }
    this.saveSettings();
  },

  setSfxEnabled(enabled) {
    this.settings.sfxEnabled = Boolean(enabled);
    this.saveSettings();
  },

  setAmbienceEnabled(enabled) {
    this.settings.ambienceEnabled = Boolean(enabled);
    if (!this.settings.ambienceEnabled) {
      this.stopAmbience();
    }
    this.saveSettings();
  },

  canPlay(name, cooldownMs = 60) {
    if (!this.settings.sfxEnabled || !this.ctx || !this.masterGain) return false;
    const now = performance.now();
    const prev = this.lastPlayed[name] || 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayed[name] = now;
    return true;
  },

  playTone(freq, duration, type = "sine", gainVal = 0.16, endFreq = null) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  },

  playEffect(name) {
    const cooldown = name === "supply" || name === "current" ? 350 : 60;
    if (!this.canPlay(name, cooldown)) return;

    switch (name) {
      case "click":
        this.playTone(420, 0.06, "sine", 0.12);
        break;
      case "select":
        this.playTone(520, 0.08, "triangle", 0.14);
        break;
      case "flip":
        this.playTone(360, 0.11, "triangle", 0.18, 580);
        break;
      case "current":
        this.playTone(280, 0.05, "sine", 0.05);
        break;
      case "supply":
        this.playTone(660, 0.09, "sine", 0.08);
        break;
      case "chuteFull":
        this.playTone(523, 0.18, "triangle", 0.18, 784);
        break;
      case "spore":
        this.playTone(140, 0.25, "sawtooth", 0.18, 90);
        break;
      case "win":
        this.playTone(523, 0.14, "triangle", 0.18);
        setTimeout(() => this.ctx && this.playTone(659, 0.14, "triangle", 0.18), 110);
        setTimeout(() => this.ctx && this.playTone(784, 0.24, "triangle", 0.2), 220);
        break;
      case "gameover":
        this.playTone(240, 0.28, "sawtooth", 0.15, 130);
        break;
      default:
        break;
    }
  },

  startAmbience() {
    if (!this.settings.ambienceEnabled || !this.ctx || !this.masterGain || this.ambienceNodes) return;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.04;
    gain.connect(this.masterGain);

    const osc1 = this.ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 65;

    const osc2 = this.ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = 98;

    osc1.connect(gain);
    osc2.connect(gain);
    osc1.start();
    osc2.start();

    this.ambienceNodes = { osc1, osc2, gain };
  },

  stopAmbience() {
    if (!this.ambienceNodes) return;
    try {
      this.ambienceNodes.osc1.stop();
      this.ambienceNodes.osc2.stop();
    } catch (_err) {
      // Ignore if already stopped.
    }
    this.ambienceNodes = null;
  }
};
