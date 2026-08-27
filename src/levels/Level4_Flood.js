import { GRID_COLS, GRID_ROWS, CELL_SIZE } from '../config.js';

/**
 * Bonyo Jowar (Monsoon Flood) — GDD section 5, level 4.
 * Shared level-module interface (GDD section 10):
 *   init(config), update(dt, snake), render(ctx), checkHazardCollision(headCell)
 *
 * A "flood tide" line advances from one edge of the grid on a timer, shrinking the
 * safe zone. It holds at near-full advance for a beat, then recedes fully and picks
 * a new edge (reshuffling the safe zone) before advancing again — forcing the player
 * to keep replanning their route rather than memorizing one static safe lane.
 * Entering the flooded cells is an instant hazard (same as rickshaw contact).
 */
export class Level4Flood {
  constructor() {
    this.time = 0;
    this.edges = ['left', 'right', 'top', 'bottom'];
    this.edgeIndex = 0;
    this.advance = 0; // how many cells deep the flood has crept in from the active edge
    this.speed = 0.9; // cells/sec while advancing
    this.recedeSpeed = 2.6; // cells/sec while receding (faster than advance — clear the reshuffle quickly)
    this.holdDuration = 2.5; // seconds held at max advance before receding
    this.holdTimer = 0;
    this.phase = 'advancing'; // advancing | holding | receding

    // Leaves at least ~5 cells of guaranteed safe width/height on the far side of the
    // sweep so the level never fully closes off — GDD calls for "route replanning", not
    // an unwinnable wall.
    this.margin = 5;
  }

  init() {}

  currentEdge() {
    return this.edges[this.edgeIndex];
  }

  maxAdvance() {
    const edge = this.currentEdge();
    return (edge === 'left' || edge === 'right') ? GRID_COLS - this.margin : GRID_ROWS - this.margin;
  }

  update(dt) {
    this.time += dt;
    const max = this.maxAdvance();
    if (this.phase === 'advancing') {
      this.advance = Math.min(this.advance + this.speed * dt, max);
      if (this.advance >= max) {
        this.phase = 'holding';
        this.holdTimer = this.holdDuration;
      }
    } else if (this.phase === 'holding') {
      this.holdTimer -= dt;
      if (this.holdTimer <= 0) this.phase = 'receding';
    } else if (this.phase === 'receding') {
      this.advance = Math.max(this.advance - this.recedeSpeed * dt, 0);
      if (this.advance <= 0) {
        // Reshuffle: pick a different edge than the one just used so the safe zone
        // actually relocates rather than repeating the same sweep.
        let next = this.edgeIndex;
        while (next === this.edgeIndex) next = Math.floor(Math.random() * this.edges.length);
        this.edgeIndex = next;
        this.phase = 'advancing';
      }
    }
  }

  /** Cell coords -> is it currently under the flood tide. */
  isFlooded(cell) {
    const edge = this.currentEdge();
    const a = Math.floor(this.advance);
    if (a <= 0) return false;
    switch (edge) {
      case 'left': return cell.x < a;
      case 'right': return cell.x >= GRID_COLS - a;
      case 'top': return cell.y < a;
      case 'bottom': return cell.y >= GRID_ROWS - a;
      default: return false;
    }
  }

  /** Flood level has no drift mechanic — instant hazard only. */
  getDrift() {
    return null;
  }

  checkHazardCollision(headCell) {
    return this.isFlooded(headCell);
  }

  render(ctx) {
    const a = Math.floor(this.advance);
    if (a <= 0) return;
    const edge = this.currentEdge();
    let rx = 0, ry = 0, rw = 0, rh = 0;
    let lineX1 = 0, lineY1 = 0, lineX2 = 0, lineY2 = 0;
    if (edge === 'left') {
      rx = 0; ry = 0; rw = a * CELL_SIZE; rh = GRID_ROWS * CELL_SIZE;
      lineX1 = rw; lineY1 = 0; lineX2 = rw; lineY2 = GRID_ROWS * CELL_SIZE;
    } else if (edge === 'right') {
      rx = (GRID_COLS - a) * CELL_SIZE; ry = 0; rw = a * CELL_SIZE; rh = GRID_ROWS * CELL_SIZE;
      lineX1 = rx; lineY1 = 0; lineX2 = rx; lineY2 = GRID_ROWS * CELL_SIZE;
    } else if (edge === 'top') {
      rx = 0; ry = 0; rw = GRID_COLS * CELL_SIZE; rh = a * CELL_SIZE;
      lineX1 = 0; lineY1 = rh; lineX2 = GRID_COLS * CELL_SIZE; lineY2 = rh;
    } else {
      rx = 0; ry = (GRID_ROWS - a) * CELL_SIZE; rw = GRID_COLS * CELL_SIZE; rh = a * CELL_SIZE;
      lineX1 = 0; lineY1 = ry; lineX2 = GRID_COLS * CELL_SIZE; lineY2 = ry;
    }

    ctx.save();
    // muddy rising floodwater fill with a soft ripple gradient
    const shimmer = (Math.sin(this.time * 2.5) + 1) / 2;
    ctx.fillStyle = `rgba(58, 74, 38, ${0.55 + shimmer * 0.08})`;
    ctx.fillRect(rx, ry, rw, rh);

    // scrolling ripple texture inside the flooded band
    ctx.strokeStyle = `rgba(210, 225, 190, ${0.25 + shimmer * 0.2})`;
    ctx.lineWidth = 2;
    const scroll = (this.time * 30) % CELL_SIZE;
    if (edge === 'left' || edge === 'right') {
      for (let y = -CELL_SIZE + scroll; y < rh; y += CELL_SIZE) {
        ctx.beginPath();
        ctx.moveTo(rx, y);
        ctx.quadraticCurveTo(rx + rw / 2, y + CELL_SIZE / 2, rx + rw, y);
        ctx.stroke();
      }
    } else {
      for (let x = -CELL_SIZE + scroll; x < rw; x += CELL_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, ry);
        ctx.quadraticCurveTo(x + CELL_SIZE / 2, ry + rh / 2, x, ry + rh);
        ctx.stroke();
      }
    }

    // bright pulsing tide line marking the advancing edge — the key readability cue
    ctx.strokeStyle = `rgba(190, 230, 255, ${0.6 + shimmer * 0.3})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lineX1, lineY1);
    ctx.lineTo(lineX2, lineY2);
    ctx.stroke();
    ctx.restore();
  }
}
