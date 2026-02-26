const TRACER_SPEED = 900; // px/s — fast visual only

/**
 * Moves visual-only tracer projectiles toward their destination.
 * No damage is applied here — damage is instant in updateTowers.
 */
export function updateProjectiles(gs, delta) {
  const remaining = [];

  for (const proj of gs.projectiles) {
    const dx = proj.destX - proj.x;
    const dy = proj.destY - proj.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = (TRACER_SPEED * delta) / 1000;

    if (dist <= step) {
      // Reached destination — discard
      continue;
    }

    proj.x += (dx / dist) * step;
    proj.y += (dy / dist) * step;
    remaining.push(proj);
  }

  gs.projectiles = remaining;
}
