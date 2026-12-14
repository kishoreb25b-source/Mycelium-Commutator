// Main entry point, game state, and loop for G1284 – Mycelium Commutator.

(() => {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const PARTICLE_COUNT = 28;
  const PARTICLE_COLORS = ["#2de2e6", "#14b8a6", "#a855f7", "#67e8f9"];
  const JUNCTION_HIT_RADIUS = 28;

  const GAME_STATES = Object.freeze({
    MENU: "menu",
    HOW_TO_PLAY: "howtoplay",
    SETTINGS: "settings",
    GAME: "game",
    PAUSED: "paused",
    WIN: "win",
    GAME_OVER: "gameover"
  });

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const screens = {
    [GAME_STATES.MENU]: document.getElementById("screen-menu"),
    [GAME_STATES.GAME]: document.getElementById("screen-play"),
    [GAME_STATES.PAUSED]: document.getElementById("screen-paused"),
    [GAME_STATES.HOW_TO_PLAY]: document.getElementById("screen-howtoplay"),
    [GAME_STATES.SETTINGS]: document.getElementById("screen-settings")
  };

  const timerEl = document.getElementById("hud-timer");

  const gameState = {
    currentState: GAME_STATES.MENU,
    time: 0,
    elapsedTime: 0,
    particles: [],
    junctions: [
      { id: 0, x: 380, y: 270 },
      { id: 1, x: 580, y: 200 },
      { id: 2, x: 580, y: 340 }
    ],
    hoveredJunctionIndex: -1,
    selectedJunctionIndex: -1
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

  function setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) return;
    gameState.currentState = nextState;
    showScreen(nextState);
  }

  function showScreen(state) {
    for (const [name, el] of Object.entries(screens)) {
      if (el) {
        el.classList.toggle("active", name === state);
      }
    }
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const mins = String(Math.floor(total / 60)).padStart(2, "0");
    const secs = String(total % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function resetGameplayPlaceholder() {
    gameState.elapsedTime = 0;
    gameState.hoveredJunctionIndex = -1;
    gameState.selectedJunctionIndex = -1;
    canvas.style.cursor = "default";
    if (timerEl) {
      timerEl.textContent = "00:00";
    }
  }

  function getCanvasCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function findNearestJunction(x, y) {
    let nearestIndex = -1;
    let nearestDistSq = JUNCTION_HIT_RADIUS * JUNCTION_HIT_RADIUS;

    gameState.junctions.forEach((node, index) => {
      const dx = x - node.x;
      const dy = y - node.y;
      const distSq = dx * dx + dy * dy;
      if (distSq <= nearestDistSq) {
        nearestDistSq = distSq;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }

  function handleCanvasMouseMove(event) {
    if (gameState.currentState !== GAME_STATES.GAME) {
      gameState.hoveredJunctionIndex = -1;
      canvas.style.cursor = "default";
      return;
    }

    const pos = getCanvasCoordinates(event);
    const index = findNearestJunction(pos.x, pos.y);
    gameState.hoveredJunctionIndex = index;
    canvas.style.cursor = index >= 0 ? "pointer" : "default";
  }

  function handleCanvasClick(event) {
    if (gameState.currentState !== GAME_STATES.GAME) return;

    const pos = getCanvasCoordinates(event);
    const index = findNearestJunction(pos.x, pos.y);
    if (index >= 0) {
      gameState.selectedJunctionIndex = index;
    }
  }

  function cycleJunctionSelection() {
    if (gameState.junctions.length === 0) return;
    gameState.selectedJunctionIndex =
      (gameState.selectedJunctionIndex + 1) % gameState.junctions.length;
  }

  function handleKeyDown(event) {
    if (event.repeat) return;

    const state = gameState.currentState;
    if (state !== GAME_STATES.GAME && state !== GAME_STATES.PAUSED) return;

    if (event.key === "p" || event.key === "P") {
      setState(state === GAME_STATES.GAME ? GAME_STATES.PAUSED : GAME_STATES.GAME);
      return;
    }

    if (state === GAME_STATES.GAME && event.code === "Space") {
      event.preventDefault();
      cycleJunctionSelection();
    }
  }

  function setupInput() {
    canvas.addEventListener("mousemove", handleCanvasMouseMove);
    canvas.addEventListener("mouseleave", () => {
      gameState.hoveredJunctionIndex = -1;
      canvas.style.cursor = "default";
    });
    canvas.addEventListener("click", handleCanvasClick);
    window.addEventListener("keydown", handleKeyDown);
  }

  function setupNavigation() {
    document.getElementById("btn-play").addEventListener("click", () => {
      resetGameplayPlaceholder();
      setState(GAME_STATES.GAME);
    });
    document.getElementById("btn-howtoplay").addEventListener("click", () => setState(GAME_STATES.HOW_TO_PLAY));
    document.getElementById("btn-settings").addEventListener("click", () => setState(GAME_STATES.SETTINGS));

    document.getElementById("btn-pause").addEventListener("click", () => setState(GAME_STATES.PAUSED));
    document.getElementById("btn-resume").addEventListener("click", () => setState(GAME_STATES.GAME));
    document.getElementById("btn-restart").addEventListener("click", () => {
      resetGameplayPlaceholder();
      setState(GAME_STATES.GAME);
    });
    document.getElementById("btn-pause-menu").addEventListener("click", () => setState(GAME_STATES.MENU));

    document.querySelectorAll(".btn-back").forEach((btn) => {
      btn.addEventListener("click", () => setState(GAME_STATES.MENU));
    });
  }

  function update(dt) {
    gameState.time += dt;

    if (gameState.currentState === GAME_STATES.GAME) {
      gameState.elapsedTime += dt;
      if (timerEl) {
        timerEl.textContent = formatTime(gameState.elapsedTime);
      }
    }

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
  let loopStarted = false;

  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function startLoop() {
    if (loopStarted) return;
    loopStarted = true;
    requestAnimationFrame(gameLoop);
  }

  function init() {
    AudioManager.init();
    gameState.particles = createParticles();
    setupNavigation();
    setupInput();
    setState(GAME_STATES.MENU);
    startLoop();
  }

  init();
})();
