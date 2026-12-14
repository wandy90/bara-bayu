// The battlefield: an 8x6 grid of volcanic-island terrain.
// Terrain decides movement cost, cover and hazard damage.
export const COLS = 8;
export const ROWS = 6;
export const TILE = 96;

// '.' ash plain, 'F' forest (cover), '~' shallows (slow), 'L' lava (hazard), '#' basalt rock
const MAP = [
  '..F..L..',
  '.~~..#F.',
  '..F.L...',
  '.#..~~F.',
  '..L..F..',
  '.F..#..~',
];

export function terrainAt(x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return '#';
  return MAP[y][x];
}

export function moveCost(x, y) {
  const t = terrainAt(x, y);
  if (t === '#' || t === 'L') return Infinity;
  if (t === '~') return 2;
  return 1;
}

export function coverBonus(x, y) {
  return terrainAt(x, y) === 'F' ? 2 : 0;
}

export function isHazard(x, y) {
  return terrainAt(x, y) === 'L';
}

export const TERRAIN_NAMES = {
  '.': 'ash plain', F: 'forest (cover -2)', '~': 'shallows (slow)',
  L: 'lava (burns 4)', '#': 'basalt rock',
};
