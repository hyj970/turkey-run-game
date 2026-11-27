// The run itself: one turkey, one farmer, a farm that scrolls by.
// The world advances in fixed STEP slices, so a ?seed= replays exactly.
import { GROUND_Y, OBSTACLES, PICKUPS, PLAYER, RUN, STEP, VIEW } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;

const SPAWN_X = VIEW.width + 120;
// Room between hazards, so a jump can always clear one before the next.
// A jump carries the turkey ~227 px at base speed (437 px at top speed), so hazards
// closer than that land the turkey on top of the next one: keep the gap above it.
const GAP_MIN = 480;
const GAP_MAX = 720;

export function createWorld(random) {
  const state = {
    player: { x: PLAYER.x, y: GROUND_Y - PLAYER.height, vy: 0, onGround: true, ducking: false, invulnerable: 0, runPhase: 0 },
    farmer: { x: RUN.farmerStartX },
    obstacles: [],
    pickups: [],
    clouds: [],
    distance: 0,
    score: 0,
    lives: RUN.lives,
    speed: RUN.baseSpeed,
    time: 0,
    over: false,
    escaped: false,
    cause: '',
    spawnIn: 420,
    scroll: 0,
  };

  function seedClouds() {
    state.clouds = [];
    for (let i = 0; i < 6; i += 1) {
      state.clouds.push({ x: random.range(0, VIEW.width), y: random.range(40, 200), scale: random.range(0.7, 1.4), speed: random.range(6, 16) });
    }
  }

  function speedNow() {
    const gained = Math.floor(state.distance / 100) * RUN.speedPer100m;
    return Math.min(RUN.maxSpeed, RUN.baseSpeed + gained);
  }

  function spawnPattern() {
    const roll = random.next();
    const defs = Object.entries(OBSTACLES).map(([kind, def]) => ({ kind, ...def }));
    // How far past the spawn line this pattern reaches: the next pattern must wait
    // the full gap AFTER the rearmost thing spawned here, or two patterns bunch up
    // and the turkey lands on the second hazard of the pair.
    let tail = 0;
    if (roll < 0.62) {
      // One hazard, sometimes with a corn arc floating over it to reward the jump.
      const picked = random.pickWeighted(defs);
      const obstacle = { kind: picked.kind, x: SPAWN_X, y: GROUND_Y - picked.height, width: picked.width, height: picked.height, passed: false };
      state.obstacles.push(obstacle);
      tail = picked.width;
      if (random.next() < 0.55) {
        const top = obstacle.y - 130;
        for (let i = -1; i <= 1; i += 1) {
          state.pickups.push({ kind: 'corn', x: obstacle.x + obstacle.width / 2 + i * 44, y: top + Math.abs(i) * 26, width: PICKUPS.corn.width, height: PICKUPS.corn.height, taken: false });
        }
      }
    } else if (roll < 0.82) {
      // Two low hazards far enough apart to take as two jumps, never one landing.
      const first = random.pickWeighted(defs.filter((d) => d.kind === 'fence' || d.kind === 'hay'));
      const second = random.pickWeighted(defs.filter((d) => d.kind === 'fence' || d.kind === 'hay'));
      state.obstacles.push({ kind: first.kind, x: SPAWN_X, y: GROUND_Y - first.height, width: first.width, height: first.height, passed: false });
      state.obstacles.push({ kind: second.kind, x: SPAWN_X + first.width + 320, y: GROUND_Y - second.height, width: second.width, height: second.height, passed: false });
      tail = first.width + 320 + second.width;
    } else {
      // A breather: a line of corn and a golden feather up high.
      for (let i = 0; i < 4; i += 1) {
        state.pickups.push({ kind: 'corn', x: SPAWN_X + i * 52, y: GROUND_Y - 120, width: PICKUPS.corn.width, height: PICKUPS.corn.height, taken: false });
      }
      state.pickups.push({ kind: 'feather', x: SPAWN_X + 260, y: GROUND_Y - 210, width: PICKUPS.feather.width, height: PICKUPS.feather.height, taken: false });
      tail = 260 + PICKUPS.feather.width;
    }
    state.spawnIn = random.range(GAP_MIN, GAP_MAX) + tail;
  }

  function playerBox() {
    const height = state.player.ducking ? PLAYER.duckHeight : PLAYER.height;
    return { x: state.player.x + 8, y: state.player.y + (PLAYER.height - height), width: PLAYER.width - 16, height: height - 4 };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function step(dt, jump, duck, attract) {
    if (state.over) return 0;
    let events = 0;
    state.time += dt;
    state.speed = speedNow();
    const move = state.speed * dt;
    state.scroll += move;
    state.distance += move * RUN.metresPerPixel;

    for (const cloud of state.clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -160) {
        cloud.x = VIEW.width + 40;
        cloud.y = random.range(40, 200);
      }
    }

    const player = state.player;
    player.runPhase += dt * state.speed * 0.055;
    if (player.invulnerable > 0) player.invulnerable -= dt;
    player.ducking = duck && player.onGround;

    if (jump && player.onGround && !player.ducking) {
      player.vy = PLAYER.jumpVelocity;
      player.onGround = false;
    }
    if (!player.onGround) {
      player.vy += PLAYER.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= GROUND_Y - PLAYER.height) {
        player.y = GROUND_Y - PLAYER.height;
        player.vy = 0;
        player.onGround = true;
      }
    }

    // The farmer never stops: a hit lets him close in, and he creeps even on a clean run.
    if (!attract) state.farmer.x += RUN.farmerCreep * dt;

    if (!attract) {
      state.spawnIn -= move;
      if (state.spawnIn <= 0) spawnPattern();
    }

    const box = playerBox();
    for (const obstacle of state.obstacles) {
      obstacle.x -= move;
      if (!obstacle.passed && obstacle.x + obstacle.width < player.x) {
        obstacle.passed = true;
        state.score += 10;
      }
      if (!attract && player.invulnerable <= 0 && overlaps(box, obstacle)) {
        obstacle.passed = true;
        state.lives -= 1;
        state.farmer.x += RUN.farmerStepOnHit;
        player.invulnerable = RUN.invulnerableSeconds;
        events |= EVENT_HIT;
        // The hit knocks the hazard aside so one mistake costs one life, not two.
        obstacle.x = -9999;
        if (state.lives <= 0 || state.farmer.x >= player.x - 26) {
          state.over = true;
          state.escaped = false;
          state.cause = 'caught';
          events |= EVENT_OVER;
        }
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x + o.width > -120);

    for (const pickup of state.pickups) {
      pickup.x -= move;
      if (!pickup.taken && !attract && overlaps(box, pickup)) {
        pickup.taken = true;
        state.score += PICKUPS[pickup.kind].score;
        events |= EVENT_PICKUP;
      }
    }
    state.pickups = state.pickups.filter((p) => !p.taken && p.x + p.width > -60);

    state.score = Math.max(state.score, Math.floor(state.distance) * 10);
    if (!attract && state.distance >= RUN.escapeDistance) {
      state.over = true;
      state.escaped = true;
      state.cause = 'escaped';
      events |= EVENT_OVER;
    }
    return events;
  }

  function reset() {
    state.player.x = PLAYER.x;
    state.player.y = GROUND_Y - PLAYER.height;
    state.player.vy = 0;
    state.player.onGround = true;
    state.player.ducking = false;
    state.player.invulnerable = 0;
    state.player.runPhase = 0;
    state.farmer.x = RUN.farmerStartX;
    state.obstacles = [];
    state.pickups = [];
    state.distance = 0;
    state.score = 0;
    state.lives = RUN.lives;
    state.speed = RUN.baseSpeed;
    state.time = 0;
    state.over = false;
    state.escaped = false;
    state.cause = '';
    state.spawnIn = 420;
    state.scroll = 0;
    seedClouds();
  }

  seedClouds();
  return { state, step, reset };
}
