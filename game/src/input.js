// Gol Senja — Sepak Bola Kampung: keyboard dan mouse.
// WASD/panah untuk menggiring, Spasi (tahan lalu lepas) untuk menendang,
// klik mouse ke arah gawang untuk menendang ke titik itu. M menisu, H meminta
// petunjuk — semuanya dibaca tiap frame lewat take* agar tidak ada input hilang.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_HINT = 4;

const MOVE_KEYS = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
};

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let clickPoint = null;
  let spaceHeld = false;
  let spaceReleased = false;

  function onKeyDown(event) {
    if (event.repeat) return;
    held.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      if (event.code === 'Space') spaceHeld = true;
      event.preventDefault();
    }
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (event.code === 'KeyH') actions |= ACTION_HINT;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
    if (event.code === 'Space') {
      spaceHeld = false;
      spaceReleased = true;
    }
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    clickPoint = {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  function movement() {
    let mx = 0;
    let my = 0;
    for (const code of held) {
      const dir = MOVE_KEYS[code];
      if (dir) {
        mx += dir[0];
        my += dir[1];
      }
    }
    return { mx, my };
  }

  return {
    // Keadaan kontrol untuk satu langkah dunia; mengosongkan kejadian sekali pakai.
    takeControl() {
      const { mx, my } = movement();
      const release = spaceReleased
        ? { power: null, aimY: null, fromSpace: true }
        : null;
      spaceReleased = false;
      return { mx, my, charging: spaceHeld, release, click: clickPoint };
    },
    clearClick() {
      clickPoint = null;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    // Arah bidikan vertikal dari tombol W/S yang sedang ditahan: -1 atas, 1 bawah.
    aimDirection() {
      if (held.has('KeyW') || held.has('ArrowUp')) return -1;
      if (held.has('KeyS') || held.has('ArrowDown')) return 1;
      return 0;
    },
  };
}
