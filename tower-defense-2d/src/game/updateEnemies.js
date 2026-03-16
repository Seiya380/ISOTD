import { enemyScreenPos } from '../utils/gridUtils';

/**
 * Move enemies along gs.path. Returns how many enemies exited (reached the end).
 * Applies slow effect if slowTimer > 0 (from Zone tower hits).
 */
export function updateEnemies(gs, delta, originX, originY) {
  let exited = 0;
  const alive = [];

  for (const enemy of gs.enemies) {
    if (!enemy.alive) continue;

    // Tick slow timer
    if (enemy.slowTimer > 0) {
      enemy.slowTimer = Math.max(0, enemy.slowTimer - delta);
    }

    const speedMult = enemy.slowTimer > 0 ? 0.5 : 1;
    enemy.progress += (enemy.speed * speedMult * delta) / 1000;

    // Advance through waypoints
    while (enemy.progress >= 1 && enemy.pathIndex < gs.path.length - 1) {
      enemy.progress -= 1;
      enemy.pathIndex++;
    }

    // Reached exit
    if (enemy.pathIndex >= gs.path.length - 1) {
      enemy.progress = 1;
      exited++;
      enemy.alive = false;
      continue;
    }

    const pos = enemyScreenPos(gs.path, enemy.pathIndex, enemy.progress, originX, originY);
    enemy.screenX = pos.x;
    enemy.screenY = pos.y;
    alive.push(enemy);
  }

  gs.enemies = alive;
  return exited;
}
