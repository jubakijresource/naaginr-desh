import { GRID_COLS, GRID_ROWS, CELL_SIZE } from '../config.js';

/**
 * Boishakhi Nodi (Pohela Boishakh River Race) — GDD section 5, level 2.
 * Shared level-module interface (GDD section 10):
 *   init(config), update(dt, snake), render(ctx), checkHazardCollision(headCell)
 * Also exposes getDrift(headCell) — level-specific extension used by main.js for
 * the non-lethal current-drift mechanic ("nudges the snake's next input by one
 * cell if standing in flowing water tiles").
 */
export class Level2River {
  constructor() {
    this.time = 0;
    // Vertical bands of "flowing water" that drift the snake one extra cell downward.
    this.driftCols = [7, 8, 16, 17];
    // Purely decorative boats scrolling past to sell the festival mood (non-hazard).
    this.boats = [
      { y: 2, x: -3, speed: 2.2 },
      { y: 6, x: GRID_COLS + 2, speed: -1.7 },
      { y: 12, x: -3, speed: 1.4 },
    ];
  }

  init() {}

  update(dt) {
    this.time += dt;
    for (const b of this.boats) {
      b.x += b.speed * dt;
      if (b.speed > 0 && b.x > GRID_COLS + 3) b.x = -3;
      if (b.speed < 0 && b.x < -3) b.x = GRID_COLS + 3;
    }
  }

  /** Non-lethal: returns a drift vector if headCell sits in flowing water, else null. */
  getDrift(headCell) {
    if (this.driftCols.includes(headCell.x)) {
      return { x: 0, y: 1 };
    }
    return null;
  }

  /** River level has no instant-death hazard, only the drift above. */
  checkHazardCollision() {
    return false;
  }

  render(ctx) {
    ctx.save();
    for (const col of this.driftCols) {
      const px = col * CELL_SIZE;
      const shimmer = (Math.sin(this.time * 3 + col) + 1) / 2;
      ctx.fillStyle = `rgba(120, 200, 255, ${0.10 + shimmer * 0.10})`;
      ctx.fillRect(px, 0, CELL_SIZE, GRID_ROWS * CELL_SIZE);
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + shimmer * 0.2})`;
      ctx.lineWidth = 2;
      const scroll = (this.time * 40) % CELL_SIZE;
      for (let y = -CELL_SIZE + scroll; y < GRID_ROWS * CELL_SIZE; y += CELL_SIZE) {
        ctx.beginPath();
        ctx.moveTo(px + 6, y + 6);
        ctx.lineTo(px + CELL_SIZE / 2, y + CELL_SIZE / 2);
        ctx.lineTo(px + CELL_SIZE - 6, y + 6);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.font = '22px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const b of this.boats) {
      const px = b.x * CELL_SIZE + CELL_SIZE / 2;
      const py = b.y * CELL_SIZE + CELL_SIZE / 2;
      ctx.fillText('\u{1F6F6}', px, py); // canoe emoji — decorative only
    }
    ctx.restore();
  }
}
