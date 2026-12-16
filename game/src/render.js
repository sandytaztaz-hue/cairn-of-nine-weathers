// render.js — draws the whole game as coloured ASCII on one canvas:
// map left, decision panel right, log + credits below. Every panel the
// brief asks for (seed, region 1-9, quest, true clue, gear, the ordinary
// encounter's choice, the changed pass, the run's end) is readable here
// at a glance, shrunk.
import { REGIONS, GEAR, STANCES, INTENTS, CREDITS } from './data.js';
import { intentOf, forecast, nearestFoe } from './combat.js';
import { W, H } from './world.js';

const CW = 24, CH = 27, OX = 16, OY = 92;
const TILE_COLOR = { '#': null, 'T': '#57a773', '.': null, '"': '#7ee787', ':': '#d8b36a',
  '~': '#4fc3f7', '^': '#ff8a50', '=': '#bfe9ff', '>': '#ffd97a', '<': '#ffd97a',
  '*': '#ffe98a', 'S': '#fff3c9', 'A': '#e8f6ff', '%': '#cfd8dc', 'R': '#ffd700', 'C': '#c792ff', 'B': '#ff5252' };

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  if (line) { ctx.fillText(line, x, yy); yy += lh; }
  return yy;
}

export function draw(ctx, state) {
  const meta = state.region.meta;
  ctx.fillStyle = '#0b0e1a'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textBaseline = 'top';
  if (state.view === 'end') return drawEnd(ctx, state);
  // Header
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 30px monospace';
  ctx.fillText('CAIRN OF NINE WEATHERS', 16, 10);
  ctx.font = '17px monospace'; ctx.fillStyle = '#b8c4d8';
  ctx.fillText(`seed ${state.seed}   region ${state.regionIdx + 1}/9   turn ${state.turn}   ${state.returning ? 'RETURNING — the pass has changed' : 'crossing out'}`, 16, 48);
  drawMap(ctx, state);
  drawPanel(ctx, state);
  // Log
  ctx.font = '16px monospace'; ctx.fillStyle = '#0f1626'; ctx.fillRect(16, 556, 720, 118);
  ctx.strokeStyle = '#33415e'; ctx.strokeRect(16, 556, 720, 118);
  const lines = state.log.slice(-6);
  lines.forEach((l, i) => { ctx.fillStyle = i === lines.length - 1 ? '#ffffff' : '#9fb2cc'; ctx.fillText(l.slice(0, 74), 26, 564 + i * 18); });
  ctx.fillStyle = '#7c8aa5'; ctx.font = '14px monospace';
  ctx.fillText(CREDITS, 16, 688);
  ctx.fillText('Arrows move · 1-4 stance · Tab gear · N seed', 900, 688);
}

function drawMap(ctx, state) {
  const meta = state.region.meta;
  ctx.fillStyle = meta.bg; ctx.fillRect(OX - 6, OY - 6, W * CW + 12, H * CH + 12);
  ctx.strokeStyle = meta.accent; ctx.lineWidth = 2; ctx.strokeRect(OX - 6, OY - 6, W * CW + 12, H * CH + 12);
  ctx.font = 'bold 22px monospace';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = state.region.tiles[y][x];
    ctx.fillStyle = TILE_COLOR[ch] || (ch === '#' ? meta.wall : meta.floor);
    ctx.fillText(ch === '.' ? '·' : ch, OX + x * CW, OY + y * CH);
  }
  for (const d of state.region.drops) {
    if (d.taken) continue;
    ctx.fillStyle = '#ffd700'; ctx.fillText(GEAR[d.id].glyph, OX + d.x * CW, OY + d.y * CH);
  }
  for (const f of state.region.foes) {
    if (f.hp <= 0) continue;
    const intent = intentOf(f);
    ctx.fillStyle = '#ff6b6b'; ctx.fillText(f.glyph, OX + f.x * CW, OY + f.y * CH);
    // Intent badge: the telegraph the whole tactics game hangs on.
    ctx.fillStyle = '#3a0d0d'; ctx.fillRect(OX + f.x * CW + 11, OY + f.y * CH - 4, 15, 17);
    ctx.fillStyle = '#ffb3b3'; ctx.font = 'bold 14px monospace';
    ctx.fillText(INTENTS[intent].mark, OX + f.x * CW + 13, OY + f.y * CH - 3);
    ctx.font = 'bold 22px monospace';
  }
  // The adventurer
  ctx.fillStyle = '#ffffff'; ctx.fillRect(OX + state.x * CW - 2, OY + state.y * CH - 2, 24, 26);
  ctx.fillStyle = '#0b0e1a'; ctx.fillText('@', OX + state.x * CW + 1, OY + state.y * CH);
  ctx.fillStyle = meta.accent; ctx.font = 'bold 19px monospace';
  ctx.fillText(`${state.regionIdx + 1}. ${state.region.name} — ${meta.sub}`, OX, 68);
}

function drawPanel(ctx, state) {
  const x = 756, w = 508;
  ctx.fillStyle = '#101828'; ctx.fillRect(x, 86, w, 588);
  ctx.strokeStyle = '#33415e'; ctx.strokeRect(x, 86, w, 588);
  let y = 96;
  const head = (t, c = '#ffd97a') => { ctx.fillStyle = c; ctx.font = 'bold 18px monospace'; ctx.fillText(t, x + 14, y); y += 24; };
  const body = (t, c = '#dbe6f5', size = 16) => { ctx.fillStyle = c; ctx.font = `${size}px monospace`; y = wrap(ctx, t, x + 14, y, w - 28, size + 4); };
  // The nine-region pass, at a glance
  head(state.returning ? 'THE PASS HOME (CHANGED)' : 'THE PASS — 9 CONNECTED REGIONS');
  REGIONS.forEach((r, i) => {
    const bx = x + 14 + i * 53;
    ctx.fillStyle = i === state.regionIdx ? '#ffd97a' : (state.returning && i < state.regionIdx ? '#5e4a8a' : '#1d2a44');
    ctx.fillRect(bx, y, 48, 34);
    ctx.fillStyle = i === state.regionIdx ? '#0b0e1a' : '#dbe6f5'; ctx.font = 'bold 17px monospace';
    ctx.fillText(String(i + 1), bx + 18, y + 2);
    ctx.font = '11px monospace'; ctx.fillText(r.name.split(' ').slice(-1)[0].slice(0, 7), bx + 3, y + 20);
  });
  y += 42;
  head(`QUEST: ${state.quest.verb} ${state.quest.name}`, '#ffb3b3');
  body(state.quest.clueText, '#ffe9a8');
  // HP + stance
  const hpw = Math.max(0, state.hp / state.maxHp) * 220;
  ctx.fillStyle = '#3a0d0d'; ctx.fillRect(x + 14, y, 220, 18);
  ctx.fillStyle = '#ff5252'; ctx.fillRect(x + 14, y, hpw, 18);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px monospace';
  ctx.fillText(`HP ${Math.max(0, state.hp)}/${state.maxHp}`, x + 244, y + 1);
  ctx.fillText(`kills ${state.kills} · gear ${state.gear.length}/14`, x + 348, y + 1);
  y += 26;
  STANCES.forEach((s, i) => {
    const bx = x + 14 + i * 122, on = state.stance === s.id;
    ctx.fillStyle = on ? '#ffd97a' : '#1d2a44'; ctx.fillRect(bx, y, 116, 30);
    ctx.fillStyle = on ? '#0b0e1a' : '#dbe6f5'; ctx.font = 'bold 16px monospace';
    ctx.fillText(`${s.key} ${s.name}`, bx + 10, y + 6);
  });
  y += 38;
  body(STANCES.find(s => s.id === state.stance).desc, '#9fb2cc', 15);
  // Gear pack: what you carry is what you can do
  head('PACK (Tab readies gear — TOOL rewrites)');
  body(state.gear.length ? state.gear.map(id => `${id === state.readied ? '>' : ' '}${GEAR[id].glyph} ${GEAR[id].name}`).join('   ') : '(empty — gear waits in every region)', '#b8f2c9', 15);
  const next = REGIONS[state.regionIdx + 1];
  if (next && next.gateGear) body(`Next gate: ${next.name} — ${next.hazard} danger, answered by ${GEAR[next.gateGear].name}${state.gear.includes(next.gateGear) ? ' (carried ✓)' : ' (NOT carried — crossing costs blood)'}`, '#ffc46b', 15);
  if (state.returning) body('Avalanche chokes the old road (A), ash wolves hunt the storm, shrines are cold. Reach region 1 west door (<) to end the run alive.', '#c792ff', 15);
  // Forecast: the ordinary encounter's real choice, spelled out
  y += 4;
  ctx.fillStyle = '#2a1410'; ctx.fillRect(x + 8, y, w - 16, 148);
  ctx.strokeStyle = '#ff8a50'; ctx.strokeRect(x + 8, y, w - 16, 148);
  ctx.fillStyle = '#ffc46b'; ctx.font = 'bold 17px monospace';
  ctx.fillText('ENCOUNTER — CHOOSE YOUR ANSWER', x + 16, y + 6);
  ctx.font = '15px monospace'; ctx.fillStyle = '#ffe9d6';
  forecast(state).slice(0, 7).forEach((l, i) => ctx.fillText(l.slice(0, 54), x + 16, y + 30 + i * 17));
}

const MOUNTAIN = [
  '                    /\\                    ',
  '                   /  \\      *            ',
  '                  / /\\ \\                 ',
  '                 / /  \\ \\    /\\          ',
  '            /\\  / /    \\ \\  /  \\   /\\    ',
  '           /  \\/ /  /\\  \\ \\/ /\\ \\ /  \\   ',
  '          / /\\  /  /  \\  \\  /  \\   /\\ \\  ',
  '     ____/ /  \\/  /    \\  \\/    \\ /  \\ \\ ',
  '    /____/      /______\\        /____\\  \\',
];

function drawEnd(ctx, state) {
  const won = state.outcome === 'won';
  ctx.fillStyle = won ? '#ffd97a' : '#ff6b6b'; ctx.font = 'bold 44px monospace';
  ctx.fillText(won ? 'THE PASS LETS YOU HOME' : 'THE MOUNTAIN KEEPS YOU', 180, 36);
  ctx.font = 'bold 24px monospace'; ctx.fillStyle = '#dbe6f5';
  MOUNTAIN.forEach((l, i) => ctx.fillText(l, 250, 110 + i * 30));
  ctx.font = '20px monospace'; let y = 410;
  const lines = [
    `Outcome: ${won ? `quest done — ${state.quest.verb.toLowerCase()} ${state.quest.name}, and home through the changed pass` : `died in region ${state.regionIdx + 1}/9 (${state.region.name})`}`,
    `Seed ${state.seed} · turns ${state.turn} · foes felled ${state.kills} · gear carried ${state.gear.length}/14`,
    `Pack: ${state.gear.map(id => GEAR[id].name).join(', ') || 'nothing but nerve'}`,
    'Death ends the run. Press N for a new seed — a new quest, a new pass.',
  ];
  for (const l of lines) y = wrap(ctx, l, 120, y, 1040, 28) + 6;
  ctx.fillStyle = '#7c8aa5'; ctx.font = '15px monospace';
  ctx.fillText(CREDITS, 120, 680);
}
