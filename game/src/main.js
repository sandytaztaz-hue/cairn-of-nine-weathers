// main.js — game state and turn flow. One adventurer (@), one seed, one
// quest: cross 9 connected regions, do the quest at the summit, then come
// home through a pass that has changed. Death ends the run.
import { REGIONS, GEAR, QUESTS } from './data.js';
import { buildRegion, tileAt, solid } from './world.js';
import { foeTurn, useTool, playerStrike, hazardCost, adjacent } from './combat.js';
import { draw } from './render.js';
import { makeRng, WORDS } from './rng.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');

export function newRun(seed) {
  const rng = makeRng(seed);
  const q = QUESTS[rng.int(0, 2)];
  const quest = { kind: q.kind, verb: q.verb, name: rng.pick(q.names) };
  quest.clueText = q.clue('region 9, the Summit Shrine', GEAR.bell.name);
  const state = {
    seed, quest, regionIdx: 0, returning: false, view: 'play', outcome: null,
    x: 2, y: 8, hp: 14, maxHp: 14, stance: 'blade', gear: [], readied: null,
    turn: 0, kills: 0, log: [`Seed ${seed}: ${quest.verb} ${quest.name}.`, quest.clueText,
      'Gear in each region answers the next region\'s danger. Take it.'],
    region: null, shrineUsed: {},
  };
  state.region = buildRegion(seed, 0, false, quest);
  return state;
}

let state = newRun(new URLSearchParams(location.search).get('seed') || 'cairn-9');

function enterRegion(idx, fromWest) {
  state.regionIdx = idx;
  state.region = buildRegion(state.seed, idx, state.returning, state.quest);
  state.x = fromWest ? 1 : 28; state.y = 8;
  state.log.push(`Region ${idx + 1}/9: ${state.region.name}. ${REGIONS[idx].sub}.`);
  if (state.returning) state.log.push('The pass has changed: avalanche, ash wolves, cold shrines.');
}

function endRun(won) {
  state.view = 'end'; state.outcome = won ? 'won' : 'dead';
}

function takeTurn() {
  state.turn++;
  foeTurn(state);
  if (state.hp <= 0) { state.log.push('You fall. The cairns add one more stone.'); endRun(false); }
  state.log = state.log.slice(-30);
  draw(ctx, state);
}

function move(dx, dy) {
  if (state.view !== 'play') return;
  const steps = state.stance === 'step' ? 2 : 1;
  for (let s = 0; s < steps; s++) {
    const nx = state.x + dx, ny = state.y + dy;
    const foe = state.region.foes.find(f => f.hp > 0 && f.x === nx && f.y === ny);
    if (foe) {
      if (state.stance === 'tool') useTool(state); else playerStrike(state, foe);
      break;
    }
    const ch = tileAt(state.region, nx, ny);
    if (ch === '>' && state.regionIdx < 8 && !state.returning) { enterRegion(state.regionIdx + 1, true); break; }
    if (ch === '<') {
      if (state.returning && state.regionIdx === 0) { endRun(true); draw(ctx, state); return; }
      if (state.regionIdx > 0) { enterRegion(state.regionIdx - 1, false); break; }
    }
    if (ch === '>' && state.returning) { state.log.push('East is the summit. Home is west (<), through the changed pass.'); break; }
    if (solid(ch)) { state.log.push('Rock. The pass says no.'); break; }
    const cost = hazardCost(state, ch);
    if (cost) { state.hp -= cost; state.log.push(`${state.region.meta.hazard} bites for ${cost} — ${GEAR[state.region.meta.gateGear].name} would make this free.`); }
    state.x = nx; state.y = ny;
    // Pickups, shrines, the quest itself
    for (const d of state.region.drops) {
      if (!d.taken && d.x === nx && d.y === ny) {
        d.taken = true;
        if (!state.gear.includes(d.id)) state.gear.push(d.id);
        state.readied = d.id;
        state.log.push(`Took the ${GEAR[d.id].name}. TOOL now: ${GEAR[d.id].tool}`);
      }
    }
    if (ch === 'S' && !state.shrineUsed[state.regionIdx] && !state.returning) {
      state.shrineUsed[state.regionIdx] = true;
      state.hp = Math.min(state.maxHp, state.hp + 5);
      state.log.push(`The shrine mends you. HP ${state.hp}/${state.maxHp}.`);
    }
    if (state.region.questTile && nx === state.region.questTile.x && ny === state.region.questTile.y) {
      state.returning = true;
      state.log.push(`QUEST DONE: ${state.quest.verb.toLowerCase()} ${state.quest.name}! Now turn back —`);
      state.log.push('the pass is CHANGED. Reach region 1\'s west door (<) alive.');
      enterRegion(8, false); state.x = 26;
      break;
    }
  }
  takeTurn();
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'n') { state = newRun(WORDS[Math.floor(Math.random() * WORDS.length)] + '-' + Math.floor(Math.random() * 99)); draw(ctx, state); return; }
  if (state.view !== 'play') return;
  const stances = { '1': 'blade', '2': 'ward', '3': 'step', '4': 'tool' };
  if (stances[k]) {
    state.stance = stances[k];
    if (k === '4') { useTool(state); takeTurn(); } else draw(ctx, state);
    return;
  }
  if (k === 'tab') {
    e.preventDefault();
    if (state.gear.length) {
      const i = state.gear.indexOf(state.readied);
      state.readied = state.gear[(i + 1) % state.gear.length];
      state.log.push(`Readied the ${GEAR[state.readied].name}. TOOL: ${GEAR[state.readied].tool}`);
    }
    draw(ctx, state); return;
  }
  const dirs = { arrowup: [0, -1], w: [0, -1], k: [0, -1], arrowdown: [0, 1], s: [0, 1], j: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0], h: [-1, 0], arrowright: [1, 0], d: [1, 0], l: [1, 0] };
  if (dirs[k]) { e.preventDefault(); move(...dirs[k]); }
  else if (k === '.' || k === ' ') takeTurn();
});

// Screenshot staging (?shot=1..4): real game states, arranged so each
// required thing is on screen — encounter choice, map+quest+gear,
// the changed return, the run's end.
function stage(n) {
  state = newRun('cairn-9');
  const give = (ids) => { state.gear = ids.slice(); state.readied = ids[ids.length - 1]; };
  if (n === 1) {
    enterRegion(4, true); give(['sickle', 'poles', 'rope', 'ashcloak', 'lantern']);
    state.x = 13; state.y = 8; state.hp = 11; state.turn = 47; state.kills = 5; state.stance = 'ward';
    const f = state.region.foes[0]; f.x = 14; f.y = 8; f.intentAt = f.intents.indexOf('strike');
    const g = state.region.foes[1]; if (g) { g.x = 17; g.y = 5; }
    state.log = ['Region 5/9: Ember Vents. The mountain breathes out.',
      'Took the Storm Lantern. TOOL now: FLARE blinds every foe.',
      'The ember imp telegraphs STRIKE (!). BLADE trades blood,',
      'WARD ripostes, STEP slips away, TOOL flares the lantern.',
      'Four real answers. Choose one: keys 1-4, then move.'];
  } else if (n === 2) {
    enterRegion(6, true); give(['sickle', 'poles', 'rope', 'ashcloak', 'lantern', 'crampons', 'kite']);
    state.x = 8; state.y = 9; state.hp = 12; state.turn = 83; state.kills = 9; state.stance = 'tool';
    const f = state.region.foes[0]; f.x = 12; f.y = 9; f.intentAt = Math.max(0, f.intents.indexOf('call'));
    state.log = ['Region 7/9: Sastrugi Fields — wind-carved snow.',
      'Crampons carried: the ice band (=) costs nothing.',
      'A snow wolf will CALL (+): WARD will not stop the pack.',
      'TOOL (kite) scouts intents two turns deep. Or kill it now.'];
  } else if (n === 3) {
    state.returning = true; enterRegion(6, false);
    give(['sickle', 'poles', 'rope', 'ashcloak', 'lantern', 'crampons', 'bell']);
    state.x = 20; state.y = 8; state.hp = 8; state.turn = 141; state.kills = 14; state.stance = 'step';
    const f = state.region.foes[0]; f.x = 17; f.y = 8; f.intentAt = Math.max(0, f.intents.indexOf('lunge'));
    state.log = ['QUEST DONE at the Summit Shrine. Now home — changed.',
      'Avalanche (A) chokes the road you walked out on.',
      'Ash wolves hunt the storm; shrines have gone cold.',
      'Reach region 1 west door (<) alive to end the run.'];
  } else if (n === 4) {
    give(['sickle', 'poles', 'rope', 'ashcloak', 'lantern', 'crampons', 'anchor', 'bell']);
    state.turn = 196; state.kills = 21; state.hp = 6; endRun(true);
  }
  draw(ctx, state);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stage(Number(shot)); else draw(ctx, state);
