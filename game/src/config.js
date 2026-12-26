// World geometry, palette, landmarks, signs, and tuning constants for The Unhelpful Explorer.

export const WORLD = {
  width: 2400,
  height: 1500,
};

export const STEP = 1 / 60;

export const PLAYER = {
  radius: 16,
  speed: 245,
  startX: 350,
  startY: 740,
};

export const PALETTE = {
  bg: '#161b26',
  grassBase: '#314942',
  grassPatch: '#3a564c',
  grassMeadow: '#405f4f',
  grassGrove: '#293e3e',
  grassHollow: '#3d4f3f',
  pathDirt: '#8c7456',
  pathEdge: '#66533d',
  cobble: '#8b8e99',
  cobbleDark: '#5b5e6b',
  water: '#2b586d',
  waterShallow: '#3c778b',
  stone: '#666b78',
  stoneTop: '#858a99',
  stoneDark: '#414552',
  moss: '#4e6f56',
  wood: '#6b472f',
  woodLight: '#916341',
  amber: '#f4c16a',
  amberGlow: 'rgba(244, 193, 106, 0.34)',
  teal: '#74d1c2',
  cloak: '#cf6b4d',
  cloakShade: '#944530',
  scarf: '#f3d28e',
  ink: '#f4efe6',
};

export const ZONES = [
  {
    id: 'meadow',
    label: 'Zone 1 of 3',
    title: 'Backward Meadow',
    task: 'Cross the meadow arch to the east.',
    honestTask: 'The meadow sign tells the truth now.',
    bounds: { x: 0, y: 0, w: 840, h: 1500 },
  },
  {
    id: 'castle',
    label: 'Zone 2 of 3',
    title: 'Shy Castle Ridge',
    task: 'Reach the castle drawbridge on the ridge.',
    honestTask: 'The castle lets you walk right up now.',
    bounds: { x: 840, y: 0, w: 960, h: 740 },
  },
  {
    id: 'grove',
    label: 'Zone 3 of 3',
    title: 'Chime Grove',
    task: 'Follow the chimes through the dead-end wall.',
    honestTask: 'The secret arch glows open into the Hollow.',
    bounds: { x: 840, y: 740, w: 1020, h: 760 },
  },
  {
    id: 'hollow',
    label: 'Sanctuary',
    title: 'The Quiet Hollow',
    task: 'Step toward the campfire.',
    honestTask: 'Rest by the fire, or wander anywhere.',
    bounds: { x: 1860, y: 0, w: 540, h: 1500 },
  },
];

// Main winding roads linking every landmark in a navigable loop.
export const PATHS = [
  {
    kind: 'dirt',
    width: 68,
    points: [
      [190, 740],
      [420, 740],
      [620, 740],
      [810, 740],
    ],
  },
  {
    kind: 'cobble',
    width: 58,
    points: [
      [810, 740],
      [960, 620],
      [1130, 565],
      [1260, 540],
      [1260, 390],
    ],
  },
  {
    kind: 'dirt',
    width: 56,
    points: [
      [810, 740],
      [935, 815],
      [1080, 915],
      [1220, 980],
      [1440, 1055],
      [1645, 1030],
      [1825, 1005],
    ],
  },
  {
    kind: 'cobble',
    width: 50,
    points: [
      [1260, 540],
      [1410, 645],
      [1435, 845],
      [1440, 1055],
    ],
  },
  {
    kind: 'dirt',
    width: 54,
    points: [
      [1860, 1005],
      [2060, 1005],
    ],
  },
];

export const POND = {
  x: 1090,
  y: 1210,
  rx: 138,
  ry: 78,
};

export const SIGNS = [
  {
    id: 'controls',
    x: 455,
    y: 672,
    text: 'Press D to move right',
    honestText: 'Press D to move right (for real)',
    subtext: 'definitely not backwards',
    arrow: 1,
  },
  {
    id: 'castle',
    x: 1020,
    y: 525,
    text: 'Castle ahead.',
    honestText: 'Castle welcomes visitors.',
    subtext: 'don\u2019t stare straight at it',
    arrow: 1,
  },
  {
    id: 'wall',
    x: 1728,
    y: 942,
    text: 'Dead end.',
    honestText: 'Secret passage ahead',
    subtext: 'nothing behind this wall',
    arrow: 1,
  },
];

export const CASTLE = {
  homeX: 1270,
  homeY: 290,
  minX: 1010,
  maxX: 1580,
  minY: 185,
  maxY: 425,
  width: 156,
  height: 112,
  fleeRadius: 340,
  fleeSpeed: 195,
  catchDist: 102,
};

export const CHIMES = [
  { id: 0, x: 1220, y: 952, note: 523.25 }, // C5
  { id: 1, x: 1440, y: 1022, note: 587.33 }, // D5
  { id: 2, x: 1645, y: 996, note: 659.25 }, // E5
  { id: 3, x: 1796, y: 970, note: 783.99 }, // G5
];

// The vertical stone wall separating Chime Grove from the Quiet Hollow.
// Only the disguised arch segment (hiddenTop..hiddenBottom) allows passage.
export const GROVE_WALL = {
  x: 1858,
  thickness: 34,
  top: 0,
  bottom: 1500,
  hiddenTop: 956,
  hiddenBottom: 1064,
};

export const THRESHOLD_ARCH = {
  x: 806,
  y: 740,
  halfSpan: 68,
};

export const CAMPFIRE = {
  x: 2090,
  y: 1005,
  triggerRadius: 96,
};

// Solid world obstacles (fences, boulders, north border cliff).
export const OBSTACLES = [
  // Western fence posts around starting meadow
  { x: 0, y: 0, w: 46, h: WORLD.height },
  { x: 0, y: 0, w: WORLD.width, h: 46 },
  { x: 0, y: WORLD.height - 46, w: WORLD.width, h: 46 },
  { x: WORLD.width - 46, y: 0, w: 46, h: WORLD.height },
  // Meadow boundary walls framing the Threshold Arch
  { x: 788, y: 46, w: 34, h: 618 },
  { x: 788, y: 816, w: 34, h: 638 },
  // Grove cliff wall (gap is handled explicitly in world.js collision)
  { x: GROVE_WALL.x - GROVE_WALL.thickness / 2, y: GROVE_WALL.top, w: GROVE_WALL.thickness, h: GROVE_WALL.hiddenTop },
  {
    x: GROVE_WALL.x - GROVE_WALL.thickness / 2,
    y: GROVE_WALL.hiddenBottom,
    w: GROVE_WALL.thickness,
    h: GROVE_WALL.bottom - GROVE_WALL.hiddenBottom,
  },
  // Decorative ridge boulders (keep roads clear)
  { x: 920, y: 200, w: 68, h: 48 },
  { x: 1620, y: 520, w: 74, h: 52 },
  { x: 1120, y: 742, w: 62, h: 42 },
  { x: 540, y: 1020, w: 76, h: 52 },
  { x: 240, y: 390, w: 72, h: 48 },
];

export const TREES = [
  // Backward Meadow pines
  [120, 210, 34], [240, 170, 38], [390, 230, 32], [560, 180, 40], [680, 260, 35],
  [145, 510, 32], [315, 540, 29], [595, 545, 34], [690, 470, 30],
  [135, 920, 38], [265, 965, 33], [415, 935, 30], [665, 960, 36],
  [185, 1180, 42], [360, 1210, 35], [530, 1265, 38], [690, 1215, 32],
  // Castle Ridge framing pines
  [905, 120, 34], [1075, 112, 32], [1480, 115, 36], [1680, 140, 40],
  [1745, 295, 35], [1725, 465, 34], [910, 365, 30], [1565, 650, 33],
  [1095, 665, 28],
  // Chime Grove dense dusk pines
  [915, 985, 34], [945, 1135, 36], [960, 1345, 40], [1165, 1375, 34],
  [1345, 1275, 38], [1510, 1255, 35], [1655, 1295, 39], [1765, 1215, 34],
  [1560, 770, 36], [1710, 745, 40], [1775, 835, 33], [1310, 825, 32],
  // Quiet Hollow sanctuary ring
  [1960, 760, 38], [2120, 735, 42], [2275, 815, 36],
  [2285, 1020, 40], [2245, 1210, 38], [2085, 1260, 36],
  [1955, 1215, 34], [2025, 520, 42], [2200, 360, 40], [2030, 260, 36],
];

export const FLOWERS = [
  [280, 690], [312, 795], [510, 798], [568, 690], [678, 796],
  [945, 580], [1165, 495], [1395, 470], [1485, 330], [1120, 365],
  [1175, 1015], [1365, 1095], [1545, 992], [1715, 1068], [1815, 1042],
  [1892, 988], [1906, 1030], [1970, 965], [2025, 1065], [2160, 955], [2180, 1075],
];

export const LANTERNS = [
  [795, 675], [795, 805],
  [1190, 430], [1350, 430],
  [1925, 945], [1925, 1065],
  [2020, 950], [2160, 950], [2090, 1085],
];

export const WHISPERS = {
  start: 'Huh. You pressed start. Most people don\u2019t.',
  wrongWay: 'Wait. Press D to move right... right?',
  struggleHint: 'Still stuck? Maybe try pressing A instead of D.',
  firstA: 'Oh. You noticed.',
  archSolved: 'Fine. Go ahead. Nothing good up there anyway.',
  castleFlee: 'Oh! Uh. The castle slipped. Weird bug.',
  castlePeek: 'Stop looking right at it. It\u2019s shy.',
  castleCaught: 'Nobody ever just... backed up toward it before.',
  chimeIntro: 'Follow the chimes. Lovely little dead end ahead.',
  chimeWall: 'Yep. Total dead end. Definitely solid stone.',
  wallPassed: '...You walked straight through it.',
  hollowEnter: 'Oh. That\u2019s my campfire. You can sit, I guess.',
  stay: 'Really? Okay. I\u2019ll fix the signs. The stars are nice tonight.',
};
