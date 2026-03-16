import { TOWER_DEFS } from '../constants';
import { tileDistance } from '../utils/gridUtils';
import { uid } from '../utils/uid';

function enemyLogicalPos(enemy, path) {
  const from = path[enemy.pathIndex];
  const to = path[Math.min(enemy.pathIndex + 1, path.length - 1)];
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
 * Per-tower targeting strategies (PRD §6.5):
 *   base    → first on path (most advanced)
 *   zone    → any in range (AoE — all targets get hit)
 *   sniper  → highest HP enemy in range
 */
function getPrimaryTarget(tower, enemies, def, path) {
  const inRange = enemies.filter(e => {
    const pos = enemyLogicalPos(e, path);
    return tileDistance({ col: tower.col, row: tower.row }, pos) <= tower.range;
  });

  if (inRange.length === 0) return null;

  if (def.targeting === 'highest_hp') {
    return inRange.reduce((best, e) => (e.hp > best.hp ? e : best), inRange[0]);
  }

  // 'first' and 'cluster': target most advanced on path
  return inRange.sort((a, b) => (b.pathIndex + b.progress) - (a.pathIndex + a.progress))[0];
}

/**
 * Damage is applied instantly on fire.
 * Spawns a visual-only tracer projectile toward the primary target.
 * Returns gold gained this tick.
 */
export function updateTowers(gs, now) {
  let goldGained = 0;

  for (const tower of gs.towers) {
    const cooldown = 1000 / tower.fireRate;
    if (now - tower.lastFiredAt < cooldown) continue;

    const def = TOWER_DEFS[tower.type];
    const primary = getPrimaryTarget(tower, gs.enemies, def, gs.path);
    if (!primary) continue;

    tower.lastFiredAt = now;
    const tsp = gs.towerScreenPos[tower.id] ?? { x: 0, y: 0 };

    // AoE: all enemies in range; single: primary only
    const targets = def.isAoe
      ? gs.enemies.filter(e => {
          const pos = enemyLogicalPos(e, gs.path);
          return tileDistance({ col: tower.col, row: tower.row }, pos) <= tower.range;
        })
      : [primary];

    for (const e of targets) {
      e.hp -= tower.damage;
      if (tower.type === 'zone') {
        e.slowTimer = 1500; // slow for 1.5 s
      }
      if (e.hp <= 0 && e.alive) {
        e.alive = false;
        goldGained += e.reward;
        gs.kills++;
        spawnParticles(gs, e.screenX, e.screenY);
      }
    }

    // Visual tracer (cosmetic)
    gs.projectiles.push({
      id: uid(),
      x: tsp.x,
      y: tsp.y,
      destX: primary.screenX,
      destY: primary.screenY,
      towerType: tower.type,
    });
  }

  gs.enemies = gs.enemies.filter(e => e.alive);
  return goldGained;
}
