// Level registry and metadata for THE LAST SKETCH.
import { forestLevel } from './levels/forest.js';
import { cityLevel } from './levels/city.js';
import { edgeLevel } from './levels/edge.js';

export const LEVELS = [forestLevel, cityLevel, edgeLevel];

export const LEVEL_SUMMARIES = [
  {
    number: 1, slug: 'forest', title: 'The Forgotten Forest', subtitle: 'An unfinished forest',
    theme: 'forest', mechanic: 'Restoration', objective: 'Mend the Broken Crossing and find the Mountain Door.',
    preview: 'forest', memoryTotal: 3, secretTotal: 3, graphiteTotal: forestLevel.graphite.length,
  },
  {
    number: 2, slug: 'city', title: 'The Hollow City', subtitle: 'An abandoned city, half erased',
    theme: 'city', mechanic: 'Reconstruction', objective: 'Reach the clock tower and wake the heart of the city.',
    preview: 'city', memoryTotal: 3, secretTotal: 2, graphiteTotal: cityLevel.graphite.length,
  },
  {
    number: 3, slug: 'edge', title: 'The Edge of Paper', subtitle: 'The boundary of the drawing',
    theme: 'edge', mechanic: 'Reveal', objective: 'Complete the giant unfinished illustration.',
    preview: 'edge', memoryTotal: 3, secretTotal: 2, graphiteTotal: edgeLevel.graphite.length,
  },
];

export function getLevel(number) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, number - 1))];
}

export function getSummary(number) {
  return LEVEL_SUMMARIES[Math.max(0, Math.min(LEVEL_SUMMARIES.length - 1, number - 1))];
}

export const TOTAL_MEMORIES = 9;
export const TOTAL_SECRETS = 7;
export const TOTAL_GRAPHITE = LEVELS.reduce((n, l) => n + l.graphite.length, 0);

// All memory fragments, used by the Memories/journal gallery.
export function allMemories() {
  return LEVELS.flatMap((level) => level.memoryFragments.map((m) => ({ ...m, level: level.number, levelTitle: level.title })));
}
