// Game loop and input: select heroes, move, strike, end turn, enemy phase.
import { TILE } from './terrain.js';
import { makeUnits, living, unitAt } from './units.js';
import { reachableTiles, inRange, strike } from './rules.js';
import { enemyPhase } from './ai.js';
import { draw } from './render.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

function newGame() {
  const units = makeUnits();
  for (const u of units) { u.moved = false; u.acted = false; }
  return {
    units, turn: 1, phase: 'player', selected: null, over: false, won: false,
    log: ['Ember raiders approach from the east!', 'Shove them into the lava, heroes.'],
  };
}

let state = newGame();

function checkEnd() {
  if (!living(state.units, 'foe').length) {
    state.over = true; state.won = true;
    state.log.push('All raiders defeated!');
  } else if (!living(state.units, 'hero').length) {
    state.over = true; state.won = false;
    state.log.push('The heroes have fallen.');
  }
}

function endTurn() {
  if (state.over) return;
  state.selected = null;
  state.phase = 'enemy';
  state.log.push('— Raiders move —');
  enemyPhase(state);
  checkEnd();
  state.turn++;
  state.phase = 'player';
  for (const u of living(state.units, 'hero')) { u.moved = false; u.acted = false; }
  if (!state.over) state.log.push('— Turn ' + state.turn + ': your move —');
  draw(ctx, state);
}

canvas.addEventListener('click', (event) => {
  if (state.over || state.phase !== 'player') return;
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) / TILE);
  const y = Math.floor((event.clientY - rect.top) / TILE);
  const clicked = unitAt(state.units, x, y);
  const sel = state.selected;
  if (sel && clicked && clicked !== sel && !sel.acted && inRange(sel, clicked) &&
      ((sel.dmg < 0 && clicked.side === 'hero') || (sel.dmg >= 0 && clicked.side === 'foe'))) {
    strike(state, sel, clicked);
    sel.acted = true;
    checkEnd();
  } else if (clicked && clicked.side === 'hero') {
    state.selected = clicked;
  } else if (sel && !sel.moved && reachableTiles(state, sel).has(x + ',' + y)) {
    sel.x = x; sel.y = y; sel.moved = true;
    state.log.push(sel.name + ' advances.');
  }
  draw(ctx, state);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') endTurn();
  if (event.key === 'r' || event.key === 'R') { state = newGame(); draw(ctx, state); }
});

// Screenshot staging: ?shot=play pre-selects Bara mid-battle, ?shot=end shows victory.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play') {
  const bara = state.units[0];
  bara.x = 3; bara.y = 2;
  state.units[4].x = 4; state.units[4].y = 2; state.units[4].hp = 8;
  state.selected = bara;
  state.log.push('Bara lines up a knockback toward the lava!');
} else if (shot === 'end') {
  for (const foe of living(state.units, 'foe')) foe.hp = 0;
  state.turn = 5;
  checkEnd();
}
draw(ctx, state);
