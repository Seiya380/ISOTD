import { TILE_HALF_W, TILE_HALF_H } from '../constants';

/**
 * Convert logical grid coords to canvas screen coords (tile center).
 * originX/originY are passed at runtime so we can adjust to canvas size.
 */
export function toScreen(col, row, originX, originY) {
  const x = (col - row) * TILE_HALF_W + originX;
  const y = (col + row) * TILE_HALF_H + originY;
  return { x, y };
}

/**
 * Interpolate screen position along the PATH for an enemy.
 * pathIndex = current waypoint index, progress = 0..1 toward next waypoint.
 */
export function enemyScreenPos(path, pathIndex, progress, originX, originY) {
  const from = path[pathIndex];
  const to = path[Math.min(pathIndex + 1, path.length - 1)];
  const fromS = toScreen(from.col, from.row, originX, originY);
  const toS = toScreen(to.col, to.row, originX, originY);
  return {
    x: fromS.x + (toS.x - fromS.x) * progress,
    y: fromS.y + (toS.y - fromS.y) * progress,
  };
}

/**
 * Euclidean distance in grid tiles between two {col,row} coords.
 */
export function tileDistance(a, b) {
  return Math.sqrt((a.col - b.col) ** 2 + (a.row - b.row) ** 2);
}
