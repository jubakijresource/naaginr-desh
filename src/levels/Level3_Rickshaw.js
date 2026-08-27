import { GRID_COLS, CELL_SIZE, assetUrl } from '../config.js';

const IMG_CACHE = {};
function getImg(src) {
  if (!IMG_CACHE[src]) {
    const img = new Image();
    img.src = assetUrl(src);
    IMG_CACHE[src] = img;
  }
  return IMG_CACHE[src];
}

/**
 * Dhakar Rickshaw Goli (Dhaka Rickshaw Alley) — GDD section 5, level 3.
 * Shared level-module interface (GDD section 10):
 *   init(config), update(dt, snake), render(ctx), checkHazardCollision(headCell)
 * 3-4 rickshaws move back-and-forth on fixed lanes; instant hazard on contact.
 */
export class Level3Rickshaw {
  constructor() {
    this.sprite = getImg('/assets/hazard_rickshaw.png');
    this.rickshaws = [
      { row: 2, minX: 1, maxX: GRID_COLS - 2, x: 3, dir: 1, speed: 3.2 },
      { row: 6, minX: 1, maxX: GRID_COLS - 2, x: GRID_COLS - 4, dir: -1, speed: 4.0 },
      { row: 10, minX: 1, maxX: GRID_COLS - 2, x: 6, dir: 1, speed: 2.6 },
      { row: 13, minX: 1, maxX: GRID_COLS - 2, x: GRID_COLS - 6, dir: -1, speed: 3.6 },
    ];
  }

  init() {}

  update(dt) {
    for (const r of this.rickshaws) {
      r.x += r.dir * r.speed * dt;
      if (r.x >= r.maxX) { r.x = r.maxX; r.dir = -1; }
      if (r.x <= r.minX) { r.x = r.minX; r.dir = 1; }
    }
  }

  /** Rickshaw Alley has no drift mechanic. */
  getDrift() {
    return null;
  }

  checkHazardCollision(headCell) {
    for (const r of this.rickshaws) {
      if (headCell.x === Math.round(r.x) && headCell.y === r.row) return true;
    }
    return false;
  }

  render(ctx) {
    for (const r of this.rickshaws) {
      const px = Math.round(r.x) * CELL_SIZE;
      const py = r.row * CELL_SIZE;
      if (this.sprite.complete && this.sprite.naturalWidth > 0) {
        ctx.save();
        if (r.dir < 0) {
          // flip horizontally so the rickshaw visually faces its direction of travel
          ctx.translate(px + CELL_SIZE, py);
          ctx.scale(-1, 1);
          ctx.drawImage(this.sprite, 0, 0, CELL_SIZE, CELL_SIZE);
        } else {
          ctx.drawImage(this.sprite, px, py, CELL_SIZE, CELL_SIZE);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = '#e0724a';
        ctx.fillRect(px + 2, py + 4, CELL_SIZE - 4, CELL_SIZE - 8);
      }
    }
  }
}
