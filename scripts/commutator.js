export class CommutatorNetwork {
  constructor(level) {
    this.nodes = (level.nodes || []).map((n) => ({ ...n, active: !!n.active }));
    this.strands = level.strands || [];
    this.blooms = (level.blooms || []).map((b) => ({ ...b, powered: false }));
  }

  interactNearest(px, py) {
    const maxDist = 48;
    for (const node of this.nodes) {
      const dist = Math.hypot(node.x - px, node.y - py);
      if (dist <= maxDist) {
        node.active = !node.active;
        break;
      }
    }
  }

  emitPulse(px, py) {
    const maxDist = 64;
    for (const bloom of this.blooms) {
      if (Math.hypot(bloom.x - px, bloom.y - py) <= maxDist) {
        bloom.powered = true;
      }
    }
  }

  getPoweredBloomCount() {
    return this.blooms.filter((b) => b.powered).length;
  }

  update(_dt) {
    // Signal propagation logic will be expanded in Phase 3
  }

  render(ctx) {
    // Render strands
    for (const strand of this.strands) {
      ctx.beginPath();
      ctx.moveTo(strand.x1, strand.y1);
      ctx.lineTo(strand.x2, strand.y2);
      ctx.strokeStyle = strand.powered ? "#00f5d4" : "#2b2740";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Render commutator nodes
    for (const node of this.nodes) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = node.active ? "#ffb703" : "#3c3659";
      ctx.fill();
      ctx.strokeStyle = "#e8e6f0";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Render anchor blooms
    for (const bloom of this.blooms) {
      ctx.beginPath();
      ctx.arc(bloom.x, bloom.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = bloom.powered ? "#00f5d4" : "#1f1a33";
      ctx.fill();
      ctx.strokeStyle = "#00f5d4";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
