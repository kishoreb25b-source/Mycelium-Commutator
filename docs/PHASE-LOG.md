# Phase Log – G1284 – Mycelium Commutator

## Phase 1 – Project Setup & Simple Game Foundation

**Status:** Complete

### Summary
- Created the initial project structure (`index.html`, `css/styles.css`, `js/main.js`, `js/renderer.js`, `js/audio.js`, `docs/PHASE-LOG.md`, `README.md`).
- Set up a centered 960 × 540 HTML5 Canvas that maintains its 16:9 aspect ratio when resizing.
- Built the glowing underground mushroom-world background with dark green, teal, cyan, and purple colors, animated glowing mushrooms, mycelium tendrils, and floating particles.
- Implemented the main menu with **PLAY**, **HOW TO PLAY**, and **SETTINGS** buttons and working navigation to placeholder screens with **BACK** buttons.
- Separated game state/update logic (`main.js`), canvas rendering (`renderer.js`), and the audio placeholder (`audio.js`).

## Phase 2 – Game State and Rendering Foundation

**Status:** Complete

### Summary
- Defined explicit `GAME_STATES` constants in `js/main.js` (`MENU`, `HOW_TO_PLAY`, `SETTINGS`, `GAME`, `PAUSED`, `WIN`, `GAME_OVER`).
- Organized screen transitions via `setState(nextState)` and `showScreen(state)` without creating duplicate animation loops.
- Verified that a single `requestAnimationFrame` loop runs with delta-time (`dt`) updates separated from `Renderer.render(...)`.
- Confirmed `js/renderer.js` keeps all background, mushroom, tendril, and particle rendering inside the 960 × 540 canvas.

## Phase 3 – Main Menu Design & Navigation Polish

**Status:** Complete

### Summary
- Polished the main menu in `css/styles.css` with a subtle `titleGlow` animation, clearer button spacing, and stronger hover/focus-visible highlights.
- Added responsive `@media (max-width: 600px)` rules so the menu card, title, and buttons scale cleanly on smaller screens without horizontal scrolling.
- Preserved existing `setState()` and `showScreen()` navigation for **PLAY**, **HOW TO PLAY**, **SETTINGS**, and **BACK**.

## Phase 4 – Gameplay Screen Layout & HUD

**Status:** Complete

### Summary
- Replaced the `#screen-play` placeholder in `index.html` with a clean gameplay HUD (`LEVEL 1 – SPORE CAVERN`, timer `00:00`, objective message, **PAUSE** button, and bottom control hint).
- Added `#screen-paused` overlay with **RESUME**, **RESTART**, and **MAIN MENU** buttons wired to `setState()`.
- Added `drawPlaceholderNetwork()` in `js/renderer.js` to display a glowing start point, connected mycelium paths, junction nodes, destination, and energy-ball placeholder when in `GAME` or `PAUSED` state.
- Updated `js/main.js` to track `elapsedTime` while in `GAME` state and reset it on **PLAY** or **RESTART**.

## Phase 5 – Underground Fungal Grove Environment

**Status:** Complete

### Summary
- Enhanced `js/renderer.js` with `drawCaveWalls()` for dark underground cave ceiling and side rock silhouettes with gentle sway.
- Updated `drawBackground()` with darker central contrast and subtle animated teal/purple ambient lighting near the edges.
- Extended `drawMyceliumTendrils()` with pulsing teal/cyan roots along both the ground and cave walls.
- Kept all mushrooms, rock silhouettes, and roots outside the central network area so gameplay paths, junctions, start, destination, and energy ball remain clearly visible.

## Phase 6 – Player Input Controller

**Status:** Complete

### Summary
- Added mouse coordinate conversion (`getCanvasCoordinates`) and hit-testing (`findNearestJunction`) in `js/main.js` for the 960 × 540 canvas.
- Added `mousemove`, `mouseleave`, and `click` handlers on the canvas to highlight hovered junctions and select clicked junctions during `GAME` state.
- Added keyboard controls (`Space` to cycle selected junctions, `P` to toggle pause) with `event.repeat` ignored and menu/settings screens excluded.
- Updated `Renderer.drawPlaceholderNetwork()` in `js/renderer.js` to draw cyan hover and pulsing selection rings around active junctions.

## Phase 7 – Hyphae Network and Commutator Board

**Status:** Complete

### Summary
- Replaced hardcoded network coordinates with `createHyphaeNetwork()` and `NODE_TYPES` (`start`, `junction`, `exit`) in `js/main.js`.
- Represented nodes with `{ id, x, y, type }` and connections with `{ id, from, to, color, glow, width }`.
- Updated `findNearestJunction()` and `cycleJunctionSelection()` to read from `getJunctionNodes(gameState.network)`.
- Updated `Renderer.drawPlaceholderNetwork()` in `js/renderer.js` to render connections and nodes directly from `state.network` while preserving hover and selection highlights.

## Phase 8 – Flip-Driven Brush Contact Mechanic

**Status:** Complete

### Summary
- Added `JUNCTION_STATES` (`NORMAL`, `FLIPPED`) and stored `state` and `flipPulse` on each junction node in `js/main.js`.
- Added a smooth-moving brush (`gameState.brush`) with `moveBrushToJunction()` and `activateJunction()`.
- Clicking a junction moves the brush and flips its state; pressing `Space` activates the currently selected junction; `P` toggles pause.
- Updated `Renderer.drawPlaceholderNetwork()` in `js/renderer.js` to show distinct `NORMAL` (purple, horizontal bar) and `FLIPPED` (cyan, rotated bar) visuals, flip pulse rings, and the dashed cyan brush indicator.

## Phase 9 – Electrical Current Flow Simulation

**Status:** Complete

### Summary
- Added `updateCurrentRouting(network)` in `js/main.js` to compute active paths from `start` based on each junction's `NORMAL` or `FLIPPED` state.
- Added a fixed pool of `currentParticles` updated in `update(dt)` (paused when `PAUSED`, reset on `PLAY` / `RESTART`).
- Updated `Renderer.drawPlaceholderNetwork()` in `js/renderer.js` to render active paths brightly, inactive paths dimly, and moving cyan current particles along active connections.
- Verified and refined `updateCurrentParticles()` in `js/main.js` so particles traverse strictly through shared nodes (`c.from === currentConn.to`) and restart at `start` when reaching `exit` or an inactive path.

## Phase 10 – Rotating Rotor System

**Status:** Complete

### Summary
- Added `gameState.rotor` in `js/main.js` positioned at `(380, 195)` above the central commutator junction `j1`.
- Implemented delta-time continuous rotation (`rotor.angle`) and smooth orientation interpolation (`rotor.orientationAngle`) that pause when `PAUSED` and reset on `PLAY` / `RESTART`.
- Connected `syncRotorToJunction()` to `j1` so flipping `j1` updates the rotor's routing pointer and triggers a brief `rotor.pulse`.
- Added `Renderer.drawRotor()` in `js/renderer.js` with a glowing cyan/teal/purple mechanical ring, spokes, and directional pointer.

## Phase 11 – Two Output Chutes and Supply Balancing

**Status:** Complete

### Summary
- Replaced the single `exit` node in `js/main.js` with two output chutes: `exitA` (`CHUTE A`, cyan `#2de2e6` at `(780, 195)`) and `exitB` (`CHUTE B`, purple `#a855f7` at `(780, 345)`).
- Added `updateOutputSupply(network, dt)` to track electrical supply (`0`–`100`) on whichever chute is currently energized.
- Updated `Renderer.drawPlaceholderNetwork()` in `js/renderer.js` to highlight the energized chute and draw a supply progress bar and `FULL` / percentage label for each chute.

## Phase 12 – Dormant Spore Dead-End Hazards

**Status:** Complete

### Summary
- Added `NODE_TYPES.SPORE` and two dormant spore dead-end nodes (`spore1`, `spore2`) connected to `j2` and `j3` via `c6` and `c7` in `js/main.js`.
- Integrated spore dead ends with `updateCurrentRouting()` so current stops at `SPORE` nodes without reaching outputs.
- Added `Renderer.drawSporeNode()` in `js/renderer.js` to render pulsing, floating purple fungal clusters with a subtle warning glow when energized.

## Phase 13 – Collision and Failure Conditions

**Status:** Complete

### Summary
- Added `#screen-gameover` overlay in `index.html` with **GAME OVER** title, explanation text, **RESTART**, and **MAIN MENU** buttons.
- Added `triggerSporeFailure(sporeId)` in `js/main.js` when a current particle reaches a `SPORE` node, transitioning to `GAME_STATES.GAME_OVER` and stopping all gameplay updates.
- Added `hazardFlash` warning flash and `triggeredSporeId` highlight in `js/renderer.js`.
- Updated `resetGameplayPlaceholder()` so **RESTART** resets all junctions, particles, supply, rotor, brush, and hazard effects.

## Phase 14 – Level 1: Controlled Tutorial Room

**Status:** Complete

### Summary
- Configured Level 1 (`SPORE CAVERN`) with a forgiving 60-second countdown timer (`LEVEL_1_TIME_LIMIT = 60`) in `js/main.js`.
- Added progressive tutorial hints in `#hud-tutorial` guiding the player to flip junctions, fill `CHUTE A` and `CHUTE B` to 100%, and avoid purple spore branches.
- Added `#screen-win` (`LEVEL COMPLETE`) overlay in `index.html` with **NEXT LEVEL** (placeholder) and **MAIN MENU** buttons, triggered when both chutes reach 100% supply.
- Added timer-expiry handling via `triggerTimeExpiredFailure()` using the existing `GAME_OVER` screen.

## Phase 15 – Level 2: Complex Dual-Target Challenge

**Status:** Complete

### Summary
- Added `LEVELS` configuration and `createHyphaeNetwork(levelIndex)` in `js/main.js` with Level 2 (`FUNGAL CROSSROADS`, 75s time limit).
- Built Level 2's 5-junction network (`j1`–`j5`) with 3 dormant spore dead-end hazards (`spore1`, `spore2`, `spore3`) and dual output chutes (`exitA`, `exitB`).
- Added `loadLevel(levelIndex)` and `unlockedLevelIndex` gating so Level 2 is only accessible after completing Level 1 via **NEXT LEVEL**.
- Updated `#screen-win` to display **LEVEL 2 COMPLETE** (with **NEXT LEVEL** hidden) upon completing Level 2.

## Phase 16 – Level Progression and Unlocking

**Status:** Complete

### Summary
- Added **LEVEL SELECT** button to the main menu and `#screen-level-select` overlay in `index.html`, plus **LEVEL SELECT** on `#screen-win`.
- Styled `.level-list`, `.level-item`, `.level-item.locked`, and `.level-status` in `css/styles.css`.
- Added `renderLevelSelect()` in `js/main.js` showing Level 1 (`UNLOCKED`) and Level 2 (`LOCKED` until Level 1 is completed), updating immediately upon level completion.
- Kept **PLAY** starting Level 1 and `loadLevel(levelIndex)` resetting all level-specific state for clean replays.

## Phase 17 – Score, Timer, and Performance HUD

**Status:** Complete

### Summary
- Added `#hud-score`, `#hud-chutes`, `#hud-bonus`, and `#win-stats` to `index.html` and styled them in `css/styles.css`.
- Implemented score tracking in `js/main.js`: `10` pts per `1%` supply (`awardedSupply` prevents duplicate per-frame awards), `+250` per full chute, `+500` completion bonus, and `+15` pts per remaining second.
- Added performance ratings (`EXCELLENT`, `GREAT`, `GOOD`) and final stats on `#screen-win`, with score updates blocked outside `GAME` state and reset on restart/replay.

## Phase 18 – Sound Effects and Audio Settings

**Status:** Complete

### Summary
- Implemented `AudioManager` in `js/audio.js` using the Web Audio API with synthesized sound effects (`click`, `select`, `flip`, `current`, `supply`, `chuteFull`, `spore`, `win`, `gameover`) and per-effect cooldowns.
- Added subtle underground cave ambience (`startAmbience()` / `stopAmbience()`) active only during `GAME` state.
- Built the **SETTINGS** screen in `index.html` and `css/styles.css` with Sound ON/OFF, Ambience ON/OFF, and Master Volume slider, persisted to `localStorage` (`g1284_audio_settings`).
- Integrated audio unlock on user interaction and event triggers in `js/main.js`.

## Phase 19 – Pause, Resume, Restart, Win and Lose Screens

**Status:** Complete

### Summary
- Updated `#screen-paused` (**RESTART LEVEL**) and `#screen-gameover` (**RETRY** and `#gameover-score`) in `index.html`.
- Updated `btn-restart` and `btn-gameover-restart` in `js/main.js` to call `loadLevel(gameState.currentLevelIndex)` so restarting/retrying always reloads the active level while preserving unlocked progress and audio settings.
- Updated `#screen-win` to display the completed level name (`LEVEL 1 COMPLETE` / `LEVEL 2 COMPLETE`) and `#screen-gameover` to display the failure reason and final score.

## Phase 20 – Best Score and Progress Persistence

**Status:** Complete

### Summary
- Added `PROGRESS_STORAGE_KEY` (`g1284_player_progress`), `loadProgress()`, `saveProgress()`, and `resetProgress()` in `js/main.js`, keeping audio settings (`g1284_audio_settings`) separate.
- Persisted `unlockedLevelIndex` and per-level `{ bestScore, completed }` with validation and safe defaults.
- Updated `#screen-win` to display `NEW BEST!` when beating a previous record, and updated `renderLevelSelect()` to show each level's best score and completion status.
- Added **RESET PROGRESS** (`#btn-reset-progress`) in `#screen-settings` with confirmation.

## Phase 21 – Visual Effects and Electrical Feedback

**Status:** Complete

### Summary
- Added glowing trails behind moving current particles and subtle animated pulses along active connections in `js/renderer.js`.
- Enhanced output chute visuals with supply-scaled glow, a pulsing filling ring when energized, and a solid `#e6fffb` completion ring at 100%.
- Preserved lightweight rendering with zero per-frame allocations and existing pause/win/loss freeze behavior.

## Phase 22 – Level-Specific Visual Polish

**Status:** Complete

### Summary
- Updated `Renderer.drawBackground()` and `Renderer.drawMyceliumTendrils()` in `js/renderer.js` to read `state.currentLevelIndex`.
- **Level 1 (Spore Cavern):** Preserved the calm dark green/teal cavern palette with soft cyan lighting and gentle tendrils.
- **Level 2 (Fungal Crossroads):** Added a deeper dark purple/indigo cavern palette, stronger purple/magenta ambient lighting, and denser fungal tendrils.
- Preserved high contrast in the central network area and all Phase 21 electrical/chute/hazard effects.

## Phase 23 – Responsive Layout and Controls

**Status:** Complete

### Summary
- Added `touch-action: none` to `#game-canvas` and `@media (max-width: 768px)` responsive HUD wrapping/sizing rules in `css/styles.css`.
- Added `touchstart` handling (`{ passive: false }`) in `js/main.js` with `event.preventDefault()` to prevent scrolling/zooming and duplicate synthetic clicks on touch devices.
- Verified `getCanvasCoordinates()` maps scaled pointer/touch coordinates accurately to the 960 × 540 logical canvas.

## Phase 24 – Gameplay Balancing and Bug Fixing

**Status:** Complete

### Summary
- Audited Level 1 (`60s`) and Level 2 (`75s`) routing, `SUPPLY_RATE` (`25/sec`, 4s per chute), spore hazard collision, score deduplication (`awardedSupply`, `fullBonusAwarded`), and `localStorage` error handling.
- Verified single `requestAnimationFrame` loop (`loopStarted` guard), one-time listener registration in `init()`, and clean state resets in `loadLevel()` / `resetGameplayPlaceholder()`.
- No critical bugs or balance issues required code changes.

## Phase 25 – Final Testing, Optimization and Documentation

**Status:** Complete

### Summary
- Completed final code review of `index.html`, `css/styles.css`, `js/main.js`, `js/renderer.js`, and `js/audio.js`.
- Updated `README.md` with full gameplay objective, controls, level descriptions, scoring rules, and local setup instructions.
- Confirmed zero external dependencies and clean separation of state, rendering, and audio.

## Puzzle Upgrade – Phase 2: Puzzle Foundation

**Status:** Complete

### Summary
- Extended `NODE_TYPES` in `js/main.js` with `ROTATE_BLOCK`, `SLIDE_BLOCK`, `MIRROR`, and `TIMED_GATE`.
- Expanded `LEVELS` to 5 puzzle levels (`Direction Shift`, `Block Movement`, `Reflection Chamber`, `Timing Challenge`, `Master Commutator`).
- Added `conn.blocked` support in `updateCurrentRouting()`.

## Phase 27 – Level 1: Direction Shift

**Status:** Complete

### Summary
- Implemented Level 1 (`LEVEL 1 – DIRECTION SHIFT`) using `NODE_TYPES.ROTATE_BLOCK` (`rb1`, `rb2`) with 4-way clockwise rotation (`UP`, `RIGHT`, `DOWN`, `LEFT`) in `js/main.js`.
- Updated `updateCurrentRouting()` to route energy along `c.dir === current.dir` for `ROTATE_BLOCK` nodes, preserving `spore1` and `spore2` hazards and dual-chute (`CHUTE A` / `CHUTE B`) completion.
- Added `rotate_block` rendering with directional arrows and hover/flip feedback in `js/renderer.js`.

## Phase 28 – Level 2: Block Movement

**Status:** Complete

### Summary
- Implemented Level 2 (`LEVEL 2 – BLOCK MOVEMENT`) using `NODE_TYPES.SLIDE_BLOCK` (`sb1`, `sb2`) across 3 vertical slots (`c4`, empty middle slot, `c6`) in `js/main.js`.
- Added `updateBlockedConnections(network)` to set `conn.blocked` dynamically based on `SLIDE_BLOCK` positions before `updateCurrentRouting()`.
- Added slot-track, empty-slot, blocked-path, and movable-block rendering in `js/renderer.js`.

## Phase 29 – Level 3: Reflection Chamber

**Status:** Complete

### Summary
- Implemented Level 3 (`LEVEL 3 – REFLECTION CHAMBER`) using `NODE_TYPES.MIRROR` (`m1`, `m2`, `m3`) with `45°` and `135°` orientations in `js/main.js`.
- Updated `updateCurrentRouting()` to route energy along `c.angleDeg === current.angleDeg` for `MIRROR` nodes, preserving `spore2` hazard and dual-chute (`CHUTE A` / `CHUTE B`) completion.
- Updated `NEXT LEVEL` and `WIN` progression to support all `LEVELS` dynamically.
- Added `mirror` rendering with reflective bar orientation and hover/flip feedback in `js/renderer.js`.

## Phase 30 – Level 4: Timing Challenge

**Status:** Complete

### Summary
- Implemented Level 4 (`LEVEL 4 – TIMING CHALLENGE`) using `NODE_TYPES.TIMED_GATE` (`tg1`, `tg2`) with deterministic `4.0s` cycles (`2.0s` `OPEN`, `2.0s` `CLOSED`, offset by `2.0s`) in `js/main.js`.
- Added `updateTimedGates(network, dt)` to update gate states and immediately refresh `updateCurrentRouting()`, while clicking/`SPACE` on a gate resets its `OPEN` window.
- Added `timed_gate` rendering with `OPEN`/`CLOSED` colors and a circular countdown arc in `js/renderer.js`.

## Phase 31 – Level 5: Master Commutator

**Status:** Complete

### Summary
- Implemented Level 5 (`LEVEL 5 – MASTER COMMUTATOR`, `100s` time limit) in `js/main.js`, combining `ROTATE_BLOCK` (`rb1`), `MIRROR` (`m1`), `TIMED_GATE` (`tg1`, `tg2`), `SLIDE_BLOCK` (`sb1`, `sb2`), and `SPORE` (`spore1`).
- Verified all 4 mechanics integrate cleanly through `updateCurrentRouting()`, `updateBlockedConnections()`, `updateTimedGates()`, and `updateOutputSupply()`.

## Phase 32 – Tutorials, Hints and Puzzle Feedback

**Status:** Complete

### Summary
- Added level-specific `tutorialText` and `hints` for all 5 levels in `js/main.js`.
- Added the **HINT** button (`#btn-hint`) in `index.html` to cycle through non-intrusive hints in `#hud-bonus`.
- Added contextual feedback notifications for rotating blocks, stuck/moved slide blocks, mirror angles, and timed gates.

## Phase 33 – Progression, Scoring and Save Verification

**Status:** Complete

### Summary
- Verified 5-level progression (`unlockedLevelIndex` `0..4`), `renderLevelSelect()` lock gating, and `loadLevel()` guards in `js/main.js`.
- Verified scoring rules (`10` pts/1%, `+250` chute full, `+500` completion, `+15`/sec) and duplicate-award prevention (`awardedSupply`, `fullBonusAwarded`).
- Verified `g1284_player_progress` `localStorage` backward-compatibility with older 2-level saves and safe fallback defaults.

## Phase 34 – Final Testing, Bug Fixing and Polish

**Status:** Complete

### Summary
- Completed final static code inspection across all 5 puzzle levels (`Direction Shift`, `Block Movement`, `Reflection Chamber`, `Timing Challenge`, `Master Commutator`), UI screens, audio, and persistence.
- Updated `README.md` with full 5-level documentation, controls, scoring, and local setup instructions.
- Confirmed zero external dependencies and clean single-loop stability.
