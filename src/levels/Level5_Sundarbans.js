import { GRID_COLS, GRID_ROWS, CELL_SIZE, assetUrl } from '../config.js';

const TIGER_SPRITE = '/assets/hazard_tiger.png';
let tigerImg = null;
function getTigerImg() {
  if (!tigerImg) {
    tigerImg = new Image();
    tigerImg.src = assetUrl(TIGER_SPRITE);
  }
  return tigerImg;
}

/**
 * Sundarbans (endless/score-attack finale) — GDD section 5, level 5.
 * Shared level-module interface (GDD section 10):
 *   init(config), update(dt, snake), render(ctx), checkHazardCollision(headCell)
 *
 * No walls — the level's `walled: false` config flag makes Snake/driftStep wrap edges
 * on its own (see src/core/Snake.js), this module doesn't need to know about that.
 *
 * A Royal Bengal Tiger silhouette patrols a rectangular "territory" zone that slides
 * back and forth across a band of the grid on a fixed timer. The zone cycles between
 * "resting" (tiger not looking — safe to pass through, rendered dim/faded) and
 * "looking" (tiger alert — entering costs a life, rendered bright with a warning pulse)
 * on a readable beat so a skilled player can time a crossing rather than just avoiding
 * the whole band forever.
 */
export class Level5Sundarbans {
  constructor() {
    this.time = 0;

    // Territory zone: a horizontal band `zoneRows` tall that slides left<->right across
    // the grid, `zoneCols` wide, at `patrolSpeed` cells/sec.
    this.zoneRows = 4;
    this.zoneCols = 7;
    this.zoneY = Math.floor(GRID_ROWS / 2) - Math.floor(this.zoneRows / 2);
    this.zoneX = 0;
    this.patrolSpeed = 2.2; // cells/sec, direction flips at the grid edges
    this.patrolDir = 1;

    // Looking / resting cadence — deliberately generous/readable per GDD's "tune
    // difficulty last" note: 1.8s resting (safe, tiger's back turned) then 1.4s
    // looking (dangerous), repeating.
    this.restDuration = 1.8;
    this.lookDuration = 1.4;
    this.phase = 'resting';
    this.phaseTimer = this.restDuration;

    // Brief telegraph flash right before "looking" starts, so a player mid-crossing
    // gets fair warning rather than an instant unreadable hit.
    this.telegraph = 0;
  }

  init() {}

  update(dt) {
    this.time += dt;

    // Slide the territory zone back and forth across the grid.
    this.zoneX += this.patrolDir * this.patrolSpeed * dt;
    const maxX = GRID_COLS - this.zoneCols;
    if (this.zoneX >= maxX) { this.zoneX = maxX; this.patrolDir = -1; }
    if (this.zoneX <= 0) { this.zoneX = 0; this.patrolDir = 1; }

    this.phaseTimer -= dt;
    if (this.phase === 'resting') {
      // telegraph the last 0.5s before the tiger turns to look
      this.telegraph = this.phaseTimer <= 0.5 ? 1 - Math.max(this.phaseTimer, 0) / 0.5 : 0;
      if (this.phaseTimer <= 0) {
        this.phase = 'looking';
        this.phaseTimer = this.lookDuration;
        this.telegraph = 0;
      }
    } else {
      if (this.phaseTimer <= 0) {
        this.phase = 'resting';
        this.phaseTimer = this.restDuration;
      }
    }
  }

  zoneRect() {
    return { x1: Math.floor(this.zoneX), y1: this.zoneY, x2: Math.floor(this.zoneX) + this.zoneCols, y2: this.zoneY + this.zoneRows };
  }

  inZone(cell) {
    const r = this.zoneRect();
    return cell.x >= r.x1 && cell.x < r.x2 && cell.y >= r.y1 && cell.y < r.y2;
  }

  /** No drift mechanic in the Sundarbans — instant hazard only, same shape as Level 3/4. */
  getDrift() {
    return null;
  }

  checkHazardCollision(headCell) {
    return this.phase === 'looking' && this.inZone(headCell);
  }

  render(ctx) {
    const r = this.zoneRect();
    const px = r.x1 * CELL_SIZE;
    const py = r.y1 * CELL_SIZE;
    const pw = (r.x2 - r.x1) * CELL_SIZE;
    const ph = (r.y2 - r.y1) * CELL_SIZE;

    ctx.save();
    if (this.phase === 'looking') {
      const pulse = (Math.sin(this.time * 10) + 1) / 2;
      ctx.fillStyle = `rgba(180, 30, 20, ${0.28 + pulse * 0.12})`;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = `rgba(255, 90, 60, ${0.7 + pulse * 0.3})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);
    } else {
      // resting: faint dim tint, warming toward the telegraph flash right before it wakes
      ctx.fillStyle = `rgba(40, 30, 10, ${0.12 + this.telegraph * 0.18})`;
      ctx.fillRect(px, py, pw, ph);
      if (this.telegraph > 0) {
        ctx.strokeStyle = `rgba(255, 160, 60, ${this.telegraph * 0.6})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
      }
    }

    // Tiger silhouette sprite, centered in the zone, flipped to face its patrol direction.
    const img = getTigerImg();
    if (img.complete && img.naturalWidth > 0) {
      const spriteH = ph * 0.85;
      const spriteW = spriteH * (img.naturalWidth / img.naturalHeight);
      const cx = px + pw / 2;
      const cy = py + ph / 2;
      ctx.globalAlpha = this.phase === 'looking' ? 1 : 0.55;
      ctx.translate(cx, cy);
      if (this.patrolDir > 0) ctx.scale(-1, 1); // sprite art faces left by default; flip when patrolling right
      ctx.drawImage(img, -spriteW / 2, -spriteH / 2, spriteW, spriteH);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}
