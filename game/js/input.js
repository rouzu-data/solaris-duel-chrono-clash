// Keyboard and mouse input for two local players, plus deterministic scripted input.
// P1: A/D move, W jump, S block, F light, G heavy, H special.
// P2: Arrows move/jump/block, J/K/L attacks, or mouse controls.

export const INPUT_KEYS = {
  p1: {
    left: "KeyA",
    right: "KeyD",
    up: "KeyW",
    down: "KeyS",
    light: "KeyF",
    heavy: "KeyG",
    special: "KeyH",
  },
  p2: {
    left: "ArrowLeft",
    right: "ArrowRight",
    up: "ArrowUp",
    down: "ArrowDown",
    light: "KeyJ",
    heavy: "KeyK",
    special: "KeyL",
  },
};

export function createEmptyInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    block: false,
    light: false,
    heavy: false,
    special: false,
    jumpQueued: false,
  };
}

export function createInputManager(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: 640, y: 360, active: false, lmb: false, rmb: false, mmb: false, wheelUp: 0 };
  const scripted = [null, null];

  function onKeyDown(e) {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    down.delete(e.code);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouse.x = (e.clientX - rect.left) * scaleX;
    mouse.y = (e.clientY - rect.top) * scaleY;
    mouse.active = true;
  }

  function onMouseDown(e) {
    mouse.active = true;
    if (e.button === 0) { mouse.lmb = true; pressed.add("MouseLeft"); }
    if (e.button === 2) { mouse.rmb = true; pressed.add("MouseRight"); }
    if (e.button === 1) { mouse.mmb = true; pressed.add("MouseMiddle"); e.preventDefault(); }
  }

  function onMouseUp(e) {
    if (e.button === 0) mouse.lmb = false;
    if (e.button === 2) mouse.rmb = false;
    if (e.button === 1) mouse.mmb = false;
  }

  function onWheel(e) {
    mouse.active = true;
    if (e.deltaY < 0) mouse.wheelUp = Math.min(8, mouse.wheelUp + 1);
  }

  function onContext(e) {
    e.preventDefault();
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("wheel", onWheel, { passive: true });
  canvas.addEventListener("contextmenu", onContext);

  function isDown(code) { return down.has(code); }
  function wasPressed(code) { return pressed.has(code); }

  function readPlayer(index, fighter, opponent) {
    if (scripted[index]) return scripted[index](fighter, opponent);
    const input = createEmptyInput();
    const map = index === 0 ? INPUT_KEYS.p1 : INPUT_KEYS.p2;
    input.left = isDown(map.left);
    input.right = isDown(map.right);
    input.up = isDown(map.up);
    input.down = isDown(map.down);
    input.block = input.down;
    input.light = wasPressed(map.light);
    input.heavy = wasPressed(map.heavy);
    input.special = wasPressed(map.special);
    input.jumpQueued = wasPressed(map.up);

    if (index === 1) {
      // Mouse controls augment P2. Cursor position steers movement relative to fighter.
      if (mouse.active) {
        const dx = mouse.x - fighter.x;
        if (dx < -40) input.left = true;
        if (dx > 40) input.right = true;
        if (mouse.y < fighter.y - 150) input.up = true;
        if (mouse.wheelUp > 0) { input.up = true; input.jumpQueued = true; mouse.wheelUp -= 1; }
        if (wasPressed("MouseLeft")) input.light = true;
        if (wasPressed("MouseRight")) input.heavy = true;
        if (wasPressed("MouseMiddle")) input.special = true;
        if (mouse.rmb && mouse.x < fighter.x && opponent.x > fighter.x) input.block = true;
        if (mouse.rmb && mouse.x > fighter.x && opponent.x < fighter.x) input.block = true;
      }
    }

    // Block also counts as holding back; combat resolves actual blocking.
    input.block = input.down || input.block;
    return input;
  }

  function endFrame() {
    pressed.clear();
  }

  function setScripted(index, fn) {
    scripted[index] = fn;
  }

  function clearScripted() {
    scripted[0] = null;
    scripted[1] = null;
  }

  function destroy() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    canvas.removeEventListener("mousemove", onMouseMove);
    canvas.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("mouseup", onMouseUp);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("contextmenu", onContext);
  }

  return { readPlayer, endFrame, setScripted, clearScripted, destroy, down, pressed, mouse };
}
