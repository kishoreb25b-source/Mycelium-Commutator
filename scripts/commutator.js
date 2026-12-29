export class CommutatorNetwork {
  constructor(level) {
    this.sources = level.sources || [];
    this.nodes = (level.nodes || []).map((n) => ({
      ...n,
      active: n.active !== undefined ? !!n.active : n.type === "rotary",
      rotation: n.rotation || 0,
      ports: n.ports || [0, 1, 2, 3],
      duration: n.duration || 5,
      timer: 0,
    }));
    this.reflectors = (level.reflectors || []).map((r) => ({
      ...r,
      angle: r.angle || 0, // 0: '/', 1: '\'
    }));
    this.blooms = (level.blooms || []).map((b) => ({ ...b, powered: false }));
    this.strands = (level.strands || []).map((s) => ({ ...s, powered: false }));
    this.pulseTime = 0;

    this.recomputeNetwork();
  }

  getEndpoint(id) {
    return (
      this.sources.find((s) => s.id === id) ||
      this.nodes.find((n) => n.id === id) ||
      this.reflectors.find((r) => r.id === id) ||
      this.blooms.find((b) => b.id === id)
    );
  }

  getDirection(fromEp, toEp) {
    const dx = toEp.x - fromEp.x;
    const dy = toEp.y - fromEp.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      return dx >= 0 ? 0 : 2; // 0: Right, 2: Left
    }
    return dy >= 0 ? 1 : 3; // 1: Down, 3: Up
  }

  nodeHasPort(node, dir) {
    if (node.type !== "rotary") return node.active;
    return node.ports.some((p) => (p + node.rotation) % 4 === dir);
  }

  reflectDirection(inDir, angle) {
    // inDir: direction signal is coming FROM relative to reflector (0:R, 1:D, 2:L, 3:U)
    if (angle === 0) {
      // '/' mirror: R<->U (0<->3), D<->L (1<->2)
      return [3, 2, 1, 0][inDir];
    }
    // '\' mirror: R<->D (0<->1), U<->L (3<->2)
    return [1, 0, 3, 2][inDir];
  }

  recomputeNetwork() {
    for (const s of this.strands) s.powered = false;
    for (const b of this.blooms) b.powered = false;

    const visited = new Set(this.sources.map((s) => `${s.id}:-1`));
    const queue = this.sources.map((s) => ({ id: s.id, fromDir: -1 }));

    while (queue.length > 0) {
      const { id: currentId, fromDir } = queue.shift();
      const currentEp = this.getEndpoint(currentId);
      const currentNode = this.nodes.find((n) => n.id === currentId);
      const currentReflector = this.reflectors.find((r) => r.id === currentId);

      // Binary nodes block all flow when inactive
      if (currentNode && currentNode.type !== "rotary" && !currentNode.active) continue;

      for (const strand of this.strands) {
        let nextId = null;
        if (strand.from === currentId) nextId = strand.to;
        else if (strand.to === currentId) nextId = strand.from;
        if (!nextId) continue;

        const nextEp = this.getEndpoint(nextId);
        if (!currentEp || !nextEp) continue;

        const outDir = this.getDirection(currentEp, nextEp);

        // Validate outgoing port if current is a rotary node
        if (currentNode && currentNode.type === "rotary") {
          if (!this.nodeHasPort(currentNode, outDir)) continue;
        }

        // Validate reflection if current is a reflector
        if (currentReflector && fromDir !== -1) {
          if (outDir !== this.reflectDirection(fromDir, currentReflector.angle)) continue;
        }

        // Validate incoming port if next is a rotary node
        const inDir = this.getDirection(nextEp, currentEp);
        const nextNode = this.nodes.find((n) => n.id === nextId);
        if (nextNode && nextNode.type === "rotary") {
          if (!this.nodeHasPort(nextNode, inDir)) continue;
        }

        strand.powered = true;
        const bloom = this.blooms.find((b) => b.id === nextId);
        if (bloom) bloom.powered = true;

        const visitKey = `${nextId}:${inDir}`;
        if (!visited.has(visitKey)) {
          visited.add(visitKey);
          queue.push({ id: nextId, fromDir: inDir });
        }
      }
    }
  }

  interactNearest(px, py) {
    const maxDist = 52;
    for (const node of this.nodes) {
      if (Math.hypot(node.x - px, node.y - py) <= maxDist) {
        if (node.type === "rotary") {
          node.rotation = (node.rotation + 1) % 4;
        } else if (node.type === "timed") {
          node.active = true;
          node.timer = node.duration;
        } else {
          node.active = !node.active;
        }
        this.recomputeNetwork();
        return true;
      }
    }
    for (const r of this.reflectors) {
      if (Math.hypot(r.x - px, r.y - py) <= maxDist) {
        r.angle = (r.angle + 1) % 2;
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
    let changed = false;
    for (const node of this.nodes) {
      if (node.type === "timed" && node.active && node.timer > 0) {
        node.timer -= dt;
        if (node.timer <= 0) {
          node.timer = 0;
          node.active = false;
          changed = true;
        }
      }
    }
    if (changed) this.recomputeNetwork();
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
      const isLit = node.type === "rotary" || node.active;
      ctx.fillStyle = isLit ? "#ffb703" : "#2b2740";
      if (isLit) {
        ctx.shadowColor = "#ffb703";
        ctx.shadowBlur = 12;
      }
      ctx.fill();
      ctx.strokeStyle = "#e8e6f0";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw directional ports for rotary nodes
      if (node.type === "rotary") {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#05030a";
        ctx.lineWidth = 3;
        for (const p of node.ports) {
          const angle = ((p + node.rotation) % 4) * (Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(node.x + Math.cos(angle) * 12, node.y + Math.sin(angle) * 12);
          ctx.stroke();
        }
      }
      // Draw countdown ring for timed nodes
      if (node.type === "timed" && node.active && node.timer > 0) {
        const ratio = node.timer / node.duration;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 19, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
        ctx.strokeStyle = "#00f5d4";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Render reflectors
    for (const r of this.reflectors) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = "#1b1630";
      ctx.fill();
      ctx.strokeStyle = "#00bbf9";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw mirror bar ('/' or '\')
      ctx.beginPath();
      const offset = 9;
      if (r.angle === 0) {
        ctx.moveTo(r.x - offset, r.y + offset);
        ctx.lineTo(r.x + offset, r.y - offset);
      } else {
        ctx.moveTo(r.x - offset, r.y - offset);
        ctx.lineTo(r.x + offset, r.y + offset);
      }
      ctx.strokeStyle = "#e8e6f0";
      ctx.shadowColor = "#00bbf9";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 3;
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
