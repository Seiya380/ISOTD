# ISOTD — Isometric Tower Defense

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A browser-based **isometric tower defense game** built with React and Canvas 2D. Defend your base against infinite waves of enemies by placing towers on a randomly generated grid path. No plugins, no downloads — runs entirely in the browser.

## Gameplay

- Randomly generated enemy path at each new game
- Place towers on free tiles (non-path) to shoot down incoming enemies
- Earn gold by killing enemies, spend it on towers
- Survive as many waves as possible — difficulty scales with each wave

### Tower Types

| Tower | Cost | Range | Damage | Fire Rate | Special |
|-------|------|-------|--------|-----------|---------|
| Base | 50g | 3 tiles | 10 | 1/s | Targets most-advanced enemy |
| Zone (Splash) | 100g | 2 tiles | 5 (AoE) | 0.5/s | Hits all enemies in range |
| Sniper | 150g | 7 tiles | 40 | 0.3/s | Targets highest-HP enemy |

### Enemy Types

| Enemy | HP | Speed | Gold reward |
|-------|-----|-------|-------------|
| Basic | 100 | 1 tile/s | 10g |
| Fast | 40 | 2.5 tiles/s | 15g |
| Tank | 400 | 0.5 tile/s | 30g |

## Controls

| Input | Action |
|-------|--------|
| Click on free tile | Open tower placement menu |
| Click on tower | Show stats and range |
| Click on path tile | Visual feedback (invalid) |
| "Send Wave" button | Launch the next enemy wave |

## Getting Started

```bash
git clone https://github.com/Seiya380/ISOTD.git
cd ISOTD/tower-defense
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

To build for production:

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 19** — HUD and UI components
- **Canvas 2D** — isometric game rendering and game loop
- **Vite** — build tool with HMR
- **Vanilla JS** — pure game logic classes (no external game engine)
- **localStorage** — high score persistence

## Architecture

```
src/
├── components/       # React HUD components (StatsBar, TowerPanel, WaveButton)
├── game/             # Pure JS game logic (IsometricGrid, EnemySystem, TowerSystem, ProjectileSystem)
├── data/             # Tower/enemy definitions and wave configs
├── utils/            # Helper functions (isometric coordinate transforms, pathfinding)
├── constants.js      # Game constants (grid size, tile dimensions, colors)
├── App.jsx           # Root — wires React HUD to Canvas game loop
└── main.jsx          # Entry point
```

React handles only HUD rendering; all game logic (collisions, pathfinding, AI) lives in pure JS classes called from the Canvas game loop (`requestAnimationFrame`).

## License

This project is licensed under the [MIT License](LICENSE).
