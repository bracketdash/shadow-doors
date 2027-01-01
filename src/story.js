// The whole story: doors open in waves, sixteen in all, then the last one, with the Doorwright behind it. Also saving, and starting again after a fall.
"use strict";
(() => {
  const P = G.player, F = G.fx, W = G.world, U = Math, KEY = "shadow-doors-2";
  const S = (G.story = { final: "hidden", clock: 0 }); let queue = [], boss = null; const later = (t, f, calm, fun) => queue.push({ t, f, calm, fun }), quiet = () => G.mode === "play" && G.space.outside && P.grounded && P.state === "ground" && !P.ride && !G.foes.fight && !boss && !P.act?.clip.dance; // calm: it waits for a quiet moment
  S.sealed = () => G.DOORS.filter((d) => d.state === "sealed").length; S.boss = () => boss;
  // How many there are is something Rowan finds out. Until every door has opened, only the ones he's shut are counted
  S.known = () => G.DOORS.every((d) => d.state !== "dormant"); S.tally = (n = S.sealed(), all = S.known()) => (all ? `${n} of ${G.DOORS.length} doors sealed` : `${n || "No"} ${n === 1 ? "door" : "doors"} sealed`);

  // ---- The waves. Five doors at first, three more once he's shut three, and four more each time the Doorwright has been driven off ----
  S.owed = () => { if (S.final !== "hidden") return 0; for (const [k, due] of [[1, S.sealed() >= 3], [2, S.visits > 0], [3, S.visits > 1]]) if (due && G.DOORS.some((d) => d.wave === k && d.state === "dormant")) return k; return 0; };
  S.unlock = (k) => { let n = 0; for (const d of G.DOORS) if (d.wave === k && d.state === "dormant") { d.state = "open"; d.found = d.loud; n++; } if (n) { W.refresh(); G.hud.refreshVeil(); } return n; };
  // Everything open, with nothing left to find. For the checks
  S.openAll = () => { for (const d of G.DOORS) { if (d.state === "dormant") d.state = "open"; d.found = true; } W.refresh(); };
  const spread = (k, then) => G.scenes.wave(k, () => { S.unlock(k); S.wait = 6; const l = G.DOORS.filter((d) => d.wave === k && G.blight.hidden(d)).map((d) => d.land.replace("The", "the")); notes.push(() => G.hud.place("More doors have opened", `It's gone dark over ${l.slice(0, -1).join(", ")} and ${l.at(-1)}`)); S.save(); then(); });

  // Where to go next: the closest door he knows of, or dark place, or the last one
  S.near = () => { if (S.final === "open") return G.LAST; let b = null; for (const d of G.DOORS) if (d.state === "open" && (!b || G.flat(d.found ? d : d.dark, P.pos) < G.flat(b, P.pos))) b = d.found ? d : d.dark; return b; };

  // A place you marked on the map comes first
  S.mark = null; S.goal = () => S.mark || S.near();

  // Music, a dance and colored sparks. The Doorwright doesn't come until it's over
  const party = (n) => { G.audio.party(n); if (P.dance(n) && S.soon) S.soon.dance = true; for (let i = 1; i < 16; i += i < 12 ? 2 : 1) later(i * G.BEAT, () => { const a = U.random() * 6.3, l = 2.5 + U.random() * 2, c = G.v3(P.pos.x + U.cos(a) * l, P.pos.y + 2.4 + U.random() * 1.8, P.pos.z + U.sin(a) * l), k = G.pick([0xffd257, 0x7ff7ff, 0xff8ac0, 0x9dff8a, 0xc79bff]); F.ring(c, 1.2, k, 0.35); F.puff(c, { n: 26, color: [k, 0xffffff, G.pick([0xffd257, 0xff8ac0, 0x7ff7ff])], speed: 5.5, up: 1, grav: 5, size: 0.2, life: 1 }); }, false, true); };
  // Said by nobody he can see, after the doors that bring no scene
  const HEARD = { 2: "Somewhere under the ground, something knocked twice.", 3: "\"Is somebody there?\"", 5: "\"I can hear hammering, Papa.\"", 7: "\"They're shutting, Papa. Make them stop.\"", 9: "For a moment, from nowhere, the sound of the sea.", 11: "\"I was only going round the point.\"", 13: "\"I'm not cross, Papa. I'm just cold.\"", 15: "\"Open it, Papa. Open it. Open it.\"" };
  // ---- Scenes come at two moments only: when a door has just shut, and when he's just been driven off. Rowan gets his dance, then everything that's due plays as one piece, and then he's let go. Nothing starts while you're busy, and nothing comes seconds after something else ----
  // o: n doors shut and which one the last was, v: which visit is over, end: the sixteenth
  let notes = []; S.soon = null; const program = (o) => { const l = [], X = G.scenes; if (o.v > 1) l.push((t) => X.after(o.v, t)); /* The key he drops the first time is in gifts.js */ if (o.n && X.sealed(o.n, o.door).length) l.push((t) => X.play(X.sealed(o.n, o.door), t)); if (S.owed()) l.push((t) => spread(S.owed(), t)); if (o.end) l.push((t) => X.lastDoor(() => { W.refresh(); notes.push(() => G.hud.place("The First Door", "The Doorwright is waiting inside. Portals are opening across the land")); t(); })); const id = G.gifts.due(); if (id) l.push((t) => G.gifts.give(id, t)); return l; };
  const voice = (o) => HEARD[o.n] && G.drama.line(HEARD[o.n], 4.5);
  const roll = (o) => { S.soon = null; queue = queue.filter((q) => !q.fun); G.audio.hush(); notes = []; const l = program(o), step = () => { const f = l.shift(); if (f) return f(step); S.wait = 6; for (const f of notes) f(); later(notes.length ? 3.6 : 0.8, () => voice(o), true); S.save(); }; step(); };
  // With nothing to show he's free at once, and can walk off in the middle of his dance
  const beat = (S.beat = (o = {}) => { if (program(o).length) S.soon = { ...o, t: 0, free: false }; else later(9.6, () => voice(o), true); });
  // Any button, or a fresh push of the stick, gets on with it
  S.hold = (real) => { const s = S.soon, I = G.input, m = U.hypot(I.move.x, I.move.y); if (!s) return; s.t += real; if (m < 0.3) s.free = true; const go = s.t > 0.8 && (["a", "b", "x", "y", "lb", "rb", "lt", "rt", "l3"].some((k) => I.hit[k]) || (s.free && s.t > 1.6 && m > 0.6)); I.eat(); I.move = { x: 0, y: 0 }; P.sprint = false; P.safe = U.max(P.safe, 0.5); if (P.state === "dead") return (S.soon = null); if (P.state === "ground" && P.grounded && (go || s.t > 11 || (s.t > (s.dance ? 2 : 3.6) && !P.act?.clip.dance))) roll(s); };
  S.seal = (door) => {
    if (door.final) { G.foes.clear(); P.hp = P.max; return ending(); }
    door.state = "sealed"; door.found = true; S.losses = 0; W.refresh(); G.temple.leave(); G.foes.clear(); S.wait = 9.5; P.hp = P.max; G.audio.play("chime"); const n = S.sealed(), last = n === G.DOORS.length; G.hud.card(door.name, "Sealed", S.known() ? `${n} of ${G.DOORS.length}` : n === 1 ? "Your first" : `That makes ${n}`); const v = S.due(), met = v && !S.owed() && visit(v, 2.4); /* When he's due, he's already standing there, and the dancing waits until he's gone */ later(1, () => { P.learn(40 + n * 14); if (!met) party(n - 1); }); S.soon = null;
    const end = last && S.final === "hidden"; if (end) S.final = "open";
    // What it changes: a village waking up, somewhere he can't see, or only a voice
    if (met) feast = { n, door, end }; else beat({ n, door, end }); S.save();
  };

  let feast = null; const at = () => G.v3(G.FINAL.x, W.ground(G.FINAL.x, G.FINAL.z), G.FINAL.z);
  // The real fight, in the last room. c: the middle of it
  S.showdown = (c) => { S.reached = true; arrive(c.clone().add(G.v3(0, 0, -6)), c, { hard: 1.12, stage: 3 }); };
  // He also comes looking for Rowan after doors 5, 9 and 13, not yet at full strength. visits: how many of those are over
  const VISITS = [null, { hard: 0.45, power: 1.1, top: 0, helpers: 0, bolts: 1, slow: 1.18, stage: 1 }, { hard: 0.7, power: 1.55, top: 1, helpers: 1, bolts: 2, slow: 1.06, stage: 2 }, { hard: 0.98, power: 1.9, top: 2, helpers: 2, bolts: 3, slow: 1.03, stage: 2.5 }];
  S.visits = 0; S.wait = 0; S.due = () => { const n = S.sealed(); return S.final !== "hidden" ? 0 : n >= 13 && S.visits < 3 ? 3 : n >= 9 && S.visits < 2 ? 2 : n >= 5 && S.visits < 1 ? 1 : 0; };
  // Somewhere level and in plain sight, a few steps in front if there's room
  const place = (ls = [6.5, 8, 5], high = 1.4, plain) => { for (const l of ls) for (let i = 0; i < 16; i++) { const a = P.yaw + (i % 2 ? 1 : -1) * U.ceil(i / 2) * 0.39, p = G.v3(P.pos.x - U.sin(a) * l, 0, P.pos.z - U.cos(a) * l); p.y = W.space.top(p.x, p.z); if (p.y < 0.8 || U.abs(p.y - P.pos.y) > high || W.space.near(p.x, p.z, 1).some((b) => b.solid && b.max.y > p.y + 0.5 && b.min.y < p.y + 2 && p.x > b.min.x - 0.7 && p.x < b.max.x + 0.7 && p.z > b.min.z - 0.7 && p.z < b.max.z + 0.7) || (!plain && !G.reaches(P.mid(), { pos: p, r: 0.45, h: 1.95 }, P.floor))) continue; return p; } return null; };
  const visit = (v, hold) => { const p = place() || (hold && place([4, 6.5, 9, 12], 5, true)); if (p) arrive(p, P.pos.clone(), { ...VISITS[v], visit: v }, hold); return !!p; };
  // Once he's come, there's no getting away from him. Run, and he steps out of a door ahead. Fly off, and he hauls Rowan out of the sky. held: no sail until his feet are down
  let lost = 0; S.held = false; const chase = (e, real) => {
    if (S.held && (P.grounded || P.state !== "air")) S.held = false; if (e.talk || e.beaten || e.gone || P.state === "dead") return; const l = G.flat(e.pos, P.pos), dy = U.abs(P.pos.y - e.pos.y), v = U.hypot(P.vel.x, P.vel.z); if (l < 24 && dy < 14) { lost = 0; return; }
    if ((lost += real) < (l > 24 ? 1.1 : 4.5) || S.held) return; const up = !P.grounded; if (up && P.state !== "air") return; const p = place([6.5 + v * 0.4, 9 + v * 0.2, 7, 5], up ? 999 : 3, up || lost > 3); if (!p) return; lost = 0; G.foes.through(e, p); e.arena = P.pos.clone().setY(p.y); e.yaw = U.atan2(-(P.pos.x - p.x), -(P.pos.z - p.z)); e.wait = up ? 0.9 : 0.25; e.then = "stab";
    if (up) { S.held = true; P.fold(); P.act = null; P.vel.set(P.vel.x * 0.15, -36, P.vel.z * 0.15); F.arc(p.clone().setY(p.y + 1.6), P.mid(), 0xff4d6d, 0.5); F.ring(P.mid(), 3, 0xff4d6d, 0.4); G.input.rumble(0.9, 0.5, 260); F.shake = U.max(F.shake, 0.5); } if (!e.warned) { e.warned = true; G.hud.say(up ? "He's pulled you down!" : "He's right behind you!"); }
  };
  const repelled = (v) => { const o = feast || {}; boss = null; S.visits = v; S.wait = 0; F.ring(P.pos.clone(), 24, 0xffd98a, 1.4); G.audio.play("seal"); G.slowT = 0.8; later(1.2, () => { G.hud.place("The Doorwright got away", v < 3 ? "He'll be back, and stronger" : "Shut the last doors, and end this"); if (o.n) party(o.n - 1); else P.cheer(); S.save(); }); S.wait = 9; feast = null; beat({ ...o, v }); S.save(); };
  // hold: how long he only stands there first
  const arrive = (p, c, o, hold = 0) => { lost = 0; S.held = false;
    G.foes.clear(); G.rifts.drop(); P.act = null; boss = G.foes.spawn("boss", p, { aware: true, camp: "boss", talk: true, arena: c, wait: 0.6, ...o }); boss.yaw = U.atan2(-(P.pos.x - p.x), -(P.pos.z - p.z)); G.foes.portal(p.clone().add(G.v3(0, 1, 0)), 2.6, 1); G.audio.play("dark"); F.shake = 0.6;
    const e = boss, go = () => { if (boss === e && !e.gone) G.drama.boss(e, o.stage, () => { e.talk = false; e.wait = 0.6; }); }; if (hold) later(hold, go); else go();
  };
  G.foes.onBoss = (e) => { e.beaten = true; e.state = "daze"; e.t = 9999; e.act = e.react = null; e.rig.cut(0.2); G.slowT = 0.7; for (const x of [...G.space.enemies]) if (x !== e) G.foes.banish(x); G.audio.play("daze"); G.hud.say("One more hit!"); };
  const ending = () => { boss = S.soon = null; S.final = "sealed"; W.refresh(); G.slowT = 0; queue = []; G.scenes.ending(() => { G.hud.card("The End", "Every door is shut", "The island is yours to wander. Thanks for playing."); party(5); S.save(); later(9, () => G.menu.open("record"), true); }, [G.LAST.x, G.LAST.y + 0.8, G.LAST.z + 3.2, U.PI, W.time]); S.save(); };
  // He's on his knees. The rest of it happens right there, in front of the First Door
  S.finish = (e) => { G.foes.remove(e); P.learn(U.round(e.exp * 1.5)); G.foes.clear(); P.hp = P.max; ending(); };

  S.uses = () => { if ((boss || G.trials.on || S.soon) && G.space.outside) return []; /* No slipping off through a door */ const out = (G.space.uses || []).filter((u) => !u.when || u.when()); if (G.space.outside) out.push(...G.towns.uses(), ...G.stones.uses(), ...G.trials.uses(), ...G.tales.uses()); if (G.space.outside) for (const d of [...G.DOORS, G.LAST]) if (d.state === "open" && (!d.final || W.final.p.visible) && G.flat(d, P.pos) < 9) out.push({ pos: G.v3(d.x, d.y + 0.7, d.z - (d.final ? 0.5 : 1.5)), r: d.final ? 4.4 : 3.2, label: `Enter the ${d.name.replace("The ", "")}`, act: () => { S.save(); G.temple.enter(d); } }); return out; };
  const none = () => ({ best: 0, perfect: 0, knocked: 0 }); S.tale = none(); S.secs = 0; S.update = (dt, real) => { S.secs += real; if (P.chain > S.tale.best && !G.space.door?.practice && !G.space.door?.tutorial) S.tale.best = P.chain; if (S.mark && G.space.outside && G.flat(S.mark, P.pos) < 9) { S.mark = null; G.audio.play("gem"); G.hud.toast("You're there", "The mark is off your map"); }
    for (let i = queue.length - 1; i >= 0; i--) { const q = queue[i]; if ((q.t -= real) <= 0 && P.state !== "dead" && (!q.calm || quiet())) { queue.splice(i, 1); q.f(); break; } } if (G.mode !== "play") return; G.gifts.step(real, !!boss || !!S.soon || queue.some((q) => q.calm)); if (G.mode !== "play") return;
    // Has he been beaten, or left behind?
    if (boss && boss.sp !== G.space) boss = null;
    if (boss?.gone) { const b = boss; boss = null; if (b.beaten && b.visit) repelled(b.visit); }
    if (!G.space.outside) return; S.reached = false;
    { const q = G.regionAt(P.pos.x, P.pos.z); if (q !== S.region) { S.region = q; if (q && P.grounded) { if (!G.blight.on) G.hud.place(q.name, ""); } else if (q) S.region = null; } }
    if (boss) chase(boss, real); else S.held = false;
    // Only after a save is opened: otherwise they've come already
    if (!boss && !S.soon && S.owed() && !queue.some((q) => q.calm) && quiet() && (S.wait -= real) <= 0) { S.wait = 2; return roll({}); }
    if (!boss && !S.soon && !S.owed() && S.due() && !queue.some((q) => q.calm) && !G.foes.fight && P.grounded && P.state === "ground" && !P.ride && !P.act?.clip.dance && (S.wait -= real) <= 0 && !visit(S.due())) S.wait = 1;
    if ((S.clock += real) > 30 && !G.foes.fight && !boss && P.grounded) { S.clock = 0; S.save(); }
  };

  // ---- Saves ----
  // A save that can't be read, or that would put him nowhere, is passed over for the one kept from a while before
  const sane = (d) => d && Array.isArray(d.doors) && d.doors.every((q) => ["open", "sealed", "dormant"].includes(q)) && Array.isArray(d.spot) && d.spot.length > 2 && d.spot.every(Number.isFinite) && Number.isFinite(d.lv) && d.lv >= 1 && d.lv <= G.LEVELS && ["hidden", "open", "sealed"].includes(d.final), read = (k) => { try { const d = JSON.parse(localStorage.getItem(k) || "null"); return sane(d) ? d : null; } catch { return null; } }, SPARE = KEY + "-spare"; let spared = 0;
  S.saved = () => { const d = read(KEY); if (d) return d; let there = null; try { there = localStorage.getItem(KEY); } catch {} return there ? read(SPARE) : null; };
  const spare = () => { if (Date.now() - spared < 120000) return; const d = read(KEY); if (d) { spared = Date.now(); localStorage.setItem(SPARE, JSON.stringify(d)); } };
  // Everything a save holds. In a scene, he's put back where he was before it
  S.data = () => { const o = G.space.outside, d = G.space.door, q = G.scenes.on?.spot; return { doors: G.DOORS.map((x) => x.state), found: G.DOORS.map((x) => (x.found ? 1 : 0)), final: S.final, visits: S.visits, spot: q ? q.slice(0, 3) : o ? [P.pos.x, P.pos.y, P.pos.z] : [d.x, d.y + 0.8, d.z + 3.2], yaw: q ? q[3] : P.yaw, lv: P.lv, exp: P.exp, sent: P.sent, time: q ? q[4] : W.time, combos: G.combos.saved(), lit: G.courses.saved(), towns: G.towns.saved(), stones: G.stones.saved(), met: G.drama.saved(), gifts: G.gifts.saved(), rings: G.rings.saved(), trials: G.trials.saved(), tales: G.tales.saved(), still: structuredClone(G.rifts.still), mark: S.mark && [S.mark.x, S.mark.z], secs: U.round(S.secs), tale: { ...S.tale } }; };
  S.save = () => { if (G.space.door?.practice) return; try { spare(); localStorage.setItem(KEY, JSON.stringify(S.data())); G.hud.saved?.(); } catch { G.hud.toast("Couldn't save", "This browser won't let the page keep anything"); } };
  const reset = (S.reset = () => { queue = []; S.soon = null; notes = []; S.opened = -99; G.feel?.reset(); G.scenes?.stop(); if (boss) G.foes.remove(boss); boss = null; S.clock = 0; S.wait = 8; feast = null; S.held = false; S.reached = false; G.audio.hush(); G.foes.clear(); if (G.space !== W.space) G.setSpace(W.space); else { G.clearShots(); F.clear(); } G.life.reset(); G.blight.reset(); G.towns.stop(); G.trials.stop(); G.tales.stop(); G.rifts.reset(); P.heat = P.rage = 0; G.drama.reset(); G.cam.scene = null; G.stop = G.slowT = 0; });
  const level = (lv, exp = 0) => { P.lv = lv; P.exp = exp; P.max = P.hp = G.maxHp(lv); };
  S.fresh = () => { reset(); G.courses.reset(); G.towns.reset(); G.stones.reset(); for (const d of G.DOORS) { d.state = d.wave ? "dormant" : "open"; d.found = d.loud; } G.blight.told = false; S.final = "hidden"; S.visits = 0; S.mark = null; S.secs = 0; S.tale = none(); S.losses = 0; W.time = 0.2; P.sent = 0; G.rings.load(); G.trials.load(); G.tales.load(); G.combos.load(); G.gifts.load(); level(1); W.refresh(); W.settle(); P.put(G.START.x, W.ground(G.START.x, G.START.z) + 0.05, G.START.z, 0.35); G.mode = "play"; G.hud.card("Shadow Doors", "Something came through in the night", "Find the way it got in, and shut it."); S.save(); };
  S.load = () => { const d = S.saved(); d ? S.restore(d) : S.fresh(); };
  S.restore = (d) => { reset(); G.rifts.keep(d.still); G.courses.reset(d.lit); G.towns.reset(d.towns); G.stones.reset(d.stones); G.DOORS.forEach((x, i) => { x.state = d.doors[i] || "open"; x.found = d.found ? !!d.found[i] : true; }); /* Older games had every door open and on the map, and stay that way */ S.final = d.final === "open" && S.sealed() < G.DOORS.length ? "hidden" : d.final; /* There used to be twelve */ if (S.final !== "open") G.rifts.still.gates = []; G.drama.reset(d.met); { const n = S.sealed(); S.visits = d.visits ?? (n >= 13 ? 3 : n >= 9 ? 2 : n >= 5 ? 1 : 0); } S.mark = d.mark ? { x: d.mark[0], z: d.mark[1], mark: true } : null; S.secs = d.secs || 0; S.tale = { ...none(), ...d.tale }; S.losses = 0; W.time = Number.isFinite(d.time) ? d.time : 0.2; P.sent = U.max(0, +d.sent || 0); G.rings.load(d.rings); G.trials.load(d.trials); G.tales.load(d.tales); G.combos.load(d.combos); level(d.lv, d.exp); if (d.gifts) G.gifts.load(d.gifts); else G.gifts.old(); W.refresh(); W.settle(); if (S.owed()) S.wait = 1.2; S.opened = S.secs; P.put(d.spot[0], U.max(d.spot[1], W.ground(d.spot[0], d.spot[2])) + 0.05, d.spot[2], d.yaw); G.mode = "play"; G.input.eat(); };
  S.practice = () => { reset(); G.combos.load(S.saved()?.combos); level(5); G.mode = "play"; G.temple.enter(G.PRACTICE); };
  // Clear, level ground near an old ring, but far enough out that its rift stays shut
  const beside = (v) => { const y = W.ground(v.x, v.z); let best = null, bd = 1e9; for (let a = 0.8; a < 7; a += 0.4) for (const l of [14, 18]) { const x = v.x + U.cos(a) * l, z = v.z + U.sin(a) * l, h = W.ground(x, z), s = U.abs(h - y) + (h < 1 ? 50 : 0) + (W.space.near(x, z, 1.5).some((b) => b.solid) ? 20 : 0); if (s < bd) { bd = s; best = { x, z }; } } return best; };
  // You keep your level, and start again close to where you fell
  S.retry = () => { P.hp = P.max; S.wait = S.due() ? 5 : 12; S.held = false; const d = G.space.door; G.mode = "play"; queue = queue.filter((q) => q.calm); /* A scene that's still to come isn't lost */ if (d) { P.state = "ground"; if (boss) { G.foes.remove(boss); boss = null; } G.temple.enter(d); if (d.final && S.reached) G.temple.last(); return; } const last = S.final === "open" && G.flat(G.LAST, P.pos) < 60; if (boss) { G.foes.remove(boss); boss = null; } G.rifts.drop(); G.foes.clear(); G.clearShots(); F.clear(); G.cam.scene = null; const spots = [G.START, ...G.RUINS.map(beside), ...G.TOWNS.filter((t) => G.towns.awake(t) && t.seen).map((t) => ({ x: t.x, z: t.z + 4.5 })), ...G.DOORS.filter((x) => x.state === "sealed").map((x) => ({ x: x.x, z: x.z + 6 }))], s = last ? { x: G.FINAL.x, z: G.FINAL.z + 27 } : spots.sort((a, b) => G.flat(a, P.pos) - G.flat(b, P.pos))[0]; P.put(s.x, W.space.top(s.x, s.z) + 0.05, s.z, 0); };
})();
