import { GRID_COLS, GRID_ROWS, CELL_SIZE } from '../config.js';

export function inBounds(x, y) {
  return x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS;
}

export function wrap(x, y) {
  return {
    x: ((x % GRID_COLS) + GRID_COLS) % GRID_COLS,
    y: ((y % GRID_ROWS) + GRID_ROWS) % GRID_ROWS,
  };
}

export function cellToPx(cell) {
  return cell * CELL_SIZE;
}

export function sameCell(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function randomEmptyCell(occupied) {
  // occupied: array/set of {x,y} to avoid
  const taken = new Set(occupied.map((c) => `${c.x},${c.y}`));
  let x, y, tries = 0;
  do {
    x = Math.floor(Math.random() * GRID_COLS);
    y = Math.floor(Math.random() * GRID_ROWS);
    tries++;
  } while (taken.has(`${x},${y}`) && tries < 500);
  return { x, y };
}
