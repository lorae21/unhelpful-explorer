// Entry loop, HUD synchronization, audio triggers, and overlay transitions.

import { createAudio } from './audio.js';
import { STEP, WHISPERS } from './config.js';
import { createInput } from './input.js';
import { isMinimapClick } from './minimap.js';
import { renderFrame } from './render.js';
import { applyShotIfRequested } from './shots.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const zoneLabelEl = document.getElementById('zoneLabel');
const zoneTitleEl = document.getElementById('zoneTitle');
const zoneTaskEl = document.getElementById('zoneTask');
const dotControlsEl = document.getElementById('dotControls');
const dotCastleEl = document.getElementById('dotCastle');
const dotWallEl = document.getElementById('dotWall');
const progressTextEl = document.getElementById('progressText');
const whisperEl = document.getElementById('whisper');

const titleOverlay = document.getElementById('titleOverlay');
const endingOverlay = document.getElementById('endingOverlay');
const farewellOverlay = document.getElementById('farewellOverlay');
const startBtn = document.getElementById('startBtn');
const leaveBtn = document.getElementById('leaveBtn');
const stayBtn = document.getElementById('stayBtn');
const leaveStayBtn = document.getElementById('leaveStayBtn');
const replayBtn = document.getElementById('replayBtn');
const mapBtn = document.getElementById('mapBtn');
const audioBtn = document.getElementById('audioBtn');

const statSecretsEl = document.getElementById('statSecrets');
const statChimesEl = document.getElementById('statChimes');
const statTimeEl = document.getElementById('statTime');

const audio = createAudio();
const world = createWorld();

let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

function resize() {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(viewW * dpr));
  canvas.height = Math.max(1, Math.round(viewH * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const input = createInput(
  canvas,
  () => audio.unlock(),
  () => {
    if (world.state.mode === 'playing' || world.state.mode === 'staying') {
      world.state.showMap = !world.state.showMap;
    }
  },
  () => {
    if (world.state.mode === 'playing' || world.state.mode === 'staying') {
      world.toggleBackpedal();
    }
  },
);

canvas.addEventListener('pointerdown', (event) => {
  const s = world.state;
  if (s.mode !== 'playing' && s.mode !== 'staying') return;
  const rect = canvas.getBoundingClientRect();
  const mx = event.clientX - rect.left;
  const my = event.clientY - rect.top;
  if (s.showMap || isMinimapClick(mx, my, viewW)) {
    s.showMap = !s.showMap;
  }
});

function syncOverlays() {
  const mode = world.state.mode;
  titleOverlay.classList.toggle('hidden', mode !== 'title');
  endingOverlay.classList.toggle('hidden', mode !== 'ending');
  farewellOverlay.classList.toggle('hidden', mode !== 'farewell');
  leaveStayBtn.classList.toggle('hidden', mode !== 'staying');

  if (mode === 'farewell') {
    const s = world.state;
    const secrets = Number(s.solved.controls) + Number(s.solved.castle) + Number(s.solved.wall);
    const chimes = s.chimes.filter((c) => c.heard).length;
    statSecretsEl.textContent = `${secrets}/3`;
    statChimesEl.textContent = `${chimes}/4`;
    statTimeEl.textContent = `${Math.max(1, Math.round(s.elapsedPlay))}s`;
  }
}

function syncHud() {
  const s = world.state;
  const zone = world.currentZone();
  zoneLabelEl.textContent = s.honest ? 'Peaceful Dusk' : zone.label;
  zoneTitleEl.textContent = zone.title;
  zoneTaskEl.textContent = s.honest ? zone.honestTask : zone.task;

  dotControlsEl.classList.toggle('done', s.solved.controls);
  dotCastleEl.classList.toggle('done', s.solved.castle);
  dotWallEl.classList.toggle('done', s.solved.wall);
  const count = Number(s.solved.controls) + Number(s.solved.castle) + Number(s.solved.wall);
  progressTextEl.textContent = `${count} / 3 secrets found`;

  const showWhisper = s.whisper.timer > 0 && s.whisper.text.length > 0 && s.mode !== 'title' && s.mode !== 'ending' && s.mode !== 'farewell';
  whisperEl.textContent = s.whisper.text;
  whisperEl.classList.toggle('visible', showWhisper);
}

function handleEvents() {
  for (const ev of world.state.events) {
    if (ev.kind === 'step') audio.playStep(ev.payload);
    else if (ev.kind === 'castleSlide') audio.playCastleSlide(ev.payload);
    else if (ev.kind === 'chime') audio.playChime(ev.payload.freq, ev.payload.volume);
    else if (ev.kind === 'discover') audio.playDiscover();
    else if (ev.kind === 'wallPass') audio.playWallPass();
    else if (ev.kind === 'ending' || ev.kind === 'stay') {
      audio.playWarmChord();
      syncOverlays();
    } else if (ev.kind === 'leave') {
      syncOverlays();
    }
  }
}

startBtn.addEventListener('click', () => {
  audio.unlock();
  audio.playDiscover();
  world.state.mode = 'playing';
  world.say(WHISPERS.start, 4.2);
  syncOverlays();
});

leaveBtn.addEventListener('click', () => {
  audio.unlock();
  world.chooseLeave();
  syncOverlays();
});

stayBtn.addEventListener('click', () => {
  audio.unlock();
  world.chooseStay();
  syncOverlays();
});

leaveStayBtn.addEventListener('click', () => {
  audio.unlock();
  world.chooseLeave();
  syncOverlays();
});

replayBtn.addEventListener('click', () => {
  audio.unlock();
  input.clear();
  world.reset();
  world.state.mode = 'playing';
  world.say(WHISPERS.start, 4.0);
  syncOverlays();
});

mapBtn.addEventListener('click', () => {
  if (world.state.mode === 'playing' || world.state.mode === 'staying') {
    world.state.showMap = !world.state.showMap;
  }
});

audioBtn.addEventListener('click', () => {
  const next = !audio.isEnabled();
  audio.setEnabled(next);
  audioBtn.textContent = next ? 'Sound On' : 'Muted';
  if (next) audio.playChime(523.25, 0.06);
});

const shotApplied = applyShotIfRequested(world);
if (shotApplied) document.body.classList.add('shot-mode');
syncOverlays();
syncHud();

let lastMs = performance.now();
let accumulator = 0;

function frame(nowMs) {
  const delta = Math.min(0.05, Math.max(0, (nowMs - lastMs) / 1000));
  lastMs = nowMs;
  if (!shotApplied) {
    accumulator += delta;
    while (accumulator >= STEP) {
      world.step(STEP, input, viewW, viewH);
      handleEvents();
      accumulator -= STEP;
    }
  }
  syncHud();
  renderFrame(ctx, world.state, viewW, viewH);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
