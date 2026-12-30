// The glider: a sail that opens from the staff. B in the air opens it, and B again folds it. player.js calls these from its own steps.
"use strict";
(() => {
  const T = THREE, P = G.player, U = Math, A = G.anim, AT = A.AT, R = P.rig, F = G.fx;
  // Out on the land it carries you a long way. Behind the doors the air is thin, so it's a slower way down and not a way round the climb
  const OUT = { sink: 2.3, speed: 14, keep: 0.28 }, IN = { sink: 5.4, speed: 8.5, keep: 1.6 }, LOW = 1.1, TURN = 2.5;
  P.glide = null;

  // ---- The sail ----
  const NX = 18, NZ = 6, HALF = 1.85, pos = new Float32Array((NX + 1) * (NZ + 1) * 3), col = new Float32Array(pos.length), idx = [], ge = new T.BufferGeometry(), root = new T.Group(), sail = new T.Group();
  { const C = (h) => new T.Color(h), teal = C(0x1d6a80), deep = C(0x123f56), cream = C(0xf0dfb4), gold = C(0xe2a23a), c = new T.Color(); for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = U.abs(i / NX - 0.5) * 2, v = j / NZ; c.copy(teal).lerp(deep, v * 0.7); if (U.abs(u - 0.5) < 0.09) c.copy(cream); if (j === 0) c.copy(gold); if (j === NZ) c.copy(deep).lerp(cream, 0.25); c.toArray(col, (j * (NX + 1) + i) * 3); if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } } }
  ge.setAttribute("position", new T.BufferAttribute(pos, 3)); ge.setAttribute("normal", new T.BufferAttribute(new Float32Array(pos.length), 3)); ge.setAttribute("color", new T.BufferAttribute(col, 3)); ge.setIndex(idx);
  const cloth = new T.Mesh(ge, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0x0c2a34 })); cloth.castShadow = true; cloth.frustumCulled = false; sail.add(cloth);
  const line = (y, z) => ({ y, z }), ribs = [], cords = [], brass = new T.MeshLambertMaterial({ color: 0xd9a441 }), rope = new T.MeshLambertMaterial({ color: 0xd8c49a }), rod = new T.CylinderGeometry(1, 1, 1, 6);
  // How the cloth lies: arched from side to side, curved from front to back, tips swept, the back edge loose
  const lie = (u, v, t, open, out) => { const a = U.abs(u), sweep = a * a * 0.42, long = 1.18 - a * a * 0.62, scallop = v * 0.1 * U.sin(a * U.PI * 3) ** 2, loose = v * v * (U.sin(t * 17 + a * 7 + v * 3) * 0.035 + U.sin(t * 29 + u * 11) * 0.014); out.set(u * HALF * open, 0.5 + 0.18 * U.sin(U.min(1, v * 1.5) * U.PI * 0.62) - a * a * 0.5 * open + loose + (1 - open) * 0.2, -0.62 + sweep + v * long * (0.45 + 0.55 * open) - scallop); return out; };
  for (const u of [-1, -0.5, 0, 0.5, 1]) for (const [v0, v1] of [[0, 0.5], [0.5, 1]]) { const m = new T.Mesh(rod, brass); m.castShadow = true; sail.add(m); ribs.push({ m, u: u * 0.985, v0, v1 }); }
  for (const s of [-1, 1]) for (const v of [0.05, 0.75]) { const m = new T.Mesh(rod, rope); sail.add(m); cords.push({ m, s, v }); }
  const tips = [A.trail(0x9ff5ff, 40), A.trail(0x9ff5ff, 40)]; root.add(sail); root.visible = false; G.actors.add(root, ...tips.map((q) => q.mesh));
  const a = G.v3(), b = G.v3(), d = G.v3(), up = G.v3(0, 1, 0), between = (m, p, q, r) => { d.subVectors(q, p); const l = d.length() || 0.001; m.position.copy(p).addScaledVector(d, 0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(up, d.divideScalar(l)); };
  let open = 0, vel = 0, bank = 0;

  // ---- Opening and folding ----
  const floor = () => { const sea = G.space.water(P.pos.x, P.pos.z, P.pos.y); return U.max(G.foes.floorAt(P.pos.x, P.pos.z, P.pos.y), sea ?? -1e3); };
  const fold = (P.fold = () => { if (!P.glide) return; P.glide = null; G.audio.play("dodge"); F.puff(P.mid().setY(P.pos.y + 2), { n: 6, color: 0xf0dfb4, dark: 0.3, speed: 2, size: 0.2, life: 0.3 }); });
  P.sail = () => {
    if (P.glide) { fold(); P.leapPose = null; R.cut(0.12); return true; } if (P.act?.kind === "hurt" || P.pos.y - floor() < LOW) return false;
    P.act = null; P.lip = null; P.holdY = false; P.hang = 0; P.glide = { t: 0, turn: 0 }; vel = 3; R.cut(0.09); R.sq = 0.12; G.audio.play("whoosh"); G.input.rumble(0.25, 0.5, 110); F.ring(P.mid().setY(P.pos.y + 1.9), 1.7, 0x9ff5ff, 0.25); for (const q of tips) q.clear(); P.flights = (P.flights || 0) + 1; return true;
  };
  // Jump, while it's open: he hauls on the bar and the sail beats once, for a small lift, as often as he likes. Out on the land he can climb on it. Behind the doors the air is thin, and it only holds him level for a moment, so the climbs there are still climbs
  P.waft = () => {
    const q = P.glide, out = G.space.outside; if (!q || q.t < 0.12 || (q.k ?? 9) < 0.4) return; q.k = 0;
    P.vel.y = out ? 8 : 3; vel = -11; R.sq = 0.16; G.audio.play("spring"); G.input.rumble(0.3, 0.5, 110); F.ring(P.mid().setY(P.pos.y + 1.4), 2.1, 0x9ff5ff, 0.3, true); F.puff(P.mid().setY(P.pos.y + 1.2), { n: 14, color: [0x9ff5ff, 0xffffff], speed: 3, up: -4, size: 0.26, life: 0.45 });
  };
  // Anything else he does folds it: landing, swimming, a hit, a ledge, a swing of the staff
  P.gliding = () => { if (P.glide && (P.grounded || P.ride || P.state !== "air" || P.act)) fold(); return !!P.glide; };
  P.glideStep = (dt, mag) => {
    const q = P.glide, k = G.space.outside ? OUT : IN, now = U.hypot(P.vel.x, P.vel.z), v = (q.v = q.v === undefined || now > q.v + 1.5 || now < q.v * 0.55 - 1 ? now : q.v), off = mag > 0.25 ? G.wrap(P.want - P.yaw) : 0, back = U.abs(off) > 2.1; q.t += dt; if (q.k !== undefined) q.k += dt; if (q.t <= dt && v > 3) P.yaw = U.atan2(-P.vel.x, -P.vel.z);
    // The stick turns him, and holding back slows him to turn tighter. Speed he brings with him wears off slowly
    const turn = G.clamp(off * 3, -1, 1) * TURN * U.max(mag, 0.4) * (back ? 1.5 : 1) * (mag > 0.25 ? 1 : 0); q.turn = G.damp(q.turn, turn, 7, dt); P.yaw = G.wrap(P.yaw + q.turn * dt);
    // A sprint lasts as long as he keeps pushing, the same as on foot. Behind the doors it wears off
    const aim = back ? k.speed * 0.45 : P.sprint && mag > 0.25 && G.space.outside ? U.max(k.speed, P.top) : mag > 0.25 ? k.speed : k.speed * 0.72, s = G.damp(v, aim, v > aim ? (back ? 2.2 : k.keep) : 2.4, dt); q.v = s; let x = -U.sin(P.yaw) * s, z = -U.cos(P.yaw) * s;
    // Far out over the sea the wind turns him back
    if (G.space.outside) { const l = U.hypot(P.pos.x, P.pos.z), far = l - 1230; if (far > 0) { const ox = P.pos.x / l, oz = P.pos.z / l, w = x * ox + z * oz, most = 8 - far * 0.35; if (w > most) { x += ox * (most - w); z += oz * (most - w); } } }
    P.vel.x = G.damp(P.vel.x, x, 9, dt); P.vel.z = G.damp(P.vel.z, z, 9, dt);
    if (P.vel.y > -k.sink) P.vel.y = U.max(-k.sink, P.vel.y - 15 * dt); else P.vel.y = G.damp(P.vel.y, -k.sink, 7, dt);
    P.peak = P.pos.y; if (v > 15 && U.random() < dt * 26) F.wind(P.pos, P.vel);
  };

  // ---- How he hangs from it ----
  P.glidePose = (out, t, dt) => {
    const q = P.glide, f = G.clamp(U.hypot(P.vel.x, P.vel.z) / 16), s = U.sin(t * 2.3), c = U.sin(t * 3.7 + 1), kt = q.k ?? q.t, kick = U.exp(-kt * 5) * U.sin(kt * 11); bank = G.damp(bank, G.clamp(-q.turn * 0.2, -0.5, 0.5), 6, dt);
    A.set(out, { pl: 0, bob: 0, tilt: -0.28 - f * 0.55 + kick * 0.5, roll: -bank * 0.9 + s * 0.025, yaw: 0, flip: 0, side: 0, z: 0, hips: [-0.06, 0, 0], torso: [0.1 + f * 0.1, 0, bank * 0.3], head: [0.25 + f * 0.4, -bank * 0.5, 0], p: [0, 0.8, -0.16], d: [1, 0, 0], wR: 1, wL: 1, legL: [-0.12 + s * 0.09 + kick * 0.5, 0, -0.07, -0.28 - c * 0.12, -0.6], legR: [0.2 - s * 0.09 + kick * 0.4, 0, 0.07, -0.62 + c * 0.12, -0.6] });
  };
  P.sailLean = () => root.rotation.z; // Below 0 is down on the right
  P.glideDraw = (dt, staff) => {
    const on = !!P.glide, h = U.min(dt, 0.033); if (on) { vel += (1 - open) * 420 * h; vel *= U.exp(-17 * h); open = G.clamp(open + vel * h, 0.05, 1.15); } else open = U.max(0, open - dt * 9); for (const q of tips) q.update(dt, 2.2); root.visible = open > 0.04 && P.rig.root.visible; if (!root.visible) return;
    staff.updateWorldMatrix(true, false); staff.localToWorld(a.set(0, 0.07, 0)); root.position.copy(a); root.rotation.set(0.34 + G.clamp(P.vel.y * 0.012, -0.1, 0.1), P.yaw, -bank, "YXZ"); /* Into the turn, the way he leans: the wing on the inside goes down */ const t = G.world.U.uTime.value; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) lie((i / NX - 0.5) * 2, j / NZ, t, open, a).toArray(pos, (j * (NX + 1) + i) * 3); ge.attributes.position.needsUpdate = true; ge.computeVertexNormals();
    for (const r of ribs) between(r.m, lie(r.u, r.v0, t, open, a), lie(r.u, r.v1, t, open, b), r.v0 ? 0.013 : 0.02); for (const r of cords) between(r.m, a.set(r.s * 0.62, 0, 0), lie(r.s * 0.5, r.v, t, open, b), 0.008);
    if (on && dt > 0 && U.hypot(P.vel.x, P.vel.z) > 9) { root.updateWorldMatrix(true, false); for (const s of [0, 1]) { root.localToWorld(lie(s * 2 - 1, 0.9, t, open, a)); tips[s].add(b.copy(a).setY(a.y - 0.09), a); } }
  };
})();
