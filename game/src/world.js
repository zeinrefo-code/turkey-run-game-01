// The run itself: the turkey's physics, the hazards the farmer's farm throws
// at it, the corn worth grabbing, and the farmer closing in behind.
// A stumble costs a life and lets the farmer gain; three stumbles and he
// grabs the turkey. Reach the forest gate at 1000 m and the turkey escapes.
import {
  CORN_SCORE, DUCK_H, FARMER_GAP_HIT, FARMER_GAP_RECOVER, FARMER_GAP_START,
  GAP_MAX, GAP_MIN, GOAL_M, GRAVITY, GROUND_Y, JUMP_V, LIVES, METRE_SCORE,
  PX_PER_M, SPEED_END, SPEED_START, STAGES, TURKEY_H, TURKEY_W, TURKEY_X,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_CORN = 4;
export const EVENT_ESCAPED = 8;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_CRATE = 'crate';
export const KIND_OVEN = 'oven';
export const KIND_POT = 'pot';
export const KIND_KNIFE = 'knife';

const JUMPERS = [KIND_FENCE, KIND_HAY, KIND_CRATE, KIND_OVEN, KIND_POT];

function hazardSize(kind, rng) {
  switch (kind) {
    case KIND_FENCE: return { w: 26, h: 74 };
    case KIND_HAY: return { w: 78, h: 56 };
    case KIND_CRATE: return { w: 62, h: 62 };
    case KIND_OVEN: return { w: 96, h: 108 };
    case KIND_POT: return { w: 70, h: 58 };
    case KIND_KNIFE: return { w: 30, h: 150 };    default: return { w: 40, h: 60 };
  }
}

function hazardsForStage(stageIndex) {
  if (stageIndex === 0) return [KIND_FENCE, KIND_HAY, KIND_CRATE];
  if (stageIndex === 1) return [KIND_FENCE, KIND_HAY, KIND_CRATE, KIND_KNIFE];
  return [KIND_OVEN, KIND_POT, KIND_KNIFE, KIND_CRATE, KIND_FENCE];
}

export function createWorld(rng) {
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      distanceM: 0,
      scrolled: 0,
      score: 0,
      lives: LIVES,
      speed: SPEED_START,
      farmerGap: FARMER_GAP_START,
      stageIndex: 0,
      player: { x: TURKEY_X, y: GROUND_Y - TURKEY_H, vy: 0, grounded: true, ducking: false, invuln: 0, runPhase: 0 },
      obstacles: [],
      corns: [],
      spawnIn: 420,
      over: false,
      escaped: false,
      caught: false,
      hits: 0,
      cornGot: 0,
      passedCount: 0,
    };
  }

  function stageIndexFor(distanceM) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i += 1) {
      if (distanceM >= STAGES[i].from) index = i;
    }
    return index;
  }

  function spawnHazard() {
    const kinds = hazardsForStage(state.stageIndex);
    const kind = rng.pick(kinds);
    const size = hazardSize(kind, rng);
    // A hanging knife dangles at head height: its rope is long enough that
    // the blade sweeps just over a ducking turkey's back.
    const y = kind === KIND_KNIFE ? GROUND_Y - 190 : GROUND_Y - size.h;
    state.obstacles.push({ kind, x: 1280 + 60, y, w: size.w, h: size.h, passed: false, swing: rng.next() * Math.PI * 2 });
    // Sometimes a trail of corn tempts the turkey over (or under) the hazard.
    if (rng.next() < 0.55) {
      const n = 3 + rng.int(0, 2);
      for (let i = 0; i < n; i += 1) {
        const cx = 1280 + 90 + i * 44;
        const cy = kind === KIND_KNIFE ? GROUND_Y - 30 : GROUND_Y - 150;
        state.corns.push({ x: cx, y: cy, taken: false, bob: rng.next() * Math.PI * 2 });
      }
    }
  }

  function spawnCornRow() {
    const n = 3 + rng.int(0, 2);
    for (let i = 0; i < n; i += 1) {
      state.corns.push({ x: 1280 + 60 + i * 46, y: GROUND_Y - 34, taken: false, bob: rng.next() * Math.PI * 2 });
    }
  }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function reset() {
    Object.assign(state, freshState());
  }

  // Advance the world one fixed step. `input` is { jump: bool, duck: bool }.
  // In attract mode the turkey runs on its own and nothing can end the run.
  function step(dt, input, attract) {
    const p = state.player;
    state.time += dt;
    state.stageIndex = stageIndexFor(state.distanceM);
    const progress = Math.min(1, state.distanceM / GOAL_M);
    state.speed = SPEED_START + (SPEED_END - SPEED_START) * progress;
    const dx = state.speed * dt;
    state.scrolled += dx;
    state.distanceM = state.scrolled / PX_PER_M;

    // The turkey's legs.
    p.runPhase += dt * (6 + progress * 7);
    if (input.jump && p.grounded) {
      p.vy = JUMP_V;
      p.grounded = false;
      p.ducking = false;
    }
    p.ducking = Boolean(input.duck && p.grounded);
    if (p.grounded) p.y = GROUND_Y - (p.ducking ? DUCK_H : TURKEY_H);
    if (!p.grounded) {
      p.vy += GRAVITY * dt;
      p.y += p.vy * dt;
      const floor = GROUND_Y - (p.ducking ? DUCK_H : TURKEY_H);
      if (p.y >= floor) {
        p.y = floor;
        p.vy = 0;
        p.grounded = true;
      }
    }
    if (p.invuln > 0) p.invuln -= dt;

    // The farmer gains on a stumble, and slowly loses ground on a clean run.
    if (!attract && state.farmerGap < FARMER_GAP_START) {
      state.farmerGap = Math.min(FARMER_GAP_START, state.farmerGap + FARMER_GAP_RECOVER * dt);
    }

    // Spawn the next hazard or corn row.
    state.spawnIn -= dx;
    if (state.spawnIn <= 0) {
      if (rng.next() < 0.72) spawnHazard();
      else spawnCornRow();
      const tighten = 1 - progress * 0.15;
      state.spawnIn = rng.int(GAP_MIN, GAP_MAX) * tighten;
    }

    let events = 0;
    const ph = p.ducking ? DUCK_H : TURKEY_H;
    const py = p.y; // the turkey's real height — a jump must clear a fence

    for (const ob of state.obstacles) {
      ob.x -= dx;
      if (ob.kind === KIND_KNIFE) ob.swing += dt * 4;
      if (!ob.passed && ob.x + ob.w < p.x) {
        ob.passed = true;
        state.passedCount += 1;
      }
      if (attract || p.invuln > 0 || state.over) continue;
      // A hanging knife swings: its blade dips to head height, so only a
      // ducking turkey slips under it. Only the blade (the bottom 70 px)
      // can cut — the handle and rope pass harmlessly overhead.
      const obTop = ob.kind === KIND_KNIFE ? ob.y + Math.sin(ob.swing) * 10 : ob.y;
      const bladeTop = ob.kind === KIND_KNIFE ? obTop + ob.h - 70 : obTop;
      const bladeH = ob.kind === KIND_KNIFE ? 70 : ob.h;
      if (overlap(p.x + 8, py + 4, TURKEY_W - 16, ph - 6, ob.x + 4, bladeTop, ob.w - 8, bladeH)) {
        state.lives -= 1;
        state.hits += 1;
        state.farmerGap = Math.max(0, state.farmerGap - FARMER_GAP_HIT);
        p.invuln = 1.4;
        events |= EVENT_HIT;
        if (state.lives <= 0 || state.farmerGap <= 0) {
          state.over = true;
          state.caught = true;
          events |= EVENT_OVER;
        }
      }
    }
    state.obstacles = state.obstacles.filter((ob) => ob.x + ob.w > -80);

    for (const corn of state.corns) {
      corn.x -= dx;
      corn.bob += dt * 5;
      if (!corn.taken && !state.over && overlap(p.x, py, TURKEY_W, ph, corn.x - 14, corn.y - 14, 28, 28)) {
        corn.taken = true;
        state.cornGot += 1;
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((c) => !c.taken && c.x > -60);

    state.score = Math.floor(state.distanceM) * METRE_SCORE + state.cornGot * CORN_SCORE + state.passedCount * 5;
    if (!attract && !state.over && state.distanceM >= GOAL_M) {
      state.over = true;
      state.escaped = true;
      events |= EVENT_ESCAPED | EVENT_OVER;
    }
    return events;
  }

  return { state, reset, step, hazardsForStage, JUMPERS };
}
