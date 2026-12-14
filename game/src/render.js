// Canvas rendering: board, terrain art, units, overlays, side panel, log.
import { COLS, ROWS, TILE, terrainAt } from './terrain.js';
import { reachableTiles, inRange, previewDamage } from './rules.js';

const TILE_COLORS = { '.': '#4a3a30', F: '#2e4a2a', '~': '#2a4a5e', L: '#c33d12', '#': '#2b2b30' };
const TILE_MARKS = { F: '♣', '~': '≈', L: '♨', '#': '▲' };

export function draw(ctx, state) {
  ctx.fillStyle = '#241a14';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawBoard(ctx, state);
  drawPanel(ctx, state);
  if (state.over) drawEndBanner(ctx, state);
}

function drawBoard(ctx, state) {
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = terrainAt(x, y);
    ctx.fillStyle = TILE_COLORS[t];
    ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    if (TILE_MARKS[t]) {
      ctx.fillStyle = t === 'L' ? '#ffd23d' : 'rgba(255,255,255,0.35)';
      ctx.font = '34px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(TILE_MARKS[t], x * TILE + TILE / 2, y * TILE + TILE / 2 + 12);
    }
  }
  const sel = state.selected;
  if (sel && state.phase === 'player' && !state.over) {
    if (!sel.moved) {
      ctx.fillStyle = 'rgba(80,160,255,0.45)';
      for (const key of reachableTiles(state, sel).keys()) {
        const [x, y] = key.split(',').map(Number);
        ctx.fillRect(x * TILE + 8, y * TILE + 8, TILE - 16, TILE - 16);
      }
    }
    if (!sel.acted) {
      for (const u of state.units) {
        if (u.hp <= 0 || u === sel || !inRange(sel, u)) continue;
        const friendly = u.side === sel.side;
        if (sel.dmg < 0 && !friendly) continue;
        if (sel.dmg >= 0 && friendly) continue;
        ctx.strokeStyle = friendly ? '#7dd87d' : '#ff5347';
        ctx.lineWidth = 4;
        ctx.strokeRect(u.x * TILE + 5, u.y * TILE + 5, TILE - 10, TILE - 10);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Georgia';
        ctx.textAlign = 'center';
        const label = sel.dmg < 0 ? '+' + (-sel.dmg) : '-' + previewDamage(sel, u);
        ctx.fillText(label, u.x * TILE + TILE / 2, u.y * TILE + 24);
      }
    }
  }
  for (const u of state.units) if (u.hp > 0) drawUnit(ctx, state, u);
}

function drawUnit(ctx, state, u) {
  const cx = u.x * TILE + TILE / 2, cy = u.y * TILE + TILE / 2;
  const spent = u.side === 'hero' && u.moved && u.acted;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = spent ? '#6b6259' : u.color;
  ctx.fill();
  ctx.lineWidth = state.selected === u ? 5 : 3;
  ctx.strokeStyle = state.selected === u ? '#ffd23d' : (u.side === 'hero' ? '#ffe9c4' : '#1c0f0f');
  ctx.stroke();
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 32px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(u.glyph, cx, cy + 11);
  ctx.fillStyle = '#140d0a';
  ctx.fillRect(cx - 34, cy + 38, 68, 9);
  ctx.fillStyle = u.hp / u.maxHp > 0.35 ? '#7dd87d' : '#ff5347';
  ctx.fillRect(cx - 33, cy + 39, 66 * Math.max(0, u.hp) / u.maxHp, 7);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia';
  ctx.fillText(u.hp + '/' + u.maxHp, cx, cy + 47);
}

function drawPanel(ctx, state) {
  const px = COLS * TILE + 18;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 24px Georgia';
  ctx.fillText('Turn ' + state.turn + (state.over ? '' : ' — your move'), px, 36);
  ctx.font = '16px Georgia';
  let y = 66;
  for (const u of state.units) {
    ctx.fillStyle = u.hp <= 0 ? '#77685c' : (u.side === 'hero' ? '#ffe9c4' : '#f0a49a');
    const mark = u.hp <= 0 ? '✝' : (state.selected === u ? '▶' : '·');
    ctx.fillText(`${mark} ${u.name}  ${Math.max(0, u.hp)}/${u.maxHp} HP`, px, y);
    y += 22;
  }
  y += 8;
  ctx.fillStyle = '#d8b98a';
  ctx.font = '15px Georgia';
  const sel = state.selected;
  const lines = sel ? [sel.name + ': ' + sel.role,
    `Move ${sel.move} · Range ${sel.range} · ` +
    (sel.dmg < 0 ? 'Heal ' + (-sel.dmg) : 'Damage ' + sel.dmg) +
    (sel.push ? ' · Push ' + sel.push : '')]
    : ['Click a hero to command.', 'Blue = move, red = strike,', 'green = heal. Lava burns 4,', 'forest cover blocks 2.'];
  for (const line of lines) { wrapText(ctx, line, px, y, 380); y += 42; }
  y += 4;
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 17px Georgia';
  ctx.fillText('Battle log', px, y); y += 24;
  ctx.font = '14px Georgia';
  ctx.fillStyle = '#e8d9bd';
  for (const entry of state.log.slice(-9)) { wrapText(ctx, entry, px, y, 380); y += 20; }
}

function wrapText(ctx, text, x, y, maxWidth) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth && line) {
      ctx.fillText(line, x, y); y += 19; line = '';
    }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, y);
}

function drawEndBanner(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,4,0.72)';
  ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? '#ffd23d' : '#ff6b5e';
  ctx.font = 'bold 64px Georgia';
  ctx.fillText(state.won ? 'VICTORY!' : 'DEFEAT', COLS * TILE / 2, ROWS * TILE / 2 - 10);
  ctx.fillStyle = '#ffe9c4';
  ctx.font = '22px Georgia';
  ctx.fillText(state.won ? 'The ember raiders are driven into the lava.' : 'The island falls to the raiders.',
    COLS * TILE / 2, ROWS * TILE / 2 + 34);
  ctx.fillText('Press R to play again.', COLS * TILE / 2, ROWS * TILE / 2 + 70);
}
