// Shades: what they look like, how they fight, how they take a hit, and how they're sent back. The Doorwright is one too.
"use strict";
(() => {
  const T = THREE, P = G.player, F = G.fx, g = G.geo, U = Math, A = G.anim, M = G.moves, AT = A.AT;
  // hp, moves, and how many EXP it's worth. tough: only heavy hits stagger it. rest: seconds between attacks.
  const KIND = {
    imp: { hp: 26, r: 0.3, h: 1, speed: 8, moves: ["pounce", "scratch", "tumble"], near: 4.4, exp: 5, rest: [0.35, 1.05] },
    shade: { hp: 60, r: 0.36, h: 1.55, speed: 6.4, moves: ["chop", "swipe", "stab", "whirl"], jumps: "leap", near: 2.7, exp: 9, rest: [0.35, 1.05] },
    caster: { hp: 42, r: 0.34, h: 1.6, speed: 5, moves: ["cast"], near: 15, far: true, exp: 10, rest: [1.3, 2.4] },
    guard: { hp: 84, r: 0.44, h: 1.65, speed: 5, moves: ["bash", "stab"], near: 2.6, exp: 15, shield: true, rest: [0.7, 1.6] },
    brute: { hp: 260, r: 0.8, h: 2.4, speed: 4.4, moves: ["pound", "backhand"], jumps: "drop", near: 3.4, exp: 36, tough: true, rest: [0.6, 1.2] },
    // Runs at you and goes off. Knock it into the others
    bomber: { hp: 18, r: 0.36, h: 1.05, speed: 9.4, moves: ["fuse"], near: 2.2, exp: 8, bomb: true, rest: [0.2, 0.5] },
    // Keeps its distance, then charges the length of the room
    lancer: { hp: 66, r: 0.36, h: 1.7, speed: 6, moves: ["thrust", "stab"], jumps: "charge", near: 3.5, exp: 12, rest: [0.5, 1.3] },
    // Flies out of reach and swoops
    wisp: { hp: 34, r: 0.38, h: 1, speed: 7.5, moves: ["swoop"], near: 8, exp: 9, fly: 2.5, rest: [0.8, 1.9] },
    // Quick, and steps out of a combo to come at you from behind
    dancer: { hp: 72, r: 0.33, h: 1.6, speed: 8.6, moves: ["flurry", "swipe", "whirl"], jumps: "leap", near: 2.7, exp: 14, blink: true, rest: [0.25, 0.8] },
    // Rolls straight at you. It bounces off walls, and flies a long way when it's hit
    roller: { hp: 110, r: 0.56, h: 1.3, speed: 4.6, moves: ["roll"], near: 9, exp: 16, heavy: 1.7, rest: [0.7, 1.5] },
    // Runs in packs, low and fast
    hound: { hp: 40, r: 0.42, h: 1.05, speed: 11, moves: ["snap"], jumps: "leapbite", near: 2.3, exp: 8, four: true, rest: [0.3, 1] },
    // Hangs back and calls more of them in. Get to it first
    chanter: { hp: 78, r: 0.36, h: 1.75, speed: 5.2, moves: ["call", "cast"], near: 16, far: true, exp: 20, glide: true, rest: [1.6, 2.8] },
    // A scythe that comes all the way round. Jump it, or get in close
    reaper: { hp: 130, r: 0.4, h: 1.95, speed: 6.4, moves: ["reap", "swipe"], near: 3.3, exp: 24, blink: true, glide: true, rest: [0.5, 1.2] },
    // The biggest. Its jump sends out a ring
    colossus: { hp: 760, r: 1.15, h: 3.6, speed: 3.9, moves: ["pound", "quake", "backhand"], near: 4.8, exp: 90, tough: true, long: 1.45, rest: [0.6, 1.3] },
    boss: { hp: 3800, r: 0.45, h: 1.95, speed: 7.6, moves: ["chop", "swipe", "stab", "whirl"], near: 3, exp: 200, tough: true, boss: true, rest: [0.25, 0.7] },
  };
  const E = (G.foes = { KIND, fight: false }), sealed = () => G.DOORS.filter((d) => d.state === "sealed").length, tier = () => (sealed() * 7) / G.DOORS.length, mid = (e) => G.v3(e.pos.x, e.pos.y + e.h * 0.55, e.pos.z), fwd = (e) => G.v3(-U.sin(e.yaw), 0, -U.cos(e.yaw));

  // ---- Looks ----
  const LOOK = G.looks;
  const blades = {}, S = G.surf, BL = S(0x9d98bd, "metal", 0x4a3d74, (x, y) => G.smooth(0.9, 0.2, y)), GR = S(0x4a3226, "leather"), BR = S(0xb98a3e, "metal"), WD = S(0x4a3a30, "hide"), edge = (k, pts, c) => [g.sculpt("bl" + k, (x, y, z) => { const u = (y + 1) / 2, [w, bend] = pts(u); return [x * w + bend, 0.16 + u * pts.len, z * 0.012]; }, 16, 22), c];
  // Weapons, each one merged shape. tip: how far up the end is
  const forge = {
    shade: () => { const f = (u) => [0.05 + 0.02 * U.sin(u * 9) * (1 - u) - U.max(0, u - 0.7) * 0.1, u * u * 0.07]; f.len = 0.8; return [[g.loft("hl", [[-0.2, 0.014], [-0.18, 0.03], [-0.14, 0.02], [0.1, 0.022]], 10), GR], [g.tube([[-0.15, 0.17, 0], [-0.08, 0.12, 0], [0.08, 0.12, 0], [0.15, 0.17, 0]], [0.004, 0.02, 0.02, 0.004], { n: 10 }), BR], edge("sh", f, BL)]; },
    guard: () => { const f = (u) => [0.056 - U.max(0, u - 0.75) * 0.17, 0]; f.len = 0.8; return [[g.loft("hl2", [[-0.22, 0.016], [-0.2, 0.036], [-0.16, 0.02], [0.1, 0.023]], 10), GR], [g.box(0.3, 0.05, 0.05), BR, 0, 0.13, 0], edge("gu", f, S(0xaab0c4, "metal")), [g.box(0.018, 0.5, 0.03), S(0x6f7488, "metal"), 0, 0.42, 0]]; },
    lancer: () => { const f = (u) => [0.062 * U.sin(U.min(1, u * 1.6 + 0.12) * U.PI * 0.62) * (1 - u ** 3), 0]; f.len = 0.62; const e = edge("la", f, S(0xcfe0f4, "metal")); return [[g.cyl(0.022, 0.026, 2.1, 10), S(0x33405f, "leather"), 0, 0.35, 0], [e[0], e[1], 0, 1.22, 0], [g.tube([[-0.13, 1.5, 0], [-0.05, 1.36, 0], [0.05, 1.36, 0], [0.13, 1.5, 0]], [0, 0.022, 0.022, 0], { n: 10 }), S(0x4fb4dd, "metal")], [g.loft("lac", [[1.24, 0.03], [1.3, 0.044], [1.38, 0.034]], 12), BR], [g.loft("lae", [[-0.72, 0.002], [-0.62, 0.03], [-0.58, 0.028]], 10), BR]]; },
    dancer: () => { const f = (u) => [0.045 * (1 - u ** 2.4) + 0.004, u * u * 0.2]; f.len = 0.68; return [[g.loft("dh", [[-0.16, 0.012], [-0.14, 0.024], [0.1, 0.018]], 10), S(0x34142e, "leather")], [g.ring(0.055, 0.012, 16), BR, 0, 0.14, 0, 1.57], edge("da", f, S(0xf0c9d8, "metal"))]; },
    caster: () => [[g.tube([[0, -0.75, 0], [0.012, -0.3, 0], [-0.008, 0.2, 0], [0, 0.74, 0]], [0.018, 0.024, 0.022, 0.026], { n: 16 }), WD], ...[0, 1, 2, 3].map((i) => { const a = i * 1.571; return [g.tube([[0, 0.7, 0], [U.cos(a) * 0.1, 0.78, U.sin(a) * 0.1], [U.cos(a) * 0.11, 0.9, U.sin(a) * 0.11], [U.cos(a) * 0.03, 1.02, U.sin(a) * 0.03]], [0.016, 0.014, 0.01, 0], { n: 9 }), S(0x4fa0b4, "metal")]; })],
    chanter: () => [[g.tube([[0, -0.8, 0], [0.01, 0, 0], [0, 0.8, 0]], [0.018, 0.022, 0.022], { n: 12 }), WD], [g.tube([[0.02, 0.76, 0], [-0.13, 0.86, 0], [-0.13, 1.06, 0], [0.02, 1.14, 0], [0.12, 1.07, 0]], [0.022, 0.026, 0.024, 0.018, 0], { n: 16 }), BR], ...[0, 1, 2].map((i) => [g.tube([[-0.02 + i * 0.05, 0.78, 0], [-0.02 + i * 0.06, 0.6, 0.02], [i * 0.07, 0.42, 0.03]], [0.014, 0.022, 0], { n: 6, thin: 0.3 }), S(0x8a3f78, "cloth")])],
    reaper: () => [[g.tube([[0.02, -0.85, 0], [-0.03, -0.3, 0], [0.03, 0.3, 0], [0, 0.98, 0]], [0.02, 0.025, 0.024, 0.026], { n: 18 }), WD], [g.tube([[-0.05, 0.93, 0], [0.24, 1.08, 0], [0.55, 1.03, 0], [0.8, 0.82, 0], [0.93, 0.55, 0]], [0.05, 0.1, 0.082, 0.05, 0], { n: 20, thin: 0.13, wide: [0, 1, 0], seg: 8 }), S(0xb4c4d2, "metal", 0x3c4654, (x, y) => G.smooth(0.55, 0.05, x))], [g.loft("rec2", [[0.86, 0.03], [0.9, 0.045], [1, 0.04], [1.03, 0.02]], 12), BR], [g.tube([[-0.03, 0.96, 0], [-0.13, 1.0, 0], [-0.22, 0.95, 0]], [0.035, 0.022, 0], { n: 6, thin: 0.4 }), BR]],
    boss: () => [[g.loft("bk", [[-0.7, 0.024], [0, 0.03], [0.85, 0.026]], 14), BR], ...[-0.4, 0, 0.4].map((y) => [g.loft("bk" + y, [[y - 0.03, 0.03], [y - 0.015, 0.042], [y + 0.015, 0.042], [y + 0.03, 0.03]], 14), S(0x8a5a22, "metal")]), [g.ring(0.17, 0.034, 26), BR, 0, -0.86, 0], [g.ring(0.1, 0.018, 20), S(0x8a5a22, "metal"), 0, -0.86, 0], ...[0.6, 0.74, 0.84].map((y, i) => [g.box(0.26 - i * 0.05, 0.07, 0.05), BR, 0.13 - i * 0.02, y, 0])],
  };
  const arm = (kind) => {
    if (!forge[kind]) return null; const w = new T.Group(), m = new T.Mesh((blades[kind] ||= G.merge(forge[kind](), true)), A.skin(0xcfd8ff, 0.3)); m.castShadow = m.receiveShadow = true; w.add(m); w.tip = { shade: 0.95, guard: 0.95, lancer: 1.75, dancer: 0.8, caster: 0.88, chanter: 1, reaper: 1.05, boss: 0.95 }[kind];
    const orb = { caster: [0x8ff4ff, 0.88, 0.075], chanter: [0xd08cff, 0.96, 0.07], boss: [0xff3d63, -0.86, 0.06] }[kind]; if (orb) { const q = G.mesh(g.ico(orb[2], 1), G.glow(orb[0]), 0, orb[1], 0, w); q.castShadow = false; if (kind !== "boss") w.orb = q; } return w;
  };

  E.spawn = (kind, pos, o = {}) => {
    const k = KIND[kind], gild = (o.gild ??= !k.boss && !k.bomb && kind !== "colossus" && sealed() > 0 && !G.space.door?.tutorial && U.random() < 0.08), hard = o.hard ?? 1 + tier() * 0.18, look = LOOK[kind], land0 = G.space.outside && !k.boss && G.regionAt(pos.x, pos.z), R = G.rig({ key: kind, shade: true, rimPower: 0.4, ...look, ...(land0 ? { rim: land0.rim } : {}), ...(gild ? { rim: 0xffc23d, rimPower: 1.3, size: { ...look.size, scale: (look.size.scale || 1) * 1.12 } } : {}) }), hp = U.round(k.hp * hard * (o.hp || 1) * (gild ? 1.9 : 1));
    const e = { kind, ...k, hp, max: hp, power: 1.1 + tier() * 0.16, pos: pos.clone(), vel: G.v3(), step: 0.6, yaw: G.rand(6.28), rig: R, home: pos.clone(), wait: G.rand(0.3, 1.4), ph: G.rand(9), state: "live", t: 0, act: null, react: null, side: U.random() < 0.5 ? 1 : -1, next: G.shuffle(k.moves, 1), sp: G.space, out: A.GUARD.slice(), hits: 0, born: o.pop ? 0.5 : 0, ...o, hp, max: hp, exp: k.exp * (gild ? 3 : 1) };
    const w = arm(kind); if (w) { R.weapon = w; R.j.torso.add(w); R.grip = kind === "lancer" ? [0.1, -0.3] : kind === "caster" || kind === "chanter" ? [0.1, -0.2] : kind === "reaper" ? [0.16, -0.26] : kind === "boss" ? [0.12, -0.25] : [0.02, -0.1]; }
    if (k.shield) { const s = (R.shield = new T.Group()); const l = [[g.sculpt("shd", (x, y, z) => { const r = U.hypot(x, y); return [x * 0.4 * (1 - U.max(0, -y) * 0.35), y * 0.5, z * 0.02 - U.sqrt(U.max(0, 1 - r * r)) * 0.09 + (z > 0 ? 0.05 : 0)]; }, 30, 20), S(0x6a7088, "metal")], [g.tube([...Array(21)].map((_, i) => { const a = (i / 20) * U.PI * 2, x = U.sin(a), y = U.cos(a); return [x * 0.4 * (1 - U.max(0, -y) * 0.35), y * 0.5, 0]; }), [0.024, 0.024], { n: 40 }), BR], [g.ball(0.085, 14), BR, 0, 0.04, -0.09, 0, 0, 0, 1, 1, 0.6], [g.tube([[0, 0.46, -0.03], [0, 0.04, -0.1], [0, -0.46, -0.03]], [0.014, 0.022, 0.01], { n: 10 }), BR], [g.tube([[-0.37, 0.06, -0.03], [0, 0.04, -0.1], [0.37, 0.06, -0.03]], [0.012, 0.02, 0.012], { n: 10 }), BR]]; const m = new T.Mesh(G.merge(l, true), A.skin(0xffc38a, 0.3)); m.castShadow = true; s.add(m); s.position.set(0, -0.12, -0.14); R.j.foreL.add(s); }
    if (k.boss) { e.trail = A.trail(0xff4d6d); G.actors.add(e.trail.mesh); e.cape = [A.ribbon(0x5a1f4a, 9, 0.13, 0.14), A.ribbon(0x3b1b46, 9, 0.13, 0.14), A.ribbon(0x5a1f4a, 9, 0.13, 0.14)]; for (const c of e.cape) G.actors.add(c.mesh); }
    R.root.position.copy(e.pos); R.root.rotation.y = e.yaw; G.space.scene.add(R.root); G.space.enemies.push(e); if (o.pop) { portal(mid(e), e.h * 0.8, 0.7); R.root.scale.setScalar(0.01); } return e;
  };
  const portal = (p, size, life = 0.7) => { const door = new T.Mesh(new T.CircleGeometry(1, 30), G.portal(0x9b3dff)); door.position.copy(p); F.add(door, life, (k) => { door.quaternion.copy(G.camera.quaternion); door.scale.setScalar(U.min(1, U.sin(k * U.PI) * 1.5) * size + 0.01); }); return door; };
  E.portal = portal;
  E.remove = (e) => { const l = e.sp.enemies, i = l.indexOf(e); if (i >= 0) l.splice(i, 1); e.sp.scene.remove(e.rig.root); e.rig.free(); e.gone = true; if (e.trail) G.actors.remove(e.trail.mesh); for (const c of e.cape || []) G.actors.remove(c.mesh); };

  // ---- Taking a hit ----
  const reacts = {}; for (const k in M.react) reacts[k] = G.shuffle(M.react[k], 1);
  const taunts = {}, taunt = (E.taunt = (e) => { const l = M.taunt[e.kind]; if (!l || e.act || e.react || !e.grounded || e.state !== "live" || e.born > 0) return false; const c = (taunts[e.kind] ||= G.shuffle(l, 1))(); e.react = { kind: "taunt", clip: U.random() < 0.5 ? c : c.flip, t: 0, dur: c.dur }; e.rig.cut(0.12); return true; }), stance0 = (e) => !e.fly && !e.glide && !e.four;
  const react = (e, kind, flip, dur) => { const c = reacts[kind](); e.react = { kind, clip: flip ? c.flip : c, t: 0, dur: dur || c.dur }; e.act = null; e.rig.cut(0.035); };
  E.hit = (e, o) => {
    if (e.gone || e.born > 0 || e.safe || e.talk) return false; const R = e.rig, big = e.tough && !e.stagger; e.aware = true; for (const f of e.sp.enemies) if (G.flat(f.pos, e.pos) < 12) f.aware = true;
    // A shield stops the light ones from the front. A heavy one breaks it.
    if (e.shield && e.state !== "daze") { const f = fwd(e), front = -(o.dir.x * f.x + o.dir.z * f.z) > 0.2; if (o.heavy) { e.shield = false; const s = R.shield, w = G.v3(); s.getWorldPosition(w); s.parent.remove(s); s.position.copy(w); let v = 6; F.add(s, 1.2, (k, dt) => { v -= 20 * dt; s.position.y += v * dt; s.position.addScaledVector(o.dir, 5 * dt); s.rotation.x += 12 * dt; s.rotation.y += 9 * dt; }); G.audio.play("clang"); G.hud.say("Shield broken"); } else if (front && !e.act) { e.vel.addScaledVector(o.dir, 3); R.flash(0.6, 0xffe7a0); e.lit = 0.08; F.burst(mid(e).addScaledVector(o.dir, -0.4), 0xffe7a0, 0.9); return "block"; } }
    R.jolt(o.dir.x, o.dir.z, (big || e.boss ? (o.heavy ? 0.75 : 0.42) : o.heavy ? 0.6 : 0.35) * (e.kind === "colossus" ? 0.6 : 1)); e.hp -= o.dmg; e.lit = 0.1; R.flash(0.95, 0xffffff); R.sq = o.from === "down" ? -0.3 : o.from === "up" ? 0.24 : -0.13; F.puff(mid(e), { n: o.heavy ? 18 : 8, color: [0xb04dff, 0x6b34a8, 0xe0b8ff], speed: o.heavy ? 8 : 5, size: 0.24, life: 0.4 }); e.hits++;
    if (e.state === "daze" && G.drama.finish(e, o)) return true;
    if (e.state === "daze") { P.warm(3); banish(e, o.dir, o.knock); return true; }
    if (e.hp <= 0) { e.hp = 0; if (e.boss) { E.onBoss?.(e); return true; } P.airDone = P.dove = false; P.airHits = U.min(P.airHits, 1); if (!G.drama.finish(e, o)) banish(e, o.dir); return true; }
    if (e.boss) { E.bossHit?.(e, o); return true; }
    if (U.random() < 0.3) G.audio.play("yelp", e.pos, e.h);
    if (big && !o.heavy) { e.vel.addScaledVector(o.dir, 0.6); return true; }
    if (big) { react(e, "back", o.mirrored); e.vel.addScaledVector(o.dir, 3); e.wait = U.max(e.wait, 0.7); return true; }
    // Hit from behind, it goes down forward. From anywhere else it's spun round to face the blow
    const rear = e.grounded && o.lift < 4 && U.abs(G.wrap(U.atan2(o.dir.x, o.dir.z) - e.yaw)) > 2.2; e.yaw = rear ? U.atan2(-o.dir.x, -o.dir.z) : U.atan2(o.dir.x, o.dir.z); if (rear) o = { ...o, from: "rear" }; e.splat = false; if (e.heavy) o = { ...o, knock: o.knock * e.heavy };
    // In the air: slammed down, or kept up there
    if (!e.grounded && o.spike) { e.state = "fly"; e.spiked = true; e.bowled = null; e.hang = 0; e.vel.set(o.dir.x * 3, -32, o.dir.z * 3); react(e, "spike", o.mirrored); return true; }
    if (!e.grounded && o.air) { e.state = "fly"; e.hang = o.heavy ? 0 : 0.45; e.vel.set(o.dir.x * o.knock * (o.heavy ? 1 : 0.6), o.heavy ? U.max(4, o.lift) * 1.2 : 2.7, o.dir.z * o.knock * (o.heavy ? 1 : 0.6)); react(e, o.heavy ? "fly" : "air", o.mirrored, o.heavy ? 0.6 : 0.4); return true; }
    e.bowled = null; e.hang = o.pop ? 0.02 : 0; const lift = o.air && !e.grounded ? U.max(o.lift, 5) : o.lift; e.vel.set(o.dir.x * o.knock, lift > 1 ? lift * 1.25 : 0, o.dir.z * o.knock); e.wait = U.max(e.wait, G.rand(0.3, 0.6));
    if (lift >= 4) { react(e, "fly", U.random() < 0.5, 0.62); e.state = "fly"; e.grounded = false; } else react(e, e.state === "fly" ? "fly" : o.from, o.mirrored); return true;
  };
  // The last hit bursts it on the spot: a dark shape for a blink, a cloud thrown off the way you swung, then a door to pull it all in
  const gone = [];
  const banish = (e, dir = G.v3(0, 0, 1)) => {
    if (e.gone) return; const l = e.sp.enemies, i = l.indexOf(e); if (i >= 0) l.splice(i, 1); e.gone = true; e.act = null; if (e.trail) G.actors.remove(e.trail.mesh); for (const c of e.cape || []) G.actors.remove(c.mesh); P.sent++; e.t = 0.72; e.fade = 0.075; e.size0 = e.rig.root.scale.x; gone.push(e); e.rig.flash(1, 0x1c0838); if (!l.some((x) => !x.gone) && G.space.enemies === l && !e.quiet) { G.slowT = 0.5; G.cam.last = 0.75; } if (e.sp !== G.space) return;
    const m = mid(e), big = e.h / 1.55, d = G.v3(dir.x, 0, dir.z); if (d.lengthSq() < 0.01) d.z = 1; d.normalize(); const h = m.clone().addScaledVector(d, 1.5 + big * 0.5).add(G.v3(0, 0.75 + big * 0.35, 0)); if (e.sp.outside) h.y = U.max(h.y, G.world.ground(h.x, h.z) + 0.8);
    G.popT = 0.3; F.cloud(m, h, G.clamp(big, 0.7, 2.6), { dir: d, tall: e.h }); F.burst(m, 0xa04dff, 1 + big * 0.35); e.hole = [h, 0.5 + big * 0.42]; if (e.bomb && !e.went) G.scenery.boom(e.pos.clone().setY(e.pos.y + 0.5), 3.8, 30, 0xff8a2a); G.audio.play("poof", e.pos);
    // What it was carrying flies out with the burst
    F.spill(U.round(e.exp * (1 + tier() * 0.12)), m, P.hp < P.max * 0.55 || U.random() < 0.18 ? (e.tough ? 4 : 1) : 0, U.random() < 0.3 ? (e.tough ? 3 : 1) : 0);
  };
  E.banish = banish;
  const fliers = (real) => { for (let i = gone.length - 1; i >= 0; i--) { const e = gone[i], r = e.rig.root; e.t -= real; if (e.fade > 0) { e.fade -= real; r.scale.setScalar(e.size0 * (1 + (0.075 - e.fade) * 3.2)); if (e.fade <= 0 || e.sp !== G.space) { e.fade = 0; e.sp.scene.remove(r); e.rig.free(); } } if (e.hole && !e.door && e.t < 0.58 && e.sp === G.space) e.door = portal(...e.hole, 0.74); if (e.t <= 0) { gone.splice(i, 1); if (e.sp === G.space && e.door) pay(e); } } };
  // The last wisps are in: it snaps shut, and gives up what it was carrying
  const pay = (e) => { const c = e.door.position; { F.puff(c, { n: 14, color: [0x9b3dff, 0xffffff], life: 0.35, speed: 6, size: 0.24 }); F.ring(c, 1.2 + e.h * 0.25, 0x9b3dff, 0.26); G.audio.play("banish"); } };

  // ---- What they throw, and what you knock back ----
  G.shots = []; G.clearShots = () => { for (const s of G.shots) s.m.parent?.remove(s.m); G.shots.length = 0; for (const e of gone) { e.sp.scene.remove(e.rig.root); e.rig.free(); } gone.length = 0; };
  E.shoot = (from, dir, speed, dmg, color, owner) => { const m = new T.Group(); m.add(new T.Mesh(g.ico(0.15, 1), G.glow(0xffffff)), new T.Mesh(g.ico(0.23, 1), G.glow(color, 0.55))); m.position.copy(from); G.actors.add(m); G.shots.push({ m, pos: m.position, vel: dir.clone().multiplyScalar(speed), dmg, color, owner, life: 4 }); };
  E.bounce = (s) => { s.mine = true; s.life = 3; let to = s.owner && !s.owner.gone ? s.owner : null; if (!to) to = P.aimFor(18); const v = U.max(24, s.vel.length() * 1.7); s.vel = to ? mid(to).sub(s.pos).setLength(v) : s.vel.multiplyScalar(-1.7); s.color = 0x7ff7ff; s.m.children[1].material = G.glow(0x7ff7ff, 0.6); };
  const shots = (dt) => { for (let i = G.shots.length - 1; i >= 0; i--) { const s = G.shots[i], a = s.pos.clone(); s.life -= dt; if (s.grav && !s.mine) s.vel.y -= s.grav * dt; if (s.mine && s.owner && !s.owner.gone) s.vel.lerp(mid(s.owner).sub(s.pos).setLength(s.vel.length()), 1 - U.exp(-8 * dt)); const b = a.clone().addScaledVector(s.vel, dt), h = G.cast(a, b); s.pos.copy(b); if (!s.still) s.m.rotation.x += dt * 9; F.puff(a, { n: 1, color: s.color, speed: 0.6, size: 0.28, life: 0.3 }); let end = s.life <= 0 || !!h; if (s.mine) { for (const e of G.space.enemies) if (mid(e).distanceTo(b) < e.r + 0.55 + (e.h - 1) * 0.2) { E.hit(e, { dmg: 34 * G.power(P.lv), from: "back", dir: s.vel.clone().setY(0).normalize(), knock: 8, lift: 4, heavy: true }); F.burst(b, 0x7ff7ff, 1.8); G.audio.play("crack"); G.stop = 0.06; end = true; break; } } else if (b.distanceTo(P.mid()) < 0.62) end = P.hurt(s.dmg, a, 6) || end; if (end) { s.onEnd?.(h?.point || b.clone(), h, s.mine); if (s.boom) G.scenery.boom(b.clone(), s.boom, 22, 0xffb86b); F.puff(b, { n: 12, color: s.color, speed: 5, size: 0.25, life: 0.35 }); s.m.parent?.remove(s.m); G.shots.splice(i, 1); } } };

  // ---- Attacks ----
  const turnTo = (e, p, k, dt) => { e.yaw = G.dampAng(e.yaw, U.atan2(-(p.x - e.pos.x), -(p.z - e.pos.z)), k, dt); };
  const begin = (E.begin = (e, name, o = {}) => { const alt = M.foeAlt[name], n = alt ? U.floor(U.random() * (alt.length + 1)) : 0, c = n ? alt[n - 1] : M.foe[name], flip = U.random() < 0.5 && !(e.shield && name === "bash"); e.act = { name, clip: flip ? c.flip : c, t: 0, dur: c.dur * G.rand(0.94, 1.08) * (o.quick || 1), reach: c.reach * (e.long || 1), area: (c.area || 0) * (e.long || 1), ...o }; e.rig.cut(0.12); e.trail?.clear(); });
  const land = (e) => {
    const a = e.act, c = a.clip, f = fwd(e), s = e.kind === "brute" ? 1 : 1;
    if (c.does) return c.does(e, a);
    if (a.rain) { F.ring(mid(e), 4, 0xffb43d, 0.4); G.audio.play("open", e.pos); G.drama.rain(e, a.rain); return; }
    if (a.name === "cast") { const n = a.fan || 1, from = mid(e).addScaledVector(f, 0.7); from.y += 0.25; const v = a.speed || 13, l = from.distanceTo(P.pos), to = P.mid().addScaledVector(G.v3(P.vel.x, 0, P.vel.z), U.min(0.45, l / v) * 0.6).sub(from).normalize(); for (let i = 0; i < n; i++) E.shoot(from, to.clone().applyAxisAngle(G.v3(0, 1, 0), (i - (n - 1) / 2) * 0.2), v, 13 * e.power, e.boss ? 0xff4d6d : 0x6fe8ff, e); G.audio.play("shoot", e.pos); return; }
    if (c.boom) { e.went = true; const p = mid(e); G.scenery.boom(p, c.boom, 24, 0xff8a2a, e); if (P.pos.distanceTo(e.pos) < c.boom + 0.2 && lands(e)) P.hurt(c.dmg * e.power, e.pos, 11, 6); banish(e, G.v3(e.pos.x - P.pos.x, 0, e.pos.z - P.pos.z).normalize(), 6); return; }
    if (c.call) { const n = U.min(2, 9 - e.sp.enemies.length); G.audio.play("howl", e.pos); F.ring(mid(e), 5, 0xc06bff, 0.6); for (let i = 0; i < n; i++) { const w = G.rand(6.28), p = G.v3(e.pos.x + U.cos(w) * 2.6, 0, e.pos.z + U.sin(w) * 2.6); p.y = floorAt(p.x, p.z, e.pos.y); if (U.abs(p.y - e.pos.y) < 1) E.spawn(U.random() < 0.3 ? "hound" : "imp", p, { pop: true, aware: true, camp: e.camp, gild: false, quiet: e.quiet }); } return; }
    if (c.ring) { F.crack(e.pos, 4.5, 0xff6a3a); G.world.blast(e.pos, 6); wave(e.pos, c.ring, c.dmg * e.power); if (G.flat(P.pos, e.pos) < e.r + 1.6 && P.pos.y < e.pos.y + 1 && P.pos.y > e.pos.y - 2) P.hurt(c.dmg * e.power, e.pos, 11, 6); return; }
    if (a.name === "stomp") { wave(e.pos, 15, 20 * e.power); return; }
    G.audio.play(e.tough ? "whoosh" : "swing", e.pos);
    if (c.crack) { F.crack(e.pos.clone().addScaledVector(f, c.area ? 0 : 1.2), c.crack, 0xff6a3a); G.world.blast(e.pos, c.crack + 1); }
    if (a.area) { const p = e.pos.clone().addScaledVector(f, c.leap ? 0 : 1.7 * s); p.y += 0.1; F.ring(p, a.area + 0.5, 0xff8a4a, 0.4, true); F.puff(p, { n: 26, color: 0x6a5a69, dark: 0.8, speed: 8, size: 0.6 }); G.audio.play("thump", p); F.shake = U.max(F.shake, 0.6); if (G.flat(P.pos, p) < a.area && P.pos.y < p.y + 1 && P.pos.y > p.y - 2 && lands(e, p)) P.hurt(c.dmg * e.power, p, 11, 6); return; }
    const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, l = U.hypot(dx, dz); if (l < a.reach + P.r && U.abs(P.pos.y - e.pos.y) < U.max(1.3, e.h * 0.7) && (l < e.r + 0.7 || (dx * f.x + dz * f.z) / l > c.arc) && lands(e)) P.hurt(c.dmg * e.power, e.pos, c.push || 7);
  };
  // A ring along the ground. Jump it.
  // Walls stop their blows too
  const lands = (e, at) => G.reaches(at ? G.v3(at.x, at.y + 0.8, at.z) : mid(e), P, e.floor);
  const wave = (E.wave = (at, max, dmg) => { const c = at.clone().add(G.v3(0, 0.25, 0)), m = new T.Mesh(g.ring(1, 0.05, 56), G.glow(0xff4d6d)); m.rotation.x = 1.57; m.position.copy(c); let r = 0.5, hit = false; G.audio.play("thump"); F.shake = 0.5; F.add(m, max / 11, (k, dt) => { r += 11 * dt; m.scale.set(r, r, 5); if (U.random() < 0.7) { const a = G.rand(6.28); F.puff(G.v3(c.x + U.cos(a) * r, c.y, c.z + U.sin(a) * r), { n: 1, color: 0xff7a94, up: 2, speed: 1, size: 0.3, life: 0.35 }); } if (!hit && U.abs(G.flat(P.pos, c) - r) < 0.5 && P.pos.y < c.y + 0.45 && P.pos.y > c.y - 2 && lands({}, c)) { hit = P.hurt(dmg, c, 7, 5); } }); });

  // ---- Every frame ----
  // real: time as the burst sees it, never slowed by a perfect dodge
  E.update = (pace, real = pace, full = pace) => {
    const dt = pace, sp = G.space; let near = false; const busy = sp.enemies.filter((e) => e.act && !e.far).length; fliers(real); shots(dt);
    for (const e of [...sp.enemies]) {
      const dt = e.star ? full : pace, R = e.rig, d = G.flat(e.pos, P.pos); e.ph += dt; if (e.lit > 0 && (e.lit -= dt) <= 0) R.flash(0); if (e.born > 0) { e.born -= dt; }
      if (sp.outside && !e.boss && d > (e.herd ? E.FAR : e.camp ? 150 : 85)) { if (!e.camp) { E.remove(e); continue; } R.root.visible = false; continue; } R.root.visible = true;
      if (!e.aware && d < 15 && P.state !== "dead" && U.abs(P.pos.y - e.pos.y) < 7) { e.aware = true; e.wait = G.rand(0.4, 1.2); if (U.random() < 0.6 && !sp.enemies.some((f) => f.react?.kind === "taunt")) taunt(e); F.glint(e.pos.clone().add(G.v3(0, e.h + 0.35, 0)), 0xffd36b); } if (e.aware && sp.outside && d > 40 && !e.boss) e.aware = false; if (e.aware && d < 20 && U.abs(P.pos.y - e.pos.y) < 9) near = true;
      let vx = 0, vz = 0, speed = 0, k = e.grounded ? 10 : 0.6;
      if (e.react) { e.react.t += dt; k = e.grounded ? 5.5 : 0.4; if (e.state === "fly") { G.scenery.bump(e); if (e.wall && !e.splat && e.speedWas > 8 && !e.boss) splat(e); else if (e.grounded && e.spiked) bounce(e); else if (e.grounded && e.react.t > 0.12) { react(e, "getup", false); e.state = "live"; G.audio.play("land", e.pos); F.puff(e.pos, { n: 8, color: 0xb9a98c, dark: 0.6, speed: 3, size: 0.3 }); R.sq = -0.2; } } else if (e.react.t >= e.react.dur) { e.react = null; R.cut(0.14); } }
      else if (e.state === "daze") { e.t -= dt; if (e.t <= 0) { e.state = "live"; e.hp = e.max * 0.35; R.cut(0.2); } }
      else if (e.born <= 0) { const r = e.boss ? E.think(e, dt, d) : think(e, dt, d, busy); if (r) [vx, vz, speed] = r; }
      if (e.act) {
        const a = e.act, c = a.clip, was = a.t / a.dur; a.t += dt; const u = a.t / a.dur, w = c.wind; if (u < w - 0.05) turnTo(e, P.pos, e.tough ? 5 : 8, dt);
        if (was < w - 0.2 && u >= w - 0.2 || (was === 0 && w < 0.2)) { const p = G.v3(); (R.weapon || R.j.handR).getWorldPosition(p); if (R.weapon) R.weapon.localToWorld(p.set(0, R.weapon.tip * 0.8, 0)); F.glint(p, e.far ? 0x8ff4ff : 0xff5a5a); G.audio.play("tell", e.pos); }
        if (c.leap && was < c.leap && u >= c.leap) { e.vel.y = c.up || 5; e.grounded = false; if (e.tough) G.audio.play("whoosh", e.pos); } const from = c.leap || w - 0.12, go = c.lunge && u > from && u < w + 0.03; if (go) { const l = U.min(a.lunge || c.lunge, U.max(0, d - e.r - 0.8) / ((w + 0.03 - from) * a.dur)); if (c.dive) a.go ??= l; vx = -U.sin(e.yaw); vz = -U.cos(e.yaw); speed = a.go ?? l; k = 40; if (c.through) speed = c.lunge; } else { vx = vz = speed = 0; if (u > w) k = 14; }
        if (c.boom && u > 0.15) { R.flash(U.sin(a.t * (18 + u * 40)) > 0 ? 0.85 : 0, 0xff6a1e); if (U.random() < 0.5) F.puff(G.v3(e.pos.x, e.pos.y + 1.15, e.pos.z), { n: 1, color: 0xffd36b, speed: 2, up: 2, size: 0.18, life: 0.3 }); }
        // Rolling or charging: it can hit all the way along, and a wall stops it dead
        if (c.through && u > from && u < c.end) { vx = -U.sin(e.yaw); vz = -U.cos(e.yaw); speed = c.lunge; k = 30; if (U.random() < 0.6) F.puff(e.pos, { n: 1, color: 0xd9cdb0, dark: 0.55, speed: 2, up: 1, size: 0.4, life: 0.4 }); if (!a.got && d < e.r + P.r + c.reach && U.abs(P.pos.y - e.pos.y) < 1.1 && lands(e)) a.got = P.hurt(c.dmg * e.power, e.pos, 10, 5); if (e.wall && u > from + 0.05 && !e.wall.box?.thin) { e.act = null; splat(e); e.wait = 1.6; } }
        else if (!c.through && was < w && u >= w) { land(e); if (!e.gone) c.after?.(e); }
        // Gone under the ground: nothing can touch it, and it follows you until just before it comes up
        if (c.dig) { const [d0, d1] = c.dig, on = u > d0 && u < d1; e.deep = G.smooth(d0 - 0.12, d0, u) * (1 - G.smooth(d1 - 0.02, d1 + 0.04, u)); e.safe = e.deep > 0.6; if (on) { const l = G.flat(e.pos, P.pos), go = u < d1 - 0.13 && l > 0.3; vx = (P.pos.x - e.pos.x) / (l || 1); vz = (P.pos.z - e.pos.z) / (l || 1); speed = go ? U.min(15, l * 9) : 0; k = 22; F.puff(G.v3(e.pos.x + G.rand(-0.4, 0.4), e.pos.y + 0.05, e.pos.z + G.rand(-0.4, 0.4)), { n: 1, color: G.space.outside ? 0xe3bd72 : 0xb9a98c, dark: 0.55, speed: 1.4, up: 2.2, grav: 7, size: 0.4, life: 0.5 }); } if (u >= 1) e.safe = false; } if (e.act && u >= 1) { e.act = null; R.cut(0.15); e.wait = G.rand(...e.rest) + (c.tired || 0) * 0.6; }
      }
      for (const f of sp.enemies) if (f !== e && !e.safe && !f.safe) { const dx = e.pos.x - f.pos.x, dz = e.pos.z - f.pos.z, l = U.hypot(dx, dz), m = e.r + f.r + 0.3; if (l < m && l > 0.01 && U.abs(e.pos.y - f.pos.y) < 1.5) { e.pos.x += (dx / l) * (m - l) * 0.2; e.pos.z += (dz / l) * (m - l) * 0.2; } }
      { const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, m = e.r + P.r + 0.12; if (d < m && d > 0.01 && !e.safe && U.abs(e.pos.y - P.pos.y) < e.h && P.act?.kind !== "dodge") { const q = (m - d) / d; if (e.tough) { P.pos.x -= dx * q; P.pos.z -= dz * q; } else { e.pos.x += dx * q; e.pos.z += dz * q; } } }
      if (speed && e.grounded) { const nx = e.pos.x + vx * 0.9, nz = e.pos.z + vz * 0.9, y = floorAt(nx, nz, e.pos.y); if (y < e.pos.y - 1.6 || (sp.outside && (y < 0 || y > e.pos.y + 1.6))) speed = 0; }
      const up = e.fly && !e.react && e.state === "live" && e.born <= 0; if (up) { k = e.act ? 30 : 4; const u = e.act ? e.act.t / e.act.dur : 0, low = e.act && u > 0.44 && u < 0.72, y = low ? P.pos.y + 0.25 : U.max(P.pos.y - 1, floorAt(e.pos.x, e.pos.z, e.pos.y)) + e.fly + U.sin(e.ph * 2.6) * 0.25; e.vel.y = G.damp(e.vel.y, G.clamp((y - e.pos.y) * (low ? 11 : 4), -16, 9), 10, dt); }
      e.vel.x = G.damp(e.vel.x, vx * speed, k, dt); e.vel.z = G.damp(e.vel.z, vz * speed, k, dt); e.hang = (e.hang || 0) - dt; if (!up) e.vel.y -= (e.hang > 0 ? 7 : 24) * dt; e.speedWas = U.hypot(e.vel.x, e.vel.z);
      // Nothing gets knocked off an arena
      if (!sp.outside) { const q = 0.6, y = floorAt(e.pos.x + e.vel.x * dt + U.sign(e.vel.x) * q, e.pos.z + e.vel.z * dt + U.sign(e.vel.z) * q, e.pos.y + 1); if (y < e.pos.y - 6) { e.vel.x = e.vel.z = 0; } }
      G.move(e, dt, sp); if (e.pos.y < sp.killY || (sp.outside && e.pos.y < -2)) { if (e.boss) { e.pos.copy(e.home); e.vel.set(0, 0, 0); } else { e.pos.copy(e.home); e.vel.set(0, 0, 0); if (sp.outside) { E.remove(e); continue; } } }
      look(e, dt); R.mat.userData.u.foot.value = e.grounded ? e.pos.y : e.pos.y - 9;
      // Shadow comes off them like smoke
      if (d < 26 && e.born <= 0 && !e.fly && U.random() < dt * 3.4) F.puff(G.v3(e.pos.x + G.rand(-e.r, e.r), e.pos.y + G.rand(0.05, e.h * 0.5), e.pos.z + G.rand(-e.r, e.r)), { n: 1, color: 0x2c1450, dark: 0.75, speed: 0.4, up: 0.9, size: 0.3 + e.h * 0.1, life: 0.85 });
    }
    E.fight = near;
  };
  // Knocked into a wall, or slammed into the ground
  const splat = (e) => { const w = e.wall; e.splat = true; e.vel.set(w.x * 3.5, 3, w.z * 3.5); react(e, "wall", false, 0.55); e.yaw = U.atan2(-w.x, -w.z); e.wait = U.max(e.wait, 0.9); e.hp = U.max(1, e.hp - 8); e.rig.sq = 0.25; G.audio.play("splat", e.pos); F.puff(mid(e), { n: 14, color: 0xb9a98c, dark: 0.7, speed: 5, size: 0.4 }); F.ring(mid(e), 1.3, 0xffffff, 0.2); F.shake = U.max(F.shake, 0.25); };
  const bounce = (e) => { e.spiked = false; e.vel.set(e.vel.x * 0.5, 8.5, e.vel.z * 0.5); e.grounded = false; e.pos.y += 0.05; e.rig.sq = -0.35; react(e, "fly", false, 0.6); e.wait = U.max(e.wait, 1); F.crack(e.pos, 2.2, 0xffb43d); F.puff(e.pos, { n: 16, color: 0xb9a98c, dark: 0.75, speed: 6, size: 0.45 }); G.world.blast(e.pos, 3); G.audio.play("thump", e.pos); F.shake = U.max(F.shake, 0.4); G.stop = U.max(G.stop, 0.04); for (const f of [...e.sp.enemies]) if (f !== e && !f.gone && G.flat(f.pos, e.pos) < 2.6 && f.grounded && G.reaches(mid(e), f, e.floor)) { const d = G.v3(f.pos.x - e.pos.x, 0, f.pos.z - e.pos.z).normalize(); E.hit(f, { dmg: 9 * G.power(P.lv), from: "up", dir: d, knock: 5, lift: 5, heavy: false }); } };
  const floorAt = (E.floorAt = (x, z, y0) => { let y = G.space.ground(x, z); for (const b of G.space.near(x, z, 0.1)) if (b.solid && x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z) { const t = G.topAt(b, x, z); if (t < y0 + 0.9) y = U.max(y, t); } return y; });
  const think = (e, dt, d, busy) => {
    if (e.act) return; e.wait -= dt * (G.settings.level === "hard" ? 1.35 : 1); const f = [-U.sin(e.yaw), -U.cos(e.yaw)];
    if (!e.aware && e.herd) { const q = E.walk(e); if (!q) return; turnTo(e, q, 4, dt); return [f[0], f[1], q.speed]; }
    if (!e.aware) { if (e.wait < 0) { e.wait = G.rand(1.5, 4); e.stroll = U.random() < 0.6 ? G.v3(e.home.x + G.rand(-5, 5), 0, e.home.z + G.rand(-5, 5)) : null; } if (e.stroll && G.flat(e.stroll, e.pos) > 0.7) { turnTo(e, e.stroll, 5, dt); return [f[0], f[1], 1.7]; } return; }
    // Stuck behind something: it steps through a door of its own to where it can see you
    if (P.state !== "dead" && P.grounded) { e.lost = d > 2.5 && G.cast(mid(e), P.mid()) ? (e.lost || 0) + dt : 0; if (e.lost > 2) { e.lost = 1; for (let i = 0; i < 12; i++) { const a = G.rand(6.28), l = e.far ? 8 : 5, p = G.v3(P.pos.x + U.cos(a) * l, 0, P.pos.z + U.sin(a) * l); p.y = floorAt(p.x, p.z, P.pos.y); if (U.abs(p.y - P.pos.y) > 1 || G.space.near(p.x, p.z, 0.8).some((b) => b.solid && b.max.y > p.y + 0.3 && b.min.y < p.y + 1.5 && p.x > b.min.x - 0.7 && p.x < b.max.x + 0.7 && p.z > b.min.z - 0.7 && p.z < b.max.z + 0.7) || G.cast(p.clone().setY(p.y + 1), P.mid())) continue; portal(mid(e), 1.2, 0.4); e.pos.copy(p); e.vel.set(0, 0, 0); e.lost = 0; e.wait = 0.6; portal(mid(e), 1.2, 0.4); G.audio.play("warp", e.pos); return; } } }
    if (e.blink && P.state !== "dead") { e.blinkT = (e.blinkT || 0) - dt; if (P.act?.kind === "attack" && d < 3.6 && e.blinkT <= 0 && U.random() < dt * 5) { const a = P.yaw + U.PI + G.rand(-0.7, 0.7), p = G.v3(P.pos.x - U.sin(a) * 2.6, 0, P.pos.z - U.cos(a) * 2.6); p.y = floorAt(p.x, p.z, P.pos.y); if (U.abs(p.y - P.pos.y) < 1.2 && !G.cast(P.mid(), p.clone().setY(p.y + 1))) { e.blinkT = 3.5; F.puff(mid(e), { n: 16, color: [0xff6aa8, 0xffffff], speed: 4, size: 0.3, life: 0.35 }); e.pos.copy(p); e.vel.set(0, 0, 0); F.puff(mid(e), { n: 16, color: [0xff6aa8, 0xffffff], speed: 4, size: 0.3, life: 0.35 }); G.audio.play("blink", e.pos); turnTo(e, P.pos, 99, 1); e.wait = 0.35; return; } } }
    if (P.state === "dead") return; turnTo(e, P.pos, 9, dt); const dy = U.abs(P.pos.y - e.pos.y); if (U.random() < dt * 0.4) e.side *= -1; const strafe = [f[1] * e.side, -f[0] * e.side];
    if (e.far) { if (e.wait < 0 && d < e.near) { if (!G.cast(mid(e), P.mid())) { let m = e.next(); if (m === "call" && e.sp.enemies.length > 7) m = "cast"; begin(e, m); return; } return [strafe[0] * 0.9 - f[0] * 0.3, strafe[1] * 0.9 - f[1] * 0.3, e.speed]; } if (d < 5.5) return [-f[0], -f[1], e.speed]; if (d > 11) return [f[0], f[1], e.speed]; return [strafe[0], strafe[1], 2]; }
    const most = 2 + (sealed() > 0) + (sealed() > 3) + (sealed() > 7);
    if (e.fly) { if (e.wait < 0 && d < e.near && d > 2 && busy < most && dy < 6) { begin(e, e.next()); return; } if (d > 6.5) return [f[0], f[1], e.speed]; if (d < 4) return [-f[0], -f[1], e.speed * 0.7]; return [strafe[0], strafe[1], 3.4]; }
    if (e.bomb && d < e.near + e.r && dy < 2) { begin(e, "fuse"); return; } if (e.bomb) return [f[0], f[1], e.speed];
    // From further off they jump in
    if (e.jumps && d > 4.4 && d < 9.5 && dy < 2 && e.wait < 0.4 && busy < most && U.random() < dt * 1.1) { begin(e, e.jumps); return; }
    // Two at a time, and up to four later on. The rest circle and wait.
    if (d < e.near + e.r && dy < 2 && e.wait < 0 && busy < most) { let m = e.choose ? e.choose(d) : e.next(); if (e.kind === "guard" && !e.shield) m = "stab"; begin(e, m); return; }
    const ring = busy >= most || e.wait > 0.5 ? 3.8 + (e.ph % 1.5) * 0.3 + e.r : e.near * 0.75; if (d > ring + 0.7) return [f[0], f[1], d > 7 ? e.speed : e.speed * 0.75]; if (d < ring - 0.9) return [-f[0], -f[1], e.speed * 0.5]; return [strafe[0], strafe[1], 1.9];
  };

  // ---- Pose ----
  const DAZE = [0.3, 0, -0.3, 0.5];
  const look = (e, dt) => {
    const R = e.rig, o = e.out, v = U.hypot(e.vel.x, e.vel.z), b = U.sin(e.ph * 3);
    const lx = e.vel.x * U.cos(e.yaw) - e.vel.z * U.sin(e.yaw), lf = -e.vel.x * U.sin(e.yaw) - e.vel.z * U.cos(e.yaw), walk = stance0(e);
    if (e.act) { const u = G.clamp(e.act.t / e.act.dur), w = e.act.clip.wind || 0; A.at(e.act.clip, A.snap(e.act.clip, u), o); if (u > w - 0.14 && u < w - 0.03) { const s = U.sin(e.ph * 70) * 0.025; o[AT.torso] += s; o[AT.armR] -= s; } } else if (e.react) A.at(e.react.clip, G.clamp(e.react.t / e.react.dur), o);
    else if (e.state === "daze") { const s = U.sin(e.ph * 4), c = U.cos(e.ph * 4); A.set(o, { pl: 1, bob: 0, tilt: 0, roll: s * 0.09, yaw: 0, flip: 0, side: 0, z: 0, hips: [0, 0, 0], torso: [-0.35 + c * 0.13, s * 0.2, s * 0.16], head: [-0.3 + c * 0.2, 0, s * 0.4], legL: [0.35 + s * 0.1, 0, -0.2, -0.75, 0.3], legR: [-0.05 - s * 0.1, 0, 0.2, -0.7, 0.5], armL: DAZE, armR: [0.3, 0, 0.3, 0.4], wR: 0, wL: 0, d: [0.3, -0.75, -0.4] }); }
    else if (e.fly && e.state !== "fly") { const s = U.sin(e.ph * 13); A.set(o, { pl: 0, bob: 0, tilt: -0.25 - v * 0.03, roll: 0, yaw: 0, flip: 0, side: 0, z: 0, hips: [0, 0, 0], torso: [-0.1, 0, 0], head: [0.3, 0, 0], legL: [0.1, 0, -0.1, -0.7, -0.4], legR: [-0.05, 0, 0.1, -0.6, -0.4], armL: [0.1, 0, -0.35 - s * 0.6, 0], armR: [0.1, 0, 0.35 + s * 0.6, 0], wR: 0, wL: 0 }); }
    else if (e.glide && e.state !== "fly") { const s = U.sin(e.ph * 2.2), f = G.clamp(v / 6); A.set(o, { pl: 0, bob: 0.1 + s * 0.05, tilt: -0.16 * f, roll: s * 0.03, yaw: 0, flip: 0, side: 0, z: 0, hips: [0.25 * f, 0, 0], torso: [-0.2 - 0.15 * f + s * 0.03, -0.15, 0], head: [0.25 + 0.15 * f, 0.15, 0], legL: [-0.2, 0, -0.05, -0.4, -0.5], legR: [-0.35, 0, 0.05, -0.5, -0.5], armL: [0.5, 0, -0.35, 0.9 + s * 0.08], armR: [0.55, 0, 0.35, 0.8 - s * 0.05], wR: 0, wL: 0, d: [-0.15, 0.9, -0.4] }); }
    else if (e.four) { const s = v > 0.7 ? 1 : 0; if (s) { e.step2 = (e.step2 || 0) + dt * (3 + v * 1.45); const p = e.step2, q = G.clamp(v / 8, 0.35, 1), c1 = U.sin(p), c2 = U.sin(p + 0.7), c3 = U.sin(p + U.PI - 0.5), c4 = U.sin(p + U.PI + 0.2); A.set(o, { pl: 0, bob: U.abs(U.sin(p * 0.5 + 0.4)) * 0.16 * q, tilt: U.sin(p + 1.2) * 0.13 * q, roll: 0, yaw: 0, flip: 0, side: 0, z: 0, hips: [0, 0, 0], torso: [U.sin(p + 0.4) * 0.16 * q, 0, 0], head: [-U.sin(p + 0.4) * 0.2 * q, 0, 0], legL: [c1 * 1 * q, 0, 0, -0.5 - U.max(0, U.cos(p)) * 1.1 * q, 0.3], legR: [c2 * 1 * q, 0, 0, -0.5 - U.max(0, U.cos(p + 0.7)) * 1.1 * q, 0.3], armL: [c3 * 1.05 * q, 0, 0, U.max(0, U.cos(p + U.PI - 0.5)) * 1.2 * q], armR: [c4 * 1.05 * q, 0, 0, U.max(0, U.cos(p + U.PI + 0.2)) * 1.2 * q], wR: 0, wL: 0 }); } else A.set(o, { pl: 0, bob: -0.03 + b * 0.012, tilt: 0, roll: 0, yaw: 0, flip: 0, side: 0, z: 0, hips: [0, 0, 0], torso: [-0.05 + b * 0.02, 0, 0], head: [e.aware ? -0.1 : 0.2, e.aware ? 0 : U.sin(e.ph * 0.8) * 0.6, 0], legL: [0.35, 0, -0.04, -0.75, 0.4], legR: [0.25, 0, 0.04, -0.65, 0.4], armL: [0.12, 0, -0.05, 0.12], armR: [-0.05, 0, 0.05, 0.1], wR: 0, wL: 0 }); }
    // Circling: side-steps, never at a run. Backing off, the same steps backwards
    else if (v > 0.7 && walk && v < 6 && (U.abs(lx) > U.abs(lf) * 0.8 || lf < -0.3)) { A.set((o.set(A.GUARD), o), { wL: 0, wR: 0 }); M.stance[e.kind]?.(o, e.ph); const q = [...o.slice(AT.torso, AT.torso + 6)]; e.step2 = (e.step2 || 0) + dt * (3.4 + v * 1.5) * (lf < -0.3 && U.abs(lf) > U.abs(lx) ? -1 : 1); A.strafe(o, e.step2, lx / v, lf / v); q.forEach((x, i) => (o[AT.torso + i] = x)); }
    else if (v > 0.7) { const sm = e.kind === "imp" ? 1.35 : e.tough && !e.boss ? 0.62 : 1; e.step2 = (e.step2 || 0) + dt * (3 + v * 1.7 * sm); A.run(o, e.step2, G.clamp(v / 6, 0.3, 1), { arm: 0.4 }); const back = (e.vel.x * -U.sin(e.yaw) + e.vel.z * -U.cos(e.yaw)) < -0.3; if (back) o[AT.torso] += 0.25; if (e.kind === "imp") { o[AT.torso] -= 0.35; o[AT.head] += 0.35; o[AT.armL] = o[AT.armR] = -0.9; } if (e.tough && !e.boss) { o[AT.torso] -= 0.15; o[AT.armL + 2] = -0.5; o[AT.armR + 2] = 0.5; o[AT.bob] += 0.03; } }
    else { o.set(A.GUARD); A.set(o, { bob: -0.02 + b * 0.02, torso: [-0.28 + b * 0.04, -0.2, 0], head: [0.2, 0.25 + (e.aware ? 0 : U.sin(e.ph * 0.8) * 0.5), 0], wL: 0, wR: 0, armR: [0.5, 0, 0.35, 0.8 + b * 0.05], armL: [0.45, 0, -0.35, 0.8 - b * 0.05], d: [-0.1, 0.8, -0.55] }); if (e.aware || e.boss) M.stance[e.kind]?.(o, e.ph); }
    if (e.shield && !e.act && !e.react && e.state !== "daze") { const i = AT.armL; o[i] = 1.15; o[i + 1] = -0.5; o[i + 2] = 0; o[i + 3] = 0.85; o[AT.wL] = 0; } if (e.shield && e.act?.name === "bash") o[AT.wL] = 0;
    if (R.shield?.parent) { R.shield.quaternion.copy(R.j.foreL.getWorldQuaternion(new T.Quaternion()).invert()).multiply(R.root.quaternion); }
    const near = e.pos.distanceToSquared(P.pos); R.ground = near < 500 && walk && e.grounded && e.state !== "fly" && !e.act?.clip.through ? (e.stand ||= (x, z) => floorAt(x, z, e.pos.y)) : null; R.drag.copy(e.vel).multiplyScalar(e.state === "fly" ? 0.013 : e.act && v > 7 ? 0.019 : 0).clampLength(0, 0.45 * R.S.scale);
    R.show(o, dt); if (near < 1600) R.follow(dt); if (e.born > 0) R.root.scale.multiplyScalar(G.smooth(0.5, 0.1, e.born)); R.root.position.copy(e.pos); if (e.deep && !e.act?.clip.dig) { e.deep = 0; e.safe = false; } if (e.deep > 0) R.root.position.y -= e.deep * e.h * 1.25; if (e.lit > 0 && G.stop > 0) { R.root.position.x += G.rand(-0.06, 0.06); R.root.position.z += G.rand(-0.06, 0.06); } R.root.rotation.y = e.yaw; if (R.weapon?.orb) R.weapon.orb.scale.setScalar(e.act ? 1 + U.sin(U.min(1, e.act.t / e.act.dur / 0.6) * U.PI) * 1.4 : 1);
    if (e.trail) { const u = e.act ? e.act.t / e.act.dur : 0; if (e.act && e.act.clip.reach && u > e.act.clip.wind - 0.14 && u < e.act.clip.wind + 0.09) { R.weapon.updateWorldMatrix(true, false); e.trail.add(R.weapon.localToWorld(G.v3(0, 0.2, 0)), R.weapon.localToWorld(G.v3(0, 1, 0))); } e.trail.update(dt); }
    if (e.cape) { R.j.torso.updateWorldMatrix(true, false); const el = R.j.torso.matrixWorld.elements, back = G.v3(el[8], el[9], el[10]).normalize(), right = G.v3(el[0], el[1], el[2]).normalize(), wind = G.v3(back.x * 5 + U.sin(e.ph) * 2, 0, back.z * 5 + U.cos(e.ph) * 2); e.cape.forEach((c, i) => c.update(dt, R.j.torso.localToWorld(G.v3((i - 1) * 0.12, 0.31, 0.15)), right, back, wind, e.pos.y)); }
    if (e.state === "daze") for (let i = 0; i < 3; i++) if (U.random() < 0.3) { const a = e.ph * 6 + i * 2.09; F.puff(G.v3(e.pos.x + U.cos(a) * 0.42, e.pos.y + e.h + 0.2, e.pos.z + U.sin(a) * 0.42), { n: 1, color: 0xffe36b, speed: 0.1, size: 0.17, life: 0.25, spread: 0.01 }); }
  };

  // ---- Who's about, out on the land ----
  let timer = 0; const camps = {}, PACKS = (E.PACKS = [["shade", "shade", "imp"], ["imp", "imp", "imp", "imp"], ["shade", "shade", "imp", "imp"], ["caster", "shade", "imp"], ["guard", "shade", "imp"], ["bomber", "shade", "imp"], ["wisp", "shade", "shade"], ["lancer", "imp", "imp"], ["hound", "hound", "imp"], ["hound", "hound", "hound"], ["chanter", "shade", "imp"], ["shade", "bomber", "hound", "imp"]]);
  E.roam = (dt) => {
    E.graze(dt); if ((timer -= dt) > 0) return; timer = 1;
    for (const d of G.DOORS) { const dist = G.flat(d, P.pos), c = camps[d.id]; if (d.state === "open" && dist < 100 && !c) { const l = (camps[d.id] = []), pack = [...(G.regionAt(d.x, d.z)?.packs[sealed() % 3] || PACKS[(d.i + sealed()) % PACKS.length]), "shade"]; pack.forEach((k, i) => { const a = 1.57 + (i - pack.length / 2) * 0.6, p = G.v3(d.x + U.cos(a) * 14, 0, d.z + U.sin(a) * 14); p.y = G.world.space.top(p.x, p.z); if (p.y > 0.6) l.push(E.spawn(k, p, { camp: d.id })); }); } else if (c && (dist > 170 || d.state !== "open")) { for (const e of c) if (!e.gone) E.remove(e); delete camps[d.id]; } }
    const loose = G.space.enemies.filter((e) => !e.camp).length, g0 = G.world.gloomAt(P.pos.x, P.pos.z); if (loose || E.herds.some((h) => G.flat(h, P.pos) < 70) || g0 < 0.24 || G.story.final === "open" || U.random() > 0.12 || E.fight || !P.grounded || G.towns.at(P.pos, 62) || G.towns.busy() || [...G.RUINS].some((v) => G.flat(v, P.pos) < 48) || G.DOORS.some((v) => G.flat(v, P.pos) < 45)) return;
    const a = P.yaw + G.rand(-0.6, 0.6), far = 18 + P.rush * 9; for (const k of [...G.pick(G.regionAt(P.pos.x, P.pos.z)?.packs || PACKS), ...(sealed() > 1 ? ["shade"] : []), ...(sealed() > 4 ? ["hound"] : []), ...(sealed() > 6 ? ["brute"] : [])]) { const x = P.pos.x - U.sin(a) * far + G.rand(-4, 4), z = P.pos.z - U.cos(a) * far + G.rand(-4, 4), y = G.world.space.top(x, z); if (y > 0.8 && U.abs(y - P.pos.y) < 6) E.spawn(k, G.v3(x, y, z), { pop: true, aware: true }); }
  };
  E.clear = () => { for (const e of [...G.world.space.enemies]) E.remove(e); E.herds.length = 0; for (const k in camps) delete camps[k]; };

  // ---- The Doorwright: blades up close, bolts from afar, rings to jump, and shades to help him ----
  const vanish = (e, to) => { F.puff(mid(e), { n: 26, color: [0x9b3dff, 0xff4d6d], speed: 5, size: 0.4 }); portal(mid(e), 1.7, 0.4); G.audio.play("warp"); e.pos.copy(to); e.vel.set(0, 0, 0); for (const c of e.cape) c.reset(); portal(mid(e), 1.7, 0.4); F.puff(mid(e), { n: 26, color: [0x9b3dff, 0xff4d6d], speed: 5, size: 0.4 }); };
  const spot = (e, far) => { const c = e.arena, a = U.atan2(c.z - P.pos.z, c.x - P.pos.x) + G.rand(-0.8, 0.8), p = G.v3(P.pos.x + U.cos(a) * far, 0, P.pos.z + U.sin(a) * far); p.y = floorAt(p.x, p.z, e.home.y + 1); return p; };
  E.bossHit = (e, o) => { const third = U.ceil((e.hp / e.max) * 3); if (third < (e.third ?? 3)) { e.third = third; react(e, "back", o.mirrored, 0.9); e.vel.set(o.dir.x * 9, 3, o.dir.z * 9); e.phase = U.min(3 - third, e.top ?? 3); e.calls = e.helpers ?? 1; e.hits = 0; e.wait = 0.4; F.ring(mid(e), 7, 0xff4d6d, 0.5); G.slowT = 0.45; G.audio.play("dark"); F.spill(20, mid(e), 4); e.chain = 0; G.drama.turn(e); return; } if (!e.act || o.heavy) { react(e, o.from, o.mirrored, 0.3); e.vel.addScaledVector(o.dir, o.heavy ? 6 : 2.2); } if (e.hits >= 7 - e.phase) { e.hits = 0; e.react = null; vanish(e, spot(e, 8)); e.wait = 0.15; e.then = G.pick(["cast", "stab", "stomp"]); } };
  E.think = (e, dt, d) => {
    if (e.talk || e.act) return; if (e.chain > 0) { e.chain--; vanish(e, spot(e, 5)); begin(e, "stab", { lunge: 24, reach: 2.7, quick: e.slow || 1 }); return; } e.wait -= dt * (G.settings.level === "hard" ? 1.25 : 1); turnTo(e, P.pos, 11, dt); const f = [-U.sin(e.yaw), -U.cos(e.yaw)], ph = (e.phase ||= 0), quick = (1 - ph * 0.12) * (e.slow || 1);
    if (e.wait < 0) {
      if (e.calls > 0) { e.calls--; e.wait = 1; const l = [["imp", "imp"], ["imp", "imp", "imp"], ["shade", "shade", "imp"]][ph] || ["imp", "imp"]; for (const k of l) { const p = spot(e, 6); E.spawn(k, p, { pop: true, aware: true, camp: "boss", quiet: true }); } return; }
      const r = U.random(), then = e.then, st = e.stage || 1; e.then = null; e.tricks = (e.tricks || 0) - 1;
      // From his second visit he calls down keys. In the last fight he also steps through his own doors, blow after blow
      if (st > 1 && !then && e.tricks < 0 && r < 0.4) { e.tricks = 3; if (st > 2 && ph > 0 && U.random() < 0.55) { e.chain = ph; vanish(e, spot(e, 5)); begin(e, "stab", { lunge: 24, reach: 2.7, quick: quick * 1.05 }); return; } begin(e, "cast", { rain: st + 1 + ph, quick }); return; } if (then === "cast" || (!then && r < 0.22 + (d > 7 ? 0.25 : 0))) { begin(e, "cast", { fan: (e.bolts || 3) + ph, speed: 14 + ph * 2, quick }); return; } if (then === "stomp" || (!then && r > 0.86 && d < 11)) { begin(e, "stomp", { quick }); return; }
      if (then === "stab" || (d > 4.5 && d < 13 && r < 0.6)) { begin(e, "stab", { lunge: 24, reach: 2.9, quick }); return; } if (d < e.near + 0.6) { begin(e, e.next(), { quick: quick * 0.92, reach: 2.9 }); return; }
    }
    if (d > 3) return [f[0], f[1], e.speed]; return [f[1] * e.side, -f[0] * e.side, 2.5];
  };
})();
