// Grid
export const GRID_COLS = 15;
export const GRID_ROWS = 10;
export const TILE_SIZE = 64;

// Tower definitions (PRD: Base / Zone / Sniper)
export const TOWER_DEFS = {
  base: {
    type: 'base',
    range: 3,
    damage: 10,
    fireRate: 1,
    cost: 50,
    color: '#5B8DD9',
    label: 'Base',
    isAoe: false,
    aoeRadius: 0,
    targeting: 'first',       // most advanced on path
  },
  zone: {
    type: 'zone',
    range: 2,
    damage: 5,
    fireRate: 0.5,
    cost: 100,
    color: '#E07B39',
    label: 'Zone',
    isAoe: true,
    aoeRadius: 1,
    targeting: 'cluster',     // hits all in range + slows
  },
  sniper: {
    type: 'sniper',
    range: 7,
    damage: 40,
    fireRate: 0.3,
    cost: 150,
    color: '#9B59B6',
    label: 'Sniper',
    isAoe: false,
    aoeRadius: 0,
    targeting: 'highest_hp',  // highest HP enemy in range
  },
};

// Enemy definitions (PRD: Basic / Fast / Tank)
export const ENEMY_DEFS = {
  basic: {
    type: 'basic',
    hp: 100,
    speed: 1,
    reward: 10,
    color: '#E74C3C',
    radius: 12,
  },
  fast: {
    type: 'fast',
    hp: 40,
    speed: 2.5,
    reward: 15,
    color: '#F39C12',
    radius: 8,
  },
  tank: {
    type: 'tank',
    hp: 400,
    speed: 0.5,
    reward: 30,
    color: '#2C3E50',
    radius: 18,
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
  projectileBase: '#FFFFFF',
  projectileZone: '#E07B39',
  projectileSniper: '#9B59B6',
};
