// The spiral that A sends out on the ground. On the title screen, paste bot.js, then this, then: spiral()
"use strict";
window.spiral = () => {
  const out = [], P = G.player, U = Math, E = G.foes, W = G.world, ok = (n, v, x = "") => out.push(`${v ? "ok" : "BAD"} ${n} ${x}`), f = (n) => { for (let i = 0; i < n; i++) G.frame(1 / 60); }, roam = E.roam, X = -40, Z = 0;
  document.querySelector("#title").style.display = "none"; G.story.fresh(); E.roam = () => {}; f(4);
  const fresh = (x = X, z = Z) => { bot.stop(); for (const k of ["a", "b", "x", "y", "rt", "l3"]) bot.set(k, 0); E.clear(); G.clearShots(); P.act = null; P.rage = 0; P.lv = 1; P.hp = P.max; P.sprint = false; P.pace = 0; P.put(x, W.ground(x, z) + 0.05, z, 0); G.cam.yaw = 0; f(20); };
  const foe = (d, a, kind = "shade") => { const x = P.pos.x + U.cos(a) * d, z = P.pos.z + U.sin(a) * d, e = E.spawn(kind, G.v3(x, W.ground(x, z) + 0.05, z)); e.born = 0; e.state = "live"; e.wait = 9; e.at0 = e.hp; return e; }, spin = () => { bot.set("a", 1); f(2); bot.set("a", 0); };
  fresh(); { const near = [0, 1.6, 3.1, 4.7].map((a) => foe(6, a)), far = foe(13, 2.2); spin(); ok("A spins", P.act?.name === "spin"); f(45); ok("it hits them all round, twice as far off as the staff reaches", near.every((e) => e.hp < e.at0), near.map((e) => (e.at0 - e.hp).toFixed(0)).join(", ")); ok("but not everyone in sight", far.hp === far.at0); }
  fresh(); { const a = foe(4, 0), b = foe(8, 2); spin(); f(45); ok("harder close in", a.at0 - a.hp > b.at0 - b.hp && b.hp < b.at0, `${(a.at0 - a.hp).toFixed(1)}, ${(b.at0 - b.hp).toFixed(1)}`); const h = b.hp; f(20); ok("once each", b.hp === h); fresh(); const l = [3.6, 6, 8.4].map((d, i) => foe(d, i * 2)), when = l.map(() => 0); spin(); for (let i = 1; i < 60; i++) { f(1); l.forEach((e, j) => (when[j] ||= e.hp < e.at0 ? i : 0)); } ok("it goes outward", when[0] && when[0] < when[1] && when[1] < when[2], when.join(", ")); }
  fresh(); { let R = 0; const o = G.fx.spiral; G.fx.spiral = (q) => { R = q.r; o(q); }; spin(); f(60); const r0 = R; bot.pad.axes[1] = -1; f(20); bot.set("l3", 1); f(2); bot.set("l3", 0); f(30); spin(); f(30); ok("a run sends it further", R > r0 + 0.5, `${r0.toFixed(1)}, ${R.toFixed(1)}`); fresh(); P.pos.y += 4; P.grounded = false; P.state = "air"; R = 0; f(2); spin(); f(70); ok("in the air it's still the slam", !R); G.fx.spiral = o; }
  fresh(); { const e = foe(6, 0), r = G.reaches; G.reaches = (from, who, ...q) => (who === e ? false : r(from, who, ...q)); spin(); f(45); ok("walls stop it", e.hp === e.at0); G.reaches = r; }
  E.roam = roam; fresh(); return out;
};
