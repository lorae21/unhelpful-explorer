// Deterministic screenshot scenes selectable via ?shot=start|castle|chimes|end&seed=1.
// Every shot renders the actual live game canvas at its real zone coordinates.

export function applyShotIfRequested(world) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;

  const s = world.state;
  s.time = 2.4;

  if (shot === 'start') {
    s.mode = 'playing';
    s.player.x = 415;
    s.player.y = 740;
    s.player.facing = 0;
    s.camera.x = 640;
    s.camera.y = 735;
    s.trail.push([350, 740], [415, 740]);
    world.say('Wait. Press D to move right... right?', 99);
  } else if (shot === 'castle') {
    s.mode = 'playing';
    s.solved.controls = true;
    s.player.x = 1230;
    s.player.y = 485;
    s.player.facing = Math.PI * 0.5;
    s.castle.x = 1310;
    s.castle.y = 290;
    s.castle.eyesOpen = 0.08;
    s.camera.x = 1265;
    s.camera.y = 390;
    s.trail.push([350, 740], [806, 740], [1020, 590], [1230, 485]);
    world.say('Stop looking right at it. It\u2019s shy.', 99);
  } else if (shot === 'chimes') {
    s.mode = 'playing';
    s.solved.controls = true;
    s.solved.castle = true;
    s.castle.settled = true;
    s.castle.bridgeAlpha = 1;
    s.player.x = 1710;
    s.player.y = 1015;
    s.player.facing = 0;
    s.chimes[2].pulse = 0.72;
    s.chimes[3].pulse = 0.45;
    s.chimes.forEach((c) => (c.heard = true));
    s.flags.wallShimmer = 0.85;
    s.camera.x = 1730;
    s.camera.y = 1005;
    s.trail.push([350, 740], [806, 740], [1220, 980], [1440, 1055], [1645, 1030], [1710, 1015]);
    world.say('Yep. Total dead end. Definitely solid stone.', 99);
  } else if (shot === 'end') {
    s.mode = 'ending';
    s.solved.controls = true;
    s.solved.castle = true;
    s.solved.wall = true;
    s.castle.settled = true;
    s.flags.wallOpen = 1;
    s.flags.enteredHollow = true;
    s.flags.endingShown = true;
    s.chimes.forEach((c) => (c.heard = true));
    s.player.x = 2015;
    s.player.y = 1005;
    s.player.facing = 0;
    s.camera.x = 1760;
    s.camera.y = 1005;
    s.trail.push([350, 740], [806, 740], [1260, 540], [1440, 1055], [1858, 1005], [2015, 1005]);
  }
  return shot;
}
