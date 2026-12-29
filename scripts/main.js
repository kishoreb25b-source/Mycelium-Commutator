import { Player } from "./player.js";
import { CommutatorNetwork } from "./commutator.js";
import { LEVELS } from "./levels.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const levelTitleEl = document.getElementById("level-title");
const bioChargeBarEl = document.getElementById("bio-charge-bar");
const bloomsStatusEl = document.getElementById("blooms-status");

const keys = new Set();
let currentLevelIndex = 0;
let player = null;
let network = null;
let lastTime = 0;

function loadLevel(index) {
  const level = LEVELS[index];
  levelTitleEl.textContent = `Level ${index + 1}: ${level.name}`;
  player = new Player(level.spawn.x, level.spawn.y);
  network = new CommutatorNetwork(level);
  updateHUD();
}

function updateHUD() {
  bioChargeBarEl.style.width = `${Math.max(0, Math.min(100, player.bioCharge))}%`;
  const powered = network.getPoweredBloomCount();
  const total = network.blooms.length;
  bloomsStatusEl.textContent = `Anchor Blooms: ${powered} / ${total}`;
}

function update(dt) {
  player.update(dt, keys, canvas.width, canvas.height);
  network.update(dt);
  updateHUD();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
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

window.addEventListener("keydown", (e) => {
  keys.add(e.code);
  if (e.code === "KeyE" || e.code === "KeyK") {
    network.interactNearest(player.x, player.y);
  }
  if (e.code === "KeyQ" || e.code === "KeyL") {
    if (player.consumeCharge(15)) {
      network.emitPulse(player.x, player.y);
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

loadLevel(currentLevelIndex);
requestAnimationFrame((ts) => {
  lastTime = ts;
  requestAnimationFrame(gameLoop);
});
