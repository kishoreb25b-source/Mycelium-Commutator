export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 13;
    this.speed = 250;
    this.jumpForce = -430;
    this.gravity = 980;
    this.grounded = false;
    this.bioCharge = 100;

    // Animation & state
    this.facing = 1;
    this.animTime = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.dashTimer = 0;
    this.dashCooldown = 0;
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

  dash(keys) {
    if (this.dashCooldown > 0 || !this.consumeCharge(20)) return false;

    let dx = 0;
    let dy = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;

    if (dx === 0 && dy === 0) dx = this.facing;
    const len = Math.hypot(dx, dy) || 1;

    this.vx = (dx / len) * 580;
    this.vy = (dy / len) * 580;
    this.dashTimer = 0.16;
    this.dashCooldown = 0.45;
    this.scaleX = 1.35;
    this.scaleY = 0.72;
    return true;
  }

  triggerPulseEffect() {
    this.pulseRing = 1;
  }

  update(dt, keys, worldWidth, worldHeight) {
    this.animTime += dt;
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.pulseRing > 0) this.pulseRing = Math.max(0, this.pulseRing - dt * 2.5);

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.trail.push({ x: this.x, y: this.y, alpha: 0.7 });
    } else {
      let moveDir = 0;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) moveDir -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) moveDir += 1;

      if (moveDir !== 0) {
        this.facing = moveDir;
        if (this.grounded && Math.random() < 0.35) {
          this.trail.push({ x: this.x, y: this.y + this.radius * 0.6, alpha: 0.4 });
        }
      }

      this.vx = moveDir * this.speed;

      if ((keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp")) && this.grounded) {
        this.vy = this.jumpForce;
        this.grounded = false;
        this.scaleX = 0.78;
        this.scaleY = 1.28;
      }

      this.vy += this.gravity * dt;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Floor & wall bounds
    const floorY = worldHeight - 40 - this.radius;
    if (this.y >= floorY) {
      if (!this.grounded && this.vy > 120) {
        this.scaleX = 1.25;
        this.scaleY = 0.78;
      }
      this.y = floorY;
      this.vy = 0;
      this.grounded = true;
    }

    this.x = Math.max(this.radius, Math.min(worldWidth - this.radius, this.x));
    this.bioCharge = Math.min(100, this.bioCharge + 8 * dt);

    // Smoothly recover squash & stretch
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 12);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 12);

    // Update spore trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].alpha -= dt * 2.2;
      if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
    }
  }

  render(ctx) {
    // Render spore trail
    for (const t of this.trail) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, this.radius * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 245, 212, ${t.alpha})`;
      ctx.fill();
    }

    // Render pulse emit ring
    if (this.pulseRing > 0) {
      const ringRadius = this.radius + (1 - this.pulseRing) * 52;
      ctx.beginPath();
      ctx.arc(this.x, this.y, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 245, 212, ${this.pulseRing})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.save();
    const bob = this.grounded && Math.abs(this.vx) > 10 ? Math.sin(this.animTime * 14) * 2 : Math.sin(this.animTime * 3) * 1;
    ctx.translate(this.x, this.y + bob);
    ctx.scale(this.scaleX, this.scaleY);

    // Outer bioluminescent spore body
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.dashTimer > 0 ? "#9d4edd" : "#00f5d4";
    ctx.shadowColor = this.dashTimer > 0 ? "#9d4edd" : "#00f5d4";
    ctx.shadowBlur = 16;
    ctx.fill();

    // Eyes indicating facing direction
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
