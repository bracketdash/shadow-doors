// Short scenes that tell the story: the camera moves, and a line says what's going on. Any button skips one.
"use strict";
(() => {
  const P = G.player, W = G.world, U = Math, $ = (s) => document.querySelector(s), X = (G.scenes = { on: null });
  // shots: { stand [x, z, yaw] where Rowan is, from and to (where the camera is), look and end (what it looks at), secs, text, time (of day), go (at the start), more: { at, text } (new words partway through, in the same shot), home (the camera ends where play starts, so there's no cut), tick (every frame) }
  X.play = (shots, then, back = true) => { X.on = { shots: shots.filter(Boolean), i: -1, t: 0, then, spot: back && [P.pos.x, P.pos.y, P.pos.z, P.yaw, W.time] }; G.mode = "scene"; P.act = null; P.vel.set(0, 0, 0); P.state = "ground"; G.slowT = G.stop = 0; G.hud.quiet(); $("#hud").classList.add("off"); $("#scene").classList.add("on"); G.input.eat(); next(); };
  const next = () => { const s = X.on, q = s.shots[++s.i]; if (!q) return end(); s.t = 0; if (s.i) G.hud.fade(); if (q.time !== undefined) W.time = q.time; if (q.stand) { const [x, z, yaw = 0] = q.stand; P.put(x, W.space.top(x, z, 9) + 0.02, z, yaw); W.settle(); } s.more = q.more; say(q.text, q.more ? q.more.at : q.secs); q.go?.(); if (!q.with) strike(); };
  // People and things only there for a scene. A shot keeps them on with "with"
  let cast = [], shown = false; const strike = () => { for (const c of cast) c.off(); cast = []; P.glide = null; if (shown) { shown = false; W.refresh(); } };
  // The Doorwright, at something: how, where, and which way he faces
  // dark: nobody knows who it is yet, so he's only a black shape with a lantern beside him
  const him = (how, x, y, z, yaw, dark) => { const e = G.foes.spawn("boss", G.v3(x, y, z), { talk: true, aware: true, camp: "scene", grounded: true }), clip = G.moves.vigil[how]; e.yaw = yaw; cast.push({ off: () => G.foes.remove(e), step(dt) { e.ph += dt; e.act = null; e.react = { clip, t: ((c0 += dt) % clip.dur), dur: clip.dur }; e.vel.set(0, 0, 0); G.foes.look(e, dt); if (dark) { e.rig.flash(0.985, 0x030208); e.rig.glowMat.color.setScalar(0); const p = G.v3(x - 0.75, y + 0.5, z - 0.5); G.fx.puff(p, { n: 1, color: 0xffb347, speed: 0.05, size: 0.5 + U.random() * 0.12, life: 0.09, grav: 0 }); G.fx.puff(p, { n: 1, color: 0xfff0c0, speed: 0.02, size: 0.2, life: 0.09, grav: 0 }); } } }); let c0 = 0; };
  // Someone from a village, away from home
  const folk = (id, act, x, y, z, yaw) => { const f = G.towns.folk.find((q) => q.id === id), R = G.rig(G.folk(f.id, f.look)), o = G.anim.GUARD.slice(); let t = 0; W.scene.add(R.root); R.root.position.set(x, y, z); R.root.rotation.y = yaw; cast.push({ off: () => { W.scene.remove(R.root); R.free?.(); }, step(dt) { t += dt; G.folkPose(o, act, t, { ph: 0 }); R.show(o, dt); R.root.position.set(x, y, z); } }); };
  const thing = (m, x, y, z) => { m.position.set(x, y, z); W.scene.add(m); cast.push({ off: () => W.scene.remove(m), step: (dt) => (m.rotation.y += dt * 0.5) }); return m; };
  const say = (text, secs) => { const p = $("#scene p"); p.textContent = text; p.getAnimations().forEach((a) => a.cancel()); p.animate([{ opacity: 0 }, { opacity: 0, offset: 0.08 }, { opacity: 1, offset: 0.22 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: secs * 1000, fill: "forwards" }); };
  const end = (skip) => { const s = X.on, home = !skip && s.shots.at(-1).home; X.on = null; strike(); $("#scene").classList.remove("on"); G.cam.scene = null; G.cam.snap = true; G.cam.look = null; if (home) { G.hud.arrive(); P.rested?.(); W.time = s.spot[4]; } else G.hud.fade(); if (s.spot && !home) { P.put(s.spot[0], s.spot[1], s.spot[2], s.spot[3]); W.time = s.spot[4]; W.settle(); } G.mode = "play"; G.input.eat(); s.then?.(); };
  X.stop = () => { if (!X.on) return; X.on = null; strike(); $("#scene").classList.remove("on"); G.cam.scene = null; };
  const a = G.v3(), b = G.v3(), v = (l, o) => { o.set(l[0], l[1] + (l[3] ? 0 : W.ground(l[0], l[2])), l[2]); return o; };
  X.step = (dt) => {
    const s = X.on, q = s?.shots[s.i], I = G.input; if (!q) return; s.t += dt; for (const c of cast) c.step(dt); q.tick?.(s.t, dt); const foot = `${G.pads.btn("a", true)} Skip`, f = $("#scene span"); if (f._h !== foot) f.innerHTML = f._h = foot; if (s.t > 0.35 && ["a", "b", "x", "y", "menu", "view"].some((k) => I.hit[k])) { I.eat(); return end(true); } if (s.t >= q.secs) return next(); if (s.more && s.t >= s.more.at) { say(s.more.text, q.secs - s.more.at); s.more = null; }
    const k = s.t / q.secs, smooth = k * k * (3 - 2 * k), h = q.home && G.cam.home(), e = h ? smooth : smooth * 0.5 + k * 0.5, pos = v(q.from, a).clone().lerp(h ? h.pos : v(q.to || q.from, b), e), look = v(q.look, a).clone().lerp(h ? h.look : v(q.end || q.look, b), e); if (h) W.time = q.time + (s.spot[4] - q.time) * smooth; pos.y = U.max(pos.y, W.ground(pos.x, pos.z) + (h ? 0.35 : 0.6)); G.cam.snap = true; G.cam.look = look.clone(); G.cam.scene = { pos, look };
  };

  // ---- The scenes ----
  const door = (id) => G.DOORS.find((d) => d.id === id), town = (id) => G.TOWNS.find((t) => t.id === id);
  // Look at a place from a way off: angle, how far, how high, and where it moves to
  const orbit = (p, a0, l0, h0, a1, l1, h1, eye = 2) => ({ from: [p.x + U.sin(a0) * l0, h0, p.z + U.cos(a0) * l0], to: [p.x + U.sin(a1) * l1, h1, p.z + U.cos(a1) * l1], look: [p.x, eye, p.z], stand: [p.x + U.sin(a1) * (l1 + 9), p.z + U.cos(a1) * (l1 + 9), a1 + U.PI] });
  X.opening = (then) => { const m = door("meadow"), t = town("lanternford"), s = G.START, y = P.yaw, f = [-U.sin(y), -U.cos(y)]; X.play([
    { ...orbit(t, 0.5, 46, 13, 0.75, 36, 9, 3), time: 0.93, secs: 5, text: "One night, every lamp on the island went out." },
    { ...orbit(m, 0.35, 21, 3, 0.05, 11, 2.4, 3.4), time: 0.02, secs: 5.4, text: "In the meadow there was an old stone frame that had never led anywhere. That night it did." },
    { from: [s.x - f[0] * 2.6 + f[1] * 1.5, 0.9, s.z - f[1] * 2.6 - f[0] * 1.5], home: true, look: [s.x + f[0] * 2, 1.5, s.z + f[1] * 2], stand: [s.x, s.z, y], time: 0.16, secs: 9.6, text: "Then the Shadow Staff chose Rowan.", more: { at: 4, text: "With it, he could banish the Shades back to the shadow realm, and seal the doors behind them." } },
  ], then); };
  // More doors open. Whoever's doing it is only a shape with a lantern, until Rowan has met him
  const unlock = (id, k, at = 3) => (t, dt) => { if (t < at || t - dt >= at) return; const d = door(id), p = G.v3(d.x, d.y + 3.2, d.z - 1.6); G.story.unlock(k); G.audio.play("open"); G.fx.shake = 0.6; G.fx.ring(p, 13, 0x9b3dff, 1); G.fx.puff(p, { n: 46, color: [0x9b3dff, 0x3a2050], speed: 9, up: 3, size: 0.7, life: 1.1 }); G.input.rumble(0.6, 0.4, 500); };
  const atDoor = (id, o, k, how = "listen") => { const d = door(id); return { ...orbit({ x: d.x, z: d.z - 1.5 }, ...o), time: 0.95, with: true, go() { strike(); him(how, d.x + 0.4, W.space.top(d.x, d.z - 0.4, d.y + 2), d.z - 0.4, 0.1, k === 1); }, tick: unlock(id, k) }; };
  const over = (id, a = 0.6) => { const d = door(id), q = d.dark; return { ...orbit(q, a, 250, 44, a + 0.25, 205, 34, 46), time: 0.9 }; };
  X.wave = (k, then) => X.play({
    1: () => [{ ...atDoor("glass", [0.5, 17, 3, 0.3, 12, 2.6, 2.6], 1), secs: 6, text: "That night somebody went out walking, with a lantern and a ring of keys." }, { ...over("petal"), secs: 5.4, text: "By morning three more doors stood open. One of them lit up the sky. The other two kept quiet about it." }],
    2: () => [{ ...atDoor("storm", [-0.6, 15, 3, -0.35, 10, 2.6, 2.6], 2), secs: 6, text: "So it was the Doorwright who had the keys. He went from frame to frame all night, and didn't stop to sleep." }, { ...orbit(town("cairnhold"), 0.6, 44, 12, 0.85, 34, 8, 3), time: 0.93, secs: 5, text: "Up on the fells they barred the shutters. Twelve doors had opened now, and the dark was running together between them." }],
    3: () => [{ ...atDoor("ash", [0.55, 12, 2.6, 0.3, 7.5, 2.4, 2.4], 3), secs: 5.6, text: "There were four keys left on the ring. He used them all." }, { ...over("amber", 0.2), secs: 5.4, text: "Sixteen doors, every one he had ever made for the island, and not one lamp lit between them." }],
  }[k](), then);
  // The First Door while it's still hidden: there, if you know how to look. f: who's in front of it
  const L = G.LAST, LY = () => W.ground(L.x, L.z) + 1.5, atFirst = (o, f) => ({ time: 0.93, ...o, with: true, go() { strike(); shown = true; W.final.m.visible = W.final.p.visible = true; f?.(L.x, LY(), L.z - 2.7); } }), facing = (a0, l0, h0, a1, l1, h1, eye = 2.7) => orbit({ x: L.x, z: L.z - 2.7 }, a0, l0, h0, a1, l1, h1, eye);
  // Near Rowan, wherever he is
  const close = (l, r, h, l1, r1, h1) => { const p = P.pos, f = [-U.sin(P.yaw), -U.cos(P.yaw)], at = (l, r, h) => [p.x + f[0] * l - f[1] * r, p.y + h, p.z + f[1] * l + f[0] * r, 1]; return { from: at(l, r, h), to: at(l1, r1, h1), look: at(0, 0, 1.25), time: W.time, f, at }; };
  const sail = (power) => () => { P.start("win", G.moves.unfurl[0], { fade: 0.2 }); G.audio.play(power ? "full" : "chime"); P.glide = null; }, open = (power) => (t) => { if (!P.glide && t > 1.2) { P.glide = { t: 0, turn: 0, nose: 0, a: 0, power }; G.audio.play("whoosh"); G.fx.ring(P.mid().setY(P.pos.y + 2), 2.6, power ? 0xffd257 : 0x9ff5ff, 0.4); G.input.rumble(0.3, 0.6, 200); } if (P.glide && U.random() < (power ? 0.9 : 0.3)) G.fx.puff(G.v3(P.pos.x + G.rand(-1.6, 1.6), P.pos.y + 2, P.pos.z + G.rand(-1, 1)), { n: 1, color: power ? [0xffd257, 0xffffff] : [0x9ff5ff, 0xffffff], speed: 0.7, up: 1.4, size: 0.2, life: 0.7 }); };
  X.glider = (then) => { const a = close(2.3, 1.3, 1.1, 2.9, 0.9, 1.5); X.play([
    { ...a, secs: 5, text: "Some of the dark from behind those doors had got into the Shadow Staff. It shook in Rowan's hands, and something folded up inside it came loose.", go() { P.start("win", G.moves.unfurl[0], { fade: 0.2 }); if (P.act) P.act.t = 0; G.audio.play("dark"); G.fx.puff(P.mid(), { n: 20, color: [0x9b3dff, 0x3a2050], speed: 3, up: 2, size: 0.4, life: 0.9 }); }, tick() { if (P.act) P.act.t = U.min(P.act.t, 0.9); } },
    { ...close(1.2, -4.4, 1.3, 1.2, -4.4, 1.3), with: true, home: true, secs: 5.6, text: "It was a sail. When he jumped now, the wind would have hold of him.", go: sail(false), tick: open(false) },
  ], then); };
  X.engine = (then) => { const c = close(2.6, 0.9, 0.9, 2.2, 0.6, 0.7), k = c.at(1.1, 0, 0.35); X.play([
    { ...c, look: c.at(0.9, 0, 0.6), secs: 5.2, with: true, text: "There was a key in the grass, one the Doorwright had dropped. It was warm, and it hummed like a hive.", go() { const m = thing(G.drama.key(), k[0], k[1] - 0.25, k[2]); m.scale.setScalar(0.42); P.start("win", G.moves.wonder[0], { fade: 0.2 }); }, tick() { if (U.random() < 0.5) G.fx.puff(G.v3(k[0], k[1] + 0.2, k[2]), { n: 1, color: [0xffd257, 0xffffff], speed: 0.5, up: 1, size: 0.16, life: 0.6 }); } },
    { ...close(1.2, 4.4, 1.3, 1.2, 4.4, 1.3), home: true, with: true, secs: 5.6, text: "Rowan tied it under the sail. It knew the way up.", go() { for (const q of cast) q.off(); cast = []; sail(true)(); }, tick: open(true) },
  ], then); };
  // What the second and third visits leave behind them
  X.after = (v, then) => { if (v === 2) return X.play([
    atFirst({ ...facing(0.5, 13, 2.4, 0.25, 7, 2.6), secs: 5.4, text: "There was one more door, under the oldest stones, that nobody had counted. He went back to it every night, and knocked." }, (x, y, z) => him("listen", x + 0.5, y, z, 0.15)),
    { ...atFirst({ ...facing(-0.9, 5, 2.2, -0.6, 4.2, 2.6), secs: 4.6, text: "Every night, something on the other side knocked back." }), go() { G.audio.play("thump"); G.fx.shake = 0.3; } },
  ], then); const c = close(2.4, -0.8, 0.8, 2, -0.5, 0.6), k = c.at(1.1, 0, 0), g = town("gullhaven"); X.play([
    { ...c, look: c.at(0.9, 0, 0.5), secs: 5.6, with: true, text: "He'd dropped something else this time. A toy boat, cut from the end of a board. TAM, it said, in a child's letters.", go() { const m = thing(boat(), k[0], W.space.top(k[0], k[2], k[1] + 1.5) + 0.05, k[2]); m.rotation.y = P.yaw + 1.2; P.start("win", G.moves.wonder[0], { fade: 0.2 }); } },
    { ...orbit(g, 2.6, 42, 10, 2.3, 34, 7, 3), time: 0.8, secs: 5.4, text: "At Gullhaven there's a skiff upside down on the harbor wall. In all this time, nobody has moved it." },
  ], then); };
  const boat = () => { const g = G.geo, w = 0xa9743f; return new THREE.Mesh(G.merge([[g.ball(0.3, 14), w, 0, 0.1, 0, 0, 0, 0, 0.42, 0.34, 1], [g.cyl(0.014, 0.018, 0.5, 6), 0x6a4526, 0, 0.36, -0.03], [g.cone(0.19, 0.4, 4), 0xf0e6d0, 0, 0.42, 0.06, 0, 0, 0, 0.12, 1, 1]]), W.propMat); };
  // A door shuts. Some of them change something further off
  const WAKE = { lanternford: [0.9, "In Lanternford somebody lit a lamp. Then everybody did."], pinehollow: [0.3, "In Pinehollow the smoke went straight up again, and somebody laughed out loud."], redwell: [0.35, "At Redwell they let the bucket down, and the water came up clean."], gullhaven: [0.26, "In Gullhaven the boats went out, and the children ran along the wall to see them off."], cairnhold: [0.3, "Up on the fells, Cairnhold took the bars off its doors, and looked about for whoever had done it."] };
  const MILE = {
    6: () => [atFirst({ ...facing(-0.7, 12, 2, -0.45, 8, 2.4), secs: 5.6, text: "Six were shut. The Doorwright cut the boards for another. His hands knew how, and he let them." }, (x, y, z) => him("plane", x - 1, y, z + 1, 0.5))],
    10: () => [atFirst({ ...facing(0.15, 9, 2, 0.05, 5.5, 2.8), secs: 5, text: "\"Papa? It's dark. Which one is the way home?\"" }), { ...atFirst({ ...facing(0.9, 7, 1.9, 0.7, 5.4, 2.2, 2.2), secs: 5, text: "\"This way, Tam. I'm making it as fast as I can.\"" }, (x, y, z) => him("kneel", x, y, z + 0.4, 0)) }],
    14: () => [{ ...orbit(town("cairnhold"), 0.6, 44, 12, 0.85, 34, 8, 3), time: 0.86, secs: 5.4, text: "Two left. High on the fells Asta felt the wind drop. She put on her coat, and started down." }],
  };
  // Every shot a door brings with it, or nothing
  X.sealed = (n, d) => { const t = G.TOWNS.find((q) => q.door === d.id), l = []; if (t) l.push({ ...orbit(t, 0.5, 46, 13, 0.75, 36, 9, 3), time: WAKE[t.id][0], secs: 4.8, text: WAKE[t.id][1] }); return MILE[n] ? [...l, ...MILE[n]()] : l; };
  X.lastDoor = (then) => X.play([{ ...orbit(G.LAST, 0.42, 46, 3, 0.12, 25, 2.2, 5), time: 0.7, secs: 4.6, text: "Sixteen shut, and one left. The First Door was here before any of them.", go() { W.refresh(); G.audio.play("open"); G.fx.shake = 0.8; G.input.rumble(0.7, 0.3, 700); } }], then);
  X.ending = (then) => { const g = town("gullhaven"), s = G.START, y = P.yaw, f = [-U.sin(y), -U.cos(y)]; X.play([
    { ...orbit(G.LAST, 0.3, 14, 1.8, 0.45, 20, 3, 5), time: 0.02, secs: 5.4, text: "\"Papa,\" said the voice behind the door, one more time. The Doorwright let go of the key." },
    { ...atFirst({ ...facing(0.6, 8, 2, 0.4, 6.4, 2.2, 2.2), time: 0.12, secs: 6, text: "Asta had walked all night to get there. She sat down next to him, and after a while she took his hand." }), go() { strike(); const z = L.z - 0.6, y = W.space.top(L.x, z, LY() + 1.5); him("kneel", L.x + 0.5, y, z, U.PI + 0.25); folk("asta", "sit", L.x - 0.5, y, z, U.PI - 0.3); } },
    { ...orbit(G.LAST, 0.45, 20, 3, 0.7, 36, 9, 5), time: 0.16, secs: 5, text: "Then it was quiet, and the last door was only a door." },
    { ...orbit(town("lanternford"), 0.7, 40, 14, 1, 33, 11, 3), time: 0.86, secs: 5.4, text: "That night, every lamp on the island was lit again." },
    { ...orbit(g, -0.9, 40, 14, -0.6, 36, 11, 3), time: 0.24, secs: 5.4, text: "And in Gullhaven, an old man started on a new gate for the harbor." },
    { from: [s.x - f[0] * -3.4 + f[1] * 1.6, 1.1, s.z + f[1] * 3.4 - f[0] * 1.6], to: [s.x + f[0] * 5.2 + f[1] * 2.2, 2, s.z + f[1] * 5.2 - f[0] * 2.2], look: [s.x, 1.25, s.z], stand: [s.x, s.z, y], time: 0.24, secs: 5.4, text: "Rowan kept the bar close, in case anything ever knocked.", go() { P.start("win", G.moves.win.at(-1)); } },
  ], then); };
})();
