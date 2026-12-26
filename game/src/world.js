// Pure simulation and state for The Unhelpful Explorer.
// Zero DOM or canvas calls live here so rules stay easy to read, test, and verify.

import {
  CAMPFIRE,
  CASTLE,
  CHIMES,
  GROVE_WALL,
  OBSTACLES,
  PLAYER,
  POND,
  THRESHOLD_ARCH,
  WHISPERS,
  WORLD,
  ZONES,
} from './config.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

function resolveCircleRect(cx, cy, r, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const dSq = dx * dx + dy * dy;
  if (dSq >= r * r) return [cx, cy, false];
  if (dSq > 0.0001) {
    const d = Math.sqrt(dSq);
    const push = r - d;
    return [cx + (dx / d) * push, cy + (dy / d) * push, true];
  }
  const left = cx - rect.x;
  const right = rect.x + rect.w - cx;
  const top = cy - rect.y;
  const bottom = rect.y + rect.h - cy;
  const minPen = Math.min(left, right, top, bottom);
  if (minPen === left) return [rect.x - r, cy, true];
  if (minPen === right) return [rect.x + rect.w + r, cy, true];
  if (minPen === top) return [cx, rect.y - r, true];
  return [cx, rect.y + rect.h + r, true];
}

function resolvePond(cx, cy, r) {
  const dx = (cx - POND.x) / (POND.rx + r * 0.7);
  const dy = (cy - POND.y) / (POND.ry + r * 0.7);
  const norm = Math.hypot(dx, dy);
  if (norm >= 1) return [cx, cy];
  if (norm < 0.001) return [POND.x, POND.y - POND.ry - r];
  return [
    POND.x + (dx / norm) * (POND.rx + r * 0.7),
    POND.y + (dy / norm) * (POND.ry + r * 0.7),
  ];
}

export function createWorld() {
  const state = {
    mode: 'title', // title | playing | ending | staying | farewell
    time: 0,
    elapsedPlay: 0,
    honest: false,
    showMap: false,
    backpedalToggle: false,
    player: {
      x: PLAYER.startX,
      y: PLAYER.startY,
      vx: 0,
      vy: 0,
      radius: PLAYER.radius,
      facing: 0,
      stepPhase: 0,
      moving: false,
      backingUp: false,
    },
    camera: {
      x: PLAYER.startX,
      y: PLAYER.startY,
    },
    castle: {
      x: CASTLE.homeX,
      y: CASTLE.homeY,
      vx: 0,
      vy: 0,
      sliding: false,
      eyesOpen: 1,
      shake: 0,
      settled: false,
      bridgeAlpha: 0,
      fleeCount: 0,
    },
    chimes: CHIMES.map((c) => ({ ...c, pulse: 0, cooldown: 0, heard: false })),
    solved: {
      controls: false,
      castle: false,
      wall: false,
    },
    flags: {
      triedRight: false,
      triedLeft: false,
      invertLatch: false,
      meadowTime: 0,
      gaveMeadowHint: false,
      sawCastlePeek: false,
      sawWallHint: false,
      enteredHollow: false,
      endingShown: false,
      glitchTimer: 0,
      wallShimmer: 0,
      wallOpen: 0,
    },
    whisper: {
      text: '',
      timer: 0,
    },
    trail: [],
    particles: [],
    fireflies: [],
    zoneId: 'meadow',
    events: [],
  };

  for (let i = 0; i < 42; i += 1) {
    state.fireflies.push({
      x: (i * 211) % WORLD.width,
      y: (i * 137 + 90) % WORLD.height,
      phase: i * 0.73,
      speed: 14 + (i % 7) * 4,
      biasHollow: i >= 28,
    });
  }

  function say(text, duration = 4.2) {
    state.whisper.text = text;
    state.whisper.timer = duration;
  }

  function emit(kind, payload = null) {
    state.events.push({ kind, payload });
  }

  function spawnParticle(x, y, vx, vy, life, size, color, kind = 'dust') {
    if (state.particles.length > 140) state.particles.shift();
    state.particles.push({ x, y, vx, vy, life, maxLife: life, size, color, kind });
  }

  function reset() {
    state.mode = 'title';
    state.time = 0;
    state.elapsedPlay = 0;
    state.honest = false;
    state.showMap = false;
    state.backpedalToggle = false;
    state.player.x = PLAYER.startX;
    state.player.y = PLAYER.startY;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facing = 0;
    state.player.stepPhase = 0;
    state.player.moving = false;
    state.player.backingUp = false;
    state.camera.x = 640;
    state.camera.y = PLAYER.startY;
    state.castle.x = CASTLE.homeX;
    state.castle.y = CASTLE.homeY;
    state.castle.vx = 0;
    state.castle.vy = 0;
    state.castle.sliding = false;
    state.castle.eyesOpen = 1;
    state.castle.shake = 0;
    state.castle.settled = false;
    state.castle.bridgeAlpha = 0;
    state.castle.fleeCount = 0;
    state.chimes.forEach((c) => {
      c.pulse = 0;
      c.cooldown = 0;
      c.heard = false;
    });
    state.solved.controls = false;
    state.solved.castle = false;
    state.solved.wall = false;
    state.flags.triedRight = false;
    state.flags.triedLeft = false;
    state.flags.invertLatch = false;
    state.flags.meadowTime = 0;
    state.flags.gaveMeadowHint = false;
    state.flags.sawCastlePeek = false;
    state.flags.sawWallHint = false;
    state.flags.enteredHollow = false;
    state.flags.endingShown = false;
    state.flags.glitchTimer = 0;
    state.flags.wallShimmer = 0;
    state.flags.wallOpen = 0;
    state.whisper.text = '';
    state.whisper.timer = 0;
    state.trail.length = 0;
    state.particles.length = 0;
    state.zoneId = 'meadow';
    state.events.length = 0;
  }

  function currentZone() {
    for (const z of ZONES) {
      const b = z.bounds;
      if (
        state.player.x >= b.x &&
        state.player.x < b.x + b.w &&
        state.player.y >= b.y &&
        state.player.y < b.y + b.h
      ) {
        return z;
      }
    }
    return ZONES[0];
  }

  function isInInvertedMeadow() {
    if (state.honest) return false;
    if (!state.solved.controls && state.player.x <= THRESHOLD_ARCH.x + 28) return true;
    return state.flags.invertLatch;
  }

  function step(dt, input, viewWidth, viewHeight) {
    state.time += dt;
    state.events.length = 0;

    if (state.whisper.timer > 0) {
      state.whisper.timer = Math.max(0, state.whisper.timer - dt);
    }
    if (state.flags.glitchTimer > 0) {
      state.flags.glitchTimer = Math.max(0, state.flags.glitchTimer - dt);
    }

    updateAmbient(dt);

    if (state.mode === 'title' || state.mode === 'farewell') {
      // Gentle living world camera while idle on title or farewell, clamped to world bounds.
      const driftX = state.mode === 'title' ? Math.sin(state.time * 0.25) * 20 : 0;
      const driftY = state.mode === 'title' ? Math.cos(state.time * 0.19) * 14 : 0;
      const idleTargetX = clamp(
        state.player.x + 290 + driftX,
        Math.min(viewWidth / 2, WORLD.width / 2),
        Math.max(WORLD.width / 2, WORLD.width - viewWidth / 2),
      );
      const idleTargetY = clamp(
        state.player.y - 12 + driftY,
        Math.min(viewHeight / 2, WORLD.height / 2),
        Math.max(WORLD.height / 2, WORLD.height - viewHeight / 2),
      );
      state.camera.x += (idleTargetX - state.camera.x) * Math.min(1, dt * 3);
      state.camera.y += (idleTargetY - state.camera.y) * Math.min(1, dt * 3);
      return;
    }

    const canMove = state.mode === 'playing' || state.mode === 'staying';
    if (canMove && state.mode === 'playing') {
      state.elapsedPlay += dt;
    }

    const p = state.player;
    const axes = canMove ? input.getAxes() : { x: 0, y: 0, pressedRight: false, pressedLeft: false };
    let moveX = axes.x;
    let moveY = axes.y;

    // Zone 1 trick: "Press D to move right" actually sends you left; press A to go right.
    const invertedNow = canMove && isInInvertedMeadow();
    if (canMove && state.solved.controls && !axes.pressedLeft && !axes.pressedRight) {
      state.flags.invertLatch = false;
    }
    if (invertedNow) {
      state.flags.meadowTime += dt;
      if (axes.pressedRight && !state.flags.triedRight) {
        state.flags.triedRight = true;
        state.flags.glitchTimer = 0.24;
        say(WHISPERS.wrongWay, 4.4);
      }
      if (axes.pressedLeft && state.flags.triedRight && !state.flags.triedLeft) {
        state.flags.triedLeft = true;
        say(WHISPERS.firstA, 3.6);
      }
      if (!state.solved.controls && !state.flags.gaveMeadowHint && state.flags.meadowTime >= 20) {
        state.flags.gaveMeadowHint = true;
        say(WHISPERS.struggleHint, 5.5);
      }
      moveX = -moveX;
    }

    const len = Math.hypot(moveX, moveY);
    if (len > 0) {
      moveX /= len;
      moveY /= len;
    }

    const speed = PLAYER.speed;
    p.vx = moveX * speed;
    p.vy = moveY * speed;
    p.moving = len > 0.01;

    if (p.moving) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.stepPhase += dt * 10.5;
      emit('step', state.time);
    }

    // Update facing: pointer aim if moved, or backpedal toggle/Shift for keyboard players.
    const backpedal = state.backpedalToggle || (canMove && input.isBackpedalHeld());
    if (input.mouse.active) {
      const worldMouseX = state.camera.x - viewWidth / 2 + input.mouse.x;
      const worldMouseY = state.camera.y - viewHeight / 2 + input.mouse.y;
      p.facing = Math.atan2(worldMouseY - p.y, worldMouseX - p.x);
    } else if (p.moving) {
      const targetAngle = backpedal ? Math.atan2(-moveY, -moveX) : Math.atan2(moveY, moveX);
      p.facing = targetAngle;
    }

    const faceDotMove = Math.cos(p.facing) * moveX + Math.sin(p.facing) * moveY;
    p.backingUp = p.moving && faceDotMove < -0.25;

    // Collisions with world boundaries, meadow walls, boulders, grove wall (with hidden gap), and pond.
    for (const obs of OBSTACLES) {
      const [nx, ny] = resolveCircleRect(p.x, p.y, p.radius, obs);
      p.x = nx;
      p.y = ny;
    }
    const [px, py] = resolvePond(p.x, p.y, p.radius);
    p.x = px;
    p.y = py;

    // Keep player out of the solid body of the castle when settled or moving.
    const cRect = {
      x: state.castle.x - CASTLE.width / 2 + 12,
      y: state.castle.y - CASTLE.height / 2 + 16,
      w: CASTLE.width - 24,
      h: CASTLE.height - 26,
    };
    const [cx, cy] = resolveCircleRect(p.x, p.y, p.radius, cRect);
    p.x = cx;
    p.y = cy;

    // Record breadcrumb trail for the world map.
    if (p.moving) {
      const last = state.trail[state.trail.length - 1];
      if (!last || dist(last[0], last[1], p.x, p.y) > 26) {
        state.trail.push([Math.round(p.x), Math.round(p.y)]);
        if (state.trail.length > 260) state.trail.shift();
      }
      if (Math.random() < 0.25) {
        spawnParticle(p.x, p.y + 11, (Math.random() - 0.5) * 18, -8 - Math.random() * 14, 0.48, 3.2, 'rgba(218, 206, 179, 0.45)', 'dust');
      }
    }

    // Check Zone 1 completion when passing east through the Threshold Arch.
    if (!state.solved.controls && p.x > THRESHOLD_ARCH.x + 28) {
      state.solved.controls = true;
      state.flags.invertLatch = axes.pressedLeft || axes.pressedRight;
      emit('discover');
      say(WHISPERS.archSolved, 4.6);
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        spawnParticle(THRESHOLD_ARCH.x + 12, p.y, Math.cos(a) * 65, Math.sin(a) * 65, 0.75, 4, '#f4c16a', 'spark');
      }
    }

    updateCastle(dt);
    updateChimes(dt);
    updateHiddenWall(dt);
    updateSanctuary();

    const zone = currentZone();
    if (zone.id !== state.zoneId) {
      state.zoneId = zone.id;
      if (zone.id === 'grove' && !state.solved.wall && !state.flags.sawWallHint) {
        say(WHISPERS.chimeIntro, 4.4);
      }
    }

    // Smooth camera with subtle look-ahead clamped inside world bounds.
    const targetX = clamp(p.x + Math.cos(p.facing) * 28, Math.min(viewWidth / 2, WORLD.width / 2), Math.max(WORLD.width / 2, WORLD.width - viewWidth / 2));
    const targetY = clamp(p.y + Math.sin(p.facing) * 18, Math.min(viewHeight / 2, WORLD.height / 2), Math.max(WORLD.height / 2, WORLD.height - viewHeight / 2));
    state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 6);
    state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 6);
  }

  function updateCastle(dt) {
    const p = state.player;
    const c = state.castle;
    c.sliding = false;
    c.shake = Math.max(0, c.shake - dt * 4);

    if (state.solved.castle || state.honest) {
      c.settled = true;
      c.eyesOpen += (0 - c.eyesOpen) * Math.min(1, dt * 5);
      c.bridgeAlpha += (1 - c.bridgeAlpha) * Math.min(1, dt * 3);
      return;
    }

    const toCastleX = c.x - p.x;
    const toCastleY = c.y - p.y;
    const d = Math.hypot(toCastleX, toCastleY);
    if (d < 0.001) return;
    const dirX = toCastleX / d;
    const dirY = toCastleY / d;
    const facingDot = Math.cos(p.facing) * dirX + Math.sin(p.facing) * dirY;
    const approaching = p.vx * dirX + p.vy * dirY > 18;

    // Eyes open wide when the player looks straight at the castle; relax closed when facing away.
    const targetEyes = d < CASTLE.fleeRadius + 90 && facingDot > 0.1 ? 1 : 0.08;
    c.eyesOpen += (targetEyes - c.eyesOpen) * Math.min(1, dt * 7);

    if (d < CASTLE.fleeRadius && facingDot > 0.15 && approaching) {
      c.sliding = true;
      c.shake = 1;
      const moveAway = CASTLE.fleeSpeed * dt;
      let nextX = c.x + dirX * moveAway;
      let nextY = c.y + dirY * moveAway;

      // Slide sideways smoothly along the ridge track if pushed to a rail end.
      if (nextY < CASTLE.minY + 4 || nextY > CASTLE.maxY - 4) {
        const side = p.x < c.x ? 1 : -1;
        nextX = c.x + side * moveAway * 1.15;
      }
      if (nextX < CASTLE.minX + 6) nextX = CASTLE.minX + 6 + moveAway * 0.6;
      if (nextX > CASTLE.maxX - 6) nextX = CASTLE.maxX - 6 - moveAway * 0.6;

      c.x = clamp(nextX, CASTLE.minX, CASTLE.maxX);
      c.y = clamp(nextY, CASTLE.minY, CASTLE.maxY);

      emit('castleSlide', state.time);
      if (Math.random() < 0.55) {
        spawnParticle(c.x + (Math.random() - 0.5) * 90, c.y + 46, (Math.random() - 0.5) * 32, 12 + Math.random() * 18, 0.55, 7, 'rgba(180, 174, 158, 0.5)', 'dust');
      }
      if (c.fleeCount === 0) {
        c.fleeCount = 1;
        say(WHISPERS.castleFlee, 4.4);
      } else if (!state.flags.sawCastlePeek && state.time > 4) {
        state.flags.sawCastlePeek = true;
        say(WHISPERS.castlePeek, 4.5);
      }
    } else if (d < CASTLE.fleeRadius && facingDot < -0.15) {
      // Gently relax back toward its home spot when you turn away!
      const hx = CASTLE.homeX - c.x;
      const hy = CASTLE.homeY - c.y;
      const hd = Math.hypot(hx, hy);
      if (hd > 6) {
        c.x += (hx / hd) * 38 * dt;
        c.y += (hy / hd) * 38 * dt;
      }
    }

    // Catch condition: get close to the drawbridge while NOT staring right at it (walking backwards toward it).
    const bridgeX = c.x;
    const bridgeY = c.y + CASTLE.height * 0.5;
    const bd = dist(p.x, p.y, bridgeX, bridgeY);
    if (bd < CASTLE.catchDist && facingDot < 0.05) {
      state.solved.castle = true;
      c.settled = true;
      emit('discover');
      say(WHISPERS.castleCaught, 5.0);
      for (let i = 0; i < 20; i += 1) {
        const a = (i / 20) * Math.PI * 2;
        spawnParticle(bridgeX, bridgeY, Math.cos(a) * 80, Math.sin(a) * 80, 0.9, 4.2, '#f4c16a', 'spark');
      }
    }
  }

  function updateChimes(dt) {
    const p = state.player;
    for (const chime of state.chimes) {
      chime.pulse = Math.max(0, chime.pulse - dt * 0.95);
      chime.cooldown = Math.max(0, chime.cooldown - dt);
      const d = dist(p.x, p.y, chime.x, chime.y);
      if (d < 92 && chime.cooldown <= 0) {
        chime.pulse = 1;
        chime.cooldown = 1.9;
        chime.heard = true;
        // Slightly quieter near the dead end before the player finds the secret.
        const vol = chime.id === 3 && !state.solved.wall ? 0.06 : 0.095;
        emit('chime', { freq: chime.note, volume: vol });
        spawnParticle(chime.x, chime.y - 16, (Math.random() - 0.5) * 20, -28, 0.9, 4, '#f9d88b', 'spark');
      }
    }
  }

  function updateHiddenWall(dt) {
    const p = state.player;
    const nearWall = Math.abs(p.x - GROVE_WALL.x) < 130 && p.y > GROVE_WALL.hiddenTop - 80 && p.y < GROVE_WALL.hiddenBottom + 80;
    const shimmerTarget = state.honest || state.solved.wall ? 1 : nearWall ? 0.72 : 0.25;
    state.flags.wallShimmer += (shimmerTarget - state.flags.wallShimmer) * Math.min(1, dt * 4);
    if (state.honest || state.solved.wall) {
      state.flags.wallOpen += (1 - state.flags.wallOpen) * Math.min(1, dt * 3);
    }

    if (!state.solved.wall && nearWall && !state.flags.sawWallHint && p.x < GROVE_WALL.x - 10) {
      state.flags.sawWallHint = true;
      say(WHISPERS.chimeWall, 4.4);
    }

    if (!state.solved.wall && p.x > GROVE_WALL.x + 20) {
      state.solved.wall = true;
      emit('wallPass');
      say(WHISPERS.wallPassed, 4.5);
      for (let i = 0; i < 24; i += 1) {
        spawnParticle(
          GROVE_WALL.x + 12,
          GROVE_WALL.hiddenTop + Math.random() * (GROVE_WALL.hiddenBottom - GROVE_WALL.hiddenTop),
          35 + Math.random() * 85,
          (Math.random() - 0.5) * 42,
          1.1,
          4.5,
          '#f4d182',
          'spark',
        );
      }
    }
  }

  function updateSanctuary() {
    const p = state.player;
    if (p.x > GROVE_WALL.x + 60 && !state.flags.enteredHollow) {
      state.flags.enteredHollow = true;
      say(WHISPERS.hollowEnter, 4.4);
    }
    const dFire = dist(p.x, p.y, CAMPFIRE.x, CAMPFIRE.y);
    if (state.mode === 'playing' && dFire < CAMPFIRE.triggerRadius && !state.flags.endingShown) {
      state.flags.endingShown = true;
      state.mode = 'ending';
      emit('ending');
    }
  }

  function updateAmbient(dt) {
    // Campfire embers always float up in the Quiet Hollow.
    if (Math.random() < (state.honest ? 0.55 : 0.32)) {
      spawnParticle(
        CAMPFIRE.x + (Math.random() - 0.5) * 20,
        CAMPFIRE.y - 6,
        (Math.random() - 0.5) * 18,
        -28 - Math.random() * 34,
        1.2 + Math.random() * 0.7,
        2.5 + Math.random() * 2,
        Math.random() < 0.5 ? '#ffca6b' : '#ee7d45',
        'ember',
      );
    }

    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function chooseStay() {
    state.mode = 'staying';
    state.honest = true;
    state.castle.settled = true;
    emit('stay');
    say(WHISPERS.stay, 5.2);
  }

  function chooseLeave() {
    state.mode = 'farewell';
    state.showMap = false;
    emit('leave');
  }

  function toggleBackpedal() {
    state.backpedalToggle = !state.backpedalToggle;
    if (state.backpedalToggle) {
      state.player.facing += Math.PI;
    }
  }

  return {
    state,
    reset,
    step,
    say,
    currentZone,
    chooseStay,
    chooseLeave,
    toggleBackpedal,
    isInInvertedMeadow,
  };
}
