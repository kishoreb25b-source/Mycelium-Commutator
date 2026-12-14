# G1284 – Mycelium Commutator

A 2D underground fungal-circuit puzzle game built with HTML5 Canvas, CSS3, and Vanilla JavaScript.

## Gameplay Objective

Guide electrical current from the starting node through a glowing hyphae network to fill both **CHUTE A** and **CHUTE B** to **100% supply** before the timer runs out, while avoiding dangerous dormant **SPORE** dead ends.

## Controls

- **Mouse / Touch:** Click or tap a junction node to move the brush and flip its routing state (`NORMAL` / `FLIPPED`).
- **SPACE:** Flip the currently selected junction.
- **P:** Pause or resume gameplay.

## Levels

- **Level 1 – Spore Cavern (60s):** Beginner-friendly tutorial network with 3 junctions and 2 dormant spore branches.
- **Level 2 – Fungal Crossroads (75s):** Unlocked after completing Level 1; features 5 junctions and 3 dormant spore dead ends.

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
