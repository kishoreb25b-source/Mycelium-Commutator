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
    const levelIndex = state.currentLevelIndex || 0;
    const bgTheme = state.bgThemeIndex || 0;
    this.drawBackground(ctx, width, height, state.time, levelIndex, bgTheme);
    this.drawCaveWalls(ctx, width, height, state.time);
    this.drawCavernHills(ctx, width, height);
    this.drawMyceliumTendrils(ctx, width, height, state.time, levelIndex);
    this.drawMushrooms(ctx, state.time);
    if (state.currentState === "game" || state.currentState === "paused" || state.currentState === "gameover") {
      this.drawPlaceholderNetwork(ctx, state);
    }
    this.drawParticles(ctx, state.particles);
    if (state.hazardFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(217, 70, 239, ${state.hazardFlash * 0.28})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  },

  drawBackground(ctx, width, height, time, levelIndex = 0, bgTheme = 0) {
    const themes = [
      { top: "#051110", mid: "#071b1a", bot: "#100e20", left: "rgba(20, 184, 166, 0.18)", right: "rgba(168, 85, 247, 0.16)" },
      { top: "#0c0718", mid: "#170b2b", bot: "#240a2a", left: "rgba(168, 85, 247, 0.24)", right: "rgba(217, 70, 239, 0.2)" },
      { top: "#04140d", mid: "#072619", bot: "#0d1f16", left: "rgba(16, 185, 129, 0.22)", right: "rgba(45, 226, 230, 0.18)" },
      { top: "#070b1a", mid: "#0d1530", bot: "#180d2e", left: "rgba(56, 189, 248, 0.22)", right: "rgba(192, 132, 252, 0.2)" }
    ];
    const theme = themes[(bgTheme + levelIndex) % themes.length];
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.top);
    grad.addColorStop(0.5, theme.mid);
    grad.addColorStop(1, theme.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle animated ambient lighting near edges
    const shift = Math.sin(time * 0.6) * 18;
    const leftGlow = ctx.createRadialGradient(140 + shift, height * 0.35, 20, 140 + shift, height * 0.35, 280);
    leftGlow.addColorStop(0, theme.left);
    leftGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 0, width, height);

    const rightGlow = ctx.createRadialGradient(width - 140 - shift, height * 0.6, 20, width - 140 - shift, height * 0.6, 280);
    rightGlow.addColorStop(0, theme.right);
    rightGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rightGlow;
    ctx.fillRect(0, 0, width, height);
  },

  drawCaveWalls(ctx, width, height, time) {
    const sway = Math.sin(time * 0.5) * 4;

    // Upper cave ceiling silhouette
    ctx.fillStyle = "#040d0c";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 62 + sway * 0.4);
    ctx.quadraticCurveTo(width * 0.78, 92, width * 0.55, 58 - sway * 0.3);
    ctx.quadraticCurveTo(width * 0.3, 30, 0, 72 + sway * 0.3);
    ctx.closePath();
    ctx.fill();

    // Left and right layered rock silhouettes
    ctx.fillStyle = "#051211";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(54 + sway, 140);
    ctx.lineTo(36, 320);
    ctx.lineTo(68 - sway * 0.5, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, 0);
    ctx.lineTo(width - 54 - sway, 150);
    ctx.lineTo(width - 38, 330);
    ctx.lineTo(width - 68 + sway * 0.5, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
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

  drawMyceliumTendrils(ctx, width, height, time, levelIndex = 0) {
    const isLevel2 = levelIndex === 1;
    const rootPulse = 0.16 + 0.08 * Math.sin(time * 1.8);
    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isLevel2
      ? `rgba(168, 85, 247, ${rootPulse + 0.06})`
      : `rgba(45, 226, 230, ${rootPulse})`;

    // Ground roots (denser in Level 2)
    const groundCount = isLevel2 ? 6 : 4;
    for (let i = 0; i < groundCount; i++) {
      const yBase = 478 + i * 10;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= width; x += 60) {
        const wave = Math.sin(x * 0.015 + time * 0.8 + i) * 6;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.stroke();
    }

    // Subtle roots along cave walls
    ctx.strokeStyle = isLevel2
      ? `rgba(217, 70, 239, ${rootPulse + 0.05})`
      : `rgba(20, 184, 166, ${rootPulse + 0.04})`;
    for (const xBase of [26, width - 26]) {
      ctx.beginPath();
      ctx.moveTo(xBase, 70);
      for (let y = 70; y <= height - 60; y += 50) {
        const wave = Math.sin(y * 0.02 + time * 0.9) * 5;
        ctx.lineTo(xBase + wave, y);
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
      this.roundedRect(ctx, -stemW / 2, -stemH, stemW, stemH, 6 * m.scale);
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

  drawPlaceholderNetwork(ctx, state) {
    const network = state.network;
    if (!network) return;

    const time = state.time;
    const pulse = 0.85 + 0.15 * Math.sin(time * 3);
    const nodeById = new Map(network.nodes.map((node) => [node.id, node]));

    ctx.save();
    ctx.lineCap = "round";

    // Draw hyphae connections (active paths glow brightly, inactive remain dim)
    network.connections.forEach((conn, idx) => {
      const fromNode = nodeById.get(conn.from);
      const toNode = nodeById.get(conn.to);
      if (!fromNode || !toNode) return;

      if (conn.blocked) {
        ctx.save();
        ctx.strokeStyle = "rgba(245, 158, 11, 0.38)";
        ctx.setLineDash([8, 6]);
        ctx.shadowBlur = 0;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (conn.active) {
        const pathPulse = 0.78 + 0.16 * Math.sin(time * 5 + idx);
        ctx.strokeStyle = conn.isHazard
          ? `rgba(217, 70, 239, ${pathPulse})`
          : `rgba(45, 226, 230, ${pathPulse})`;
        ctx.shadowColor = conn.glow;
        ctx.shadowBlur = 14 + 4 * Math.sin(time * 5 + idx);
        ctx.lineWidth = conn.width;
      } else {
        ctx.strokeStyle = conn.isHazard ? "rgba(168, 85, 247, 0.18)" : "rgba(20, 184, 166, 0.2)";
        ctx.shadowBlur = 0;
        ctx.lineWidth = Math.max(3, conn.width - 2);
      }

      ctx.beginPath();
      ctx.moveTo(fromNode.x, fromNode.y);
      ctx.lineTo(toNode.x, toNode.y);
      ctx.stroke();
    });

    // Draw moving current particles with a soft glowing trail along active connections
    if (state.currentParticles) {
      for (const p of state.currentParticles) {
        const conn = network.connections[p.connIndex];
        if (!conn || !conn.active) continue;
        const fromNode = nodeById.get(conn.from);
        const toNode = nodeById.get(conn.to);
        if (!fromNode || !toNode) continue;

        const dx = toNode.x - fromNode.x;
        const dy = toNode.y - fromNode.y;
        const px = fromNode.x + dx * p.t;
        const py = fromNode.y + dy * p.t;
        const trailT = Math.max(0, p.t - 0.08);
        const tx = fromNode.x + dx * trailT;
        const ty = fromNode.y + dy * trailT;

        ctx.save();
        ctx.strokeStyle = conn.isHazard ? "rgba(240, 171, 252, 0.55)" : "rgba(45, 226, 230, 0.55)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = "#e6fffb";
        ctx.shadowColor = conn.isHazard ? "#f0abfc" : "#2de2e6";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw nodes by type
    let junctionIndex = 0;
    for (const node of network.nodes) {
      if (node.type === "junction") {
        const isHovered = junctionIndex === state.hoveredJunctionIndex;
        const isFlipped = node.state === "flipped";

        if (node.flipPulse > 0) {
          ctx.save();
          ctx.strokeStyle = isFlipped ? "#2de2e6" : "#a855f7";
          ctx.globalAlpha = node.flipPulse * 0.85;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 14 + (1 - node.flipPulse) * 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (isHovered) {
          ctx.save();
          ctx.strokeStyle = "rgba(45, 226, 230, 0.65)";
          ctx.shadowColor = "#2de2e6";
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 17, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = isFlipped ? "#155e75" : "#0a2422";
        ctx.strokeStyle = isFlipped ? "#2de2e6" : "#a855f7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner commutator bar showing NORMAL vs FLIPPED orientation
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(isFlipped ? Math.PI / 4 : 0);
        ctx.strokeStyle = isFlipped ? "#e6fffb" : "#c084fc";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.restore();

        junctionIndex++;
      } else if (node.type === "rotate_block") {
        const isHovered = junctionIndex === state.hoveredJunctionIndex;
        const dirAngles = { UP: -Math.PI / 2, RIGHT: 0, DOWN: Math.PI / 2, LEFT: Math.PI };
        const angle = dirAngles[node.dir] || 0;

        if (node.flipPulse > 0) {
          ctx.save();
          ctx.strokeStyle = "#2de2e6";
          ctx.globalAlpha = node.flipPulse * 0.85;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 16 + (1 - node.flipPulse) * 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (isHovered) {
          ctx.save();
          ctx.strokeStyle = "rgba(45, 226, 230, 0.7)";
          ctx.shadowColor = "#2de2e6";
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2;
          this.roundedRect(ctx, node.x - 18, node.y - 18, 36, 36, 8);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = node.energized ? "#155e75" : "#0a2422";
        ctx.strokeStyle = node.energized ? "#2de2e6" : "#a855f7";
        ctx.lineWidth = 3;
        this.roundedRect(ctx, node.x - 14, node.y - 14, 28, 28, 6);
        ctx.fill();
        ctx.stroke();

        // Directional arrow
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(angle);
        ctx.strokeStyle = "#e6fffb";
        ctx.fillStyle = "#e6fffb";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(3, -4);
        ctx.lineTo(3, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        junctionIndex++;
      } else if (node.type === "slide_block") {
        const isHovered = junctionIndex === state.hoveredJunctionIndex;

        // Draw slot track and empty slots once per slide_block
        if (node.slots && node.id === "sb1") {
          ctx.save();
          ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(node.slots[0].x, node.slots[0].y);
          ctx.lineTo(node.slots[node.slots.length - 1].x, node.slots[node.slots.length - 1].y);
          ctx.stroke();
          ctx.setLineDash([]);
          for (const slot of node.slots) {
            ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
            ctx.beginPath();
            ctx.arc(slot.x, slot.y, 13, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (isHovered) {
          ctx.save();
          ctx.strokeStyle = "#f59e0b";
          ctx.shadowColor = "#f59e0b";
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2;
          this.roundedRect(ctx, node.x - 18, node.y - 18, 36, 36, 8);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = "#451a03";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        this.roundedRect(ctx, node.x - 14, node.y - 14, 28, 28, 6);
        ctx.fill();
        ctx.stroke();

        // Grip bars on movable block
        ctx.strokeStyle = "#fcd34d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(node.x - 5, node.y - 5);
        ctx.lineTo(node.x + 5, node.y - 5);
        ctx.moveTo(node.x - 5, node.y);
        ctx.lineTo(node.x + 5, node.y);
        ctx.moveTo(node.x - 5, node.y + 5);
        ctx.lineTo(node.x + 5, node.y + 5);
        ctx.stroke();

        junctionIndex++;
      } else if (node.type === "mirror") {
        const isHovered = junctionIndex === state.hoveredJunctionIndex;
        const rad = ((node.angleDeg || 45) * Math.PI) / 180;

        if (node.flipPulse > 0) {
          ctx.save();
          ctx.strokeStyle = "#2de2e6";
          ctx.globalAlpha = node.flipPulse * 0.85;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 16 + (1 - node.flipPulse) * 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (isHovered) {
          ctx.save();
          ctx.strokeStyle = "rgba(45, 226, 230, 0.7)";
          ctx.shadowColor = "#2de2e6";
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = node.energized ? "#0e4f5c" : "#071b1a";
        ctx.strokeStyle = node.energized ? "#67e8f9" : "#2de2e6";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Mirror reflective bar
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(rad);
        ctx.strokeStyle = "#e6fffb";
        ctx.shadowColor = "#67e8f9";
        ctx.shadowBlur = 8;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();
        ctx.restore();

        junctionIndex++;
      } else if (node.type === "timed_gate") {
        const isHovered = junctionIndex === state.hoveredJunctionIndex;
        const halfPeriod = (node.gatePeriod || 4) * 0.5;
        const phaseProgress = 1 - ((node.gateTimer || 0) % halfPeriod) / halfPeriod;

        if (isHovered) {
          ctx.save();
          ctx.strokeStyle = "rgba(45, 226, 230, 0.7)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 19, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = node.isOpen ? "#0d3533" : "#3b0a14";
        ctx.strokeStyle = node.isOpen ? "#2de2e6" : "#ef4444";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Countdown arc
        ctx.save();
        ctx.strokeStyle = node.isOpen ? "#e6fffb" : "#fca5a5";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * phaseProgress);
        ctx.stroke();
        ctx.restore();

        junctionIndex++;
      } else if (node.type === "start") {
        ctx.fillStyle = "#14b8a6";
        ctx.shadowColor = "#14b8a6";
        ctx.shadowBlur = 14 * pulse;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 16, 0, Math.PI * 2);
        ctx.fill();

        // Small energy-ball placeholder at start
        ctx.fillStyle = "#e6fffb";
        ctx.shadowColor = "#2de2e6";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 8 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.type === "exit") {
        const chuteColor = node.color || "#a855f7";
        const ratio = node.targetSupply ? Math.min(1, node.supply / node.targetSupply) : 0;
        const isFull = ratio >= 1;

        ctx.fillStyle = chuteColor;
        ctx.shadowColor = chuteColor;
        ctx.shadowBlur = (10 + ratio * 16) * (node.energized ? pulse : 1);
        ctx.beginPath();
        ctx.arc(node.x, node.y, 18, 0, Math.PI * 2);
        ctx.fill();

        if (node.energized && !isFull) {
          ctx.strokeStyle = "rgba(230, 255, 251, 0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 21 + 3 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        } else if (isFull) {
          ctx.strokeStyle = "#e6fffb";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 23, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Supply indicator bar and label to the right of the chute
        const barX = node.x + 30;
        const barY = node.y - 6;
        const barW = 84;
        const barH = 12;

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#041110";
        ctx.strokeStyle = chuteColor;
        ctx.lineWidth = 1.5;
        this.roundedRect(ctx, barX, barY, barW, barH, 6);
        ctx.fill();
        ctx.stroke();

        if (ratio > 0) {
          ctx.fillStyle = chuteColor;
          this.roundedRect(ctx, barX + 2, barY + 2, (barW - 4) * ratio, barH - 4, 4);
          ctx.fill();
        }

        ctx.fillStyle = isFull ? "#e6fffb" : "#9ad8d4";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "left";
        const statusText = isFull ? `${node.label} FULL` : `${node.label} ${Math.round(ratio * 100)}%`;
        ctx.fillText(statusText, barX, barY - 6);
      } else if (node.type === "spore") {
        this.drawSporeNode(ctx, node, time, node.id === state.triggeredSporeId);
      }
    }

    // Draw rotating rotor near central commutator junction
    if (state.rotor) {
      this.drawRotor(ctx, state.rotor, pulse);
    }

    // Draw brush indicator around the selected junction
    if (state.brush) {
      ctx.save();
      ctx.strokeStyle = "#2de2e6";
      ctx.shadowColor = "#2de2e6";
      ctx.shadowBlur = 16 * pulse;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(state.brush.x, state.brush.y, 21 + pulse * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  },

  drawSporeNode(ctx, node, time, isTriggered = false) {
    const floatY = Math.sin(time * 2.2 + (node.phase || 0)) * 3;
    const pulse = 0.85 + 0.15 * Math.sin(time * 3 + (node.phase || 0));

    ctx.save();
    ctx.translate(node.x, node.y + floatY);

    ctx.fillStyle = isTriggered ? "#f0abfc" : node.energized ? "#d946ef" : "#7e22ce";
    ctx.shadowColor = isTriggered ? "#f0abfc" : node.energized ? "#f0abfc" : "#a855f7";
    ctx.shadowBlur = isTriggered ? 24 : node.energized ? 18 * pulse : 8;

    const cluster = [
      { dx: 0, dy: 0, r: 9 },
      { dx: -9, dy: 5, r: 6 },
      { dx: 9, dy: 4, r: 6.5 },
      { dx: 2, dy: -8, r: 5.5 }
    ];
    for (const c of cluster) {
      ctx.beginPath();
      ctx.arc(c.dx, c.dy, c.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    if (node.energized) {
      ctx.strokeStyle = "rgba(240, 171, 252, 0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  },

  drawRotor(ctx, rotor, pulse) {
    ctx.save();
    ctx.translate(rotor.x, rotor.y);

    // Subtle outer glow
    const glowStrength = 12 * pulse + rotor.pulse * 14;
    ctx.strokeStyle = rotor.pulse > 0 ? "#2de2e6" : "rgba(20, 184, 166, 0.55)";
    ctx.shadowColor = "#2de2e6";
    ctx.shadowBlur = glowStrength;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + rotor.pulse * 4, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating mechanical ring and spokes
    ctx.save();
    ctx.rotate(rotor.angle);
    ctx.strokeStyle = "#14b8a6";
    ctx.fillStyle = "#071b1a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = i % 2 === 0 ? "#2de2e6" : "#a855f7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Directional routing indicator
    ctx.save();
    ctx.rotate(rotor.orientationAngle);
    ctx.strokeStyle = "#e6fffb";
    ctx.shadowColor = "#2de2e6";
    ctx.shadowBlur = 8;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  },

  roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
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
