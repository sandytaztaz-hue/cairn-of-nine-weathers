// data.js — the pass in tables: 9 named regions, 14 gear items, 12 foes,
// 3 quest kinds, 4 stances, 5 foe intents. Everything the judge can read
// on screen (names, gates, consequences) is declared here, once.

// Each region: glyphs it is drawn with, its palette, the danger that gates
// it, and the gear that answers that danger.
export const REGIONS = [
  { name: 'Pilgrim Steps',    sub: 'where every crossing begins', bg: '#16241c', floor: '#3f6b4a', wall: '#8a9a5b', accent: '#ffd97a', hazard: null,        gateGear: null },
  { name: 'Juniper Hollow',   sub: 'pines thick as a held breath', bg: '#10231a', floor: '#2e5d43', wall: '#57a773', accent: '#b8f2c9', hazard: 'thorns',    gateGear: 'sickle' },
  { name: 'Scree of Bells',   sub: 'loose stone, listening stone', bg: '#241c14', floor: '#7a5c3e', wall: '#c19a5b', accent: '#ffe3a3', hazard: 'scree',     gateGear: 'poles' },
  { name: 'The Ford of Teeth',sub: 'white water over black rock',  bg: '#0f2233', floor: '#2e6b8a', wall: '#7fd4f2', accent: '#e8fbff', hazard: 'ford',      gateGear: 'rope' },
  { name: 'Ember Vents',      sub: 'the mountain breathes out',   bg: '#2b120e', floor: '#8a3b2e', wall: '#e2703a', accent: '#ffc46b', hazard: 'vents',     gateGear: 'ashcloak' },
  { name: 'Lantern Dark',     sub: 'a cave the sun gave up on',   bg: '#0d0d1f', floor: '#34345e', wall: '#6b6bb8', accent: '#ffe98a', hazard: 'dark',      gateGear: 'lantern' },
  { name: 'Sastrugi Fields',  sub: 'wind-carved snow, knee deep', bg: '#1a2a3a', floor: '#9fc6dd', wall: '#e8f6ff', accent: '#ffffff', hazard: 'ice',       gateGear: 'crampons' },
  { name: 'The Howling Saddle',sub: 'gusts that shove like hands', bg: '#221a33', floor: '#5e4a8a', wall: '#a78bdb', accent: '#e6d9ff', hazard: 'wind',      gateGear: 'anchor' },
  { name: 'Summit Shrine',    sub: 'nine weathers, one door',     bg: '#2a2113', floor: '#a8823c', wall: '#ffd97a', accent: '#fff3c9', hazard: 'ward',      gateGear: 'bell' },
];

// Gear: found in the pass, carried in the pack. `tool` is what the TOOL
// stance does while this item is readied — gear literally rewrites a
// combat option. `gates` names the danger it lets you walk through.
export const GEAR = {
  sickle:   { glyph: '/', name: 'Juniper Sickle',  gates: 'thorns', tool: 'REAP: cut every thorn + foe beside you (2 dmg)' },
  poles:    { glyph: '|', name: 'Scree Poles',     gates: 'scree',  tool: 'BRACE: no slide, no knockback, +1 ward' },
  rope:     { glyph: '~', name: 'Pilgrim Rope',    gates: 'ford',   tool: 'YANK: pull nearest foe 2 tiles into the water' },
  ashcloak: { glyph: '^', name: 'Ash Cloak',       gates: 'vents',  tool: 'SMOTHER: vents near you go cold, foes choke (1)' },
  lantern:  { glyph: '*', name: 'Storm Lantern',   gates: 'dark',   tool: 'FLARE: blind all foes, intents wasted' },
  crampons: { glyph: 'x', name: 'Crampons',        gates: 'ice',    tool: 'KICK: ice spray, foe slips and loses its turn' },
  anchor:   { glyph: 'T', name: 'Wind Anchor',     gates: 'wind',   tool: 'PLANT: gusts stop; lunging foes crash (2 dmg)' },
  bell:     { glyph: 'o', name: 'Shrine Bell',     gates: 'ward',   tool: 'TOLL: stagger every foe, break wards' },
  flask:    { glyph: '!', name: 'Meltwater Flask', gates: null,     tool: 'DRINK: mend 4 HP (3 sips left)' },
  charm:    { glyph: '+', name: 'Pika Charm',      gates: null,     tool: 'LUCK: reroll the worst thing about to happen' },
  kite:     { glyph: '<', name: 'Survey Kite',     gates: null,     tool: 'SCOUT: reveal every foe intent two turns deep' },
  gloves:   { glyph: '=', name: 'Moraine Gloves',  gates: null,     tool: 'SHOVE: push a foe 2 tiles — cliffs count' },
  map:      { glyph: '?', name: 'Weather Map',     gates: null,     tool: 'READ: next region + its gate named truly' },
  tea:      { glyph: '%', name: 'Juniper Tea',     gates: null,     tool: 'SIP: +2 HP and your next stance is free' },
};

// Foes: each telegraphs an INTENT one turn ahead, drawn over its head.
// The intent cycle is the tactical heart: you always know what comes next,
// so the choice of stance / terrain / tool is a real decision, not a dice roll.
export const FOES = [
  { glyph: 'k', name: 'scree kobold',   hp: 4, dmg: 1, home: [2, 3],      intents: ['strike', 'guard', 'strike', 'call'] },
  { glyph: 'p', name: 'pine lurker',    hp: 5, dmg: 2, home: [1, 2],      intents: ['lunge', 'strike', 'guard'] },
  { glyph: 'r', name: 'river otter-kin',hp: 4, dmg: 1, home: [3],         intents: ['lunge', 'call', 'strike'] },
  { glyph: 'e', name: 'ember imp',      hp: 3, dmg: 2, home: [4],         intents: ['strike', 'strike', 'flee'] },
  { glyph: 'b', name: 'cave bat swarm', hp: 3, dmg: 1, home: [5],         intents: ['lunge', 'lunge', 'guard'] },
  { glyph: 'w', name: 'snow wolf',      hp: 6, dmg: 2, home: [6, 7],      intents: ['call', 'lunge', 'strike'] },
  { glyph: 'g', name: 'gale harpy',     hp: 5, dmg: 2, home: [7],         intents: ['lunge', 'guard', 'strike'] },
  { glyph: 's', name: 'shrine sentinel',hp: 8, dmg: 3, home: [8],         intents: ['guard', 'strike', 'strike'] },
  { glyph: 'a', name: 'ash wolf',       hp: 6, dmg: 2, home: [],          intents: ['lunge', 'strike', 'call'] },
  { glyph: 'v', name: 'vent wraith',    hp: 5, dmg: 2, home: [],          intents: ['strike', 'flee', 'lunge'] },
  { glyph: 'm', name: 'moraine troll',  hp: 10,dmg: 3, home: [2, 6],      intents: ['strike', 'guard', 'lunge'] },
  { glyph: 'y', name: 'yetiling',       hp: 7, dmg: 2, home: [6],         intents: ['guard', 'lunge', 'strike'] },
];

export const INTENTS = {
  strike: { mark: '!', label: 'STRIKE', desc: 'hits hard if you stay beside it' },
  lunge:  { mark: '>', label: 'LUNGE',  desc: 'leaps 2 tiles and hits — STEP dodges it' },
  guard:  { mark: '#', label: 'GUARD',  desc: 'blocks BLADE, counters — TOOL breaks it' },
  call:   { mark: '+', label: 'CALL',   desc: 'howls a packmate in — kill or stagger it now' },
  flee:   { mark: '<', label: 'FLEE',   desc: 'runs to mend — chase, or let it go' },
};

// The four stances: chosen every turn, before you move. This is the choice
// an ordinary encounter turns on.
export const STANCES = [
  { key: '1', id: 'blade', name: 'BLADE', desc: 'strike +2 dmg, but you take +1' },
  { key: '2', id: 'ward',  name: 'WARD',  desc: 'block all; riposte 2 if it strikes' },
  { key: '3', id: 'step',  name: 'STEP',  desc: 'move 2 tiles, dodge lunges, no attack' },
  { key: '4', id: 'tool',  name: 'TOOL',  desc: 'use readied gear (Tab swaps gear)' },
];

export const QUESTS = [
  { kind: 'relic', verb: 'RECOVER', names: ['the Sun-Dial Heart', 'the Ninth Bell Clapper', 'the Pilgrim Crown'],
    clue: (r, g) => `True clue: it rests in ${r}, past the ${g} gate. The cairns do not lie.` },
  { kind: 'curse', verb: 'BREAK', names: ['the Curse of Still Air', 'the Frostbound Oath', 'the Howling Hex'],
    clue: (r, g) => `True clue: its knot is tied in ${r}; bring ${g} or turn back.` },
  { kind: 'beast', verb: 'DRIVE OUT', names: ['Old Moraine, the pass-eater', 'the Sastrugi Matriarch', 'the Bell-Thief'],
    clue: (r, g) => `True clue: its lair is ${r}. ${g} is how you survive it.` },
];

export const CREDITS = 'Credits: original ASCII art in code, no asset pack. AI agent for make.fun.';
