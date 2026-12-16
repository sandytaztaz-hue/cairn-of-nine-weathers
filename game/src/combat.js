// combat.js — the tactical core. Every foe telegraphs its INTENT a turn
// ahead; the player answers with a STANCE (blade / ward / step / tool),
// terrain, and the gear readied in hand. Ordinary encounters are decided
// by that answer, never by a hidden dice roll: forecast() spells out what
// each stance will do against the intent on screen, before you commit.
import { INTENTS, GEAR } from './data.js';
import { tileAt, solid, W, H } from './world.js';

export const intentOf = (foe) => foe.intents[foe.intentAt % foe.intents.length];
export const adjacent = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function nearestFoe(state) {
  let best = null;
  for (const f of state.region.foes)
    if (f.hp > 0 && (!best || dist(state, f) < dist(state, best))) best = f;
  return best;
}

// What each stance does RIGHT NOW, against the nearest foe's telegraphed
// intent, on this terrain, with this gear readied. This panel is the game.
export function forecast(state) {
  const foe = nearestFoe(state);
  const gear = GEAR[state.readied];
  if (!foe) return ['No foe near. Walk the pass;', 'the next region is east (>).'];
  const intent = intentOf(foe), d = dist(state, foe);
  const lines = [`${foe.name} ${foe.hp}/${foe.maxHp}HP will ${INTENTS[intent].label}`];
  lines.push(`  ${INTENTS[intent].desc}`);
  lines.push(`[1] BLADE hit ${d === 1 ? 4 : '(step in first)'}, take ${intent === 'strike' && d === 1 ? foe.dmg + 1 : 0}`);
  lines.push(`[2] WARD  block all${intent === 'strike' ? ', riposte 2' : ''}${intent === 'call' ? ' — but the call lands!' : ''}`);
  lines.push(`[3] STEP  move 2${intent === 'lunge' ? ', dodge the lunge clean' : ''}`);
  lines.push(`[4] TOOL  ${gear ? gear.tool : 'bare hands: shove 1 tile'}`);
  if (intent === 'guard') lines.push('  GUARD eats BLADE — TOOL or STEP wins here.');
  if (intent === 'lunge') lines.push('  LUNGE reaches 4 — STEP dodges, WARD ripostes.');
  if (intent === 'call') lines.push('  CALL lands unless it dies or staggers NOW.');
  return lines;
}

// Crossing a hazard band without its gear costs blood; with it, free.
// Gear gates danger — and the forecast/clue always name the price first.
export function hazardCost(state, ch) {
  const meta = state.region.meta;
  const glyphs = { thorns: '"', scree: ':', ford: '~', vents: '^', ice: '=', wind: '>', ward: '*' };
  if (!meta.hazard || glyphs[meta.hazard] !== ch) return 0;
  return state.gear.includes(meta.gateGear) ? 0 : 1;
}

export function playerStrike(state, foe) {
  const intent = intentOf(foe);
  let dmg = state.stance === 'blade' ? 4 : 2;
  if (intent === 'guard' && state.stance !== 'tool') {
    state.log.push(`${foe.name} GUARDS — your blow glances off. TOOL breaks a guard.`);
    return;
  }
  foe.hp -= dmg;
  state.log.push(`You hit the ${foe.name} for ${dmg}${foe.hp <= 0 ? ' — it falls!' : ` (${foe.hp} HP left)`}.`);
  if (foe.hp <= 0) state.kills++;
}

// The TOOL stance: the readied gear rewrites this one option.
export function useTool(state) {
  const foe = nearestFoe(state), id = state.readied;
  const hurt = (f, n, why) => { f.hp -= n; state.log.push(why); if (f.hp <= 0) state.kills++; };
  switch (id) {
    case 'lantern': state.region.foes.forEach(f => f.blind = 2);
      state.log.push('FLARE! The lantern blinds every foe — intents wasted.'); break;
    case 'bell': state.region.foes.forEach(f => { f.staggered = 1; });
      state.log.push('TOLL! The shrine bell staggers every foe in earshot.'); break;
    case 'flask': case 'tea': state.hp = Math.min(state.maxHp, state.hp + (id === 'tea' ? 2 : 4));
      state.log.push(`You drink deep. HP ${state.hp}/${state.maxHp}.`); break;
    case 'rope': if (foe) { foe.x = Math.max(1, foe.x - 2); hurt(foe, 1, `YANK! The rope drags the ${foe.name} into the shallows (1).`); } break;
    case 'sickle': state.region.foes.filter(f => adjacent(state, f)).forEach(f => hurt(f, 2, `REAP! The sickle cuts the ${f.name} (2).`));
      state.log.push('Thorns fall in a ring around you.'); break;
    case 'gloves': if (foe) { foe.x = Math.min(W - 2, foe.x + 2); hurt(foe, 1, `SHOVE! The ${foe.name} crashes back (1).`); } break;
    case 'crampons': if (foe) { foe.staggered = 1; hurt(foe, 1, `KICK! Ice spray — the ${foe.name} slips (1, loses turn).`); } break;
    case 'anchor': state.region.foes.forEach(f => { if (intentOf(f) === 'lunge') hurt(f, 2, `PLANT! The lunging ${f.name} crashes into the anchor (2).`); });
      state.log.push('The wind anchor bites. Gusts stop.'); break;
    case 'ashcloak': state.region.foes.filter(f => dist(state, f) <= 3).forEach(f => hurt(f, 1, `SMOTHER! Ash chokes the ${f.name} (1).`)); break;
    case 'kite': state.log.push('SCOUT: ' + state.region.foes.filter(f => f.hp > 0)
      .map(f => `${f.name} ${INTENTS[intentOf(f)].label} then ${INTENTS[f.intents[(f.intentAt + 1) % f.intents.length]].label}`).join('; ')); break;
    case 'map': state.log.push('READ: the Weather Map names the next gate truly — see the panel.'); break;
    case 'charm': state.hp = Math.min(state.maxHp, state.hp + 1);
      state.log.push('LUCK: the pika charm turns the worst aside (+1 HP).'); break;
    default: if (foe && adjacent(state, foe)) hurt(foe, 1, `Bare hands shove the ${foe.name} (1).`);
      else state.log.push('Bare hands, nothing in reach. Ready some gear (Tab).');
  }
}

// Foes act on the intent they telegraphed. Your stance is the answer.
export function foeTurn(state) {
  for (const foe of state.region.foes) {
    if (foe.hp <= 0) continue;
    const intent = intentOf(foe);
    foe.intentAt++;
    if (foe.staggered > 0) { foe.staggered--; state.log.push(`The ${foe.name} is staggered — ${INTENTS[intent].label} wasted.`); continue; }
    if (foe.blind > 0) { foe.blind--; state.log.push(`Blinded, the ${foe.name} swings at air.`); continue; }
    const d = dist(state, foe);
    if (intent === 'call' && d <= 8) {
      const pack = { ...foe, hp: foe.maxHp, x: Math.min(W - 2, foe.x + 2), y: foe.y, intentAt: 0 };
      state.region.foes.push(pack);
      state.log.push(`The ${foe.name} CALLS — a packmate bounds in! WARD would not have stopped that.`);
      continue;
    }
    if (intent === 'flee') { foe.hp = Math.min(foe.maxHp, foe.hp + 2); stepToward(state, foe, -1);
      state.log.push(`The ${foe.name} flees to mend (+2 HP). Chase it or let it go.`); continue; }
    if (intent === 'guard') { state.log.push(`The ${foe.name} guards, watching your hands.`); continue; }
    if (intent === 'lunge' && d <= 4) {
      if (state.stance === 'step') { state.log.push(`The ${foe.name} LUNGES — your STEP leaves it biting snow!`); stepToward(state, foe, 1); continue; }
      stepToward(state, foe, 1); stepToward(state, foe, 1);
      hitPlayer(state, foe, foe.dmg, 'lunges into you');
      continue;
    }
    if (d === 1) hitPlayer(state, foe, foe.dmg + (state.stance === 'blade' ? 1 : 0), 'strikes');
    else stepToward(state, foe, 1);
  }
}

function hitPlayer(state, foe, dmg, how) {
  if (state.stance === 'ward') {
    foe.hp -= 2;
    state.log.push(`The ${foe.name} ${how} — WARD blocks all, riposte 2${foe.hp <= 0 ? ', it falls!' : ''}.`);
    if (foe.hp <= 0) state.kills++;
    return;
  }
  state.hp -= dmg;
  state.log.push(`The ${foe.name} ${how} for ${dmg}. HP ${Math.max(0, state.hp)}/${state.maxHp}.`);
}

function stepToward(state, foe, dir) {
  const dx = Math.sign(state.x - foe.x) * dir, dy = Math.sign(state.y - foe.y) * dir;
  const tries = Math.abs(state.x - foe.x) > Math.abs(state.y - foe.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
  for (const [mx, my] of tries) {
    const nx = foe.x + mx, ny = foe.y + my;
    if (!solid(tileAt(state.region, nx, ny)) && !(nx === state.x && ny === state.y)) { foe.x = nx; foe.y = ny; return; }
  }
}
