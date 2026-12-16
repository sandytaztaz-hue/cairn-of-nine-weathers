// world.js — generates the seeded pass: 9 connected regions in a chain,
// each a walled ASCII chamber with its hazard terrain, its foes, one piece
// of gear, and doors west/east. On the return journey the same region is
// regenerated CHANGED: avalanche walls, storm foes, reversed weather.
import { REGIONS, GEAR, FOES } from './data.js';
import { makeRng } from './rng.js';

export const W = 30, H = 17;
const HAZARD_GLYPH = { thorns: '"', scree: ':', ford: '~', vents: '^', dark: ' ', ice: '=', wind: '>', ward: '*' };

export function buildRegion(seed, idx, returning, quest) {
  const meta = REGIONS[idx];
  const rng = makeRng(`${seed}|region${idx}|${returning ? 'return' : 'out'}`);
  const tiles = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      row.push(edge ? '#' : '.');
    }
    tiles.push(row);
  }
  // Rock ribs and pine clumps: cover that breaks a lunge line.
  const ribs = rng.int(5, 8);
  for (let i = 0; i < ribs; i++) {
    let x = rng.int(3, W - 4), y = rng.int(2, H - 3);
    const len = rng.int(2, 5), dx = rng.pick([1, 0, 1]), dy = dx ? 0 : 1;
    for (let j = 0; j < len; j++) {
      if (x > 1 && x < W - 2 && y > 0 && y < H - 1) tiles[y][x] = rng.chance(0.4) ? 'T' : '#';
      x += dx; y += dy;
    }
  }
  // Hazard terrain band across the middle: the gate you need gear for.
  if (meta.hazard) {
    const gx = rng.int(12, 17);
    for (let y = 1; y < H - 1; y++)
      for (let x = gx; x < gx + 3; x++)
        if (tiles[y][x] === '.') tiles[y][x] = HAZARD_GLYPH[meta.hazard];
    // One honest gap, so the pass is never a hard lock without the gear —
    // but crossing ungated costs blood (see combat.js hazardCost).
    tiles[rng.int(3, H - 4)][gx + 1] = '.';
  }
  // Return journey: the pass has changed. Avalanche chokes the old road.
  if (returning) {
    for (let i = 0; i < 26; i++) {
      const x = rng.int(2, W - 3), y = rng.int(1, H - 2);
      if (tiles[y][x] === '.') tiles[y][x] = rng.chance(0.5) ? 'A' : '%';
    }
  }
  // Doors: west back, east onward. Region 1 west door is home.
  tiles[Math.floor(H / 2)][0] = '<';
  tiles[Math.floor(H / 2)][W - 1] = '>';
  // A shrine in odd regions: mend once, if you can reach it.
  if (idx % 2 === 0 && !returning) tiles[rng.int(2, 4)][rng.int(4, 8)] = 'S'; // shrines go cold on the return
  // Gear: the item that gates the NEXT region waits in this one, so the
  // pack you carry is always the answer to the danger ahead — if you took it.
  const drops = [];
  const nextGate = idx < 8 ? REGIONS[idx + 1].gateGear : null;
  const bonus = ['flask', 'charm', 'kite', 'gloves', 'map', 'tea'];
  const dropId = nextGate || bonus[idx % bonus.length];
  drops.push({ id: dropId, x: rng.int(4, 10), y: rng.int(2, H - 3) });
  if (idx === 0) drops.push({ id: 'flask', x: 5, y: 3 });
  // Foes native to the region; on the return, ash wolves hunt the storm.
  const foes = [];
  const native = FOES.filter(f => f.home.includes(idx));
  const pool = returning ? FOES.filter(f => f.home.length === 0) : (native.length ? native : [FOES[0]]);
  const count = 2 + (idx > 5 ? 1 : 0) + (returning ? 1 : 0);
  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    foes.push({
      glyph: base.glyph, name: base.name, hp: base.hp, maxHp: base.hp, dmg: base.dmg,
      intents: base.intents, intentAt: rng.int(0, base.intents.length - 1),
      x: rng.int(14, W - 4), y: rng.int(2, H - 3), staggered: 0, blind: 0,
    });
  }
  // The quest itself waits at the summit shrine (region 9).
  let questTile = null;
  if (idx === 8 && !returning) {
    questTile = { x: W - 4, y: Math.floor(H / 2), kind: quest.kind };
    tiles[questTile.y][questTile.x] = quest.kind === 'beast' ? 'B' : quest.kind === 'curse' ? 'C' : 'R';
  }
  return { idx, meta, tiles, foes, drops, questTile, returning,
           name: returning ? `${meta.name} — storm-torn` : meta.name };
}

export function tileAt(region, x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return '#';
  return region.tiles[y][x];
}
export function solid(ch) { return ch === '#' || ch === 'T' || ch === 'A'; }
export function gearName(id) { return GEAR[id] ? GEAR[id].name : id; }
