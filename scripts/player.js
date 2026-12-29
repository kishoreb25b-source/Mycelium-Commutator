export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 12;
    this.speed = 240;
    this.jumpForce = -420;
    this.gravity = 980;
    this.grounded = false;
    this.bioCharge = 100;
  }

  consumeCharge(amount) {
    if (this.bioCharge >= amount) {
      this.bioCharge -= amount;
      return true;
    }
    return false;
  }

  update(dt, keys, worldWidth, worldHeight) {
    let moveDir = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) moveDir -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) moveDir += 1;

    this.vx = moveDir * this.speed;

    if ((keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp")) && this.grounded) {
      this.vy = this.jumpForce;
      this.grounded = false;
    }

    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Floor & wall bounds (placeholder until platform collision is added)
    const floorY = worldHeight - 40 - this.radius;
    if (this.y >= floorY) {
      this.y = floorY;
      this.vy = 0;
      this.grounded = true;
    }

    this.x = Math.max(this.radius, Math.min(worldWidth - this.radius, this.x));
    this.bioCharge = Math.min(100, this.bioCharge + 8 * dt);
  }

  render(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#00f5d4";
    ctx.shadowColor = "#00f5d4";
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.restore();
  }
}
