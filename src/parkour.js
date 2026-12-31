// Getting about: catching ledges, climbing, swinging on bars, sliding on rails and lines, and being thrown a long way.
// While one of these has hold of Rowan, P.ride is set and nothing can hurt or drop you.
"use strict";
(() => {
  const P = G.player, F = G.fx, I = G.input, U = Math, A = G.anim, M = G.moves, AT = A.AT, R = P.rig, C = G.cam, buf = P.buf;
  const HANG = 1.66, REACH = 0.8, HIGH = 2.2, DEEP = 2.4;
  const sound = (n, a) => G.audio.play(n, null, a), face = (x, z) => U.atan2(-x, -z);
  const poses = {
    hang: A.pose({ pl: 0, z: -0.12, tilt: 0, torso: [0.04, 0, 0], hips: [0, 0, 0], head: [0.35, 0, 0], armL: [2.62, 0, -0.1, 0.32], armR: [2.62, 0, 0.1, 0.32], legL: [0.1, 0, -0.06, -0.25, -0.5], legR: [0.3, 0, 0.06, -0.7, -0.4], wR: 0, wL: 0 }),
    bar: A.pose({ pl: 0, torso: [0.12, 0, 0], hips: [0.1, 0, 0], head: [0.1, 0, 0], armL: [3, 0, -0.1, 0.05], armR: [3, 0, 0.1, 0.05], legL: [0.2, 0, -0.05, -0.15, -0.6], legR: [0.05, 0, 0.05, -0.1, -0.6], wR: 0, wL: 0 }),
    zip: A.pose({ pl: 0, tilt: 0.2, torso: [0.05, 0, 0], hips: [0.1, 0, 0], head: [-0.1, 0, 0], p: [0, 0.86, -0.06], d: [1, 0.02, 0], legL: [0.7, 0, -0.08, -0.7, -0.3], legR: [0.45, 0, 0.08, -0.5, -0.4], wR: 1, wL: 1 }),
    rail: A.pose({ pl: 1, yaw: -1.05, hips: [0, 0, 0], torso: [-0.4, 0.5, 0], head: [0.25, 0.6, 0], legL: [0.75, 0, -0.45, -1.15, 0.4], legR: [0.35, 0, 0.55, -1.05, 0.55], armL: [0.7, 0, -1.25, 0.35], armR: [-0.2, 0, 1.15, 0.3], wR: 0, wL: 0, d: [0.5, 0.35, 0.8] }),
  };
  const climbs = G.shuffle(M.climb, 1), vaults = G.shuffle(M.vault, 1), backs = G.shuffle(M.back, 1);

  // How far down is it? True when stepping there would be a real fall
  const deep = (P.deep = (x, z, y = P.pos.y) => G.foes.floorAt(x, z, y) < y - DEEP);
  const take = (kind, o) => { P.act = null; P.ride = { kind, t: 0, ...o }; P.state = kind; P.grounded = false; P.vel.set(0, 0, 0); P.lip = null; P.jumped = P.airHits = 0; P.airDone = P.dove = P.dashed = false; for (const k in buf) buf[k] = 0; R.cut(0.07); return P.ride; };
  const free = (x, y, z, jumped = 1) => { P.ride = null; P.peak = P.pos.y; P.hops = 0; P.state = "air"; P.grounded = false; P.vel.set(x, y, z); P.jumped = jumped; P.coyote = 0; P.holdY = false; P.leapPose = null; P.skip = 0.3; R.now[AT.tilt] = G.wrap(R.now[AT.tilt]); R.cut(0.1); };

  // ---- Ledges ----
  const holds = (b) => b.solid && !b.ice && !b.thin && !b.tree && b.max.x - b.min.x > 0.6 && b.max.z - b.min.z > 0.6; // Nobody holds on to ice: miss the jump on the Frost Door's slide, and he falls
  // The nearest bit of a box's edge: which way it faces, and the height of its lip
  const edge = (b, p) => {
    const cx = G.clamp(p.x, b.min.x, b.max.x), cz = G.clamp(p.z, b.min.z, b.max.z), l = p.x - b.min.x, r = b.max.x - p.x, f = p.z - b.min.z, k = b.max.z - p.z; let nx = 0, nz = 0;
    if (l > 0 && r > 0 && f > 0 && k > 0) { const m = U.min(l, r, f, k); if (m === l) nx = -1; else if (m === r) nx = 1; else if (m === f) nz = -1; else nz = 1; } else if (U.abs(p.x - cx) > U.abs(p.z - cz)) nx = U.sign(p.x - cx); else nz = U.sign(p.z - cz);
    const half = nx ? (b.max.z - b.min.z) / 2 : (b.max.x - b.min.x) / 2, along = G.clamp(nx ? p.z - (b.min.z + b.max.z) / 2 : p.x - (b.min.x + b.max.x) / 2, -half + 0.32, half - 0.32); return { b, nx, nz, half, along };
  };
  const spot = (e, out, up = 0) => { const b = e.b, x = e.nx ? (e.nx > 0 ? b.max.x : b.min.x) : (b.min.x + b.max.x) / 2 + e.along, z = e.nx ? (b.min.z + b.max.z) / 2 + e.along : e.nz > 0 ? b.max.z : b.min.z; return G.v3(x + e.nx * out, G.topAt(b, x, z) + up, z + e.nz * out); };
  // Somewhere to stand once you're up
  const room = (e) => { const q = spot(e, -0.45); for (const b of G.space.near(q.x, q.z, 0.3)) if (b !== e.b && b.solid && q.x > b.min.x - 0.2 && q.x < b.max.x + 0.2 && q.z > b.min.z - 0.2 && q.z < b.max.z + 0.2 && b.min.y < q.y + 1.5 && G.topAt(b, q.x, q.z) > q.y + 0.45) return false; return !G.space.outside || G.space.ground(q.x, q.z) < q.y + 0.4; };
  const grab = (e, fell) => { const from = P.pos.clone(), w = P.vel.length(); P.rush = 0; P.sprint = false; const r = take("hang", { e, from, fell, sway: U.min(1, w / 12) + 0.25, ph: 0 }); r.yaw = face(-e.nx, -e.nz); sound("grab"); I.rumble(0.25, 0.5, 90); const q = spot(e, 0); F.puff(q, { n: 8, color: 0xd9cdb0, dark: 0.6, speed: 2, size: 0.22, life: 0.35 }); return true; };
  const climb = (r, low) => { const e = r.e; let c = (low ? vaults : climbs)(); if (U.random() < 0.5) c = c.flip; Object.assign(r, { kind: "climb", t: 0, clip: c, from: P.pos.clone(), low }); P.state = "climb"; R.cut(0.05); sound("climb"); };

  // In the air: is there anything to hold on to?
  P.seek = (dt, wx, wz) => {
    P.skip = (P.skip || 0) - dt; if (P.lip) P.lip.t += dt; const a = P.act, sp = G.space, push = U.hypot(wx, wz);
    // A slam goes through, unless there's nothing below to hit
    if (a?.name === "slam" && !deep(P.pos.x, P.pos.z)) return false;
    if (P.skip > 0 || P.hang > 0 || a?.kind === "hurt" && a.t < 0.2 || a?.kind === "attack" && a.t / a.clip.dur < a.clip.free) return false;
    if (seekBar() || seekRail(wx, wz)) return true;
    // Walked off by mistake: turn round and catch the edge
    if (P.lip && P.lip.t > 0.09 && P.vel.y < 0) { const b = P.lip.b; if (holds(b)) { const e = edge(b, P.pos), q = spot(e, 0.36); if (G.flat(q, P.pos) < U.max(2.6, U.hypot(P.vel.x, P.vel.z) * 0.15) && q.y - P.pos.y < 2.6 && deep(q.x, q.z, q.y) && deep(P.pos.x, P.pos.z, q.y) && room(e)) return grab(e, true); } P.lip = null; }
    if (P.vel.y > 2.4) return false; let best = null, bd = 9;
    for (const b of sp.near(P.pos.x, P.pos.z, 0.34 + REACH)) {
      if (!holds(b)) continue; const cx = G.clamp(P.pos.x, b.min.x, b.max.x), cz = G.clamp(P.pos.z, b.min.z, b.max.z), d = U.hypot(P.pos.x - cx, P.pos.z - cz); if (d < 1e-4 || d > P.r + REACH) continue;
      const e = edge(b, P.pos), q = spot(e, 0.36), up = q.y - P.pos.y; if (up < 0.35 || up > HIGH || (up < 1 && P.vel.y > 0.5)) continue; const into = push > 0.3 ? -(wx * e.nx + wz * e.nz) / push : 0, going = -(P.vel.x * e.nx + P.vel.z * e.nz), far = deep(q.x, q.z);
      if (into < 0.25 && !(far && into > -0.3 && going > -1)) continue; if (d > P.r + 0.25 && going < 0.5 && into < 0.5 || !far && into < 0.6 || !room(e)) continue; if (d + (1 - into) < bd) { bd = d + (1 - into); best = { e, up, into }; }
    }
    if (!best) return false; if (best.up < 1.05 && best.into > 0.3) { const r = take("hang", { e: best.e, from: P.pos.clone(), sway: 0, ph: 0, yaw: face(-best.e.nx, -best.e.nz) }); climb(r, true); return true; } return grab(best.e, false);
  };

  // Running into something about waist high: over or onto it without breaking stride
  P.hop = (b, wx, wz) => { const up = G.topAt(b, P.pos.x, P.pos.z) - P.pos.y; if (!holds(b) || b.top || up < 0.45 || up > 1.2 || G.foes.fight) return false; const e = edge(b, P.pos); if (-(wx * e.nx + wz * e.nz) < 0.7 || !room(e)) return false; const r = take("hang", { e, from: P.pos.clone(), sway: 0, ph: 0, yaw: face(-e.nx, -e.nz) }); climb(r, true); return true; };

  // ---- Bars ----
  const hands = () => G.v3(P.pos.x, P.pos.y + 1.7, P.pos.z);
  const seekBar = () => { const h = hands(); for (const b of G.space.bars) { if (b.off > 0) continue; const s = G.clamp((h.x - b.p.x) * b.dir.x + (h.z - b.p.z) * b.dir.z, -b.half, b.half), x = b.p.x + b.dir.x * s, z = b.p.z + b.dir.z * s; if (U.hypot(h.x - x, h.y - b.p.y, h.z - z) > 1.25) continue; const fx = -b.dir.z, fz = b.dir.x, v = P.vel.x * fx + P.vel.z * fz, g = U.abs(v) > 1 ? U.sign(v) : -U.sin(P.yaw) * fx - U.cos(P.yaw) * fz > 0 ? 1 : -1; const r = take("bar", { b, s, f: { x: fx * g, z: fz * g }, a: -0.7, w: 7 + U.min(3, U.abs(v) * 0.2), turns: 0 }); r.yaw = face(r.f.x, r.f.z); sound("grab"); sound("whoosh"); I.rumble(0.3, 0.5, 110); return true; } return false; };
  // ---- Rails to stand on, and lines to hang from ----
  G.track = (pts, hang) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, cum, len: cum[cum.length - 1], hang, off: 0, at(s, out = G.v3()) { let i = 1; while (i < pts.length - 1 && cum[i] < s) i++; return out.lerpVectors(pts[i - 1], pts[i], G.clamp((s - cum[i - 1]) / (cum[i] - cum[i - 1]))); }, dir(s) { let i = 1; while (i < pts.length - 1 && cum[i] < s) i++; return G.v3().subVectors(pts[i], pts[i - 1]).normalize(); } }; };
  const DROP = 1.86, t0 = G.v3();
  const seekRail = (wx, wz) => {
    for (const r of G.space.rails) { let d0 = r.dir(0); if (r.off > 0) continue; const y = P.pos.y + (r.hang ? DROP : 0), a = r.pts[0]; if (U.abs(P.pos.x - a.x) > r.len + 3 || U.abs(P.pos.z - a.z) > r.len + 3) continue;
      const push = U.hypot(wx, wz), near = U.hypot(P.pos.x - a.x, P.pos.z - a.z); let s = -1, back = 0; const z = r.pts.at(-1); if (r.hang ? near < 1.25 && P.pos.y < a.y && P.pos.y > a.y - 4.4 && push > 0.3 && (wx * d0.x + wz * d0.z) / push > 0.3 : near < 1.9 && U.abs(y - a.y) < 1.4 && push > 0.3 && (wx * d0.x + wz * d0.z) / push > 0.2) s = 0.05;
      else if (!r.hang && U.hypot(P.pos.x - z.x, P.pos.z - z.z) < 1.9 && U.abs(y - z.y) < (P.grounded ? 2.6 : 1.4) && push > 0.3 && (d0 = r.dir(r.len), (wx * d0.x + wz * d0.z) / push < -0.2)) { s = r.len - 0.05; back = -1; }
      else if (!P.grounded && P.vel.y < 3) { let bd = 1; const wide = r.hang ? 2.3 : 1.3; for (let q = 0; q < r.len - (r.hang ? 2 : 0.4); q += 0.7) { r.at(q, t0); const d = U.hypot(P.pos.x - t0.x, (y - t0.y) * 0.8, P.pos.z - t0.z) / wide; if (d < bd) { bd = d; s = q; } } }
      if (s < 0) continue; P.catch(r, s, back); return true; } return false; };
  // Take hold: up to the line in a quick pull, then away
  P.catch = (r, s = 0.05, way = 0) => { const v = U.hypot(P.vel.x, P.vel.z), d = r.dir(s), push = U.hypot(I.move.x, I.move.y) > 0.3, w = push ? P.want : v > 2 ? face(P.vel.x, P.vel.z) : P.yaw; // Lines you hang from only run downhill. A rail goes whichever way you're facing
    if (!way) way = r.hang || s < 0.2 || -U.sin(w) * d.x - U.cos(w) * d.z >= 0 ? 1 : -1; take("rail", { rail: r, s, way, v: U.max(9, v), n: 0, from: P.pos.clone() }); sound("grab"); I.rumble(0.3, 0.6, 120); };
  // Letting go of a line or a bar rests it for a moment, so you don't grab it straight back. Falling clears that at once
  P.rested = (dt = 9) => { for (const l of [G.space.rails, G.space.bars]) for (const q of l) if (q.off > 0) q.off -= dt; };
  // On foot, only the start of a rail counts
  P.board = (wx, wz) => G.space.rails.length && !G.foes.fight && seekRail(wx, wz);

  // Thrown from here to there in an arc. late: straight up first, then across
  P.fling = (to, high, time, o = {}) => { take("fly", { a: P.pos.clone(), b: to.clone(), high, T: time, ...o }); P.ride.yaw = face(to.x - P.pos.x, to.z - P.pos.z); P.ride.clip = G.pick(M.flip); sound("pad"); sound("whoosh"); I.rumble(0.6, 0.8, 220); C.punch = -0.8; };

  P.rideStep = (dt, mag, wx, wz) => {
    const r = P.ride, was = P.pos.clone(); r.t += dt; P.safe = U.max(P.safe, 0.25); P.calm = U.max(P.calm, 0);
    if (r.kind === "hang") {
      const e = r.e, b = e.b; if (!b.solid) { free(0, 0, 0); return; } const into = mag > 0.35 ? -(wx * e.nx + wz * e.nz) / mag : 0, side = e.nx ? wz : wx, q = spot(e, 0.36, -HANG), k = U.min(1, r.t / (r.fell ? 0.13 : 0.07)); P.pos.lerpVectors(r.from, q, k * (2 - k)); P.yaw = G.dampAng(P.yaw, r.yaw, 26, dt); r.sway *= U.exp(-2.6 * dt);
      if (k >= 1 && mag > 0.35 && U.abs(into) < 0.75) { const n = G.clamp(e.along + U.sign(side) * dt * 3.2, -e.half + 0.32, e.half - 0.32), old = e.along; e.along = n; if (!room(e)) e.along = old; r.ph += U.abs(e.along - old) * 5; r.dirn = U.sign(side) * (e.nx ? e.nx : -e.nz); }
      if (r.t < 0.09) return; if (buf.b > 0) { buf.b = 0; free(e.nx * 2, 0, e.nz * 2); P.skip = 0.7; return; }
      if (buf.y > 0 && into < -0.2) { buf.y = 0; P.pos.y += 0.5; P.yaw = P.want; free(wx * 11, 11, wz * 11); P.leapPose = null; const c = backs(); P.yaw = r.yaw; P.start("flip", U.random() < 0.5 ? c : c.flip, { fade: 0.05 }); P.act.wall = true; sound("jump"); sound("spring"); return; }
      if (into > 0.35 && (!r.fell || r.t > 0.18) || buf.y > 0 || buf.x > 0 || buf.a > 0) climb(r, false);
    } else if (r.kind === "climb") {
      const u = U.min(1, r.t / r.clip.dur), e = r.e; if (!e.b.solid) { free(0, 0, 0); return; } const q = spot(e, -0.5, 0.01), y = G.smooth(0, r.low ? 0.45 : 0.62, u), h = G.smooth(r.low ? 0.1 : 0.32, 0.95, u); P.pos.set(G.lerp(r.from.x, q.x, h), G.lerp(r.from.y, q.y, y) + U.sin(u * U.PI) * (r.clip.hop || 0), G.lerp(r.from.z, q.z, h)); P.yaw = G.dampAng(P.yaw, r.yaw, 26, dt);
      if (u >= 1 || (u > 0.72 && mag > 0.4 && h > 0.7)) { P.ride = null; P.pos.y = q.y; P.state = "ground"; P.grounded = true; P.jumped = 0; P.coyote = 0.1; const v = mag > 0.3 ? 8.5 : 0; P.vel.set(wx * v, 0, wz * v); R.now[AT.flip] = G.wrap(R.now[AT.flip]); R.cut(0.09); }
    } else if (r.kind === "bar") {
      const b = r.b, top = U.cos(r.a); r.w = G.damp(r.w, 9.6 + top * 2.4, 5, dt); r.a += r.w * dt; const L = HANG + 0.04, x = b.p.x + b.dir.x * r.s, z = b.p.z + b.dir.z * r.s; P.pos.set(x + r.f.x * U.sin(r.a) * L, b.p.y - U.cos(r.a) * L, z + r.f.z * U.sin(r.a) * L); P.yaw = r.yaw; const n = U.floor((r.a + U.PI) / (2 * U.PI)); if (n > r.turns) { r.turns = n; sound("swing", n); }
      const go = mag > 0.3 && (wx * r.f.x + wz * r.f.z) / mag, at = r.a % (2 * U.PI); if (buf.y > 0) r.go = true; if (go < -0.4 && !r.go) { r.f.x *= -1; r.f.z *= -1; r.a = -G.wrap(r.a); r.turns = 0; r.yaw += U.PI; return; }
      if ((r.go || (go > 0.3 && r.a > 5)) && at > 0.75 && at < 1.5) { b.off = 0.6; const f = r.f; buf.y = 0; free(f.x * 11.5, 10.5, f.z * 11.5); P.pos.y = U.max(P.pos.y, b.p.y - 1.2); const c = G.pick(M.flip); P.start("flip", U.random() < 0.5 ? c : c.flip, { fade: 0.08 }); sound("spring"); I.rumble(0.2, 0.6, 100); F.puff(P.mid(), { n: 10, color: [0x9ff5ff, 0xffffff], speed: 4, size: 0.2, life: 0.35 }); }
    } else if (r.kind === "rail") {
      const l = r.rail; r.v = G.damp(r.v, l.hang ? 25 : 19, 1.6, dt); r.s += r.v * dt * r.way; const d = l.dir(G.clamp(r.s, 0.01, l.len)).multiplyScalar(r.way); l.at(G.clamp(r.s, 0, l.len), P.pos); if (l.hang) P.pos.y -= DROP; else P.pos.y += 0.06; if (r.t < 0.2) { const k = r.t / 0.2; P.pos.lerpVectors(r.from, P.pos.clone(), k * (2 - k)); } r.lean = G.damp(r.lean || 0, G.clamp(G.wrap(face(d.x, d.z) - P.yaw) * 6, -0.6, 0.6), 7, dt); P.yaw = G.dampAng(P.yaw, face(d.x, d.z), 14, dt); if (C.idle > 0.4) C.yaw = G.dampAng(C.yaw, P.yaw, 2.6, dt);
      if ((r.n -= dt) < 0) { r.n = 0.085; sound(l.hang ? "zip" : "grind"); } const p = l.at(G.clamp(r.s, 0, l.len)); F.puff(p, { n: 2, color: l.hang ? [0xffe2a0, 0xffffff] : [0x7ff7ff, 0xffffff, 0xffd257], speed: 3.4, up: 1.4, size: 0.12, life: 0.35, grav: 9 }); if (U.random() < dt * 30) F.wind(P.pos, d); P.rush = 0.9;
      if (buf.y > 0) { buf.y = 0; l.off = 0.7; free(d.x * r.v * 0.8, 10.4, d.z * r.v * 0.8); sound("jump"); } else if (r.s <= 0) { l.off = 1; free(d.x * 5.5, 5, d.z * 5.5); P.start("flip", M.flip[0], { fade: 0.08 }); sound("spring"); } else if (r.s >= l.len) { l.off = 1; free(d.x * (l.hang ? 9 : 12), l.hang ? 2 : 8.5, d.z * (l.hang ? 9 : 12)); if (!l.hang) { const c = G.pick(M.flip); P.start("flip", c, { fade: 0.08 }); sound("spring"); } }
    } else if (r.kind === "fly") {
      const u = U.min(1, r.t / r.T), h = r.late ? u * u * u : u; P.pos.set(G.lerp(r.a.x, r.b.x, h), r.late ? G.lerp(r.a.y, r.b.y, 1 - (1 - u) ** 2) + U.sin(u * U.PI) * r.high : G.lerp(r.a.y, r.b.y, u) + 4 * u * (1 - u) * r.high, G.lerp(r.a.z, r.b.z, h)); P.yaw = G.dampAng(P.yaw, r.yaw, 9, dt); if (U.random() < dt * 40) F.puff(P.pos, { n: 1, color: [0x9ff5ff, 0xffffff], speed: 0.6, size: 0.3, life: 0.5 });
      if (u >= 1) { const x = r.b.x - r.a.x, z = r.b.z - r.a.z, l = U.hypot(x, z) || 1; free((x / l) * 3, -3, (z / l) * 3); return; }
    }
    if (dt > 0 && P.ride) P.vel.copy(P.pos).sub(was).divideScalar(dt).clampLength(0, 26);
  };
  P.ridePose = (out, t) => {
    // The body rises to meet whatever the hands are on
    const r = P.ride, up = { hang: -0.03, bar: -0.01 }[r.kind] || (r.kind === "rail" && r.rail.hang ? 0.23 : 0); R.lift = G.lerp(R.lift || 0, up, 0.4); if (r.kind === "climb") return A.at(r.clip, G.clamp(r.t / r.clip.dur), out);
    if (r.kind === "fly") { const u = r.t / r.T, n = G.clamp((u - 0.1) / 0.75); return A.at(r.clip, n, out); }
    out.set(poses[r.kind === "rail" ? (r.rail.hang ? "zip" : "rail") : r.kind]);
    if (r.kind === "hang") { const s = U.sin(r.t * 7.5) * r.sway + U.sin(t * 1.7) * 0.04; out[AT.legL] += s * 0.8; out[AT.legR] += s * 0.65; out[AT.hips] += s * 0.25; const q = U.sin(r.ph); out[AT.armL + 2] -= 0.22 * U.max(0, q); out[AT.armR + 2] += 0.22 * U.max(0, -q); out[AT.legL + 2] -= 0.2 * U.abs(U.cos(r.ph)) * (r.ph ? 1 : 0); }
    else if (r.kind === "bar") { out[AT.tilt] = r.a; const s = U.sin(r.a); out[AT.legL] += 0.35 + s * 0.35; out[AT.legR] += 0.3 + s * 0.3; out[AT.torso] += s * 0.12; }
    else { const s = U.sin(r.t * 5) * 0.06; out[AT.roll] = (r.lean || 0) * (r.rail.hang ? 0.8 : 0.6) + s; if (r.rail.hang) { out[AT.legL] += U.sin(r.t * 3.2) * 0.18; out[AT.legR] += U.sin(r.t * 3.2 + 0.7) * 0.18; out[AT.tilt] = 0.14 + G.clamp((r.v - 10) * 0.018, 0, 0.3); } else { out[AT.bob] = s * 0.4; out[AT.armL + 2] += s * 3; out[AT.armR + 2] += s * 3; } }
  };
  // Never let an attack, a dodge, a knock or a careful step carry you over a long drop
  P.mind = (dt) => { const v = P.vel, l = U.hypot(v.x, v.z); P.brink = false; if (G.space.enemies.some((e) => !e.gone && P.pos.y - e.pos.y > 1.5 && P.pos.y - e.pos.y < 6 && G.flat(e.pos, P.pos) < 9) && G.foes.floorAt(P.pos.x + (v.x / (l || 1)) * 0.5, P.pos.z + (v.z / (l || 1)) * 0.5, P.pos.y) > P.pos.y - 6) return; // They're just below: down is where the fight is
    if (l < 0.05) { const f = 0.42; P.brink = deep(P.pos.x - U.sin(P.yaw) * f, P.pos.z - U.cos(P.yaw) * f); return; } const k = dt + 0.32 / l, x = P.pos.x + v.x * k, z = P.pos.z + v.z * k; if (!deep(x, z)) return; P.brink = true; const okX = !deep(x, P.pos.z), okZ = !deep(P.pos.x, z); if (okX && U.abs(v.x) > 0.01) v.z = 0; else if (okZ && U.abs(v.z) > 0.01) v.x = 0; else v.x = v.z = 0; };
  // The last solid place you stood, to come back to after a fall
  P.mark = () => { const b = P.floor; if (!b || b.moves || b.shaky || !P.grounded) return; const { x, y, z } = P.pos; for (const [a, c] of [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) if (deep(x + a, z + c)) return; P.last = { x, y, z, sp: G.space }; };
})();
