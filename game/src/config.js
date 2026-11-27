// Gobble Run — one place for every number the game tunes by.
// Canvas is a fixed 1280x720 stage; the page scales it to the window.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 618;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-run-best';

// The turkey's run: fixed horizontal spot, the farm scrolls past it.
export const PLAYER = {
  x: 220,
  width: 62,
  height: 54,
  duckHeight: 38,
  jumpVelocity: -1050,
  gravity: 2600,
};

// How the run gets harder the further the turkey gets.
export const RUN = {
  baseSpeed: 280,
  speedPer100m: 14,
  maxSpeed: 540,
  escapeDistance: 1000, // metres: reach the woods and the turkey is free
  metresPerPixel: 1 / 50,
  lives: 3,
  farmerStartX: 20, // the farmer begins at the screen's left edge, in sight
  farmerStepOnHit: 55, // each hit lets the farmer close this far in
  farmerCreep: 0.3, // px per second the farmer gains even when you play clean
  invulnerableSeconds: 1.2,
};

// What can stand in the turkey's way, and what it is worth dodging for.
export const OBSTACLES = {
  fence: { width: 46, height: 46, weight: 3 },
  hay: { width: 64, height: 62, weight: 3 },
  oven: { width: 84, height: 92, weight: 3 },
  knife: { width: 26, height: 78, weight: 2 },
};
export const PICKUPS = {
  corn: { score: 50, width: 30, height: 34 },
  feather: { score: 150, width: 26, height: 30 },
};

// Autumn farm palette, kept in one place so the screens agree.
export const COLORS = {
  skyTop: '#f7b267',
  skyBottom: '#f4845f',
  sun: '#ffd97a',
  hillFar: '#c98a4b',
  hillNear: '#a86532',
  ground: '#8a5a2e',
  grass: '#7fae4c',
  dirt: '#6b4423',
};
