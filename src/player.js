// Rowan: running, jumping, the staff, and the camera that follows. Which animation goes with which hit is in moves.js.
"use strict";
(() => {
  const T = THREE, I = G.input, U = Math, A = G.anim, M = G.moves, AT = A.AT, g = G.geo;
  const P = (G.player = { pos: G.v3(G.START.x, 0, G.START.z), vel: G.v3(), r: 0.34, h: 1.65, step: 0.5, yaw: 0, state: "ground", grounded: true, lv: 1, exp: 0, hp: 100, max: 100, safe: 0, act: null, combo: 0, comboT: 0, sent: 0, chain: 0, chainT: 0, rush: 0, heat: 0, rage: 0, counter: 0, gap: 0, held: 0, hang: 0, airHits: 0 });
  // Fall further than two jumps go and Rowan rolls out of it
  const ROLL = 3.7, GRAVITY = 27, SPEED = 10.4, SPRINT = 6.6, JUMP = 10.4, TIP = 1.04;
  // Combos grow with your level
  P.len = () => 3 + (P.lv >= 4) + (P.lv >= 8); P.airLen = () => 2 + (P.lv >= 3) + (P.lv >= 7);
  const can = G.combos.can;

  // ---- Looks ----
  const LOOK = G.looks.rowan, GOLD = 0xd9a441, R = (P.rig = G.rig(LOOK));
  G.actors.add(R.root); R.root.rotation.order = "YXZ";
  const staff = (R.weapon = new T.Group()); { const S = G.surf, wood = S(0x7a4a28, "leather", 0x4e2d18, (x, y) => 0.5 + U.sin(y * 34 + x * 60) * 0.5), brass = S(0xd9a441, "metal"), wrap = S(0x5d3b26, "leather"), l = [[g.loft("staff", [[-0.73, 0.02], [-0.6, 0.026], [-0.2, 0.028], [0.3, 0.027], [0.7, 0.025], [0.88, 0.021]], 14), wood], [g.loft("cap1", [[0.76, 0.028], [0.78, 0.038], [0.86, 0.034], [0.9, 0.042], [0.93, 0.03]], 16), brass], [g.loft("cap2", [[-0.79, 0.024], [-0.77, 0.04], [-0.66, 0.034], [-0.63, 0.04], [-0.61, 0.028]], 16), brass]]; for (let i = 0; i < 9; i++) { l.push([g.ring(0.029, 0.007, 14), wrap, 0, -0.02 - i * 0.026, 0, 1.45], [g.ring(0.029, 0.007, 14), wrap, 0, -0.36 - i * 0.02, 0, 1.45]); } for (const y of [0.24, 0.03, -0.27, -0.56]) l.push([g.ring(0.03, 0.008, 16), brass, 0, y, 0, 1.57]); for (let i = 0; i < 4; i++) { const a = i * 1.571; l.push([g.tube([[U.cos(a) * 0.03, 0.9, U.sin(a) * 0.03], [U.cos(a + 0.5) * 0.085, 0.97, U.sin(a + 0.5) * 0.085], [U.cos(a + 1) * 0.07, 1.06, U.sin(a + 1) * 0.07], [U.cos(a + 1.4) * 0.02, 1.13, U.sin(a + 1.4) * 0.02]], [0.013, 0.012, 0.009, 0.002], { n: 10 }), brass]); } const m = new T.Mesh(G.merge(l, true), A.skin(0xcfe6ff, 0.25)); m.castShadow = m.receiveShadow = true; staff.add(m); }
  const gem = G.mesh(g.ico(0.055, 0), new T.MeshBasicMaterial({ color: 0x7ff7ff }), 0, 1, 0, staff); R.torso = R.j.torso; R.j.torso.add(staff);
  const trail = A.trail(0x4fe8ff), boot = A.trail(0xffc65a, 40); G.actors.add(trail.mesh, boot.mesh); const tails = [A.ribbon(0xd98a22, 9, 0.1, 0.06), A.ribbon(0xb96c18, 7, 0.1, 0.05)]; for (const t of tails) G.actors.add(t.mesh);
  const shade = new T.Mesh(new T.CircleGeometry(0.42, 20), new T.MeshBasicMaterial({ color: 0x0a0614, transparent: true, opacity: 0.35, depthWrite: false })); shade.rotation.x = -U.PI / 2; G.actors.add(shade);

  // After-images: a copy of the body, left behind for a moment
  const ghosts = [...Array(6)].map(() => { const r = G.rig({ ...LOOK, size: LOOK.size }), m = new T.MeshBasicMaterial({ color: 0x4fe8ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }); r.root.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); r.root.rotation.order = "YXZ"; r.root.visible = false; G.actors.add(r.root); return { r, m, t: 0 }; }); let ghostN = 0, ghostT = 0;
  const ghost = (color = 0x4fe8ff) => { const q = ghosts[ghostN++ % ghosts.length]; q.r.lift = R.lift; q.r.apply(R.now); q.r.root.position.copy(R.root.position); q.r.root.rotation.copy(R.root.rotation); q.r.root.scale.copy(R.root.scale); q.m.color.set(color); q.t = 1; q.r.root.visible = true; };

  // ---- Storm: hits fill it, RT lets it go ----
  P.warm = (n) => { if (P.rage > 0) return; const was = P.heat; P.heat = U.min(100, P.heat + n); if (was < 100 && P.heat >= 100) { G.audio.play("full"); G.fx.ring(P.mid(), 2.2, 0xffc23d, 0.4); } };
  const shock = (at, r, dmg, skip) => { G.fx.ring(G.v3(at.x, P.pos.y + 0.15, at.z), r + 0.8, 0xffd257, 0.42, true); G.world.blast(at, r + 1); for (const e of [...G.space.enemies]) { if (e.gone || skip?.has(e) || G.flat(e.pos, at) > r + e.r || U.abs(e.pos.y - P.pos.y) > 3) continue; const d = G.v3(e.pos.x - at.x, 0, e.pos.z - at.z); if (d.lengthSq() < 0.01) d.z = 1; G.foes.hit(e, { dmg: dmg * G.power(P.lv), from: "back", dir: d.normalize(), knock: 8, lift: 5.5, heavy: true, air: false }); } };
  const storm = () => { P.heat = 0; P.rage = 9; P.safe = U.max(P.safe, 0.7); start("storm", M.storm[0], { fade: 0.05 }); G.audio.play("storm"); G.hud.say("Storm", "gold"); I.rumble(1, 1, 380); G.slowT = 0.25; C.punch = 1.6; G.fx.shake = 0.6; G.fx.puff(P.mid(), { n: 60, color: [0xffd257, 0xffffff, 0xff9a2e], speed: 11, up: 2, size: 0.34, life: 0.7 }); G.fx.ring(P.mid(), 6, 0xffc23d, 0.5); G.fx.crack(P.pos, 3.4, 0xffb43d); shock(P.pos, 6, 16); };

  // ---- Health and EXP ----
  P.mid = () => G.v3(P.pos.x, P.pos.y + 0.95, P.pos.z);
  P.heal = (n) => { P.hp = U.min(P.max, P.hp + n); };
  P.learn = (n) => {
    if (P.lv >= G.LEVELS || G.space.door?.tutorial) return; P.exp += n; let up = false; while (P.lv < G.LEVELS && P.exp >= G.need(P.lv)) { P.exp -= G.need(P.lv); P.lv++; up = true; } if (P.lv >= G.LEVELS) P.exp = 0; if (!up) return;
    P.max = G.maxHp(P.lv); P.hp = P.max; G.audio.play("level"); G.hud.level(P.lv); { const n = G.combos.open(); if (n) G.hud.toast(n === 1 ? "A combo to find" : `${n} combos to find`, "Menu, then Combos, has the hints"); } G.fx.ring(P.mid(), 4.5, 0xffd98a, 0.6); G.fx.puff(P.mid(), { n: 40, color: [0xffd98a, 0x7ff7ff], speed: 7, up: 3, size: 0.3, life: 0.9 }); I.rumble(0.5, 0.8, 300);
  };
  // A dodge at the last moment: the shades slow to a crawl, and X puts you behind one
  const perfect = () => { P.act.perfect = true; P.counter = 1.5; G.slowFoe = 1.35; P.safe = U.max(P.safe, 0.5); P.warm(14); G.audio.play("perfect"); I.rumble(0.2, 0.9, 160); G.fx.ring(P.mid(), 3.4, 0x7ff7ff, 0.4); G.stop = 0.05; ghost(0x7ff7ff); if (!P.told) { P.told = true; G.hud.say("Perfect dodge"); } };
  P.hurt = (n, from, push = 7, up = 3) => {
    if (P.act?.kind === "dodge" && P.act.t < 0.32 && G.mode === "play") { if (!P.act.perfect && G.slowFoe < -1.2) perfect(); return false; } if (G.slowFoe > 0 && P.counter > 0) return false;
    if (P.ride || P.safe > 0 || P.state === "dead" || P.state === "seal" || G.mode !== "play") return false; if (!G.settings.god) P.hp -= n * (G.settings.relaxed ? G.hurts.relaxed : G.hurts.normal); if (G.space.door?.tutorial) P.hp = U.max(P.hp, P.max * 0.35);
    P.safe = 0.9; P.calm = 4; P.combo = P.chain = P.rush = 0; P.warm(6); G.audio.play("hurt"); I.rumble(0.9, 0.6, 220); G.fx.shake = U.max(G.fx.shake, 0.55); G.hud.flash = 1; G.stop = U.max(G.stop, 0.07); G.fx.burst(P.mid(), 0xff5a5a, 1.1); R.sq = -0.2;
    const d = G.v3(P.pos.x - from.x, 0, P.pos.z - from.z); if (d.lengthSq() < 0.01) d.z = 1; d.normalize(); P.vel.set(d.x * push, up, d.z * push); P.yaw = U.atan2(d.x, d.z); start("hurt", hurts()); buf.x = buf.y = buf.b = buf.a = 0;
    if (P.hp <= 0) { P.hp = 0; P.state = "dead"; P.act = null; R.cut(0.15); G.over(); } return true;
  };
  // Beaten in the air: come down
  P.drop = (dt) => { if (P.pos.y < G.space.killY - 4) return; const sea = G.space.water(P.pos.x, P.pos.z, P.pos.y); P.ride = null; P.vel.x = G.damp(P.vel.x, 0, 3, dt); P.vel.z = G.damp(P.vel.z, 0, 3, dt); P.vel.y = sea !== null && P.pos.y < sea - 0.6 ? G.damp(P.vel.y, 0, 8, dt) : P.vel.y - GRAVITY * dt; G.move(P, dt); };
  P.put = (x, y, z, yaw = 0) => { P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.yaw = C.yaw = yaw; C.pitch = -0.24; P.state = "ground"; P.grounded = true; P.act = null; P.rush = P.counter = P.airHits = P.gap = 0; P.airDone = P.dove = P.sprint = P.dashed = false; P.jumped = P.hops = 0; P.peak = y; P.landT = 9; P.ride = P.lip = null; P.skip = 0; P.rested?.(); G.slowFoe = -9; C.snap = true; P.safe = 1; for (const t of tails) t.reset(); trail.clear(); boot.clear(); R.cut(0); };

  // ---- Starting a move ----
  const buf = { x: 0, y: 0, b: 0, a: 0 }, pools = {}; for (const k of ["light", "finish", "spin", "dash", "air", "slam", "send", "launch", "crowd", "airEnd", "dive", "counter", "skid", "plunge", "rising", "behind", "between", "big", "whirl", "crescent", "comet"]) pools[k] = G.shuffle(M[k], k === "light" ? 6 : k === "air" ? 4 : 2); pools.rush = pools.counter; pools.small = G.shuffle(M.light.filter((c) => ["chop", "sweep", "kick", "thrust", "uppercut", "butt"].includes(c.name)), 3); pools.wide = G.shuffle(M.finish.filter((c) => c.arc === -1), 1); const hurts = G.shuffle(M.hurt, 1), idles = G.shuffle(M.idle, 2), flips = G.shuffle(M.flip, 1), lands = G.shuffle(M.land, 1), triples = G.shuffle(M.triple, 1), tumbles = G.shuffle(M.tumble, 1), slamEnds = G.shuffle(M.slamEnd, 1), wins = G.shuffle(M.win, 1), rolls = { ahead: G.shuffle(M.dodge.ahead, 1), side: G.shuffle(M.dodge.side, 1), back: G.shuffle(M.dodge.back, 1) };
  P.buf = buf; let side = false, idleT = 0;
  const start = (kind, clip, o = {}) => { P.act = { kind, clip, t: 0, hits: 0, ...o }; R.cut(o.fade ?? 0.05); idleT = 0; return P.act; };
  const forward = () => G.v3(-U.sin(P.yaw), 0, -U.cos(P.yaw)), face = (p) => U.atan2(-(p.x - P.pos.x), -(p.z - P.pos.z));
  // Who you mean: whoever is closest, leaning toward where the stick points
  const aimFor = (range, high = 3.2) => { let best = null, bd = 1e9; const push = U.hypot(I.move.x, I.move.y) > 0.3, w = push ? P.want : P.yaw; for (const e of G.space.enemies) { const d = G.flat(e.pos, P.pos) - e.r, dy = e.pos.y - P.pos.y; if (e.gone || e.talk || d > range || dy > high || dy < (P.grounded ? (high > 4 ? -7 : -2.5) : -80)) continue; const off = U.abs(G.wrap(face(e.pos) - w)), s = d + (P.grounded ? 0 : U.max(0, U.abs(dy) - 3) * 0.5) + off * (push ? 2.6 : 1.1) - (e.state === "daze" ? 0.8 : 0); if (push && off > 2 && d > 1.2) continue; if (s < bd) { bd = s; best = e; } } return best; };
  P.aimFor = aimFor;
  // Nobody in reach: then whoever's nearest, however far up or down. One press always throws you at someone
  const distant = () => { let best = null, bd = 1e9; const air = !P.grounded; for (const e of G.space.enemies) { const d = G.flat(e.pos, P.pos), dy = e.pos.y - P.pos.y; if (e.gone || e.talk || d > (air ? 60 : 26) || (!air && U.abs(dy) > 8)) continue; const s = U.hypot(d, dy); if (s < bd) { bd = s; best = e; } } return best; }; P.distant = distant;
  // With no shade in reach, an attack goes for a crystal instead. It has to be roughly where you're pushing or facing, with nothing in the way
  const thing = (range = 5.5) => { let best = null, bd = 1e9; const push = U.hypot(I.move.x, I.move.y) > 0.3, w = push ? P.want : P.yaw; for (const t of G.space.targets) { if (!t.onStaff) continue; const d = G.flat(t.pos, P.pos), dy = t.pos.y - P.pos.y; if (d > range || dy > 2.4 || dy < (P.grounded ? -1.2 : -5)) continue; const off = U.abs(G.wrap(face(t.pos) - w)); if (off > (d < 1.8 ? 3.2 : push ? 1.25 : d < 3.2 ? 2.3 : 1.5)) continue; const s = d + off * 1.8; if (s < bd && !G.cast(P.mid(), t.pos)) { bd = s; best = t; } } return best && { thing: best, pos: G.v3(best.pos.x, best.pos.y - 0.6, best.pos.z), r: best.r || 0.5, h: 1, grounded: true, state: "", get gone() { return !G.space.targets.includes(best); } }; };
  P.thing = thing;
  // The one on the ground below, when nobody's up here with you
  const under = () => { const e = aimFor(8, 6); if (!e || P.pos.y - e.pos.y < 0.75 || (!e.grounded && e.pos.y > P.pos.y - 1.4)) return null; return e.grounded || e.state !== "fly" ? e : null; };
  const RANGE = { light: 6.5, finish: 7, send: 8, dash: 10, air: 8, airEnd: 8, dive: 14, counter: 15, launch: 6.5, crowd: 5, plunge: 8, rising: 7, behind: 4, between: 3.4, big: 6.5, small: 6.5, spin: 4.6, slam: 4.6, whirl: 5, crescent: 13, comet: 14, rush: 14 };
  // What X does depends on where you are and what came before. kind is "light" for a tap, "hold" for a hold and "spin" for A.
  const still0 = (k) => ["spin", "slam", "crowd", "whirl", "crescent", "comet"].includes(k);
  const attack = (kind) => {
    const air = !P.grounded, speed = U.hypot(P.vel.x, P.vel.z); let k = kind;
    if (kind === "light") {
      const near = aimFor(6);
      if (P.counter > 0 && can("counter") && aimFor(RANGE.counter)) k = "counter";
      else if (air && under()) k = "plunge";
      else if (air) k = P.jumped > 1 && !P.dove && !P.airHits && can("dive") ? "dive" : P.airHits >= P.airLen() ? "airEnd" : "air";
      else if (near?.state === "daze" || (near && !near.boss && !near.shield && P.combo > 0 && near.hp < 24 * G.power(P.lv) && G.flat(near.pos, P.pos) < 3 + near.r && near.pos.y - P.pos.y < 1.3 && U.random() < 0.6)) k = "send"; // One more would do it, so make it a good one
      else if ((P.act?.kind === "dodge" || (speed > 8.4 && P.combo === 0)) && (near ? G.flat(near.pos, P.pos) - near.r > 1.7 : true)) k = "dash";
      else if (P.combo >= 2 && P.gap > 0.34 && can("crowd") && (aimFor(3.8) || !distant())) k = "crowd";
      else if (P.combo >= P.len()) { k = "finish"; const many = G.space.enemies.filter((e) => !e.gone && G.flat(e.pos, P.pos) < 3.8 + e.r).length, r = U.random(); if (many > 2 && r < 0.4 && can("crowd")) k = "crowd"; else if (near && !near.tough && r > 0.62 && can("launch")) k = "launch"; }
      // Whatever's close by joins in: walls to run up, poles to swing on, things to bat, and far-off shades to leap at
      if (!air && P.env <= 0 && (k === "light" || k === "finish" || k === "crowd" || k === "dash")) { const q = G.scenery.pick(k === "dash" || !P.combo); if (q) return stunt(q); }
    } else if (kind === "hold") { k = air ? can("smash") && "airEnd" : P.rollT > 0 && can("rush") && aimFor(RANGE.rush) ? "rush" : P.fastT > 0 && can("comet") ? "comet" : P.combo >= 3 && can("crescent") ? "crescent" : can("launch") && "launch"; if (!k) return; if (k === "rush") P.steps = 4; }
    else if (kind === "rush") k = "rush"; else if (air) k = "slam"; else if (P.combo >= 2 && can("whirl")) k = "whirl";
    // Where it is decides which move: overhead, behind you, one each side, very big or very small
    if (k === "light" || k === "finish") { const l = G.space.enemies.filter((e) => !e.gone && G.flat(e.pos, P.pos) < 3.4 + e.r), n = aimFor(RANGE.light, 5), over = G.space.enemies.find((e) => !e.gone && !e.grounded && e.pos.y > P.pos.y + 1.3 && G.flat(e.pos, P.pos) < 5), turned = n && U.abs(G.wrap(face(n.pos) - P.yaw)); if (over) k = "rising"; else if (k === "light" && n) { if (turned > 2.2 && G.flat(n.pos, P.pos) < 3.2 + n.r) k = "behind"; else if (l.length > 1 && U.random() < 0.7 && l.some((e) => U.abs(G.wrap(face(e.pos) - face(n.pos))) > 2.3)) k = "between"; else if (n.h > 2.4 && U.random() < 0.6) k = "big"; else if (n.h < 1.2 && U.random() < 0.6) k = "small"; } }
    // With no one close, the air combo doesn't run out: every press is another leap toward them
    const lone = air && (k === "air" || k === "airEnd") && kind === "light" && !aimFor(RANGE.air, 6) && distant(); if (lone) { k = "air"; P.airDone = false; } if ((k === "air" || k === "airEnd") && P.airDone) return;
    const wide = k === "finish" && G.space.enemies.filter((e) => !e.gone && G.flat(e.pos, P.pos) < 3.6 + e.r).length > 2;
    let clip = pools[wide ? "wide" : k](); side = !side; if (side && k !== "slam") clip = clip.flip; const to = k === "rush" && P.nextFoe && !P.nextFoe.gone ? P.nextFoe : k === "plunge" ? under() : aimFor(RANGE[k], air || k === "rising" ? 6 : k === "counter" ? 6 : 3.2) || (still0(k) ? null : thing(U.min(RANGE[k], air ? 6.5 : 5.5)) || distant()); const yaw0 = P.yaw; if (to) P.yaw = face(to.pos); else if (I.move.x || I.move.y) P.yaw = P.want; if (k === "behind") R.now[AT.yaw] = G.wrap(R.now[AT.yaw] + yaw0 - P.yaw);
    if (k === "counter" || k === "rush") behind(to);
    const rate = P.rage > 0 ? 1.28 : 1, a = start("attack", clip, { name: k, to, rate, fade: k === "light" ? 0.045 : 0.06 }), f = forward();
    // Close the gap just far enough for it to land, through the air too
    const gap = to ? U.max(0, G.flat(to.pos, P.pos) - to.r - (clip.reach || 2) * 0.52) : 0, far = clip.far || (k === "finish" ? 4.8 : 4.2), still = k === "spin" || k === "slam" || k === "crowd" || k === "whirl" || k === "crescent", drop = air && to && !to.thing ? P.pos.y - to.pos.y : 0, go = to ? U.min(gap, to.thing || aimFor(RANGE[k], 6) === to ? far : air ? 14 : 8.5) : k === "dash" ? 5 : k === "dive" ? 6 : k === "launch" ? 0 : 0.9, time = lone ? U.max(0.2, (clip.hit?.[0] || 0.4) * clip.dur) : (clip.hit?.[0] || 0.4) * clip.dur; a.push = still ? 0 : U.min(46, (go / time) * rate); a.f = f; a.pushT = time; if (k === "comet") { a.push = 36; a.got = new Set(); P.safe = U.max(P.safe, 0.6); G.audio.play("burst"); C.punch = -1; } if (k === "rush") { a.push = 0; P.safe = U.max(P.safe, 0.5); } if (k === "crescent") a.onHit = () => G.fx.crescent(P.pos, f, clip.mirrored, 20 * G.power(P.lv));
    if (k === "slam") a.meteor = P.jumped > 1 && can("meteor");
    // Found one? Only the ones done on purpose count
    { const id = { finish: "staff", airEnd: kind === "hold" ? "smash" : "air", launch: kind === "hold" ? "launch" : "", crowd: P.gap > 0.34 ? "crowd" : "", slam: a.meteor ? "meteor" : "slam" }[k] ?? k; if (id !== "air" || k === "airEnd" || P.airHits) G.combos.did(id); }
    a.slide = !air && U.hypot(P.vel.x, P.vel.z) > 9 && !still; if (k === "rising") { P.grounded = false; P.jumped = 1; P.airHits = 0; P.airDone = P.dove = false; P.coyote = 0; P.leapPose = null; a.rise = to ? G.clamp((to.pos.y - 0.15 - P.pos.y) / time, 5, 22) : 11; }
    if (k === "plunge") { a.rise = -G.clamp((P.pos.y - to.pos.y) / time, 9, 34); P.safe = U.max(P.safe, 0.3); if (drop / 34 > time) { a.fall = 2.4; a.rise = -40; } } else if (air && k !== "slam") { P.airTime = 0; a.rise = to ? G.clamp(((to.pos.y + (to.grounded ? 0.85 : 0.05) - P.pos.y) / time) * rate, -26, 20) : k === "dive" ? -3 : 1.5; }
    if (["light", "behind", "between", "big", "small"].includes(k)) { P.combo++; P.comboT = 1.25; } else if (k === "dash" || k === "counter" || k === "plunge" || k === "rush") { P.combo = 1; P.comboT = 1.25; } else if (k !== "spin") P.combo = 0;
    P.gap = 0; if (k === "air" && !lone) P.airHits++; if (k === "airEnd") P.airDone = true; if (k === "dive") P.dove = true; if (k === "counter" || k === "rush") P.counter = 0; if (kind === "hold") P.rollT = P.fastT = 0; if (k === "slam") { P.vel.set(0, 5, 0); P.safe = U.max(P.safe, 0.1); }
    if (clip.foot) boot.clear(); else trail.clear(); trail.color.set(P.rage > 0 ? 0xffb020 : clip.heavy ? 0xffb43d : k === "slam" ? 0xb48bff : [0x4fe8ff, 0x62f0c8, 0x7fc4ff][P.combo % 3]); P.calm = 3; P.rush = 0;
  };
  const stunt = (q) => { G.combos.did(q.name); const a = start("attack", q.clip, { rate: P.rage > 0 ? 1.2 : 1, fade: 0.05, push: 0, f: forward(), pushT: 0, ...q }); P.env = q.name === "leap" ? 1.6 : G.rand(2.4, 4); P.combo = 0; P.gap = 0; P.comboT = 1.25; P.calm = 3; P.rush = 0; P.safe = U.max(P.safe, q.clip.dur * 0.75); if (q.to) P.yaw = q.face ? q.face(0) : face(q.to.pos); (q.clip.foot ? boot : trail).clear(); trail.color.set(P.rage > 0 ? 0xffb020 : 0xffb43d); return a; };
  // Appear on the far side of it, if there's floor to stand on and nothing in the way
  const behind = (e) => { const d = G.v3(e.pos.x - P.pos.x, 0, e.pos.z - P.pos.z).normalize(), q = e.pos.clone().addScaledVector(d, e.r + 1.5); q.y = G.foes.floorAt(q.x, q.z, e.pos.y + 0.5); ghost(0x7ff7ff); G.fx.puff(P.mid(), { n: 14, color: [0x7ff7ff, 0xffffff], speed: 4, size: 0.3, life: 0.35 }); if (U.abs(q.y - e.pos.y) < 1.2 && !G.cast(e.pos.clone().setY(e.pos.y + 0.8), q.clone().setY(q.y + 0.8))) { P.pos.copy(q); P.grounded = true; P.vel.set(0, 0, 0); x0.copy(q); } P.yaw = face(e.pos); G.audio.play("blink"); G.fx.puff(P.mid(), { n: 14, color: [0x7ff7ff, 0xffffff], speed: 4, size: 0.3, life: 0.35 }); };
  const dodge = () => {
    if (!P.grounded && P.dashed) return;
    // Was something about to land?
    const close = !(G.slowFoe > -1.2) && (G.space.enemies.some((e) => { if (!e.act || e.far) return false; const c = e.act.clip, t = (c.wind - e.act.t / e.act.dur) * e.act.dur; return t > -0.03 && t < 0.27 && G.flat(e.pos, P.pos) < (c.area || (c.reach || 0) + e.r) + (c.lunge ? 2.2 : 0.8); }) || G.shots.some((s) => !s.mine && s.pos.distanceTo(P.mid()) < 4)); const push = U.hypot(I.move.x, I.move.y) > 0.25, near = aimFor(9), dir = push ? P.want : near ? P.yaw + U.PI : P.yaw; let kind = "ahead", flip = false;
    if (near) { const w = face(near.pos), rel = G.wrap(dir - w); if (U.abs(rel) > 2.3) { kind = "back"; P.yaw = w; } else if (U.abs(rel) > 0.75) { kind = "side"; P.yaw = w; flip = rel > 0; } else P.yaw = dir; } else P.yaw = dir;
    const c = rolls[kind](); start("dodge", flip ? c.flip : c, { dir, fade: 0.04 }); P.safe = U.max(P.safe, 0.3); P.combo = 0; P.rollT = 0.9; ghostT = 0; G.audio.play("dodge"); I.rumble(0, 0.3, 60); if (close) perfect(); if (!P.grounded) { P.dashed = true; P.vel.y = 3; } G.fx.puff(P.pos, { n: 8, color: 0xd9cdb0, dark: 0.5, speed: 3, size: 0.3, life: 0.4 });
  };
  // Jump again just as you land, on the run, and each jump goes higher. The third is a big one. Using the jump in the air starts the count again
  const HOPS = [1, 1.12, 1.4];
  const jump = () => { const air = !(P.grounded || P.coyote > 0); if (air) P.airDone = false; if (air && (P.jumped > 1 || P.vel.y > JUMP)) return; const run = !air && P.grounded && P.landT < 0.2 && U.hypot(P.vel.x, P.vel.z) > 5; P.hops = air ? 0 : run ? ((P.hops || 0) % 3) + 1 : 1; const third = P.hops === 3; P.jumped = air ? 2 : 1; P.vel.y = JUMP * (air ? 0.92 : HOPS[P.hops - 1]); P.grounded = false; P.coyote = 0; P.state = "air"; P.holdY = true; P.leap = G.pick(M.jump); P.leapPose = A.pose({ pl: 0, torso: [-0.12, 0, 0], head: [0.05, 0, 0], wR: 0, wL: 0, d: [0.25, 0.7, 0.65], ...P.leap }, null); R.cut(0.06); R.sq = 0.16; P.act = null; if (air) { const c = flips(); start("flip", U.random() < 0.5 ? c : c.flip, { fade: 0.05 }); } else if (third) { const c = triples(); start("flip", U.random() < 0.5 ? c : c.flip, { fade: 0.05 }); P.tripled = true; G.fx.ring(P.pos.clone().setY(P.pos.y + 0.12), 3, 0xffd98a, 0.35, true); G.fx.puff(P.pos, { n: 22, color: [0xffd98a, 0xffffff], speed: 5, up: 3, size: 0.3, life: 0.5 }); G.audio.play("spring"); I.rumble(0.3, 0.6, 130); } G.audio.play(air ? "spring" : "jump"); G.fx.puff(P.pos, { n: air ? 14 : 7, color: air ? 0x9ff5ff : 0xd9cdb0, dark: air ? 0 : 0.5, speed: air ? 3.5 : 2.5, size: 0.24, life: 0.4 }); };

  // ---- Landing a hit ----
  const strike = (c, i, a) => {
    const f = forward(), area = c.area, at = a.at ? a.at.clone() : P.pos.clone(); if (area && !a.at) at.addScaledVector(f, 1.3); const last = i === c.hit.length - 1, soft = c.soft && !last, heavy = c.heavy && !soft, got = new Set(); let hit = 0, blocked = 0;
    for (const e of [...G.space.enemies]) {
      if (e.gone) continue; const dx = e.pos.x - at.x, dz = e.pos.z - at.z, l = U.hypot(dx, dz), dy = e.pos.y - P.pos.y; if (l > (area || c.reach) + e.r || dy > (c.tall ? 2.6 : 2) || dy + e.h < -0.6) continue; if (!area && l > e.r + 0.55 && (dx * f.x + dz * f.z) / l < c.arc) continue;
      const d = area ? G.v3(dx, 0, dz) : G.v3(e.pos.x - P.pos.x, 0, e.pos.z - P.pos.z); if (d.lengthSq() < 0.01) d.copy(f); d.normalize(); const s = c.mirrored ? 1 : -1; if (c.from === "side") d.add(G.v3(-f.z * s, 0, f.x * s).multiplyScalar(0.35)).normalize();
      if (heavy || c.lift >= 4) G.scenery.steer(e, d);
      const r = G.foes.hit(e, { dmg: (soft ? c.soft : c.dmg) * G.power(P.lv) * G.rand(0.92, 1.08) * (P.rage > 0 ? 1.3 : 1), from: c.from, mirrored: c.mirrored, dir: d, knock: soft ? 0.7 : c.knock, lift: last || heavy ? c.lift || 0 : 0, heavy, send: a.name === "send", air: !P.grounded, spike: c.spike && last, pop: a.name === "launch" });
      if (r === "block") blocked++; else if (r) { hit++; got.add(e); const p = G.v3(e.pos.x - d.x * e.r * 0.8, U.max(e.pos.y + 0.3, U.min(e.pos.y + e.h * 0.85, P.pos.y + 1)), e.pos.z - d.z * e.r * 0.8); G.fx.burst(p, heavy ? 0xffb43d : P.rage > 0 ? 0xffd257 : 0x8ff5ff, heavy ? 2.1 : 1.25, d); if (heavy) G.fx.slash(p, d, 0xffe2a0, 2.6); }
    }
    for (const t of [...G.space.targets]) if (t.onStaff && (G.flat(t.pos, P.pos) < U.max(c.reach, area || 0) + 0.5 || t === a.to?.thing && G.flat(t.pos, P.pos) < c.reach + 1.2) && t.pos.y - P.pos.y < 2.6 && t.pos.y - P.pos.y > -1.6) { t.onStaff(); hit ||= 0.5; }
    if (area && !c.calm) quake(at, area, 0xffb43d); else if (c.crack && last && P.grounded) { G.fx.crack(at.addScaledVector(f, 1.2), c.crack, 0xffb43d); G.world.blast(at, c.crack + 1); }
    if (heavy && last && P.rage > 0 && a.name !== "spin") shock(at, 5, 12, got); if (heavy) G.world.blast(at.addScaledVector(f, 1), 3);
    if (hit >= 1) { G.stop = U.max(G.stop, soft ? 0.028 : c.stop); G.fx.shake = U.max(G.fx.shake, heavy ? 0.5 : 0.14); I.rumble(heavy ? 0.9 : 0.35, 0.8, heavy ? 170 : 70); G.audio.play(heavy ? (c.foot ? "bootHeavy" : "crack") : c.sound || "smack", null, P.chain); P.chain += U.ceil(hit); P.chainT = 2.8; P.warm(U.min(3, hit) * (heavy ? 3.4 : 1.8)); if (heavy) C.punch = 1; P.vel.x *= 0.3; P.vel.z *= 0.3; a.push = 0; if (!P.grounded && a.name !== "launch") { if (a.name === "plunge") { if (c.pogo && last) { P.vel.y = 9.5; P.airHits = 0; P.airDone = P.dove = P.dashed = false; P.jumped = 1; P.hang = 0; } } else { P.vel.y = U.max(P.vel.y, a.name === "rising" ? 4 : 2.7); P.hang = 0.4; } } else if (c.pogo && last) { P.vel.y = 9.5; P.grounded = false; P.jumped = 1; P.leapPose = null; } }
    else if (blocked) { G.stop = 0.05; G.audio.play("clang"); I.rumble(0.5, 0.3, 80); P.vel.addScaledVector(f, -5); a.push = 0; }
  };
  const quake = (p, r, color) => { const q = p.clone(); q.y = P.pos.y + 0.08; G.fx.ring(q, r + 0.6, color, 0.35, true); G.fx.puff(q, { n: 22, color: 0xb9a98c, dark: 0.75, speed: 7, size: 0.5, up: 1, life: 0.5 }); G.fx.crack(q, r * 0.95, color); G.world.blast(q, r + 1.5); G.fx.shake = U.max(G.fx.shake, 0.45); G.audio.play("thump"); };
  const reflect = () => { for (const s of G.shots) if (!s.mine && s.pos.distanceTo(P.mid()) < 2.5) { G.foes.bounce(s); G.stop = 0.06; G.fx.burst(s.pos, 0xffffff, 1.6); G.audio.play("reflect"); I.rumble(0.5, 1, 110); P.chain++; P.chainT = 2.8; P.warm(6); } };

  // ---- Every frame ----
  P.update = (dt, real) => {
    if (P.state === "dead") return pose(dt);
    const sp = G.space, m = I.move, mag = U.hypot(m.x, m.y); if (mag > 0.05) P.want = C.yaw + U.atan2(-m.x, -m.y); const wx = mag ? -U.sin(P.want) * mag : 0, wz = mag ? -U.cos(P.want) * mag : 0;
    P.safe -= dt; P.comboT -= dt; if (P.comboT <= 0) P.combo = 0; P.chainT -= dt; if (P.chainT <= 0) P.chain = 0; P.calm = (P.calm || 0) - dt; P.hang -= dt; P.rollT = (P.rollT || 0) - real; P.fastT = P.rush > 0.6 ? 1.1 : (P.fastT || 0) - real; P.env = (P.env || 0) - dt; P.counter -= real; if (P.rage > 0) P.rage -= dt; for (const k in buf) buf[k] -= dt; P.held = I.held.x ? P.held + real : 0;
    // Long chains pay off
    if (P.chain < 2) P.mile = 0; else { const at = [15, 30, 60, 100, 160, 250][P.mile || 0]; if (P.chain >= at) { P.mile = (P.mile || 0) + 1; G.hud.say(["Sharp", "Fierce", "Wild", "Unstoppable", "Legend", "Myth"][P.mile - 1], "gold"); G.audio.play("full"); G.fx.ring(P.mid(), 4 + P.mile, 0xffd257, 0.45, true); G.fx.spill(4 + P.mile * 5, P.mid(), P.mile > 1 ? 1 : 0, 1 + P.mile); I.rumble(0.4, 0.8, 160); } }
    if (P.state === "seal") { P.sealT -= dt; if (P.sealT <= 0) { P.state = "ground"; P.act = null; const f = P.sealDone; P.sealDone = null; f?.(); } return pose(dt); }
    if (I.hit.x) { buf.x = 0.24; P.big = false; } if (I.hit.rt && P.heat >= 100 && !P.ride && P.state !== "swim" && P.act?.kind !== "hurt") { I.hit.rt = false; storm(); } if (I.hit.y) buf.y = 0.14; if (I.hit.b || I.hit.rb) buf.b = 0.2; if (I.hit.rt) buf.a = 0.24; if (I.hit.a) { if (G.prompt) { I.hit.a = false; G.prompt.act(); if (G.mode !== "play" || P.state === "seal") return; } else buf.a = 0.24; }
    // Click the stick: flat out until you let go of it
    P.askT = I.hit.l3 ? 0.3 : (P.askT || 0) - real; if (P.askT > 0 && mag > 0.3 && !P.ride && P.state !== "swim") { P.askT = 0; P.easeT = 0; // Every click is faster than you're going now. The gains shrink, but never to nothing
      const v0 = U.hypot(P.vel.x, P.vel.z), had = P.sprint && P.rush > 0.5 ? U.max(P.top, v0) : v0; P.top = had < 16 ? SPEED + SPRINT : had + U.max(0.6, (44 - had) * 0.22); const kick = G.clamp((P.top - 17) / 20); P.sprint = true; if (P.act?.kind !== "hurt" && P.act?.kind !== "storm" && (P.act?.kind !== "attack" || (P.grounded && P.act.t / P.act.clip.dur > P.act.clip.next))) { if (P.grounded) { P.act = null; R.cut(0.06); } P.yaw = P.want; P.vel.x = -U.sin(P.want) * P.top; P.vel.z = -U.cos(P.want) * P.top; } P.rush = 1; G.audio.play("burst"); I.rumble(0.35 + kick * 0.4, 0.6, 130); C.punch = -0.7 - kick * 0.8; R.sq = -0.12; G.fx.ring(P.pos.clone().setY(P.pos.y + 0.12), 2.6 + kick * 1.6, kick > 0 ? 0xffe08a : 0xbfefff, 0.3, true); G.fx.puff(P.pos, { n: 18, color: 0xd9cdb0, dark: 0.55, speed: 5, up: 1, size: 0.42, life: 0.5 }); }
    if (P.sprint && mag < 0.3 && (P.easeT += real) > 0.12) P.sprint = false; else if (mag >= 0.3) P.easeT = 0;
    P.rested(dt); if (P.ride) { P.rideStep(dt, mag, wx, wz); return pose(dt); }
    const sea = sp.water(P.pos.x, P.pos.z, P.pos.y);

    // What's playing now, and what may cut in
    let a = P.act; if (a) { const was = a.t; a.t += dt * (a.rate || 1);
      // A long way down: hold the strike, and steer, until you're on top of them
      if (a.fall > 0) { a.fall -= dt; const h = a.clip.hit[0] * a.clip.dur, gap = a.to && !a.to.gone ? P.pos.y - a.to.pos.y : 0; if (gap > 2.4 && !P.grounded) { a.t = U.min(a.t, h * 0.9); const d = G.flat(a.to.pos, P.pos), left = U.max(0.08, gap / 40), w = face(a.to.pos); a.f = { x: -U.sin(w), z: -U.cos(w) }; a.push = U.max(0.01, U.min(34, U.max(0, d - a.to.r * 0.5) / left)); a.rise = -40; if (U.random() < 0.7) G.fx.puff(P.mid(), { n: 1, color: [0x8ff5ff, 0xffffff], speed: 1, up: 6, size: 0.3, life: 0.3 }); } else a.fall = 0; } const u = a.t / a.clip.dur, u0 = was / a.clip.dur; if (a.kind === "attack") { const c = a.clip; if (!a.whoosh && u > (c.swing?.[0] ?? 0)) { a.whoosh = true; G.audio.play(c.heavy ? "whoosh" : "swing", null, P.combo); if (a.name === "wall") G.audio.play("wallrun"); } if (c.swing && u > c.swing[0] && u < c.swing[1] + 0.1) reflect(); if (a.name !== "slam") c.hit.forEach((h, i) => { if (u0 < h && u >= h) { strike(c, i, a); a.onHit?.(i); if (a.name === "launch" && !i) { P.vel.set(0, 12.9, 0); P.grounded = false; P.jumped = 1; P.airHits = 0; P.airDone = P.dove = false; P.coyote = 0; P.leapPose = null; G.fx.crack(P.pos, 1.6, 0x8ff5ff); } } }); if (u >= c.next) P.gap += dt; } if (u >= 1) { P.act = a = null; R.cut(0.14); } }
    if (!a) P.gap += dt; const u = a ? a.t / a.clip.dur : 1, k = a?.kind, stuck = k === "hurt" && a.t < 0.26, slam = k === "attack" && a.name === "slam";
    if (P.state !== "swim" && !stuck) {
      if (buf.b > 0 && !slam && !(k === "dodge" && u < 0.7)) { buf.b = 0; dodge(); }
      else if (buf.y > 0 && !slam && !(k === "attack" && u < a.clip.hit[0])) { if (P.grounded || P.coyote > 0 || P.jumped < 2) { buf.y = 0; jump(); } }
      // Held down: up they go, or down
      else if (P.held > 0.23 && !P.big && !slam && k !== "slamEnd" && !(k === "attack" && (u < a.clip.next || a.name === "launch" || a.name === "airEnd")) && !(k === "dodge" && u < 0.45)) { P.big = true; buf.x = 0; attack("hold"); }
      else if ((buf.x > 0 || buf.a > 0) && !slam && !(k === "attack" && u < a.clip.next) && !(k === "dodge" && u < 0.45) && !(k === "slamEnd" && u < a.clip.next)) { const kind = buf.a > buf.x ? "spin" : "light"; buf.x = buf.a = 0; attack(kind); }
      // Hundred steps: on to the next one by itself
      else if (k === "attack" && a.name === "rush" && u >= a.clip.next * 0.82 && P.steps > 0) { P.steps--; const l = G.space.enemies.filter((e) => !e.gone && e !== a.to && G.flat(e.pos, P.pos) < 13 && U.abs(e.pos.y - P.pos.y) < 3); if (l.length || (a.to && !a.to.gone)) { P.yaw = l.length ? face(l.sort((x, y) => G.flat(x.pos, P.pos) - G.flat(y.pos, P.pos))[0].pos) : P.yaw; P.nextFoe = l[0]; attack("rush"); } else P.steps = 0; }
    }
    a = P.act; const kind = a?.kind; if (a && mag > 0.3 && P.grounded && ((kind === "attack" && a.t / a.clip.dur > a.clip.free) || kind === "land" || kind === "idle" || kind === "win" || kind === "skid" || (kind === "storm" && a.t > 0.25) || (kind === "slamEnd" && a.t / a.clip.dur > a.clip.free) || (kind === "hurt" && a.t > 0.3) || (kind === "dodge" && a.t / a.clip.dur > 0.86))) { P.act = null; R.cut(0.1); }
    const busy = P.act;

    if (P.state === "swim") {
      if (sea === null || sp.ground(P.pos.x, P.pos.z) > sea - 0.9) { P.state = "ground"; R.cut(0.15); } else { P.vel.x = G.damp(P.vel.x, wx * 5.6, 5, dt); P.vel.z = G.damp(P.vel.z, wz * 5.6, 5, dt); P.vel.y = (sea - 1.12 + U.sin(G.world.U.uTime.value * 2.4) * 0.05 - P.pos.y) * 5; if (mag) P.yaw = G.dampAng(P.yaw, P.want, 9, dt); G.move(P, dt); P.jumped = 0; P.peak = P.pos.y; if (buf.y > 0) { buf.y = 0; P.pos.y = sea - 0.8; P.jumped = 0; P.coyote = 1; jump(); } }
    } else {
      // Keep running and it becomes a sprint
      const v0 = U.hypot(P.vel.x, P.vel.z), most = P.sprint ? 1 : sp.outside && !G.foes.fight ? 0.38 : 0.12; if (mag > 0.7 && P.grounded && (!busy || busy.kind === "roll") && v0 > 7) P.rush = U.min(most, P.rush + dt * (P.sprint ? 7 : 1.25)); else if (P.grounded) P.rush = U.max(0, P.rush - dt * 3); P.rush = U.min(P.rush, U.max(most, P.rush - dt));
      if (P.grounded && !busy && v0 > 9) { if (mag < 0.15) { start("skid", U.random() < 0.5 ? pools.skid() : pools.skid().flip, { fade: 0.05 }); G.audio.play("skid"); } else if (U.abs(G.wrap(P.want - U.atan2(-P.vel.x, -P.vel.z))) > 2 && P.turnT < 0) { P.turnT = 0.4; P.rush = 0; G.audio.play("skid"); G.fx.puff(P.pos, { n: 12, color: 0xd9cdb0, dark: 0.55, speed: 4, up: 1, size: 0.36, life: 0.45 }); } } P.turnT = (P.turnT ?? 0) - dt;
      if (!P.sprint || P.rush < 0.02) P.top = SPEED + SPRINT; const run = SPEED + (P.top - SPEED) * P.rush; let tx = wx * run, tz = wz * run, k = P.grounded ? (mag ? 13 : 17) : 5.5, turn = P.grounded ? 17 - P.rush * 6 : 9;
      if (busy) {
        const b = busy; if (b.kind === "attack") { turn = 0; if (b.push && b.t < b.pushT) { tx = b.f.x * b.push; tz = b.f.z * b.push; k = 60; } else if (b.name === "spin" || b.name === "whirl") { const q = b.name === "spin" ? 4.4 : 9; tx = wx * q; tz = wz * q; k = 9; } else if (P.grounded) { tx = tz = 0; k = b.slide ? 4.2 : 16; if (b.slide && v0 > 3 && U.random() < dt * 50) G.fx.puff(P.pos, { n: 1, color: 0xd9cdb0, dark: 0.55, speed: 1.4, up: 0.8, size: 0.34, life: 0.45 }); } else { tx *= 0.45; tz *= 0.45; } if (b.to && !b.to.gone && b.t < b.pushT && b.name !== "slam") P.yaw = G.dampAng(P.yaw, face(b.to.pos), 20, dt); }
        else if (b.kind === "dodge") { const q = U.max(0, 1 - (b.t / b.clip.dur) ** 2), v = 17 * q + 3.5; tx = -U.sin(b.dir) * v; tz = -U.cos(b.dir) * v; k = 40; turn = 0; }
        else if (b.kind === "skid") { k = 9; if (U.random() < 0.6) G.fx.puff(P.pos, { n: 1, color: 0xd9cdb0, dark: 0.55, speed: 1.6, up: 0.8, size: 0.32, life: 0.4 }); } else if (b.kind === "storm") { tx *= 0.3; tz *= 0.3; } else if (b.kind === "hurt") { tx = tz = 0; k = 4.5; turn = 0; } else if (b.kind === "slamEnd") { tx = tz = 0; k = 20; turn = 0; } else if (b.kind === "roll" && mag < 0.3) { const v = b.t / b.clip.dur < 0.7 ? 3.6 : 1; tx = -U.sin(P.yaw) * v; tz = -U.cos(P.yaw) * v; }
      }
      if (busy?.name === "comet" && busy.t < busy.pushT) { G.fx.puff(P.mid(), { n: 3, color: [0xffd98a, 0x7ff7ff, 0xffffff], speed: 3, size: 0.4, life: 0.35 }); for (const e of [...sp.enemies]) if (!e.gone && !busy.got.has(e) && G.flat(e.pos, P.pos) < e.r + 1.5 && U.abs(e.pos.y - P.pos.y) < 2) { busy.got.add(e); const d = G.v3(e.pos.x - P.pos.x, 0, e.pos.z - P.pos.z).normalize().multiplyScalar(0.5).add(busy.f).normalize(); G.foes.hit(e, { dmg: 22 * G.power(P.lv), from: "back", dir: d, knock: 13, lift: 7, heavy: true, air: false }); G.fx.burst(G.v3(e.pos.x, e.pos.y + 0.9, e.pos.z), 0xffd98a, 1.8, d); G.audio.play("bootHeavy"); G.stop = U.max(G.stop, 0.03); P.chain++; P.chainT = 2.8; I.rumble(0.8, 0.6, 90); } }
      const s = P.steep; if (s && P.grounded) { const up = (s.x * tx + s.z * tz) / (U.hypot(tx, tz) || 1); if (up > 0) { const q = 1 - G.clamp(up, 0, 1) * 0.32; tx *= q; tz *= q; } }
      P.vel.x = G.damp(P.vel.x, tx, k, dt); P.vel.z = G.damp(P.vel.z, tz, k, dt); if (mag && turn) P.yaw = G.dampAng(P.yaw, P.want, turn, dt);
      // Let go early for a short hop
      if (P.holdY && !I.held.y) { P.holdY = false; if (P.vel.y > 4) P.vel.y *= 0.55; }
      const hang = P.hang > 0 ? 0.3 : busy?.kind === "attack" && busy.rise !== undefined ? 0.4 : U.abs(P.vel.y) < 2 ? 0.75 : 1; if (busy?.name === "slam") P.vel.y = busy.t < 0.14 ? 3 : -42; else if (busy?.rise !== undefined && (busy.push || busy.fall > 0 || busy.name === "plunge" || busy.name === "rising") && busy.t < busy.pushT) P.vel.y = busy.rise; else P.vel.y = U.max(-40, P.vel.y - GRAVITY * hang * (P.vel.y < 0 ? 1.3 : 1) * dt);
      const was = P.grounded, stood = P.floor; P.landT = (P.landT ?? 9) + dt; P.peak = was ? P.pos.y : U.max(P.peak ?? P.pos.y, P.pos.y); P.brink = false; if (busy?.path && busy.t / busy.clip.dur < busy.till) { const p = busy.path(busy.t / busy.clip.dur), l = P.pos.clone(); p.y = U.max(p.y, G.foes.floorAt(p.x, p.z, P.pos.y + 0.6)); P.pos.copy(p); if (dt > 0) P.vel.copy(p).sub(l).divideScalar(dt).clampLength(0, 16); P.grounded = false; P.state = "air"; if (busy.face) P.yaw = busy.face(busy.t / busy.clip.dur); return pose(dt); }
      if (P.grounded ? (busy && busy.kind !== "land" && busy.kind !== "idle") || mag < 0.6 || P.calm > 2.3 : busy?.kind === "hurt") P.mind(dt); G.move(P, dt); P.coyote = P.grounded ? 0.1 : (P.coyote || 0) - dt; P.state = P.grounded ? "ground" : "air"; if (!P.grounded && was && P.vel.y <= 0) { P.leapPose = null; P.jumped = U.max(P.jumped || 0, 1); R.cut(0.12); if (stood) P.lip = { b: stood, t: 0 }; }
      if (P.grounded) { P.lip = null; P.mark(); if (mag > 0.3 && !busy && P.board(wx, wz)) return pose(dt); } else if (P.seek(dt, wx, wz)) return pose(dt);
      if (P.grounded && !was) {
        P.jumped = 0; P.airHits = 0; P.dashed = P.airDone = P.dove = false; P.landT = 0; const f = P.fell || 0, high = P.peak - P.pos.y > ROLL; R.sq = -G.clamp(f / 60, 0.06, 0.26);
        if (busy?.name === "slam") { start("slamEnd", slamEnds(), { fade: 0.03 }); const big = busy.meteor; strike({ hit: [0], reach: big ? 7 : 4, area: big ? 7 : 4, arc: -1, dmg: big ? 40 : 26, knock: big ? 10 : 7, lift: big ? 9 : 7, stop: big ? 0.13 : 0.09, heavy: true, from: "up" }, 0, {}); if (big) { G.fx.ring(P.mid(), 7, 0xff9a3a, 0.5); G.fx.puff(P.pos, { n: 46, color: [0xffb43d, 0xffffff, 0xff6a1e], speed: 13, up: 3, size: 0.4, life: 0.6 }); G.fx.shake = 0.8; G.audio.play("boom"); } C.punch = 1; I.rumble(1, 0.6, 200); }
        else if (busy?.name === "plunge" && busy.t < busy.clip.hit.at(-1) * busy.clip.dur) { busy.t = busy.clip.hit.at(-1) * busy.clip.dur - 0.001; busy.push = 0; busy.landed = true; }
        else if (busy?.name === "plunge" || busy?.name === "rising") {}
        else if (!busy || busy.kind === "flip" || busy.kind === "attack") { if (high) { if (mag > 0.3) P.yaw = P.want; start("roll", tumbles(), { fade: 0.04 }); G.audio.play("land"); G.audio.play("dodge"); I.rumble(0.4, 0.5, 120); G.fx.puff(P.pos, { n: 18, color: 0xd9cdb0, dark: 0.5, speed: 5, up: 1, size: 0.4, life: 0.5 }); return pose(dt); } if (f > 6) { G.audio.play("land"); G.fx.puff(P.pos, { n: 8, color: 0xd9cdb0, dark: 0.5, speed: 3, size: 0.28, life: 0.4 }); } if (mag < 0.3 || f > 17) start("land", lands(), { fade: 0.03 }); else { P.act = null; R.cut(0.09); } }
      }
      if (P.grounded) { P.airHits = 0; P.airDone = P.dove = false; }
      if (P.grounded && !P.floor && sp.outside) { const q = (P.steep = G.world.slope(P.pos.x, P.pos.z)), l = U.hypot(q.x, q.z); if (l > 1.5) { P.vel.x -= (q.x / l) * 34 * dt; P.vel.z -= (q.z / l) * 34 * dt; } } else P.steep = null;
      if (sea !== null && P.pos.y < sea - 1) { if (P.vel.y < -5) { G.audio.play("splash"); G.fx.puff(P.pos.clone().setY(sea), { n: 26, color: 0xdff6ff, speed: 4, up: 4, grav: 12, size: 0.3 }); } P.state = "swim"; P.act = null; P.rush = 0; P.sprint = false; P.vel.y *= 0.2; R.cut(0.2); }
    }
    if (P.pos.y < sp.killY) sp.fall?.();
    if (P.calm <= 0 && !G.foes.fight) P.heal(P.max * 0.07 * dt); P.low = P.hp / P.max < 0.28; if (P.low) { P.beat = (P.beat || 0) - real; if (P.beat < 0) { P.beat = 0.9; G.audio.play("beat"); I.rumble(0.2, 0, 90); } }
    pose(dt);
  };
  P.startSeal = (t, done) => { P.state = "seal"; P.sealT = t; P.sealDone = done; P.act = null; P.vel.set(0, 0, 0); R.cut(0.2); G.audio.play("seal"); I.rumble(0.3, 0.7, 1200); };
  P.cheer = () => { if (P.state === "ground" && !P.act) start("win", wins(), { fade: 0.12 }); };

  // ---- Pose ----
  const out = A.GUARD.slice(), tip = G.v3(), base = G.v3(), t0 = G.v3(), back = G.v3(), right = G.v3(), wind = G.v3(), SEAL = A.pose({ pl: 1, wL: 1, wR: 1, p: [0, 0.4, -0.42], d: [0, 0.55, -0.83], torso: [0.1, 0, 0], legL: [0.5, 0, -0.1, -0.5, 0.1], legR: [-0.4, 0, 0.14, -0.3, 0.6], head: [-0.05, 0, 0] }), DEAD = A.pose({ pl: 0, bob: 0.13, tilt: 1.5, wR: 0, wL: 0, armL: [0.3, 0, -1.2, 0.3], armR: [0.4, 0, 1.1, 0.4], legL: [0.3, 0, -0.2, -0.5, 0], legR: [0, 0, 0.2, -0.1, 0], torso: [0, 0, 0] }), FALL = A.pose({ pl: 0, torso: [-0.1, 0, 0], legL: [0.55, 0, -0.14, -0.9, -0.3], legR: [-0.25, 0, 0.14, -0.7, -0.5], armL: [0.5, 0, -1.7, 0.4], armR: [0.4, 0, 1.3, 0.5], wR: 0, wL: 0, d: [0.3, 0.75, 0.55] });
  let ph = 0, foot = 0, lean = 0, yaw0 = 0; const x0 = G.v3();
  const pose = (dt) => {
    const v = U.hypot(P.vel.x, P.vel.z), t = G.world.U.uTime.value, s = P.state, a = P.act; lean = G.damp(lean, G.clamp(G.wrap(P.yaw - yaw0) / U.max(dt, 0.004) * 0.05, -0.28, 0.28) * G.clamp(v / SPEED), 9, dt); yaw0 = P.yaw;
    if (!P.ride && R.lift) R.lift = R.lift < 0.01 ? 0 : G.damp(R.lift, 0, 18, dt);
    if (s === "seal") { out.set(SEAL); const q = P.pos.clone().addScaledVector(forward(), 1.1); q.y += 1.75; G.fx.puff(q, { n: 3, color: [0x8ff5ff, 0xffe08a], speed: 1, size: 0.3, life: 0.5, pull: 1.6 }); }
    else if (s === "dead") out.set(DEAD);
    else if (P.ride) P.ridePose(out, t);
    else if (a) { /* drawn below, in steps */ }
    else if (s === "swim") { ph += dt * (4 + v); const c = ph * 0.8, f = G.clamp(v / 3); A.set(out, { pl: 0, bob: 0.95 * f, tilt: -1.2 * f - 0.15, roll: U.sin(c) * 0.15 * f, yaw: 0, flip: 0, side: 0, z: 0, hips: [0, 0, 0], torso: [0, U.sin(c) * 0.25 * f, 0], head: [0.75 * f, 0, 0], legL: [U.sin(ph * 2) * 0.45, 0, 0, -0.25, -0.6], legR: [-U.sin(ph * 2) * 0.45, 0, 0, -0.25, -0.6], armL: [1.5 + U.sin(c) * 1.5, 0, -0.4, 0.3], armR: [1.5 - U.sin(c) * 1.5, 0, 0.4, 0.3], wR: 0, wL: 0 }); }
    else if (s === "air") { const b = P.leapPose, f = G.smooth(3, -7, P.vel.y); for (let i = 0; i < A.size; i++) out[i] = b ? G.lerp(b[i], FALL[i], f) : FALL[i]; out[AT.armL + 2] += U.sin(t * 17) * 0.13 * f; out[AT.armR + 2] -= U.sin(t * 17) * 0.13 * f; }
    else if (v > 0.6) { ph += dt * (v < 8 ? 3 + v * 1.4 : v < 17 ? 14.2 + (v - 8) * 0.72 : 20.7 + (v - 17) * 0.3); A.run(out, ph, G.clamp(v / 9.5, 0.2, 1), { lean, sprint: P.rush }); if (U.floor(ph / U.PI) !== foot) { foot = U.floor(ph / U.PI); G.audio.play("step", null, P.rush); if (v > 6) G.fx.puff(P.pos, { n: 2 + U.round(P.rush * 4), color: 0xd9cdb0, dark: 0.45, speed: 0.9 + P.rush * 1.6, up: 0.6 + P.rush, size: 0.25 + P.rush * 0.12, life: 0.4 }); } if (P.rush > 0.55 && G.mode === "play" && U.random() < dt * 34 * P.rush) G.fx.wind(P.pos, P.vel); }
    else if (P.brink && !G.foes.fight) { const b = U.sin(t * 11), c = U.sin(t * 7.3); A.set(out, { pl: 1, bob: 0, tilt: 0.05 + b * 0.05, roll: c * 0.07, yaw: 0, flip: 0, side: 0, z: 0.05, hips: [0, 0, 0], torso: [-0.18 + b * 0.16, c * 0.15, c * 0.12], head: [-0.35, 0, 0], legL: [0.2, 0, -0.16, -0.5, 0.25], legR: [0.05, 0, 0.16, -0.45, 0.3], armL: [0.3 + b * 0.5, 0, -1.45 - c * 0.3, 0.2], armR: [0.3 - b * 0.5, 0, 1.45 + c * 0.3, 0.2], wR: 0, wL: 0, d: [0.4, 0.5, 0.75] }); idleT = 0; }
    else if (G.foes.fight || P.calm > 1) { out.set(A.GUARD); const b = U.sin(t * 5); out[AT.torso] += b * 0.025; out[AT.bob] = -0.03 + b * 0.018; idleT = 0; }
    else { A.stand(out, t); idleT += dt; if (idleT > 4 && G.mode === "play") start("idle", idles(), { fade: 0.25 }); }
    R.back = s === "swim" || (P.ride && !(P.ride.kind === "rail" || P.ride.kind === "fly")) || !!a?.clip.stow;
    // Fast swings are drawn in small steps, so the trail behind them is a curve
    const j = R.root, n = a?.kind === "attack" ? 5 : 1, c = a?.clip; for (let i = 1; i <= n; i++) {
      if (a) A.at(c, G.clamp((a.t - dt * (a.rate || 1) * (1 - i / n)) / c.dur), out); R.show(out, dt / n); j.position.lerpVectors(C.snap ? P.pos : x0, P.pos, i / n); j.rotation.y = P.yaw;
      if (a?.kind === "attack") { const w = (a.t - dt * (a.rate || 1) * (1 - i / n)) / c.dur, on = w > c.swing[0] - 0.04 && w < c.swing[1] + 0.06; if (on) { if (c.foot) { const f = R.j[c.mirrored ? (c.foot === "footL" ? "footR" : "footL") : c.foot]; f.updateWorldMatrix(true, false); boot.add(f.localToWorld(base.set(0, 0.25, 0)), f.localToWorld(tip.set(0, -0.08, -0.14))); } else { staff.updateWorldMatrix(true, false); trail.add(staff.localToWorld(base.set(0, 0.25, 0)), staff.localToWorld(tip.set(0, TIP, 0))); } } }
    }
    x0.copy(P.pos); trail.update(dt); boot.update(dt);
    ghostT -= dt; if (ghostT <= 0 && (a?.kind === "dodge" || c?.ghost || (P.rage > 0 && (a?.kind === "attack" || v > 9)))) { ghostT = P.rage > 0 ? 0.07 : 0.055; ghost(P.rage > 0 ? 0xff9a1e : a?.kind === "dodge" ? 0x2a9fc0 : 0x4fe8ff); } for (const q of ghosts) if (q.t > 0) { q.t -= dt * 4.2; q.m.opacity = U.max(0, q.t) ** 1.5 * 0.42; if (q.t <= 0) q.r.root.visible = false; }
    if (P.rage > 0) { G.fx.puff(P.mid(), { n: 2, color: [0xffd257, 0xff8a1e], speed: 1.2, up: 2.4, size: 0.24, life: 0.45, spread: 0.4 }); if (U.random() < dt * 9) { const q = G.v3(P.pos.x + G.rand(-1.3, 1.3), P.pos.y + 0.05, P.pos.z + G.rand(-1.3, 1.3)); G.fx.arc(P.mid(), q, 0xffe08a, 0.14); } }
    R.j.torso.updateWorldMatrix(true, false); right.set(U.cos(P.yaw), 0, -U.sin(P.yaw)); const e = R.j.torso.matrixWorld.elements; back.set(e[8], e[9], e[10]).normalize(); wind.set(U.sin(t * 1.3) * 2 + back.x * 3, 0, U.cos(t * 0.9) * 2 + back.z * 3); const fl = G.space.outside ? G.world.ground(P.pos.x, P.pos.z) : -99; tails.forEach((q, i) => { t0.set(i ? 0.045 : -0.04, 0.4, 0.105); R.j.torso.localToWorld(t0); q.update(dt, t0, right, back, wind, fl); });
    gem.scale.setScalar(1 + U.sin(t * 5) * 0.12 + (P.combo >= P.len() || P.rage > 0 ? 0.6 : 0)); gem.material.color.set(P.combo >= P.len() || P.rage > 0 || P.heat >= 100 ? 0xffc23d : 0x7ff7ff);
    const hurt = P.safe > 0 && P.safe < 0.85 && P.act?.kind !== "dodge" && G.hud.flash > 0; R.flash(hurt && U.sin(performance.now() / 28) > 0 ? 0.55 : 0, 0xff8a7a); j.visible = G.mode !== "title"; for (const q of tails) q.mesh.visible = j.visible;
    // A round shadow to land by
    let y = G.space.ground(P.pos.x, P.pos.z); for (const b of G.space.near(P.pos.x, P.pos.z, 0.1)) if (b.solid && P.pos.x > b.min.x && P.pos.x < b.max.x && P.pos.z > b.min.z && P.pos.z < b.max.z) { const q = G.topAt(b, P.pos.x, P.pos.z); if (q < P.pos.y + 0.6) y = U.max(y, q); } shade.visible = !P.grounded && s !== "hang" && s !== "swim" && y > -30 && G.mode === "play"; shade.position.set(P.pos.x, y + 0.05, P.pos.z);
  };
  P.pose = pose;

  // ---- Camera: behind you, leaning toward the fight ----
  const cam = (G.camera = new T.PerspectiveCamera(58, 1, 0.1, 2600)), C = (G.cam = { yaw: 0, pitch: -0.24, dist: 6.4, want: 6.4, snap: true, at: G.v3(), idle: 0, punch: 0, foe: G.v3(), pull: 0 }), dir = () => G.v3(-U.sin(C.yaw) * U.cos(C.pitch), U.sin(C.pitch), -U.cos(C.yaw) * U.cos(C.pitch));
  C.update = (dt) => {
    const st = G.settings, play = G.mode === "play", speed = U.hypot(P.vel.x, P.vel.z), fight = G.foes.fight && play;
    if (play && !C.scene) {
      const curve = (v) => v * U.abs(v) * 0.55 + v * 0.45, lx = curve(I.look.x) * 3.3 * st.sens * dt + I.mx * 0.0024 * st.sens, ly = curve(I.look.y) * 2.3 * st.sens * dt + I.my * 0.0024 * st.sens; C.yaw -= lx; C.pitch = G.clamp(C.pitch - ly * (st.invert ? -1 : 1), -1.2, 0.7); C.idle = lx || ly ? 0 : C.idle + dt;
      // Left alone, it comes round behind you as you run
      if (C.idle > 0.5 && speed > 2) { C.yaw -= I.move.x * 1.15 * dt * G.clamp(speed / SPEED); if (!fight) C.pitch = G.damp(C.pitch, -0.24, 0.8, dt); }
      // Higher and further back in a fight, so Rowan never hides the shade being hit
      if (fight && C.idle > 0.6) C.pitch = G.damp(C.pitch, -0.46, 1.8, dt);
      if (I.hit.r3 || I.hit.lb) C.turn = P.yaw; if (C.turn !== undefined) { C.yaw = G.dampAng(C.yaw, C.turn, 13, dt); if (U.abs(G.wrap(C.yaw - C.turn)) < 0.02 || lx) C.turn = undefined; } if (I.scroll) C.want = G.clamp(C.want + I.scroll * 0.7, 4, 11);
    }
    C.punch = G.damp(C.punch, 0, 7, dt); C.wide = G.damp(C.wide || 0, P.rush * 8 + G.clamp(speed - 12, 0, 16) * 0.5, 5, dt); const fov = 58 + C.wide - C.punch * 5; if (U.abs(cam.fov - fov) > 0.02) { cam.fov = fov; cam.updateProjectionMatrix(); }
    let n = 0; const mid = G.v3(); if (fight) for (const e of G.space.enemies) if (!e.gone && G.flat(e.pos, P.pos) < 11) { mid.add(e.pos); n++; } C.pull = G.damp(C.pull, n ? 1 : 0, 2.2, dt); if (n) { mid.multiplyScalar(1 / n).sub(P.pos).setY(0); if (mid.length() > 4) mid.setLength(4); C.foe.lerp(mid, 1 - U.exp(-3 * dt)); } else C.foe.lerp(mid.set(0, 0, 0), 1 - U.exp(-3 * dt));
    const at = G.v3(P.pos.x, P.pos.y + (P.state === "dead" ? 0.7 : 1.35), P.pos.z).addScaledVector(C.foe, 0.3); if (C.snap) C.at.copy(at); const near = 16 + U.max(0, speed - 17) * 1.1; C.at.x = G.damp(C.at.x, at.x, near, dt); C.at.z = G.damp(C.at.z, at.z, near, dt); const dy = at.y - C.at.y; C.at.y = G.damp(C.at.y, at.y, P.grounded || P.ride || U.abs(dy) > 2 ? 9 : 3.5, dt);
    if (C.scene) { if (C.snap) cam.position.copy(C.scene.pos); C.snap = false; cam.position.lerp(C.scene.pos, 1 - U.exp(-5 * dt)); C.look = (C.look || at.clone()).lerp(C.scene.look, 1 - U.exp(-6 * dt)); cam.lookAt(C.look); return; }
    C.look = null; const d = dir(); let far = C.want + C.pull * 2.4 + P.rush * 0.8; const hit = G.cast(C.at, C.at.clone().addScaledVector(d, -far), G.space, (b) => b.thin || b.top); if (hit) far = U.max(1, far * hit.t - 0.3); C.dist = C.snap ? far : far < C.dist ? G.damp(C.dist, far, 25, dt) : G.damp(C.dist, far, 3, dt); C.snap = false;
    cam.position.copy(C.at).addScaledVector(d, -C.dist); if (G.space.outside) cam.position.y = U.max(cam.position.y, G.world.ground(cam.position.x, cam.position.z) + 0.35); if (G.fx.shake > 0) { const q = G.fx.shake * G.fx.shake * 0.42; cam.position.add(G.v3(G.rand(-q, q), G.rand(-q, q), G.rand(-q, q))); }
    cam.rotation.set(C.pitch, C.yaw, 0, "YXZ");
  };
  P.start = start; P.jump = jump;
})();
