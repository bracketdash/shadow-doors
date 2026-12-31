// The whole story: shut sixteen doors, then go through the last one and beat the Doorwright. Also saving, and starting again after a fall.
"use strict";
(() => {
  const P = G.player, F = G.fx, W = G.world, U = Math, KEY = "shadow-doors-2";
  const S = (G.story = { final: "hidden", clock: 0 }); let queue = [], boss = null; const later = (t, f, calm) => queue.push({ t, f, calm }), quiet = () => G.mode === "play" && G.space.outside && P.grounded && P.state === "ground" && !P.ride && !G.foes.fight && !boss && !P.act?.clip.dance; // calm: it waits for a quiet moment
  S.sealed = () => G.DOORS.filter((d) => d.state === "sealed").length; S.boss = () => boss;
  // Where to go next: the closest open door, or the last one
  S.near = () => { if (S.final === "open") return G.LAST; let b = null; for (const d of G.DOORS) if (d.state === "open" && (!b || G.flat(d, P.pos) < G.flat(b, P.pos))) b = d; return b; };

  // A place you marked on the map comes first
  S.mark = null; S.goal = () => S.mark || S.near();

  // Music, a dance and colored sparks. The Doorwright doesn't come until it's over
  const party = (n) => { G.audio.party(n); P.dance(n); for (let i = 1; i < 16; i += i < 12 ? 2 : 1) later(i * G.BEAT, () => { const a = U.random() * 6.3, l = 2.5 + U.random() * 2, c = G.v3(P.pos.x + U.cos(a) * l, P.pos.y + 2.4 + U.random() * 1.8, P.pos.z + U.sin(a) * l), k = G.pick([0xffd257, 0x7ff7ff, 0xff8ac0, 0x9dff8a, 0xc79bff]); F.ring(c, 1.2, k, 0.35); F.puff(c, { n: 26, color: [k, 0xffffff, G.pick([0xffd257, 0xff8ac0, 0x7ff7ff])], speed: 5.5, up: 1, grav: 5, size: 0.2, life: 1 }); }); };
  // Said by nobody he can see, after the doors that bring no scene
  const HEARD = { 2: "Somewhere under the ground, something knocked twice.", 3: "\"Is somebody there?\"", 5: "\"I can hear hammering, Papa.\"", 7: "\"They're shutting. Papa, they're all shutting.\"", 9: "For a moment, from nowhere, the sound of the sea.", 11: "\"I was only going round the point.\"", 13: "\"I'm not cross, Papa. I'm just cold.\"", 15: "\"You can stop now.\"" };
  S.seal = (door) => {
    if (door.final) { G.temple.leave(); G.foes.clear(); P.hp = P.max; return ending(); }
    door.state = "sealed"; W.refresh(); G.temple.leave(); G.foes.clear(); S.wait = 9.5; P.hp = P.max; G.audio.play("chime"); const n = S.sealed(), last = n === G.DOORS.length; G.hud.card(door.name, "Sealed", `${n} of ${G.DOORS.length}`); later(1, () => { P.learn(40 + n * 14); party(n - 1); });
    const end = last && S.final === "hidden"; if (end) S.final = "open"; if (n === 1) later(9.5, () => G.scenes.glider(() => G.gifts.tell("glider")), true);
    // What it changes: a village waking up, somewhere he can't see, or only a voice
    later(n === 1 ? 14 : 9.6, () => { const l = G.scenes.sealed(n, door), then = () => { S.wait = 1.5; if (end) G.scenes.lastDoor(() => { W.refresh(); G.hud.place("The First Door", "The Doorwright is waiting inside. Portals are opening across the land"); }); else if (HEARD[n]) G.drama.line(HEARD[n], 4.5); }; l.length ? G.scenes.play(l, then) : then(); }, true); S.save();
  };

  const at = () => G.v3(G.FINAL.x, W.ground(G.FINAL.x, G.FINAL.z), G.FINAL.z);
  // The real fight, in the last room. c: the middle of it
  S.showdown = (c) => { S.reached = true; arrive(c.clone().add(G.v3(0, 0, -6)), c, { hard: 1, stage: 3 }); };
  // He also comes looking for Rowan after doors 4, 8 and 12, not yet at full strength. visits: how many of those are over
  const VISITS = [null, { hard: 0.45, power: 1.1, top: 0, helpers: 0, bolts: 1, slow: 1.18, stage: 1 }, { hard: 0.7, power: 1.55, top: 1, helpers: 1, bolts: 2, slow: 1.06, stage: 2 }, { hard: 0.85, power: 1.9, top: 2, helpers: 2, bolts: 3, slow: 1.03, stage: 2.5 }];
  S.visits = 0; S.wait = 0; S.due = () => { const n = S.sealed(); return S.final !== "hidden" ? 0 : n >= 12 && S.visits < 3 ? 3 : n >= 8 && S.visits < 2 ? 2 : n >= 4 && S.visits < 1 ? 1 : 0; };
  // Somewhere level and in plain sight, a few steps in front if there's room
  const visit = (v) => { for (const l of [6.5, 8, 5]) for (let i = 0; i < 16; i++) { const a = P.yaw + (i % 2 ? 1 : -1) * U.ceil(i / 2) * 0.39, p = G.v3(P.pos.x - U.sin(a) * l, 0, P.pos.z - U.cos(a) * l); p.y = W.space.top(p.x, p.z); if (p.y < 0.8 || U.abs(p.y - P.pos.y) > 1.4 || W.space.near(p.x, p.z, 1).some((b) => b.solid && b.max.y > p.y + 0.5 && b.min.y < p.y + 2 && p.x > b.min.x - 0.7 && p.x < b.max.x + 0.7 && p.z > b.min.z - 0.7 && p.z < b.max.z + 0.7) || !G.reaches(P.mid(), { pos: p, r: 0.45, h: 1.95 }, P.floor)) continue; const o = VISITS[v]; arrive(p, P.pos.clone(), { ...o, visit: v }); return true; } };
  const repelled = (v) => { boss = null; S.visits = v; S.wait = 0; F.ring(P.pos.clone(), 24, 0xffd98a, 1.4); G.audio.play("seal"); G.slowT = 0.8; later(1.2, () => { G.hud.place("The Doorwright got away", v < 3 ? "He'll be back, and stronger" : "Shut the last doors, and end this"); P.cheer(); S.save(); }); later(5, () => (v === 1 ? G.scenes.engine(() => G.gifts.tell("engine")) : G.scenes.after(v)), true); S.save(); };
  const arrive = (p, c, o) => {
    G.foes.clear(); G.rifts.drop(); P.act = null; boss = G.foes.spawn("boss", p, { aware: true, camp: "boss", talk: true, arena: c, wait: 0.6, ...o }); boss.yaw = U.atan2(-(P.pos.x - p.x), -(P.pos.z - p.z)); G.foes.portal(p.clone().add(G.v3(0, 1, 0)), 2.6, 1); G.audio.play("dark"); F.shake = 0.6;
    const e = boss; G.drama.boss(e, o.stage, () => { e.talk = false; e.wait = 0.6; });
  };
  G.foes.onBoss = (e) => { e.beaten = true; e.state = "daze"; e.t = 9999; e.act = e.react = null; e.rig.cut(0.2); G.slowT = 0.7; for (const x of [...G.space.enemies]) if (x !== e) G.foes.banish(x); G.audio.play("daze"); G.hud.say("Finish him!"); };
  const ending = () => { boss = null; S.final = "sealed"; W.refresh(); F.ring(at(), 60, 0xffd98a, 2.5); G.audio.play("seal"); G.slowT = 1.2; later(2.2, () => G.scenes.ending(() => { G.hud.card("The End", "Every door is shut", "The island is yours to wander. Thanks for playing."); party(5); S.save(); })); S.save(); };

  S.uses = () => { const out = (G.space.uses || []).filter((u) => !u.when || u.when()); if (G.space.outside) out.push(...G.towns.uses(), ...G.stones.uses()); if (G.space.outside) for (const d of [...G.DOORS, G.LAST]) if (d.state === "open" && (!d.final || W.final.p.visible) && G.flat(d, P.pos) < 9) out.push({ pos: G.v3(d.x, d.y + 0.7, d.z - (d.final ? 0.5 : 1.5)), r: d.final ? 4.4 : 3.2, label: `Enter the ${d.name.replace("The ", "")}`, act: () => { S.save(); G.temple.enter(d); } }); return out; };
  S.secs = 0; S.update = (dt, real) => { S.secs += real; if (S.mark && G.space.outside && G.flat(S.mark, P.pos) < 9) { S.mark = null; G.audio.play("gem"); G.hud.toast("You're there", "The mark is off your map"); }
    for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]; if ((q.t -= real) <= 0 && P.state !== "dead" && (!q.calm || quiet())) { queue.splice(i, 1); q.f(); break; } } if (G.mode !== "play") return;
    // Has he been beaten, or left behind?
    if (boss && boss.sp !== G.space) boss = null;
    if (boss?.gone) { const b = boss; boss = null; if (b.beaten && b.visit) repelled(b.visit); else if (b.beaten) later(1.2, () => G.hud.place("The Doorwright is beaten", "Seal his door, and end this")); }
    if (!G.space.outside) return; S.reached = false;
    { const q = G.regionAt(P.pos.x, P.pos.z); if (q !== S.region) { S.region = q; if (q && P.grounded) G.hud.place(q.name, ""); else if (q) S.region = null; } }
    if (boss && G.flat(boss.pos, P.pos) > 60) { G.foes.remove(boss); G.foes.clear(); boss = null; S.wait = 8; }
    if (!boss && S.due() && !queue.some((q) => q.calm) && !G.foes.fight && P.grounded && P.state === "ground" && !P.ride && !P.act?.clip.dance && (S.wait -= real) <= 0 && !visit(S.due())) S.wait = 1;
    if ((S.clock += real) > 30 && !G.foes.fight && !boss && P.grounded) { S.clock = 0; S.save(); }
  };

  // ---- Saves ----
  S.saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
  S.save = () => { const o = G.space.outside, d = G.space.door; if (d?.practice) return; const data = { doors: G.DOORS.map((x) => x.state), final: S.final, visits: S.visits, spot: o ? [P.pos.x, P.pos.y, P.pos.z] : [d.x, d.y + 0.8, d.z + 3.2], yaw: P.yaw, lv: P.lv, exp: P.exp, sent: P.sent, time: W.time, combos: G.combos.saved(), lit: G.courses.saved(), towns: G.towns.saved(), stones: G.stones.saved(), met: G.drama.saved(), mark: S.mark && [S.mark.x, S.mark.z], secs: U.round(S.secs) }; try { localStorage.setItem(KEY, JSON.stringify(data)); G.hud.saved?.(); } catch { G.hud.toast("Couldn't save", "This browser won't let the page keep anything"); } };
  const reset = (S.reset = () => { queue = []; G.feel?.reset(); G.scenes?.stop(); if (boss) G.foes.remove(boss); boss = null; S.clock = 0; S.wait = 8; S.reached = false; G.audio.hush(); G.foes.clear(); if (G.space !== W.space) G.setSpace(W.space); else { G.clearShots(); F.clear(); } G.life.reset(); G.towns.stop(); G.rifts.reset(); P.heat = P.rage = 0; G.drama.reset(); G.cam.scene = null; G.stop = G.slowT = 0; });
  const level = (lv, exp = 0) => { P.lv = lv; P.exp = exp; P.max = P.hp = G.maxHp(lv); };
  S.fresh = () => { reset(); G.courses.reset(); G.towns.reset(); G.stones.reset(); for (const d of G.DOORS) d.state = "open"; S.final = "hidden"; S.visits = 0; S.mark = null; S.secs = 0; W.time = 0.2; P.sent = 0; G.combos.load(); level(1); W.refresh(); W.settle(); P.put(G.START.x, W.ground(G.START.x, G.START.z) + 0.05, G.START.z, 0.35); G.mode = "play"; G.hud.card("Shadow Doors", "The Doorwright has opened sixteen doors to the shadow realm", "Shut them all."); G.hud.teach(); S.save(); };
  S.load = () => { const d = S.saved(); if (!d) return S.fresh(); reset(); G.courses.reset(d.lit); G.towns.reset(d.towns); G.stones.reset(d.stones); G.DOORS.forEach((x, i) => (x.state = d.doors[i] || "open")); S.final = d.final === "open" && S.sealed() < G.DOORS.length ? "hidden" : d.final; /* There used to be twelve */ G.drama.reset(d.met); { const n = S.sealed(); S.visits = d.visits ?? (n >= 12 ? 3 : n >= 8 ? 2 : n >= 4 ? 1 : 0); } S.mark = d.mark ? { x: d.mark[0], z: d.mark[1], mark: true } : null; S.secs = d.secs || 0; W.time = d.time; P.sent = d.sent; G.combos.load(d.combos); level(d.lv, d.exp); W.refresh(); W.settle(); P.put(d.spot[0], U.max(d.spot[1], W.ground(d.spot[0], d.spot[2])) + 0.05, d.spot[2], d.yaw); G.mode = "play"; G.input.eat(); };
  S.practice = () => { reset(); G.combos.load(S.saved()?.combos); level(5); G.mode = "play"; G.temple.enter(G.PRACTICE); G.hud.teach(); };
  // Clear, level ground near an old ring, but far enough out that its rift stays shut
  const beside = (v) => { const y = W.ground(v.x, v.z); let best = null, bd = 1e9; for (let a = 0.8; a < 7; a += 0.4) for (const l of [14, 18]) { const x = v.x + U.cos(a) * l, z = v.z + U.sin(a) * l, h = W.ground(x, z), s = U.abs(h - y) + (h < 1 ? 50 : 0) + (W.space.near(x, z, 1.5).some((b) => b.solid) ? 20 : 0); if (s < bd) { bd = s; best = { x, z }; } } return best; };
  // You keep your level, and start again close to where you fell
  S.retry = () => { P.hp = P.max; S.wait = 12; const d = G.space.door; G.mode = "play"; queue = queue.filter((q) => q.calm); /* A scene that's still to come isn't lost */ if (d) { P.state = "ground"; if (boss) { G.foes.remove(boss); boss = null; } G.temple.enter(d); if (d.final && S.reached) G.temple.last(); return; } const last = S.final === "open" && G.flat(G.LAST, P.pos) < 60; if (boss) { G.foes.remove(boss); boss = null; } G.rifts.drop(); G.foes.clear(); G.clearShots(); F.clear(); G.cam.scene = null; const spots = [G.START, ...G.RUINS.map(beside), ...G.TOWNS.filter((t) => G.towns.awake(t) && t.seen).map((t) => ({ x: t.x, z: t.z + 4.5 })), ...G.DOORS.filter((x) => x.state === "sealed").map((x) => ({ x: x.x, z: x.z + 6 }))], s = last ? { x: G.FINAL.x, z: G.FINAL.z + 27 } : spots.sort((a, b) => G.flat(a, P.pos) - G.flat(b, P.pos))[0]; P.put(s.x, W.space.top(s.x, s.z) + 0.05, s.z, 0); };
})();
