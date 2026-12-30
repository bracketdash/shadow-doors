// Plugs in pretend controllers of every common kind, and checks that the buttons do the same thing on all of them and are called what's printed on them. Paste after bot.js, then: pads(). Reload the page afterwards.
"use strict";
window.pads = () => {
  const P = G.player, I = G.input, out = [], ok = (n, v, x = "") => out.push(`${v ? "ok" : "BAD"} ${n} ${x}`), cur = () => document.querySelector("#menu .on, #title .on")?.dataset.nav, key = "shadow-doors-pads", was = localStorage.getItem(key);
  const make = (id, mapping, n, axes, index = 0) => ({ id, index, mapping, connected: true, axes: Array(axes).fill(0), buttons: [...Array(n)].map(() => ({ pressed: false, value: 0 })), hits: 0, vibrationActuator: { playEffect() { this.n = (this.n || 0) + 1; return Promise.resolve(); } } });
  let list = []; navigator.getGamepads = () => list; const run = (n = 3) => { for (let i = 0; i < n; i++) { G.frame(1 / 60); G.hud.update(1 / 60); } }, press = (p, i, n = 3) => { p.buttons[i] = { pressed: true, value: 1 }; run(n); p.buttons[i] = { pressed: false, value: 0 }; run(2); };
  const std = { a: 0, b: 1, x: 2, y: 3, rt: 7, view: 8, menu: 9, l3: 10 }, raw = { a: 1, b: 2, x: 0, y: 3, rt: 7, view: 8, menu: 9, l3: 10 };
  const kinds = [
    ["Xbox", "Xbox 360 Controller (XInput STANDARD GAMEPAD)", "standard", 17, 4, std, "X", "A"],
    ["Xbox Bluetooth", "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", "standard", 17, 4, std, "X", "A"],
    ["PlayStation 4", "Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)", "standard", 18, 4, std, "□", "✕"],
    ["PlayStation 5", "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)", "standard", 18, 4, std, "□", "✕"],
    ["PlayStation, Firefox, not mapped", "054c-0ce6-Wireless Controller", "", 14, 10, raw, "□", "✕"],
    ["Switch Pro", "Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)", "standard", 17, 4, std, "Y", "A"],
    ["Joy-Cons", "Joy-Con L+R (STANDARD GAMEPAD Vendor: 057e Product: 200e)", "standard", 17, 4, std, "Y", "A"],
    ["8BitDo", "8BitDo Pro 2 (STANDARD GAMEPAD Vendor: 2dc8 Product: 6003)", "standard", 17, 4, std, "X", "A"],
    ["Logitech", "Logitech Dual Action (STANDARD GAMEPAD Vendor: 046d Product: c216)", "standard", 17, 4, std, "X", "A"],
    ["Generic USB", "USB Gamepad (Vendor: 0079 Product: 0006)", "", 12, 10, raw, "X", "A"],
  ];
  G.foes.roam = () => {}; G.settings.buttons = "auto"; document.querySelector("#title").style.display = "none";
  for (const [name, id, mapping, n, axes, at, x, yes] of kinds) {
    const p = make(id, mapping, n, axes); if (axes > 9) p.axes[9] = 1.2857; list = []; run(); G.story.fresh(); run(40); list = [p]; const bad = [], want = (what, v) => v || bad.push(what); press(p, at.a); run(30);
    P.put(-40, G.world.ground(-40, 0) + 0.05, 0, 0); run(20); press(p, at.x, 1); want("X attacks", P.act?.kind === "attack" && P.act.name !== "spin"); run(80); press(p, at.a, 1); want("A spins", P.act?.name === "spin"); run(80); press(p, at.b, 1); want("B dodges", P.act?.kind === "dodge"); run(60); p.buttons[at.y] = { pressed: true, value: 1 }; run(8); want("Y jumps", !P.grounded); p.buttons[at.y] = { pressed: false, value: 0 }; run(80);
    p.axes[0] = 0; p.axes[1] = -1; const z0 = P.pos.clone(); run(30); want("the stick moves", G.flat(z0, P.pos) > 2); press(p, at.l3); want("L3 sprints", P.sprint); p.axes[1] = 0; run(60); const y0 = G.cam.yaw; p.axes[2] = 1; run(20); want("right stick turns", Math.abs(G.cam.yaw - y0) > 0.2); p.axes[2] = 0; const t0 = G.cam.pitch; p.axes[axes > 5 ? 5 : 3] = 1; run(20); want("right stick tilts", Math.abs(G.cam.pitch - t0) > 0.1); p.axes[axes > 5 ? 5 : 3] = 0; run();
    P.heat = 100; press(p, at.rt); want("RT only spins", !P.rage && P.act?.name === "spin"); run(80); P.heat = 100; p.buttons[4] = { pressed: true, value: 1 }; press(p, 5); p.buttons[4] = { pressed: false, value: 0 }; want("LB and RB storm", P.rage > 0); run(60); P.rage = 0; want("it shakes", p.vibrationActuator.n > 0); want(`attack is called ${x}`, G.pads.name("x") === x);
    press(p, at.menu); want("Menu pauses", G.mode === "menu"); want(`yes is ${yes}`, G.pads.name("a", true) === yes); const has = document.querySelector("#menu footer").innerHTML; want("the footer agrees", has.includes(yes)); if (axes > 9) { p.axes[9] = 0.1428; run(3); p.axes[9] = 1.2857; } else press(p, 13); run(3); want("the arrows move", cur() === "Combos"); const nin = name === "Switch Pro" || name === "Joy-Cons"; press(p, nin ? 1 : at.a); want("yes chooses", G.menu.blade === "combos"); press(p, nin ? 0 : at.b); want("no goes back", G.menu.blade === "pause"); press(p, nin ? 0 : at.b); want("no closes", G.mode === "play"); run(4); want("and does nothing else", P.act?.kind !== "dodge" && P.act?.name !== "spin");
    if (n === 18) { press(p, 17); want("touch pad opens the map", G.menu.blade === "map"); press(p, at.b); } else { press(p, at.view); want("View opens the map", G.menu.blade === "map"); press(p, nin ? 0 : at.b); }
    ok(name, !bad.length, bad.join(", "));
  }
  // Two at once: the one you touch is the one that counts
  { const a = make("Virtual pad (STANDARD GAMEPAD)", "standard", 17, 4, 0), b = make("Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)", "standard", 17, 4, 1); list = [a, b]; run(); press(b, 0); press(b, 2, 1); ok("the second controller takes over", G.pads.pad.index === 1 && P.act?.kind === "attack"); run(80); dispatchEvent(Object.assign(new Event("gamepaddisconnected"), { gamepad: a })); ok("losing the other one doesn't pause", G.mode === "play"); dispatchEvent(Object.assign(new Event("gamepaddisconnected"), { gamepad: b })); ok("losing yours does", G.mode === "menu"); G.menu.close(); run(); }
  // An axis stuck at one end from the start isn't a stick being pushed
  { const p = make("Odd wheel", "", 12, 6); p.axes[2] = -1; p.axes[5] = -1; list = [p]; run(); const y = G.cam.yaw; run(30); ok("a stuck axis doesn't spin the camera", Math.abs(G.cam.yaw - y) < 0.05); }
  // Set up buttons, on one nobody knows
  { const p = make("Mystery (Vendor: 1234 Product: 5678)", "", 16, 6); list = [p]; run(); press(p, 9); G.menu.show("setup"); run(3); const order = [5, 4, 3, 2, 1, 0, 6, 7, 8, 10, 11, 12]; for (const i of order) press(p, i); p.axes[4] = 1; run(3); p.axes[4] = 0; run(3); p.axes[3] = 1; run(3); p.axes[3] = 0; run(3); const own = G.pads.saved[p.id]; ok("set up buttons", own && own.map.x === 5 && own.map.menu === 12 && own.look.join() === "4,3" && G.menu.blade === "settings", JSON.stringify(own)); run(3); G.menu.close(); run(90); press(p, 5, 1); ok("and they work", P.act?.kind === "attack" && G.pads.name("x") === "6", G.pads.name("x")); run(80); G.menu.open("settings"); G.menu.show("setup"); run(620); ok("waiting changes nothing", G.menu.blade === "settings" && G.pads.saved[p.id].map.x === 5); G.pads.keep(p.id); G.menu.close(); }
  was === null ? localStorage.removeItem(key) : localStorage.setItem(key, was); return out;
};
