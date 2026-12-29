import { TILE_SIZE } from "./grid.js";

export class Player {
  constructor(col, row) {
    this.col = col;
    this.row = row;
    this.x = col * TILE_SIZE + TILE_SIZE / 2;
    this.y = row * TILE_SIZE + TILE_SIZE / 2;
    this.targetX = this.x;
    this.targetY = this.y;

    this.radius = 13;
    this.moveSpeed = 12;
    this.moveCooldown = 0;
    this.bioCharge = 100;

    // Animation & state
    this.facing = 1;
    this.animTime = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.pulseRing = 0;
    this.trail = [];
  }

  consumeCharge(amount) {
    if (this.bioCharge >= amount) {
      this.bioCharge -= amount;
      return true;
    }
    return false;
  }

  tryMove(dCol, dRow, grid) {
    if (this.moveCooldown > 0) return false;
    const nextCol = this.col + dCol;
    const nextRow = this.row + dRow;

    if (dCol !== 0) this.facing = dCol;

    if (!grid.isWalkable(nextCol, nextRow)) {
      this.scaleX = 0.85;
      this.scaleY = 1.15;
      this.moveCooldown = 0.1;
      return false;
    }

    if (grid.getBlockAt(nextCol, nextRow) && !grid.tryPushBlock(nextCol, nextRow, dCol, dRow)) {
      this.scaleX = 0.85;
      this.scaleY = 1.15;
      this.moveCooldown = 0.1;
      return false;
    }

    this.col = nextCol;
    this.row = nextRow;
    const pos = grid.gridToWorld(this.col, this.row);
    this.targetX = pos.x;
    this.targetY = pos.y;
    this.moveCooldown = 0.14;
    this.scaleX = dCol !== 0 ? 1.2 : 0.85;
    this.scaleY = dCol !== 0 ? 0.85 : 1.2;
    this.trail.push({ x: this.x, y: this.y, alpha: 0.45 });
    return true;
  }

  dash(keys, grid) {
    if (!this.consumeCharge(20)) return false;
    let dCol = 0;
    let dRow = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) dCol = -1;
    else if (keys.has("KeyD") || keys.has("ArrowRight")) dCol = 1;
    else if (keys.has("KeyW") || keys.has("ArrowUp")) dRow = -1;
    else if (keys.has("KeyS") || keys.has("ArrowDown")) dRow = 1;
    else dCol = this.facing;

    // Dash up to 2 tiles if walkable and not blocked
    let moved = false;
    for (let i = 0; i < 2; i++) {
      const nextCol = this.col + dCol;
      const nextRow = this.row + dRow;
      if (grid.isWalkable(nextCol, nextRow) && !grid.getBlockAt(nextCol, nextRow)) {
        this.col = nextCol;
        this.row = nextRow;
        moved = true;
      } else {
        break;
      }
    }

    if (moved) {
      const pos = grid.gridToWorld(this.col, this.row);
      this.targetX = pos.x;
      this.targetY = pos.y;
      this.trail.push({ x: this.x, y: this.y, alpha: 0.8 });
    }
    return moved;
  }

  triggerPulseEffect() {
    this.pulseRing = 1;
  }

  update(dt, keys, grid) {
    this.animTime += dt;
    if (this.moveCooldown > 0) this.moveCooldown = Math.max(0, this.moveCooldown - dt);
    if (this.pulseRing > 0) this.pulseRing = Math.max(0, this.pulseRing - dt * 2.5);

    if (keys.has("KeyA") || keys.has("ArrowLeft")) this.tryMove(-1, 0, grid);
    else if (keys.has("KeyD") || keys.has("ArrowRight")) this.tryMove(1, 0, grid);
    else if (keys.has("KeyW") || keys.has("ArrowUp")) this.tryMove(0, -1, grid);
    else if (keys.has("KeyS") || keys.has("ArrowDown")) this.tryMove(0, 1, grid);

    // Smoothly interpolate toward target grid cell
    this.x += (this.targetX - this.x) * Math.min(1, dt * this.moveSpeed);
    this.y += (this.targetY - this.y) * Math.min(1, dt * this.moveSpeed);

    this.bioCharge = Math.min(100, this.bioCharge + 8 * dt);
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 12);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 12);

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].alpha -= dt * 2.4;
      if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
    }
  }

  render(ctx) {
    for (const t of this.trail) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, this.radius * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 245, 212, ${t.alpha})`;
      ctx.fill();
    }

    if (this.pulseRing > 0) {
      const ringRadius = this.radius + (1 - this.pulseRing) * 52;
      ctx.beginPath();
      ctx.arc(this.x, this.y, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 245, 212, ${this.pulseRing})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.save();
    const bob = Math.sin(this.animTime * 4) * 1.2;
    ctx.translate(this.x, this.y + bob);
    ctx.scale(this.scaleX, this.scaleY);

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#00f5d4";
    ctx.shadowColor = "#00f5d4";
    ctx.shadowBlur = 16;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#05030a";
    const eyeOffsetX = this.facing * 4;
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 2.5, -2, 2, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 3.5, -2, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
