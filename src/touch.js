// Playing by touch: works out if this is a phone or a tablet, and draws the stick and buttons. input.js reads them like any other controller.
"use strict";
(() => {
  const I = G.input, U = Math, $ = (s) => document.querySelector(s), root = document.documentElement, ask = new URLSearchParams(location.search);
  // A finger is the main way in, and there's no mouse. ?touch and ?desktop settle it by hand
  G.phone = ask.has("touch") || (!ask.has("desktop") && matchMedia("(hover: none) and (pointer: coarse)").matches);
  const X = (G.touch = { full() {}, update() {}, small: () => false }); I.touch = G.phone; I.fingers = new Set(); I.thumb = { x: 0, y: 0 }; if (!G.phone) return;
  root.classList.add("phone");
  // [button, what it's called, where its middle is from the right and the bottom, how wide]
  const BUTTONS = [["x", "Attack", 76, 72, 96], ["y", "Jump", 60, 174, 66], ["a", "Spin", 150, 142, 66], ["b", "Dodge", 176, 58, 66], ["l3", "Sprint", 254, 50, 58], ["rt", "Storm", 238, 124, 64]];
  const el = (tag, id, to, html = "") => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; to.append(e); return e; };
  const layer = document.createElement("div"); layer.id = "touch"; $("#hud").after(layer); const base = el("div", "stick", layer, "<i></i>"), nub = base.firstChild, turn = el("div", "turn", document.body, "<div><i></i>Turn your phone sideways</div>");
  const pads = {}; for (const [k, name, r, b, w] of BUTTONS) { const e = el("div", "t-" + k, layer, `${G.pads.icon(k)}<span>${name}</span>`); e.className = "tb"; for (const [n, v] of [["r", r], ["b", b], ["w", w]]) e.style.setProperty("--" + n, v); pads[k] = e; }
  const pause = el("div", "t-menu", layer, '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'); pause.setAttribute("aria-label", "Pause"); pads.menu = pause;

  // ---- Fingers ----
  const on = new Map(); let k = 1, REACH = 54, rest = { x: 0, y: 0 };
  const inside = (e, x, y, room = 0) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && x > r.left - room && x < r.right + room && y > r.top - room && y < r.bottom + room; };
  const nearest = (x, y) => { let best = null, bd = 1; for (const b in pads) { if (b === "rt" && !X.storm) continue; const r = pads[b].getBoundingClientRect(), d = U.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2) / (r.width / 2 + 9 * k); if (d < bd) { bd = d; best = b; } } return best; };
  const place = (x, y) => { base.style.transform = `translate(${x}px, ${y}px)`; }, push = (x, y) => { nub.style.transform = `translate(${x}px, ${y}px)`; };
  const press = (b) => { I.fingers.add(b); I.tap(b); pads[b]?.classList.add("on"); }, lift = (b) => { if ([...on.values()].some((f) => f.b === b)) return; I.fingers.delete(b); pads[b]?.classList.remove("on"); };
  layer.addEventListener("pointerdown", (e) => {
    e.preventDefault(); I.touch = true; I.pad = false; const x = e.clientX, y = e.clientY, f = { x, y, x0: x, y0: y };
    // The words at the bottom and the round map are drawn by hud.js, but a tap on them counts
    if (G.prompt && inside($("#prompt"), x, y, 12)) { I.tap("a"); return; } if (G.tutorial.on && inside($("#lesson small"), x, y, 14)) { I.tap("view"); return; }
    const b = nearest(x, y); if (b) { f.b = b; press(b); } else if (inside($("#mini"), x, y, -8)) { if (!G.tutorial.on) I.tap("view"); return; } else if (x < innerWidth * 0.44 && ![...on.values()].some((q) => q.stick)) { f.stick = true; const m = REACH + 8; f.x0 = U.max(m, x); f.y0 = U.min(innerHeight - m * 0.6, y); place(f.x0, f.y0); base.classList.add("on"); } on.set(e.pointerId, f); steer(f);
  });
  const steer = (f) => { if (!f.stick) return; let x = f.x - f.x0, y = f.y - f.y0; const d = U.hypot(x, y); if (d > REACH) { const over = (d - REACH) / d; f.x0 += x * over; f.y0 += y * over; x -= x * over; y -= y * over; place(f.x0, f.y0); } push(x, y); I.thumb = { x: x / REACH, y: y / REACH }; };
  layer.addEventListener("pointermove", (e) => {
    const f = on.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; if (f.stick) return steer(f);
    // A finger that slides off a button turns the camera too, so you can look round in the middle of a fight
    if (f.b && !f.look && U.hypot(f.x - f.x0, f.y - f.y0) < 14) return; f.look = true; I.mouse.x += dx * 3.1 / k; I.mouse.y += dy * 2.3 / k;
  });
  const drop = (e) => { const f = on.get(e.pointerId); if (!f) return; on.delete(e.pointerId); if (f.b) lift(f.b); if (f.stick) home(); };
  const home = () => { I.thumb = { x: 0, y: 0 }; base.classList.remove("on"); place(rest.x, rest.y); push(0, 0); };
  for (const n of ["pointerup", "pointercancel"]) layer.addEventListener(n, drop);
  const clear = () => { if (!on.size) return; const l = [...on.values()]; on.clear(); for (const f of l) if (f.b) lift(f.b); home(); }; addEventListener("blur", clear);

  // ---- The map: drag to move, pinch to zoom, twist to turn, tap to go to a spot ----
  const menu = $("#menu"), pts = new Map(); let two = null, moved = 0; const pair = () => { const [a, b] = [...pts.values()]; return { d: U.hypot(a.x - b.x, a.y - b.y) || 1, a: U.atan2(b.y - a.y, b.x - a.x) }; };
  menu.addEventListener("pointerdown", (e) => { I.touch = true; I.pad = false; if (G.menu.blade !== "map" || e.target.closest("button, .map-note")) return; if (!pts.size) moved = 0; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { two = pair(); moved = 99; } });
  menu.addEventListener("pointermove", (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (G.menu.blade !== "map") return; if (pts.size === 1) { moved += U.hypot(dx, dy); if (moved > 8) G.menu.hand.drag(dx, dy); } else if (pts.size === 2) { const q = pair(); G.menu.hand.pinch(two.d / q.d, G.wrap(q.a - two.a)); two = q; } });
  for (const n of ["pointerup", "pointercancel"]) menu.addEventListener(n, (e) => { const had = pts.delete(e.pointerId); if (had && n === "pointerup" && !pts.size && moved <= 8 && G.menu.blade === "map") G.menu.hand.go(e.clientX, e.clientY); });
  // Buttons that hud.js and the menus write as they go carry data-tap
  document.addEventListener("click", (e) => { const t = e.target.closest?.("[data-tap]"); if (t) I.tap(t.dataset.tap); if (e.target.closest?.(".map-note")) I.tap("a"); });
  $("#talk").addEventListener("pointerdown", () => { I.touch = true; I.tap("a"); }); $("#scene span").addEventListener("pointerdown", () => { I.touch = true; I.tap("a"); });
  // Phones only let sound start from inside a touch
  for (const n of ["touchend", "click"]) addEventListener(n, () => G.audio?.wake(), { passive: true }); addEventListener("contextmenu", (e) => e.preventDefault());

  // ---- Fitting the screen ----
  X.small = () => innerHeight > innerWidth && innerWidth < 640;
  const fit = () => { k = G.clamp(U.min(innerWidth, innerHeight) / 390, 0.84, 1.45); REACH = 54 * k; root.style.setProperty("--k", k.toFixed(3)); rest = { x: 104 * k, y: innerHeight - 96 * k }; if (!on.size) home(); turn.classList.toggle("on", X.small()); if (X.small() && G.mode === "play") G.menu?.open("pause"); }; addEventListener("resize", fit); fit();
  // Fills the screen where the browser lets it. iPhones don't, except from the home screen
  X.full = () => { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.then(() => screen.orientation?.lock?.("landscape"))?.catch(() => {}); } catch {} };
  X.update = () => { const show = G.mode === "play" && I.touch; if (X.shown !== show) { X.shown = show; layer.classList.toggle("on", show); root.classList.toggle("touch", I.touch); if (!show) clear(); } const s = G.player.heat >= 100; if (X.storm !== s) { X.storm = s; pads.rt.classList.toggle("off", !s); } if (root.classList.contains("touch") !== I.touch) root.classList.toggle("touch", I.touch); };
})();
