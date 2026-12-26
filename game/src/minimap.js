// Corner minimap and expandable full world map overlay showing routes, landmarks,
// player position, breadcrumb trail, and discovered secrets.

import { CAMPFIRE, CHIMES, GROVE_WALL, PATHS, POND, WORLD } from './config.js';

function drawMapContents(ctx, state, x, y, w, h, detailed) {
  const sx = w / WORLD.width;
  const sy = h / WORLD.height;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, detailed ? 14 : 10);
  ctx.clip();

  // Terrain background
  ctx.fillStyle = '#20312e';
  ctx.fillRect(x, y, w, h);

  // Subtle zone tints
  ctx.fillStyle = 'rgba(72, 108, 86, 0.35)';
  ctx.fillRect(x, y, 820 * sx, h);
  ctx.fillStyle = 'rgba(42, 62, 68, 0.45)';
  ctx.fillRect(x + 820 * sx, y + 740 * sy, 1040 * sx, 760 * sy);
  ctx.fillStyle = state.honest ? 'rgba(92, 102, 74, 0.5)' : 'rgba(66, 72, 58, 0.4)';
  ctx.fillRect(x + 1860 * sx, y, 540 * sx, h);

  // Pond
  ctx.fillStyle = '#36718a';
  ctx.beginPath();
  ctx.ellipse(x + POND.x * sx, y + POND.y * sy, POND.rx * sx, POND.ry * sy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Roads
  for (const path of PATHS) {
    ctx.strokeStyle = path.kind === 'cobble' ? '#a0a4b0' : '#b2936b';
    ctx.lineWidth = Math.max(2, path.width * sx * 0.9);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    path.points.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(x + px * sx, y + py * sy);
      else ctx.lineTo(x + px * sx, y + py * sy);
    });
    ctx.stroke();
  }

  // Meadow wall & Grove wall
  ctx.fillStyle = '#535866';
  ctx.fillRect(x + 788 * sx, y, Math.max(2, 34 * sx), 664 * sy);
  ctx.fillRect(x + 788 * sx, y + 816 * sy, Math.max(2, 34 * sx), 684 * sy);
  ctx.fillRect(x + (GROVE_WALL.x - 16) * sx, y, Math.max(2, 32 * sx), GROVE_WALL.hiddenTop * sy);
  ctx.fillRect(x + (GROVE_WALL.x - 16) * sx, y + GROVE_WALL.hiddenBottom * sy, Math.max(2, 32 * sx), (WORLD.height - GROVE_WALL.hiddenBottom) * sy);

  // Secret wall hint line once opened or in detailed map after discovery
  if (state.solved.wall || state.honest) {
    ctx.fillStyle = 'rgba(244, 193, 106, 0.85)';
    ctx.fillRect(x + (GROVE_WALL.x - 16) * sx, y + GROVE_WALL.hiddenTop * sy, Math.max(2, 32 * sx), (GROVE_WALL.hiddenBottom - GROVE_WALL.hiddenTop) * sy);
  }

  // Breadcrumb trail
  if (state.trail.length > 1) {
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.45)';
    ctx.lineWidth = detailed ? 2 : 1.2;
    ctx.beginPath();
    state.trail.forEach(([tx, ty], i) => {
      if (i === 0) ctx.moveTo(x + tx * sx, y + ty * sy);
      else ctx.lineTo(x + tx * sx, y + ty * sy);
    });
    ctx.stroke();
  }

  // Chime markers
  for (const chime of CHIMES) {
    ctx.fillStyle = '#f5cb77';
    ctx.beginPath();
    ctx.arc(x + chime.x * sx, y + chime.y * sy, detailed ? 4.5 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Castle marker (live position!)
  const cx = x + state.castle.x * sx;
  const cy = y + state.castle.y * sy;
  ctx.fillStyle = state.solved.castle || state.honest ? '#98dfc4' : '#d2d5df';
  ctx.fillRect(cx - (detailed ? 9 : 4.5), cy - (detailed ? 7 : 3.5), detailed ? 18 : 9, detailed ? 14 : 7);

  // Campfire marker
  const fx = x + CAMPFIRE.x * sx;
  const fy = y + CAMPFIRE.y * sy;
  ctx.fillStyle = '#f59c4d';
  ctx.beginPath();
  ctx.arc(fx, fy, detailed ? 6.5 : 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Player dot + facing tick
  const px = x + state.player.x * sx;
  const py = y + state.player.y * sy;
  ctx.strokeStyle = '#141826';
  ctx.lineWidth = detailed ? 3 : 2;
  ctx.fillStyle = '#ff7b57';
  ctx.beginPath();
  ctx.arc(px, py, detailed ? 6.5 : 3.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fill();

  ctx.strokeStyle = '#fff6e6';
  ctx.lineWidth = detailed ? 2.2 : 1.4;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(state.player.facing) * (detailed ? 13 : 7), py + Math.sin(state.player.facing) * (detailed ? 13 : 7));
  ctx.stroke();

  if (detailed) {
    ctx.font = '600 13px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f4efe6';
    ctx.textAlign = 'center';
    ctx.fillText('1. Backward Meadow', x + 410 * sx, y + 635 * sy);
    ctx.fillText('2. Shy Castle', x + 1270 * sx, y + 145 * sy);
    ctx.fillText('3. Chime Grove', x + 1440 * sx, y + 1140 * sy);
    ctx.fillText('Sanctuary', x + 2110 * sx, y + 890 * sy);
    ctx.fillStyle = '#f4c16a';
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    ctx.fillText('Press M or click to close map', x + w / 2, y + h - 18);
  }

  ctx.restore();

  // Border frame
  ctx.strokeStyle = 'rgba(244, 239, 230, 0.28)';
  ctx.lineWidth = detailed ? 1.5 : 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, detailed ? 14 : 10);
  ctx.stroke();
}

export function renderMinimap(ctx, state, width, height) {
  const mapW = 196;
  const mapH = 122;
  const mapX = width - mapW - 20;
  const mapY = 18;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 18, 28, 0.55)';
  ctx.beginPath();
  ctx.roundRect(mapX - 4, mapY - 4, mapW + 8, mapH + 8, 12);
  ctx.fill();
  drawMapContents(ctx, state, mapX, mapY, mapW, mapH, false);

  ctx.font = '600 10px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(244, 239, 230, 0.72)';
  ctx.textAlign = 'right';
  ctx.fillText('WORLD MAP', mapX + mapW - 6, mapY + mapH + 16);
  ctx.restore();

  if (state.showMap) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 20, 0.65)';
    ctx.fillRect(0, 0, width, height);
    const bigW = Math.min(760, width - 80);
    const bigH = Math.round(bigW * (WORLD.height / WORLD.width));
    const bigX = (width - bigW) / 2;
    const bigY = (height - bigH) / 2;
    drawMapContents(ctx, state, bigX, bigY, bigW, bigH, true);
    ctx.restore();
  }
}

export function isMinimapClick(mx, my, width) {
  const mapW = 196;
  const mapH = 122;
  const mapX = width - mapW - 20;
  const mapY = 18;
  return mx >= mapX && mx <= mapX + mapW && my >= mapY && my <= mapY + mapH;
}
