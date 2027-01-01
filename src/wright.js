// The Doorwright's bigger tricks: what he builds in the middle of a fight. Every one shows where it will land before it does, and each time he comes back he has more of them.
"use strict";
(() => {
  const T = THREE, P = G.player, F = G.fx, E = G.foes, U = Math, g = G.geo, X = (G.wright = { zones: [] }), RED = 0xff4d6d, GOLD = 0xffc85a;
  // A plain door in its frame, standing on the ground and facing +z
  let geo = null, half = null; const S = (c, k) => G.surf(c, k), W0 = 0x6b452b, W1 = 0x54331f, IR = 0x8a5a22;
  const doorGeo = () => (geo ||= G.merge([...[-0.5, -0.17, 0.17, 0.5].map((x, i) => [g.box(0.32, 2.3, 0.09), S(i % 2 ? W0 : W1, "leather"), x, 1.2, 0]), ...[0.55, 1.85].map((y) => [g.box(1.34, 0.1, 0.13), S(IR, "metal"), 0, y, 0]), ...[-0.76, 0.76].map((x) => [g.box(0.17, 2.6, 0.24), S(W1, "leather"), x, 1.3, 0]), [g.box(1.86, 0.2, 0.3), S(W0, "leather"), 0, 2.62, 0], [g.ring(0.1, 0.025, 16), S(IR, "metal"), 0.44, 1.15, 0.09]], true));
  const plankGeo = () => (half ||= G.merge([[g.box(0.5, 1.9, 0.14), S(W0, "leather"), -0.28, 0.8, 0], [g.box(0.46, 1.5, 0.14), S(W1, "leather"), 0.27, 0.62, 0.03, 0, 0, 0.06], [g.box(1.1, 0.12, 0.2), S(IR, "metal"), 0, 0.75, 0.02]], true)), wood = G.anim.skin(0xff6a7f, 0.3);
  const door = () => new T.Mesh(doorGeo(), wood), floor = (x, z, y) => { const f = E.floorAt(x, z, y + 1.2); return f < y - 4 ? y : f; }, over = (x, z, y) => E.floorAt(x, z, y + 1.2) < y - 4, /* Nothing there to stand on */ out = (e) => !e || e.gone || e.beaten || e.sp !== G.space;
  X.parts = () => [door(), new T.Mesh(plankGeo(), wood), new T.Mesh(g.box(1, 0.05, 1), G.glow(RED, 0.4))]; // For main.js to get ready
  const mark = (to, x, y, z, r, color = RED) => { const m = new T.Mesh(g.ring(1, 0.05, 40), G.glow(color)); m.rotation.x = 1.57; m.position.set(x, y + 0.09, z); m.scale.set(r, r, 2.4); to.add(m); return m; };
  const dust = (x, y, z, n = 12) => F.puff(G.v3(x, y + 0.1, z), { n, color: 0x8a7460, dark: 0.7, speed: 5, size: 0.4, life: 0.5 });
  // One of these, for as long as it lasts. step(t, dt, was) moves it along; hurts(x, z, y) says whether that spot is about to be a bad one
  const make = (e, secs, step, hurts) => { const h = new T.Group(), z = hurts && { hurts }; let t = 0; if (z) X.zones.push(z); const end = () => { const i = X.zones.indexOf(z); if (i >= 0) X.zones.splice(i, 1); }; F.add(h, secs, (k, dt) => { const was = t; t += dt; if (out(e) && h.visible) { h.visible = false; dust(h.at?.x ?? P.pos.x, h.at?.y ?? P.pos.y, h.at?.z ?? P.pos.z, 6); end(); } if (h.visible) step(t, dt, was); if (t >= secs - 0.05) end(); }); return h; };
  const blow = (e, n, from, push = 7, up = 4) => P.hurt(n * e.power, from, push, up), once = (t, was, at) => was < at && t >= at;

  // ---- Nails: a row of boards bursting out of the ground, straight at Rowan. Step to one side ----
  const row = (e, a, wait, n = 9) => {
    const o = e.pos.clone(), dx = -U.sin(a), dz = -U.cos(a), l = []; let hit = false; const at = (i) => 1.6 + i * 1.65, h = make(e, wait + 0.72 + n * 0.06 + 0.7, (t, dt, was) => {
      if (t < wait) return; if (!l.length) for (let i = 0; i < n; i++) { const x = o.x + dx * at(i), z = o.z + dz * at(i), y = floor(x, z, o.y), m = new T.Mesh(plankGeo(), wood); if (over(x, z, o.y)) continue; m.position.set(x, y - 2, z); m.rotation.y = a + (i % 2 ? 0.25 : -0.2); m.visible = false; h.add(m); l.push({ x, y, z, m, r: mark(h, x, y, z, 0.1) }); }
      const s = t - wait, b = was - wait; l.forEach((q, i) => { const go = 0.72 + i * 0.06; q.r.visible = s < go; const k = U.min(1, U.max(0.05, (s - i * 0.025) / 0.3)) * 1.05; q.r.scale.set(k, k, 2.4); if (s < go) return; q.m.visible = true; const u = s - go; q.m.position.y = q.y - 2 + 2 * U.min(1, u / 0.07) - 2.4 * U.max(0, u - 0.42) * 3; q.m.rotation.x = -0.35 * U.min(1, u / 0.1);
        if (once(s, b, go)) { dust(q.x, q.y, q.z, 7); if (!(i % 3)) { G.audio.play("thump", q.m.position); F.shake = U.max(F.shake, 0.25); } if (!hit && U.hypot(P.pos.x - q.x, P.pos.z - q.z) < 1.15 && P.pos.y < q.y + 1.5 && P.pos.y > q.y - 1.2) hit = blow(e, 14, G.v3(o.x, q.y, o.z), 5, 6); } });
    }, (x, z) => l.some((q) => q.r.visible && U.hypot(x - q.x, z - q.z) < 1.45)); h.at = o;
  };
  X.line = (e) => { const st = e.stage || 1, a = U.atan2(-(P.pos.x - e.pos.x), -(P.pos.z - e.pos.z)); G.audio.play("tell", e.pos); F.ring(e.pos.clone().setY(e.pos.y + 0.1), 2.4, RED, 0.35, true); for (const d of st > 1 ? [-0.42, 0, 0.42] : [0]) row(e, a + d, 0); if (st >= 3 && e.phase > 0) for (const d of [-0.21, 0.21]) row(e, a + d, 0.55); };

  // ---- The press: two doors come up on either side of him, and slam. Walk out of the gap, or dodge as they close ----
  const press = (e, a, wait) => {
    const c = P.pos.clone(), l = []; let hit = false, side = null; const h = make(e, wait + 2.1, (t, dt, was) => {
      const s = t - wait, b = was - wait; if (s < 0) return; if (!l.length) for (const k of [-1, 1]) { const m = door(); m.scale.set(1.25, 1.1, 1.25); h.add(m); l.push([k, m]); } if (s < 0.45) { c.copy(P.pos).add(G.v3(P.vel.x, 0, P.vel.z).multiplyScalar(0.12)); c.y = floor(c.x, c.z, P.pos.y); } side = [U.cos(a), U.sin(a)]; if (once(s, b, 0.02)) G.audio.play("open", c); if (once(s, b, 0.45)) { G.audio.play("tell", c); h.line = [mark(h, c.x, c.y, c.z, 1.25)]; }
      const gap = s < 0.98 ? 3.1 + U.sin(U.min(1, U.max(0, s - 0.8) / 0.18) * 1.57) * 0.5 : U.max(0.16, 3.6 - ((s - 0.98) / 0.13) * 3.5), up = U.min(1, s / 0.3); for (const [k, m] of l) { m.position.set(c.x + side[0] * k * gap, c.y - 2.9 * (1 - up) - U.max(0, s - 1.55) * 6, c.z + side[1] * k * gap); m.rotation.y = U.atan2(-side[0] * k, -side[1] * k); } if (h.line) h.line[0].visible = s < 1.1;
      if (once(s, b, 1.11)) { G.audio.play("thump", c); F.shake = U.max(F.shake, 0.55); F.ring(c.clone().setY(c.y + 1.2), 2.6, RED, 0.3); dust(c.x, c.y, c.z, 18); const x = P.pos.x - c.x, z = P.pos.z - c.z; if (!hit && U.abs(x * side[0] + z * side[1]) < 3.2 && U.abs(z * side[0] - x * side[1]) < 1.25 && P.pos.y < c.y + 2.3) hit = blow(e, 17, c.clone().add(G.v3(G.rand(-1, 1), 0, G.rand(-1, 1))), 8, 5); }
    }, (x, z) => { if (!h.line?.[0].visible) return false; const q = x - c.x, v = z - c.z; return U.abs(q * side[0] + v * side[1]) < 3.3 && U.abs(v * side[0] - q * side[1]) < 1.5; }); h.at = c;
  };
  X.clap = (e) => { const a = G.rand(6.28), st = e.stage || 1; press(e, a, 0); if (st > 1) press(e, a + 1.57, 1.15); if (st >= 3) press(e, a + 0.6, 2.3); };

  // ---- The corridor: a wall of doors comes across the floor, and only one of them is open ----
  const wall = (e, a, wait) => {
    const n = 9, W = 1.92, L = 11, V = 7.2 + (e.stage || 1) * 0.35, c = G.v3(), f = [-U.sin(a), -U.cos(a)], r = [U.cos(a), -U.sin(a)], l = []; let open = 4, hit = false, run = -L, lamp = null; const ready = 0.75, h = make(e, wait + ready + (L * 2) / V + 0.35, (t, dt, was) => {
      const s = t - wait, b = was - wait; if (s < 0) return; if (!l.length) { c.copy(P.pos); open = G.pick([2, 3, 5, 6]); for (let i = 0; i < n; i++) { const m = door(); m.rotation.y = a + U.PI; m.visible = i !== open; h.add(m); l.push(m); } lamp = mark(h, c.x, c.y, c.z, 0.9, GOLD); const glow = new T.Mesh(g.box(0.08, 2.7, 0.08), G.glow(GOLD)), two = glow.clone(); glow.position.set(-0.9, 1.35, 0); two.position.set(0.9, 1.35, 0); h.way = new T.Group(); h.way.rotation.y = a + U.PI; h.way.add(glow, two); h.add(h.way); G.audio.play("open", c); G.audio.play("tell", c); }
      const old = run; if (s > ready) run += V * dt; const up = U.min(1, s / 0.4) * G.clamp((L - run) * 1.2); for (let i = 0; i < n; i++) { const q = (i - 4) * W, x = c.x + f[0] * run + r[0] * q, z = c.z + f[1] * run + r[1] * q, y = floor(x, z, c.y); l[i].visible = i !== open && !over(x, z, c.y); l[i].position.set(x, y - 2.9 * (1 - up), z); if (i === open) { lamp.position.set(x, y + 0.1, z); h.way.position.set(x, y - 2.9 * (1 - up), z); } if (s > ready && U.random() < 0.09) dust(x, y, z, 1); }
      if (s > ready && !hit) { const x = P.pos.x - c.x, z = P.pos.z - c.z, al = x * f[0] + z * f[1], q = x * r[0] + z * r[1]; if (al >= old - 0.45 && al <= run + 0.45 && U.abs(q) < (n / 2) * W && U.abs(q - (open - 4) * W) > W * 0.62 && P.pos.y < c.y + 2.5 && P.pos.y > c.y - 3) hit = blow(e, 15, G.v3(P.pos.x - f[0], P.pos.y, P.pos.z - f[1]), 9, 4); }
    }, (x0, z0) => { if (!l.length) return false; const x = x0 - c.x, z = z0 - c.z, al = x * f[0] + z * f[1], q = x * r[0] + z * r[1]; return al > run - 0.6 && al < run + 9 && U.abs(q) < (n / 2) * W + 0.4 && U.abs(q - (open - 4) * W) > W * 0.5; }); h.at = c;
  };
  X.sweep = (e) => { const a = U.atan2(-(P.pos.x - e.pos.x), -(P.pos.z - e.pos.z)) + G.pick([0, 1.57, -1.57]), st = e.stage || 1; wall(e, a, 0); if (st >= 3 && e.phase > 0) wall(e, a + 1.57, 2.1); };

  // ---- The gallery: doors all round, each with something in it that throws. They break if he hits them, and breaking three knocks the breath out of their maker ----
  const taken = new Set(); X.reset = () => { for (const t of taken) { const i = t.sp.targets.indexOf(t); if (i >= 0) t.sp.targets.splice(i, 1); } taken.clear(); X.zones.length = 0; X.pull = null; };
  { const clear = F.clear; F.clear = () => { X.reset(); clear(); }; }
  X.gallery = (e) => {
    const n = 6, c = P.pos.clone(), sp = G.space, a0 = G.rand(6.28), l = []; let broken = 0, shots = 0; const drop = (q) => { const i = sp.targets.indexOf(q.t); if (i >= 0) sp.targets.splice(i, 1); taken.delete(q.t); }; G.audio.play("open", c); if (!X.told) { X.told = true; G.hud.say("Break the doors!"); }
    const h = make(e, 9, (t, dt, was) => {
      if (!l.length) for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, x = c.x + U.cos(a) * 7.4, z = c.z + U.sin(a) * 7.4, y = floor(x, z, c.y), m = new T.Group(), b = door(), eye = new T.Mesh(g.ico(0.24, 1), G.glow(RED)); b.castShadow = true; eye.position.set(0, 1.5, 0.16); m.add(b, eye); m.rotation.y = U.atan2(c.x - x, c.z - z); m.position.set(x, y - 3, z); h.add(m); const q = { m, eye, x, y, z, next: 1.25 + i * 0.42, t: { sp, pos: G.v3(x, y + 0.9, z), r: 0.9, onStaff() { if (q.dead) return; q.dead = true; drop(q); broken++; F.burst(G.v3(x, y + 1.3, z), GOLD, 1.7); F.puff(G.v3(x, y + 1.2, z), { n: 22, color: [W0, W1, 0x9a6a42], speed: 8, size: 0.3, grav: 12, life: 0.7 }); G.audio.play("crack"); F.spill(3, G.v3(x, y + 1, z), 0, 1); P.chain++; P.chainT = 2.8; if (broken === 3 && !out(e)) { const k = G.moves.react.kneel[0]; e.act = null; e.chain = 0; e.react = { kind: "kneel", clip: k, t: 0, dur: 2.4 }; e.wait = 1; e.hits = -6; e.rig.cut(0.1); G.audio.play("daze"); G.hud.say("He's winded!", "gold"); } } } }; sp.targets.push(q.t); taken.add(q.t); l.push(q); }
      for (const q of l) { q.m.visible = !q.dead; q.m.position.y = q.y - 3 * (1 - U.min(1, t / 0.45)) - U.max(0, t - 8.3) * 5; const w = q.next - t; q.eye.scale.setScalar(w < 0.45 && w > 0 ? 1 + (0.45 - w) * 2.6 : 0.8); if (!q.dead && t >= q.next && t < 8) { q.next += n * 0.42 + 0.5; if (G.shots.length < 14 && shots++ < 14) { const from = G.v3(q.x, q.y + 1.5, q.z); E.shoot(from, P.mid().sub(from).normalize(), 11, 9 * e.power, RED, e); G.audio.play("shoot", from); } } }
      if (t > 8.3) for (const q of l) if (taken.has(q.t)) drop(q);
    }); h.at = c; e.tricks = 6;
  };

  // ---- The draft: his own door blows open, and everything in the room leans toward it. Run against it ----
  X.draft = (e) => {
    // Across the room from him, where there's nothing in between
    const c = e.arena || P.pos, a0 = U.atan2(P.pos.z - c.z, P.pos.x - c.x) + U.PI, at = G.v3(); for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.2, -2.2, 3.1]) { at.set(c.x + U.cos(a0 + o) * 7, 0, c.z + U.sin(a0 + o) * 7); at.y = floor(at.x, at.z, c.y); if (U.abs(at.y - c.y) < 1.6 && !G.cast(P.mid(), at.clone().setY(at.y + 0.95), G.space)) break; } let hit = false; G.hud.say("The door's pulling!"); G.audio.play("open", at); const big = at.clone().setY(at.y + 2.9); E.portal(big, 3, 5.6);
    const h = make(e, 5.4, (t, dt) => {
      X.pull = null; const k = G.clamp((t - 0.7) / 0.5) * G.clamp((5.2 - t) * 2); if (k <= 0) return; const d = G.v3(at.x - P.pos.x, 0, at.z - P.pos.z), l = d.length() || 1; d.divideScalar(l); X.pull = [at, k]; if (!P.ride && !["seal", "dead"].includes(P.state) && P.act?.kind !== "dodge") { const to = P.pos.clone().addScaledVector(d, (P.grounded ? 3.5 : 2.4) * k * dt); if (!G.cast(P.mid(), to.clone().addScaledVector(d, P.r).setY(to.y + 0.95), G.space)) { P.pos.x = to.x; P.pos.z = to.z; } }
      if (U.random() < 0.8) { const w = G.rand(6.28), r = G.rand(5, 11), p = G.v3(at.x + U.cos(w) * r, at.y + G.rand(0.2, 2.6), at.z + U.sin(w) * r); F.puff(p, { n: 1, color: [0x9b3dff, 0xd9c9ff], go: big.clone().sub(p).setLength(11), drag: 0, speed: 0.3, size: 0.16, life: 0.5, spread: 0.05 }); }
      for (const s of G.space.enemies) if (!s.boss && !s.gone && G.flat(s.pos, at) < 1.7 && s.grounded) E.banish(s, d); // Shades go in too, if he can get them there
      if (!hit && l < 1.5 && P.pos.y < at.y + 3) { hit = blow(e, 20, at, 13, 6); G.audio.play("warp"); }
    }, (x, z) => U.hypot(x - at.x, z - at.z) < 4.5); h.at = at;
  };

  // ---- The floor: boards burst up square by square, then the squares between them. Move over, and back ----
  X.floor = (e) => {
    const c = P.pos.clone(), D = 3.1, sq = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) sq.push([i, j]); const rounds = 3, beat = 1.3; let hits = -1; const l = [], on = (q, n) => (((q[0] + q[1] + n) % 2) + 2) % 2 === 0;
    const h = make(e, 0.2 + rounds * beat + 0.7, (t, dt, was) => {
      if (!l.length) { for (const q of sq) { const x = c.x + q[0] * D, z = c.z + q[1] * D, y = floor(x, z, c.y), m = new T.Mesh(plankGeo(), wood); if (over(x, z, c.y)) continue; m.scale.set(1.7, 1, 1.7); m.rotation.y = (q[0] * 7 + q[1] * 3) % 3; h.add(m); const r = new T.Mesh(g.box(D * 0.94, 0.05, D * 0.94), G.glow(RED, 0.4)); r.position.set(x, y + 0.05, z); r.renderOrder = 3; h.add(r); l.push({ q, x, y, z, m, r, sp: 9 }); } }
      const n = U.floor((t - 0.2) / beat), s = t - 0.2 - n * beat, b = was - 0.2 - n * beat; for (const k of l) { const mine = n >= 0 && n < rounds && on(k.q, n); k.r.visible = mine && s < 0.95; if (k.r.visible) { const z = U.min(1, 0.3 + s); k.r.scale.set(z, 1, z); } if (mine && once(s, b, 0.95)) { k.sp = 0; dust(k.x, k.y, k.z, 4); if (hits !== n && U.abs(P.pos.x - k.x) < D * 0.47 && U.abs(P.pos.z - k.z) < D * 0.47 && P.pos.y < k.y + 1.3 && P.pos.y > k.y - 1.5) { if (blow(e, 15, G.v3(k.x, k.y, k.z), 4, 7)) hits = n; } } k.sp += dt; k.m.visible = k.sp < 0.6; k.m.position.set(k.x, k.y - 2 + 2 * U.min(1, k.sp / 0.07) - U.max(0, k.sp - 0.3) * 7, k.z); }
      if (n < rounds && once(s, b, 0.02)) G.audio.play("tell", c); if (n >= 0 && n < rounds && once(s, b, 0.95)) { G.audio.play("thump", c); F.shake = U.max(F.shake, 0.5); G.input.rumble(0.5, 0.3, 140); }
    }, (x, z) => l.some((k) => k.r.visible && U.abs(x - k.x) < D * 0.54 && U.abs(z - k.z) < D * 0.54)); h.at = c; e.tricks = 5;
  };

  // ---- Which one next. He's tidy: he uses everything he has before he repeats himself, and never the same trick twice running ----
  const DOES = { 1: [["line", "clap"]], 2: [["line", "sweep", "rain"], ["line", "sweep", "rain", "clap"]], 2.5: [["sweep", "rain", "gallery"], ["line", "clap", "gallery", "rain"], ["line", "sweep", "gallery", "clap", "rain"]], 3: [["line", "sweep", "rain"], ["draft", "gallery", "sweep", "line", "rain"], ["floor", "draft", "gallery", "sweep", "clap", "rain"]] };
  X.does = (e) => DOES[e.stage || 1][U.min(e.phase || 0, DOES[e.stage || 1].length - 1)];
  X.pick = (e) => { const all = X.does(e); if (e.bagOf !== all) { e.bagOf = all; e.bag = []; } if (!e.bag.length) { e.bag = [...all].sort(() => U.random() - 0.5); if (e.bag.at(-1) === e.trick && e.bag.length > 1) e.bag.reverse(); } return (e.trick = e.bag.pop()); };
  // The moment he's pushed back is when he changes the ground under the fight
  const TURN = { 1: ["clap", "line"], 2: ["sweep", "clap"], 2.5: ["gallery", "sweep"], 3: ["draft", "floor"] };
  X.turn = (e) => { const l = TURN[e.stage || 1]; e.turns = (e.turns ?? -1) + 1; e.then = e.trick = l[e.turns % l.length]; e.wait = 0.7; if (e.calls && e.turns % 2 === 0) e.calls = 0; };
  X.NAMES = ["line", "clap", "sweep", "gallery", "draft", "floor"];
  X.begin = (e, k, quick) => E.begin(e, k === "line" || k === "floor" ? "stomp" : "cast", { trick: k, quick });
})();
