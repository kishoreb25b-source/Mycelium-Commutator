export class CommutatorNetwork {
  constructor(level) {
    this.sources = level.sources || [];
    this.nodes = (level.nodes || []).map((n) => ({ ...n, active: !!n.active }));
    this.blooms = (level.blooms || []).map((b) => ({ ...b, powered: false }));
    this.strands = (level.strands || []).map((s) => ({ ...s, powered: false }));
    this.pulseTime = 0;

    this.recomputeNetwork();
  }

  getEndpoint(id) {
    return (
      this.sources.find((s) => s.id === id) ||
      this.nodes.find((n) => n.id === id) ||
      this.blooms.find((b) => b.id === id)
    );
  }

  recomputeNetwork() {
    for (const s of this.strands) s.powered = false;
    for (const b of this.blooms) b.powered = false;

    const visited = new Set(this.sources.map((s) => s.id));
    const queue = [...visited];

    while (queue.length > 0) {
      const currentId = queue.shift();
      const currentNode = this.nodes.find((n) => n.id === currentId);

      // If this is a commutator node and it's inactive, it blocks signal flow
      if (currentNode && !currentNode.active) continue;

      for (const strand of this.strands) {
        let nextId = null;
        if (strand.from === currentId) nextId = strand.to;
        else if (strand.to === currentId) nextId = strand.from;

        if (!nextId) continue;

        strand.powered = true;
        const bloom = this.blooms.find((b) => b.id === nextId);
        if (bloom) bloom.powered = true;

        if (!visited.has(nextId)) {
          visited.add(nextId);
          queue.push(nextId);
        }
      }
    }
  }

  interactNearest(px, py) {
    const maxDist = 52;
    for (const node of this.nodes) {
      if (Math.hypot(node.x - px, node.y - py) <= maxDist) {
        node.active = !node.active;
        this.recomputeNetwork();
        return true;
      }
    }
    return false;
  }

  emitPulse(px, py) {
    const maxDist = 64;
    let changed = false;
    for (const bloom of this.blooms) {
      if (Math.hypot(bloom.x - px, bloom.y - py) <= maxDist) {
        bloom.powered = true;
        changed = true;
      }
    }
    return changed;
  }

  getPoweredBloomCount() {
    return this.blooms.filter((b) => b.powered).length;
  }

  isNetworkComplete() {
    return this.blooms.length > 0 && this.blooms.every((b) => b.powered);
  }

  update(dt) {
    this.pulseTime += dt;
  }

  render(ctx) {
    // Render interconnected mycelium strands
    for (const strand of this.strands) {
      const a = this.getEndpoint(strand.from);
      const b = this.getEndpoint(strand.to);
      if (!a || !b) continue;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      if (strand.powered) {
        ctx.strokeStyle = "#00f5d4";
        ctx.shadowColor = "#00f5d4";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 4;
      } else {
        ctx.strokeStyle = "#2b2740";
        ctx.lineWidth = 3;
      }
      ctx.stroke();

      // Flowing bio-pulse dot on powered paths
      if (strand.powered) {
        const t = (this.pulseTime * 0.8) % 1;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      }
      ctx.restore();
    }

    // Render power sources
    for (const src of this.sources) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(src.x, src.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#9d4edd";
      ctx.shadowColor = "#9d4edd";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.restore();
    }

    // Render commutator nodes
    for (const node of this.nodes) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = node.active ? "#ffb703" : "#2b2740";
      if (node.active) {
        ctx.shadowColor = "#ffb703";
        ctx.shadowBlur = 12;
      }
      ctx.fill();
      ctx.strokeStyle = "#e8e6f0";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Render anchor blooms
    for (const bloom of this.blooms) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(bloom.x, bloom.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = bloom.powered ? "#00f5d4" : "#151126";
      if (bloom.powered) {
        ctx.shadowColor = "#00f5d4";
        ctx.shadowBlur = 16;
      }
      ctx.fill();
      ctx.strokeStyle = "#00f5d4";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
}
