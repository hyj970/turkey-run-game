// Keyboard and mouse, read once per frame: jump queues until the next step takes it,
// confirm and pause are one-shot actions, duck is a held state.
export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

export function createInput(canvas, onFirstGesture) {
  let jumpQueued = false;
  let duckHeld = false;
  let actions = 0;
  let gestured = false;

  function gesture() {
    if (!gestured) {
      gestured = true;
      if (onFirstGesture) onFirstGesture();
    }
  }

  function keyDown(event) {
    gesture();
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      jumpQueued = true;
      actions |= ACTION_JUMP;
      event.preventDefault();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      duckHeld = true;
      event.preventDefault();
    } else if (event.code === 'Enter' || event.code === 'KeyR') {
      actions |= ACTION_CONFIRM;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyM') {
      actions |= ACTION_MUTE;
    }
  }

  function keyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') duckHeld = false;
  }

  function pointerDown(event) {
    gesture();
    jumpQueued = true;
    actions |= ACTION_JUMP;
    event.preventDefault();
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeJump() {
      const taken = jumpQueued;
      jumpQueued = false;
      return taken;
    },
    get ducking() {
      return duckHeld;
    },
  };
}
