import { COLORS, TILE_SIZE, GRID_COLS, GRID_ROWS, TOWER_DEFS } from '../constants';
import { toScreen } from '../utils/gridUtils';

// Draw a single square tile (top-left corner at tx, ty)
function drawTile(ctx, tx, ty, fillColor, strokeColor, lineWidth = 1) {
  ctx.fillStyle = fillColor;
  ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(tx, ty, TILE_SIZE, TILE_SIZE);
}

export function renderGrid(ctx, grid, hoverTile, selectedType, originX, originY) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const tile = grid[row][col];
      const tx = originX + col * TILE_SIZE;
      const ty = originY + row * TILE_SIZE;

      let fill, stroke, lw = 1;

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
          lw = 2;
        } else if (tile.type !== 'ground' || tile.occupied) {
          fill = COLORS.hoverInvalid;
        }
      }

      drawTile(ctx, tx, ty, fill, stroke, lw);
    }
  }
}

export function renderRangePreview(ctx, hoverTile, selectedType, towerScreenPos, towers, originX, originY) {
  if (!hoverTile || !selectedType || hoverTile.type !== 'ground' || hoverTile.occupied) return;

  const def = TOWER_DEFS[selectedType];
  const { x, y } = toScreen(hoverTile.col, hoverTile.row, originX, originY);
  const radiusPx = def.range * TILE_SIZE;

  ctx.beginPath();
  ctx.arc(x, y, radiusPx, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.rangePreview;
  ctx.fill();
}

export function renderTowers(ctx, towers, towerScreenPos) {
  for (const tower of towers) {
    const pos = towerScreenPos[tower.id];
    if (!pos) continue;
    const { x, y } = pos;

    const isMax = tower.level >= 2;

    if (tower.type === 'sniper') {
      // Body
      ctx.fillStyle = isMax ? '#60A5FA' : '#3B82F6';
      ctx.fillRect(x - 10, y - 15, 20, 30);
      // Barrel
      ctx.fillStyle = isMax ? '#93C5FD' : '#1D4ED8';
      ctx.fillRect(x - 2, y - (isMax ? 28 : 22), 4, isMax ? 16 : 12);
      // Gold ring at max level
      if (isMax) {
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 10, y - 15, 20, 30);
      }
    } else {
      // Cannon
      const r = isMax ? 22 : 18;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = isMax ? '#FB923C' : '#F97316';
      ctx.fill();
      if (isMax) {
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, isMax ? 10 : 8, 0, Math.PI * 2);
      ctx.fillStyle = '#C2410C';
      ctx.fill();
    }

    // Level badge
    if (isMax) {
      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('★2', x, y - (tower.type === 'sniper' ? 32 : 28));
    }
  }
}

export function renderTowerRange(ctx, selectedTower, originX, originY) {
  if (!selectedTower) return;
  const def = TOWER_DEFS[selectedTower.type];
  const { x, y } = toScreen(selectedTower.col, selectedTower.row, originX, originY);
  const radiusPx = def.range * TILE_SIZE;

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
