// Grid
export const GRID_COLS = 15;
export const GRID_ROWS = 10;
export const TILE_HALF_W = 64;
export const TILE_HALF_H = 32;

// Canvas origin offset (so the grid is centered)
export const ORIGIN_X = 500; // will be computed dynamically in renderer
export const ORIGIN_Y = 80;

// Tower definitions
export const TOWER_DEFS = {
  sniper: {
    type: 'sniper',
    range: 4,
    damage: 30,
    fireRate: 1,   // shots per second
    cost: 100,
    color: '#3B82F6',
    label: 'Sniper',
    isAoe: false,
    aoeRadius: 0,
    projectileSpeed: 2048,
  },
  cannon: {
    type: 'cannon',
    range: 2,
    damage: 20,
    fireRate: 2,
    cost: 75,
    color: '#F97316',
    label: 'Cannon',
    isAoe: true,
    aoeRadius: 1,
    projectileSpeed: 2048,
  },
};

// Enemy definitions
export const ENEMY_DEFS = {
  basic: {
    type: 'basic',
    hp: 100,
    speed: 1.5,   // path segments per second
    reward: 50,
    color: '#EF4444',
    radius: 12,
  },
};

// Game starting values
export const START_GOLD = 200;
export const START_LIVES = 20;

// Visual
export const COLORS = {
  canvasBg: '#1E293B',
  ground: '#4ADE80',
  groundStroke: '#166534',
  path: '#D97706',
  pathStroke: '#92400E',
  hoverValid: '#86EFAC',
  hoverInvalid: '#FCA5A5',
  rangePreview: 'rgba(59,130,246,0.2)',
  hpBg: '#EF4444',
  hpFill: '#22C55E',
  projectileSniper: '#FDE047',
  projectileCannon: '#6B7280',
};
