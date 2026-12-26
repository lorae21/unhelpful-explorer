// Keyboard and mouse input controller with turn-around toggle for pure-keyboard players.

export function createInput(canvas, onFirstInteract, onToggleMap, onTurnAround) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, active: false };

  function handleKeyDown(event) {
    onFirstInteract();
    const code = event.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      event.preventDefault();
    }
    if (code === 'KeyM' && !event.repeat) {
      onToggleMap();
      return;
    }
    if ((code === 'Space' || code === 'KeyR') && !event.repeat) {
      onTurnAround();
      return;
    }
    keys.add(code);
  }

  function handleKeyUp(event) {
    keys.delete(event.code);
  }

  function handlePointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
    mouse.active = true;
  }

  function handlePointerDown(event) {
    onFirstInteract();
    handlePointerMove(event);
  }

  function handleBlur() {
    keys.clear();
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerdown', handlePointerDown);

  function getAxes() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    return {
      x,
      y,
      pressedRight: keys.has('KeyD') || keys.has('ArrowRight'),
      pressedLeft: keys.has('KeyA') || keys.has('ArrowLeft'),
    };
  }

  function isBackpedalHeld() {
    return keys.has('ShiftLeft') || keys.has('ShiftRight');
  }

  return {
    getAxes,
    isBackpedalHeld,
    mouse,
    clear: () => keys.clear(),
  };
}
