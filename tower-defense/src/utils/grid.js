import { GRID_COLS, GRID_ROWS } from '../constants';
import { PATH } from '../data/path';

/**
 * Build the initial 2D grid. Mark path tiles.
 * Also marks all tiles between consecutive PATH waypoints.
 */
export function buildGrid() {
  const grid = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    grid[row] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      grid[row][col] = { col, row, type: 'ground' };
    }
  }

  // Mark path tiles by walking each segment
  for (let i = 0; i < PATH.length - 1; i++) {
    const from = PATH[i];
    const to = PATH[i + 1];
    const dc = Math.sign(to.col - from.col);
    const dr = Math.sign(to.row - from.row);
    let c = from.col;
    let r = from.row;
    while (c !== to.col || r !== to.row) {
      grid[r][c].type = 'path';
      c += dc;
      r += dr;
    }
    grid[to.row][to.col].type = 'path';
  }

  return grid;
}

export function getTile(grid, col, row) {
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
  return grid[row][col];
}
