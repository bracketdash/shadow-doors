// Rifts: cracks in the air all over the land. Go near one and shades pour out. Clear it and it closes, for a while.
"use strict";
(() => {
  const T = THREE, P = G.player, F = G.fx, W = G.world, U = Math, X = (G.rifts = { list: [], active: null }), sp = W.space, FIRST = [["shade", "imp", "imp"], ["imp", "imp", "imp", "imp"], ["bomber", "imp", "shade"], ["hound", "hound", "imp"]], NEXT = [["shade", "shade", "imp", "imp"], ["caster", "shade", "shade"], ["guard", "bomber", "imp"], ["wisp", "wisp", "shade"], ["lancer", "shade", "imp"], ["hound", "hound", "hound"], ["chanter", "shade", "imp"]], LAST = [["brute", "imp", "imp"], ["guard", "guard", "shade"], ["caster", "caster", "shade", "shade"], ["brute", "shade", "shade"], ["roller", "dancer", "imp"], ["reaper", "imp", "imp"], ["reaper", "hound", "hound"]];
  // Open, level ground, well away from doors, old rings and each other
  for (const v of G.RUINS.slice(1)) X.list.push({ x: v.x, z: v.z, y: W.ground(v.x, v.z), wave: 0, wait: 0, shut: 0, k: 1, big: true });
  { const r = G.rng(41), flat = (x, z, h) => { for (let a = 0; a < 6.28; a += 0.52) for (const q of [5, 10]) if (U.abs(W.ground(x + U.cos(a) * q, z + U.sin(a) * q) - h) > q * 0.24) return false; return true; }, clear = (l, x, z, n) => l.every((v) => U.hypot(v.x - x, v.z - z) > n);
    for (let i = 0; i < 26000 && X.list.length < 42; i++) { const x = (r() - 0.5) * W.SIZE * 0.8, z = (r() - 0.5) * W.SIZE * 0.8, h = W.ground(x, z); if (h < 2.6 || h > 60 || !clear(G.DOORS, x, z, 60) || !clear(G.RUINS, x, z, 58) || !clear(G.TOWNS, x, z, 78) || !clear(G.SITES, x, z, 42) || !clear([G.FINAL], x, z, 75) || !clear(X.list, x, z, 105) || !flat(x, z, h) || sp.near(x, z, 9).some((b) => U.hypot((b.min.x + b.max.x) / 2 - x, (b.min.z + b.max.z) / 2 - z) < 8)) continue; X.list.push({ x, z, y: h, wave: 0, wait: 0, shut: 0, k: 1 }); } }
  const ringMat = new T.MeshBasicMaterial({ color: 0x9b3dff, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  for (const r of X.list) { const m = (r.m = new T.Mesh(new T.CircleGeometry(1, 36), G.portal(0xb04dff))); m.position.set(r.x, r.y + 1.9, r.z); W.scene.add(m); const g = (r.ring = new T.Mesh(new T.RingGeometry(9.6, 9.9, 72), ringMat)); g.rotation.x = -U.PI / 2; g.position.set(r.x, r.y + 0.3, r.z); g.visible = false; W.scene.add(g); }
  const send = (r, kinds) => { G.audio.play("dark"); kinds.forEach((k, i) => { const a = (i / kinds.length) * 6.28 + G.rand(0.5), d = G.rand(3.5, 6.5), x = r.x + U.cos(a) * d, z = r.z + U.sin(a) * d; G.foes.spawn(k, G.v3(x, sp.top(x, z), z), { pop: true, aware: true, camp: "rift", wait: 0.4 + i * 0.25, quiet: true }); }); };
  const mine = () => sp.enemies.filter((e) => e.camp === "rift" && !e.gone);
  const drop = () => { for (const e of mine()) G.foes.remove(e); if (X.active) { X.active.wave = 0; X.active.ring.visible = false; } X.active = null; };
  // ---- With only the Doorwright's door left, portals come and go all over the land, thicker the nearer you are to it. The ground right in front of it stays clear ----
  const CLEAR = 13, FAR = 520, MOST = 16, gates = [], gateMat = G.portal(0xb04dff), gateGeo = new T.CircleGeometry(1, 36); let next = 0, calm = 10;
  X.gates = gates; X.near = () => U.pow(1 - G.clamp((G.flat(G.LAST, P.pos) - CLEAR) / FAR), 1.6);
  const shutGates = () => { for (const q of gates) W.scene.remove(q.m); gates.length = 0; };
  const openGate = (near) => {
    for (let i = 0; i < 10; i++) {
      const a = P.yaw + G.rand(-2.2, 2.2), l = G.rand(15, 30 + 40 * U.random()), x = P.pos.x - U.sin(a) * l, z = P.pos.z - U.cos(a) * l, y = sp.top(x, z); if (y < 1 || U.abs(y - P.pos.y) > 14 || G.flat(G.LAST, { x, z }) < CLEAR || gates.some((q) => G.flat(q, { x, z }) < 7) || sp.near(x, z, 1.5).some((b) => b.solid && b.max.y > y + 0.5 && b.min.y < y + 3 && x > b.min.x - 1.4 && x < b.max.x + 1.4 && z > b.min.z - 1.4 && z < b.max.z + 1.4)) continue;
      const m = new T.Mesh(gateGeo, gateMat); m.position.set(x, y + 1.7, z); m.scale.setScalar(0.001); W.scene.add(m); gates.push({ x, y, z, m, k: 0, t: G.rand(14, 26), near, sent: false }); if (l < 40) { F.ring(m.position, 3, 0x9b3dff, 0.45); G.audio.play("dark", m.position); } return;
    }
  };
  const storm = (dt) => {
    if ((calm -= dt) > 0) return; const near = X.near(), most = 2 + near * (MOST - 2); if ((next -= dt) <= 0) { next = G.lerp(3.2, 0.45, near) * G.rand(0.7, 1.3); if (gates.length < most) openGate(near); }
    const time = W.U.uTime.value; for (let i = gates.length - 1; i >= 0; i--) {
      const q = gates[i], d = G.flat(q, P.pos); q.t -= dt; if (d > 95) q.t = U.min(q.t, 0); q.k = G.damp(q.k, q.t > 0 ? 1 : 0, 5, dt); if (q.t <= 0 && q.k < 0.03) { W.scene.remove(q.m); gates.splice(i, 1); continue; }
      const s = q.k * (1 + U.sin(time * 4 + q.x) * 0.06); q.m.quaternion.copy(G.camera.quaternion); q.m.scale.set(0.9 * s, 1.6 * s, 1); if (d < 50 && U.random() < dt * 14) F.puff(q.m.position, { n: 1, color: 0xb04dff, life: 0.7, pull: 2.4, size: 0.22 });
      // Come close and something steps out, as long as there aren't too many about already
      if (!q.sent && q.k > 0.8 && d < 19 && P.state !== "dead" && !X.active && sp.enemies.length < 5 + near * 8) { q.sent = true; q.t = 1.1; const own = G.regionAt(q.x, q.z)?.packs, pack = near > 0.45 && U.random() < near * 0.5 ? G.pick(LAST) : own ? G.pick(own) : G.pick(U.random() < 0.5 ? FIRST : NEXT); pack.slice(0, 2 + U.round(near * 2)).forEach((k, n) => { const a = n * 2.1 + q.x, x = q.x + U.cos(a) * 1.3, z = q.z + U.sin(a) * 1.3; G.foes.spawn(k, G.v3(x, sp.top(x, z), z), { pop: true, aware: true, quiet: true, wait: 0.5 + n * 0.3 }); }); }
    }
  };
  X.drop = () => { drop(); shutGates(); };
  X.reset = () => { X.drop(); calm = 10; for (const r of X.list) { r.shut = 0; r.wave = 0; } };
  X.update = (dt) => {
    for (const r of X.list) { if (r.shut > 0) r.shut -= dt; const d = G.flat(r, P.pos); r.k = G.damp(r.k, r.shut > 0 ? 0 : X.active === r ? 1.35 : 1, 6, dt); r.m.visible = d < 260 && r.k > 0.02; if (!r.m.visible) continue; const s = 1 + U.sin(W.U.uTime.value * 3 + r.x) * 0.05; r.m.quaternion.copy(G.camera.quaternion); r.m.scale.set(0.95 * r.k * s, 1.75 * r.k * s, 1); if (d < 70 && r.shut <= 0 && U.random() < dt * 24) F.puff(r.m.position, { n: 1, color: 0xb04dff, life: 0.8, pull: 2.6, size: 0.24 }); }
    const a = X.active; if (G.story.boss()) { if (a || gates.length) X.drop(); return; } if (G.story.final === "open") storm(dt); else { calm = 10; if (gates.length) shutGates(); }
    if (!a) { const r = X.list.find((q) => q.shut <= 0 && G.flat(q, P.pos) < 10.5 && U.abs(q.y - P.pos.y) < 6); if (r && P.state !== "dead") { X.active = r; r.wave = 0; r.wait = 0.25; r.ring.visible = true; F.ring(r.m.position, 10, 0x9b3dff, 0.6); G.audio.play("open"); F.shake = 0.35; } return; }
    if (G.flat(a, P.pos) > 48) return drop(); if (mine().length || P.state === "dead") return;
    if ((a.wait -= dt) > 0) return; const n = G.story.sealed(), waves = (n < 1 ? 2 : 3) + (a.big ? 1 : 0); if (a.wave < waves) { a.wait = 0.55; const own = G.regionAt(a.x, a.z)?.packs; send(a, [...(own ? own[a.wave === 0 ? 0 : a.wave === 1 ? 1 : G.pick([2, own.length - 1])] : G.pick(a.wave === 0 ? FIRST : a.wave === 1 ? NEXT : LAST)), ...(a.big && a.wave ? ["imp", "imp"] : []), ...(n > 0 ? ["imp"] : []), ...(n > 3 ? ["shade"] : []), ...(n > 7 && a.wave === waves - 1 ? ["hound", "hound"] : [])]); a.wave++; return; }
    a.shut = 300; a.ring.visible = false; X.active = null; G.slowT = 0.45; F.ring(a.m.position, 12, 0xffd98a, 0.8); F.puff(a.m.position, { n: 50, color: [0xb04dff, 0xffd98a, 0xffffff], speed: 10, size: 0.35, life: 0.8 }); F.spill(26 + n * 12, a.m.position, 4); G.audio.play("banish"); G.audio.play("chime"); G.hud.say("Rift closed", "gold"); P.cheer();
  };
})();
