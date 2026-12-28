// LEVEL 3 — THE EDGE OF PAPER
// Floating islands, Reveal (Q), and the giant unfinished illustration.

export const edgeLevel = {
  id: 3,
  slug: 'edge',
  number: 3,
  title: 'The Edge of Paper',
  chapter: 'Chapter Three',
  theme: 'edge',
  blurb: 'The boundary between the drawing and the blank page.',
  story: [
    'The road ends where the paper does. Islands drift in a white nothing, held by lines no one finished.',
    'At the centre of everything waits a giant illustration — and the last blank spaces of the sketchbook.',
  ],
  width: 9700,
  height: 1420,
  deathY: 1460,
  spawn: { x: 140, y: 900 },
  cameraIntro: { x: 0, start: 0.3, end: 0.8 },
  objectives: [
    { text: 'Use Reveal (Q) to cross the torn shore', done: { goal: 'l3_p_glimpse' } },
    { text: 'Wake the unfinished stair by revealing the draft marks', done: { puzzle: 'p_draft' } },
    { text: 'Reveal and wake the Impossible Arch', done: { puzzle: 'p_arch' } },
    { text: 'Solve the three marks on the last island', done: { puzzle: 'p_last' } },
    { text: 'Complete the four panels of the giant illustration', done: { finale: true } },
  ],
  music: 'edge',

  platforms: [
    { id: 'l3_i0', x: 0, y: 900, w: 680, h: 260, art: 'island' },
    { id: 'l3_i1', x: 1160, y: 840, w: 680, h: 280, art: 'island' },
    { id: 'l3_garden', x: 2220, y: 580, w: 250, h: 110, art: 'island' },
    { id: 'l3_i2', x: 2140, y: 800, w: 380, h: 260, art: 'island' },
    { id: 'l3_mp1', x: 2590, y: 795, w: 100, h: 22, art: 'paper' },
    { id: 'l3_i3', x: 2760, y: 760, w: 500, h: 270, art: 'island' },
    { id: 'l3_i4', x: 3900, y: 700, w: 560, h: 280, art: 'island' },
    { id: 'l3_i5', x: 4620, y: 660, w: 260, h: 250, art: 'island' },
    { id: 'l3_i6', x: 5000, y: 620, w: 320, h: 290, art: 'island' },
    { id: 'l3_margin', x: 5640, y: 336, w: 220, h: 100, art: 'island' },
    { id: 'l3_i7', x: 5900, y: 580, w: 500, h: 300, art: 'island' },
    { id: 'l3_i8', x: 6680, y: 540, w: 740, h: 330, art: 'island' },
    { id: 'l3_terrace', x: 8000, y: 680, w: 1640, h: 360, art: 'terrace' },
  ],

  movingPlatforms: [
    { id: 'l3_m1', x: 1880, y: 816, w: 110, h: 22, dx: 140, dy: 0, period: 5.2, phase: 0, art: 'paperboat' },
    { id: 'l3_m2', x: 3320, y: 740, w: 120, h: 24, dx: 360, dy: 0, period: 7.0, phase: 0, requiresPuzzle: 'p_draft', art: 'paperboat' },
    { id: 'l3_m3', x: 5380, y: 620, w: 120, h: 24, dx: 340, dy: 0, period: 7.4, phase: 0, requiresPuzzle: 'p_arch', art: 'paperboat' },
  ],

  conditionalPlatforms: [
    { id: 'l3_f1', puzzle: 'p_last', x: 7480, y: 580, w: 130, h: 22, art: 'paper' },
    { id: 'l3_f2', puzzle: 'p_last', x: 7660, y: 630, w: 140, h: 22, art: 'paper' },
    { id: 'l3_f3', puzzle: 'p_last', x: 7840, y: 680, w: 140, h: 22, art: 'paper' },
  ],

  revealPlatforms: [
    // First crossing
    { id: 'l3_r_a', x: 760, y: 860, w: 130, h: 22 },
    { id: 'l3_r_b', x: 950, y: 826, w: 130, h: 22 },
    // Secret garden route
    { id: 'l3_rg1', x: 1880, y: 760, w: 110, h: 22 },
    { id: 'l3_rg2', x: 2050, y: 660, w: 110, h: 22 },
    // Last crossing to the final island
    { id: 'l3_r4', x: 6430, y: 566, w: 110, h: 22 },
    { id: 'l3_r5', x: 6580, y: 550, w: 90, h: 22 },
    // Secret margin route
    { id: 'l3_rm1', x: 5340, y: 524, w: 110, h: 22 },
    { id: 'l3_rm2', x: 5500, y: 432, w: 110, h: 22 },
  ],

  climbables: [],
  water: [],

  checkpoints: [
    { id: 'l3_cp1', x: 320, y: 900, name: 'The Torn Shore' },
    { id: 'l3_cp2', x: 2300, y: 800, name: 'Unfinished Stair' },
    { id: 'l3_cp3', x: 5120, y: 620, name: 'The Giant’s Draft' },
    { id: 'l3_cp4', x: 6780, y: 540, name: 'The Last Page' },
  ],

  restorables: [
    {
      id: 'l3_panel_1', name: 'Panel I — The Sky', kind: 'panel', part: 0, group: 'final',
      x: 8080, y: 96, w: 600, h: 270, cost: 4, clip: 'diag',
      rects: [], requiresPuzzle: 'p_last', interactX: 8180, interactY: 642,
      blurb: 'The upper left of the last illustration: clouds, light, and open air.',
    },
    {
      id: 'l3_panel_2', name: 'Panel II — The Mountains', kind: 'panel', part: 1, group: 'final',
      x: 8680, y: 96, w: 600, h: 270, cost: 4, clip: 'diag',
      rects: [], requiresRestored: ['l3_panel_1'], interactX: 8480, interactY: 642,
      blurb: 'The upper right: distant peaks and a patient sun.',
    },
    {
      id: 'l3_panel_3', name: 'Panel III — The Tree', kind: 'panel', part: 2, group: 'final',
      x: 8080, y: 370, w: 600, h: 280, cost: 4, clip: 'right',
      rects: [], requiresRestored: ['l3_panel_2'], interactX: 8780, interactY: 642,
      blurb: 'The lower left: the first tree, drawn leaf by leaf.',
    },
    {
      id: 'l3_panel_4', name: 'Panel IV — The Way Home', kind: 'panel', part: 3, group: 'final',
      x: 8680, y: 370, w: 600, h: 280, cost: 4, clip: 'right',
      rects: [], requiresRestored: ['l3_panel_3'], interactX: 9080, interactY: 642,
      blurb: 'The lower right: a path, a home, and someone small enough to begin.',
    },
  ],

  puzzles: [
    {
      id: 'p_draft', name: 'The Draft Sequence', type: 'sequence',
      clue: 'Sky, then stone, then seed. Reveal the hidden marks to set the draft.',
      switches: [
        { id: 'd_stone', x: 2960, y: 700, label: 'Stone', glyph: 'stone', requiresReveal: true },
        { id: 'd_sky', x: 3080, y: 700, label: 'Sky', glyph: 'sky', requiresReveal: true },
        { id: 'd_seed', x: 3200, y: 700, label: 'Seed', glyph: 'seed', requiresReveal: true },
      ],
      order: ['d_sky', 'd_stone', 'd_seed'],
      reward: 'The draft settles. A paper ferry unfolds from the margin and begins to drift.',
    },
    {
      id: 'p_arch', name: 'The Impossible Arch', type: 'sequence',
      clue: 'Foot, then keystone, then span. Reveal the hidden keystones and wake the arch.',
      switches: [
        { id: 'a_span', x: 4090, y: 640, label: 'Span', glyph: 'span', requiresReveal: true },
        { id: 'a_foot', x: 4230, y: 640, label: 'Foot', glyph: 'foot', requiresReveal: true },
        { id: 'a_key', x: 4370, y: 640, label: 'Keystone', glyph: 'key', requiresReveal: true },
      ],
      order: ['a_foot', 'a_key', 'a_span'],
      reward: 'The impossible arch holds its own weight. A ferry wakes across the blank.',
    },
    {
      id: 'p_last', name: 'The Last Mark', type: 'sequence',
      clue: 'First a line. Then a circle. Then a star.',
      switches: [
        { id: 'm_line', x: 6970, y: 482, label: 'Line', glyph: 'line' },
        { id: 'm_star', x: 7110, y: 482, label: 'Star', glyph: 'star' },
        { id: 'm_circle', x: 7240, y: 482, label: 'Circle', glyph: 'circle' },
      ],
      order: ['m_line', 'm_circle', 'm_star'],
      reward: 'The page turns. Three paper steps rise toward the final illustration.',
    },
  ],

  puzzleGoals: [
    {
      id: 'l3_p_glimpse', name: 'First Glimpse', type: 'reach',
      rect: { x: 2150, y: 0, w: 600, h: 820 }, toast: 'The hidden steps hold. The torn shore is behind you.',
    },
  ],

  graphite: [
    { id: 'l3_g01', x: 220, y: 842 }, { id: 'l3_g02', x: 420, y: 778 }, { id: 'l3_g03', x: 570, y: 842 },
    { id: 'l3_g04', x: 825, y: 804, hidden: true }, { id: 'l3_g05', x: 1015, y: 770, hidden: true },
    { id: 'l3_g06', x: 1240, y: 782 }, { id: 'l3_g07', x: 1370, y: 720 }, { id: 'l3_g08', x: 1520, y: 782 }, { id: 'l3_g09', x: 1700, y: 782 },
    { id: 'l3_g10', x: 2290, y: 522 }, { id: 'l3_g11', x: 2410, y: 522 },
    { id: 'l3_g12', x: 2230, y: 742 }, { id: 'l3_g13', x: 2450, y: 742 },
    { id: 'l3_g14', x: 2840, y: 702 }, { id: 'l3_g15', x: 3000, y: 640 }, { id: 'l3_g16', x: 3220, y: 702 },
    { id: 'l3_g17', x: 3970, y: 642 }, { id: 'l3_g18', x: 4260, y: 642 }, { id: 'l3_g19', x: 4410, y: 642 },
    { id: 'l3_g20', x: 4680, y: 602 }, { id: 'l3_g21', x: 4820, y: 602 },
    { id: 'l3_g22', x: 5060, y: 562 }, { id: 'l3_g23', x: 5200, y: 500 }, { id: 'l3_g24', x: 5290, y: 562 },
    { id: 'l3_g25', x: 5380, y: 466, hidden: true }, { id: 'l3_g26', x: 5550, y: 374, hidden: true },
    { id: 'l3_g27', x: 5700, y: 282 }, { id: 'l3_g28', x: 5800, y: 282 },
    { id: 'l3_g29', x: 5980, y: 522 }, { id: 'l3_g30', x: 6150, y: 460 }, { id: 'l3_g31', x: 6350, y: 522 },
    { id: 'l3_g32', x: 6740, y: 482 }, { id: 'l3_g33', x: 6890, y: 482 }, { id: 'l3_g34', x: 7160, y: 438 }, { id: 'l3_g35', x: 7340, y: 410 },
    { id: 'l3_g36', x: 8120, y: 622 }, { id: 'l3_g37', x: 8400, y: 562 }, { id: 'l3_g38', x: 8660, y: 622 },
    { id: 'l3_g39', x: 8940, y: 562 }, { id: 'l3_g40', x: 9200, y: 622 }, { id: 'l3_g41', x: 9460, y: 622 },
  ],

  memoryFragments: [
    {
      id: 'l3_m1', x: 2345, y: 536, title: 'The Erased Garden', art: 'garden', reveal: true,
      text: 'The artist did not run away. They stood at the edge of the page, looking at all the empty space left to fill.',
    },
    {
      id: 'l3_m2', x: 5732, y: 292, title: 'The Margin', art: 'margin', reveal: true,
      text: 'In the margin, in tiny letters: “A world does not need to be finished to be real. It only needs someone to keep drawing.”',
    },
    {
      id: 'l3_m3', x: 7360, y: 486, title: 'The Last Page', art: 'last-page',
      text: 'I am not gone. I am in every line you chose to complete. Turn the page when you are ready.',
    },
  ],

  secrets: [
    { id: 'l3_s_garden', name: 'The Erased Garden', desc: 'A garden hidden behind a borrowed line.', rect: { x: 1840, y: 450, w: 650, h: 310 } },
    { id: 'l3_s_margin', name: 'The Artist’s Margin', desc: 'A note left where the drawing runs out.', rect: { x: 5320, y: 240, w: 560, h: 330 } },
  ],

  tips: [
    { id: 'e_reveal', x1: 430, x2: 680, y1: 600, untilFlag: 'l3_t_reveal', text: 'NEW ABILITY — Press Q to Reveal. Hidden lines become solid for 8 seconds, then recharge for 4.' },
    { id: 'e_garden', x1: 1160, x2: 1840, y1: 650, y2: 880, untilPuzzle: 'l3_p_glimpse', text: 'Hidden steps can lead two ways. Reveal near the edge and look for a forgotten garden.' },
    { id: 'e_draft', x1: 2760, x2: 3260, y1: 560, y2: 840, untilPuzzle: 'p_draft', text: 'Press Q on this island to reveal three draft marks. Wake them in the chalk’s order.' },
    { id: 'e_arch', x1: 3900, x2: 4460, y1: 500, y2: 800, untilPuzzle: 'p_arch', text: 'Three keystones hide behind the blank. Reveal them, read the chalk, and wake the Impossible Arch.' },
    { id: 'e_wait_arch', x1: 5000, x2: 5320, y1: 480, y2: 700, untilPuzzle: 'p_arch', text: 'The paper ferry across the blank is still asleep. Return to the Giant’s Draft and wake the Impossible Arch.' },
    { id: 'e_margin', x1: 5000, x2: 5320, y1: 480, y2: 700, untilFlag: 'l3_t_margin', text: 'The blank space above this island feels unfinished. Reveal to search for the artist’s margin.' },
    { id: 'e_last', x1: 6680, x2: 7420, y1: 380, y2: 620, untilPuzzle: 'p_last', text: 'Three marks wait here. Set them in order — Line, Circle, Star — to open the final stair.' },
    { id: 'e_cross', x1: 5900, x2: 6400, y1: 440, y2: 660, untilPuzzle: 'p_arch', text: 'The ferry across the blank is still asleep. The Impossible Arch must be woken first.' },
    { id: 'e_lastcross', x1: 5900, x2: 6400, y1: 440, y2: 660, untilFlag: 'l3_t_lastcross', text: 'The final island waits across the torn edge. Press Q to reveal the missing lines and cross.' },
    { id: 'e_panels', x1: 8000, x2: 9640, y1: 520, y2: 720, untilRestored: 'l3_panel_4', text: 'Stand beneath each blank panel and press E to draw it. Every panel costs 4 graphite.' },
  ],

  chalk: [
    { x: 430, y: 830, text: 'some lines are\nonly borrowed', size: 18, rot: -0.05 },
    { x: 1230, y: 762, text: 'look beyond\nthe edge', size: 17, rot: -0.04 },
    { x: 2840, y: 726, text: 'sky · stone · seed', size: 17, rot: -0.03 },
    { x: 4018, y: 670, text: 'foot · keystone · span', size: 17, rot: -0.03 },
    { x: 7030, y: 426, text: 'line · circle · star', size: 19, rot: -0.02 },
    { x: 8060, y: 628, text: 'finish the picture', size: 22, rot: -0.04 },
    { x: 9360, y: 860, text: 'the end is a door', size: 22, rot: -0.05 },
  ],

  decor: [
    { type: 'tree', x: 1690, y: 840, size: 210, seed: 61, light: true },
    { type: 'bush', x: 1240, y: 840, size: 70, seed: 62, light: true },
    { type: 'flowers', x: 1440, y: 840, count: 6, seed: 63 },
    { type: 'tree', x: 2410, y: 580, size: 150, seed: 64, light: true },
    { type: 'flowers', x: 2300, y: 580, count: 8, seed: 65 },
    { type: 'flowers', x: 2840, y: 760, count: 7, seed: 66 },
    { type: 'tree', x: 3210, y: 760, size: 180, seed: 67, light: true },
    { type: 'flowers', x: 3980, y: 700, count: 6, seed: 68 },
    { type: 'tree', x: 5230, y: 620, size: 190, seed: 69, light: true },
    { type: 'flowers', x: 5070, y: 620, count: 5, seed: 70 },
    { type: 'flowers', x: 6060, y: 580, count: 7, seed: 71 },
    { type: 'tree', x: 6310, y: 580, size: 160, seed: 72, light: true },
    { type: 'flowers', x: 7020, y: 540, count: 7, seed: 73 },
    { type: 'flowers', x: 7300, y: 540, count: 4, seed: 74 },
    // Surreal structures in the middle distance
    { type: 'unfinishedArch', x: 4250, baseY: 820, w: 520, h: 390, seed: 81 },
    { type: 'giantPencil', x: 4860, baseY: 980, h: 640, angle: -0.42, seed: 82 },
    { type: 'graphiteSpire', x: 4580, baseY: 1040, h: 470, seed: 83 },
    { type: 'graphiteSpire', x: 6540, baseY: 1100, h: 580, seed: 84 },
    { type: 'ghostArch', x: 5600, baseY: 880, w: 430, h: 520, seed: 85 },
    { type: 'floatingPaper', x: 330, y: 310, w: 150, h: 100, rot: -0.2, seed: 86 },
    { type: 'floatingPaper', x: 1120, y: 230, w: 120, h: 90, rot: 0.18, seed: 87 },
    { type: 'floatingPaper', x: 1710, y: 420, w: 110, h: 80, rot: -0.12, seed: 88 },
    { type: 'floatingPaper', x: 3330, y: 250, w: 160, h: 110, rot: 0.22, seed: 89 },
    { type: 'floatingPaper', x: 4680, y: 180, w: 130, h: 95, rot: -0.25, seed: 90 },
    { type: 'floatingPaper', x: 6120, y: 220, w: 150, h: 100, rot: 0.15, seed: 91 },
    { type: 'floatingPaper', x: 7400, y: 240, w: 130, h: 90, rot: -0.18, seed: 92 },
    { type: 'giantSpiral', x: 180, y: 1210, w: 520, seed: 93 },
    { type: 'easelFrame', x: 8055, y: 70, w: 1260, h: 610, seed: 94 },
  ],

  finale: {
    type: 'panels',
    restorables: ['l3_panel_1', 'l3_panel_2', 'l3_panel_3', 'l3_panel_4'],
    duration: 6.2,
    title: 'The Last Sketch',
    line: 'Every unfinished line still has a story.',
  },
};

export default edgeLevel;
