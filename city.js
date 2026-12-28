// LEVEL 2 — THE HOLLOW CITY
// Rooftops, a moving-platform chasm, the Undercroft, and the silent clock tower.

const stairY = 880;
const underY = 1240;

export const cityLevel = {
  id: 2,
  slug: 'city',
  number: 2,
  title: 'The Hollow City',
  chapter: 'Chapter Two',
  theme: 'city',
  blurb: 'An abandoned city stopped halfway through its own drawing.',
  story: [
    'Beyond the mountain door, streets climb into roofs and silence.',
    'The clock tower at the city’s heart has not struck in a long time. Something below the streets still turns.',
  ],
  width: 8800,
  height: 1360,
  deathY: 1410,
  spawn: { x: 160, y: 1080 },
  cameraIntro: { x: 0, start: 0.3, end: 0.8 },
  objectives: [
    { text: 'Restore the collapsed stair to reach the rooftops', done: { restored: 'l2_stair' } },
    { text: 'Ring the rooftop bells and cross to the far roofs', done: { puzzle: 'p_bells' } },
    { text: 'Descend into the Undercroft and wake the lift', done: { puzzle: 'p_valves' } },
    { text: 'Set the four clock tower gears in motion', done: { puzzle: 'p_gears' } },
    { text: 'Restore the heart of the clock tower', done: { finale: true } },
  ],
  music: 'city',

  platforms: [
    { id: 'st1', x: 0, y: 1080, w: 900, h: 280, art: 'stone' },
    { id: 'r1', x: 1220, y: 880, w: 300, h: 44, art: 'roof' },
    { id: 'r2', x: 1960, y: 880, w: 360, h: 44, art: 'roof' },
    { id: 'rA', x: 2440, y: 820, w: 300, h: 44, art: 'roof' },
    { id: 'rB', x: 2840, y: 760, w: 640, h: 44, art: 'roof' },
    { id: 'rC', x: 3820, y: 760, w: 420, h: 44, art: 'roof' },
    // secret loft
    { id: 'loft1', x: 3880, y: 640, w: 120, h: 22, art: 'wood' },
    { id: 'loft2', x: 4050, y: 560, w: 130, h: 22, art: 'wood' },
    { id: 'loft3', x: 4230, y: 500, w: 200, h: 22, art: 'wood' },
    // descent to the Undercroft
    { id: 'desc1', x: 4280, y: 860, w: 110, h: 22, art: 'wood' },
    { id: 'desc2', x: 4420, y: 980, w: 110, h: 22, art: 'wood' },
    { id: 'u1', x: 4240, y: underY, w: 900, h: 120, art: 'cave' },
    { id: 'niche1', x: 4450, y: 1110, w: 150, h: 22, art: 'wood' },
    { id: 'niche2', x: 4640, y: 1020, w: 160, h: 22, art: 'wood' },
    // clock quarter
    { id: 'd1', x: 5200, y: 880, w: 560, h: 44, art: 'roof' },
    { id: 'd2', x: 6180, y: 880, w: 440, h: 44, art: 'roof' },
    { id: 't1', x: 6820, y: 620, w: 480, h: 44, art: 'roof' },
    { id: 't2a', x: 7340, y: 545, w: 100, h: 22, art: 'wood' },
    { id: 't2', x: 7500, y: 470, w: 560, h: 50, art: 'roof' },
  ],

  movingPlatforms: [
    { id: 'l2_m1', x: 1540, y: 880, w: 120, h: 24, dx: 220, dy: 0, period: 6.2, phase: 0, art: 'metal' },
    { id: 'l2_m2', x: 5060, y: 1240, w: 120, h: 24, dx: 0, dy: -360, period: 7.0, phase: 0, requiresPuzzle: 'p_valves', art: 'lift' },
    { id: 'l2_m3', x: 5780, y: 880, w: 130, h: 24, dx: 190, dy: 0, period: 6.4, phase: 0, art: 'metal' },
    { id: 'l2_m4', x: 6660, y: 880, w: 120, h: 24, dx: 0, dy: -260, period: 6.8, phase: 0, art: 'lift' },
  ],

  conditionalPlatforms: [
    { id: 'l2_bells_bridge', puzzle: 'p_bells', x: 3480, y: 760, w: 340, h: 24, art: 'ropebridge' },
  ],

  revealPlatforms: [],
  climbables: [],

  water: [],

  checkpoints: [
    { id: 'l2_cp1', x: 330, y: 1080, name: 'Lower Streets' },
    { id: 'l2_cp2', x: 2070, y: 880, name: 'Rue Gris' },
    { id: 'l2_cp3', x: 5400, y: 880, name: 'Clock Quarter' },
    { id: 'l2_cp4', x: 6950, y: 620, name: 'Tower Balcony' },
  ],

  restorables: [
    {
      id: 'l2_stair', name: 'Collapsed Stair', kind: 'stairs', group: 'stair',
      x: 980, y: 880, w: 240, h: 200, cost: 3, clip: 'right',
      rects: [
        { x: 980, y: 1030, w: 60, h: 50 },
        { x: 1040, y: 980, w: 60, h: 50 },
        { x: 1100, y: 930, w: 60, h: 50 },
        { x: 1160, y: 880, w: 60, h: 50 },
      ],
      blurb: 'Four broken steps up to the first roof.',
    },
    {
      id: 'l2_tower', name: 'Heart of the Clock Tower', kind: 'clocktop', group: 'tower',
      x: 7680, y: 96, w: 440, h: 374, cost: 6, clip: 'up',
      rects: [], requiresPuzzle: 'p_gears', interactX: 7890, interactY: 438,
      blurb: 'The clock face is only a faint circle in the sky.',
    },
  ],

  puzzles: [
    {
      id: 'p_bells', name: 'The Rooftop Bells', type: 'sequence',
      clue: 'Morning bell, then the dusk bell, then the bell that keeps the stars.',
      switches: [
        { id: 'b_dawn', x: 2960, y: 700, label: 'Dawn', glyph: 'sunrise' },
        { id: 'b_midnight', x: 3160, y: 700, label: 'Midnight', glyph: 'stars' },
        { id: 'b_dusk', x: 3360, y: 700, label: 'Dusk', glyph: 'sunset' },
      ],
      order: ['b_dawn', 'b_dusk', 'b_midnight'],
      reward: 'The bells call across the gap, and a bridge draws itself.',
    },
    {
      id: 'p_valves', name: 'The Undercroft Valves', type: 'sequence',
      clue: 'Narrow pipe first. Wide pipe second. Loop pipe last.',
      switches: [
        { id: 'v_narrow', x: 4640, y: 1176, label: 'Narrow Pipe', glyph: 'narrow' },
        { id: 'v_loop', x: 4820, y: 1176, label: 'Loop Pipe', glyph: 'loop' },
        { id: 'v_wide', x: 5000, y: 1176, label: 'Wide Pipe', glyph: 'wide' },
      ],
      order: ['v_narrow', 'v_wide', 'v_loop'],
      reward: 'Somewhere above, a lift shudders awake.',
    },
    {
      id: 'p_gears', name: 'The Clockwork Gears', type: 'sequence',
      clue: 'I turns the hour. II turns the minute. III turns the memory. IV turns the world.',
      switches: [
        { id: 'g3', x: 7610, y: 404, label: 'Gear III', glyph: 'gear3' },
        { id: 'g1', x: 7730, y: 404, label: 'Gear I', glyph: 'gear1' },
        { id: 'g4', x: 7850, y: 404, label: 'Gear IV', glyph: 'gear4' },
        { id: 'g2', x: 7970, y: 404, label: 'Gear II', glyph: 'gear2' },
      ],
      order: ['g1', 'g2', 'g3', 'g4'],
      reward: 'The tower’s heart opens. Its blank clock face is waiting for you.',
    },
  ],

  puzzleGoals: [
    { id: 'l2_p_stair', name: 'The Collapsed Stair', type: 'allRestored', ids: ['l2_stair'], toast: 'The stair remembers how to climb.' },
  ],

  graphite: [
    { id: 'l2_g01', x: 210, y: 1022 }, { id: 'l2_g02', x: 450, y: 1022 }, { id: 'l2_g03', x: 640, y: 942 }, { id: 'l2_g04', x: 850, y: 1022 },
    { id: 'l2_g05', x: 1010, y: 962 }, { id: 'l2_g06', x: 1100, y: 874 }, { id: 'l2_g07', x: 1180, y: 818 },
    { id: 'l2_g08', x: 1300, y: 820 }, { id: 'l2_g09', x: 1440, y: 756 },
    { id: 'l2_g10', x: 1650, y: 784 }, { id: 'l2_g11', x: 1870, y: 792 },
    { id: 'l2_g12', x: 2030, y: 820 }, { id: 'l2_g13', x: 2220, y: 752 },
    { id: 'l2_g14', x: 2510, y: 760 }, { id: 'l2_g15', x: 2600, y: 696 }, { id: 'l2_g16', x: 2710, y: 760 },
    { id: 'l2_g17', x: 2900, y: 698 }, { id: 'l2_g18', x: 3240, y: 696 }, { id: 'l2_g19', x: 3440, y: 696 },
    { id: 'l2_g20', x: 3590, y: 686 }, { id: 'l2_g21', x: 3730, y: 686 },
    { id: 'l2_g22', x: 3880, y: 698 }, { id: 'l2_g23', x: 4120, y: 698 },
    { id: 'l2_g24', x: 3925, y: 580 }, { id: 'l2_g25', x: 4110, y: 500 }, { id: 'l2_g26', x: 4330, y: 440 }, { id: 'l2_g27', x: 4400, y: 440 },
    { id: 'l2_g28', x: 4328, y: 800 }, { id: 'l2_g29', x: 4470, y: 920 },
    { id: 'l2_g30', x: 4350, y: 1180 }, { id: 'l2_g31', x: 4720, y: 1180 }, { id: 'l2_g32', x: 4910, y: 1180 },
    { id: 'l2_g33', x: 4520, y: 1050 }, { id: 'l2_g34', x: 4775, y: 960 },
    { id: 'l2_g35', x: 5310, y: 820 }, { id: 'l2_g36', x: 5520, y: 820 }, { id: 'l2_g37', x: 5690, y: 756 },
    { id: 'l2_g38', x: 5880, y: 788 }, { id: 'l2_g39', x: 6060, y: 788 },
    { id: 'l2_g40', x: 6260, y: 820 }, { id: 'l2_g41', x: 6440, y: 820 }, { id: 'l2_g42', x: 6560, y: 756 },
    { id: 'l2_g43', x: 6780, y: 700 },
    { id: 'l2_g44', x: 6890, y: 560 }, { id: 'l2_g45', x: 7060, y: 560 }, { id: 'l2_g46', x: 7250, y: 560 },
    { id: 'l2_g47', x: 7390, y: 486 },
    { id: 'l2_g48', x: 7580, y: 350 }, { id: 'l2_g49', x: 7800, y: 340 }, { id: 'l2_g50', x: 8020, y: 350 },
  ],

  memoryFragments: [
    {
      id: 'l2_m1', x: 4340, y: 446, title: 'The Painter’s Loft', art: 'loft',
      text: 'The studios were never quiet. Pencil on paper, a kettle whistling, someone humming a tune with no name.',
    },
    {
      id: 'l2_m2', x: 4720, y: 964, title: 'The Undercroft', art: 'undercroft',
      text: 'Under the city, the artist kept the first drafts. Mistakes, crossed out. None of them erased, all of them loved.',
    },
    {
      id: 'l2_m3', x: 7180, y: 552, title: 'Clockmaker’s Note', art: 'clock',
      text: 'Time is only another line. Draw it carefully, and it will carry everyone forward.',
    },
  ],

  secrets: [
    { id: 'l2_s_loft', name: 'The Painter’s Loft', desc: 'A hidden studio above the rooftops.', rect: { x: 3840, y: 380, w: 640, h: 320 } },
    { id: 'l2_s_niche', name: 'The Sealed Niche', desc: 'A forgotten shelf beneath the street.', rect: { x: 4410, y: 900, w: 450, h: 260 } },
  ],

  tips: [
    { id: 'c_stair', x1: 0, x2: 1100, y1: 900, untilRestored: 'l2_stair', text: 'The stair is only a sketch. Restore it with E (3 graphite) and climb to the rooftops.' },
    { id: 'c_move', x1: 1180, x2: 1540, y1: 760, y2: 950, untilFlag: 'l2_t_move', text: 'Moving platforms hold their rhythm. Wait for one to drift close, then step aboard.' },
    { id: 'c_bells', x1: 2840, x2: 3480, y1: 560, y2: 820, untilPuzzle: 'p_bells', text: 'Ring the bells in the order the chalk describes. A wrong bell resets the sequence.' },
    { id: 'c_undercroft', x1: 4240, x2: 5140, y1: 980, untilPuzzle: 'p_valves', text: 'Read the chalk, then turn the three valves in order. The lift will wake when they agree.' },
    { id: 'c_lift', x1: 4900, x2: 5300, y1: 900, untilFlag: 'l2_t_lift', text: 'The lift rises when the valves are set. Ride it up to the Clock Quarter.' },
    { id: 'c_gears', x1: 7500, x2: 8080, y1: 300, y2: 560, untilPuzzle: 'p_gears', text: 'The gears turn in number order: I, II, III, IV. Look at the labels above each switch.' },
    { id: 'c_tower', x1: 7500, x2: 8080, y1: 300, y2: 560, untilRestored: 'l2_tower', text: 'The clock face is waiting. Restore the heart of the tower with E.' },
  ],

  chalk: [
    { x: 620, y: 980, text: 'the roofs are\nstill up there', size: 18, rot: -0.04 },
    { x: 2892, y: 696, text: 'morning bell,\nthen dusk,\nthen the stars', size: 17, rot: -0.04 },
    { x: 4368, y: 1182, text: 'narrow pipe,\nwide pipe,\nloop pipe', size: 17, rot: -0.03 },
    { x: 7540, y: 388, text: 'I · II · III · IV', size: 21, rot: -0.02 },
    { x: 5830, y: 930, text: 'the clock is listening', size: 19, rot: -0.03 },
    { x: 6080, y: 1100, text: 'hollow streets', size: 24, rot: -0.06 },
  ],

  decor: [
    // Lower streets
    { type: 'building', x: 18, baseY: 1080, w: 178, h: 560, variant: 'house', seed: 11 },
    { type: 'building', x: 210, baseY: 1080, w: 230, h: 690, variant: 'shop', seed: 12 },
    { type: 'building', x: 470, baseY: 1080, w: 180, h: 470, variant: 'faded', seed: 13 },
    { type: 'building', x: 680, baseY: 1080, w: 205, h: 610, variant: 'brick', seed: 14 },
    { type: 'ghostBuilding', x: 930, baseY: 1080, w: 260, h: 700, seed: 15 },
    { type: 'building', x: 1220, baseY: 1080, w: 300, h: 156, variant: 'brick', seed: 16, bodyOnly: true },
    { type: 'building', x: 1300, baseY: 924, w: 190, h: 520, variant: 'faded', seed: 17 },
    { type: 'ghostBuilding', x: 1530, baseY: 1080, w: 390, h: 430, seed: 18 },
    { type: 'building', x: 1960, baseY: 1080, w: 360, h: 156, variant: 'apartment', seed: 19, bodyOnly: true },
    { type: 'building', x: 2040, baseY: 924, w: 200, h: 600, variant: 'faded', seed: 20 },
    // Rooftop supports and skyline
    { type: 'building', x: 2440, baseY: 1080, w: 300, h: 216, variant: 'house', seed: 21, bodyOnly: true },
    { type: 'building', x: 2500, baseY: 864, w: 170, h: 470, variant: 'faded', seed: 22 },
    { type: 'building', x: 2840, baseY: 1080, w: 640, h: 276, variant: 'brick', seed: 23, bodyOnly: true },
    { type: 'building', x: 3000, baseY: 804, w: 250, h: 560, variant: 'faded', seed: 24 },
    { type: 'ghostBuilding', x: 3480, baseY: 1080, w: 340, h: 510, seed: 25 },
    { type: 'building', x: 3820, baseY: 1080, w: 420, h: 276, variant: 'apartment', seed: 26, bodyOnly: true },
    { type: 'building', x: 3900, baseY: 804, w: 240, h: 540, variant: 'faded', seed: 27 },
    { type: 'laundry', x: 2740, y: 700, w: 100, seed: 3 },
    { type: 'laundry', x: 3480, y: 640, w: 340, seed: 4 },
    // Distant erased towers
    { type: 'ghostBuilding', x: 4440, baseY: 1080, w: 300, h: 650, seed: 28 },
    { type: 'ghostBuilding', x: 4800, baseY: 1080, w: 310, h: 520, seed: 29 },
    { type: 'ghostBuilding', x: 5380, baseY: 1080, w: 380, h: 560, seed: 30 },
    { type: 'building', x: 5200, baseY: 1080, w: 560, h: 156, variant: 'brick', seed: 31, bodyOnly: true },
    { type: 'building', x: 5300, baseY: 924, w: 230, h: 480, variant: 'faded', seed: 32 },
    { type: 'ghostBuilding', x: 5840, baseY: 1080, w: 330, h: 430, seed: 33 },
    { type: 'building', x: 6180, baseY: 1080, w: 440, h: 156, variant: 'apartment', seed: 34, bodyOnly: true },
    { type: 'building', x: 6280, baseY: 924, w: 210, h: 520, variant: 'faded', seed: 35 },
    { type: 'ghostBuilding', x: 6640, baseY: 1080, w: 180, h: 600, seed: 36 },
    { type: 'building', x: 6820, baseY: 1080, w: 480, h: 416, variant: 'brick', seed: 37, bodyOnly: true },
    { type: 'building', x: 6940, baseY: 664, w: 220, h: 420, variant: 'faded', seed: 38 },
    { type: 'building', x: 7500, baseY: 1080, w: 560, h: 560, variant: 'apartment', seed: 39, bodyOnly: true },
    { type: 'building', x: 7600, baseY: 520, w: 200, h: 480, variant: 'faded', seed: 40 },
    { type: 'clockTowerBackdrop', x: 7890, baseY: 1080, w: 430, h: 870, seed: 41 },
    // Undercroft
    { type: 'cavern', x: 4200, y: 1010, w: 990, h: 350, seed: 51 },
    { type: 'pipes', x: 4260, y: 1160, w: 880, seed: 52 },
    // Street furniture
    { type: 'streetLamp', x: 250, y: 1080, seed: 1 },
    { type: 'streetLamp', x: 705, y: 1080, seed: 2 },
    { type: 'streetLamp', x: 2035, y: 880, seed: 3 },
    { type: 'streetLamp', x: 3880, y: 760, seed: 4 },
    { type: 'streetLamp', x: 5460, y: 880, seed: 5 },
    { type: 'streetLamp', x: 6300, y: 880, seed: 6 },
    { type: 'streetLamp', x: 7040, y: 620, seed: 7 },
    { type: 'sign', x: 820, y: 1080, text: 'RUE GRIS', seed: 1 },
    { type: 'sign', x: 5850, y: 880, text: 'CLOCK QTR', seed: 2 },
    { type: 'fence', x: 60, y: 1080, w: 180, seed: 1 },
    { type: 'fence', x: 750, y: 1080, w: 120, seed: 2 },
  ],

  finale: {
    type: 'restore', restorable: 'l2_tower', duration: 5.6,
    title: 'The Hollow City', line: 'The clock remembers the hour, and the city remembers itself.',
    reveal: 'mountain-and-book',
  },
};

export default cityLevel;
