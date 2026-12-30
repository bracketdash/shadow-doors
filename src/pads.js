// Which controller you're holding: where its buttons are, what they're called, and any you've changed. input.js reads the buttons through this, and everything on screen asks it for their names.
"use strict";
(() => {
  const ORDER = ["a", "b", "x", "y", "lb", "rb", "lt", "rt", "view", "menu", "l3", "r3", "up", "down", "left", "right"], KEY = "shadow-doors-pads";
  const S = (G.pads = { kind: "xbox", std: true, map: null, pad: null, saved: {} });
  try { S.saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch {}
  // What's written on each button, by where it is. a is always the lowest of the four, x the one on the left
  const NAMES = {
    xbox: { a: "A", b: "B", x: "X", y: "Y", lb: "LB", rb: "RB", lt: "LT", rt: "RT", view: "View", menu: "Menu", l3: "L3", r3: "R3" },
    playstation: { a: "✕", b: "○", x: "□", y: "△", lb: "L1", rb: "R1", lt: "L2", rt: "R2", view: "Share", menu: "Options", l3: "L3", r3: "R3" },
    nintendo: { a: "B", b: "A", x: "Y", y: "X", lb: "L", rb: "R", lt: "ZL", rt: "ZR", view: "−", menu: "+", l3: "L stick", r3: "R stick" },
  };
  S.TITLES = { xbox: "Xbox controller", playstation: "PlayStation controller", nintendo: "Switch controller" };
  // Browsers write the maker's number into the name: 054c is Sony, 057e Nintendo
  S.kindOf = (id) => (/054c|dualshock|dualsense|playstation|ps[345]\b/i.test(id) ? "playstation" : /057e|nintendo|switch|joy-?con|^pro controller/i.test(id) ? "nintendo" : "xbox");
  S.title = (id) => { const k = S.kindOf(id), n = id.replace(/\(.*/, "").replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, "").trim(); return k !== "xbox" || /xbox|xinput/i.test(id) || !n ? S.TITLES[k] : n; };

  // Ones the browser doesn't know come with their buttons in the order they're wired. Most copy this one
  const RAW = { x: 0, a: 1, b: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, view: 8, menu: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 }, STD = Object.fromEntries(ORDER.map((k, i) => [k, i]));
  const value = (b) => (b ? U.max(b.value || 0, b.pressed ? 1 : 0) : 0), U = Math, rest = new Map();
  // On one the browser doesn't know, an axis that has never been near the middle isn't a stick
  const axis = (p, i) => { const v = p.axes[i], k = p.index + p.id + i; if (v === undefined || v !== v) return 0; if (p.mapping === "standard") return v; if (U.abs(v) < 0.4) rest.set(k, true); return rest.get(k) ? v : 0; };
  // The one you touched last. The others can lie about, or be a driver's idea of a controller
  const busy = (p) => p.buttons.some((b) => value(b) > 0.5) || [0, 1].some((i) => U.abs(axis(p, i)) > 0.6);
  S.pick = () => { const all = [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected); let p = S.pad && all.find((q) => q.index === S.pad.index && q.id === S.pad.id); if (!p || !busy(p)) p = all.find((q) => q !== p && busy(q)) || p || all.find((q) => q.mapping === "standard") || all[0] || null; S.pad = p; if (p) { S.std = p.mapping === "standard"; const own = S.saved[p.id]; S.own = own || null; S.map = own?.map || (S.std || S.kindOf(p.id) === "nintendo" ? STD : RAW); const w = G.settings?.buttons; S.kind = NAMES[w] ? w : S.kindOf(p.id); } return p; };
  S.read = (p) => {
    const v = {}; for (const k of ORDER) v[k] = value(p.buttons[S.map[k]]);
    if (S.kind === "playstation" && S.std && !S.own) v.view = U.max(v.view, value(p.buttons[17])); // The touch pad is the easiest thing to find for the map
    let rx = 2, ry = 3; if (S.own?.look) [rx, ry] = S.own.look; else if (!S.std && p.axes.length > 5 && S.kindOf(p.id) !== "nintendo") ry = 5;
    // The arrows can be one dial with eight stops, past the end when nothing's pressed
    if (!S.std && p.axes.length > 9) { const h = p.axes[9]; if (h !== 0 && h >= -1.01 && h <= 1.01) { const d = U.round(((h + 1) * 7) / 2); if ([7, 0, 1].includes(d)) v.up = 1; if ([1, 2, 3].includes(d)) v.right = 1; if ([3, 4, 5].includes(d)) v.down = 1; if ([5, 6, 7].includes(d)) v.left = 1; } }
    return { v, move: [axis(p, 0), axis(p, 1)], look: [axis(p, rx), axis(p, ry)] };
  };

  // On a Switch controller the button marked A, on the right, is the one that says yes in a menu
  S.swap = () => !!S.pad && S.kind === "nintendo" && S.kindOf(S.pad.id) === "nintendo" && !S.own && G.mode !== "play";

  // ---- Names on screen ----
  const KEYS = { a: "F", b: "Q", x: "Click", y: "Space", lb: "Tab", rb: "Right click", lt: "−", rt: "F", view: "M", menu: "P", l3: "Shift", r3: "Z", ls: "W A S D", rs: "Mouse", use: "E" }, MENU = { a: "Enter", b: "Backspace", ls: "Arrows", lt: "−", rt: "+", r3: "Z", view: "M" };
  S.name = (k, menu) => { if (k === "ls") return S.kind === "nintendo" ? "L stick" : "LS"; if (k === "rs") return S.kind === "nintendo" ? "R stick" : "RS"; const i = S.map?.[k]; if (S.own && !S.std) return `${i + 1}`; let at = S.own ? ORDER[i] || k : k; if (menu && S.swap() && (k === "a" || k === "b")) at = k === "a" ? "b" : "a"; if (at === "view" && S.kind === "playstation" && /0ce6|0df2|dualsense/i.test(S.pad?.id || "")) return "Create"; return NAMES[S.kind][at] || k.toUpperCase(); };
  const DRAW = { "✕": ["x", '<path d="M3 3l10 10M13 3L3 13"/>'], "○": ["o", '<circle cx="8" cy="8" r="5.6"/>'], "□": ["s", '<path d="M3 3h10v10H3z"/>'], "△": ["t", '<path d="M8 2.4l6 10.4H2z"/>'] };
  // On a touch screen the same badges carry the pictures that are on the buttons
  const ICON = { x: "M5 19L15 9M8 4.5A11.5 11.5 0 0 1 19.5 16", a: "M19 12a7 7 0 1 1-2.2-5.1M19 3.5v4.2h-4.2", b: "M13 6l6 6-6 6M4 8h5M3 12h9M4 16h5", y: "M12 20V6M6 11.5L12 5.5l6 6", l3: "M5 6l6 6-6 6M12.5 6l6 6-6 6", rt: "M13 3L6 13.5h5L10 21l7.5-11H12z" }, TOUCH = { ls: "Left thumb", rs: "Right thumb", use: "Use", view: "Map", menu: "Pause" };
  S.icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  const finger = (k, menu) => { if (menu) return `<kbd class="btn">${k === "b" ? "Back" : "Tap"}</kbd>`; if (k === "rb") k = "b"; return ICON[k] ? `<kbd class="btn ti ${k}" title="${{ x: "Attack", a: "Spin", b: "Dodge", y: "Jump", l3: "Sprint", rt: "Storm" }[k]}">${S.icon(k)}</kbd>` : `<kbd class="btn">${TOUCH[k] || k}</kbd>`; };
  // One button as a round badge. k is a name from ORDER, ls, rs, or use for the one that opens doors. menu: true when it's pressed on a menu
  S.btn = (k, menu, pad = G.input.pad) => { k = k.toLowerCase(); if (!pad && G.input.touch) return finger(k, menu); if (!pad) return `<kbd class="btn">${(menu && MENU[k]) || KEYS[k] || k}</kbd>`; const r = k === "use" ? "a" : k, n = S.name(r, menu), face = !S.own || S.std ? { xbox: { A: "a", B: "b", X: "x", Y: "y" }, playstation: {}, nintendo: {} }[S.kind][n] : "", d = DRAW[n]; return d ? `<kbd class="btn ps ps-${d[0]}"><svg viewBox="0 0 16 16" aria-label="${n}">${d[1]}</svg></kbd>` : `<kbd class="btn ${face || ""}">${n}</kbd>`; };
  // Turns {x} in a sentence into the button
  S.say = (t) => t.replace(/\{(\w+)\}/g, (_, k) => S.btn(k));
  // Changes when the names on screen should
  S.look = () => (G.input.pad ? `${S.kind}${S.own ? JSON.stringify(S.own) : ""}${S.pad?.id}` : G.input.touch ? "touch" : "keys");

  S.keep = (id, own) => { if (own) S.saved[id] = own; else delete S.saved[id]; try { localStorage.setItem(KEY, JSON.stringify(S.saved)); } catch {} };
  S.rumble = (strong, weak, ms) => { const p = S.pad && navigator.getGamepads?.()[S.pad.index], m = p?.vibrationActuator, h = p?.hapticActuators?.[0]; try { if (m?.playEffect) m.playEffect("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); else h?.pulse?.(U.max(strong, weak * 0.7), ms)?.catch?.(() => {}); } catch {} };
})();
