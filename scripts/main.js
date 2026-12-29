import { GameEngine } from "./engine.js";
import { SoundManager } from "./audio.js";
import { Grid } from "./grid.js";
import { Player } from "./player.js";
import { CommutatorNetwork } from "./commutator.js";
import { PuzzleValidator } from "./puzzle.js";
import { LEVELS } from "./levels.js";

const canvas = document.getElementById("game-canvas");

const playerNameDisplayEl = document.getElementById("player-name-display");
const levelTitleEl = document.getElementById("level-title");
const levelObjectiveEl = document.getElementById("level-objective");
const bioChargeBarEl = document.getElementById("bio-charge-bar");
const bloomsStatusEl = document.getElementById("blooms-status");
const pauseBtn = document.getElementById("pause-btn");

const startPanel = document.getElementById("start-panel");
const startForm = document.getElementById("start-form");
const playerNameInput = document.getElementById("player-name-input");

const menuPanel = document.getElementById("menu-panel");
const menuBtn = document.getElementById("menu-btn");
const menuPlayerInfo = document.getElementById("menu-player-info");
const playBtn = document.getElementById("play-btn");
const levelSelectBtn = document.getElementById("level-select-btn");
const soundToggleBtn = document.getElementById("sound-toggle-btn");

const levelSelectPanel = document.getElementById("level-select-panel");
const levelSelectGrid = document.getElementById("level-select-grid");
const levelBackBtn = document.getElementById("level-back-btn");

const completePanel = document.getElementById("complete-panel");
const completeTitle = document.getElementById("complete-title");
const completeSubtitle = document.getElementById("complete-subtitle");
const nextLevelBtn = document.getElementById("next-level-btn");
const replayLevelBtn = document.getElementById("replay-level-btn");

const keys = new Set();
const puzzleValidator = new PuzzleValidator();
const sound = new SoundManager();
const historyStack = [];
let playerName = "Kip";
let currentLevelIndex = 0;
let grid = null;
let player = null;
let network = null;
let isPaused = true;
let levelCompleted = false;
let soundEnabled = true;

// Subtle drifting bioluminescent spores for gloomy subterranean atmosphere
const ambientSpores = Array.from({ length: 28 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  r: 1 + Math.random() * 2,
  vy: -8 - Math.random() * 14,
  alpha: 0.15 + Math.random() * 0.35,
}));

function setPlayerName(name) {
  const trimmed = name.trim() || "Kip";
  playerName = trimmed;
  playerNameDisplayEl.textContent = `Spore: ${playerName}`;
  menuPlayerInfo.textContent = `Active Spore: ${playerName}`;
}

function loadLevel(index) {
  currentLevelIndex = index;
  historyStack.length = 0;
  const level = LEVELS[index];
  levelTitleEl.textContent = `Level ${index + 1}/${LEVELS.length}: ${level.name} [${level.difficulty}]`;
  levelObjectiveEl.textContent = `Objective: ${level.objective}`;
  grid = new Grid(level.grid, level.blocks || [], level.gates || []);
  player = new Player(level.spawnCell.col, level.spawnCell.row);
  network = new CommutatorNetwork(level);
  levelCompleted = false;
  completePanel.classList.add("hidden");
  renderLevelButtons();
  updateHUD();
}

function renderLevelButtons() {
  levelSelectGrid.innerHTML = "";
  LEVELS.forEach((_, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `level-btn${idx === currentLevelIndex ? " active" : ""}`;
    btn.textContent = `L${idx + 1}`;
    btn.addEventListener("click", () => {
      loadLevel(idx);
      levelSelectPanel.classList.add("hidden");
      toggleMenu(false);
    });
    levelSelectGrid.appendChild(btn);
  });
}

function updateHUD() {
  if (!player || !network) return;
  bioChargeBarEl.style.width = `${Math.max(0, Math.min(100, player.bioCharge))}%`;
  const powered = network.getPoweredBloomCount();
  const total = network.blooms.length;
  bloomsStatusEl.textContent = `Anchor Blooms: ${powered} / ${total}`;
}

function saveSnapshot() {
  if (!player || !grid || !network) return;
  historyStack.push({
    playerCol: player.col,
    playerRow: player.row,
    blocks: grid.blocks.map((b) => ({ col: b.col, row: b.row })),
    nodes: network.nodes.map((n) => ({ active: n.active, rotation: n.rotation, timer: n.timer })),
    reflectors: network.reflectors.map((r) => ({ angle: r.angle })),
    blooms: network.blooms.map((b) => ({ powered: b.powered })),
  });
  if (historyStack.length > 50) historyStack.shift();
}

function undoLastAction() {
  if (historyStack.length === 0 || !player || !grid || !network) return;
  const snap = historyStack.pop();

  player.col = snap.playerCol;
  player.row = snap.playerRow;
  const pos = grid.gridToWorld(player.col, player.row);
  player.targetX = pos.x;
  player.targetY = pos.y;
  player.x = pos.x;
  player.y = pos.y;

  snap.blocks.forEach((b, i) => {
    if (grid.blocks[i]) {
      grid.blocks[i].col = b.col;
      grid.blocks[i].row = b.row;
      const bPos = grid.gridToWorld(b.col, b.row);
      grid.blocks[i].x = bPos.x;
      grid.blocks[i].y = bPos.y;
    }
  });

  snap.nodes.forEach((n, i) => {
    if (network.nodes[i]) {
      network.nodes[i].active = n.active;
      network.nodes[i].rotation = n.rotation;
      network.nodes[i].timer = n.timer;
    }
  });

  snap.reflectors.forEach((r, i) => {
    if (network.reflectors[i]) network.reflectors[i].angle = r.angle;
  });

  network.recomputeNetwork();
  snap.blooms.forEach((b, i) => {
    if (network.blooms[i] && b.powered) network.blooms[i].powered = true;
  });
  grid.updateGates(network);
  updateHUD();
}

function toggleMenu(show) {
  isPaused = show;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  menuPanel.classList.toggle("hidden", !show);
}

function handlePuzzleCompletion() {
  levelCompleted = true;
  isPaused = true;
  sound.playSfx("complete");
  const hasNext = currentLevelIndex + 1 < LEVELS.length;
  completeTitle.textContent = hasNext ? "Network Synchronized!" : "Grand Commutator Restored!";
  completeSubtitle.textContent = hasNext
    ? `Well done, ${playerName}! All Anchor Blooms are glowing.`
    : `Congratulations, ${playerName}! You awakened the Mycelial Mind.`;
  nextLevelBtn.style.display = hasNext ? "block" : "none";
  completePanel.classList.remove("hidden");
}

function update(dt) {
  for (const s of ambientSpores) {
    s.y += s.vy * dt;
    if (s.y < -5) {
      s.y = canvas.height + 5;
      s.x = Math.random() * canvas.width;
    }
  }
  if (isPaused || !player || !network || !grid) return;
  network.update(dt);
  grid.updateGates(network);
  grid.update(dt);
  player.update(dt, keys, grid);
  updateHUD();

  if (!levelCompleted && puzzleValidator.validate(network).completed) {
    handlePuzzleCompletion();
  }
}

function renderBackground(ctx, targetCanvas) {
  const grad = ctx.createLinearGradient(0, 0, 0, targetCanvas.height);
  grad.addColorStop(0, "#05030a");
  grad.addColorStop(1, "#0d091a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);

  // Moving subterranean forest/root silhouettes
  const sway = Math.sin(performance.now() * 0.0008) * 12;
  ctx.fillStyle = "rgba(18, 12, 34, 0.7)";
  for (let i = 0; i < 6; i++) {
    const rx = i * 180 + sway * (i % 2 === 0 ? 1 : -1);
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.quadraticCurveTo(rx + 40, targetCanvas.height * 0.5, rx + 10, targetCanvas.height);
    ctx.lineTo(rx + 55, targetCanvas.height);
    ctx.quadraticCurveTo(rx + 75, targetCanvas.height * 0.5, rx + 45, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle subterranean floor
  ctx.fillStyle = "#120d22";
  ctx.fillRect(0, targetCanvas.height - 40, targetCanvas.width, 40);

  for (const s of ambientSpores) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 245, 212, ${s.alpha})`;
    ctx.fill();
  }
}

function render(ctx, targetCanvas) {
  renderBackground(ctx, targetCanvas);
  if (!player || !network || !grid) return;
  grid.render(ctx);
  network.render(ctx);
  player.render(ctx);
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

startForm.addEventListener("submit", (e) => {
  e.preventDefault();
  setPlayerName(playerNameInput.value);
  startPanel.classList.add("hidden");
  sound.startMusic();
  toggleMenu(true);
});

pauseBtn.addEventListener("click", () => {
  if (!startPanel.classList.contains("hidden")) return;
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
});

menuBtn.addEventListener("click", () => {
  if (!startPanel.classList.contains("hidden")) return;
  levelSelectPanel.classList.add("hidden");
  toggleMenu(menuPanel.classList.contains("hidden"));
});

playBtn.addEventListener("click", () => toggleMenu(false));

levelSelectBtn.addEventListener("click", () => {
  menuPanel.classList.add("hidden");
  levelSelectPanel.classList.remove("hidden");
});

levelBackBtn.addEventListener("click", () => {
  levelSelectPanel.classList.add("hidden");
  menuPanel.classList.remove("hidden");
});

soundToggleBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  sound.setEnabled(soundEnabled);
  soundToggleBtn.textContent = `Sound: ${soundEnabled ? "On" : "Off"}`;
});

// Mobile touch controls
document.querySelectorAll(".touch-btn[data-key]").forEach((btn) => {
  const code = btn.dataset.key;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (isPaused) return;
    saveSnapshot();
    keys.add(code);
  });
  btn.addEventListener("pointerup", () => keys.delete(code));
  btn.addEventListener("pointerleave", () => keys.delete(code));
});

document.querySelectorAll(".touch-btn[data-action]").forEach((btn) => {
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (isPaused) return;
    const action = btn.dataset.action;
    if (action === "interact") {
      saveSnapshot();
      if (network.interactNearest(player.x, player.y)) sound.playSfx("switch");
    } else if (action === "dash") {
      saveSnapshot();
      if (player.dash(keys, grid)) sound.playSfx("dash");
    } else if (action === "undo") {
      undoLastAction();
    } else if (action === "reset") {
      loadLevel(currentLevelIndex);
    }
  });
});

nextLevelBtn.addEventListener("click", () => {
  if (currentLevelIndex + 1 < LEVELS.length) {
    loadLevel(currentLevelIndex + 1);
    isPaused = false;
  }
});

replayLevelBtn.addEventListener("click", () => {
  loadLevel(currentLevelIndex);
  isPaused = false;
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Escape" && startPanel.classList.contains("hidden")) {
    toggleMenu(menuPanel.classList.contains("hidden"));
    return;
  }

  if (isPaused) return;

  if (e.code === "KeyZ") {
    undoLastAction();
    return;
  }
  if (e.code === "KeyR") {
    loadLevel(currentLevelIndex);
    return;
  }

  if (["KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code) && !keys.has(e.code)) {
    saveSnapshot();
  }

  keys.add(e.code);
  if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyJ") {
    saveSnapshot();
    if (player.dash(keys, grid)) sound.playSfx("dash");
  }
  if (e.code === "KeyE" || e.code === "KeyK") {
    saveSnapshot();
    if (network.interactNearest(player.x, player.y)) sound.playSfx("switch");
  }
  if (e.code === "KeyQ" || e.code === "KeyL") {
    if (player.consumeCharge(15)) {
      saveSnapshot();
      player.triggerPulseEffect();
      network.emitPulse(player.x, player.y);
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

loadLevel(currentLevelIndex);
const engine = new GameEngine(canvas, {
  onUpdate: update,
  onRender: render,
});
engine.start();
