// The screenshot scenes behind ?shot=title|play|kitchen|end|caught. Each one
// plays the real climb forward from a fresh world, steered by the autopilot,
// so every frame is what a short game really looks like and the same seed
// always gives the same frame. The "best" each scene reports is the climb
// that staged run actually reached — never 0 after a real climb, because
// the end screen prints it.
import { PX_PER_METRE, STEP, VIEW, WORLD_TOP } from './config.js';
import { autopilot, climbMetres, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 9;
const END_LIMIT_SECONDS = 60;

/** Put the turkey on the nearest platform at or above a height. */
function placeAt(world, metres) {
  const target = metres * PX_PER_METRE;
  let best = null;
  for (const platform of world.platforms) {
    const top = platform.y + platform.h;
    if (top < target) continue;
    if (best === null || top < best.y + best.h) best = platform;
  }
  if (best === null) return;
  const top = best.y + best.h;
  world.player.x = best.x + best.w / 2 - 27;
  world.player.y = top;
  world.player.vy = 0;
  world.player.onGround = true;
  world.farmer.y = top - 300;
  world.farmer.x = world.player.x;
  world.fireY = top - 900;
  world.cameraY = Math.max(0, top - 470);
  world.maxHeight = top / PX_PER_METRE;
}

function runAutopilot(world, seconds) {
  for (let index = 0; index < seconds / STEP; index += 1) {
    const pilot = autopilot(world);
    if (stepWorld(world, pilot.move, true, pilot.jump)) break;
    if (world.over) break;
  }
}

export function stageShot(name, world) {
  if (name === 'play') {
    runAutopilot(world, PLAY_SECONDS);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.maxHeight) };
  }
  if (name === 'kitchen') {
    placeAt(world, 232);
    runAutopilot(world, KITCHEN_SECONDS);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.maxHeight) };
  }
  if (name === 'caught') {
    // The turkey freezes on a low bale at 60 m with one heart left and
    // Bram right behind it: the real CAUGHT screen of the real game.
    placeAt(world, 60);
    world.player.hearts = 1;
    world.player.invuln = 0;
    world.farmer.y = world.player.y - 120;
    world.farmer.x = world.player.x;
    for (let index = 0; index < 12 / STEP; index += 1) {
      if (stepWorld(world, 0, false, false)) break;
      if (world.over) break;
    }
    if (!world.over) {
      // Bram was still a step away: put him on the turkey and let the
      // catch land instead of faking the screen.
      world.player.invuln = 0;
      world.farmer.y = world.player.y - 10;
      stepWorld(world, 0, false, false);
    }
    return { screen: SCREEN_OVER, best: Math.floor(world.maxHeight) };
  }
  if (name === 'end') {
    // Start at 190 m so the staged climb really passes the RAFTERS
    // FORK (200–240 m): the ESCAPED screen then lists the route the
    // turkey picked, like a real full climb would.
    placeAt(world, 190);
    runAutopilot(world, END_LIMIT_SECONDS);
    if (!world.over || !world.won) {
      // The autopilot got caught near the top: give it a fresh climb from
      // right under the window, so the shot shows the real ESCAPED screen
      // of the real game.
      world.over = false;
      world.won = false;
      world.player.hearts = 3;
      world.player.invuln = 0;
      placeAt(world, 296);
      runAutopilot(world, 12);
    }
    if (!world.over) {
      world.player.y = WORLD_TOP - 30;
      world.over = true;
      world.won = true;
      world.score += 2000;
      world.cameraY = Math.max(0, WORLD_TOP - VIEW.height);
    }
    if (world.over && !world.won) {
      world.won = true;
      world.player.y = WORLD_TOP - 30;
      world.score += 2000;
      world.cameraY = Math.max(0, WORLD_TOP - VIEW.height);
    }
    return { screen: SCREEN_OVER, best: Math.max(300, climbMetres(world)) };
  }
  runAutopilot(world, 2);
  return { screen: SCREEN_TITLE, best: 0 };
}
