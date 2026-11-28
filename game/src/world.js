// Gobble Up! — the climb itself: platforms, the farmer, the rising oven
// fire, swinging carving knives, wall ovens, falling pumpkins and pickups.
// Heights are metres above the barn floor; y grows upward, the camera
// follows the turkey, and the farmer climbs after it.
import { CLIMB_METRES, FARMER, FIRE, FORKS, PLAYER, PX_PER_METRE, SCORE, SEED, STEP, VIEW, WORLD_TOP, ZONES } from './config.js';
import { mulberry32, range } from './random.js';
import { sfx } from './audio.js';

export const EVENT_NONE = 0;
export const EVENT_HURT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;
export const EVENT_LAND = 8;

export function zoneAt(heightMetres) {
  for (const zone of ZONES) if (heightMetres >= zone.from && heightMetres < zone.to) return zone;
  return ZONES[ZONES.length - 1];
}

export function createWorld() {
  const rand = mulberry32(SEED);
  const platforms = [];
  const knives = [];
  const ovens = [];
  const pickups = [];
  // The barn floor is the first platform.
  platforms.push({ x: 80, y: 0, w: 1120, h: 26, kind: 'floor', vx: 0, crumble: -1 });
  let y = 118;
  let index = 0;
  let prevCentre = VIEW.width / 2;
  let wasFork = false;
  while (y < WORLD_TOP - 120) {
    index += 1;
    const metres = y / PX_PER_METRE;
    const fork = FORKS.find((f) => metres >= f.from && metres < f.to);
    if (fork) {
      // A fork row: two shafts side by side. LEFT is the shortcut
      // (plain bales, corn), RIGHT is the loot shaft (feather/pie, but
      // a knife guards it). Both shafts stay near the middle so either
      // one can reach the reunion beam above the fork.
      const leftW = range(rand, 150, 190);
      const rightW = range(rand, 150, 190);
      const leftX = 300 + range(rand, -30, 30);
      const rightX = 790 + range(rand, -30, 30);
      platforms.push({ x: leftX, y, w: leftW, h: 22, kind: 'bale', vx: 0, crumble: -1, route: 'left', fork: fork.name });
      platforms.push({ x: rightX, y, w: rightW, h: 22, kind: 'bale', vx: 0, crumble: -1, route: 'right', fork: fork.name });
      if (rand() < 0.85) pickups.push({ x: leftX + leftW / 2, y: y + 44, kind: 'corn', taken: false });
      if (rand() < 0.8) pickups.push({ x: rightX + rightW / 2, y: y + 44, kind: rand() < 0.55 ? 'corn' : 'feather', taken: false });
      if (rand() < 0.3) {
        knives.push({
          x: rightX + rightW / 2, y: y + 26, len: range(rand, 64, 90),
          speed: range(rand, 1.1, 1.7), phase: rand() * Math.PI * 2, angle: 0,
        });
      }
      prevCentre = VIEW.width / 2;
      wasFork = true;
      y += range(rand, 84, 116) + Math.min(20, metres * 0.1);
      continue;
    }
    if (wasFork) {
      // The reunion beam: one wide platform both shafts can reach,
      // so the fork always rejoins instead of stranding a side.
      platforms.push({ x: 290, y, w: 700, h: 18, kind: 'beam', vx: 0, crumble: -1 });
      prevCentre = VIEW.width / 2;
      wasFork = false;
      y += range(rand, 84, 116) + Math.min(20, metres * 0.1);
      continue;
    }
    const count = rand() < 0.42 ? 2 : 1;
    let rowCentre = prevCentre;
    for (let c = 0; c < count; c += 1) {
      const w = metres < 60 ? range(rand, 150, 240) : range(rand, 104, 190);
      // Each row sits within one jump's reach of the row below it, so the
      // climb flows diagonally instead of forcing long walks.
      const centre = Math.max(w / 2 + 40, Math.min(VIEW.width - w / 2 - 40, prevCentre + range(rand, -260, 260)));
      const x = centre - w / 2;
      rowCentre = centre;
      let kind = 'bale';
      if (metres > 100 && rand() < 0.3) kind = 'beam';
      if (metres > 150 && rand() < 0.24) kind = 'cart';
      // A straw bale crumbles underfoot: never the only way up a row.
      if (metres > 80 && rand() < 0.16 && count > 1) kind = 'straw';
      platforms.push({
        x, y, w, h: kind === 'beam' ? 14 : 22, kind,
        vx: kind === 'cart' ? (rand() < 0.5 ? -70 : 70) * (1 + metres / 220) : 0,
        crumble: -1,
      });
    }
    prevCentre = rowCentre;
    // A swinging carving knife hangs under some platforms past the floor.
    if (metres > 45 && rand() < 0.34) {
      knives.push({
        x: range(rand, 140, VIEW.width - 140), y: y + 26, len: range(rand, 64, 96),
        speed: range(rand, 1.1, 1.9), phase: rand() * Math.PI * 2, angle: 0,
      });
    }
    // A wall oven bursts fire sideways every so often past the hayloft.
    if (metres > 110 && index % 3 === 0) {
      ovens.push({ y: y + 10, side: index % 2 === 0 ? 'left' : 'right', timer: rand() * 3.2, phase: 'idle' });
    }
    // Corn on most rows, a feather now and then, a pie slice rarely.
    if (rand() < 0.62) pickups.push({ x: range(rand, 90, VIEW.width - 90), y: y + 44, kind: 'corn', taken: false });
    if (index % 14 === 5) pickups.push({ x: range(rand, 120, VIEW.width - 120), y: y + 44, kind: 'feather', taken: false });
    if (index % 23 === 11) pickups.push({ x: range(rand, 120, VIEW.width - 120), y: y + 44, kind: 'pie', taken: false });
    // The next row sits one jump above this one: never more than a full
    // jump (176 px) away, so the climb is always possible.
    y += range(rand, 84, 116) + Math.min(20, metres * 0.1);
  }
  return {
    rand,
    time: 0,
    platforms,
    knives,
    ovens,
    pickups,
    pumpkins: [],
    pumpkinTimer: 3,
    player: {
      x: VIEW.width / 2 - PLAYER.width / 2, y: 26, vx: 0, vy: 0,
      onGround: true, coyote: 0, jumpBuffer: 0, jumps: 0,
      hearts: PLAYER.hearts, invuln: 0, featherUntil: -1,
      face: 1, squash: 0, panicked: false,
    },
    farmer: { x: VIEW.width / 2, y: -420, vx: 0, speed: FARMER.baseClimb, lunging: 0, phase: 0, searching: false },
    fireY: -FIRE.startGapBelow,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    maxHeight: 0,
    // Farmer HEAT: noise draws Bram faster. Running and gobbling corn
    // raise it; standing still on a platform (hiding) cools it down.
    // At 75+ Bram goes into a RAGE and climbs much faster.
    heat: 0,
    stillTime: 0,
    // Fork state: which shaft the turkey is in, and every route it
    // picked this climb (shown on the end screen: reason to replay).
    route: null,
    forkName: null,
    routesTaken: new Set(),
    inFork: false,
    cameraY: 0,
    shake: 0,
    over: false,
    won: false,
    events: [],
  };
}

function hurt(world, cause) {
  const player = world.player;
  if (player.invuln > 0 || world.over) return;
  player.hearts -= 1;
  player.invuln = FARMER.invulnerableSeconds;
  player.vy = FARMER.knockback;
  player.y += 30;
  world.combo = 0;
  world.comboTimer = 0;
  world.farmer.y -= 320;
  world.shake = 10;
  world.events.push({ type: 'hurt', cause });
  sfx.hurt();
  if (player.hearts <= 0) {
    world.over = true;
    world.won = false;
    world.events.push({ type: 'over', won: false });
    sfx.lose();
  }
}

function landOn(world, platform) {
  const player = world.player;
  const wasAirborne = !player.onGround;
  player.y = platform.y + platform.h;
  player.vy = 0;
  player.onGround = true;
  player.jumps = 0;
  player.squash = 0.16;
  if (wasAirborne) {
    world.events.push({ type: 'land' });
    sfx.land();
  }
  if (platform.kind === 'straw' && platform.crumble < 0) platform.crumble = 1.1;
  if (platform.kind === 'cart') player.x += platform.vx * STEP;
}

export function stepWorld(world, move, jumpHeld, jumpPressed) {
  if (world.over) return EVENT_OVER;
  world.events = [];
  const dt = STEP;
  const player = world.player;
  world.time += dt;

  // --- player movement: run, jump, double-jump on a feather ---
  const targetVx = move * PLAYER.runSpeed;
  const control = player.onGround ? 1 : PLAYER.airControl;
  player.vx += (targetVx - player.vx) * Math.min(1, control * dt * 14);
  if (move !== 0) player.face = move;
  if (jumpPressed) player.jumpBuffer = PLAYER.jumpBufferSeconds;
  else player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
  if (player.onGround) player.coyote = PLAYER.coyoteSeconds;
  else player.coyote = Math.max(0, player.coyote - dt);
  const canDouble = world.time < player.featherUntil && player.jumps < 2;
  if (player.jumpBuffer > 0 && (player.coyote > 0 || canDouble)) {
    player.vy = PLAYER.jumpVelocity;
    player.jumps += 1;
    player.onGround = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.squash = -0.14;
    world.events.push({ type: 'jump' });
    sfx.jump();
  }
  if (!jumpHeld && player.vy > PLAYER.jumpVelocity * PLAYER.jumpCut) {
    player.vy = PLAYER.jumpVelocity * PLAYER.jumpCut;
  }
  player.vy -= PLAYER.gravity * dt;
  if (player.vy < -PLAYER.maxFall) player.vy = -PLAYER.maxFall;
  const prevY = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  if (player.x < 8) { player.x = 8; player.vx = 0; }
  if (player.x > VIEW.width - 8 - PLAYER.width) { player.x = VIEW.width - 8 - PLAYER.width; player.vx = 0; }
  if (player.y < 26) { player.y = 26; player.vy = 0; player.onGround = true; player.jumps = 0; }

  // --- platforms: land on them while falling, ride the carts ---
  player.onGround = player.y <= 26.5;
  if (player.y <= 26.5) player.jumps = 0;
  for (const platform of world.platforms) {
    if (platform.crumble === 0) continue;
    if (platform.kind === 'cart') {
      platform.x += platform.vx * dt;
      if (platform.x < 36 || platform.x + platform.w > VIEW.width - 36) platform.vx *= -1;
    }
    if (platform.crumble > 0) {
      platform.crumble -= dt;
      if (platform.crumble <= 0) continue;
    }
    const top = platform.y + platform.h;
    const falling = player.vy <= 0;
    const crossed = prevY >= top && player.y <= top;
    const overlap = player.x + PLAYER.width > platform.x + 6 && player.x < platform.x + platform.w - 6;
    if (falling && crossed && overlap && player.y > platform.y - 30) landOn(world, platform);
  }
  player.squash = Math.max(-0.2, Math.min(0.2, player.squash - dt * 0.9));
  player.invuln = Math.max(0, player.invuln - dt);

  // --- score: height climbed, times the combo on corn ---
  const metres = Math.max(0, player.y / PX_PER_METRE);
  if (metres > world.maxHeight) {
    world.score += Math.round((metres - world.maxHeight) * SCORE.perMetre);
    world.maxHeight = metres;
  }
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // --- pickups ---
  const cx = player.x + PLAYER.width / 2;
  const cy = player.y + PLAYER.height / 2;
  for (const pickup of world.pickups) {
    if (pickup.taken) continue;
    const dx = pickup.x - cx;
    const dy = pickup.y - cy;
    if (dx * dx + dy * dy < 52 * 52) {
      pickup.taken = true;
      if (pickup.kind === 'corn') {
        world.combo = Math.min(5, world.combo + 1);
        world.comboTimer = 4;
        world.bestCombo = Math.max(world.bestCombo, world.combo);
        world.score += SCORE.corn * world.combo;
        // Gobbling is loud: corn raises Bram's heat.
        world.heat = Math.min(100, world.heat + 8);
        sfx.gobble();
      } else if (pickup.kind === 'feather') {
        player.featherUntil = world.time + 8;
        world.score += SCORE.feather;
        sfx.feather();
      } else if (pickup.kind === 'pie') {
        player.hearts = Math.min(PLAYER.hearts, player.hearts + 1);
        world.score += SCORE.pie;
        sfx.pie();
      }
      world.events.push({ type: 'pickup', kind: pickup.kind });
    }
  }

  // --- swinging carving knives ---
  for (const knife of world.knives) {
    knife.angle = Math.sin(world.time * knife.speed + knife.phase) * 1.15;
    const tipX = knife.x + Math.sin(knife.angle) * knife.len;
    const tipY = knife.y - Math.cos(knife.angle) * knife.len;
    const dx = tipX - cx;
    const dy = tipY - cy;
    if (dx * dx + dy * dy < 42 * 42 && player.invuln <= 0) hurt(world, 'knife');
  }

  // --- wall ovens: rattle, glow, then burst fire sideways ---
  for (const oven of world.ovens) {
    oven.timer += dt;
    if (oven.timer > 3.2) oven.timer -= 3.2;
    const wasBurst = oven.phase === 'burst';
    oven.phase = oven.timer > 2.7 ? 'burst' : oven.timer > 2.2 ? 'rattle' : 'idle';
    if (oven.phase === 'rattle' && !wasBurst && oven.timer < 2.25) sfx.swish();
    if (oven.phase === 'burst' && !wasBurst) sfx.oven();
    if (oven.phase === 'burst' && player.invuln <= 0) {
      const jetX0 = oven.side === 'left' ? 0 : VIEW.width - 280;
      const jetY0 = oven.y - 24;
      if (cx > jetX0 && cx < jetX0 + 280 && cy > jetY0 && cy < jetY0 + 48) hurt(world, 'oven');
    }
  }

  // --- falling pumpkins past the hayloft ---
  world.pumpkinTimer -= dt;
  if (world.pumpkinTimer <= 0 && world.maxHeight > 90) {
    world.pumpkinTimer = 3.4;
    world.pumpkins.push({
      x: range(world.rand, 80, VIEW.width - 80), y: world.cameraY + VIEW.height + 60,
      vy: 0, r: 26, spin: range(world.rand, -3, 3), angle: 0,
    });
  }
  for (const pumpkin of world.pumpkins) {
    pumpkin.vy -= 1500 * dt;
    pumpkin.y += pumpkin.vy * dt;
    pumpkin.angle += pumpkin.spin * dt;
    const dx = pumpkin.x - cx;
    const dy = pumpkin.y - cy;
    if (dx * dx + dy * dy < (pumpkin.r + 26) * (pumpkin.r + 26) && player.invuln <= 0) hurt(world, 'pumpkin');
  }
  world.pumpkins = world.pumpkins.filter((p) => p.y > world.cameraY - 160);

  // --- farmer HEAT: running and panic raise it, hiding cools it ---
  const running = Math.abs(player.vx) > 300;
  if (player.onGround && move === 0) {
    world.heat = Math.max(0, world.heat - 12 * dt);
    world.stillTime += dt;
  } else {
    world.stillTime = 0;
    if (running) world.heat = Math.min(100, world.heat + 7 * dt);
    else world.heat = Math.max(0, world.heat - 2 * dt);
  }

  // --- fork tracking: which shaft the turkey is climbing ---
  const forkNow = FORKS.find((f) => metres >= f.from && metres < f.to);
  if (forkNow) {
    const side = player.x + PLAYER.width / 2 < VIEW.width / 2 ? 'left' : 'right';
    world.inFork = true;
    world.route = side;
    world.forkName = forkNow.name;
    world.routesTaken.add(`${forkNow.name}: ${side === 'left' ? forkNow.left : forkNow.right}`);
  } else {
    world.inFork = false;
  }

  // --- the farmer climbs after the turkey ---
  const farmer = world.farmer;
  const gap = player.y - farmer.y;
  const catchUp = gap > 1100 ? 1.5 : gap > 700 ? 1.15 : 1;
  // Bram SEARCHES: if the turkey hides still for a while and he is far
  // behind, he stops climbing and sweeps side to side looking for it —
  // and the player can slip away while he searches.
  farmer.searching = world.stillTime > 1.5 && gap > 400;
  const rage = world.heat >= 75 ? 1.25 : 1;
  farmer.speed = (FARMER.baseClimb + world.maxHeight * 0.22) * catchUp * (1 + world.heat / 200) * rage * (farmer.searching ? 0.3 : 1);
  farmer.y += farmer.speed * dt;
  farmer.phase += dt;
  if (farmer.searching) {
    farmer.x = VIEW.width / 2 + Math.sin(world.time * 1.2) * 320;
  } else {
    const chase = Math.max(-1, Math.min(1, (cx - farmer.x) / 260));
    farmer.x += chase * 150 * dt;
  }
  if (farmer.lunging > 0) farmer.lunging -= dt;
  const near = gap < 260;
  player.panicked = near;
  if (near && gap < 160 && gap > 0 && farmer.lunging <= 0) {
    farmer.lunging = FARMER.lungeSeconds;
    farmer.y += 60;
    sfx.sting();
  }
  if (gap < FARMER.catchDistance && player.invuln <= 0) hurt(world, 'farmer');

  // --- the oven fire rises below ---
  world.fireY += FIRE.risePerSecond * dt;
  if (player.y < world.fireY + 34 && player.invuln <= 0) hurt(world, 'fire');

  // --- camera follows the turkey up the barn ---
  const targetCam = Math.max(0, Math.min(WORLD_TOP - VIEW.height, player.y - 470));
  world.cameraY += (targetCam - world.cameraY) * Math.min(1, dt * 6);
  world.shake = Math.max(0, world.shake - dt * 26);

  // --- escaped through the kitchen window ---
  if (player.y >= WORLD_TOP - 46 && !world.over) {
    world.over = true;
    world.won = true;
    world.score += SCORE.escapeBonus;
    world.events.push({ type: 'over', won: true });
    sfx.win();
  }
  if (world.over && !world.won && world.events.every((e) => e.type !== 'over')) {
    world.events.push({ type: 'over', won: false });
  }
  return world.over ? EVENT_OVER : EVENT_NONE;
}

/** A simple autopilot for the screenshot scenes: climb toward the nearest
 *  platform above, jump when under it, double-jump on a feather. While it
 *  rises it keeps steering for the platform it is about to land on (the
 *  nearest top, just passed or just above) instead of chasing the next row
 *  up and drifting off the landing; while it falls it steers for the
 *  nearest platform below. Solid platforms beat crumbling straw. */
export function autopilot(world) {
  const player = world.player;
  const px = player.x + PLAYER.width / 2;

  function nearestBelow(allowStraw) {
    let found = null;
    for (const platform of world.platforms) {
      if (platform.crumble === 0) continue;
      if (!allowStraw && platform.kind === 'straw') continue;
      const top = platform.y + platform.h;
      if (top >= player.y - 4 || top < player.y - 300) continue;
      if (found === null || top > found.y + found.h) found = platform;
    }
    return found;
  }

  function nearestTarget(allowStraw) {
    let found = null;
    let foundDist = Infinity;
    for (const platform of world.platforms) {
      if (platform.crumble === 0) continue;
      if (!allowStraw && platform.kind === 'straw') continue;
      const top = platform.y + platform.h;
      const d = top - player.y;
      // Standing: only rows above. Rising: also the row just passed, which
      // is the landing when the jump falls short.
      const low = player.onGround ? 5 : -160;
      if (d < low || d > 300) continue;
      const dist = Math.abs(d);
      if (dist < foundDist) {
        foundDist = dist;
        found = platform;
      }
    }
    return found;
  }

  // Falling: steer for the nearest platform below and land on it.
  if (player.vy < 0) {
    const landing = nearestBelow(false) || nearestBelow(true);
    if (landing !== null) {
      const centre = landing.x + landing.w / 2;
      return { move: centre > px + 14 ? 1 : centre < px - 14 ? -1 : 0, jump: false };
    }
  }
  const best = nearestTarget(false) || nearestTarget(true);
  if (best === null) return { move: 0, jump: false };
  const centre = best.x + best.w / 2;
  const move = centre > px + 14 ? 1 : centre < px - 14 ? -1 : 0;
  // Jump once the platform above is within one jump's horizontal reach:
  // the turkey steers onto it mid-air, so waiting to stand under its
  // centre wastes the climb and walks the turkey off narrow beams.
  const reach = 260;
  const under = px + reach > best.x && px - reach < best.x + best.w;
  // A knife blade guarding the landing makes the turkey wait — but never
  // forever: after a short wait it jumps anyway and takes the hit rather
  // than letting the farmer catch up.
  let knifeNear = false;
  const top = best.y + best.h;
  for (const knife of world.knives) {
    const tipX = knife.x + Math.sin(knife.angle) * knife.len;
    const tipY = knife.y - Math.cos(knife.angle) * knife.len;
    if (Math.abs(tipX - centre) < 80 && tipY > top - 40 && tipY < top + 110) knifeNear = true;
  }
  if (knifeNear && player.onGround && under) {
    world.pilotWait = (world.pilotWait || 0) + STEP;
    if (world.pilotWait < 1.2) return { move: 0, jump: false };
  }
  world.pilotWait = 0;
  const jump = player.onGround && under;
  return { move, jump };
}

export function climbMetres(world) {
  return Math.floor(world.player.y / PX_PER_METRE);
}

export function farmerGapMetres(world) {
  return Math.max(0, Math.floor((world.player.y - world.farmer.y) / PX_PER_METRE));
}
