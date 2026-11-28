// Gobble Up! — boot, the game loop, the title / play / pause / end states
// and the ?shot= scenes. Keyboard and mouse both work; the game never
// needs the network.
import { STEP, VIEW } from './config.js';
import { bindInput, consumeJumpPressed, KEYS } from './input.js';
import { sfx, startMusic, stopMusic, toggleMute } from './audio.js';
import { climbMetres, createWorld, stepWorld } from './world.js';
import { drawGame, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

let world = createWorld();
let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('gobble-up-best') || 0) || 0;
} catch (error) {
  best = 0;
}

function saveBest() {
  const metres = climbMetres(world);
  if (metres > best) {
    best = metres;
    try {
      window.localStorage.setItem('gobble-up-best', String(best));
    } catch (error) {
      // Headless or private mode: the best climb just does not persist.
    }
  }
}

function startGame() {
  world = createWorld();
  screen = SCREEN_PLAY;
  startMusic();
  sfx.click();
}

function restart() {
  saveBest();
  startGame();
}

function togglePause() {
  if (screen === SCREEN_PLAY) {
    screen = SCREEN_PAUSE;
    stopMusic();
  } else if (screen === SCREEN_PAUSE) {
    screen = SCREEN_PLAY;
    startMusic();
  }
}

bindInput({
  onJumpPress() {
    if (screen === SCREEN_TITLE) startGame();
  },
  onJumpRelease() {},
  onPause() { togglePause(); },
  onMute() { toggleMute(); },
  onRestart() { if (screen !== SCREEN_TITLE) restart(); },
  onStart() { if (screen === SCREEN_TITLE) startGame(); },
  onClick(x, y) {
    if (screen === SCREEN_TITLE && y > 440 && y < 512 && x > VIEW.width / 2 - 220 && x < VIEW.width / 2 + 220) {
      startGame();
    } else if (screen === SCREEN_OVER && y > 460 && y < 532 && x > VIEW.width / 2 - 220 && x < VIEW.width / 2 + 220) {
      restart();
    } else if (screen === SCREEN_TITLE) {
      startGame();
    }
  },
});

function render() {
  drawGame(ctx, world, screen, best);
}

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  // A staged scene reports the climb it really reached, so the end
  // screen prints a true best instead of the empty localStorage value.
  if (staged.best) best = Math.max(best, staged.best);
  render();
  window.__shotDone = true;
} else {
  let last = performance.now();
  let acc = 0;
  window.__game = {
    get screen() { return screen; },
    get metres() { return climbMetres(world); },
    get hearts() { return world.player.hearts; },
    get score() { return world.score; },
    get over() { return world.over; },
    get won() { return world.won; },
  };
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (screen === SCREEN_PLAY) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        const move = (KEYS.right ? 1 : 0) - (KEYS.left ? 1 : 0);
        const pressed = consumeJumpPressed();
        stepWorld(world, move, KEYS.jump, pressed);
        if (world.over) {
          screen = SCREEN_OVER;
          saveBest();
          stopMusic();
          break;
        }
      }
    } else {
      world.time += dt;
      consumeJumpPressed();
    }
    render();
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
}
