// Gobble Up! — The Great Barn Climb. Tuning for the whole climb.
// The turkey climbs 300 metres of barn, from the floor to the kitchen
// window, while the farmer climbs after it and the oven fire rises below.
export const VIEW = { width: 1280, height: 720 };
export const CLIMB_METRES = 300;
export const PX_PER_METRE = 24;
export const WORLD_TOP = CLIMB_METRES * PX_PER_METRE;
export const SEED = 20261128;

export const PLAYER = {
  width: 54,
  height: 62,
  runSpeed: 480,
  airControl: 0.86,
  jumpVelocity: 940,
  jumpCut: 0.6,
  gravity: 2300,
  maxFall: 980,
  coyoteSeconds: 0.09,
  jumpBufferSeconds: 0.12,
  hearts: 3,
};

export const FARMER = {
  width: 84,
  height: 118,
  baseClimb: 24,
  catchDistance: 78,
  lungeSeconds: 0.55,
  knockback: 620,
  invulnerableSeconds: 2.0,
};

export const FIRE = {
  risePerSecond: 26,
  startGapBelow: 640,
  burnDamageSeconds: 1.2,
};

export const SCORE = {
  perMetre: 10,
  corn: 100,
  feather: 150,
  pie: 250,
  escapeBonus: 2000,
};

export const ZONES = [
  { from: 0, to: 75, name: 'BARN FLOOR', sky: '#f7c873', wall: '#b97a3e', light: 'day' },
  { from: 75, to: 150, name: 'HAYLOFT', sky: '#e89a52', wall: '#8a5a2e', light: 'dusk' },
  { from: 150, to: 225, name: 'RAFTERS', sky: '#7a5a78', wall: '#5d3a2a', light: 'lamps' },
  { from: 225, to: 300, name: 'KITCHEN WINDOW', sky: '#ff9a3c', wall: '#7a4a30', light: 'oven' },
];

// Fork gates: the climb splits into two shafts. LEFT is the shortcut
// (steeper, fewer hazards, corn only); RIGHT is the loot shaft (feather
// and pie, but knives and ovens guard it). Picking a side is a real
// choice: the shortcut is safer, the loot shaft feeds the combo and the
// feather that makes the top reachable. The shafts rejoin at a wide
// reunion beam above each fork.
export const FORKS = [
  { from: 100, to: 140, name: 'HAYLOFT FORK', left: 'SHORTCUT', right: 'LOOT' },
  { from: 200, to: 240, name: 'RAFTERS FORK', left: 'LEDGE', right: 'OVEN FLUE' },
];

export const STEP = 1 / 60;
