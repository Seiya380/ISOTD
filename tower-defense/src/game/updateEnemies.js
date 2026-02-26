import { PATH } from '../data/path';
import { enemyScreenPos } from '../utils/isoUtils';

/**
 * Move enemies along the path. Returns how many enemies exited (reached the end).
 */
export function updateEnemies(gs, delta, originX, originY) {
  let exited = 0;
  const alive = [];

  for (const enemy of gs.enemies) {
    if (!enemy.alive) continue;

    // Advance progress
    const segmentLength = 1; // each segment = 1 "path unit"
    enemy.progress += (enemy.speed * delta) / 1000;

    // Move to next waypoints as needed
    while (enemy.progress >= 1 && enemy.pathIndex < PATH.length - 1) {
      enemy.progress -= 1;
      enemy.pathIndex++;
    }

    // Clamp at last waypoint
    if (enemy.pathIndex >= PATH.length - 1) {
      enemy.progress = 1;
      // Enemy reached exit
      exited++;
      enemy.alive = false;
      continue;
    }

    // Update screen position
    const pos = enemyScreenPos(PATH, enemy.pathIndex, enemy.progress, originX, originY);
    enemy.screenX = pos.x;
    enemy.screenY = pos.y;
    alive.push(enemy);
  }

  gs.enemies = alive;
  return exited;
}
