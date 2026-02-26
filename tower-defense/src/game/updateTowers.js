import { TOWER_DEFS } from '../constants';
import { PATH } from '../data/path';
import { tileDistance } from '../utils/isoUtils';
import { uid } from '../utils/uid';

function enemyLogicalPos(enemy) {
  const from = PATH[enemy.pathIndex];
  const to = PATH[Math.min(enemy.pathIndex + 1, PATH.length - 1)];
  return {
    col: from.col + (to.col - from.col) * enemy.progress,
    row: from.row + (to.row - from.row) * enemy.progress,
  };
}

function spawnParticles(gs, x, y) {
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
    const speed = 60 + Math.random() * 80;
    gs.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
    });
  }
}

/**
 * Damage is applied instantly on fire.
 * Spawns a visual-only tracer projectile for feedback.
 * Returns gold gained this tick.
 */
export function updateTowers(gs, now) {
  let goldGained = 0;

  for (const tower of gs.towers) {
    const cooldown = 1000 / tower.fireRate;
    if (now - tower.lastFiredAt < cooldown) continue;

    const def = TOWER_DEFS[tower.type];

    const inRange = gs.enemies
      .filter(e => {
        const pos = enemyLogicalPos(e);
        return tileDistance({ col: tower.col, row: tower.row }, pos) <= tower.range;
      })
      .sort((a, b) => (b.pathIndex + b.progress) - (a.pathIndex + a.progress));

    if (inRange.length === 0) continue;

    tower.lastFiredAt = now;
    const tsp = gs.towerScreenPos[tower.id] ?? { x: 0, y: 0 };
    const primary = inRange[0];

    const targets = def.isAoe ? inRange : [primary];

    for (const e of targets) {
      e.hp -= tower.damage;
      if (e.hp <= 0 && e.alive) {
        e.alive = false;
        goldGained += e.reward;
        spawnParticles(gs, e.screenX, e.screenY);
      }
    }

    // Visual tracer toward the primary target (cosmetic only)
    gs.projectiles.push({
      id: uid(),
      x: tsp.x,
      y: tsp.y - 20,
      destX: primary.screenX,
      destY: primary.screenY,
      towerType: tower.type,
    });
  }

  gs.enemies = gs.enemies.filter(e => e.alive);
  return goldGained;
}
