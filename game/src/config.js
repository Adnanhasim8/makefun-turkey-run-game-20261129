// config.js — every number and name that defines Turkey Run: the 7 Escape Zones,
// the 12 Feast Foods, the 5 Hazards, Farmer Jed's 4 Moods, and the tuning.
export const VIEW = { width: 1280, height: 800 };
export const LANES = 3;
export const LANE_X = [400, 640, 880]; // lane centres on the 1280-wide canvas
export const GROUND_Y = 640;
export const ESCAPE_DISTANCE = 3000; // metres to Freedom Woods: reach it and the turkey lives

export const ZONES = [
  { name: '1 · FARMYARD',        from: 0,    sky: '#f7b267', ground: '#8a5a2b', accent: '#e07a3f' },
  { name: '2 · CORNFIELD',       from: 430,  sky: '#f2c14e', ground: '#7a6a1f', accent: '#d9a441' },
  { name: '3 · PUMPKIN PATCH',   from: 860,  sky: '#ef8354', ground: '#6b3f1d', accent: '#c96a2e' },
  { name: '4 · HAY BARN',        from: 1290, sky: '#d9a05b', ground: '#5d3a1a', accent: '#a9713a' },
  { name: '5 · KITCHEN GARDEN',  from: 1720, sky: '#e8a87c', ground: '#4f6b2f', accent: '#7ba05b' },
  { name: '6 · THE KITCHEN',     from: 2150, sky: '#c96f4a', ground: '#3d2b26', accent: '#b3543f' },
  { name: '7 · FREEDOM WOODS',   from: 2580, sky: '#7fb069', ground: '#2f5233', accent: '#588157' },
];

// The 12 Feast Foods: collect every type once for the Full Feast bonus (+500).
export const FOODS = [
  { id: 'corn',       label: 'Corn on the Cob',  emoji: '🌽', colour: '#ffd23f' },
  { id: 'pumpkin',    label: 'Pumpkin Slice',    emoji: '🎃', colour: '#ff7b00' },
  { id: 'cranberry',  label: 'Cranberries',      emoji: '🍒', colour: '#c1121f' },
  { id: 'roll',       label: 'Dinner Roll',      emoji: '🥖', colour: '#e8b04b' },
  { id: 'gravy',      label: 'Gravy Boat',       emoji: '🥣', colour: '#8a5a2b' },
  { id: 'stuffing',   label: 'Stuffing',         emoji: '🍞', colour: '#d9a441' },
  { id: 'sweetpotato',label: 'Sweet Potato',     emoji: '🍠', colour: '#e07a3f' },
  { id: 'greenbeans', label: 'Green Beans',      emoji: '🫘', colour: '#588157' },
  { id: 'apple',      label: 'Apple Pie Slice',  emoji: '🥧', colour: '#d62828' },
  { id: 'drumstick',  label: 'Golden Drumstick', emoji: '🍗', colour: '#f4a259' },
  { id: 'salad',      label: 'Harvest Salad',    emoji: '🥗', colour: '#7fb069' },
  { id: 'cider',      label: 'Apple Cider',      emoji: '🧃', colour: '#e9c46a' },
];

// The 5 Hazards. kind decides how the turkey beats it: jump it, switch lane, or dash through it.
export const HAZARDS = {
  knife:   { label: 'Carving Knife',  beat: 'JUMP',  colour: '#c0c8d0', width: 54, height: 96 },
  oven:    { label: 'Oven Blast',     beat: 'JUMP',  colour: '#ff5400', width: 110, height: 130 },
  pumpkin: { label: 'Rolling Pumpkin',beat: 'SWITCH', colour: '#ff7b00', width: 84, height: 84 },
  net:     { label: "Farmer's Net",   beat: 'DASH',   colour: '#a47148', width: 96, height: 110 },
  slick:   { label: 'Gravy Slick',    beat: 'SWITCH', colour: '#7a4a21', width: 110, height: 30 },
};

// Farmer Jed's 4 Moods, driven by how far behind he is (the gap in metres).
export const FARMER_MOODS = [
  { name: 'SEARCHING', maxGap: 999, colour: '#8a8a8a', taunt: 'Where did that bird go?' },
  { name: 'SPOTTED',   maxGap: 18,  colour: '#e9c46a', taunt: 'There you are, dinner!' },
  { name: 'CHASING',   maxGap: 10,  colour: '#ef8354', taunt: 'Come back here, turkey!' },
  { name: 'CORNERED',  maxGap: 4,   colour: '#d62828', taunt: 'DINNER TIME!' },
];

export const TUNING = {
  startSpeed: 300,        // px/s of world scroll
  maxSpeed: 620,
  speedPerZone: 42,
  featherLives: 3,        // the turkey's 3 Feathers
  startGap: 26,           // metres between turkey and Farmer Jed
  gapDrainPerSecond: 0.55,// the farmer always gains, slowly
  gapGainPerFood: 1.6,    // every food eaten pushes him back
  gapGainNearMiss: 2.2,   // a near miss pushes him back further
  gapLossOnHit: 6,        // a hit lets him close in fast
  foodScore: 50,
  nearMissScore: 25,
  fullFeastBonus: 500,
  dashCooldown: 3.0,      // Gobble Burst cooldown, seconds
  dashDuration: 0.45,
  invulnerable: 1.6,      // seconds of grace after a hit
  jumpVelocity: 980,
  gravity: 2600,
  spawnEvery: 0.95,       // seconds between spawns, shrinking per zone
  spawnShrinkPerZone: 0.04,
};

export function zoneFor(distance) {
  let zone = ZONES[0];
  for (const z of ZONES) if (distance >= z.from) zone = z;
  return zone;
}

export function farmerMood(gap) {
  let mood = FARMER_MOODS[0];
  for (const m of FARMER_MOODS) if (gap <= m.maxGap) mood = m;
  return mood;
}
