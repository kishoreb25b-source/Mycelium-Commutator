# G1284 – Mycelium Commutator

A 2D underground fungal-circuit puzzle game built with HTML5 Canvas, CSS3, and Vanilla JavaScript.

## Gameplay Objective

Guide electrical current from the starting node through a glowing hyphae network to fill both **CHUTE A** and **CHUTE B** to **100% supply** before the timer runs out, while avoiding dangerous dormant **SPORE** dead ends.

## Controls

- **Mouse / Touch:** Click or tap any interactive puzzle node (junction, directional block, slide block, mirror, or timed gate) to select and activate it.
- **SPACE:** Activate/rotate/slide the currently selected node.
- **P:** Pause or resume gameplay.
- **HINT:** Display a non-intrusive hint for the current level.
- **AUTO:** Toggle automatic play on/off.

## Five Puzzle Levels

1. **Level 1 – Direction Shift (60s):** Rotate directional blocks (`UP`, `RIGHT`, `DOWN`, `LEFT`) to connect paths to both chutes.
2. **Level 2 – Block Movement (75s):** Slide movable amber blocks into empty slots to clear blocked paths.
3. **Level 3 – Reflection Chamber (80s):** Rotate mirrors (`45°` / `135°`) to reflect energy toward both chutes.
4. **Level 4 – Timing Challenge (85s):** Time and open alternating `TIMED_GATE` switches to fill both chutes.
5. **Level 5 – Master Commutator (100s):** Combine directional blocks, sliding blocks, mirrors, and timed gates in the final challenge.

## Scoring System

- **Supply Delivered:** `10` points per `1%` of supply delivered to `CHUTE A` or `CHUTE B`.
- **Chute Full Bonus:** `+250` points when a chute reaches `100%`.
- **Completion Bonus:** `+500` points for completing the level.
- **Time Bonus:** `+15` points per remaining second.
- **Ratings:** `EXCELLENT` (`>= 35s`), `GREAT` (`>= 20s`), `GOOD` (`< 20s`).

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript (Web Audio API & `localStorage`)
- HTML5 Canvas (`960 × 540`)

No external frameworks, libraries, or bundlers are used.

## Running Locally

1. Open `index.html` directly in any modern web browser, **or**
2. Serve the project folder with any static HTTP server and open it in your browser.
