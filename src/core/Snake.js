import { GRID_COLS, GRID_ROWS, CELL_SIZE, START_LENGTH, INPUT_BUFFER_MAX } from '../config.js';

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function isOpposite(a, b) {
  return DIRS[a].x === -DIRS[b].x && DIRS[a].y === -DIRS[b].y;
}

export class Snake {
  constructor(spawn = { x: 5, y: 8 }, skinImage = null) {
    this.skinImage = skinImage;
    this.reset(spawn);
  }

  reset(spawn = { x: 5, y: 8 }) {
    this.dir = 'right';
    // pending direction queue (input buffering — never drop a rapid keypress)
    this.queue = [];
    this.segments = [];
    for (let i = 0; i < START_LENGTH; i++) {
      this.segments.push({ x: spawn.x - i, y: spawn.y });
    }
    this.growPending = 0;
    this.shielded = false;
  }

  get head() {
    return this.segments[0];
  }

  queueDirection(newDir) {
    if (!DIRS[newDir]) return;
    // Compare against the last queued direction (or current dir if queue empty)
    // so a fast double-tap can't reverse into itself even before it's applied.
    const last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
    if (isOpposite(last, newDir)) return;
    if (newDir === last) return; // no-op duplicate
    if (this.queue.length >= INPUT_BUFFER_MAX) return;
    this.queue.push(newDir);
  }

  grow(amount = 1) {
    this.growPending += amount;
  }

  /** Advance one grid step. Returns { head, ateTail, selfCollision } info via caller checks. */
  step(walled) {
    if (this.queue.length) {
      this.dir = this.queue.shift();
    }
    const d = DIRS[this.dir];
    let nx = this.head.x + d.x;
    let ny = this.head.y + d.y;

    if (!walled) {
      nx = ((nx % GRID_COLS) + GRID_COLS) % GRID_COLS;
      ny = ((ny % GRID_ROWS) + GRID_ROWS) % GRID_ROWS;
    }

    const newHead = { x: nx, y: ny };
    const hitWall = walled && (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS);

    // self-collision check against current body (excluding the tail cell that
    // will vacate this step, unless we're about to grow)
    const bodyToCheck = this.growPending > 0 ? this.segments : this.segments.slice(0, -1);
    const hitSelf = bodyToCheck.some((s) => s.x === newHead.x && s.y === newHead.y);

    if (hitWall) {
      return { hitWall: true, hitSelf: false, head: newHead };
    }

    this.segments.unshift(newHead);
    if (this.growPending > 0) {
      this.growPending--;
    } else {
      this.segments.pop();
    }

    return { hitWall: false, hitSelf, head: newHead };
  }

  /**
   * Shift the snake by one extra cell in `vector` without consuming growPending
   * (used by level hazard modules like the Level 2 river current — GDD section 5:
   * "nudges the snake's next input by one cell if standing in flowing water tiles").
   * Mirrors step()'s wall/self-collision semantics but never grows.
   */
  driftStep(vector, walled) {
    let nx = this.head.x + vector.x;
    let ny = this.head.y + vector.y;

    if (!walled) {
      nx = ((nx % GRID_COLS) + GRID_COLS) % GRID_COLS;
      ny = ((ny % GRID_ROWS) + GRID_ROWS) % GRID_ROWS;
    }

    const newHead = { x: nx, y: ny };
    const hitWall = walled && (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS);
    if (hitWall) {
      return { hitWall: true, hitSelf: false, head: newHead };
    }

    const bodyToCheck = this.segments.slice(0, -1);
    const hitSelf = bodyToCheck.some((s) => s.x === newHead.x && s.y === newHead.y);

    this.segments.unshift(newHead);
    this.segments.pop();

    return { hitWall: false, hitSelf, head: newHead };
  }

  render(ctx) {
    const segs = this.segments;
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i];
      const px = s.x * CELL_SIZE;
      const py = s.y * CELL_SIZE;
      const isHead = i === 0;
      const pad = isHead ? 1 : 2;

      if (this.skinImage && this.skinImage.complete && this.skinImage.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        const r = isHead ? 8 : 6;
        roundRect(ctx, px + pad, py + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, r);
        ctx.clip();
        // tile the kantha texture, offset by segment index for a "flowing pattern" feel
        const tw = 48;
        const offset = (i * 9) % tw;
        ctx.drawImage(
          this.skinImage,
          px - offset, py,
          CELL_SIZE + tw, CELL_SIZE
        );
        ctx.restore();
      } else {
        ctx.fillStyle = isHead ? '#ffcb47' : (i % 2 === 0 ? '#c0392b' : '#e0724a');
        roundRect(ctx, px + pad, py + pad, CELL_SIZE - pad * 2, CELL_SIZE - pad * 2, isHead ? 8 : 6);
        ctx.fill();
      }

      if (isHead) {
        drawEyes(ctx, s, this.dir);
      }
    }
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawEyes(ctx, cell, dir) {
  const cx = cell.x * CELL_SIZE + CELL_SIZE / 2;
  const cy = cell.y * CELL_SIZE + CELL_SIZE / 2;
  const d = DIRS[dir];
  const perp = { x: -d.y, y: d.x };
  const eyeOffset = 6;
  const forward = 5;
  ctx.fillStyle = '#1b1108';
  for (const s of [-1, 1]) {
    const ex = cx + d.x * forward + perp.x * eyeOffset * s;
    const ey = cy + d.y * forward + perp.y * eyeOffset * s;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
