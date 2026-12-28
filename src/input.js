// Xbox controller first, with keyboard and mouse as a stand-in. Everything else reads G.input, never the devices.
"use strict";
(() => {
  const PAD = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, view: 8, menu: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 };
  const KEYS = { KeyE: "a", Enter: "a", KeyQ: "b", Backspace: "b", Space: "y", Tab: "lb", KeyC: "lt", KeyF: "rt", KeyM: "view", Escape: "menu", KeyP: "menu", ShiftLeft: "l3", KeyZ: "r3", Equal: "rb", NumpadAdd: "rb", Minus: "lb", NumpadSubtract: "lb", ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  const I = (G.input = { held: {}, hit: {}, gone: {}, move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, mouse: { x: 0, y: 0 }, trig: { lt: 0, rt: 0 }, pad: false, padName: "", wheel: 0, any: false });
  const keys = new Set(), buttons = new Set();
  const canvas = () => document.getElementById("game");

  addEventListener("keydown", (e) => { if (KEYS[e.code] || e.code.startsWith("Arrow")) e.preventDefault(); keys.add(e.code); I.pad = false; });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => { keys.clear(); buttons.clear(); });
  addEventListener("mousedown", (e) => {
    if (e.target !== canvas()) return;
    I.pad = false;
    if (G.mode === "play" && document.pointerLockElement !== canvas()) { try { canvas().requestPointerLock()?.catch?.(() => {}); } catch {} }
    buttons.add(e.button);
  });
  addEventListener("mouseup", (e) => buttons.delete(e.button));
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("mousemove", (e) => { if (document.pointerLockElement) { I.mouse.x += e.movementX; I.mouse.y += e.movementY; } });
  addEventListener("wheel", (e) => { I.wheel += Math.sign(e.deltaY); });
  // Esc leaves pointer lock before the page hears the key, so losing the lock is what pauses
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && G.mode === "play") G.menu?.open("pause"); });
  addEventListener("gamepadconnected", (e) => G.hud?.toast("Controller connected", e.gamepad.id.replace(/\(.*/, "").trim()));
  addEventListener("gamepaddisconnected", () => { if (G.mode === "play") G.menu?.open("pause"); });

  const stick = (x, y, dead = 0.17) => {
    const m = Math.hypot(x, y);
    if (m < dead) return { x: 0, y: 0 };
    const k = Math.min(1, (m - dead) / (0.95 - dead)) / m;
    return { x: x * k, y: y * k };
  };

  I.poll = () => {
    const now = {};
    // Chrome lists sleeping or virtual pads too, so take the first with the standard layout that is connected
    const pads = [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected);
    const pad = pads.find((p) => p.mapping === "standard") || pads[0];
    I.trig.lt = I.trig.rt = 0; let mv = { x: 0, y: 0 }, lk = { x: 0, y: 0 };
    if (pad) {
      const woke = I.padName !== pad.id; I.padName = pad.id;
      for (const k in PAD) { const b = pad.buttons[PAD[k]]; now[k] = !!b && (b.pressed || b.value > 0.35); if (now[k]) I.pad = true; /* the press that wakes it does nothing else */ if (woke && now[k]) I.held[k] = true; }
      for (const k of ["lt", "rt"]) { const v = pad.buttons[PAD[k]]?.value || 0; I.trig[k] = v < 0.06 ? 0 : (v - 0.06) / 0.94; }
      mv = stick(pad.axes[0] || 0, pad.axes[1] || 0); lk = stick(pad.axes[2] || 0, pad.axes[3] || 0);
      if (mv.x || mv.y || lk.x || lk.y) I.pad = true;
    } else I.padName = "";
    for (const c of keys) if (KEYS[c]) now[KEYS[c]] = true;
    if (keys.has("KeyF")) I.trig.rt = 1; if (keys.has("KeyC")) I.trig.lt = 1; if (keys.has("KeyA")) mv.x = -1; if (keys.has("KeyD")) mv.x = 1; if (keys.has("KeyW")) mv.y = -1; if (keys.has("KeyS")) mv.y = 1;
    const m = Math.hypot(mv.x, mv.y); if (m > 1) { mv.x /= m; mv.y /= m; }
    if (G.mode === "play") { if (buttons.has(2)) now.rb = true; if (buttons.has(0)) now.x = true; }
    I.any = false;
    for (const k in PAD) { const w = !!I.held[k]; I.hit[k] = now[k] && !w; I.gone[k] = !now[k] && w; I.held[k] = !!now[k]; if (I.hit[k]) I.any = true; }
    I.move = mv; I.look = lk;
    I.mx = I.mouse.x; I.my = I.mouse.y; I.mouse.x = I.mouse.y = 0; I.scroll = I.wheel; I.wheel = 0;
    if (I.any) G.audio?.wake();
  };
  // Forget presses, so one press can't act twice when the mode changes
  I.eat = () => { for (const k in PAD) I.hit[k] = I.gone[k] = false; };
  I.rumble = (strong, weak = strong, ms = 120) => {
    if (!I.pad || !G.settings.rumble) return;
    for (const p of navigator.getGamepads?.() || []) p?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: G.clamp(strong), weakMagnitude: G.clamp(weak) }).catch?.(() => {});
  };
})();
