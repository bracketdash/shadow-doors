// The whole story: shut twelve doors, beat the Doorwright. Also saving, and starting again after a fall.
"use strict";
(() => {
  const P = G.player, F = G.fx, W = G.world, U = Math, KEY = "shadow-doors-2";
  const S = (G.story = { final: "hidden", clock: 0 }); let queue = [], boss = null; const later = (t, f) => queue.push({ t, f });
  S.sealed = () => G.DOORS.filter((d) => d.state === "sealed").length; S.boss = () => boss;
  // Where to go next: the closest open door, or the last one
  S.goal = () => { if (S.final === "open") return G.FINAL; let b = null; for (const d of G.DOORS) if (d.state === "open" && (!b || G.flat(d, P.pos) < G.flat(b, P.pos))) b = d; return b; };

  S.seal = (door) => {
    door.state = "sealed"; W.refresh(); G.temple.leave(); P.hp = P.max; G.audio.play("chime"); const n = S.sealed(), last = n === G.DOORS.length; G.hud.card(door.name, "Sealed", `${n} of ${G.DOORS.length}`); later(1, () => { P.learn(40 + n * 14); P.cheer(); });
    if (last) { S.final = "open"; later(3.5, () => { W.refresh(); G.audio.play("open"); F.shake = 0.8; G.input.rumble(0.7, 0.3, 700); G.hud.place("The First Door", "The Doorwright is waiting at it"); }); } S.save();
  };

  const at = () => G.v3(G.FINAL.x, W.ground(G.FINAL.x, G.FINAL.z), G.FINAL.z);
  const showdown = () => {
    G.foes.clear(); const c = at(), p = G.v3(c.x, 0, c.z - 6); p.y = W.space.top(p.x, p.z); boss = G.foes.spawn("boss", p, { aware: true, camp: "boss", talk: true, hard: 1, arena: c, wait: 0.6 }); boss.yaw = U.atan2(-(P.pos.x - p.x), -(P.pos.z - p.z)); G.foes.portal(p.clone().add(G.v3(0, 1, 0)), 2.6, 1); G.audio.play("dark"); F.shake = 0.6;
    const d = G.v3(P.pos.x - p.x, 0, P.pos.z - p.z).normalize(); G.cam.scene = { pos: G.v3(p.x + d.x * 4.6 + d.z * 1.4, p.y + 1.3, p.z + d.z * 4.6 - d.x * 1.4), look: G.v3(p.x, p.y + 1.45, p.z) }; G.hud.place("The Doorwright", ""); later(1.9, () => { G.cam.scene = null; G.cam.snap = true; if (boss) boss.talk = false; });
  };
  G.foes.onBoss = (e) => { e.state = "daze"; e.t = 9999; e.act = e.react = null; e.rig.cut(0.2); G.slowT = 0.7; for (const x of [...G.space.enemies]) if (x !== e) G.foes.banish(x); G.audio.play("daze"); G.hud.say("Finish him!"); };
  const ending = () => { boss = null; S.final = "sealed"; W.refresh(); F.ring(at(), 60, 0xffd98a, 2.5); G.audio.play("seal"); G.slowT = 1.2; later(2.2, () => { G.hud.card("The End", "Every door is shut", "The island is yours to wander. Thanks for playing."); P.cheer(); S.save(); }); S.save(); };

  S.uses = () => { const out = (G.space.uses || []).filter((u) => !u.when || u.when()); if (G.space.outside) for (const d of G.DOORS) if (d.state === "open" && G.flat(d, P.pos) < 9) out.push({ pos: G.v3(d.x, d.y + 0.7, d.z - 1.5), r: 3.2, label: `Enter the ${d.name}`, act: () => { S.save(); G.temple.enter(d); } }); return out; };
  S.update = (dt, real) => {
    for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]; if ((q.t -= real) <= 0 && P.state !== "dead") { queue.splice(i, 1); q.f(); break; } } if (!G.space.outside) return;
    { const q = G.regionAt(P.pos.x, P.pos.z); if (q !== S.region) { S.region = q; if (q && P.grounded) G.hud.place(q.name, ""); else if (q) S.region = null; } }
    if (boss?.gone) ending(); else if (boss && G.flat(boss.pos, P.pos) > 60) { G.foes.remove(boss); G.foes.clear(); boss = null; }
    if (S.final === "open" && !boss && G.flat(G.FINAL, P.pos) < 23 && P.grounded) showdown();
    if ((S.clock += real) > 30 && !G.foes.fight && !boss && P.grounded) { S.clock = 0; S.save(); }
  };

  // ---- Saves ----
  S.saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
  S.save = () => { const o = G.space.outside, d = G.space.door; if (d?.practice) return; const data = { doors: G.DOORS.map((x) => x.state), final: S.final, spot: o ? [P.pos.x, P.pos.y, P.pos.z] : [d.x, d.y + 0.8, d.z + 3.2], yaw: P.yaw, lv: P.lv, exp: P.exp, sent: P.sent, time: W.time, combos: G.combos.saved(), lit: G.courses.saved() }; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { G.hud.toast("Couldn't save", "This browser won't let the page keep anything"); } };
  const reset = (S.reset = () => { queue = []; if (boss) G.foes.remove(boss); boss = null; S.clock = 0; G.foes.clear(); if (G.space !== W.space) G.setSpace(W.space); else { G.clearShots(); F.clear(); } G.life.reset(); G.rifts.reset(); G.scenery.reset(); P.heat = P.rage = 0; G.cam.scene = null; G.stop = G.slowT = 0; });
  const level = (lv, exp = 0) => { P.lv = lv; P.exp = exp; P.max = P.hp = G.maxHp(lv); };
  S.fresh = () => { reset(); G.courses.reset(); for (const d of G.DOORS) d.state = "open"; S.final = "hidden"; W.time = 0.2; P.sent = 0; G.combos.load(); level(1); W.refresh(); W.settle(); P.put(G.START.x, W.ground(G.START.x, G.START.z) + 0.05, G.START.z, 0.35); G.mode = "play"; G.hud.card("Shadow Doors", "The Doorwright has opened twelve doors to the shadow realm", "Shut them all."); G.hud.teach(); S.save(); };
  S.load = () => { const d = S.saved(); if (!d) return S.fresh(); reset(); G.courses.reset(d.lit); G.DOORS.forEach((x, i) => (x.state = d.doors[i] || "open")); S.final = d.final; W.time = d.time; P.sent = d.sent; G.combos.load(d.combos); level(d.lv, d.exp); W.refresh(); W.settle(); P.put(d.spot[0], U.max(d.spot[1], W.ground(d.spot[0], d.spot[2])) + 0.05, d.spot[2], d.yaw); G.mode = "play"; G.input.eat(); };
  S.practice = () => { reset(); G.combos.load(S.saved()?.combos); level(5); G.mode = "play"; G.temple.enter(G.PRACTICE); G.hud.teach(); };
  // Clear, level ground near an old ring, but far enough out that its rift stays shut
  const beside = (v) => { const y = W.ground(v.x, v.z); let best = null, bd = 1e9; for (let a = 0.8; a < 7; a += 0.4) for (const l of [14, 18]) { const x = v.x + U.cos(a) * l, z = v.z + U.sin(a) * l, h = W.ground(x, z), s = U.abs(h - y) + (h < 1 ? 50 : 0) + (W.space.near(x, z, 1.5).some((b) => b.solid) ? 20 : 0); if (s < bd) { bd = s; best = { x, z }; } } return best; };
  // You keep your level, and start again close to where you fell
  S.retry = () => { P.hp = P.max; const d = G.space.door; G.mode = "play"; queue = []; if (d) { P.state = "ground"; G.temple.enter(d); return; } const last = S.final === "open" && G.flat(G.FINAL, P.pos) < 60; if (boss) { G.foes.remove(boss); boss = null; } G.rifts.drop(); G.foes.clear(); G.clearShots(); F.clear(); G.cam.scene = null; const spots = [G.START, ...G.RUINS.map(beside), ...G.DOORS.filter((x) => x.state === "sealed").map((x) => ({ x: x.x, z: x.z + 6 }))], s = last ? { x: G.FINAL.x, z: G.FINAL.z + 27 } : spots.sort((a, b) => G.flat(a, P.pos) - G.flat(b, P.pos))[0]; P.put(s.x, W.space.top(s.x, s.z) + 0.05, s.z, 0); };
})();
