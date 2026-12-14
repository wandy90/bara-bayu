// Core tactics rules: movement flood-fill, attacks, knockback into hazards.
import { COLS, ROWS, moveCost, coverBonus, isHazard, terrainAt } from './terrain.js';
import { unitAt } from './units.js';

export function reachableTiles(state, unit) {
  const dist = new Map([[unit.x + ',' + unit.y, 0]]);
  const queue = [[unit.x, unit.y]];
  while (queue.length) {
    const [x, y] = queue.shift();
    const d = dist.get(x + ',' + y);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const cost = moveCost(nx, ny);
      if (!isFinite(cost)) continue;
      const occupant = unitAt(state.units, nx, ny);
      if (occupant && occupant.side !== unit.side) continue;
      const nd = d + cost;
      if (nd > unit.move) continue;
      const key = nx + ',' + ny;
      if (dist.has(key) && dist.get(key) <= nd) continue;
      dist.set(key, nd);
      queue.push([nx, ny]);
    }
  }
  dist.delete(unit.x + ',' + unit.y);
  for (const key of [...dist.keys()]) {
    const [x, y] = key.split(',').map(Number);
    if (unitAt(state.units, x, y)) dist.delete(key);
  }
  return dist;
}

export function inRange(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= a.range;
}

export function previewDamage(attacker, defender) {
  if (attacker.dmg < 0) return attacker.dmg;
  return Math.max(1, attacker.dmg - coverBonus(defender.x, defender.y));
}

// Apply an attack (or heal when dmg is negative), then shove the target.
// Shoving into lava burns for 4; shoving into rock or a unit slams for 2.
export function strike(state, attacker, target) {
  const log = state.log;
  if (attacker.dmg < 0) {
    const healed = Math.min(-attacker.dmg, target.maxHp - target.hp);
    target.hp += healed;
    log.push(`${attacker.name} heals ${target.name} for ${healed}.`);
    return;
  }
  const dmg = previewDamage(attacker, target);
  target.hp -= dmg;
  log.push(`${attacker.name} hits ${target.name} for ${dmg}` +
    (coverBonus(target.x, target.y) ? ' (forest cover).' : '.'));
  if (target.hp <= 0) { log.push(`${target.name} falls!`); return; }
  if (!attacker.push) return;
  const dx = Math.sign(target.x - attacker.x);
  const dy = dx === 0 ? Math.sign(target.y - attacker.y) : 0;
  for (let step = 0; step < attacker.push && target.hp > 0; step++) {
    const nx = target.x + dx, ny = target.y + dy;
    if (isHazard(nx, ny)) {
      target.x = nx; target.y = ny; target.hp -= 4;
      log.push(`${target.name} is shoved into the lava and burns for 4!`);
    } else if (terrainAt(nx, ny) === '#' || unitAt(state.units, nx, ny) ||
               nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) {
      target.hp -= 2;
      log.push(`${target.name} slams into an obstacle for 2.`);
      break;
    } else {
      target.x = nx; target.y = ny;
      log.push(`${target.name} is pushed back.`);
    }
  }
  if (target.hp <= 0) log.push(`${target.name} falls!`);
}
