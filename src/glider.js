// The glider: a sail that opens from the staff. B in the air opens it, and B again folds it. player.js calls these from its own steps.
// There are two of it. The first is only a sail: it sinks, and climbing costs speed. Later in the story it gets an engine (gifts.js says when).
"use strict";
(() => {
  const T = THREE, P = G.player, U = Math, A = G.anim, AT = A.AT, R = P.rig, F = G.fx;
  // It flies as if it had an engine: it holds its height by itself, pulling back always climbs, and it only ever gets faster. speed is what it starts at, most is what it works up to without a sprint, pop is the kick as it opens, clear is how high that takes him, and roof is how high he can go: over the sea outside, and over the last place he stood behind the doors, so the climbs there still count
  const OUT = { speed: 16, most: 26, pop: 7, clear: 7, roof: 320, ease: 60 }, IN = { speed: 9, most: 13, pop: 5, clear: 2.5, roof: 5, ease: 1.5 }, PUSH = 1.2, LOW = 0.6, TURN = 1.9;
  // The nose: how steep he can dive and climb, what a dive gains, and as fast as a dive can get
  // The plain one: the speed it settles at, how fast it sinks there, how slow it gets before it stops holding him up, and what steep costs or gives
  const PLAIN = { settle: 14, sink: 1.7, stall: 7, pull: 10, drag: 0.32, fast: 40, pop: 4 };
  const DIVE = 0.85, CLIMB = 0.8, GAIN = 11, FAST = 56; let stood = 0; P.ZIP = 200; // As fast as sprint clicks can take him in the air
  P.glide = null;

  // ---- The sail ----
  const NX = 18, NZ = 6, HALF = 1.85, pos = new Float32Array((NX + 1) * (NZ + 1) * 3), col = new Float32Array(pos.length), idx = [], ge = new T.BufferGeometry(), root = new T.Group(), sail = new T.Group();
  { const C = (h) => new T.Color(h), berry = C(0xa8262e), deep = C(0x6a1824), cream = C(0xf0dfb4), gold = C(0xe2a23a), c = new T.Color(); for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = U.abs(i / NX - 0.5) * 2, v = j / NZ; c.copy(berry).lerp(deep, v * 0.7); if (U.abs(u - 0.5) < 0.09) c.copy(cream); if (j === 0) c.copy(gold); if (j === NZ) c.copy(deep).lerp(cream, 0.25); c.toArray(col, (j * (NX + 1) + i) * 3); if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } } }
  ge.setAttribute("position", new T.BufferAttribute(pos, 3)); ge.setAttribute("normal", new T.BufferAttribute(new Float32Array(pos.length), 3)); ge.setAttribute("color", new T.BufferAttribute(col, 3)); ge.setIndex(idx);
  const cloth = new T.Mesh(ge, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0x2c0a0c })); cloth.castShadow = true; cloth.frustumCulled = false; sail.add(cloth);
  const line = (y, z) => ({ y, z }), ribs = [], cords = [], brass = new T.MeshLambertMaterial({ color: 0xd9a441 }), rope = new T.MeshLambertMaterial({ color: 0xd8c49a }), rod = new T.CylinderGeometry(1, 1, 1, 6);
  // How the cloth lies: arched from side to side, curved from front to back, tips swept, the back edge loose
  const lie = (u, v, t, open, out) => { const a = U.abs(u), sweep = a * a * 0.42, long = 1.18 - a * a * 0.62, scallop = v * 0.1 * U.sin(a * U.PI * 3) ** 2, loose = v * v * (U.sin(t * 17 + a * 7 + v * 3) * 0.035 + U.sin(t * 29 + u * 11) * 0.014); out.set(u * HALF * open, 0.5 + 0.18 * U.sin(U.min(1, v * 1.5) * U.PI * 0.62) - a * a * 0.5 * open + loose + (1 - open) * 0.2, -0.62 + sweep + v * long * (0.45 + 0.55 * open) - scallop); return out; };
  for (const u of [-1, -0.5, 0, 0.5, 1]) for (const [v0, v1] of [[0, 0.5], [0.5, 1]]) { const m = new T.Mesh(rod, brass); m.castShadow = true; sail.add(m); ribs.push({ m, u: u * 0.985, v0, v1 }); }
  for (const s of [-1, 1]) for (const v of [0.05, 0.75]) { const m = new T.Mesh(rod, rope); sail.add(m); cords.push({ m, s, v }); }
  const tips = [A.trail(0x9ff5ff, 40), A.trail(0x9ff5ff, 40)]; root.add(sail); root.visible = false; G.actors.add(root, ...tips.map((q) => q.mesh));
  const a = G.v3(), b = G.v3(), d = G.v3(), up = G.v3(0, 1, 0), between = (m, p, q, r) => { d.subVectors(q, p); const l = d.length() || 0.001; m.position.copy(p).addScaledVector(d, 0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(up, d.divideScalar(l)); };
  let open = 0, vel = 0, bank = 0, dip = 0;

  // ---- Opening and folding ----
  const floor = () => { const sea = G.space.water(P.pos.x, P.pos.z, P.pos.y); return U.max(G.foes.floorAt(P.pos.x, P.pos.z, P.pos.y), sea ?? -1e3); };
  const fold = (P.fold = () => { if (!P.glide) return; P.glide = null; G.audio.play("dodge"); F.puff(P.mid().setY(P.pos.y + 2), { n: 6, color: 0xf0dfb4, dark: 0.3, speed: 2, size: 0.2, life: 0.3 }); });
  P.sail = () => {
    if (P.glide) { fold(); P.leapPose = null; R.cut(0.12); return true; } if (!G.gifts.has("glider") || G.story.held) return false; if (P.act?.kind === "hurt" || P.pos.y - floor() < LOW) return false;
    P.act = null; P.lip = null; P.holdY = false; P.hang = 0; const power = G.gifts.has("engine"); for (const q of tips) q.color.set(power ? 0xffd257 : 0x9ff5ff); P.glide = { power, t: 0, turn: 0, nose: 0, a: 0, run: true }; vel = 3; R.cut(0.09); R.sq = 0.12; G.audio.play("whoosh"); G.input.rumble(0.25, 0.5, 110); F.ring(P.mid().setY(P.pos.y + 1.9), 1.7, 0x9ff5ff, 0.25); for (const q of tips) q.clear(); P.flights = (P.flights || 0) + 1; return true;
  };
  // Anything else he does folds it: landing, swimming, a hit, a ledge, a swing of the staff
  P.gliding = () => { if (P.grounded || P.ride) stood = P.pos.y; if (P.glide && (P.grounded || P.ride || P.state !== "air" || P.act)) fold(); return !!P.glide; };
  // Taking off, or pulling back, a brush with a rock or a slope isn't a landing: he bounces off it and keeps going
  P.skim = () => { const q = P.glide; if (!q || P.state !== "air" || !q.power || (q.nose < 0.1 && (q.t > (G.space.outside ? 2.5 : 0.6) || q.nose < -0.1))) return; P.grounded = false; P.vel.y = U.max(P.vel.y, 5); };
  // Flown like a plane: left and right turn him, forward dips the nose and back lifts it. Let go of the stick, and he flies on level
  P.glideStep = (dt, m) => {
    const q = P.glide, out = G.space.outside, k = out ? OUT : IN, now = U.hypot(P.vel.x, P.vel.z), soft = (v) => (U.abs(v) < 0.15 ? 0 : v * (0.4 + 0.6 * U.abs(v))); q.t += dt; if (q.t <= dt && now > 3) P.yaw = U.atan2(-P.vel.x, -P.vel.z);
    // It throws him up and forward as it opens: any jump is enough to take off from
    if (q.t <= dt) { const l = U.max(now, k.speed * (q.power ? 0.8 : 0.5)); P.vel.x = -U.sin(P.yaw) * l; P.vel.z = -U.cos(P.yaw) * l; P.vel.y = U.max(P.vel.y, q.power ? k.pop : U.min(PLAIN.pop, k.pop)); q.v = q.h = l; }
    // How fast he flies, along the way he's pointing. A knock, a wall or a burst from outside changes it
    let v = q.v; if (v === undefined || (q.t > dt && now > q.h + 1.5 || now < q.h * 0.55 - 1)) v = now / U.cos(U.min(0, q.a));
    // Pulling back works at once. But he's often still pushing forward from the run when it opens, so that waits a moment, and low down it waits until the stick has been eased off once: he shouldn't dive straight back into the ground he jumped from
    if (m.y > -0.3 || (q.t > 0.35 && P.pos.y - floor() > (out ? 12 : 5))) q.run = false; q.nose = G.damp(q.nose, G.clamp(m.y > 0 ? soft(m.y) : q.run ? 0 : soft(m.y) * G.clamp((q.t - 0.35) / 0.5), -1, 1), m.y > 0 ? 12 : 7, dt); const up = U.max(0, q.nose), down = U.max(0, -q.nose); q.a = up * CLIMB - down * DIVE;
    q.turn = G.damp(q.turn, -soft(m.x) * TURN * (1 + up * 0.3), 7, dt); P.yaw = G.wrap(P.yaw + q.turn * dt);
    // The engine works up speed as he goes, and nothing he does with the stick takes any off. Every sprint click adds more, and so does a dive. Folding it is how he stops
    if (q.power) { const aim = U.max(U.min(k.most, k.speed + q.t * PUSH), P.sprint ? P.top : 0); if (v < aim) v = G.damp(v, aim, 2.4, dt); v += down * U.sin(DIVE) * GAIN * G.clamp((FAST - v) / 12) * dt; }
    // With no engine, height and speed are the same purse: a climb spends speed, a dive earns it, and level flight settles
    else { const L = PLAIN, s = out ? 1 : 0.72; v -= up * U.sin(CLIMB) * L.pull * dt; v += down * U.sin(DIVE) * GAIN * G.clamp((L.fast - v) / 10) * dt; if (!up || v < L.stall * s) v = G.damp(v, U.max(L.settle * s, down ? v : 0), v > L.settle * s ? L.drag : 0.9, dt); v = U.max(v, 4); }
    const s = v * U.cos(U.min(0, q.a)); q.v = v; q.h = s; let x = -U.sin(P.yaw) * s, z = -U.cos(P.yaw) * s;
    // Far out over the sea the wind turns him back
    if (G.space.outside) { const l = U.hypot(P.pos.x, P.pos.z), far = l - G.world.SIZE * 0.534; if (far > 0) { const ox = P.pos.x / l, oz = P.pos.z / l, w = x * ox + z * oz, most = 8 - far * 0.35; if (w > most) { x += ox * (most - w); z += oz * (most - w); } } }
    P.vel.x = G.damp(P.vel.x, x, 9, dt); P.vel.z = G.damp(P.vel.z, z, 9, dt);
    let y = (up && q.power ? U.max(v, k.speed) : v) * U.sin(q.a); if (!q.power) { const L = PLAIN, s = out ? 1 : 0.72, lift = G.clamp((v - 4) / (L.stall * s - 3)); /* Too slow, and he only sinks faster */ if (y > 0) y *= G.clamp((v - L.stall * s * 0.8) / 4); y -= L.sink * (1 + (1 - lift) * 1.2); } else if (q.t < 2.5 && down < 0.1) /* He always gets clear of the ground first */ y = U.max(y, U.min(6, (k.clear - P.pos.y + floor()) * 2)); { const left = (out ? 0 : stood) + k.roof - P.pos.y; if (y > 0) y = U.max(0, U.min(y * G.clamp(left / k.ease), left * 1.6)); if (P.vel.y > 0) P.vel.y = U.max(0, U.min(P.vel.y, left * 2.5)); } if (P.vel.y > y) P.vel.y = U.max(y, P.vel.y - (15 + down * 25) * dt); else P.vel.y = G.damp(P.vel.y, y, 7, dt);
    // The engine's breath, from under each wingtip
    if (q.power && U.random() < dt * (24 + v * 0.5)) { const s = U.random() < 0.5 ? -1 : 1; F.puff(G.v3(P.pos.x + U.cos(P.yaw) * s * 1.1 + U.sin(P.yaw) * 0.6, P.pos.y + 1.9, P.pos.z - U.sin(P.yaw) * s * 1.1 + U.cos(P.yaw) * 0.6), { n: 1, color: [0xffd257, 0xffffff], speed: 0.6, size: 0.2, life: 0.3 }); }
    P.peak = P.pos.y + (P.vel.y < -14 ? 20 : 0); /* Out of a dive, he rolls */ if (v > 15 && U.random() < dt * 26) F.wind(P.pos, P.vel);
  };

  // ---- How he hangs from it ----
  P.glidePose = (out, t, dt) => {
    const q = P.glide, f = G.clamp(U.hypot(P.vel.x, P.vel.z) / 16), s = U.sin(t * 2.3), c = U.sin(t * 3.7 + 1), kt = q.t, kick = U.exp(-kt * 5) * U.sin(kt * 11); bank = G.damp(bank, G.clamp(-q.turn * 0.2, -0.5, 0.5), 6, dt);
    A.set(out, { pl: 0, bob: 0, tilt: -0.28 - f * 0.55 + kick * 0.5 + q.a * 0.6, roll: -bank * 0.9 + s * 0.025, yaw: 0, flip: 0, side: 0, z: 0, hips: [-0.06, 0, 0], torso: [0.1 + f * 0.1, 0, bank * 0.3], head: [0.25 + f * 0.4, -bank * 0.5, 0], p: [0, 0.8, -0.16], d: [1, 0, 0], wR: 1, wL: 1, legL: [-0.12 + s * 0.09 + kick * 0.5, 0, -0.07, -0.28 - c * 0.12, -0.6], legR: [0.2 - s * 0.09 + kick * 0.4, 0, 0.07, -0.62 + c * 0.12, -0.6] });
  };
  P.sailLean = () => root.rotation.z; // Below 0 is down on the right
  P.glideDraw = (dt, staff) => {
    const on = !!P.glide, h = U.min(dt, 0.033); if (on) { vel += (1 - open) * 420 * h; vel *= U.exp(-17 * h); open = G.clamp(open + vel * h, 0.05, 1.15); } else open = U.max(0, open - dt * 9); for (const q of tips) q.update(dt, 2.2); root.visible = open > 0.04 && P.rig.root.visible; if (!root.visible) return;
    staff.updateWorldMatrix(true, false); staff.localToWorld(a.set(0, 0.07, 0)); root.position.copy(a); dip = G.damp(dip, P.glide?.a || 0, 10, dt); root.rotation.set(0.34 + G.clamp(P.vel.y * 0.012, -0.1, 0.1) + dip * 0.7, P.yaw, -bank, "YXZ"); /* Into the turn, the way he leans: the wing on the inside goes down */ const t = G.world.U.uTime.value; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) lie((i / NX - 0.5) * 2, j / NZ, t, open, a).toArray(pos, (j * (NX + 1) + i) * 3); ge.attributes.position.needsUpdate = true; ge.computeVertexNormals();
    for (const r of ribs) between(r.m, lie(r.u, r.v0, t, open, a), lie(r.u, r.v1, t, open, b), r.v0 ? 0.013 : 0.02); for (const r of cords) between(r.m, a.set(r.s * 0.62, 0, 0), lie(r.s * 0.5, r.v, t, open, b), 0.008);
    if (on && dt > 0 && U.hypot(P.vel.x, P.vel.z) > 9) { root.updateWorldMatrix(true, false); for (const s of [0, 1]) { root.localToWorld(lie(s * 2 - 1, 0.9, t, open, a)); tips[s].add(b.copy(a).setY(a.y - 0.09), a); } }
  };
})();
