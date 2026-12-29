export const TILE_SIZE = 48;

export const TILES = {
  PATH: 0,
  WALL: 1,
  COMMUTATOR: 2,
  BLOOM: 3,
};

export class Grid {
  constructor(layout, blocks = [], gates = []) {
    this.layout = layout.map((row) => [...row]);
    this.rows = this.layout.length;
    this.cols = this.layout[0]?.length || 0;
    this.blocks = blocks.map((b) => ({
      col: b.col,
      row: b.row,
      x: b.col * TILE_SIZE + TILE_SIZE / 2,
      y: b.row * TILE_SIZE + TILE_SIZE / 2,
    }));
    this.gates = gates.map((g) => ({ ...g, open: !!g.open }));
  }

  getGateAt(col, row) {
    return this.gates.find((g) => g.col === col && g.row === row) || null;
  }

  updateGates(network) {
    for (const gate of this.gates) {
      if (gate.linkedNodeId) {
        const node = network.nodes.find((n) => n.id === gate.linkedNodeId);
        gate.open = !!(node && node.active);
      }
    }
  }

  getBlockAt(col, row) {
    return this.blocks.find((b) => b.col === col && b.row === row) || null;
  }

  tryPushBlock(col, row, dCol, dRow) {
    const block = this.getBlockAt(col, row);
    if (!block) return false;

    const targetCol = col + dCol;
    const targetRow = row + dRow;
    if (!this.isWalkable(targetCol, targetRow) || this.getBlockAt(targetCol, targetRow)) {
      return false;
    }

    block.col = targetCol;
    block.row = targetRow;
    return true;
  }

  update(dt) {
    for (const b of this.blocks) {
      const target = this.gridToWorld(b.col, b.row);
      b.x += (target.x - b.x) * Math.min(1, dt * 14);
      b.y += (target.y - b.y) * Math.min(1, dt * 14);
    }
  }

  inBounds(col, row) {
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
  }

  getTile(col, row) {
    if (!this.inBounds(col, row)) return TILES.WALL;
    return this.layout[row][col];
  }

  isWalkable(col, row) {
    if (this.getTile(col, row) === TILES.WALL) return false;
    const gate = this.getGateAt(col, row);
    if (gate && !gate.open) return false;
    return true;
  }

  gridToWorld(col, row) {
    return {
      x: col * TILE_SIZE + TILE_SIZE / 2,
      y: row * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  render(ctx) {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.layout[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;

        if (tile === TILES.WALL) {
          ctx.fillStyle = "#161128";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#2a2240";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        } else {
          ctx.fillStyle = "rgba(8, 6, 18, 0.55)";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "rgba(42, 34, 64, 0.35)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

          if (tile === TILES.COMMUTATOR || tile === TILES.BLOOM) {
            ctx.fillStyle = "rgba(0, 245, 212, 0.08)";
            ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          }
        }
      }
    }

    // Render timed/linked gates
    for (const g of this.gates) {
      const gx = g.col * TILE_SIZE;
      const gy = g.row * TILE_SIZE;
      ctx.save();
      if (!g.open) {
        ctx.fillStyle = "rgba(230, 57, 70, 0.35)";
        ctx.strokeStyle = "#e63946";
        ctx.lineWidth = 2;
        ctx.fillRect(gx + 4, gy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        ctx.strokeRect(gx + 4, gy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      } else {
        ctx.strokeStyle = "rgba(0, 245, 212, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(gx + 6, gy + 6, TILE_SIZE - 12, TILE_SIZE - 12);
      }
      ctx.restore();
    }

    // Render animated moss & fungal puzzle blocks
    const pulse = Math.sin(performance.now() * 0.004) * 1.5;
    for (const b of this.blocks) {
      const size = TILE_SIZE - 10;
      const bx = b.x - size / 2;
      const by = b.y - size / 2;
      ctx.save();
      // Mossy stone base
      ctx.fillStyle = "#182622";
      ctx.strokeStyle = "#2d6a4f";
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, size, size);
      ctx.strokeRect(bx, by, size, size);

      // Glowing moss top
      ctx.fillStyle = "#00f5d4";
      ctx.shadowColor = "#00f5d4";
      ctx.shadowBlur = 8;
      ctx.fillRect(bx + 2, by + 2, size - 4, 5);

      // Animated fungal cap on top of block
      ctx.beginPath();
      ctx.arc(b.x, by - 2 + pulse * 0.4, 6, Math.PI, 0);
      ctx.fillStyle = "#9d4edd";
      ctx.shadowColor = "#9d4edd";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }
  }
}
