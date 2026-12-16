// Main entry point, game state, and loop for G1284 – Mycelium Commutator.

(() => {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 540;
  const PARTICLE_COUNT = 28;
  const PARTICLE_COLORS = ["#2de2e6", "#14b8a6", "#a855f7", "#67e8f9"];
  const JUNCTION_HIT_RADIUS = 28;
  const SUPPLY_RATE = 25;
  const PROGRESS_STORAGE_KEY = "g1284_player_progress";
  const LEVELS = [
    {
      id: 1,
      title: "LEVEL 1 – DIRECTION SHIFT",
      description: "Rotate directional blocks to connect paths.",
      tutorialText: "Click a directional block or press SPACE to rotate it 90° clockwise.",
      hints: [
        "Start by rotating the left block (rb1) to point RIGHT.",
        "Once CHUTE B is full, rotate the right block (rb2) to point UP."
      ],
      timeLimit: 60
    },
    {
      id: 2,
      title: "LEVEL 2 – BLOCK MOVEMENT",
      description: "Move blocks to clear blocked paths.",
      tutorialText: "Click or press SPACE on amber blocks to slide them into empty slots.",
      hints: [
        "Slide the top block (sb1) into the empty middle slot to open CHUTE A.",
        "Flip the first junction, then slide sb1 back and move sb2 to open CHUTE B."
      ],
      timeLimit: 75
    },
    {
      id: 3,
      title: "LEVEL 3 – REFLECTION CHAMBER",
      description: "Rotate mirrors to redirect energy.",
      tutorialText: "Click or press SPACE on mirrors to toggle between 45° and 135°.",
      hints: [
        "Rotate the top mirror (m2) to 45° so energy reflects into CHUTE A.",
        "Then rotate the center mirror (m1) to 135° to reach CHUTE B."
      ],
      timeLimit: 80
    },
    {
      id: 4,
      title: "LEVEL 4 – TIMING CHALLENGE",
      description: "Activate switches at the correct time.",
      tutorialText: "Timed gates alternate OPEN and CLOSED. Click a gate to open it now.",
      hints: [
        "Open the top timed gate (tg1) to fill CHUTE A.",
        "Flip the junction (j1) and open tg2 to fill CHUTE B."
      ],
      timeLimit: 85
    },
    {
      id: 5,
      title: "LEVEL 5 – MASTER COMMUTATOR",
      description: "Combine all puzzle mechanics to fill both chutes.",
      tutorialText: "Rotate blocks, slide obstacles, angle mirrors, and time the gates!",
      hints: [
        "Rotate rb1 twice to point RIGHT, then slide sb1 to open CHUTE A.",
        "Angle m1 to 135°, slide sb1 back and sb2 up, and open tg2 for CHUTE B."
      ],
      timeLimit: 100
    }
  ];

  const GAME_STATES = Object.freeze({
    MENU: "menu",
    LEVEL_SELECT: "levelselect",
    TUTORIAL: "tutorial",
    HOW_TO_PLAY: "howtoplay",
    SETTINGS: "settings",
    GAME: "game",
    PAUSED: "paused",
    WIN: "win",
    GAME_OVER: "gameover"
  });

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const screens = {
    [GAME_STATES.MENU]: document.getElementById("screen-menu"),
    [GAME_STATES.LEVEL_SELECT]: document.getElementById("screen-level-select"),
    [GAME_STATES.TUTORIAL]: document.getElementById("screen-tutorial"),
    [GAME_STATES.GAME]: document.getElementById("screen-play"),
    [GAME_STATES.PAUSED]: document.getElementById("screen-paused"),
    [GAME_STATES.WIN]: document.getElementById("screen-win"),
    [GAME_STATES.GAME_OVER]: document.getElementById("screen-gameover"),
    [GAME_STATES.HOW_TO_PLAY]: document.getElementById("screen-howtoplay"),
    [GAME_STATES.SETTINGS]: document.getElementById("screen-settings")
  };

  const levelEl = document.getElementById("hud-level");
  const timerEl = document.getElementById("hud-timer");
  const scoreEl = document.getElementById("hud-score");
  const chutesEl = document.getElementById("hud-chutes");
  const bonusEl = document.getElementById("hud-bonus");
  const tutorialEl = document.getElementById("hud-tutorial");
  const gameOverReasonEl = document.getElementById("gameover-reason");
  const gameOverScoreEl = document.getElementById("gameover-score");
  const winTitleEl = document.getElementById("win-title");
  const winMessageEl = document.getElementById("win-message");
  const winStatsEl = document.getElementById("win-stats");
  const nextLevelBtn = document.getElementById("btn-next-level");
  const levelListEl = document.getElementById("level-list");
  const autoPlayBtn = document.getElementById("btn-autoplay");
  const tutorialCanvas = document.getElementById("tutorial-canvas");
  const tutorialCtx = tutorialCanvas ? tutorialCanvas.getContext("2d") : null;
  const tutorialTitleEl = document.getElementById("tutorial-title");
  const tutorialStepTextEl = document.getElementById("tutorial-step-text");

  const NODE_TYPES = Object.freeze({
    START: "start",
    JUNCTION: "junction",
    EXIT: "exit",
    SPORE: "spore",
    ROTATE_BLOCK: "rotate_block",
    SLIDE_BLOCK: "slide_block",
    MIRROR: "mirror",
    TIMED_GATE: "timed_gate"
  });

  const JUNCTION_STATES = Object.freeze({
    NORMAL: "normal",
    FLIPPED: "flipped"
  });

  const DIRECTIONS = Object.freeze(["UP", "RIGHT", "DOWN", "LEFT"]);

  function createHyphaeNetwork(levelIndex = 0) {
    if (levelIndex === 4) {
      const slideSlots = [
        { x: 590, y: 175, blocksConnId: "c4" },
        { x: 590, y: 270, blocksConnId: null },
        { x: 590, y: 365, blocksConnId: "c5" }
      ];
      return {
        nodes: [
          { id: "start", x: 140, y: 270, type: NODE_TYPES.START, energized: true },
          { id: "rb1", x: 270, y: 270, type: NODE_TYPES.ROTATE_BLOCK, dir: "LEFT", initialDir: "LEFT", flipPulse: 0, energized: false },
          { id: "m1", x: 410, y: 270, type: NODE_TYPES.MIRROR, angleDeg: 45, initialAngleDeg: 45, flipPulse: 0, energized: false },
          { id: "tg1", x: 410, y: 175, type: NODE_TYPES.TIMED_GATE, isOpen: false, gatePeriod: 4.0, gateTimer: 2.0, initialGateTimer: 2.0, flipPulse: 0, energized: false },
          { id: "tg2", x: 410, y: 365, type: NODE_TYPES.TIMED_GATE, isOpen: true, gatePeriod: 4.0, gateTimer: 0.0, initialGateTimer: 0.0, flipPulse: 0, energized: false },
          { id: "sb1", x: 590, y: 175, type: NODE_TYPES.SLIDE_BLOCK, slotIndex: 0, initialSlotIndex: 0, slots: slideSlots, flipPulse: 0 },
          { id: "sb2", x: 590, y: 365, type: NODE_TYPES.SLIDE_BLOCK, slotIndex: 2, initialSlotIndex: 2, slots: slideSlots, flipPulse: 0 },
          { id: "exitA", x: 760, y: 175, type: NODE_TYPES.EXIT, label: "CHUTE A", color: "#2de2e6", energized: false, supply: 0, targetSupply: 100 },
          { id: "exitB", x: 760, y: 365, type: NODE_TYPES.EXIT, label: "CHUTE B", color: "#a855f7", energized: false, supply: 0, targetSupply: 100 },
          { id: "spore1", x: 270, y: 410, type: NODE_TYPES.SPORE, energized: false, phase: 0.7 }
        ],
        connections: [
          { id: "c1", from: "start", to: "rb1", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c2", from: "rb1", to: "m1", dir: "RIGHT", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c3", from: "rb1", to: "spore1", dir: "DOWN", color: "rgba(168, 85, 247, 0.35)", glow: "#d946ef", width: 4, active: false, isHazard: true },
          { id: "c6", from: "m1", to: "tg1", angleDeg: 45, color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c7", from: "m1", to: "tg2", angleDeg: 135, color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c4", from: "tg1", to: "exitA", color: "rgba(45, 226, 230, 0.65)", glow: "#2de2e6", width: 6, active: false, blocked: true },
          { id: "c5", from: "tg2", to: "exitB", color: "rgba(168, 85, 247, 0.65)", glow: "#a855f7", width: 6, active: false, blocked: true }
        ]
      };
    }

    if (levelIndex === 3) {
      return {
        nodes: [
          { id: "start", x: 160, y: 270, type: NODE_TYPES.START, energized: true },
          { id: "j1", x: 320, y: 270, type: NODE_TYPES.JUNCTION, state: JUNCTION_STATES.NORMAL, flipPulse: 0, energized: false },
          { id: "tg1", x: 520, y: 185, type: NODE_TYPES.TIMED_GATE, isOpen: false, gatePeriod: 4.0, gateTimer: 2.0, initialGateTimer: 2.0, flipPulse: 0, energized: false },
          { id: "tg2", x: 520, y: 355, type: NODE_TYPES.TIMED_GATE, isOpen: true, gatePeriod: 4.0, gateTimer: 0.0, initialGateTimer: 0.0, flipPulse: 0, energized: false },
          { id: "exitA", x: 760, y: 185, type: NODE_TYPES.EXIT, label: "CHUTE A", color: "#2de2e6", energized: false, supply: 0, targetSupply: 100 },
          { id: "exitB", x: 760, y: 355, type: NODE_TYPES.EXIT, label: "CHUTE B", color: "#a855f7", energized: false, supply: 0, targetSupply: 100 },
          { id: "spore1", x: 520, y: 105, type: NODE_TYPES.SPORE, energized: false, phase: 0.5 },
          { id: "spore2", x: 520, y: 435, type: NODE_TYPES.SPORE, energized: false, phase: 1.8 }
        ],
        connections: [
          { id: "c1", from: "start", to: "j1", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c2", from: "j1", to: "tg1", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c3", from: "j1", to: "tg2", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c4", from: "tg1", to: "exitA", color: "rgba(45, 226, 230, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c5", from: "tg2", to: "exitB", color: "rgba(168, 85, 247, 0.65)", glow: "#a855f7", width: 6, active: false }
        ]
      };
    }

    if (levelIndex === 2) {
      return {
        nodes: [
          { id: "start", x: 160, y: 270, type: NODE_TYPES.START, energized: true },
          { id: "m1", x: 340, y: 270, type: NODE_TYPES.MIRROR, angleDeg: 45, initialAngleDeg: 45, flipPulse: 0, energized: false },
          { id: "m2", x: 340, y: 145, type: NODE_TYPES.MIRROR, angleDeg: 135, initialAngleDeg: 135, flipPulse: 0, energized: false },
          { id: "m3", x: 340, y: 395, type: NODE_TYPES.MIRROR, angleDeg: 45, initialAngleDeg: 45, flipPulse: 0, energized: false },
          { id: "exitA", x: 760, y: 145, type: NODE_TYPES.EXIT, label: "CHUTE A", color: "#2de2e6", energized: false, supply: 0, targetSupply: 100 },
          { id: "exitB", x: 760, y: 395, type: NODE_TYPES.EXIT, label: "CHUTE B", color: "#a855f7", energized: false, supply: 0, targetSupply: 100 },
          { id: "spore2", x: 540, y: 395, type: NODE_TYPES.SPORE, energized: false, phase: 1.2 }
        ],
        connections: [
          { id: "c1", from: "start", to: "m1", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c2", from: "m1", to: "m2", angleDeg: 45, color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c3", from: "m1", to: "m3", angleDeg: 135, color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c4", from: "m2", to: "exitA", angleDeg: 45, color: "rgba(45, 226, 230, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c5", from: "m3", to: "exitB", angleDeg: 45, color: "rgba(168, 85, 247, 0.65)", glow: "#a855f7", width: 6, active: false },
          { id: "c6", from: "m3", to: "spore2", angleDeg: 135, color: "rgba(168, 85, 247, 0.35)", glow: "#d946ef", width: 4, active: false, isHazard: true }
        ]
      };
    }

    if (levelIndex === 1) {
      const slideSlots = [
        { x: 630, y: 185, blocksConnId: "c4" },
        { x: 630, y: 270, blocksConnId: null },
        { x: 630, y: 355, blocksConnId: "c6" }
      ];
      return {
        nodes: [
          { id: "start", x: 160, y: 270, type: NODE_TYPES.START, energized: true },
          { id: "j1", x: 320, y: 270, type: NODE_TYPES.JUNCTION, state: JUNCTION_STATES.NORMAL, flipPulse: 0, energized: false },
          { id: "j2", x: 500, y: 185, type: NODE_TYPES.JUNCTION, state: JUNCTION_STATES.NORMAL, flipPulse: 0, energized: false },
          { id: "j3", x: 500, y: 355, type: NODE_TYPES.JUNCTION, state: JUNCTION_STATES.NORMAL, flipPulse: 0, energized: false },
          { id: "sb1", x: 630, y: 185, type: NODE_TYPES.SLIDE_BLOCK, slotIndex: 0, initialSlotIndex: 0, slots: slideSlots, flipPulse: 0 },
          { id: "sb2", x: 630, y: 355, type: NODE_TYPES.SLIDE_BLOCK, slotIndex: 2, initialSlotIndex: 2, slots: slideSlots, flipPulse: 0 },
          { id: "exitA", x: 760, y: 185, type: NODE_TYPES.EXIT, label: "CHUTE A", color: "#2de2e6", energized: false, supply: 0, targetSupply: 100 },
          { id: "exitB", x: 760, y: 355, type: NODE_TYPES.EXIT, label: "CHUTE B", color: "#a855f7", energized: false, supply: 0, targetSupply: 100 },
          { id: "spore1", x: 500, y: 105, type: NODE_TYPES.SPORE, energized: false, phase: 0.3 },
          { id: "spore2", x: 500, y: 435, type: NODE_TYPES.SPORE, energized: false, phase: 1.5 }
        ],
        connections: [
          { id: "c1", from: "start", to: "j1", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c2", from: "j1", to: "j2", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c3", from: "j1", to: "j3", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
          { id: "c4", from: "j2", to: "exitA", color: "rgba(45, 226, 230, 0.65)", glow: "#2de2e6", width: 6, active: false, blocked: true },
          { id: "c5", from: "j2", to: "spore1", color: "rgba(168, 85, 247, 0.35)", glow: "#d946ef", width: 4, active: false, isHazard: true },
          { id: "c6", from: "j3", to: "exitB", color: "rgba(168, 85, 247, 0.65)", glow: "#a855f7", width: 6, active: false, blocked: true },
          { id: "c7", from: "j3", to: "spore2", color: "rgba(168, 85, 247, 0.35)", glow: "#d946ef", width: 4, active: false, isHazard: true }
        ]
      };
    }

    return {
      nodes: [
        { id: "start", x: 180, y: 270, type: NODE_TYPES.START, energized: true },
        { id: "rb1", x: 340, y: 270, type: NODE_TYPES.ROTATE_BLOCK, dir: "UP", initialDir: "UP", flipPulse: 0, energized: false },
        { id: "rb2", x: 520, y: 270, type: NODE_TYPES.ROTATE_BLOCK, dir: "DOWN", initialDir: "DOWN", flipPulse: 0, energized: false },
        { id: "exitA", x: 760, y: 185, type: NODE_TYPES.EXIT, label: "CHUTE A", color: "#2de2e6", energized: false, supply: 0, targetSupply: 100 },
        { id: "exitB", x: 760, y: 355, type: NODE_TYPES.EXIT, label: "CHUTE B", color: "#a855f7", energized: false, supply: 0, targetSupply: 100 },
        { id: "spore1", x: 340, y: 130, type: NODE_TYPES.SPORE, energized: false, phase: 0.4 },
        { id: "spore2", x: 520, y: 415, type: NODE_TYPES.SPORE, energized: false, phase: 1.9 }
      ],
      connections: [
        { id: "c1", from: "start", to: "rb1", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
        { id: "c2", from: "rb1", to: "rb2", dir: "RIGHT", color: "rgba(20, 184, 166, 0.65)", glow: "#2de2e6", width: 6, active: false },
        { id: "c3", from: "rb1", to: "spore1", dir: "UP", color: "rgba(168, 85, 247, 0.35)", glow: "#d946ef", width: 4, active: false, isHazard: true },
        { id: "c4", from: "rb2", to: "exitA", dir: "UP", color: "rgba(45, 226, 230, 0.65)", glow: "#2de2e6", width: 6, active: false },
        { id: "c5", from: "rb2", to: "exitB", dir: "DOWN", color: "rgba(168, 85, 247, 0.65)", glow: "#a855f7", width: 6, active: false },
        { id: "c6", from: "rb2", to: "spore2", dir: "LEFT", color: "rgba(168, 85, 247, 0.35)", glow: "#d946ef", width: 4, active: false, isHazard: true }
      ]
    };
  }

  function updateBlockedConnections(network) {
    for (const conn of network.connections) {
      conn.blocked = false;
    }
    for (const node of network.nodes) {
      if (node.type === NODE_TYPES.SLIDE_BLOCK && node.slots) {
        const slot = node.slots[node.slotIndex];
        if (slot && slot.blocksConnId) {
          const conn = network.connections.find((c) => c.id === slot.blocksConnId);
          if (conn) conn.blocked = true;
        }
      }
    }
  }

  function updateCurrentRouting(network) {
    updateBlockedConnections(network);
    const nodeById = new Map(network.nodes.map((n) => [n.id, n]));
    for (const node of network.nodes) node.energized = false;
    for (const conn of network.connections) conn.active = false;

    const startNode = network.nodes.find((n) => n.type === NODE_TYPES.START);
    if (!startNode) return;

    startNode.energized = true;
    const queue = [startNode];
    const visited = new Set([startNode.id]);

    while (queue.length > 0) {
      const current = queue.shift();
      const outgoing = network.connections.filter((c) => c.from === current.id);
      if (outgoing.length === 0) continue;

      let chosen = [];
      if (current.type === NODE_TYPES.START) {
        chosen = outgoing;
      } else if (current.type === NODE_TYPES.ROTATE_BLOCK) {
        chosen = outgoing.filter((c) => c.dir === current.dir);
      } else if (current.type === NODE_TYPES.MIRROR) {
        chosen = outgoing.filter((c) => c.angleDeg === current.angleDeg);
      } else if (current.type === NODE_TYPES.TIMED_GATE) {
        chosen = current.isOpen ? outgoing : [];
      } else if (current.type === NODE_TYPES.JUNCTION) {
        if (outgoing.length >= 2) {
          chosen = [current.state === JUNCTION_STATES.FLIPPED ? outgoing[1] : outgoing[0]];
        } else if (current.state === JUNCTION_STATES.NORMAL) {
          chosen = [outgoing[0]];
        }
      }

      for (const conn of chosen) {
        if (conn.blocked) continue;
        conn.active = true;
        const target = nodeById.get(conn.to);
        if (target && !visited.has(target.id)) {
          target.energized = true;
          visited.add(target.id);
          queue.push(target);
        }
      }
    }
  }

  function createCurrentParticles(count = 10) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        connIndex: 0,
        t: (i * 0.1) % 1,
        speed: 0.75
      });
    }
    return list;
  }

  function getJunctionNodes(network) {
    return network.nodes.filter(
      (node) =>
        node.type === NODE_TYPES.JUNCTION ||
        node.type === NODE_TYPES.ROTATE_BLOCK ||
        node.type === NODE_TYPES.SLIDE_BLOCK ||
        node.type === NODE_TYPES.MIRROR ||
        node.type === NODE_TYPES.TIMED_GATE
    );
  }

  function createDefaultProgress() {
    return {
      unlockedLevelIndex: 0,
      levels: LEVELS.map(() => ({ bestScore: 0, completed: false }))
    };
  }

  function loadProgress() {
    const fallback = createDefaultProgress();
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;

      const unlocked = Number.isInteger(parsed.unlockedLevelIndex)
        ? Math.max(0, Math.min(LEVELS.length - 1, parsed.unlockedLevelIndex))
        : 0;

      const levels = LEVELS.map((_, idx) => {
        const saved = Array.isArray(parsed.levels) ? parsed.levels[idx] : null;
        return {
          bestScore: saved && typeof saved.bestScore === "number" && saved.bestScore >= 0 ? Math.floor(saved.bestScore) : 0,
          completed: Boolean(saved && saved.completed)
        };
      });

      return { unlockedLevelIndex: unlocked, levels };
    } catch (_err) {
      return fallback;
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(gameState.progress));
    } catch (_err) {
      // Ignore storage errors.
    }
  }

  function resetProgress() {
    gameState.progress = createDefaultProgress();
    gameState.unlockedLevelIndex = 0;
    saveProgress();
    renderLevelSelect();
  }

  const initialProgress = loadProgress();

  const gameState = {
    currentState: GAME_STATES.MENU,
    currentLevelIndex: 0,
    pendingLevelIndex: 0,
    tutorialTime: 0,
    autoPlay: false,
    hintIndex: 0,
    bgThemeIndex: 0,
    unlockedLevelIndex: initialProgress.unlockedLevelIndex,
    progress: initialProgress,
    time: 0,
    timeRemaining: LEVELS[0].timeLimit,
    score: 0,
    bonusTimer: 0,
    particles: [],
    network: createHyphaeNetwork(0),
    currentParticles: createCurrentParticles(10),
    hoveredJunctionIndex: -1,
    selectedJunctionIndex: 0,
    hazardFlash: 0,
    triggeredSporeId: null,
    brush: {
      x: 380,
      y: 270,
      targetX: 380,
      targetY: 270
    },
    rotor: {
      x: 380,
      y: 195,
      angle: 0,
      speed: 1.4,
      orientationAngle: -0.45,
      targetOrientationAngle: -0.45,
      pulse: 0
    }
  };

  function createParticles() {
    const list = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      list.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        radius: 1.5 + Math.random() * 2.5,
        speedY: 10 + Math.random() * 18,
        driftX: (Math.random() - 0.5) * 10,
        alpha: 0.35 + Math.random() * 0.55,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length]
      });
    }
    return list;
  }

  function renderLevelSelect() {
    if (!levelListEl) return;
    levelListEl.innerHTML = "";

    LEVELS.forEach((level, index) => {
      const unlocked = index <= gameState.unlockedLevelIndex;
      const levelProgress = gameState.progress.levels[index] || { bestScore: 0, completed: false };
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = unlocked ? "level-item" : "level-item locked";
      btn.disabled = !unlocked;

      btn.innerHTML = `
        <span class="level-info">
          <span class="level-name">${level.title}</span>
          <span class="level-desc">${level.description}</span>
          <span class="level-desc">Best: ${levelProgress.bestScore} | ${levelProgress.completed ? "COMPLETED" : "NOT COMPLETED"}</span>
        </span>
        <span class="level-status">${unlocked ? "UNLOCKED" : "LOCKED"}</span>
      `;

      if (unlocked) {
        btn.addEventListener("click", () => {
          showLevelTutorial(index);
        });
      }

      levelListEl.appendChild(btn);
    });
  }

  function setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) return;
    gameState.currentState = nextState;
    if (nextState === GAME_STATES.LEVEL_SELECT) {
      renderLevelSelect();
    }
    if (nextState === GAME_STATES.GAME) {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      AudioManager.startAmbience();
    } else {
      AudioManager.stopAmbience();
    }
    showScreen(nextState);
  }

  function showScreen(state) {
    for (const [name, el] of Object.entries(screens)) {
      if (el) {
        el.classList.toggle("active", name === state);
      }
    }
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const mins = String(Math.floor(total / 60)).padStart(2, "0");
    const secs = String(total % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function moveBrushToJunction(index) {
    const junctions = getJunctionNodes(gameState.network);
    if (index < 0 || index >= junctions.length) return;
    if (gameState.selectedJunctionIndex !== index) {
      AudioManager.playEffect("select");
    }
    gameState.selectedJunctionIndex = index;
    gameState.brush.targetX = junctions[index].x;
    gameState.brush.targetY = junctions[index].y;
  }

  function syncRotorToJunction(network) {
    const central = network.nodes.find((n) => n.id === "j1");
    if (!central) return;
    gameState.rotor.targetOrientationAngle =
      central.state === JUNCTION_STATES.FLIPPED ? 0.45 : -0.45;
  }

  function activateJunction(index) {
    const junctions = getJunctionNodes(gameState.network);
    const junction = junctions[index];
    if (!junction) return;

    if (junction.type === NODE_TYPES.SLIDE_BLOCK && junction.slots) {
      const occupied = new Set(
        gameState.network.nodes
          .filter((n) => n.type === NODE_TYPES.SLIDE_BLOCK && n.id !== junction.id)
          .map((n) => n.slotIndex)
      );
      const candidates = [junction.slotIndex - 1, junction.slotIndex + 1].filter(
        (s) => s >= 0 && s < junction.slots.length && !occupied.has(s)
      );
      if (candidates.length > 0) {
        const nextSlot = candidates[0];
        junction.slotIndex = nextSlot;
        junction.x = junction.slots[nextSlot].x;
        junction.y = junction.slots[nextSlot].y;
        gameState.brush.targetX = junction.x;
        gameState.brush.targetY = junction.y;
        showBonusNotification("Block moved!");
      } else {
        showBonusNotification("Block is stuck — move the other block first!");
      }
    } else if (junction.type === NODE_TYPES.ROTATE_BLOCK) {
      const idx = DIRECTIONS.indexOf(junction.dir);
      junction.dir = DIRECTIONS[(idx + 1) % DIRECTIONS.length];
      showBonusNotification(`Rotated → ${junction.dir}`);
    } else if (junction.type === NODE_TYPES.MIRROR) {
      junction.angleDeg = junction.angleDeg === 45 ? 135 : 45;
      showBonusNotification(`Mirror → ${junction.angleDeg}°`);
    } else if (junction.type === NODE_TYPES.TIMED_GATE) {
      junction.gateTimer = 0;
      junction.isOpen = true;
      showBonusNotification("Gate opened!");
    } else {
      junction.state =
        junction.state === JUNCTION_STATES.NORMAL
          ? JUNCTION_STATES.FLIPPED
          : JUNCTION_STATES.NORMAL;
    }
    junction.flipPulse = 1;
    gameState.bgThemeIndex = (gameState.bgThemeIndex + 1) % 4;
    AudioManager.playEffect("flip");
    if (junction.id === "j1") {
      gameState.rotor.pulse = 1;
    }
    syncRotorToJunction(gameState.network);
    updateCurrentRouting(gameState.network);
    syncRotorToJunction(gameState.network);
    gameState.rotor.angle = 0;
    gameState.rotor.orientationAngle = gameState.rotor.targetOrientationAngle;
    gameState.rotor.pulse = 0;
  }

  function showLevelTutorial(levelIndex) {
    if (levelIndex < 0 || levelIndex >= LEVELS.length) return;
    if (levelIndex > gameState.unlockedLevelIndex) return;
    gameState.pendingLevelIndex = levelIndex;
    gameState.tutorialTime = 0;
    if (tutorialTitleEl) {
      tutorialTitleEl.textContent = `${LEVELS[levelIndex].title} – TUTORIAL`;
    }
    setState(GAME_STATES.TUTORIAL);
  }

  function renderTutorialPreview() {
    if (!tutorialCtx || !tutorialCanvas) return;
    const w = tutorialCanvas.width;
    const h = tutorialCanvas.height;
    const t = gameState.tutorialTime % 8;

    tutorialCtx.clearRect(0, 0, w, h);
    tutorialCtx.fillStyle = "#041110";
    tutorialCtx.fillRect(0, 0, w, h);

    const start = { x: 60, y: 110 };
    const j1 = { x: 185, y: 110 };
    const chuteA = { x: 375, y: 55 };
    const chuteB = { x: 375, y: 165 };
    const spore = { x: 280, y: 175 };

    const isFlipped = t >= 2.5 && t < 5.5;
    const isHazard = t >= 5.5;

    if (tutorialStepTextEl) {
      tutorialStepTextEl.textContent = LEVELS[gameState.pendingLevelIndex].tutorialText;
    }

    // Draw paths
    tutorialCtx.lineCap = "round";
    const drawSeg = (a, b, active, color) => {
      tutorialCtx.strokeStyle = active ? color : "rgba(20, 184, 166, 0.22)";
      tutorialCtx.lineWidth = active ? 5 : 3;
      tutorialCtx.beginPath();
      tutorialCtx.moveTo(a.x, a.y);
      tutorialCtx.lineTo(b.x, b.y);
      tutorialCtx.stroke();
    };

    drawSeg(start, j1, true, "#2de2e6");
    drawSeg(j1, chuteA, !isFlipped && !isHazard, "#2de2e6");
    drawSeg(j1, chuteB, isFlipped && !isHazard, "#a855f7");
    drawSeg(j1, spore, isHazard, "#d946ef");

    // Moving current dot
    const p = (t * 0.9) % 1;
    const target = isHazard ? spore : isFlipped ? chuteB : chuteA;
    const cx = p < 0.45 ? start.x + (j1.x - start.x) * (p / 0.45) : j1.x + (target.x - j1.x) * ((p - 0.45) / 0.55);
    const cy = p < 0.45 ? start.y : j1.y + (target.y - j1.y) * ((p - 0.45) / 0.55);
    tutorialCtx.fillStyle = "#e6fffb";
    tutorialCtx.beginPath();
    tutorialCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    tutorialCtx.fill();

    // Nodes
    tutorialCtx.fillStyle = "#14b8a6";
    tutorialCtx.beginPath();
    tutorialCtx.arc(start.x, start.y, 11, 0, Math.PI * 2);
    tutorialCtx.fill();

    tutorialCtx.fillStyle = isFlipped ? "#0d3533" : "#0a2422";
    tutorialCtx.strokeStyle = isFlipped ? "#2de2e6" : "#a855f7";
    tutorialCtx.lineWidth = 3;
    tutorialCtx.beginPath();
    tutorialCtx.arc(j1.x, j1.y, 12, 0, Math.PI * 2);
    tutorialCtx.fill();
    tutorialCtx.stroke();

    // Brush ring
    tutorialCtx.strokeStyle = "#2de2e6";
    tutorialCtx.lineWidth = 2;
    tutorialCtx.setLineDash([5, 3]);
    tutorialCtx.beginPath();
    tutorialCtx.arc(j1.x, j1.y, 18, 0, Math.PI * 2);
    tutorialCtx.stroke();
    tutorialCtx.setLineDash([]);

    // Chutes
    tutorialCtx.fillStyle = "#2de2e6";
    tutorialCtx.beginPath();
    tutorialCtx.arc(chuteA.x, chuteA.y, 12, 0, Math.PI * 2);
    tutorialCtx.fill();
    tutorialCtx.fillStyle = "#e6fffb";
    tutorialCtx.font = "bold 11px Segoe UI, sans-serif";
    tutorialCtx.fillText("CHUTE A", chuteA.x + 18, chuteA.y + 4);

    tutorialCtx.fillStyle = "#a855f7";
    tutorialCtx.beginPath();
    tutorialCtx.arc(chuteB.x, chuteB.y, 12, 0, Math.PI * 2);
    tutorialCtx.fill();
    tutorialCtx.fillStyle = "#e6fffb";
    tutorialCtx.fillText("CHUTE B", chuteB.x + 18, chuteB.y + 4);

    // Spore
    tutorialCtx.fillStyle = isHazard ? "#d946ef" : "#7e22ce";
    tutorialCtx.beginPath();
    tutorialCtx.arc(spore.x, spore.y, 10, 0, Math.PI * 2);
    tutorialCtx.fill();
    tutorialCtx.fillStyle = "#f0abfc";
    tutorialCtx.fillText("SPORE!", spore.x + 15, spore.y + 4);
  }

  function loadLevel(levelIndex) {
    if (levelIndex < 0 || levelIndex >= LEVELS.length) return;
    if (levelIndex > gameState.unlockedLevelIndex) return;

    gameState.currentLevelIndex = levelIndex;
    gameState.network = createHyphaeNetwork(levelIndex);
    resetGameplayPlaceholder();
  }

  function resetGameplayPlaceholder() {
    const level = LEVELS[gameState.currentLevelIndex] || LEVELS[0];
    gameState.timeRemaining = level.timeLimit;
    gameState.score = 0;
    gameState.bonusTimer = 0;
    gameState.hoveredJunctionIndex = -1;
    gameState.hazardFlash = 0;
    gameState.triggeredSporeId = null;
    if (levelEl) {
      levelEl.textContent = level.title;
    }
    if (scoreEl) {
      scoreEl.textContent = "SCORE: 0";
    }
    if (chutesEl) {
      chutesEl.textContent = "A: 0% | B: 0%";
    }
    if (bonusEl) {
      bonusEl.classList.remove("visible");
      bonusEl.textContent = "";
    }
    if (gameOverReasonEl) {
      gameOverReasonEl.textContent = "Current entered a dangerous spore dead end.";
    }
    const junctions = getJunctionNodes(gameState.network);
    for (const junction of junctions) {
      if (junction.type === NODE_TYPES.SLIDE_BLOCK && junction.slots) {
      const occupied = new Set(
        gameState.network.nodes
          .filter((n) => n.type === NODE_TYPES.SLIDE_BLOCK && n.id !== junction.id)
          .map((n) => n.slotIndex)
      );
      const candidates = [junction.slotIndex - 1, junction.slotIndex + 1].filter(
        (s) => s >= 0 && s < junction.slots.length && !occupied.has(s)
      );
      if (candidates.length > 0) {
        const nextSlot = candidates[0];
        junction.slotIndex = nextSlot;
        junction.x = junction.slots[nextSlot].x;
        junction.y = junction.slots[nextSlot].y;
        gameState.brush.targetX = junction.x;
        gameState.brush.targetY = junction.y;
      }
    } else if (junction.type === NODE_TYPES.ROTATE_BLOCK) {
        junction.dir = junction.initialDir || "RIGHT";
      } else {
        junction.state = JUNCTION_STATES.NORMAL;
      }
      junction.flipPulse = 0;
    }
    for (const node of gameState.network.nodes) {
      if (node.type === NODE_TYPES.EXIT) {
        node.supply = 0;
        node.awardedSupply = 0;
        node.fullBonusAwarded = false;
      }
    }
    updateCurrentRouting(gameState.network);
    syncRotorToJunction(gameState.network);
    gameState.rotor.angle = 0;
    gameState.rotor.orientationAngle = gameState.rotor.targetOrientationAngle;
    gameState.rotor.pulse = 0;
    gameState.currentParticles.forEach((p, i) => {
      p.connIndex = 0;
      p.t = (i * 0.1) % 1;
    });
    if (junctions.length > 0) {
      gameState.selectedJunctionIndex = 0;
      gameState.brush.x = junctions[0].x;
      gameState.brush.y = junctions[0].y;
      gameState.brush.targetX = junctions[0].x;
      gameState.brush.targetY = junctions[0].y;
      gameState.rotor.x = junctions[0].x;
      gameState.rotor.y = junctions[0].y - 75;
    }
    canvas.style.cursor = "default";
    if (timerEl) {
      timerEl.textContent = formatTime(level.timeLimit);
    }
    if (tutorialEl) {
      tutorialEl.textContent = "Click a junction or press SPACE to flip — fill CHUTE A & CHUTE B to 100%";
    }
  }

  function getCanvasCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function findNearestJunction(x, y) {
    let nearestIndex = -1;
    let nearestDistSq = JUNCTION_HIT_RADIUS * JUNCTION_HIT_RADIUS;
    const junctions = getJunctionNodes(gameState.network);

    junctions.forEach((node, index) => {
      const dx = x - node.x;
      const dy = y - node.y;
      const distSq = dx * dx + dy * dy;
      if (distSq <= nearestDistSq) {
        nearestDistSq = distSq;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }

  function handleCanvasMouseMove(event) {
    if (gameState.currentState !== GAME_STATES.GAME) {
      gameState.hoveredJunctionIndex = -1;
      canvas.style.cursor = "default";
      return;
    }

    const pos = getCanvasCoordinates(event);
    const index = findNearestJunction(pos.x, pos.y);
    gameState.hoveredJunctionIndex = index;
    canvas.style.cursor = index >= 0 ? "pointer" : "default";
  }

  function handleCanvasClick(event) {
    if (gameState.currentState !== GAME_STATES.GAME) return;

    const pos = getCanvasCoordinates(event);
    const index = findNearestJunction(pos.x, pos.y);
    if (index >= 0) {
      moveBrushToJunction(index);
      activateJunction(index);
    }
  }

  function handleKeyDown(event) {
    if (event.repeat) return;

    const state = gameState.currentState;
    if (state !== GAME_STATES.GAME && state !== GAME_STATES.PAUSED) return;

    if (event.key === "p" || event.key === "P") {
      setState(state === GAME_STATES.GAME ? GAME_STATES.PAUSED : GAME_STATES.GAME);
      return;
    }

    if (state === GAME_STATES.GAME && (event.code === "Space" || event.key === " ")) {
      event.preventDefault();
      AudioManager.unlock();
      if (gameState.selectedJunctionIndex < 0) {
        moveBrushToJunction(0);
      }
      activateJunction(gameState.selectedJunctionIndex);
    }
  }

  function handleCanvasTouchStart(event) {
    if (gameState.currentState !== GAME_STATES.GAME) return;
    if (!event.changedTouches || event.changedTouches.length === 0) return;

    event.preventDefault();
    AudioManager.unlock();
    const touch = event.changedTouches[0];
    const pos = getCanvasCoordinates(touch);
    const index = findNearestJunction(pos.x, pos.y);
    if (index >= 0) {
      moveBrushToJunction(index);
      activateJunction(index);
    }
  }

  function setupInput() {
    canvas.addEventListener("mousemove", handleCanvasMouseMove);
    canvas.addEventListener("mouseleave", () => {
      gameState.hoveredJunctionIndex = -1;
      canvas.style.cursor = "default";
    });
    canvas.addEventListener("click", handleCanvasClick);
    canvas.addEventListener("touchstart", handleCanvasTouchStart, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
  }

  function setupAudioSettings() {
    const sfxBtn = document.getElementById("btn-toggle-sfx");
    const ambBtn = document.getElementById("btn-toggle-ambience");
    const volSlider = document.getElementById("slider-volume");
    const volLabel = document.getElementById("volume-label");

    function syncUI() {
      if (sfxBtn) sfxBtn.textContent = `SOUND: ${AudioManager.settings.sfxEnabled ? "ON" : "OFF"}`;
      if (ambBtn) ambBtn.textContent = `AMBIENCE: ${AudioManager.settings.ambienceEnabled ? "ON" : "OFF"}`;
      const pct = Math.round(AudioManager.settings.volume * 100);
      if (volSlider) volSlider.value = String(pct);
      if (volLabel) volLabel.textContent = `${pct}%`;
    }

    syncUI();

    if (sfxBtn) {
      sfxBtn.addEventListener("click", () => {
        AudioManager.unlock();
        AudioManager.setSfxEnabled(!AudioManager.settings.sfxEnabled);
        syncUI();
        AudioManager.playEffect("click");
      });
    }

    if (ambBtn) {
      ambBtn.addEventListener("click", () => {
        AudioManager.unlock();
        AudioManager.setAmbienceEnabled(!AudioManager.settings.ambienceEnabled);
        syncUI();
        AudioManager.playEffect("click");
      });
    }

    if (volSlider) {
      volSlider.addEventListener("input", () => {
        AudioManager.unlock();
        AudioManager.setVolume(Number(volSlider.value) / 100);
        syncUI();
      });
    }

    const resetProgressBtn = document.getElementById("btn-reset-progress");
    if (resetProgressBtn) {
      resetProgressBtn.addEventListener("click", () => {
        if (window.confirm("Reset all best scores and level progress? Audio settings will be kept.")) {
          resetProgress();
          AudioManager.playEffect("click");
        }
      });
    }
  }

  function setupNavigation() {
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioManager.unlock();
        AudioManager.playEffect("click");
      });
    });

    document.getElementById("btn-play").addEventListener("click", () => {
      showLevelTutorial(0);
    });
    document.getElementById("btn-start-level").addEventListener("click", () => {
      loadLevel(gameState.pendingLevelIndex);
      setState(GAME_STATES.GAME);
    });
    document.getElementById("btn-skip-tutorial").addEventListener("click", () => {
      loadLevel(gameState.pendingLevelIndex);
      setState(GAME_STATES.GAME);
    });
    document.getElementById("btn-level-select").addEventListener("click", () => setState(GAME_STATES.LEVEL_SELECT));
    document.getElementById("btn-howtoplay").addEventListener("click", () => setState(GAME_STATES.HOW_TO_PLAY));
    document.getElementById("btn-settings").addEventListener("click", () => setState(GAME_STATES.SETTINGS));

    const hintBtn = document.getElementById("btn-hint");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        const level = LEVELS[gameState.currentLevelIndex];
        if (level && level.hints && level.hints.length > 0) {
          const hint = level.hints[gameState.hintIndex % level.hints.length];
          gameState.hintIndex++;
          showBonusNotification(`HINT: ${hint}`);
        }
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });
    }
    document.getElementById("btn-pause").addEventListener("click", () => setState(GAME_STATES.PAUSED));
    if (autoPlayBtn) {
      autoPlayBtn.addEventListener("click", () => {
        gameState.autoPlay = !gameState.autoPlay;
        autoPlayBtn.textContent = `AUTO: ${gameState.autoPlay ? "ON" : "OFF"}`;
        autoPlayBtn.classList.toggle("btn-auto-on", gameState.autoPlay);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });
    }
    document.getElementById("btn-resume").addEventListener("click", () => setState(GAME_STATES.GAME));
    document.getElementById("btn-restart").addEventListener("click", () => {
      loadLevel(gameState.currentLevelIndex);
      setState(GAME_STATES.GAME);
    });
    document.getElementById("btn-pause-menu").addEventListener("click", () => setState(GAME_STATES.MENU));
    document.getElementById("btn-gameover-restart").addEventListener("click", () => {
      loadLevel(gameState.currentLevelIndex);
      setState(GAME_STATES.GAME);
    });
    document.getElementById("btn-gameover-menu").addEventListener("click", () => setState(GAME_STATES.MENU));
    document.getElementById("btn-next-level").addEventListener("click", () => {
      const nextIdx = gameState.currentLevelIndex + 1;
      if (nextIdx < LEVELS.length && gameState.unlockedLevelIndex >= nextIdx) {
        showLevelTutorial(nextIdx);
      }
    });
    document.getElementById("btn-win-levels").addEventListener("click", () => setState(GAME_STATES.LEVEL_SELECT));
    document.getElementById("btn-win-menu").addEventListener("click", () => setState(GAME_STATES.MENU));

    document.querySelectorAll(".btn-back").forEach((btn) => {
      btn.addEventListener("click", () => setState(GAME_STATES.MENU));
    });
  }

  function triggerSporeFailure(sporeId) {
    if (gameState.currentState !== GAME_STATES.GAME) return;
    gameState.triggeredSporeId = sporeId;
    gameState.hazardFlash = 1;
    AudioManager.playEffect("spore");
    AudioManager.playEffect("gameover");
    if (gameOverReasonEl) {
      gameOverReasonEl.textContent = "Current entered a dangerous spore dead end.";
    }
    if (gameOverScoreEl) {
      gameOverScoreEl.innerHTML = `Final Score: <strong>${gameState.score}</strong>`;
    }
    setState(GAME_STATES.GAME_OVER);
  }

  function triggerTimeExpiredFailure() {
    if (gameState.currentState !== GAME_STATES.GAME) return;
    AudioManager.playEffect("gameover");
    if (gameOverReasonEl) {
      gameOverReasonEl.textContent = "Time expired before both chutes were filled.";
    }
    if (gameOverScoreEl) {
      gameOverScoreEl.innerHTML = `Final Score: <strong>${gameState.score}</strong>`;
    }
    setState(GAME_STATES.GAME_OVER);
  }

  function updateCurrentParticles(dt) {
    const connections = gameState.network.connections;
    const startConnIndex = connections.findIndex((c) => c.active && c.from === "start");
    if (startConnIndex < 0) return;

    for (let i = 0; i < gameState.currentParticles.length; i++) {
      const p = gameState.currentParticles[i];
      const currentConn = connections[p.connIndex];

      if (!currentConn || !currentConn.active) {
        p.connIndex = startConnIndex;
        p.t = 0;
        continue;
      }

      p.t += p.speed * dt;
      if (p.t >= 1) {
        const targetNode = gameState.network.nodes.find((n) => n.id === currentConn.to);
        if (targetNode && targetNode.type === NODE_TYPES.SPORE) {
          p.t = 1;
          triggerSporeFailure(targetNode.id);
          return;
        }

        p.t %= 1;
        const nextIndex = connections.findIndex(
          (c) => c.active && c.from === currentConn.to
        );
        p.connIndex = nextIndex >= 0 ? nextIndex : startConnIndex;
      }
    }
  }

  function showBonusNotification(text) {
    if (!bonusEl) return;
    bonusEl.textContent = text;
    bonusEl.classList.add("visible");
    gameState.bonusTimer = 2.0;
  }

  function getPerformanceRating(timeRemaining) {
    if (timeRemaining >= 35) return "EXCELLENT";
    if (timeRemaining >= 20) return "GREAT";
    return "GOOD";
  }

  function updateTimedGates(network, dt) {
    let changed = false;
    for (const node of network.nodes) {
      if (node.type === NODE_TYPES.TIMED_GATE) {
        node.gateTimer = (node.gateTimer + dt) % node.gatePeriod;
        const nextOpen = node.gateTimer < node.gatePeriod * 0.5;
        if (nextOpen !== node.isOpen) {
          node.isOpen = nextOpen;
          changed = true;
        }
      }
    }
    if (changed) {
      updateCurrentRouting(network);
    }
  }

  function updateOutputSupply(network, dt) {
    if (gameState.currentState !== GAME_STATES.GAME) return;

    const exits = network.nodes.filter((n) => n.type === NODE_TYPES.EXIT);
    for (const node of exits) {
      if (node.energized && node.supply < node.targetSupply) {
        node.supply = Math.min(node.targetSupply, node.supply + SUPPLY_RATE * dt);
      }

      const wholeSupply = Math.floor(node.supply);
      const prevAwarded = node.awardedSupply || 0;
      if (wholeSupply > prevAwarded) {
        gameState.score += (wholeSupply - prevAwarded) * 10;
        node.awardedSupply = wholeSupply;
        AudioManager.playEffect("supply");
      }

      if (node.supply >= node.targetSupply && !node.fullBonusAwarded) {
        node.fullBonusAwarded = true;
        gameState.score += 250;
        showBonusNotification(`+250 ${node.label} FULL!`);
        AudioManager.playEffect("chuteFull");
      }
    }

    if (scoreEl) {
      scoreEl.textContent = `SCORE: ${gameState.score}`;
    }
    if (chutesEl && exits.length >= 2) {
      const aPct = Math.round(exits[0].supply);
      const bPct = Math.round(exits[1].supply);
      chutesEl.textContent = `A: ${aPct}% | B: ${bPct}%`;
    }

    if (exits.length > 0 && exits.every((n) => n.supply >= n.targetSupply)) {
      const timeBonus = Math.ceil(gameState.timeRemaining) * 15;
      const completionBonus = 500;
      gameState.score += completionBonus + timeBonus;
      if (scoreEl) {
        scoreEl.textContent = `SCORE: ${gameState.score}`;
      }

      const idx = gameState.currentLevelIndex;
      const levelProg = gameState.progress.levels[idx];
      let isNewBest = false;
      if (levelProg) {
        levelProg.completed = true;
        if (gameState.score > levelProg.bestScore) {
          levelProg.bestScore = gameState.score;
          isNewBest = true;
        }
      }

      if (idx < LEVELS.length - 1) {
        gameState.unlockedLevelIndex = Math.max(gameState.unlockedLevelIndex, idx + 1);
        gameState.progress.unlockedLevelIndex = gameState.unlockedLevelIndex;
        renderLevelSelect();
        if (winTitleEl) winTitleEl.textContent = `LEVEL ${idx + 1} COMPLETE`;
        if (winMessageEl) winMessageEl.textContent = `${LEVELS[idx].title} — Both output chutes are at 100%!`;
        if (nextLevelBtn) nextLevelBtn.style.display = "inline-block";
      } else {
        if (winTitleEl) winTitleEl.textContent = `LEVEL ${idx + 1} COMPLETE`;
        if (winMessageEl) winMessageEl.textContent = `${LEVELS[idx].title} — Both output chutes are at 100%!`;
        if (nextLevelBtn) nextLevelBtn.style.display = "none";
      }

      saveProgress();

      const rating = getPerformanceRating(gameState.timeRemaining);
      if (winStatsEl) {
        const bestScoreVal = levelProg ? levelProg.bestScore : gameState.score;
        winStatsEl.innerHTML = `
          <div>Final Score: <strong>${gameState.score}</strong>${isNewBest ? ' <span class="hud-pill">NEW BEST!</span>' : ""}</div>
          <div>Best Score: <strong>${bestScoreVal}</strong></div>
          <div>Time Remaining: <strong>${formatTime(Math.ceil(gameState.timeRemaining))}</strong> (+${timeBonus} bonus)</div>
          <div>Chute A: <strong>100%</strong> | Chute B: <strong>100%</strong></div>
          <div>Rating: <strong>${rating}</strong></div>
        `;
      }
      AudioManager.playEffect("win");
      setState(GAME_STATES.WIN);
      return;
    }

    if (tutorialEl && exits.length >= 2) {
      const [chuteA, chuteB] = exits;
      if (chuteA.supply >= chuteA.targetSupply && chuteB.supply < chuteB.targetSupply) {
        tutorialEl.textContent = "CHUTE A is full! Flip the central junction to route current to CHUTE B";
      } else if (chuteB.supply >= chuteB.targetSupply && chuteA.supply < chuteA.targetSupply) {
        tutorialEl.textContent = "CHUTE B is full! Flip the central junction to route current to CHUTE A";
      } else {
        tutorialEl.textContent = "Click a junction or press SPACE to flip — avoid purple spores";
      }
    }
  }

  function update(dt) {
    gameState.time += dt;

    if (gameState.hazardFlash > 0) {
      gameState.hazardFlash = Math.max(0, gameState.hazardFlash - dt * 2.5);
    }

    if (gameState.currentState === GAME_STATES.TUTORIAL) {
      gameState.tutorialTime += dt;
    }

    if (gameState.currentState === GAME_STATES.GAME) {
      gameState.timeRemaining = Math.max(0, gameState.timeRemaining - dt);
      if (timerEl) {
        timerEl.textContent = formatTime(Math.ceil(gameState.timeRemaining));
      }
      if (gameState.timeRemaining <= 0) {
        triggerTimeExpiredFailure();
        return;
      }

      const brushFollow = Math.min(1, dt * 14);
      gameState.brush.x += (gameState.brush.targetX - gameState.brush.x) * brushFollow;
      gameState.brush.y += (gameState.brush.targetY - gameState.brush.y) * brushFollow;

      for (const junction of getJunctionNodes(gameState.network)) {
        if (junction.flipPulse > 0) {
          junction.flipPulse = Math.max(0, junction.flipPulse - dt * 3.5);
        }
      }

      updateCurrentParticles(dt);
      updateTimedGates(gameState.network, dt);
      updateOutputSupply(gameState.network, dt);

      if (gameState.autoPlay) {
        const exits = gameState.network.nodes.filter((n) => n.type === NODE_TYPES.EXIT);
        const junctions = getJunctionNodes(gameState.network);
        const j1 = junctions[0];
        if (j1 && exits.length >= 2) {
          const [chuteA, chuteB] = exits;
          if (chuteA.supply < chuteA.targetSupply && j1.state !== JUNCTION_STATES.NORMAL) {
            moveBrushToJunction(0);
            activateJunction(0);
          } else if (chuteA.supply >= chuteA.targetSupply && chuteB.supply < chuteB.targetSupply && j1.state !== JUNCTION_STATES.FLIPPED) {
            moveBrushToJunction(0);
            activateJunction(0);
          }
        }
      }

      const rotor = gameState.rotor;
      rotor.angle = (rotor.angle + rotor.speed * dt) % (Math.PI * 2);
      rotor.orientationAngle +=
        (rotor.targetOrientationAngle - rotor.orientationAngle) * Math.min(1, dt * 10);
      if (rotor.pulse > 0) {
        rotor.pulse = Math.max(0, rotor.pulse - dt * 3.5);
      }

      if (gameState.bonusTimer > 0) {
        gameState.bonusTimer = Math.max(0, gameState.bonusTimer - dt);
        if (gameState.bonusTimer === 0 && bonusEl) {
          bonusEl.classList.remove("visible");
        }
      }
    }

    for (const p of gameState.particles) {
      p.y -= p.speedY * dt;
      p.x += p.driftX * dt;

      if (p.y < -10) {
        p.y = CANVAS_HEIGHT + 10;
        p.x = Math.random() * CANVAS_WIDTH;
      }
      if (p.x < -10) p.x = CANVAS_WIDTH + 10;
      if (p.x > CANVAS_WIDTH + 10) p.x = -10;
    }
  }

  function render() {
    Renderer.render(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, gameState);
    if (gameState.currentState === GAME_STATES.TUTORIAL) {
      renderTutorialPreview();
    }
  }

  let lastTimestamp = 0;
  let loopStarted = false;

  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function startLoop() {
    if (loopStarted) return;
    loopStarted = true;
    requestAnimationFrame(gameLoop);
  }

  function init() {
    AudioManager.init();
    gameState.particles = createParticles();
    updateCurrentRouting(gameState.network);
    syncRotorToJunction(gameState.network);
    gameState.rotor.angle = 0;
    gameState.rotor.orientationAngle = gameState.rotor.targetOrientationAngle;
    gameState.rotor.pulse = 0;
    setupAudioSettings();
    setupNavigation();
    setupInput();
    setState(GAME_STATES.MENU);
    startLoop();
  }

  init();
})();
