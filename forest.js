// LEVEL 1 — THE FORGOTTEN FOREST
// Pure data. Geometry is logical pixels; spawn/checkpoint coordinates are feet positions.

const bridgeY = 822;
const bridgeSegs = [4260, 4560, 4860, 5160];

export const forestLevel = {
  id: 1,
  slug: 'forest',
  number: 1,
  title: 'The Forgotten Forest',
  chapter: 'Chapter One',
  theme: 'forest',
  blurb: 'An unfinished forest, a broken crossing, and a door drawn into the mountain.',
  story: [
    'You wake beneath a tree that was never quite finished.',
    'The edges of the world are going blank. Somewhere beyond the river, a doorway waits in the mountain.',
  ],
  width: 8200,
  height: 1040,
  deathY: 1090,
  spawn: { x: 150, y: 820 },
  cameraIntro: { x: 0, start: 0.35, end: 0.75 },
  objectives: [
    { text: 'Restore the broken bough and cross the hollow', done: { restored: 'l1_root_bridge' } },
    { text: 'Rebuild the four spans of the Broken Crossing', done: { restoredAll: ['l1_bridge_1', 'l1_bridge_2', 'l1_bridge_3', 'l1_bridge_4'] } },
    { text: 'Climb the steps to the mountain doorway', done: { x: 7680, minY: 600 } },
  ],
  music: 'forest',

  platforms: [
    { id: 'g1', x: 0, y: 820, w: 520, h: 220, art: 'earth' },
    { id: 'g2', x: 610, y: 820, w: 570, h: 220, art: 'earth' },
    { id: 'g3', x: 1560, y: 820, w: 600, h: 220, art: 'earth' },
    { id: 'r1', x: 2200, y: 760, w: 120, h: 22, art: 'root' },
    { id: 'r2', x: 2380, y: 700, w: 130, h: 22, art: 'root' },
    { id: 'r3', x: 2560, y: 630, w: 150, h: 22, art: 'root' },
    { id: 'hollow_floor', x: 2120, y: 960, w: 630, h: 80, art: 'cave' },
    { id: 'cliff', x: 2740, y: 600, w: 540, h: 440, art: 'earth' },
    { id: 'd1', x: 3320, y: 660, w: 130, h: 24, art: 'root' },
    { id: 'd2', x: 3510, y: 720, w: 140, h: 24, art: 'root' },
    { id: 'd3', x: 3700, y: 780, w: 150, h: 24, art: 'root' },
    { id: 'g4', x: 3900, y: 820, w: 360, h: 220, art: 'earth' },
    { id: 'g5', x: 5460, y: 820, w: 600, h: 220, art: 'earth' },
    { id: 's1', x: 6110, y: 760, w: 140, h: 24, art: 'root' },
    { id: 's2', x: 6300, y: 700, w: 150, h: 24, art: 'root' },
    { id: 'g6', x: 6500, y: 660, w: 600, h: 380, art: 'earth' },
    { id: 'sh1', x: 6550, y: 540, w: 130, h: 22, art: 'root' },
    { id: 'sh2', x: 6730, y: 460, w: 140, h: 22, art: 'root' },
    { id: 's3', x: 7150, y: 620, w: 120, h: 24, art: 'root' },
    { id: 's4', x: 7320, y: 580, w: 130, h: 24, art: 'root' },
    { id: 'g7', x: 7500, y: 560, w: 700, h: 480, art: 'earth' },
    // Canopy route to the hidden Pencil Grove
    { id: 'cp1', x: 872, y: 520, w: 180, h: 22, art: 'root' },
    { id: 'cp2', x: 1120, y: 470, w: 130, h: 22, art: 'root' },
  ],

  movingPlatforms: [],
  conditionalPlatforms: [],
  revealPlatforms: [],

  climbables: [
    { id: 'l1_vine_canopy', x: 820, y: 514, w: 28, h: 306, art: 'vine' },
    { id: 'l1_root_ladder', x: 2710, y: 594, w: 28, h: 366, art: 'root' },
  ],

  water: [
    { x: 4260, y: 960, w: 1200, h: 80, id: 'river' },
  ],

  checkpoints: [
    { id: 'l1_cp1', x: 1730, y: 820, name: 'Forest Edge' },
    { id: 'l1_cp2', x: 2840, y: 600, name: 'Ranger’s Rest' },
    { id: 'l1_cp3', x: 5590, y: 820, name: 'Far Bank' },
  ],

  restorables: [
    {
      id: 'l1_root_bridge', name: 'Broken Bough', kind: 'bridge', group: 'bough',
      x: 1220, y: 822, w: 320, h: 24, cost: 2, clip: 'right',
      rects: [{ x: 1220, y: 822, w: 320, h: 24 }],
      blurb: 'A fallen branch, half erased.',
    },
    {
      id: 'l1_bridge_1', name: 'River Span I', kind: 'ropebridge', group: 'great_bridge',
      x: bridgeSegs[0], y: bridgeY, w: 300, h: 24, cost: 3, clip: 'right',
      rects: [{ x: bridgeSegs[0], y: bridgeY, w: 300, h: 24 }],
      blurb: 'The first span, nearest the bank.',
    },
    {
      id: 'l1_bridge_2', name: 'River Span II', kind: 'ropebridge', group: 'great_bridge',
      x: bridgeSegs[1], y: bridgeY, w: 300, h: 24, cost: 3, clip: 'right',
      requiresRestored: ['l1_bridge_1'],
      rects: [{ x: bridgeSegs[1], y: bridgeY, w: 300, h: 24 }],
      blurb: 'A span reaching over the grey water.',
    },
    {
      id: 'l1_bridge_3', name: 'River Span III', kind: 'ropebridge', group: 'great_bridge',
      x: bridgeSegs[2], y: bridgeY, w: 300, h: 24, cost: 3, clip: 'right',
      requiresRestored: ['l1_bridge_2'],
      rects: [{ x: bridgeSegs[2], y: bridgeY, w: 300, h: 24 }],
      blurb: 'The far half of the old crossing.',
    },
    {
      id: 'l1_bridge_4', name: 'River Span IV', kind: 'ropebridge', group: 'great_bridge',
      x: bridgeSegs[3], y: bridgeY, w: 300, h: 24, cost: 3, clip: 'right',
      requiresRestored: ['l1_bridge_3'],
      rects: [{ x: bridgeSegs[3], y: bridgeY, w: 300, h: 24 }],
      blurb: 'The last span to the far bank.',
    },
  ],

  puzzles: [],

  puzzleGoals: [
    { id: 'l1_p_roots', name: 'The Stepping Roots', type: 'reach', rect: { x: 2760, y: 0, w: 980, h: 700 } },
    { id: 'l1_p_bridge', name: 'The Broken Crossing', type: 'allRestored', ids: ['l1_bridge_1', 'l1_bridge_2', 'l1_bridge_3', 'l1_bridge_4'], toast: 'The old crossing is whole again.' },
    { id: 'l1_p_gate', name: 'The Mountain Door', type: 'finale', toast: 'The doorway remembers its opening.' },
  ],

  graphite: [
    { id: 'l1_g01', x: 250, y: 762 }, { id: 'l1_g02', x: 390, y: 698 }, { id: 'l1_g03', x: 660, y: 762 },
    { id: 'l1_g04', x: 790, y: 698 }, { id: 'l1_g05', x: 955, y: 762 }, { id: 'l1_g06', x: 1085, y: 698 },
    { id: 'l1_g07', x: 1620, y: 762 }, { id: 'l1_g08', x: 2020, y: 762 },
    { id: 'l1_g09', x: 944, y: 462 }, { id: 'l1_g10', x: 1158, y: 412 },
    { id: 'l1_g11', x: 2258, y: 700 }, { id: 'l1_g12', x: 2444, y: 640 }, { id: 'l1_g13', x: 2636, y: 570 },
    { id: 'l1_g14', x: 2310, y: 902 }, { id: 'l1_g15', x: 2570, y: 842 },
    { id: 'l1_g16', x: 2910, y: 542 }, { id: 'l1_g17', x: 3170, y: 542 },
    { id: 'l1_g18', x: 3385, y: 602 }, { id: 'l1_g19', x: 3578, y: 662 }, { id: 'l1_g20', x: 3772, y: 722 },
    { id: 'l1_g21', x: 3975, y: 762 }, { id: 'l1_g22', x: 4145, y: 700 },
    { id: 'l1_g23', x: 4390, y: 752 }, { id: 'l1_g24', x: 4695, y: 690 }, { id: 'l1_g25', x: 5000, y: 752 }, { id: 'l1_g26', x: 5300, y: 690 },
    { id: 'l1_g27', x: 5650, y: 762 }, { id: 'l1_g28', x: 5860, y: 700 },
    { id: 'l1_g29', x: 6175, y: 702 }, { id: 'l1_g30', x: 6372, y: 642 }, { id: 'l1_g31', x: 6620, y: 602 }, { id: 'l1_g32', x: 6990, y: 602 },
    { id: 'l1_g33', x: 6608, y: 484 }, { id: 'l1_g34', x: 6748, y: 404 },
    { id: 'l1_g35', x: 7208, y: 562 }, { id: 'l1_g36', x: 7382, y: 522 }, { id: 'l1_g37', x: 7630, y: 502 }, { id: 'l1_g38', x: 8010, y: 502 },
  ],

  memoryFragments: [
    {
      id: 'l1_m1', x: 2490, y: 902, title: 'First Pencil', art: 'first-line',
      text: 'I remember the first line. It trembled, then became a root. The artist laughed and called it a beginning.',
    },
    {
      id: 'l1_m2', x: 1182, y: 408, title: 'The Pencil Grove', art: 'grove',
      text: 'There was a child who visited the sketchbook every evening. The artist drew a tree for them, one leaf at a time, so they would never feel small.',
    },
    {
      id: 'l1_m3', x: 6856, y: 402, title: 'The Shrine of Tomorrow', art: 'shrine',
      text: 'The artist wrote: “I will finish this world tomorrow.” Tomorrow kept moving, the way horizons do.',
    },
  ],

  secrets: [
    { id: 'l1_s_roots', name: 'Root Hollow', desc: 'A quiet hollow beneath the roots.', rect: { x: 2100, y: 850, w: 660, h: 200 } },
    { id: 'l1_s_grove', name: 'The Pencil Grove', desc: 'A hidden perch in the old canopy.', rect: { x: 860, y: 424, w: 340, h: 155 } },
    { id: 'l1_s_shrine', name: 'Shrine of First Lines', desc: 'A small altar above the mountain path.', rect: { x: 6535, y: 326, w: 440, h: 252 } },
  ],

  tips: [
    { id: 't_move', x1: 0, x2: 520, y1: 650, text: 'Move with A / D or ← / →. Jump with Space, W or ↑ — hold for a higher jump.' },
    { id: 't_first_restore', x1: 610, x2: 1210, y1: 700, untilRestored: 'l1_root_bridge', text: 'Blank outlines are unfinished drawings. Gather graphite, stand close and press E to restore them.' },
    { id: 't_climb', x1: 610, x2: 1180, y1: 700, untilFlag: 'l1_t_climb', text: 'An old vine hangs beside the canopy. Walk into it and hold W / ↑ to climb.' },
    { id: 't_checkpoint', x1: 1560, x2: 2160, y1: 700, text: 'Touch the paper flag to save. Checkpoints restore your graphite, memories and progress.' },
    { id: 't_roots', x1: 2140, x2: 2740, y1: 640, y2: 850, untilFlag: 'l1_t_roots', text: 'Leap across the floating roots. If you slip, Root Hollow waits below.' },
    { id: 't_hollow', x1: 2130, x2: 2750, y1: 860, text: 'Root Hollow. Climb the hanging root on the right to return to the cliff.' },
    { id: 't_bridge', x1: 4040, x2: 5440, y1: 700, untilDoneGoal: 'l1_p_bridge', text: 'The Broken Crossing needs four spans. Restore each span from the one before it.' },
    { id: 't_shrine', x1: 6500, x2: 7100, y1: 560, y2: 720, untilFlag: 'l1_t_shrine', text: 'The higher roots look climbable. Some memories hide above the path.' },
  ],

  chalk: [
    { x: 448, y: 698, text: 'begin here', size: 20, rot: -0.06 },
    { x: 780, y: 612, text: 'look up', size: 18, rot: -0.08 },
    { x: 3330, y: 596, text: 'the river took the bridge', size: 19, rot: -0.04 },
    { x: 6610, y: 752, text: 'first lines', size: 19, rot: -0.05 },
    { x: 7700, y: 496, text: 'every line remembers', size: 22, rot: -0.03 },
  ],

  decor: [
    // Great trees & forest layers (all behind the play surface)
    { type: 'giantTree', x: 300, y: 820, size: 660, seed: 11 },
    { type: 'giantTree', x: 760, y: 820, size: 600, seed: 23, lean: 0.04 },
    { type: 'tree', x: 80, y: 820, size: 330, seed: 31 },
    { type: 'ghostTree', x: 470, y: 820, size: 390, seed: 47 },
    { type: 'pine', x: 160, y: 820, size: 250, seed: 5 },
    { type: 'pine', x: 1130, y: 820, size: 310, seed: 9 },
    { type: 'pine', x: 1350, y: 820, size: 260, seed: 12 },
    { type: 'ghostPine', x: 1460, y: 820, size: 300, seed: 18 },
    { type: 'bush', x: 560, y: 820, size: 90, seed: 3 },
    { type: 'flowers', x: 310, y: 820, count: 7, seed: 4 },
    { type: 'flowers', x: 690, y: 820, count: 5, seed: 6 },
    { type: 'fallenLog', x: 940, y: 820, w: 150, seed: 8 },
    { type: 'cabin', x: 1950, y: 820, w: 180, h: 185, seed: 14 },
    { type: 'tree', x: 1620, y: 820, size: 380, seed: 33 },
    { type: 'bush', x: 1820, y: 820, size: 75, seed: 7 },
    { type: 'flowers', x: 1660, y: 820, count: 8, seed: 10 },
    { type: 'pine', x: 1860, y: 820, size: 270, seed: 17 },
    { type: 'tree', x: 2130, y: 1040, size: 300, seed: 39 },
    { type: 'caveBackdrop', x: 2120, y: 960, w: 640, h: 210, seed: 2 },
    { type: 'rootTangle', x: 2640, y: 960, w: 120, h: 170, seed: 6 },
    { type: 'tree', x: 2900, y: 600, size: 380, seed: 41 },
    { type: 'tree', x: 3140, y: 600, size: 320, seed: 43 },
    { type: 'bush', x: 3000, y: 600, size: 100, seed: 9 },
    { type: 'flowers', x: 3200, y: 600, count: 7, seed: 15 },
    { type: 'ghostTree', x: 3000, y: 600, size: 290, seed: 51, offsetX: 0 },
    { type: 'pine', x: 3450, y: 720, size: 260, seed: 21 },
    { type: 'pine', x: 3650, y: 780, size: 290, seed: 24 },
    { type: 'pine', x: 3850, y: 820, size: 280, seed: 27 },
    { type: 'reeds', x: 3950, y: 820, count: 9, seed: 2 },
    { type: 'tree', x: 4050, y: 820, size: 360, seed: 45 },
    { type: 'reeds', x: 4210, y: 820, count: 10, seed: 4 },
    { type: 'tree', x: 5640, y: 820, size: 330, seed: 48 },
    { type: 'pine', x: 5900, y: 820, size: 290, seed: 30 },
    { type: 'reeds', x: 5520, y: 820, count: 7, seed: 8 },
    { type: 'flowers', x: 5750, y: 820, count: 8, seed: 14 },
    { type: 'pine', x: 6220, y: 760, size: 230, seed: 35 },
    { type: 'pine', x: 6440, y: 700, size: 250, seed: 37 },
    { type: 'tree', x: 6730, y: 660, size: 300, seed: 52 },
    { type: 'bush', x: 6910, y: 660, size: 85, seed: 12 },
    { type: 'flowers', x: 6960, y: 660, count: 9, seed: 16 },
    { type: 'pine', x: 7260, y: 620, size: 240, seed: 38 },
    { type: 'pine', x: 7440, y: 580, size: 250, seed: 40 },
    { type: 'tree', x: 7580, y: 560, size: 320, seed: 55 },
    { type: 'flowers', x: 8150, y: 560, count: 8, seed: 18 },
    { type: 'mountain', x: 7920, y: 1080, w: 1500, h: 960, seed: 50 },
    { type: 'ghostTree', x: 8060, y: 560, size: 340, seed: 60 },
    // Giant tree detail in canopy area
    { type: 'canopyBranch', x: 852, y: 534, w: 480, h: 40, seed: 71 },
  ],

  finale: {
    type: 'door',
    x: 7770, y: 560, triggerX: 7725, doorW: 220, doorH: 390,
    title: 'The Mountain Door',
    line: 'The mountain opens like a turning page.',
  },
};

export default forestLevel;
