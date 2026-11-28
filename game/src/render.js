// Gobble Up! — every pixel: the barn shaft, the turkey, the farmer, the
// fire, the knives and ovens, the HUD and the title / pause / end screens.
// World y grows upward; the canvas is flipped once per frame so the climb
// reads bottom-to-top, and text is drawn afterwards in screen space.
import { CLIMB_METRES, FARMER, FORKS, PLAYER, PX_PER_METRE, VIEW, WORLD_TOP, ZONES } from './config.js';
import { climbMetres, farmerGapMetres, zoneAt } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

export function drawTurkey(ctx, x, y, scale, face, panicked, squash, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face, scale * (1 + (squash || 0)));
  const bob = Math.sin(t * 9) * 2;
  // Tail feathers, fanned behind.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(-26, -6, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3f';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(-24, -6, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#a06a32';
  ctx.beginPath();
  ctx.ellipse(0, -30 + bob, 30, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a3f';
  ctx.beginPath();
  ctx.ellipse(6, -26 + bob, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(-6, -28 + bob, 16, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = '#a06a32';
  ctx.beginPath();
  ctx.ellipse(14, -58 + bob, 13, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(24, -62 + bob);
  ctx.lineTo(40, -57 + bob);
  ctx.lineTo(24, -52 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(26, -50 + bob, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide and panicked when the farmer is close.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(18, -64 + bob, panicked ? 6 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(20, -64 + bob, panicked ? 3 : 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-8 + Math.sin(t * 9) * 6, 0);
  ctx.moveTo(8, -2);
  ctx.lineTo(8 - Math.sin(t * 9) * 6, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, scale, t, lunging) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const lean = lunging > 0 ? 0.35 : 0.08;
  ctx.rotate(lean);
  // Legs and overalls.
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-22, -52, 18, 52);
  ctx.fillRect(4, -52, 18, 52);
  ctx.fillStyle = '#2c4a72';
  ctx.fillRect(-24, -96, 48, 48);
  // Shirt.
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(-26, -118, 52, 30);
  // Arms reaching up with the net.
  ctx.strokeStyle = '#c94f38';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-22, -104);
  ctx.lineTo(-44, -148);
  ctx.moveTo(22, -104);
  ctx.lineTo(44, -148);
  ctx.stroke();
  // Net.
  ctx.strokeStyle = '#d8c9a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -158, 46, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (let i = -3; i <= 3; i += 1) {
    ctx.moveTo(i * 12, -174);
    ctx.lineTo(i * 12, -142);
  }
  ctx.stroke();
  // Head, flat cap, moustache.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -132, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.ellipse(0, -146, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-20, -152, 40, 7);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-9, -128, 18, 5);
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-7, -136, 2.4, 0, Math.PI * 2);
  ctx.arc(7, -136, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlatform(ctx, platform, t) {
  const top = platform.y + platform.h;
  ctx.save();
  // Fork shafts fly a pennant: green for the shortcut, orange for loot.
  if (platform.route) {
    ctx.fillStyle = platform.route === 'left' ? '#7ac74f' : '#ffb13c';
    ctx.beginPath();
    ctx.moveTo(platform.x + platform.w / 2, top + 26);
    ctx.lineTo(platform.x + platform.w / 2 + 22, top + 34);
    ctx.lineTo(platform.x + platform.w / 2, top + 42);
    ctx.closePath();
    ctx.fill();
  }
  if (platform.kind === 'floor') {
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(platform.x, -60, platform.w, 86);
    ctx.fillStyle = '#a06a32';
    ctx.fillRect(platform.x, -60, platform.w, 10);
    ctx.fillStyle = '#e8c96a';
    for (let x = platform.x + 40; x < platform.x + platform.w; x += 90) {
      ctx.beginPath();
      ctx.ellipse(x, -48, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (platform.kind === 'beam') {
    ctx.fillStyle = '#6a4020';
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(platform.x, top - 5, platform.w, 5);
  } else if (platform.kind === 'cart') {
    ctx.fillStyle = '#b98a3e';
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(platform.x, top - 6, platform.w, 6);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.arc(platform.x + 16, platform.y - 2, 9, 0, Math.PI * 2);
    ctx.arc(platform.x + platform.w - 16, platform.y - 2, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (platform.kind === 'straw') {
    const alpha = platform.crumble > 0 ? Math.max(0.25, platform.crumble / 0.6) : 1;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(platform.x + platform.w / 2, top - 8, platform.w / 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a13c';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(platform.x + 12 + i * (platform.w / 5), top - 16, 3, 12);
    }
  } else {
    // Hay bale: a fat golden mound with straw strokes.
    ctx.fillStyle = '#d8a83c';
    ctx.beginPath();
    ctx.ellipse(platform.x + platform.w / 2, top - 14, platform.w / 2, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8822a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(platform.x + platform.w / 2, top - 14, platform.w / 2 - 10, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168,130,42,0.8)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 4; i += 1) {
      const sx = platform.x + (platform.w / 5) * i;
      ctx.beginPath();
      ctx.moveTo(sx, top - 30);
      ctx.lineTo(sx + 8, top - 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBackground(ctx, world) {
  const cam = world.cameraY;
  const metres = cam / PX_PER_METRE;
  const zone = zoneAt(metres);
  const next = zoneAt(Math.min(CLIMB_METRES - 1, metres + 40));
  const blend = Math.min(1, (metres - zone.from) / 40);
  const sky = mix(zone.sky, next.sky, blend);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, sky);
  grad.addColorStop(1, mix(zone.wall, '#3a2418', 0.55));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Barn wall planks, scrolling with the camera: faint horizontal seams
  // and two dark support beams at the sides.
  ctx.fillStyle = 'rgba(0,0,0,0.07)';
  const plankH = 86;
  const offset = cam % plankH;
  for (let y = -offset; y < VIEW.height; y += plankH) {
    ctx.fillRect(0, y, VIEW.width, 3);
  }
  ctx.fillStyle = 'rgba(40,20,8,0.28)';
  ctx.fillRect(28, 0, 34, VIEW.height);
  ctx.fillRect(VIEW.width - 62, 0, 34, VIEW.height);
  ctx.fillStyle = 'rgba(255,230,160,0.10)';
  ctx.fillRect(28, 0, 4, VIEW.height);
  ctx.fillRect(VIEW.width - 62, 0, 4, VIEW.height);
  // Light shafts from the barn door and the kitchen window.
  ctx.fillStyle = 'rgba(255,240,180,0.10)';
  ctx.beginPath();
  ctx.moveTo(180, 0);
  ctx.lineTo(420, 0);
  ctx.lineTo(640, VIEW.height);
  ctx.lineTo(340, VIEW.height);
  ctx.closePath();
  ctx.fill();
  if (metres > 200) {
    ctx.fillStyle = 'rgba(255,220,120,0.20)';
    ctx.beginPath();
    ctx.moveTo(880, 0);
    ctx.lineTo(1120, 0);
    ctx.lineTo(1000, VIEW.height);
    ctx.lineTo(760, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  // Drifting leaves and dust.
  ctx.fillStyle = 'rgba(255,220,140,0.5)';
  for (let i = 0; i < 14; i += 1) {
    const px = (i * 173 + cam * 0.3) % VIEW.width;
    const py = (i * 97 + world.time * 22) % VIEW.height;
    ctx.beginPath();
    ctx.arc(px, py, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHud(ctx, world) {
  const player = world.player;
  const metres = climbMetres(world);
  ctx.save();
  ctx.textBaseline = 'top';
  // Score, big.
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 18, 14, 300, 86, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), 34, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(`HEIGHT ${metres} m  /  ${CLIMB_METRES} m`, 34, 68);
  // Hearts.
  for (let i = 0; i < PLAYER.hearts; i += 1) {
    const hx = 350 + i * 44;
    const hy = 34;
    ctx.fillStyle = i < player.hearts ? '#e8452c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 12);
    ctx.bezierCurveTo(hx - 16, hy - 4, hx - 8, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 8, hy - 16, hx + 16, hy - 4, hx, hy + 12);
    ctx.fill();
  }
  // Combo.
  if (world.combo > 1) {
    ctx.fillStyle = '#ffb13c';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, 350, 62);
  }
  // Feather timer.
  if (world.time < player.featherUntil) {
    ctx.fillStyle = '#8ad8ff';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(`FEATHER ${Math.ceil(player.featherUntil - world.time)}s`, 540, 30);
  }
  // Farmer gap meter, top right.
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, VIEW.width - 330, 14, 312, 86, 14);
  ctx.fill();
  ctx.fillStyle = '#ffb13c';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('FARMER BRAM', VIEW.width - 314, 24);
  const gap = farmerGapMetres(world);
  const frac = Math.max(0, Math.min(1, gap / 40));
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, VIEW.width - 314, 52, 280, 16, 8);
  ctx.fill();
  ctx.fillStyle = gap < 8 ? '#e8452c' : gap < 18 ? '#ffb13c' : '#7ac74f';
  roundRect(ctx, VIEW.width - 314, 52, 280 * frac, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(gap < 3 ? 'HE IS RIGHT BEHIND YOU!' : `${gap} m BEHIND YOU`, VIEW.width - 314, 74);
  // Farmer HEAT meter, bottom left: noise draws Bram faster, hiding
  // cools him down. At 75+ he rages and climbs much faster.
  const heat = world.heat || 0;
  const heatWord = heat >= 75 ? 'RAGE!' : heat >= 45 ? 'HUNTING' : heat >= 20 ? 'SUSPICIOUS' : 'CALM';
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 18, VIEW.height - 104, 300, 56, 14);
  ctx.fill();
  ctx.fillStyle = heat >= 75 ? '#e8452c' : '#ffb13c';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText(`FARMER HEAT  ${heatWord}`, 34, VIEW.height - 96);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 34, VIEW.height - 70, 268, 14, 7);
  ctx.fill();
  ctx.fillStyle = heat >= 75 ? '#e8452c' : heat >= 45 ? '#ffb13c' : '#7ac74f';
  roundRect(ctx, 34, VIEW.height - 70, 268 * (heat / 100), 14, 7);
  ctx.fill();
  // Fork banner, top centre: the choice is visible while it matters.
  if (world.inFork && world.forkName) {
    const fork = FORKS.find((f) => f.name === world.forkName);
    const sideWord = world.route === 'left' ? '◀ SHORTCUT' : world.route === 'right' ? 'LOOT ▶' : 'PICK A SIDE';
    ctx.fillStyle = 'rgba(20,12,6,0.65)';
    roundRect(ctx, VIEW.width / 2 - 330, 108, 660, 40, 20);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${world.forkName} — LEFT: ${fork ? fork.left : ''}  •  RIGHT: ${fork ? fork.right : ''}  —  ${sideWord}`, VIEW.width / 2, 118);
    ctx.textAlign = 'left';
  }
  // Zone name, bottom centre.
  const zone = zoneAt(metres);
  ctx.fillStyle = 'rgba(20,12,6,0.5)';
  roundRect(ctx, VIEW.width / 2 - 110, VIEW.height - 44, 220, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(zone.name, VIEW.width / 2, VIEW.height - 36);
  ctx.textAlign = 'left';
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTitle(ctx, world, best) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#f7c873');
  grad.addColorStop(0.6, '#e89a52');
  grad.addColorStop(1, '#8a5a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Barn silhouette and sun.
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.beginPath();
  ctx.moveTo(880, 560);
  ctx.lineTo(1040, 430);
  ctx.lineTo(1200, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff2c0';
  ctx.beginPath();
  ctx.arc(1060, 180, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,242,192,0.35)';
  ctx.beginPath();
  ctx.arc(1060, 180, 96, 0, Math.PI * 2);
  ctx.fill();
  // The turkey, big, on a hay bale at the lower left, clear of the card.
  ctx.fillStyle = '#d8a83c';
  ctx.beginPath();
  ctx.ellipse(250, 620, 170, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  drawTurkey(ctx, 250, 590, 2.6, 1, false, 0, world.time);
  // The farmer lurking at the edge with his net.
  drawFarmer(ctx, 1130, 650, 1.0, world.time, 0);
  // Title.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2a10';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText('GOBBLE UP!', VIEW.width / 2, 84);
  ctx.fillStyle = '#fff2c0';
  ctx.font = '900 80px system-ui, sans-serif';
  ctx.fillText('GOBBLE UP!', VIEW.width / 2, 80);
  ctx.fillStyle = '#5d2a10';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillText('The Great Barn Climb — escape Thanksgiving dinner', VIEW.width / 2, 178);
  // Controls card.
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, VIEW.width / 2 - 300, 250, 600, 150, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('← →  move      SPACE / ↑  jump (hold = higher)', VIEW.width / 2, 272);
  ctx.fillText('Feather = double jump      Corn = points', VIEW.width / 2, 310);
  ctx.fillText('Forks: LEFT shortcut, RIGHT loot — noise raises', VIEW.width / 2, 348);
  ctx.fillText('Bram\'s HEAT. Hide still and he searches, not chases!', VIEW.width / 2, 376);
  // Start button.
  ctx.fillStyle = '#e8452c';
  roundRect(ctx, VIEW.width / 2 - 220, 440, 440, 72, 36);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 29px system-ui, sans-serif';
  ctx.fillText('PRESS SPACE TO CLIMB', VIEW.width / 2, 460);
  if (best > 0) {
    ctx.fillStyle = '#5d2a10';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`Best climb: ${best} m`, VIEW.width / 2, 548);
  }
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(93,42,16,0.8)';
  ctx.fillText('P pause   •   M mute   •   R restart', VIEW.width / 2, 640);
  ctx.restore();
}

function drawEnd(ctx, world, best) {
  ctx.save();
  const won = world.won;
  ctx.fillStyle = won ? 'rgba(20,60,30,0.82)' : 'rgba(40,10,6,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Dawn woods for the escape, the farmer's platter for the catch.
  if (won) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, '#ffd98a');
    grad.addColorStop(1, '#3a6a3a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#2c522c';
    for (let i = 0; i < 7; i += 1) {
      const tx = 60 + i * 180;
      ctx.beginPath();
      ctx.moveTo(tx, 560);
      ctx.lineTo(tx + 70, 300);
      ctx.lineTo(tx + 140, 560);
      ctx.closePath();
      ctx.fill();
    }
    drawTurkey(ctx, 210, 580, 2.8, 1, false, 0, world.time);
  } else {
    drawFarmer(ctx, 980, 600, 1.6, world.time, 0);
    ctx.fillStyle = '#d8c9a0';
    ctx.beginPath();
    ctx.ellipse(980, 640, 150, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    drawTurkey(ctx, 210, 580, 2.8, -1, true, 0, world.time);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#fff2c0' : '#ffb13c';
  ctx.font = '900 96px system-ui, sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillText(
    won ? 'Gobble burst through the kitchen window into the dawn woods!' : 'Bram got his turkey. The platter was waiting.',
    VIEW.width / 2, 190,
  );
  // Stats card.
  ctx.fillStyle = 'rgba(20,12,6,0.6)';
  roundRect(ctx, VIEW.width / 2 - 280, 250, 560, 196, 16);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(`SCORE  ${world.score}`, VIEW.width / 2, 276);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`Height climbed: ${climbMetres(world)} m   •   Best combo: x${Math.max(1, world.bestCombo)}`, VIEW.width / 2, 330);
  ctx.fillText(`Best climb: ${best} m`, VIEW.width / 2, 368);
  const routes = [...(world.routesTaken || [])].join('  •  ');
  if (routes) {
    ctx.fillStyle = '#8ad8ff';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(`Routes: ${routes}`, VIEW.width / 2, 404);
  }
  // Restart button.
  ctx.fillStyle = '#e8452c';
  roundRect(ctx, VIEW.width / 2 - 220, 460, 440, 72, 36);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 29px system-ui, sans-serif';
  ctx.fillText('PRESS R TO CLIMB AGAIN', VIEW.width / 2, 480);
  ctx.restore();
}

export function drawGame(ctx, world, screen, best) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, world, best);
    return;
  }
  if (screen === SCREEN_OVER) {
    drawEnd(ctx, world, best);
    return;
  }
  drawBackground(ctx, world);
  const shakeX = world.shake > 0 ? (Math.random() - 0.5) * world.shake : 0;
  const shakeY = world.shake > 0 ? (Math.random() - 0.5) * world.shake : 0;
  ctx.save();
  ctx.translate(shakeX, VIEW.height + world.cameraY + shakeY);
  ctx.scale(1, -1);
  // The rising oven fire: a glowing band with licking flames.
  const fireH = 130;
  const fireGrad = ctx.createLinearGradient(0, world.fireY, 0, world.fireY + fireH);
  fireGrad.addColorStop(0, '#ff5a1e');
  fireGrad.addColorStop(0.6, '#ffb13c');
  fireGrad.addColorStop(1, 'rgba(255,177,60,0)');
  ctx.fillStyle = fireGrad;
  ctx.fillRect(0, world.fireY, VIEW.width, fireH);
  for (let x = 20; x < VIEW.width; x += 64) {
    const h = 44 + Math.sin(world.time * 7 + x * 1.7) * 18 + Math.sin(world.time * 13 + x) * 8;
    ctx.fillStyle = x % 128 === 20 ? '#ff7a2a' : '#ff5a1e';
    ctx.beginPath();
    ctx.moveTo(x, world.fireY + fireH);
    ctx.quadraticCurveTo(x + 12, world.fireY + fireH + h * 0.7, x + 24, world.fireY + fireH + h);
    ctx.quadraticCurveTo(x + 36, world.fireY + fireH + h * 0.7, x + 48, world.fireY + fireH);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.moveTo(x + 12, world.fireY + fireH);
    ctx.quadraticCurveTo(x + 20, world.fireY + fireH + h * 0.45, x + 24, world.fireY + fireH + h * 0.62);
    ctx.quadraticCurveTo(x + 28, world.fireY + fireH + h * 0.45, x + 36, world.fireY + fireH);
    ctx.closePath();
    ctx.fill();
  }
  // Platforms.
  for (const platform of world.platforms) {
    if (platform.y + platform.h < world.cameraY - 80 || platform.y > world.cameraY + VIEW.height + 80) continue;
    drawPlatform(ctx, platform, world.time);
  }
  // Pickups.
  for (const pickup of world.pickups) {
    if (pickup.taken) continue;
    if (pickup.y < world.cameraY - 60 || pickup.y > world.cameraY + VIEW.height + 60) continue;
    const bob = Math.sin(world.time * 4 + pickup.x) * 5;
    if (pickup.kind === 'corn') {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.ellipse(pickup.x, pickup.y + bob, 12, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.ellipse(pickup.x, pickup.y + bob, 7, 13, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (pickup.kind === 'feather') {
      ctx.fillStyle = '#8ad8ff';
      ctx.beginPath();
      ctx.ellipse(pickup.x, pickup.y + bob, 8, 18, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(pickup.x, pickup.y + bob, 4, 12, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e8452c';
      ctx.beginPath();
      ctx.moveTo(pickup.x, pickup.y + bob - 14);
      ctx.lineTo(pickup.x + 14, pickup.y + bob);
      ctx.lineTo(pickup.x, pickup.y + bob + 14);
      ctx.lineTo(pickup.x - 14, pickup.y + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff2c0';
      ctx.beginPath();
      ctx.arc(pickup.x, pickup.y + bob, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wall ovens.
  for (const oven of world.ovens) {
    if (oven.y < world.cameraY - 80 || oven.y > world.cameraY + VIEW.height + 80) continue;
    const ox = oven.side === 'left' ? 0 : VIEW.width - 64;
    const rattle = oven.phase === 'rattle' ? Math.sin(world.time * 40) * 3 : 0;
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(ox + rattle, oven.y - 34, 64, 68);
    ctx.fillStyle = oven.phase === 'burst' ? '#ff5a1e' : oven.phase === 'rattle' ? '#ffb13c' : '#8a4a1e';
    ctx.fillRect(ox + rattle + 8, oven.y - 24, 48, 48);
    ctx.fillStyle = '#ffb13c';
    ctx.fillRect(ox + rattle + 8, oven.y - 24, 48, 5);
    ctx.fillStyle = '#d8c9a0';
    ctx.fillRect(ox + rattle + 8, oven.y - 30, 48, 6);
    if (oven.phase === 'burst') {
      const jetX = oven.side === 'left' ? 64 : VIEW.width - 64 - 280;
      const jetGrad = ctx.createLinearGradient(jetX, 0, jetX + 280, 0);
      if (oven.side === 'left') {
        jetGrad.addColorStop(0, '#ff5a1e');
        jetGrad.addColorStop(1, 'rgba(255,90,30,0)');
      } else {
        jetGrad.addColorStop(0, 'rgba(255,90,30,0)');
        jetGrad.addColorStop(1, '#ff5a1e');
      }
      ctx.fillStyle = jetGrad;
      ctx.fillRect(jetX, oven.y - 24, 280, 48);
    }
  }
  // Swinging carving knives.
  for (const knife of world.knives) {
    if (knife.y < world.cameraY - 140 || knife.y > world.cameraY + VIEW.height + 140) continue;
    const tipX = knife.x + Math.sin(knife.angle) * knife.len;
    const tipY = knife.y - Math.cos(knife.angle) * knife.len;
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(knife.x, knife.y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(-knife.angle);
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(10, 6);
    ctx.lineTo(0, 14);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-5, 14, 10, 18);
    ctx.restore();
  }
  // Falling pumpkins.
  for (const pumpkin of world.pumpkins) {
    ctx.save();
    ctx.translate(pumpkin.x, pumpkin.y);
    ctx.rotate(pumpkin.angle);
    ctx.fillStyle = '#e8722a';
    ctx.beginPath();
    ctx.ellipse(0, 0, pumpkin.r, pumpkin.r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b84e14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, pumpkin.r * 0.55, pumpkin.r * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#3a6a2a';
    ctx.fillRect(-3, pumpkin.r * 0.8, 6, 10);
    ctx.restore();
  }
  // The kitchen window glow at the top.
  if (world.cameraY + VIEW.height > WORLD_TOP - 200) {
    ctx.fillStyle = 'rgba(255,220,120,0.25)';
    ctx.fillRect(VIEW.width / 2 - 130, WORLD_TOP - 190, 260, 190);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(VIEW.width / 2 - 130, WORLD_TOP - 190, 260, 12);
    ctx.fillRect(VIEW.width / 2 - 130, WORLD_TOP - 190, 12, 190);
    ctx.fillRect(VIEW.width / 2 + 118, WORLD_TOP - 190, 12, 190);
    ctx.fillRect(VIEW.width / 2 - 6, WORLD_TOP - 190, 12, 190);
    ctx.fillStyle = '#fff2c0';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.save();
    ctx.scale(1, -1);
    ctx.textAlign = 'center';
    ctx.fillText('THE WINDOW — FREEDOM!', 0, -(WORLD_TOP - 210));
    ctx.restore();
  }
  // The farmer and the turkey are drawn in screen space after the flip:
  // their art is drawn head-up, and the flipped world would mirror them.
  ctx.restore();
  const toScreenY = (worldY) => VIEW.height - (worldY - world.cameraY) + shakeY;
  const farmer = world.farmer;
  if (farmer.y > world.cameraY - 200 && farmer.y < world.cameraY + VIEW.height + 200) {
    const blink = world.player.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
    if (!blink) drawFarmer(ctx, farmer.x + shakeX, toScreenY(farmer.y), 1, world.time, farmer.lunging);
    // Bram's thought bubble: "?" while he searches for a hidden turkey,
    // "!" when he rages or lunges.
    const bubble = farmer.searching ? '?' : (world.heat >= 75 || farmer.lunging > 0 ? '!' : null);
    if (bubble) {
      ctx.fillStyle = bubble === '!' ? '#e8452c' : '#ffe9a8';
      ctx.beginPath();
      ctx.arc(farmer.x + 52 + shakeX, toScreenY(farmer.y) - 168, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bubble === '!' ? '#ffffff' : '#5d2a10';
      ctx.font = '900 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bubble, farmer.x + 52 + shakeX, toScreenY(farmer.y) - 178);
      ctx.textAlign = 'left';
    }
  }
  const player = world.player;
  const blink = player.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (!blink) {
    drawTurkey(ctx, player.x + PLAYER.width / 2 + shakeX, toScreenY(player.y), 1, player.face, player.panicked, player.squash, world.time);
  }
  drawHud(ctx, world);
  if (screen === SCREEN_PAUSE) {
    ctx.fillStyle = 'rgba(10,6,2,0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff2c0';
    ctx.font = '900 64px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.width / 2, 320);
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('P to keep climbing   •   R to start over', VIEW.width / 2, 380);
    ctx.textAlign = 'left';
  }
}
