// Procedural Web Audio soundscape: soft footsteps, shy castle rumble, pentatonic chimes,
// hidden-wall shimmer, and a warm sanctuary chord. Zero external audio files.

export function createAudio() {
  let ctx = null;
  let enabled = true;
  let lastStepAt = 0;
  let lastSlideAt = 0;

  function ensure() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() {
    ensure();
  }

  function setEnabled(next) {
    enabled = Boolean(next);
  }

  function isEnabled() {
    return enabled;
  }

  function tone(freq, duration, gainPeak, type = 'sine', delay = 0) {
    const audio = ensure();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function playChime(freq, volume = 0.09) {
    tone(freq, 1.35, volume, 'sine', 0);
    tone(freq * 2, 0.85, volume * 0.28, 'triangle', 0.01);
  }

  function playStep(timeSec) {
    if (timeSec - lastStepAt < 0.29) return;
    lastStepAt = timeSec;
    const pitch = 118 + Math.random() * 24;
    tone(pitch, 0.075, 0.026, 'triangle');
  }

  function playCastleSlide(timeSec) {
    if (timeSec - lastSlideAt < 0.22) return;
    lastSlideAt = timeSec;
    const base = 74 + Math.random() * 14;
    tone(base, 0.16, 0.03, 'sawtooth');
  }

  function playDiscover() {
    tone(392.0, 0.65, 0.07, 'sine', 0);
    tone(493.88, 0.75, 0.065, 'sine', 0.09);
    tone(587.33, 1.1, 0.075, 'triangle', 0.18);
  }

  function playWallPass() {
    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((f, idx) => tone(f, 1.4, 0.055, 'sine', idx * 0.06));
  }

  function playWarmChord() {
    const notes = [261.63, 329.63, 392.0, 493.88];
    notes.forEach((f, idx) => tone(f, 2.4, 0.045, 'sine', idx * 0.08));
  }

  return {
    unlock,
    setEnabled,
    isEnabled,
    playChime,
    playStep,
    playCastleSlide,
    playDiscover,
    playWallPass,
    playWarmChord,
  };
}
