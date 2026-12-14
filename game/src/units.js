// Unit roster: four heroes with push abilities, four ember raiders.
export function makeUnits() {
  return [
    { id: 'bara',  name: 'Bara',  side: 'hero',  x: 1, y: 2, hp: 16, maxHp: 16, move: 3, range: 1, dmg: 5, push: 1,
      glyph: 'B', color: '#e4572e', role: 'Ember knight — melee knockback 1' },
    { id: 'sari',  name: 'Sari',  side: 'hero',  x: 0, y: 4, hp: 11, maxHp: 11, move: 3, range: 3, dmg: 4, push: 0,
      glyph: 'S', color: '#f2a03d', role: 'Ash archer — range 3' },
    { id: 'bayu',  name: 'Bayu',  side: 'hero',  x: 2, y: 3, hp: 13, maxHp: 13, move: 4, range: 1, dmg: 3, push: 2,
      glyph: 'Y', color: '#4ea8a0', role: 'Wind monk — push 2' },
    { id: 'wulan', name: 'Wulan', side: 'hero',  x: 0, y: 1, hp: 12, maxHp: 12, move: 3, range: 2, dmg: -5, push: 0,
      glyph: 'W', color: '#e8dcc3', role: 'Moon healer — heals 5, range 2' },
    { id: 'raider1', name: 'Raider', side: 'foe', x: 6, y: 1, hp: 12, maxHp: 12, move: 3, range: 1, dmg: 4, push: 1,
      glyph: 'r', color: '#7a2e2e', role: 'Ember raider' },
    { id: 'raider2', name: 'Raider', side: 'foe', x: 7, y: 3, hp: 12, maxHp: 12, move: 3, range: 1, dmg: 4, push: 1,
      glyph: 'r', color: '#7a2e2e', role: 'Ember raider' },
    { id: 'brute', name: 'Brute', side: 'foe', x: 6, y: 4, hp: 18, maxHp: 18, move: 2, range: 1, dmg: 6, push: 1,
      glyph: 'R', color: '#5c1f1f', role: 'Basalt brute' },
    { id: 'spitter', name: 'Spitter', side: 'foe', x: 7, y: 0, hp: 9, maxHp: 9, move: 3, range: 2, dmg: 3, push: 0,
      glyph: 's', color: '#96503a', role: 'Cinder spitter — range 2' },
  ];
}

export function living(units, side) {
  return units.filter((u) => u.hp > 0 && (side === undefined || u.side === side));
}

export function unitAt(units, x, y) {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y);
}
