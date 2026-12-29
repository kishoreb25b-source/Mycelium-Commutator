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
    spawnCell: { col: 1, row: 9 },
    grid: DEFAULT_GRID,
    blocks: [
      { col: 3, row: 9 },
      { col: 5, row: 7 },
      { col: 10, row: 5 },
      { col: 11, row: 5 },
    ],
    sources: [{ id: "src1", x: 1 * 48 + 24, y: 9 * 48 + 24 }],
    nodes: [
      { id: "n1", type: "timed", x: 6 * 48 + 24, y: 7 * 48 + 24, active: false, duration: 6 },
      { id: "n2", type: "rotary", x: 6 * 48 + 24, y: 3 * 48 + 24, ports: [0, 1], rotation: 0 },
    ],
    gates: [
      { col: 12, row: 7, linkedNodeId: "n1" },
    ],
    reflectors: [
      { id: "r1", x: 13 * 48 + 24, y: 3 * 48 + 24, angle: 0 },
    ],
    strands: [
      { from: "src1", to: "n1" },
      { from: "n1", to: "b2" },
      { from: "n1", to: "n2" },
      { from: "n2", to: "r1" },
      { from: "r1", to: "b1" },
    ],
    blooms: [
      { id: "b1", x: 17 * 48 + 24, y: 3 * 48 + 24 },
      { id: "b2", x: 13 * 48 + 24, y: 7 * 48 + 24 },
    ],
  },
  { name: "Conduit Currents", spawnCell: { col: 1, row: 9 }, grid: DEFAULT_GRID, nodes: [], strands: [], blooms: [] },
  { name: "The Rotary Nexus", spawnCell: { col: 1, row: 9 }, grid: DEFAULT_GRID, nodes: [], strands: [], blooms: [] },
  { name: "Split-Signal Depths", spawnCell: { col: 1, row: 9 }, grid: DEFAULT_GRID, nodes: [], strands: [], blooms: [] },
  { name: "Heart of the Grand Commutator", spawnCell: { col: 1, row: 9 }, grid: DEFAULT_GRID, nodes: [], strands: [], blooms: [] },
];
