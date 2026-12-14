// Audio foundation for G1284 – Mycelium Commutator.
// Sound effects and music will be added in a future phase.

const AudioManager = {
  muted: false,
  initialized: false,

  init() {
    this.initialized = true;
  },

  playEffect(_name) {
    // Placeholder for future sound effect playback.
  },

  setMuted(muted) {
    this.muted = Boolean(muted);
  },

  isMuted() {
    return this.muted;
  }
};
