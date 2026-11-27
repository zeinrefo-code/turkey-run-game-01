// The screenshot scenes behind ?shot=cover|play|kitchen|end. Each one plays
// the real rules forward from a fresh world for a fixed stretch, steered by a
// simple autopilot (jump a fence or oven in time, duck under a swinging
// knife, grab corn when it is safe), so the frame is what a real run looks
// like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER, KIND_KNIFE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 16;
const KITCHEN_TARGET_M = 760;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
const JUMP_RANGE = 150;
const DUCK_RANGE = 210;

function nearestHazard(state) {
  let best = null;
  for (const ob of state.obstacles) {
    if (ob.x + ob.w < state.player.x) continue;
    if (best === null || ob.x < best.x) best = ob;
  }
  return best;
}

/** Jump in time for a low hazard, duck under a swinging knife. */
function autopilot(state) {
  const hazard = nearestHazard(state);
  const p = state.player;
  if (!hazard) return { jump: false, duck: false };
  const gap = hazard.x - (p.x + 64);
  if (hazard.kind === KIND_KNIFE) {
    // Duck from well before the blade arrives until it has fully passed.
    return { jump: false, duck: gap < DUCK_RANGE && gap > -90 };
  }
  return { jump: gap < JUMP_RANGE && gap > 0 && p.grounded, duck: false };
}

/** A hurried autopilot: it reacts late, so it is caught out once the run
 *  speeds up — the end scene of a run that ended in the farmer's hands. */
function sloppyPilot(state) {
  const hazard = nearestHazard(state);
  const p = state.player;
  if (!hazard) return { jump: false, duck: false };
  const gap = hazard.x - (p.x + 64);
  if (hazard.kind === KIND_KNIFE) {
    return { jump: false, duck: gap < 60 && gap > -40 };
  }
  return { jump: gap < 20 && gap > 0 && p.grounded, duck: false };
}

function runFor(world, seconds, pilot, stopAt) {
  const steps = Math.ceil(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, pilot(world.state), false);
    if (events & EVENT_OVER) return true;
    if (stopAt && world.state.distanceM >= stopAt) return false;
  }
  return false;
}

/**
 * Set `world` to the named scene (cover, play, kitchen or end) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, autopilot);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'kitchen') {
    runFor(world, END_LIMIT_SECONDS, autopilot, KITCHEN_TARGET_M);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    runFor(world, END_LIMIT_SECONDS, sloppyPilot);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // The title scene runs in attract mode: the turkey trots through the
  // farmyard on its own, no hazards ending the run, so the frame stays calm.
  world.reset();
  for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, { jump: false, duck: false }, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
