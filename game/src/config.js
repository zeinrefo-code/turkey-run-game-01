// Gobble Dash — tuning numbers in one place: the track, the turkey's legs,
// the farmer's patience, and the three stages of the escape.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND_Y = 604;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';

// The turkey's own size and jump. Gravity is strong on purpose: a jump is a
// quick hop over a fence, not a float, so timing matters.
export const TURKEY_W = 64;
export const TURKEY_H = 58;
export const TURKEY_X = 250;
export const GRAVITY = 2400;
export const JUMP_V = -1100;
export const DUCK_H = 34;

export const LIVES = 3;
export const GOAL_M = 1000;
export const PX_PER_M = 12;

// The run starts at a trot and ends at a sprint; the farmer's gap behind the
// turkey shrinks on every stumble and slowly grows back while running clean.
export const SPEED_START = 360;
export const SPEED_END = 640;
export const FARMER_GAP_START = 150;
export const FARMER_GAP_HIT = 58;
export const FARMER_GAP_RECOVER = 9;

// Stage borders in metres: farmyard, then the barn, then the kitchen — the
// last stretch before the forest gate.
export const STAGES = [
  { from: 0, name: 'FARMYARD', sky: ['#ffd98a', '#ff9e57'], hill: '#c98a3d', ground: '#b97c33' },
  { from: 320, name: 'BARN', sky: ['#ffb877', '#e56b4e'], hill: '#a85f2e', ground: '#9c6a2c' },
  { from: 660, name: 'KITCHEN', sky: ['#f7c873', '#d96a3f'], hill: '#8a5a34', ground: '#7d5a3a' },
];

export const CORN_SCORE = 10;
export const METRE_SCORE = 1;

// Spawn pacing: at least this many pixels between hazards, growing tighter
// as the turkey gets further from the farm — but never tighter than a jump
// can clear, or two hazards in a row become unfair.
export const GAP_MIN = 480;
export const GAP_MAX = 720;
