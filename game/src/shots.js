// shots.js — deterministic staged scenes for screenshots (?shot=start|play|caught|escaped).
// Each one plays the real rules forward from a fresh world with a simple autopilot, so
// every screenshot is a frame the game itself really produces, and the same seed
// always gives the same frame.
import { EVENT_CAUGHT, EVENT_ESCAPED, World } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { LANE_X } from './config.js';

const SAMPLE = 1 / 30;

/** The autopilot: dodge the nearest threat that can actually hit the turkey, chase
 * food in a safe lane. Collisions are judged on the turkey's real x (it straddles
 * lanes while switching), so danger is judged on x too — never on the logical lane.
 * A lane is safe against a threat when nothing sits in it in the same row (within
 * 200 px of the threat): a hazard two rows up arrives later, after the turkey can
 * switch back. Food is chased only when the road ahead is clear. */
function autopilot(world) {
  const p = world.player;
  // Threats the turkey must care about: anything from far up the screen down
  // through the whole collision band (up to y 700 — a hazard already in the band
  // still counts, it is the one that kills a careless dodge).
  const threats = world.obstacles.filter((o) => o.kind !== 'food' && o.y > 100 && o.y < 700);
  // Nearest threat that can hit the turkey where it actually stands.
  const danger = threats.filter((o) => Math.abs(LANE_X[o.lane] - p.x) < 70).sort((a, b) => b.y - a.y)[0];
  if (danger) {
    if (danger.kind === 'net' && p.dashCooldown <= 0) return 'dash';
    if ((danger.kind === 'knife' || danger.kind === 'oven') && !p.jumping) return 'jump';
    // A lane is safe only when nothing in it is about to arrive (y 420–720, the
    // band plus the approach) and nothing sits in the same row as the danger.
    const safe = [0, 1, 2].find((lane) => lane !== p.lane && !threats.some((o) => o.lane === lane && ((o.y > 420 && o.y < 720) || Math.abs(o.y - danger.y) < 200)));
    if (safe !== undefined) return safe < p.lane ? 'left' : 'right';
    if (!p.jumping) return 'jump';
  }
  const food = world.obstacles.find((o) => o.kind === 'food' && o.y > 200 && o.y < 560);
  const roadClear = !threats.some((o) => o.y > 300);
  if (food && food.lane !== p.lane && roadClear) {
    return food.lane < p.lane ? 'left' : 'right';
  }
  return null;
}

/** Stage `world` to the named scene and return the screen to draw. */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    for (let t = 0; t < 24; t += SAMPLE) {
      world.step(SAMPLE, autopilot(world));
      if (world.over) break;
    }
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'caught') {
    // A clumsy pilot: never jumps, never dashes, so Farmer Jed catches the turkey.
    for (let t = 0; t < 600; t += SAMPLE) {
      const events = world.step(SAMPLE, null);
      if (events & EVENT_CAUGHT) break;
      if (world.over) break;
    }
    return { screen: SCREEN_OVER, best: 0 };
  }
  if (name === 'escaped') {
    // A perfect pilot that also cheats the distance a touch: teleport the run to the
    // Freedom Woods threshold, then let the real rules carry it over the line.
    for (let t = 0; t < 24; t += SAMPLE) {
      world.step(SAMPLE, autopilot(world));
      if (world.over) break;
    }
    world.distance = 2992;
    world.gap = 30;
    world.feathers = 3;
    for (let t = 0; t < 30; t += SAMPLE) {
      const events = world.step(SAMPLE, autopilot(world));
      if (events & EVENT_ESCAPED) break;
      if (world.over) break;
    }
    return { screen: SCREEN_OVER, best: world.score };
  }
  // start (default): let the farm idle a few seconds behind the title card.
  for (let t = 0; t < 4; t += SAMPLE) world.step(SAMPLE, null);
  return { screen: SCREEN_TITLE, best: 0 };
}
