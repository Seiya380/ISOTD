export function updateParticles(gs, delta) {
  const dt = delta / 1000;
  gs.particles = gs.particles.filter(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 2; // fade in ~0.5s
    return p.life > 0;
  });
}
