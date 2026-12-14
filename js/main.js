// Main entry point, game state, and loop for G1284 – Mycelium Commutator.

(() => {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const PARTICLE_COUNT = 28;
  const PARTICLE_COLORS = ["#2de2e6", "#14b8a6", "#a855f7", "#67e8f9"];

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const screens = {
    menu: document.getElementById("screen-menu"),
    play: document.getElementById("screen-play"),
    howtoplay: document.getElementById("screen-howtoplay"),
    settings: document.getElementById("screen-settings")
  };

  const gameState = {
    currentScreen: "menu",
    time: 0,
    particles: []
  };

  function createParticles() {
    const list = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      list.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        radius: 1.5 + Math.random() * 2.5,
        speedY: 10 + Math.random() * 18,
        driftX: (Math.random() - 0.5) * 10,
        alpha: 0.35 + Math.random() * 0.55,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length]
      });
    }
    return list;
  }

  function showScreen(screenName) {
    if (!screens[screenName]) return;
    gameState.currentScreen = screenName;

    for (const [name, el] of Object.entries(screens)) {
      el.classList.toggle("active", name === screenName);
    }
  }

  function setupNavigation() {
    document.getElementById("btn-play").addEventListener("click", () => showScreen("play"));
    document.getElementById("btn-howtoplay").addEventListener("click", () => showScreen("howtoplay"));
    document.getElementById("btn-settings").addEventListener("click", () => showScreen("settings"));

    document.querySelectorAll(".btn-back").forEach((btn) => {
      btn.addEventListener("click", () => showScreen("menu"));
    });
  }

  function update(dt) {
    gameState.time += dt;

    for (const p of gameState.particles) {
      p.y -= p.speedY * dt;
      p.x += p.driftX * dt;

      if (p.y < -10) {
        p.y = CANVAS_HEIGHT + 10;
        p.x = Math.random() * CANVAS_WIDTH;
      }
      if (p.x < -10) p.x = CANVAS_WIDTH + 10;
      if (p.x > CANVAS_WIDTH + 10) p.x = -10;
    }
  }

  function render() {
    Renderer.render(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, gameState);
  }

  let lastTimestamp = 0;
  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function init() {
    AudioManager.init();
    gameState.particles = createParticles();
    setupNavigation();
    showScreen("menu");
    requestAnimationFrame(gameLoop);
  }

  init();
})();
