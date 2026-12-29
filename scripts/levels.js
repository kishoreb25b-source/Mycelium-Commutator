export const LEVELS = [
  {
    name: "The Whispering Humus",
    spawn: { x: 100, y: 460 },
    nodes: [
      { id: "n1", type: "binary", x: 320, y: 460, active: false },
    ],
    strands: [
      { x1: 100, y1: 480, x2: 320, y2: 480, powered: true },
      { x1: 320, y1: 480, x2: 600, y2: 480, powered: false },
    ],
    blooms: [
      { id: "b1", x: 600, y: 460 },
      { id: "b2", x: 820, y: 460 },
    ],
  },
  {
    name: "Conduit Currents",
    spawn: { x: 80, y: 460 },
    nodes: [],
    strands: [],
    blooms: [],
  },
  {
    name: "The Rotary Nexus",
    spawn: { x: 80, y: 460 },
    nodes: [],
    strands: [],
    blooms: [],
  },
  {
    name: "Split-Signal Depths",
    spawn: { x: 80, y: 460 },
    nodes: [],
    strands: [],
    blooms: [],
  },
  {
    name: "Heart of the Grand Commutator",
    spawn: { x: 80, y: 460 },
    nodes: [],
    strands: [],
    blooms: [],
  },
];
