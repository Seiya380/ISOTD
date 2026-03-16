import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { buildGrid } from '../utils/grid';
import { toScreen } from '../utils/gridUtils';
import { updateEnemies } from '../game/updateEnemies';
import { updateTowers } from '../game/updateTowers';
import { updateProjectiles } from '../game/updateProjectiles';
import { updateParticles } from '../game/updateParticles';
import {
  renderGrid, renderRangePreview, renderTowers, renderTowerRange,
  renderEnemies, renderProjectiles, renderParticles,
} from '../game/renderer';
import {
  TOWER_DEFS, ENEMY_DEFS, COLORS,
  TILE_SIZE, GRID_COLS, GRID_ROWS,
  START_GOLD, START_LIVES,
} from '../constants';

import { WAVES, BETWEEN_WAVE_DELAY } from '../data/waves';
import { uid } from '../utils/uid';

function computeOrigin(cw, ch) {
  // Center the grid horizontally; leave room for the 70px top bar
  const originX = Math.max(0, (cw - GRID_COLS * TILE_SIZE) / 2);
  const originY = Math.max(70, (ch - GRID_ROWS * TILE_SIZE) / 2);
  return { originX, originY };
}

function hitTestTile(mx, my, originX, originY) {
  const col = Math.floor((mx - originX) / TILE_SIZE);
  const row = Math.floor((my - originY) / TILE_SIZE);
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return { col, row };
}

function makeEnemy() {
  const def = ENEMY_DEFS.basic;
  return {
    id: uid(),
    type: 'basic',
    pathIndex: 0,
    progress: 0,
    speed: def.speed,
    hp: def.hp,
    maxHp: def.hp,
    reward: def.reward,
    screenX: 0,
    screenY: 0,
    alive: true,
  };
}

function buildInitialState() {
  return {
    phase: 'idle',
    currentWave: 0,
    gold: START_GOLD,
    lives: START_LIVES,
    grid: buildGrid(),
    towers: [],
    enemies: [],
    projectiles: [],
    particles: [],
    selectedTowerType: null,
    hoverTile: null,
    selectedTower: null,
    towerScreenPos: {},
    waveSpawnTimer: 0,
    waveSpawnedCount: 0,
    betweenTimer: 0,
  };
}

const GameCanvas = forwardRef(function GameCanvas({ onStateChange }, ref) {
  const canvasRef = useRef(null);
  const gsRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const originRef = useRef({ originX: 0, originY: 0 });

  function syncUI() {
    const gs = gsRef.current;
    if (!gs) return;
    onStateChange({
      phase: gs.phase,
      currentWave: gs.currentWave,
      gold: gs.gold,
      lives: gs.lives,
      selectedTowerType: gs.selectedTowerType,
      selectedTower: gs.selectedTower ? { ...gs.selectedTower } : null,
    });
  }

  // Expose imperative API to parent
  useImperativeHandle(ref, () => ({
    launchWave() {
      const gs = gsRef.current;
      if (!gs) return;
      if (gs.phase !== 'idle' && gs.phase !== 'between') return;
      if (gs.currentWave >= WAVES.length) return;
      gs.currentWave++;
      gs.phase = 'wave';
      gs.waveSpawnTimer = 0;
      gs.waveSpawnedCount = 0;
      syncUI();
    },
    selectTowerType(type) {
      const gs = gsRef.current;
      if (!gs) return;
      gs.selectedTowerType = gs.selectedTowerType === type ? null : type;
      gs.selectedTower = null;
      syncUI();
    },
    sellTower(towerId) {
      const gs = gsRef.current;
      if (!gs) return;
      const tower = gs.towers.find(t => t.id === towerId);
      if (!tower) return;
      gs.gold += Math.floor(tower.cost * 0.5);
      gs.towers = gs.towers.filter(t => t.id !== towerId);
      delete gs.towerScreenPos[towerId];
      gs.grid[tower.row][tower.col].occupied = false;
      delete gs.grid[tower.row][tower.col].towerId;
      gs.selectedTower = null;
      syncUI();
    },
    upgradeTower(towerId) {
      const gs = gsRef.current;
      if (!gs) return;
      const tower = gs.towers.find(t => t.id === towerId);
      if (!tower) return;
      const upgradeCost = tower.cost * tower.level;
      if (gs.gold < upgradeCost) return;
      gs.gold -= upgradeCost;
      tower.damage *= 2;
      tower.level += 1;
      gs.selectedTower = { ...tower };
      syncUI();
    },
    restart() {
      gsRef.current = buildInitialState();
      lastTimeRef.current = null;
      syncUI();
    },
  }), []);

  const handleClick = useCallback((e) => {
    const gs = gsRef.current;
    if (!gs) return;
    if (gs.phase === 'victory' || gs.phase === 'defeat') return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const { originX, originY } = originRef.current;
    const hit = hitTestTile(mx, my, originX, originY);
    if (!hit) return;

    const tile = gs.grid[hit.row][hit.col];

    if (tile.occupied) {
      const tower = gs.towers.find(t => t.col === hit.col && t.row === hit.row);
      gs.selectedTower = tower || null;
      gs.selectedTowerType = null;
      syncUI();
      return;
    }

    if (gs.selectedTowerType && tile.type === 'ground' && !tile.occupied) {
      const def = TOWER_DEFS[gs.selectedTowerType];
      if (gs.gold < def.cost) return;

      const { originX, originY } = originRef.current;
      const pos = toScreen(hit.col, hit.row, originX, originY);
      const tower = {
        id: uid(),
        col: hit.col,
        row: hit.row,
        type: gs.selectedTowerType,
        level: 1,
        range: def.range,
        damage: def.damage,
        fireRate: def.fireRate,
        cost: def.cost,
        lastFiredAt: 0,
        targetId: null,
      };
      gs.towers.push(tower);
      gs.towerScreenPos[tower.id] = { x: pos.x, y: pos.y };
      gs.grid[hit.row][hit.col].occupied = true;
      gs.grid[hit.row][hit.col].towerId = tower.id;
      gs.gold -= def.cost;
      gs.selectedTower = null;
      syncUI();
    } else {
      // Deselect
      gs.selectedTower = null;
      syncUI();
    }
  }, []);

  const handleMouseMove = useCallback((e) => {
    const gs = gsRef.current;
    if (!gs) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const { originX, originY } = originRef.current;
    const hit = hitTestTile(mx, my, originX, originY);
    gs.hoverTile = hit ? (gs.grid[hit.row]?.[hit.col] ?? null) : null;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const gs = gsRef.current;
    if (gs) gs.hoverTile = null;
  }, []);

  function handleResize() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const { originX, originY } = computeOrigin(canvas.width, canvas.height);
    originRef.current = { originX, originY };
    const gs = gsRef.current;
    if (gs) {
      for (const tower of gs.towers) {
        gs.towerScreenPos[tower.id] = toScreen(tower.col, tower.row, originX, originY);
      }
    }
  }

  function gameLoop(timestamp) {
    const gs = gsRef.current;
    const canvas = canvasRef.current;
    if (!gs || !canvas) return;

    const delta = lastTimeRef.current != null
      ? Math.min(timestamp - lastTimeRef.current, 50)
      : 16;
    lastTimeRef.current = timestamp;

    const { originX, originY } = originRef.current;
    const ctx = canvas.getContext('2d');

    // --- UPDATE ---
    if (gs.phase === 'wave') {
      const waveData = WAVES[gs.currentWave - 1];
      gs.waveSpawnTimer += delta;

      // Spawn first enemy immediately, then one per interval
      const shouldHaveSpawned = Math.min(
        1 + Math.floor(gs.waveSpawnTimer / waveData.spawnInterval),
        waveData.count,
      );
      while (gs.waveSpawnedCount < shouldHaveSpawned) {
        gs.enemies.push(makeEnemy());
        gs.waveSpawnedCount++;
      }

      const exited = updateEnemies(gs, delta, originX, originY);
      if (exited > 0) {
        gs.lives = Math.max(0, gs.lives - exited);
        if (gs.lives <= 0) {
          gs.phase = 'defeat';
          syncUI();
        } else {
          syncUI();
        }
      }

      if (gs.phase === 'wave') {
        const goldGained = updateTowers(gs, timestamp);
        updateProjectiles(gs, delta);
        updateParticles(gs, delta);
        if (goldGained > 0) {
          gs.gold += goldGained;
          syncUI();
        }

        if (
          gs.waveSpawnedCount >= waveData.count &&
          gs.enemies.length === 0 &&
          gs.projectiles.length === 0
        ) {
          if (gs.currentWave >= WAVES.length) {
            gs.phase = 'victory';
          } else {
            gs.phase = 'between';
            gs.betweenTimer = 0;
          }
          syncUI();
        }
      }
    } else if (gs.phase === 'between') {
      gs.betweenTimer += delta;
      if (gs.betweenTimer >= BETWEEN_WAVE_DELAY) {
        gs.phase = 'idle';
        syncUI();
      }
      updateParticles(gs, delta);
    } else {
      updateParticles(gs, delta);
    }

    // --- RENDER ---
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = COLORS.canvasBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    renderGrid(ctx, gs.grid, gs.hoverTile, gs.selectedTowerType, originX, originY);

    if (gs.selectedTower) {
      renderTowerRange(ctx, gs.selectedTower, originX, originY);
    }
    if (gs.hoverTile && gs.selectedTowerType && !gs.hoverTile.occupied && gs.hoverTile.type === 'ground') {
      renderRangePreview(ctx, gs.hoverTile, gs.selectedTowerType, gs.towerScreenPos, gs.towers, originX, originY);
    }

    renderTowers(ctx, gs.towers, gs.towerScreenPos);
    renderEnemies(ctx, gs.enemies);
    renderProjectiles(ctx, gs.projectiles);
    renderParticles(ctx, gs.particles);

    rafRef.current = requestAnimationFrame(gameLoop);
  }

  useEffect(() => {
    gsRef.current = buildInitialState();
    handleResize();
    window.addEventListener('resize', handleResize);
    rafRef.current = requestAnimationFrame(gameLoop);
    syncUI();
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    />
  );
});

export default GameCanvas;
