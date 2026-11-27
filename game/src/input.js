// Keyboard and mouse, read as one-shot actions plus held states. Space / Up /
// click jumps (and confirms on the menus); Down / S ducks; P pauses; M mutes;
// R restarts from the end screen.
export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas) {
  let actions = 0;
  let duckHeld = false;
  let jumpHeld = false;

  function press(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      actions |= ACTION_JUMP | ACTION_CONFIRM;
      jumpHeld = true;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      duckHeld = true;
    } else if (code === 'KeyP' || code === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (code === 'KeyM') {
      actions |= ACTION_MUTE;
    } else if (code === 'KeyR') {
      actions |= ACTION_RESTART | ACTION_CONFIRM;
    } else if (code === 'Enter') {
      actions |= ACTION_CONFIRM;
    }
  }

  function release(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') jumpHeld = false;
    if (code === 'ArrowDown' || code === 'KeyS') duckHeld = false;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    press(event.code);
  });
  window.addEventListener('keyup', (event) => release(event.code));
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    actions |= ACTION_JUMP | ACTION_CONFIRM;
    jumpHeld = true;
  });
  window.addEventListener('pointerup', () => {
    jumpHeld = false;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    ducking() {
      return duckHeld;
    },
    jumping() {
      return jumpHeld;
    },
  };
}
