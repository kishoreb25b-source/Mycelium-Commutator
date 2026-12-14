// Canvas renderer for G1284 – Mycelium Commutator.
// Responsible only for drawing the underground mushroom-world visuals.

const Renderer = {
  mushrooms: [
    { x: 95, y: 470, scale: 1.0, capColor: "#2de2e6", glowColor: "rgba(45, 226, 230, 0.45)", phase: 0.0 },
    { x: 155, y: 485, scale: 0.65, capColor: "#a855f7", glowColor: "rgba(168, 85, 247, 0.45)", phase: 1.2 },
    { x: 250, y: 495, scale: 0.5, capColor: "#14b8a6", glowColor: "rgba(20, 184, 166, 0.4)", phase: 2.4 },
    { x: 710, y: 492, scale: 0.58, capColor: "#a855f7", glowColor: "rgba(168, 85, 247, 0.45)", phase: 0.8 },
    { x: 805, y: 482, scale: 0.82, capColor: "#2de2e6", glowColor: "rgba(45, 226, 230, 0.45)", phase: 2.0 },
    { x: 875, y: 472, scale: 1.05, capColor: "#14b8a6", glowColor: "rgba(20, 184, 166, 0.45)", phase: 3.1 }
  ],

  render(ctx, width, height, state) {
    this.drawBackground(ctx, width, height);
    this.drawCavernHills(ctx, width, height);
    this.drawMyceliumTendrils(ctx, width, height, state.time);
    this.drawMushrooms(ctx, state.time);
    if (state.currentState === "game" || state.currentState === "paused") {
      this.drawPlaceholderNetwork(ctx, state.time);
    }
    this.drawParticles(ctx, state.particles);
  },

  drawBackground(ctx, width, height) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#061514");
    grad.addColorStop(0.55, "#0a2422");
    grad.addColorStop(1, "#121024");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Soft ambient underground glow
    const glow = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.45, 420);
    glow.addColorStop(0, "rgba(20, 184, 166, 0.16)");
    glow.addColorStop(0.6, "rgba(168, 85, 247, 0.08)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  },

  drawCavernHills(ctx, width, height) {
    // Distant cavern silhouette
    ctx.fillStyle = "#071b1a";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 420);
    ctx.quadraticCurveTo(180, 385, 360, 425);
    ctx.quadraticCurveTo(560, 460, 760, 410);
    ctx.quadraticCurveTo(880, 385, width, 420);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Foreground underground floor
    ctx.fillStyle = "#041110";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 470);
    ctx.quadraticCurveTo(240, 450, 480, 475);
    ctx.quadraticCurveTo(720, 500, width, 465);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  },

  drawMyceliumTendrils(ctx, width, height, time) {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(45, 226, 230, 0.18)";

    for (let i = 0; i < 4; i++) {
      const yBase = 485 + i * 12;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= width; x += 60) {
        const wave = Math.sin(x * 0.015 + time * 0.8 + i) * 6;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.stroke();
    }
    ctx.restore();
  },

  drawMushrooms(ctx, time) {
    for (const m of this.mushrooms) {
      const pulse = 0.85 + 0.15 * Math.sin(time * 2.2 + m.phase);
      const stemH = 52 * m.scale;
      const stemW = 14 * m.scale;
      const capR = 34 * m.scale;

      ctx.save();
      ctx.translate(m.x, m.y);

      // Glow halo
      const halo = ctx.createRadialGradient(0, -stemH, 4, 0, -stemH, capR * 1.9 * pulse);
      halo.addColorStop(0, m.glowColor);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -stemH, capR * 1.9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Stem
      ctx.fillStyle = "#bfe8e2";
      ctx.beginPath();
      ctx.roundRect(-stemW / 2, -stemH, stemW, stemH, 6 * m.scale);
      ctx.fill();

      // Cap
      ctx.fillStyle = m.capColor;
      ctx.beginPath();
      ctx.arc(0, -stemH, capR, Math.PI, 0);
      ctx.quadraticCurveTo(capR, -stemH + 10 * m.scale, 0, -stemH + 8 * m.scale);
      ctx.quadraticCurveTo(-capR, -stemH + 10 * m.scale, -capR, -stemH);
      ctx.fill();

      // Decorative cap spots
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.arc(-capR * 0.35, -stemH - capR * 0.35, 4 * m.scale, 0, Math.PI * 2);
      ctx.arc(capR * 0.28, -stemH - capR * 0.48, 3 * m.scale, 0, Math.PI * 2);
      ctx.arc(capR * 0.45, -stemH - capR * 0.18, 2.5 * m.scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  },

  drawPlaceholderNetwork(ctx, time) {
    const start = { x: 180, y: 270 };
    const j1 = { x: 380, y: 270 };
    const j2 = { x: 580, y: 200 };
    const j3 = { x: 580, y: 340 };
    const exit = { x: 780, y: 270 };
    const pulse = 0.85 + 0.15 * Math.sin(time * 3);

    ctx.save();
    ctx.lineCap = "round";

    // Connected glowing paths
    const segments = [
      [start, j1],
      [j1, j2],
      [j1, j3],
      [j2, exit],
      [j3, exit]
    ];

    ctx.strokeStyle = "rgba(20, 184, 166, 0.55)";
    ctx.shadowColor = "#2de2e6";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 6;
    for (const [a, b] of segments) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Junction nodes
    for (const node of [j1, j2, j3]) {
      ctx.fillStyle = "#0a2422";
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Glowing starting point
    ctx.fillStyle = "#14b8a6";
    ctx.shadowColor = "#14b8a6";
    ctx.shadowBlur = 14 * pulse;
    ctx.beginPath();
    ctx.arc(start.x, start.y, 16, 0, Math.PI * 2);
    ctx.fill();

    // Glowing destination
    ctx.fillStyle = "#a855f7";
    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 18 * pulse;
    ctx.beginPath();
    ctx.arc(exit.x, exit.y, 18, 0, Math.PI * 2);
    ctx.fill();

    // Small energy-ball placeholder at start
    ctx.fillStyle = "#e6fffb";
    ctx.shadowColor = "#2de2e6";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(start.x, start.y, 8 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
};
