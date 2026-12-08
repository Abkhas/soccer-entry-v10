// Summit Cup Final — shared constants, teams, players and the staged shot story.
// HIGHFELL (ice-blue) vs DUNMOOR (charcoal + amber). All names invented.
export const PITCH = { len: 105, wid: 68, goalW: 7.32, goalH: 2.44 };
export const HALF_LEN = 45 * 60;          // seconds of match time per half
export const ET_LEN = 15 * 60;            // extra-time half
export const FULL_REG = 90 * 60;
export const FULL_AET = 120 * 60;

export const HOME = {
  name: 'HIGHFELL', short: 'HIG', kit: 0x7fc4e8, trim: 0xffffff, shorts: 0x1d4e6b,
  shape: '4-3-3',
  players: [
    { n: 1,  name: 'FROST',  pos: 'GK',  x: -49, z: 0 },
    { n: 2,  name: 'SLADE',  pos: 'RB',  x: -32, z: 22 },
    { n: 3,  name: 'BRACK',  pos: 'CB',  x: -36, z: 8 },
    { n: 4,  name: 'KETTLE', pos: 'CB',  x: -36, z: -8 },
    { n: 5,  name: 'WYNN',   pos: 'LB',  x: -32, z: -22 },
    { n: 6,  name: 'MARLOW', pos: 'CDM', x: -18, z: 0 },
    { n: 7,  name: 'PIKE',   pos: 'RW',  x: -2,  z: 24 },
    { n: 8,  name: 'HALE',   pos: 'CM',  x: -12, z: 10 },
    { n: 9,  name: 'ASHBY',  pos: 'ST',  x: 6,   z: 0 },
    { n: 10, name: 'CORVIN', pos: 'CAM', x: -8,  z: -10 },
    { n: 11, name: 'TARN',   pos: 'LW',  x: -2,  z: -24 },
  ],
  subs: [
    { n: 14, name: 'FELL',  pos: 'ST' },
    { n: 15, name: 'BIRCH', pos: 'CM' },
    { n: 16, name: 'SLOAN', pos: 'CB' },
  ],
};
export const AWAY = {
  name: 'DUNMOOR', short: 'DUN', kit: 0x2b2b33, trim: 0xf5a623, shorts: 0x111114,
  shape: '4-4-2',
  players: [
    { n: 1,  name: 'GRIM',   pos: 'GK',  x: 49, z: 0 },
    { n: 2,  name: 'HOLT',   pos: 'RB',  x: 32, z: -22 },
    { n: 3,  name: 'DRAY',   pos: 'CB',  x: 36, z: -8 },
    { n: 4,  name: 'MOSS',   pos: 'CB',  x: 36, z: 8 },
    { n: 5,  name: 'KEENE',  pos: 'LB',  x: 32, z: 22 },
    { n: 6,  name: 'VOSS',   pos: 'CDM', x: 18, z: 0 },
    { n: 7,  name: 'REED',   pos: 'RM',  x: 8,  z: -24 },
    { n: 8,  name: 'FALK',   pos: 'CM',  x: 14, z: -10 },
    { n: 9,  name: 'ORRIN',  pos: 'ST',  x: 24, z: 4 },
    { n: 10, name: 'SABLE',  pos: 'CM',  x: 14, z: 10 },
    { n: 11, name: 'WREN',   pos: 'LM',  x: 8,  z: 24 },
  ],
  subs: [
    { n: 14, name: 'DUSK',  pos: 'ST' },
    { n: 15, name: 'FERN',  pos: 'CM' },
    { n: 16, name: 'CLAY',  pos: 'CB' },
  ],
};

// The one match, told in four shots. Clock in seconds; score [home, away].
export const STORY = {
  1: { clock: 23 * 60 + 41, half: '1ST HALF', score: [0, 0], note: 'RISING SHOT' },
  2: { clock: 58 * 60 + 12, half: '2ND HALF', score: [1, 0], note: 'OFFSIDE — NO GOAL' },
  3: { clock: 79 * 60 + 3,  half: '2ND HALF', score: [1, 1], note: 'PROOF' },
  4: { clock: 120 * 60,     half: 'FULL TIME (AET)', score: [2, 1], note: 'FULL TIME' },
};
export const SCORERS = [
  { min: 58, who: 'ASHBY (HIG)', how: 'low drive, near post' },
  { min: 71, who: 'ORRIN (DUN)', how: 'header, far post — VAR: GOAL STANDS' },
  { min: 112, who: 'FELL (HIG)', how: 'sub scores, extra-time winner' },
];
export const VAR_LOG = [
  { min: 63, text: "VAR 63' — OFFSIDE, GOAL DISALLOWED" },
  { min: 71, text: "VAR 71' — GOAL STANDS" },
];
export const FORMATIONS = [
  { id: '433', label: '4-3-3 ATTACK', desc: 'High press, wingers high' },
  { id: '442', label: '4-4-2 BALANCED', desc: 'Two banks, patient build-up' },
  { id: '532', label: '5-3-2 HOLD', desc: 'Five at the back, protect a lead' },
];
export function fmtClock(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
