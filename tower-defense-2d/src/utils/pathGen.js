import { GRID_COLS, GRID_ROWS } from '../constants';

const FALLBACK_PATH = [
  { col: 0, row: 5 },
  { col: 3, row: 5 },
  { col: 3, row: 2 },
  { col: 7, row: 2 },
  { col: 7, row: 7 },
  { col: 11, row: 7 },
  { col: 11, row: 4 },
  { col: GRID_COLS - 1, row: 4 },
];

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generatePath() {
  try {
    return tryGenerate();
  } catch {
    return [...FALLBACK_PATH];
  }
}

/**
 * Generate a non-crossing zigzag path from left to right edge.
 *
 * Strategy: alternate horizontal segments at distinct rows with vertical
 * segments at monotonically-increasing columns. This guarantees no crossings:
 * - Horizontal segments are at distinct rows (shuffled pool)
 * - Vertical segments are at strictly increasing columns
 */
function tryGenerate() {
  const MIN_ROW = 1;
  const MAX_ROW = GRID_ROWS - 2; // rows 1–8 for a 10-row grid

  const NUM_TURNS = 3 + Math.floor(Math.random() * 3); // 3–5 direction changes

  // Pick NUM_TURNS+1 distinct rows — one per horizontal segment
  const rowPool = [];
  for (let r = MIN_ROW; r <= MAX_ROW; r++) rowPool.push(r);
  shuffle(rowPool);
  const rows = rowPool.slice(0, NUM_TURNS + 1);

  // Distribute turn columns evenly across the grid width with small jitter
  const segWidth = (GRID_COLS - 2) / NUM_TURNS;
  const turnCols = [];
  for (let i = 0; i < NUM_TURNS; i++) {
    const center = Math.round(segWidth * (i + 0.5) + 1);
    const jitter = Math.floor((Math.random() - 0.5) * segWidth * 0.5);
    const col = Math.min(Math.max(center + jitter, i + 1), GRID_COLS - 2 - (NUM_TURNS - 1 - i));
    turnCols.push(col);
  }
  // Ensure strictly increasing
  for (let i = 1; i < turnCols.length; i++) {
    if (turnCols[i] <= turnCols[i - 1]) turnCols[i] = turnCols[i - 1] + 1;
  }

  const waypoints = [{ col: 0, row: rows[0] }];
  let currentRow = rows[0];

  for (let i = 0; i < NUM_TURNS; i++) {
    const col = turnCols[i];
    const nextRow = rows[i + 1];
    waypoints.push({ col, row: currentRow }); // go right
    waypoints.push({ col, row: nextRow });     // turn up or down
    currentRow = nextRow;
  }

  waypoints.push({ col: GRID_COLS - 1, row: currentRow }); // exit right edge
  return waypoints;
}
