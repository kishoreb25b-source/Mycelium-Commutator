import { GameEngine } from "./engine.js";
import { Grid } from "./grid.js";
import { Player } from "./player.js";
import { CommutatorNetwork } from "./commutator.js";
import { PuzzleValidator } from "./puzzle.js";
import { LEVELS } from "./levels.js";

const canvas = document.getElementById("game-canvas");

const playerNameDisplayEl = document.getElementById("player-name-display");
const levelTitleEl = document.getElementById("level-title");
const bioChargeBarEl = document.getElementById("bio-charge-bar");
const bloomsStatusEl = document.getElementById("blooms-status");

const startPanel = document.getElementById("start-panel");
const startForm = document.getElementById("start-form");
const playerNameInput = document.getElementById("player-name-input");

const menuPanel = document.getElementById("menu-panel");
const menuBtn = document.getElementById("menu-btn");
const menuPlayerInfo = document.getElementById("menu-player-info");
const resumeBtn = document.getElementById("resume-btn");
const restartBtn = document.getElementById("restart-btn");
const changeNameBtn = document.getElementById("change-name-btn");

const completePanel = document.getElementById("complete-panel");
const completeTitle = document.getElementById("complete-title");
const completeSubtitle = document.getElementById("complete-subtitle");
const nextLevelBtn = document.getElementById("next-level-btn");
const replayLevelBtn = document.getElementById("replay-level-btn");

const keys = new Set();
const puzzleValidator = new PuzzleValidator();
let playerName = "Kip";
let currentLevelIndex = 0;
let grid = null;
let player = null;
let network = null;
let isPaused = true;
let levelCompleted = false;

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
  const level = LEVELS[index];
  levelTitleEl.textContent = `Level ${index + 1}: ${level.name}`;
  grid = new Grid(level.grid, level.blocks || [], level.gates || []);
  player = new Player(level.spawnCell.col, level.spawnCell.row);
  network = new CommutatorNetwork(level);
  levelCompleted = false;
  completePanel.classList.add("hidden");
  updateHUD();
}

function updateHUD() {
  if (!player || !network) return;
  bioChargeBarEl.style.width = `${Math.max(0, Math.min(100, player.bioCharge))}%`;
  const powered = network.getPoweredBloomCount();
  const total = network.blooms.length;
  bloomsStatusEl.textContent = `Anchor Blooms: ${powered} / ${total}`;
}

function toggleMenu(show) {
  isPaused = show;
  menuPanel.classList.toggle("hidden", !show);
}

function handlePuzzleCompletion() {
  levelCompleted = true;
  isPaused = true;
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
  isPaused = false;
});

menuBtn.addEventListener("click", () => {
  if (!startPanel.classList.contains("hidden")) return;
  toggleMenu(menuPanel.classList.contains("hidden"));
});

resumeBtn.addEventListener("click", () => toggleMenu(false));

restartBtn.addEventListener("click", () => {
  loadLevel(currentLevelIndex);
  toggleMenu(false);
});

changeNameBtn.addEventListener("click", () => {
  toggleMenu(false);
  isPaused = true;
  startPanel.classList.remove("hidden");
  playerNameInput.focus();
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

  keys.add(e.code);
  if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyJ") {
    player.dash(keys, grid);
  }
  if (e.code === "KeyE" || e.code === "KeyK") {
    network.interactNearest(player.x, player.y);
  }
  if (e.code === "KeyQ" || e.code === "KeyL") {
    if (player.consumeCharge(15)) {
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
