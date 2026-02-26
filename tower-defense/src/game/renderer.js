import { COLORS, TILE_HALF_W, TILE_HALF_H, GRID_COLS, GRID_ROWS, TOWER_DEFS } from '../constants';
import { toScreen } from '../utils/isoUtils';

// Draw a single iso diamond tile
function drawTile(ctx, sx, sy, fillColor, strokeColor) {
  ctx.beginPath();
  ctx.moveTo(sx, sy - TILE_HALF_H);
  ctx.lineTo(sx + TILE_HALF_W, sy);
  ctx.lineTo(sx, sy + TILE_HALF_H);
  ctx.lineTo(sx - TILE_HALF_W, sy);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function renderGrid(ctx, grid, hoverTile, selectedType, originX, originY) {
  // Render in depth order: (col + row) ascending
  const tiles = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      tiles.push(grid[row][col]);
    }
  }
  tiles.sort((a, b) => (a.col + a.row) - (b.col + b.row));

  for (const tile of tiles) {
    const { x, y } = toScreen(tile.col, tile.row, originX, originY);
    let fill, stroke;

    if (tile.type === 'path') {
      fill = COLORS.path;
      stroke = COLORS.pathStroke;
    } else {
      fill = COLORS.ground;
      stroke = COLORS.groundStroke;
    }

    // Hover highlight
    if (hoverTile && hoverTile.col === tile.col && hoverTile.row === tile.row) {
      if (tile.type === 'ground' && !tile.occupied && selectedType) {
        fill = COLORS.hoverValid;
        stroke = '#FFFFFF';
        ctx.lineWidth = 2;
      } else if (tile.type !== 'ground' || tile.occupied) {
        fill = COLORS.hoverInvalid;
      }
    }

    drawTile(ctx, x, y, fill, stroke);
    ctx.lineWidth = 1;
  }
}

export function renderRangePreview(ctx, hoverTile, selectedType, towerScreenPos, towers, originX, originY) {
  if (!hoverTile || !selectedType || hoverTile.type !== 'ground' || hoverTile.occupied) return;

  const def = TOWER_DEFS[selectedType];
  const { x, y } = toScreen(hoverTile.col, hoverTile.row, originX, originY);
  const radiusPx = def.range * TILE_HALF_W * 1.2;

  ctx.beginPath();
  ctx.arc(x, y, radiusPx, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.rangePreview;
  ctx.fill();
}

export function renderTowers(ctx, towers, towerScreenPos) {
  // Sort by depth
  const sorted = [...towers].sort((a, b) => (a.col + a.row) - (b.col + b.row));

  for (const tower of sorted) {
    const pos = towerScreenPos[tower.id];
    if (!pos) continue;
    const { x, y } = pos;
    const sy = y - 20; // vertical offset for iso height

    const isMax = tower.level >= 2;

    if (tower.type === 'sniper') {
      // Body — brighter blue at max level
      ctx.fillStyle = isMax ? '#60A5FA' : '#3B82F6';
      ctx.fillRect(x - 10, sy - 15, 20, 30);
      // Barrel — longer at max level
      ctx.fillStyle = isMax ? '#93C5FD' : '#1D4ED8';
      ctx.fillRect(x - 2, sy - (isMax ? 28 : 22), 4, isMax ? 16 : 12);
      // Gold ring at max level
      if (isMax) {
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 10, sy - 15, 20, 30);
      }
    } else {
      // Cannon — larger radius at max level
      const r = isMax ? 22 : 18;
      ctx.beginPath();
      ctx.arc(x, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = isMax ? '#FB923C' : '#F97316';
      ctx.fill();
      if (isMax) {
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, sy, isMax ? 10 : 8, 0, Math.PI * 2);
      ctx.fillStyle = '#C2410C';
      ctx.fill();
    }

    // Level badge (small "2" above max-level towers)
    if (isMax) {
      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('★2', x, sy - (tower.type === 'sniper' ? 32 : 28));
    }
  }
}

export function renderTowerRange(ctx, selectedTower, originX, originY) {
  if (!selectedTower) return;
  const def = TOWER_DEFS[selectedTower.type];
  const { x, y } = toScreen(selectedTower.col, selectedTower.row, originX, originY);
  const radiusPx = def.range * TILE_HALF_W * 1.2;

  ctx.beginPath();
  ctx.arc(x, y, radiusPx, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.rangePreview;
  ctx.fill();
  ctx.strokeStyle = 'rgba(59,130,246,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function renderEnemies(ctx, enemies) {
  for (const enemy of enemies) {
    const { screenX: x, screenY: y } = enemy;

    // Body
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#EF4444';
    ctx.fill();
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // HP bar
    const barW = 40;
    const barH = 5;
    const bx = x - barW / 2;
    const by = y - 22;
    ctx.fillStyle = COLORS.hpBg;
    ctx.fillRect(bx, by, barW, barH);
    ctx.fillStyle = COLORS.hpFill;
    ctx.fillRect(bx, by, barW * (enemy.hp / enemy.maxHp), barH);
  }
}

export function renderProjectiles(ctx, projectiles) {
  for (const proj of projectiles) {
    if (proj.towerType === 'sniper') {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#6B7280';
      ctx.fill();
    }
  }
}

export function renderParticles(ctx, particles) {
  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(253,224,71,${p.life})`;
    ctx.fill();
  }
}
