export class GameEngine {
  constructor(canvas, { onUpdate, onRender }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onUpdate = onUpdate;
    this.onRender = onRender;

    this.running = false;
    this.lastTime = 0;
    this.rafId = null;

    this._loop = this._loop.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _loop(timestamp) {
    if (!this.running) return;

    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    // 1. Game Logic
    if (this.onUpdate) {
      this.onUpdate(dt);
    }

    // 2. Rendering System
    if (this.onRender) {
      this.onRender(this.ctx, this.canvas);
    }

    this.rafId = requestAnimationFrame(this._loop);
  }
}
