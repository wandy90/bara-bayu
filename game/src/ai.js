// Enemy phase: each raider advances on the nearest hero and strikes if able.
// Raiders avoid ending a move beside lava when a hero could shove them in.
import { reachableTiles, inRange, strike } from './rules.js';
import { living } from './units.js';
import { isHazard } from './terrain.js';

function nearestHero(state, foe) {
  let best = null, bestDist = Infinity;
  for (const hero of living(state.units, 'hero')) {
    const d = Math.abs(hero.x - foe.x) + Math.abs(hero.y - foe.y);
    if (d < bestDist) { bestDist = d; best = hero; }
  }
  return best;
}

function lavaRisk(x, y) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isHazard(x + dx, y + dy)) ? 2 : 0;
}

export function enemyPhase(state) {
  for (const foe of living(state.units, 'foe')) {
    const hero = nearestHero(state, foe);
    if (!hero) return;
    if (!inRange(foe, hero)) {
      let bestTile = null, bestScore = Infinity;
      for (const key of reachableTiles(state, foe).keys()) {
        const [x, y] = key.split(',').map(Number);
        const score = Math.abs(hero.x - x) + Math.abs(hero.y - y) + lavaRisk(x, y);
        if (score < bestScore) { bestScore = score; bestTile = [x, y]; }
      }
      if (bestTile) { foe.x = bestTile[0]; foe.y = bestTile[1]; }
    }
    const target = nearestHero(state, foe);
    if (target && inRange(foe, target)) strike(state, foe, target);
  }
}
