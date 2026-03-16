/**
 * Infinite wave scaling (PRD §6.6).
 *
 * Wave N:
 *   count          = 5 + N × 3
 *   hpMult         = 1 + (N-1) × 0.15
 *   speedMult      = 1 + (N-1) × 0.05
 *   spawnInterval  = max(300, 1000 − (N-1) × 50) ms
 *
 * Composition:
 *   N < 3   → 100% Basic
 *   N 3–6   → 70% Basic, 30% Fast
 *   N 7–10  → 50% Basic, 30% Fast, 20% Tank
 *   N > 10  → 30% Basic, 30% Fast, 40% Tank
 */
export function getWaveData(n) {
  const count = 5 + n * 3;
  const hpMult = 1 + (n - 1) * 0.15;
  const speedMult = 1 + (n - 1) * 0.05;
  const spawnInterval = Math.max(300, 1000 - (n - 1) * 50);

  let composition;
  if (n < 3) {
    composition = [{ type: 'basic', weight: 1 }];
  } else if (n <= 6) {
    composition = [
      { type: 'basic', weight: 0.7 },
      { type: 'fast',  weight: 0.3 },
    ];
  } else if (n <= 10) {
    composition = [
      { type: 'basic', weight: 0.5 },
      { type: 'fast',  weight: 0.3 },
      { type: 'tank',  weight: 0.2 },
    ];
  } else {
    composition = [
      { type: 'basic', weight: 0.3 },
      { type: 'fast',  weight: 0.3 },
      { type: 'tank',  weight: 0.4 },
    ];
  }

  return { count, hpMult, speedMult, spawnInterval, composition };
}

export function pickEnemyType(composition) {
  const rand = Math.random();
  let cumulative = 0;
  for (const { type, weight } of composition) {
    cumulative += weight;
    if (rand <= cumulative) return type;
  }
  return composition[composition.length - 1].type;
}

export const BETWEEN_WAVE_DELAY = 5000; // ms
