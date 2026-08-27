import { CELL_SIZE, assetUrl } from '../config.js';
import { randomEmptyCell, sameCell } from './Grid.js';

const IMG_CACHE = {};
function getImg(src) {
  if (!src) return null;
  if (!IMG_CACHE[src]) {
    const img = new Image();
    img.src = assetUrl(src);
    IMG_CACHE[src] = img;
  }
  return IMG_CACHE[src];
}

export class PickupManager {
  constructor(pickupTable) {
    this.table = pickupTable;
    this.totalWeight = pickupTable.reduce((sum, p) => sum + p.weight, 0);
    this.current = null;
  }

  rollType() {
    let r = Math.random() * this.totalWeight;
    for (const p of this.table) {
      r -= p.weight;
      if (r <= 0) return p;
    }
    return this.table[0];
  }

  spawn(occupiedCells) {
    const def = this.rollType();
    const cell = randomEmptyCell(occupiedCells);
    this.current = { ...cell, def };
    return this.current;
  }

  checkEaten(headCell) {
    if (this.current && sameCell(this.current, headCell)) {
      const eaten = this.current;
      this.current = null;
      return eaten;
    }
    return null;
  }

  render(ctx) {
    if (!this.current) return;
    const { x, y, def } = this.current;
    const px = x * CELL_SIZE;
    const py = y * CELL_SIZE;
    const img = getImg(def.sprite);
    if (img && img.complete && img.naturalWidth > 0) {
      const pad = 3;
      if (def.golden) {
        ctx.save();
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 12;
      }
      ctx.drawImage(img, px + pad, py + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2);
      if (def.golden) ctx.restore();
    } else {
      ctx.fillStyle = def.color || '#ffffff';
      ctx.beginPath();
      ctx.arc(px + CELL_SIZE / 2, py + CELL_SIZE / 2, CELL_SIZE / 2 - 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
