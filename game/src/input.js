// Keyboard and mouse: arrows/WASD to move and jump, P pause, M mute,
// R restart, click the big buttons on the title and end screens.
export const KEYS = { left: false, right: false, jump: false, jumpPressed: false };

const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);
const JUMP_KEYS = new Set(['ArrowUp', 'KeyW', 'Space']);

export function bindInput(callbacks) {
  const { onJumpPress, onJumpRelease, onPause, onMute, onRestart, onStart, onClick } = callbacks;
  window.addEventListener('keydown', (event) => {
    if (LEFT_KEYS.has(event.code)) { KEYS.left = true; event.preventDefault(); }
    if (RIGHT_KEYS.has(event.code)) { KEYS.right = true; event.preventDefault(); }
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) { KEYS.jump = true; KEYS.jumpPressed = true; onJumpPress(); }
      event.preventDefault();
    }
    if (event.code === 'KeyP' || event.code === 'Escape') onPause();
    if (event.code === 'KeyM') onMute();
    if (event.code === 'KeyR') onRestart();
    if (event.code === 'Enter') onStart();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT_KEYS.has(event.code)) KEYS.left = false;
    if (RIGHT_KEYS.has(event.code)) KEYS.right = false;
    if (JUMP_KEYS.has(event.code)) { KEYS.jump = false; onJumpRelease(); }
  });
  window.addEventListener('blur', () => {
    KEYS.left = false;
    KEYS.right = false;
    KEYS.jump = false;
  });
  const canvas = document.getElementById('game');
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    onClick(x, y);
  });
}

export function consumeJumpPressed() {
  const pressed = KEYS.jumpPressed;
  KEYS.jumpPressed = false;
  return pressed;
}
