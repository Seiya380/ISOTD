# Lovable Prompts — Tower Defense 2D

Example prompts used on [Lovable](https://lovable.dev) to build and iterate on this project.

---

## Initial Setup

> Create a 2D top-down tower defense game using React and an HTML canvas. The grid is 15 columns by 10 rows, each tile is 64x64px. The grid should be centered on screen. Tiles are either grass (green) or path (orange/brown). Enemies walk along the path from left to right. The player can place towers on grass tiles to shoot enemies. Show a top bar with gold, lives, and a wave counter.

---

> Add two tower types: a Sniper (high range, slow fire rate, single target, costs 100 gold) and a Cannon (short range, fast fire rate, AoE splash, costs 75 gold). Show their stats in the top bar as buttons the player can click to select before placing.

---

> The path should make a winding S-shape across the grid. Start at the left edge on row 5, go right to col 3, turn up to row 2, go right to col 7, turn down to row 7, go right to col 11, turn up to row 4, then exit at the right edge.

---

## Features

> When I hover over a grass tile while a tower type is selected, highlight it green and show a translucent blue circle showing the tower's attack range. If the tile is a path or already occupied show it red instead.

---

> When I click an already-placed tower, show an inspector panel in the bottom-right corner with its stats (damage, range, fire rate). Add an Upgrade button that doubles its damage for a gold cost equal to its base price times its current level. Add a Sell button that refunds 50% of the tower's cost.

---

> Enemies should have a small HP bar floating above them. The bar is red in the background and fills green based on remaining HP. When an enemy dies, spawn a small burst of yellow particles that fade out.

---

> Add a wave system with 5 waves. Each wave spawns more enemies faster than the last. Between waves wait 5 seconds then show a "Launch Wave" button again. After wave 5 if the player still has lives show a victory screen, otherwise show a defeat screen. Both screens have a Replay button.

---

> Towers should fire visual tracer projectiles toward their target. The actual damage happens instantly but the tracer flies across the screen as a small circle (yellow for sniper, grey for cannon) at high speed for visual feedback only.

---

> Add a max level of 2 for towers. At max level the sniper gets a gold border and a longer barrel, the cannon gets a larger radius and a gold ring. Show a small ★2 badge above upgraded towers.

---

## Problems & Fixes

> The enemies are walking off the canvas on the right side and not disappearing. They need to be removed from the game and subtract a life when they reach the last waypoint.

---

> Towers are firing at enemies that are clearly out of range visually. The range calculation seems to be in screen pixels instead of grid tiles. Fix it so range is measured in tile units.

---

> When I resize the browser window the grid jumps to a wrong position and towers no longer align with their tiles. The origin point needs to be recalculated on resize and all tower screen positions need to be recomputed from their grid coordinates.

---

> The game loop keeps running after the player wins or loses. Towers are still shooting at nothing and particles keep spawning. Freeze all updates once the phase is "victory" or "defeat".

---

> Clicking the canvas while in victory or defeat state is re-triggering tower placement. Ignore all click events when the game is over.

---

> The cannon's AoE is hitting towers that are in range instead of just enemies. The splash damage filter needs to only target enemies within the AoE radius, not all game objects.

---

> The "Launch Wave" button stays greyed out after the between-wave timer finishes. The phase is not being set back to "idle" correctly after the 5-second delay. Fix the between-wave countdown logic.

---

> When I sell a tower and place a new one on the same tile, the old tower's range ring still shows up. Make sure the selected tower is cleared properly after selling.

---

## Stack Notes

- Framework: React 19 + Vite
- Rendering: HTML Canvas 2D API (no game engine)
- State: mutable ref object (`gsRef`) ticked by `requestAnimationFrame`, React state only for UI updates
- No external game libraries
