// Short scenes that tell the story: the camera moves, and a line says what's going on. Any button skips one.
"use strict";
(() => {
  const P = G.player, W = G.world, U = Math, $ = (s) => document.querySelector(s), X = (G.scenes = { on: null });
  // shots: { stand [x, z, yaw] where Rowan is, from and to (where the camera is), look and end (what it looks at), secs, text, time (of day), go (at the start), more: { at, text } (new words partway through, in the same shot), home (the camera ends where play starts, so there's no cut) }
  X.play = (shots, then, back = true) => { X.on = { shots: shots.filter(Boolean), i: -1, t: 0, then, spot: back && [P.pos.x, P.pos.y, P.pos.z, P.yaw, W.time] }; G.mode = "scene"; P.act = null; P.vel.set(0, 0, 0); P.state = "ground"; G.slowT = G.stop = 0; G.hud.quiet(); $("#hud").classList.add("off"); $("#scene").classList.add("on"); G.input.eat(); next(); };
  const next = () => { const s = X.on, q = s.shots[++s.i]; if (!q) return end(); s.t = 0; if (s.i) G.hud.fade(); if (q.time !== undefined) W.time = q.time; if (q.stand) { const [x, z, yaw = 0] = q.stand; P.put(x, W.space.top(x, z, 9) + 0.02, z, yaw); W.settle(); } s.more = q.more; say(q.text, q.more ? q.more.at : q.secs); q.go?.(); };
  const say = (text, secs) => { const p = $("#scene p"); p.textContent = text; p.getAnimations().forEach((a) => a.cancel()); p.animate([{ opacity: 0 }, { opacity: 0, offset: 0.08 }, { opacity: 1, offset: 0.22 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: secs * 1000, fill: "forwards" }); };
  const end = (skip) => { const s = X.on, home = !skip && s.shots.at(-1).home; X.on = null; $("#scene").classList.remove("on"); G.cam.scene = null; G.cam.snap = true; G.cam.look = null; if (home) { G.hud.arrive(); P.rested?.(); W.time = s.spot[4]; } else G.hud.fade(); if (s.spot && !home) { P.put(s.spot[0], s.spot[1], s.spot[2], s.spot[3]); W.time = s.spot[4]; W.settle(); } G.mode = "play"; G.input.eat(); s.then?.(); };
  X.stop = () => { if (!X.on) return; X.on = null; $("#scene").classList.remove("on"); G.cam.scene = null; };
  const a = G.v3(), b = G.v3(), v = (l, o) => { o.set(l[0], l[1] + (l[3] ? 0 : W.ground(l[0], l[2])), l[2]); return o; };
  X.step = (dt) => {
    const s = X.on, q = s?.shots[s.i], I = G.input; if (!q) return; s.t += dt; const foot = `${G.pads.btn("a", true)} Skip`, f = $("#scene span"); if (f._h !== foot) f.innerHTML = f._h = foot; if (s.t > 0.35 && ["a", "b", "x", "y", "menu", "view"].some((k) => I.hit[k])) { I.eat(); return end(true); } if (s.t >= q.secs) return next(); if (s.more && s.t >= s.more.at) { say(s.more.text, q.secs - s.more.at); s.more = null; }
    const k = s.t / q.secs, smooth = k * k * (3 - 2 * k), h = q.home && G.cam.home(), e = h ? smooth : smooth * 0.5 + k * 0.5, pos = v(q.from, a).clone().lerp(h ? h.pos : v(q.to || q.from, b), e), look = v(q.look, a).clone().lerp(h ? h.look : v(q.end || q.look, b), e); if (h) W.time = q.time + (s.spot[4] - q.time) * smooth; pos.y = U.max(pos.y, W.ground(pos.x, pos.z) + (h ? 0.35 : 0.6)); G.cam.snap = true; G.cam.look = look.clone(); G.cam.scene = { pos, look };
  };

  // ---- The scenes ----
  const door = (id) => G.DOORS.find((d) => d.id === id), town = (id) => G.TOWNS.find((t) => t.id === id);
  // Look at a place from a way off: angle, how far, how high, and where it moves to
  const orbit = (p, a0, l0, h0, a1, l1, h1, eye = 2) => ({ from: [p.x + U.sin(a0) * l0, h0, p.z + U.cos(a0) * l0], to: [p.x + U.sin(a1) * l1, h1, p.z + U.cos(a1) * l1], look: [p.x, eye, p.z], stand: [p.x + U.sin(a1) * (l1 + 9), p.z + U.cos(a1) * (l1 + 9), a1 + U.PI] });
  X.opening = (then) => { const m = door("meadow"), t = town("lanternford"), s = G.START, y = P.yaw, f = [-U.sin(y), -U.cos(y)]; X.play([
    { ...orbit(t, 0.5, 46, 13, 0.75, 36, 9, 3), time: 0.93, secs: 5, text: "One night, every lamp on the island went out." },
    { ...orbit(m, 0.35, 21, 3, 0.05, 11, 2.4, 3.4), time: 0.02, secs: 5, text: "Twelve doors had opened, and all of them led into the dark." },
    { from: [s.x - f[0] * 2.6 + f[1] * 1.5, 0.9, s.z - f[1] * 2.6 - f[0] * 1.5], home: true, look: [s.x + f[0] * 2, 1.5, s.z + f[1] * 2], stand: [s.x, s.z, y], time: 0.16, secs: 9.6, text: "Then the Shadow Staff chose Rowan.", more: { at: 4, text: "With it, he could banish the Shades back to the shadow realm, and seal the doors behind them." } },
  ], then); };
  X.lastDoor = (then) => X.play([{ ...orbit(G.LAST, 0.42, 46, 3, 0.12, 25, 2.2, 5), time: 0.7, secs: 4.6, text: "Twelve shut, and one left. The First Door was here before any of them.", go() { W.refresh(); G.audio.play("open"); G.fx.shake = 0.8; G.input.rumble(0.7, 0.3, 700); } }], then);
  X.ending = (then) => { const g = town("gullhaven"), s = G.START, y = P.yaw, f = [-U.sin(y), -U.cos(y)]; X.play([
    { ...orbit(G.LAST, 0.3, 14, 1.8, 0.45, 20, 3, 5), time: 0.02, secs: 5.4, text: "\"Papa,\" said the voice behind the door, one more time. The Doorwright let go of the key." },
    { ...orbit(G.LAST, 0.45, 20, 3, 0.7, 36, 9, 5), time: 0.16, secs: 5, text: "Then it was quiet, and the last door was only a door." },
    { ...orbit(town("lanternford"), 0.7, 40, 14, 1, 33, 11, 3), time: 0.86, secs: 5.4, text: "That night, every lamp on the island was lit again." },
    { ...orbit(g, -0.9, 40, 14, -0.6, 36, 11, 3), time: 0.24, secs: 5.4, text: "And in Gullhaven, an old man started on a new gate for the harbor." },
    { from: [s.x - f[0] * -3.4 + f[1] * 1.6, 1.1, s.z + f[1] * 3.4 - f[0] * 1.6], to: [s.x + f[0] * 5.2 + f[1] * 2.2, 2, s.z + f[1] * 5.2 - f[0] * 2.2], look: [s.x, 1.25, s.z], stand: [s.x, s.z, y], time: 0.24, secs: 5.4, text: "Rowan kept the bar close, in case anything ever knocked.", go() { P.start("win", G.moves.win.at(-1)); } },
  ], then); };
})();
