import { TILES } from "./grid.js";

const P = TILES.PATH;
const W = TILES.WALL;
const C = TILES.COMMUTATOR;
const B = TILES.BLOOM;

const DEFAULT_GRID = [
  [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
  [W, P, P, P, P, W, P, P, P, P, P, P, P, P, W, P, P, P, P, W],
  [W, P, W, W, P, W, P, W, W, W, W, W, W, P, W, P, W, W, P, W],
  [W, P, P, P, P, P, P, P, P, C, P, P, P, P, P, P, P, B, P, W],
  [W, W, W, P, W, W, W, P, W, W, W, W, P, W, W, W, P, W, W, W],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [W, P, W, W, P, W, W, W, P, W, W, P, W, W, W, P, W, W, P, W],
  [W, P, P, P, P, P, C, P, P, P, P, P, P, B, P, P, P, P, P, W],
  [W, P, W, W, W, P, W, W, W, P, P, W, W, W, P, W, W, W, P, W],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
];

export const LEVELS = [
  {
    name: "The Whispering Humus",
    difficulty: "Tutorial",
    objective: "Tutorial: Move with WASD/Arrows, then press E at the Commutator & Rotary to power the Bloom.",
    spawnCell: { col: 1, row: 9 },
    grid: DEFAULT_GRID,
    blocks: [],
    sources: [{ id: "src1", x: 1 * 48 + 24, y: 9 * 48 + 24 }],
    nodes: [
      { id: "n1", type: "binary", x: 6 * 48 + 24, y: 7 * 48 + 24, active: false },
      { id: "n2", type: "rotary", x: 6 * 48 + 24, y: 3 * 48 + 24, ports: [0, 1], rotation: 2 },
    ],
    strands: [
      { from: "src1", to: "n1" },
      { from: "n1", to: "n2" },
      { from: "n2", to: "b1" },
    ],
    blooms: [{ id: "b1", x: 17 * 48 + 24, y: 3 * 48 + 24 }],
  },
  {
    name: "Conduit Currents",
    difficulty: "Medium",
    objective: "Push blocks, align the rotary junction, and angle the reflector.",
    spawnCell: { col: 1, row: 9 },
    grid: DEFAULT_GRID,
    blocks: [
      { col: 3, row: 9 },
      { col: 5, row: 7 },
      { col: 7, row: 3 },
      { col: 8, row: 5 },
      { col: 11, row: 5 },
      { col: 12, row: 3 },
    ],
    sources: [{ id: "src1", x: 1 * 48 + 24, y: 9 * 48 + 24 }],
    nodes: [
      { id: "n1", type: "binary", x: 6 * 48 + 24, y: 7 * 48 + 24, active: false },
      { id: "n2", type: "rotary", x: 6 * 48 + 24, y: 3 * 48 + 24, ports: [0, 1], rotation: 0 },
    ],
    reflectors: [{ id: "r1", x: 13 * 48 + 24, y: 3 * 48 + 24, angle: 0 }],
    strands: [
      { from: "src1", to: "n1" },
      { from: "n1", to: "b2" },
      { from: "n1", to: "n2" },
      { from: "n2", to: "r1" },
      { from: "r1", to: "b1" },
    ],
    blooms: [
      { id: "b1", x: 13 * 48 + 24, y: 1 * 48 + 24 },
      { id: "b2", x: 13 * 48 + 24, y: 7 * 48 + 24 },
    ],
  },
  {
    name: "The Reflection Chamber",
    difficulty: "Medium",
    objective: "Redirect the signal through 2 reflectors and 2 commutators.",
    spawnCell: { col: 1, row: 9 },
    grid: DEFAULT_GRID,
    blocks: [
      { col: 3, row: 9 },
      { col: 5, row: 7 },
      { col: 7, row: 7 },
      { col: 10, row: 5 },
      { col: 11, row: 5 },
      { col: 12, row: 7 },
    ],
    gates: [{ col: 12, row: 3, linkedNodeId: "n1" }],
    sources: [{ id: "src1", x: 1 * 48 + 24, y: 9 * 48 + 24 }],
    nodes: [
      { id: "n1", type: "binary", x: 6 * 48 + 24, y: 7 * 48 + 24, active: false },
      { id: "n2", type: "rotary", x: 6 * 48 + 24, y: 3 * 48 + 24, ports: [0, 1, 3], rotation: 1 },
    ],
    reflectors: [
      { id: "r1", x: 13 * 48 + 24, y: 3 * 48 + 24, angle: 1 },
      { id: "r2", x: 13 * 48 + 24, y: 7 * 48 + 24, angle: 0 },
    ],
    strands: [
      { from: "src1", to: "n1" },
      { from: "n1", to: "n2" },
      { from: "n2", to: "b1" },
      { from: "n2", to: "r1" },
      { from: "r1", to: "r2" },
      { from: "r2", to: "b2" },
    ],
    blooms: [
      { id: "b1", x: 6 * 48 + 24, y: 1 * 48 + 24 },
      { id: "b2", x: 17 * 48 + 24, y: 7 * 48 + 24 },
    ],
  },
  {
    name: "Split-Signal Depths",
    difficulty: "Hard",
    objective: "Use the reflector and timed gate to power both Blooms.",
    spawnCell: { col: 1, row: 9 },
    grid: DEFAULT_GRID,
    blocks: [
      { col: 3, row: 9 },
      { col: 5, row: 7 },
      { col: 7, row: 3 },
      { col: 10, row: 5 },
    ],
    gates: [
      { col: 12, row: 7, linkedNodeId: "n1" },
      { col: 12, row: 3, linkedNodeId: "n1" },
    ],
    sources: [{ id: "src1", x: 1 * 48 + 24, y: 9 * 48 + 24 }],
    nodes: [
      { id: "n1", type: "timed", x: 6 * 48 + 24, y: 7 * 48 + 24, active: false, duration: 6 },
      { id: "n2", type: "rotary", x: 6 * 48 + 24, y: 3 * 48 + 24, ports: [0, 1], rotation: 0 },
    ],
    reflectors: [{ id: "r1", x: 13 * 48 + 24, y: 3 * 48 + 24, angle: 0 }],
    strands: [
      { from: "src1", to: "n1" },
      { from: "n1", to: "b2" },
      { from: "n1", to: "n2" },
      { from: "n2", to: "r1" },
      { from: "r1", to: "b1" },
    ],
    blooms: [
      { id: "b1", x: 13 * 48 + 24, y: 1 * 48 + 24 },
      { id: "b2", x: 13 * 48 + 24, y: 7 * 48 + 24 },
    ],
  },
  {
    name: "Heart of the Grand Commutator",
    difficulty: "Expert",
    objective: "Combine blocks, rotary, reflectors, and timed gate to power 3 Blooms.",
    spawnCell: { col: 1, row: 9 },
    grid: DEFAULT_GRID,
    blocks: [
      { col: 3, row: 9 },
      { col: 5, row: 7 },
      { col: 7, row: 3 },
      { col: 8, row: 5 },
      { col: 10, row: 5 },
      { col: 14, row: 7 },
    ],
    gates: [
      { col: 12, row: 7, linkedNodeId: "n1" },
      { col: 12, row: 3, linkedNodeId: "n1" },
    ],
    sources: [{ id: "src1", x: 1 * 48 + 24, y: 9 * 48 + 24 }],
    nodes: [
      { id: "n1", type: "timed", x: 6 * 48 + 24, y: 7 * 48 + 24, active: false, duration: 9 },
      { id: "n2", type: "rotary", x: 6 * 48 + 24, y: 3 * 48 + 24, ports: [0, 1, 3], rotation: 1 },
    ],
    reflectors: [
      { id: "r1", x: 13 * 48 + 24, y: 3 * 48 + 24, angle: 1 },
      { id: "r2", x: 13 * 48 + 24, y: 7 * 48 + 24, angle: 0 },
    ],
    strands: [
      { from: "src1", to: "n1" },
      { from: "n1", to: "b2" },
      { from: "n1", to: "n2" },
      { from: "n2", to: "b1" },
      { from: "n2", to: "r1" },
      { from: "r1", to: "r2" },
      { from: "r2", to: "b3" },
    ],
    blooms: [
      { id: "b1", x: 6 * 48 + 24, y: 1 * 48 + 24 },
      { id: "b2", x: 10 * 48 + 24, y: 7 * 48 + 24 },
      { id: "b3", x: 17 * 48 + 24, y: 7 * 48 + 24 },
    ],
  },
];
