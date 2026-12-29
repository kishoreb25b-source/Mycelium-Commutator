export const TILE_SIZE = 48;

export const TILES = {
  PATH: 0,
  WALL: 1,
  COMMUTATOR: 2,
  BLOOM: 3,
};

export class Grid {
  constructor(layout, blocks = []) {
    this.layout = layout.map((row) => [...row]);
    this.rows = this.layout.length;
    this.cols = this.layout[0]?.length || 0;
    this.blocks = blocks.map((b) => ({
      col: b.col,
      row: b.row,
      x: b.col * TILE_SIZE + TILE_SIZE / 2,
      y: b.row * TILE_SIZE + TILE_SIZE / 2,
    }));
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
    return this.getTile(col, row) !== TILES.WALL;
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
          ctx.fillStyle = "#080612";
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

    // Render movable puzzle blocks
    for (const b of this.blocks) {
      const size = TILE_SIZE - 10;
      ctx.save();
      ctx.fillStyle = "#2b2248";
      ctx.strokeStyle = "#9d4edd";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#9d4edd";
      ctx.shadowBlur = 8;
      ctx.fillRect(b.x - size / 2, b.y - size / 2, size, size);
      ctx.strokeRect(b.x - size / 2, b.y - size / 2, size, size);
      ctx.restore();
    }
  }
}
