// The staged scenes behind ?shot=start|play|caught|escaped.
// Each one plays the real rules forward from a fresh world for a fixed time, steered by a
// simple autopilot, so the frame is what a short game really looks like — and the same seed
// always gives the same frame.
import { RUN, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 14;
const END_LIMIT_SECONDS = 240;
const SAMPLE = STEP;

/**
 * Jump when the nearest hazard ahead is close enough that the jump still clears it.
 * The trigger grows with speed, but stays small: the hazard keeps scrolling toward the
 * turkey through the 0.81 s jump, so jumping late lands the turkey on top of it.
 * At 0.18 x speed the turkey is high while the hazard passes under and lands past it.
 */
function autopilot(state) {
  const player = state.player;
  if (!player.onGround) return false;
  const front = player.x + 62;
  let nearest = Infinity;
  for (const obstacle of state.obstacles) {
    const gap = obstacle.x - front;
    if (gap > 0 && gap < nearest) nearest = gap;
  }
  return nearest < state.speed * 0.18;
}

/** Step the world with the autopilot until `stop` says the scene is ready. */
function runFor(world, seconds, stop) {
  const steps = Math.ceil(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world.state), false, false);
    if (stop && stop(world.state, events)) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title over a farm that has been running a while.
 * play: fourteen seconds into a clean run, HUD and hazards on show.
 * caught: the turkey never jumps, so the farmer catches it.
 * escaped: a clean run all the way to the woods at 1000 m.
 */
export function stageShot(name, world, playSeconds = PLAY_SECONDS) {
  world.reset();
  if (name !== 'play' && name !== 'caught' && name !== 'escaped') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, false, false, true);
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    runFor(world, playSeconds);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'caught') {
    // A hurried player who never jumps: three hits and the farmer is on the turkey.
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
      const events = world.step(STEP, false, false, false);
      if (world.state.over) break;
      void events;
    }
    return { screen: SCREEN_OVER };
  }
  runFor(world, END_LIMIT_SECONDS, (state) => state.over);
  return { screen: SCREEN_OVER };
}
