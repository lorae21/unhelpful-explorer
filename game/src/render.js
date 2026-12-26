// Layered top-down storybook dusk renderer for The Unhelpful Explorer.

import {
  CAMPFIRE,
  CASTLE,
  FLOWERS,
  GROVE_WALL,
  LANTERNS,
  OBSTACLES,
  PALETTE,
  PATHS,
  POND,
  SIGNS,
  THRESHOLD_ARCH,
  TREES,
  WORLD,
} from './config.js';
import { renderMinimap } from './minimap.js';

function drawGroundPatches(ctx, state) {
  ctx.fillStyle = PALETTE.grassBase;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Distinct biome washes so each zone reads cleanly at a glance.
  ctx.fillStyle = PALETTE.grassMeadow;
  ctx.fillRect(0, 0, 810, WORLD.height);

  ctx.fillStyle = '#36504b';
  ctx.fillRect(810, 0, 1048, 720);

  ctx.fillStyle = PALETTE.grassGrove;
  ctx.fillRect(810, 720, 1048, 780);

  ctx.fillStyle = state.honest ? '#465a44' : PALETTE.grassHollow;
  ctx.fillRect(1858, 0, 542, WORLD.height);

  // Soft mossy patches
  const patches = [
    [220, 620, 190, 95], [560, 830, 160, 85], [1080, 320, 210, 130],
    [1430, 420, 175, 95], [1260, 1020, 220, 110], [1640, 990, 180, 120],
    [2090, 1005, 195, 145], [2020, 840, 110, 75], [2180, 1120, 115, 70],
  ];
  for (const [px, py, rx, ry] of patches) {
    ctx.fillStyle = 'rgba(120, 162, 118, 0.12)';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle hand-painted grass tufts
  ctx.strokeStyle = 'rgba(176, 206, 160, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 160; i += 1) {
    const gx = (i * 197 + 60) % (WORLD.width - 120) + 60;
    const gy = (i * 313 + 70) % (WORLD.height - 140) + 70;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 3, gy - 7);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 8);
    ctx.stroke();
  }
}

function drawPond(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(19, 32, 34, 0.36)';
  ctx.beginPath();
  ctx.ellipse(POND.x, POND.y + 4, POND.rx + 12, POND.ry + 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c7361';
  ctx.beginPath();
  ctx.ellipse(POND.x, POND.y, POND.rx + 8, POND.ry + 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.waterShallow;
  ctx.beginPath();
  ctx.ellipse(POND.x - 16, POND.y - 10, POND.rx * 0.72, POND.ry * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle water ripples
  const ripple = (time * 0.5) % 1;
  ctx.strokeStyle = `rgba(192, 232, 240, ${(1 - ripple) * 0.35})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(POND.x + 26, POND.y + 10, 12 + ripple * 28, 7 + ripple * 16, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Lily pads
  const pads = [[-45, -18, 12], [-22, -26, 9], [52, 18, 11]];
  for (const [ox, oy, r] of pads) {
    ctx.fillStyle = '#4e7b57';
    ctx.beginPath();
    ctx.arc(POND.x + ox, POND.y + oy, r, 0.25, Math.PI * 2 - 0.25);
    ctx.lineTo(POND.x + ox, POND.y + oy);
    ctx.fill();
  }
  ctx.restore();
}

function drawPaths(ctx) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const path of PATHS) {
    ctx.strokeStyle = path.kind === 'cobble' ? PALETTE.cobbleDark : PALETTE.pathEdge;
    ctx.lineWidth = path.width + 12;
    ctx.beginPath();
    path.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    ctx.strokeStyle = path.kind === 'cobble' ? '#797d8a' : PALETTE.pathDirt;
    ctx.lineWidth = path.width;
    ctx.beginPath();
    path.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    if (path.kind === 'cobble') {
      // Stepping stones along cobbled roads
      ctx.fillStyle = 'rgba(220, 224, 234, 0.22)';
      for (let i = 0; i < path.points.length - 1; i += 1) {
        const [x1, y1] = path.points[i];
        const [x2, y2] = path.points[i + 1];
        const seg = Math.hypot(x2 - x1, y2 - y1);
        const count = Math.floor(seg / 28);
        for (let s = 1; s < count; s += 1) {
          const t = s / count;
          const sx = x1 + (x2 - x1) * t + ((s % 2) * 8 - 4);
          const sy = y1 + (y2 - y1) * t + (((s + i) % 2) * 6 - 3);
          ctx.beginPath();
          ctx.ellipse(sx, sy, 9, 6, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Subtle ridge slide track under the shy castle so its sliding looks intentional & tactile.
  ctx.strokeStyle = 'rgba(42, 46, 58, 0.42)';
  ctx.lineWidth = 10;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(CASTLE.minX + 20, CASTLE.homeY + 26);
  ctx.lineTo(CASTLE.maxX - 20, CASTLE.homeY + 26);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawFlowers(ctx, time) {
  for (let i = 0; i < FLOWERS.length; i += 1) {
    const [fx, fy] = FLOWERS[i];
    const sway = Math.sin(time * 1.4 + i) * 1.4;
    ctx.fillStyle = i % 3 === 0 ? '#f6d27a' : i % 3 === 1 ? '#f2efe9' : '#e6a8b7';
    ctx.beginPath();
    ctx.arc(fx + sway, fy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d19b41';
    ctx.beginPath();
    ctx.arc(fx + sway, fy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWalls(ctx, state) {
  // Regular stone boundary walls and boulders
  for (const obs of OBSTACLES) {
    if (obs.w > WORLD.width - 10 || obs.h > WORLD.height - 10) continue; // outer edge frame drawn separately
    // Cast shadow
    ctx.fillStyle = 'rgba(10, 14, 22, 0.34)';
    ctx.fillRect(obs.x + 5, obs.y + 7, obs.w, obs.h);

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(obs.x + 2, obs.y + 2, obs.w - 4, obs.h - 8);
    ctx.fillStyle = PALETTE.stoneTop;
    ctx.fillRect(obs.x + 4, obs.y + 2, obs.w - 8, Math.min(10, obs.h - 10));

    // Moss caps
    ctx.fillStyle = PALETTE.moss;
    for (let my = obs.y + 18; my < obs.y + obs.h - 16; my += 56) {
      ctx.beginPath();
      ctx.ellipse(obs.x + obs.w * 0.5, my, Math.min(12, obs.w * 0.35), 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer perimeter forest border
  ctx.fillStyle = '#1b2726';
  ctx.fillRect(0, 0, WORLD.width, 46);
  ctx.fillRect(0, WORLD.height - 46, WORLD.width, 46);
  ctx.fillRect(0, 0, 46, WORLD.height);
  ctx.fillRect(WORLD.width - 46, 0, 46, WORLD.height);

  // Threshold Arch framing Zone 1 -> Zone 2
  const ax = THRESHOLD_ARCH.x;
  const ay = THRESHOLD_ARCH.y;
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(ax - 18, ay - 88, 36, 26);
  ctx.fillRect(ax - 18, ay + 62, 36, 26);
  ctx.fillStyle = state.solved.controls || state.honest ? PALETTE.amber : '#b6bdc9';
  ctx.beginPath();
  ctx.arc(ax, ay - 75, 6, 0, Math.PI * 2);
  ctx.arc(ax, ay + 75, 6, 0, Math.PI * 2);
  ctx.fill();

  // Hidden Wall segment in Chime Grove!
  const wx = GROVE_WALL.x - GROVE_WALL.thickness / 2;
  const wy = GROVE_WALL.hiddenTop;
  const wh = GROVE_WALL.hiddenBottom - GROVE_WALL.hiddenTop;
  const openAmt = state.flags.wallOpen;

  ctx.save();
  if (openAmt < 0.96) {
    // Disguised stone panel that subtly shimmers and parts when opened or passed.
    const alpha = Math.max(0, 1 - openAmt);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#5a606e';
    ctx.fillRect(wx, wy, GROVE_WALL.thickness, wh);
    ctx.fillStyle = '#7c818f';
    ctx.fillRect(wx + 3, wy + 2, GROVE_WALL.thickness - 6, wh - 6);

    // Subtle mortar cracks + moss tells so sharp eyes spot the secret door.
    ctx.strokeStyle = `rgba(244, 193, 106, ${0.18 + Math.sin(state.time * 2.8) * 0.1 + state.flags.wallShimmer * 0.25})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + 8, wy + 10);
    ctx.lineTo(wx + 24, wy + wh * 0.45);
    ctx.lineTo(wx + 12, wy + wh - 12);
    ctx.stroke();

    ctx.fillStyle = '#5f8764';
    ctx.beginPath();
    ctx.ellipse(wx + 6, wy + wh * 0.35, 8, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(wx + GROVE_WALL.thickness - 4, wy + wh * 0.72, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm glow spilling out from behind the hidden wall!
  const spill = ctx.createRadialGradient(GROVE_WALL.x + 12, (wy + wy + wh) / 2, 8, GROVE_WALL.x + 12, (wy + wy + wh) / 2, 92);
  spill.addColorStop(0, `rgba(244, 193, 106, ${0.18 + state.flags.wallShimmer * 0.24})`);
  spill.addColorStop(1, 'rgba(244, 193, 106, 0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.arc(GROVE_WALL.x + 12, (wy + wy + wh) / 2, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSigns(ctx, state) {
  ctx.save();
  for (const sign of SIGNS) {
    const honest = state.honest || (sign.id === 'controls' && state.solved.controls && state.honest);
    const label = honest ? sign.honestText : sign.text;
    const tilt = !honest && sign.id === 'controls' ? -0.06 + Math.sin(state.time * 2.2) * 0.015 : !honest ? 0.03 : 0;

    ctx.save();
    ctx.translate(sign.x, sign.y);
    ctx.rotate(tilt);

    // Shadow & post
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(-5, -4, 10, 26);

    // Board
    const bw = Math.max(122, label.length * 7.6 + 24);
    ctx.fillStyle = '#533522';
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -44, bw, 42, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodLight;
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + 2, -42, bw - 4, 38, 5);
    ctx.fill();

    // Sign text
    ctx.fillStyle = '#fff5e4';
    ctx.font = '600 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, -25);

    ctx.fillStyle = 'rgba(255, 240, 210, 0.78)';
    ctx.font = 'italic 10px system-ui, sans-serif';
    ctx.fillText(honest ? 'honest now' : sign.subtext, 0, -10);

    // Cheeky little arrow on the controls sign
    if (sign.id === 'controls') {
      ctx.fillStyle = PALETTE.amber;
      ctx.font = 'bold 13px system-ui, sans-serif';
      const arrowChar = state.honest ? '\u2192' : '\u2190';
      ctx.fillText(arrowChar, bw / 2 - 14, -24);
    }

    ctx.restore();
  }
  ctx.restore();
}

function drawCastle(ctx, state) {
  const c = state.castle;
  const jitter = c.shake > 0 ? Math.sin(state.time * 48) * 2.5 * c.shake : 0;
  const cx = c.x + jitter;
  const cy = c.y;
  const w = CASTLE.width;
  const h = CASTLE.height;

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(8, 12, 20, 0.42)';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 + 8, cy - h / 2 + 12, w, h, 10);
  ctx.fill();

  // Golden lowered drawbridge once solved!
  if (c.bridgeAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = c.bridgeAlpha;
    ctx.fillStyle = '#9c6e46';
    ctx.fillRect(cx - 26, cy + h / 2 - 6, 52, 46);
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 26, cy + h / 2 - 6, 52, 46);
    ctx.restore();
  }

  // Main keep
  ctx.fillStyle = '#4e5466';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#6f778c';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 + 6, cy - h / 2 + 6, w - 12, h - 18, 6);
  ctx.fill();

  // Corner turrets
  const turrets = [
    [-w / 2 + 6, -h / 2 + 4],
    [w / 2 - 6, -h / 2 + 4],
    [-w / 2 + 6, h / 2 - 12],
    [w / 2 - 6, h / 2 - 12],
  ];
  for (const [tx, ty] of turrets) {
    ctx.fillStyle = '#404657';
    ctx.beginPath();
    ctx.arc(cx + tx, cy + ty, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b93a8';
    ctx.beginPath();
    ctx.arc(cx + tx, cy + ty - 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.solved.castle || state.honest ? '#d88b54' : '#734f5a';
    ctx.beginPath();
    ctx.arc(cx + tx, cy + ty - 2, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gate arch on south wall
  ctx.fillStyle = c.settled ? '#f2c16c' : '#252936';
  ctx.beginPath();
  ctx.roundRect(cx - 22, cy + h / 2 - 34, 44, 34, [20, 20, 0, 0]);
  ctx.fill();

  // Shy peeking eyes in the keep windows!
  const eyeY = cy - 6;
  const eyeOffsets = [-28, 28];
  const lookAngle = Math.atan2(state.player.y - cy, state.player.x - cx);
  for (const ox of eyeOffsets) {
    ctx.fillStyle = '#252936';
    ctx.beginPath();
    ctx.roundRect(cx + ox - 11, eyeY - 12, 22, 24, [10, 10, 2, 2]);
    ctx.fill();
    if (c.eyesOpen > 0.22) {
      ctx.fillStyle = '#f8e6b4';
      ctx.beginPath();
      ctx.ellipse(cx + ox, eyeY + 1, 7, 6.5 * c.eyesOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b1d28';
      ctx.beginPath();
      ctx.arc(cx + ox + Math.cos(lookAngle) * 2.5, eyeY + 1 + Math.sin(lookAngle) * 2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Closed relaxed eyes / warm glow when player turns around
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx + ox, eyeY + 2, 6, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  }

  // Little banner flag
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2 + 6);
  ctx.lineTo(cx, cy - h / 2 - 22);
  ctx.stroke();
  ctx.fillStyle = c.settled ? '#78d2b6' : '#d66e56';
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2 - 22);
  ctx.lineTo(cx + 22 + Math.sin(state.time * 4) * 3, cy - h / 2 - 15);
  ctx.lineTo(cx, cy - h / 2 - 8);
  ctx.fill();
  ctx.restore();
}

function drawChimes(ctx, state) {
  for (const chime of state.chimes) {
    ctx.save();
    // Sound ripple rings
    if (chime.pulse > 0.02) {
      const r = 18 + (1 - chime.pulse) * 95;
      ctx.strokeStyle = `rgba(248, 212, 126, ${chime.pulse * 0.7})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(chime.x, chime.y - 10, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    const glow = ctx.createRadialGradient(chime.x, chime.y - 14, 4, chime.x, chime.y - 14, 48);
    glow.addColorStop(0, `rgba(244, 193, 106, ${chime.heard ? 0.34 : 0.18})`);
    glow.addColorStop(1, 'rgba(244, 193, 106, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(chime.x, chime.y - 14, 48, 0, Math.PI * 2);
    ctx.fill();

    // Wooden chime stand
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(chime.x, chime.y + 8, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c4932';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(chime.x - 10, chime.y + 8);
    ctx.lineTo(chime.x - 10, chime.y - 24);
    ctx.lineTo(chime.x + 10, chime.y - 24);
    ctx.lineTo(chime.x + 10, chime.y + 8);
    ctx.stroke();

    // Hanging brass tubes
    const swing = Math.sin(state.time * 4 + chime.id) * (1.2 + chime.pulse * 5);
    ctx.strokeStyle = chime.heard ? '#ffe092' : '#d6b064';
    ctx.lineWidth = 3;
    for (let t = -1; t <= 1; t += 1) {
      ctx.beginPath();
      ctx.moveTo(chime.x + t * 5, chime.y - 22);
      ctx.lineTo(chime.x + t * 5 + swing * 0.4, chime.y - 6 + t * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCampfire(ctx, time) {
  const x = CAMPFIRE.x;
  const y = CAMPFIRE.y;
  ctx.save();

  // Warm hearth light
  const flicker = 1 + Math.sin(time * 9) * 0.06;
  const grad = ctx.createRadialGradient(x, y, 8, x, y, 165 * flicker);
  grad.addColorStop(0, 'rgba(255, 198, 102, 0.5)');
  grad.addColorStop(0.5, 'rgba(235, 126, 62, 0.16)');
  grad.addColorStop(1, 'rgba(235, 126, 62, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, 165 * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Cozy wooden bench beside the fire
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(x - 36, y - 58, 72, 16);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath();
  ctx.roundRect(x - 38, y - 62, 76, 16, 4);
  ctx.fill();

  // Ring of stones
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? '#767b87' : '#585c68';
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 19, y + Math.sin(a) * 15, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Logs & flame
  ctx.strokeStyle = '#5c3c28';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 6);
  ctx.lineTo(x + 12, y - 6);
  ctx.moveTo(x - 12, y - 6);
  ctx.lineTo(x + 12, y + 6);
  ctx.stroke();

  const fh = 18 + Math.sin(time * 12) * 3.5;
  ctx.fillStyle = '#ed7a3f';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 2);
  ctx.quadraticCurveTo(x - 4, y - fh, x, y - fh - 4);
  ctx.quadraticCurveTo(x + 6, y - fh + 2, x + 10, y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 2);
  ctx.quadraticCurveTo(x, y - fh * 0.72, x + 5, y + 2);
  ctx.fill();
  ctx.restore();
}

function drawLanterns(ctx, time) {
  for (let i = 0; i < LANTERNS.length; i += 1) {
    const [lx, ly] = LANTERNS[i];
    const pulse = 0.88 + Math.sin(time * 2.4 + i * 1.1) * 0.12;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58 * pulse);
    g.addColorStop(0, 'rgba(248, 200, 112, 0.42)');
    g.addColorStop(1, 'rgba(248, 200, 112, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 58 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3d3029';
    ctx.fillRect(lx - 2, ly - 10, 4, 16);
    ctx.fillStyle = '#ffe29a';
    ctx.beginPath();
    ctx.arc(lx, ly - 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlayer(ctx, state) {
  const p = state.player;
  const bob = p.moving ? Math.abs(Math.sin(p.stepPhase)) * 3.5 : 0;

  ctx.save();
  ctx.translate(p.x, p.y - bob);

  // Soft lantern halo carried by explorer
  const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 86);
  halo.addColorStop(0, 'rgba(246, 202, 122, 0.24)');
  halo.addColorStop(1, 'rgba(246, 202, 122, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.fill();

  // Contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 14 + bob, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Facing indicator arc on ground so Zone 2 "walk backwards" reads unmistakably!
  ctx.save();
  ctx.rotate(p.facing);
  ctx.strokeStyle = p.backingUp ? 'rgba(116, 209, 194, 0.7)' : 'rgba(244, 193, 106, 0.5)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, -0.55, 0.55);
  ctx.stroke();

  // Cloak & trailing scarf
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(-22 - Math.sin(state.time * 5) * 3, 2);
  ctx.lineTo(-10, 6);
  ctx.fill();

  ctx.fillStyle = PALETTE.cloakShade;
  ctx.beginPath();
  ctx.arc(-2, 2, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Explorer hat & lantern hand
  ctx.fillStyle = '#f2e4ce';
  ctx.beginPath();
  ctx.arc(3, -1, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1d28';
  ctx.beginPath();
  ctx.arc(6.5, -3.5, 1.4, 0, Math.PI * 2);
  ctx.arc(6.5, 1.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Tiny brass lantern held forward
  ctx.fillStyle = '#ffe092';
  ctx.beginPath();
  ctx.arc(13, 8, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawTrees(ctx, time) {
  for (let i = 0; i < TREES.length; i += 1) {
    const [tx, ty, r] = TREES[i];
    const sway = Math.sin(time * 0.9 + i * 0.8) * 1.6;
    ctx.fillStyle = 'rgba(8, 12, 20, 0.34)';
    ctx.beginPath();
    ctx.ellipse(tx + 6, ty + 10, r * 0.92, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#203632';
    ctx.beginPath();
    ctx.arc(tx + sway, ty, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e4e44';
    ctx.beginPath();
    ctx.arc(tx - 3 + sway, ty - 4, r * 0.74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f6856';
    ctx.beginPath();
    ctx.arc(tx - 6 + sway, ty - 7, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticlesAndFireflies(ctx, state) {
  for (const pt of state.particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const f of state.fireflies) {
    const fx = f.x + Math.sin(state.time * 0.6 + f.phase) * 26;
    const fy = f.y + Math.cos(state.time * 0.48 + f.phase * 1.3) * 18;
    const alpha = (state.honest ? 0.85 : 0.55) * (0.45 + 0.55 * Math.sin(state.time * 2.2 + f.phase));
    ctx.fillStyle = `rgba(250, 224, 138, ${alpha})`;
    ctx.beginPath();
    ctx.arc(fx, fy, f.biasHollow ? 3.2 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderFrame(ctx, state, width, height) {
  ctx.save();
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle playful "broken game" micro-shake when Zone 1 trick triggers.
  const glitchX = state.flags.glitchTimer > 0 ? Math.sin(state.time * 90) * 6 : 0;
  const glitchY = state.flags.glitchTimer > 0 ? Math.cos(state.time * 75) * 3 : 0;

  ctx.save();
  ctx.translate(Math.round(width / 2 - state.camera.x + glitchX), Math.round(height / 2 - state.camera.y + glitchY));

  drawGroundPatches(ctx, state);
  drawPond(ctx, state.time);
  drawPaths(ctx);
  drawFlowers(ctx, state.time);
  drawWalls(ctx, state);
  drawChimes(ctx, state);
  drawLanterns(ctx, state.time);
  drawCampfire(ctx, state.time);
  drawCastle(ctx, state);
  drawSigns(ctx, state);
  drawPlayer(ctx, state);
  drawTrees(ctx, state.time);
  drawParticlesAndFireflies(ctx, state);

  ctx.restore();

  // Dusk atmospheric vignette
  const vig = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.34, width / 2, height / 2, Math.max(width, height) * 0.72);
  vig.addColorStop(0, 'rgba(14, 18, 30, 0)');
  vig.addColorStop(1, state.honest ? 'rgba(16, 18, 28, 0.34)' : 'rgba(10, 12, 22, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // Subtle corner minimap & expandable world map
  if (state.mode !== 'title') {
    renderMinimap(ctx, state, width, height);
  }
  ctx.restore();
}
