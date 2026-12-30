// The spiral: A on the ground spins the staff, and three blades of light unwind from it, out past where the staff can reach. player.js sends it off with the first blow of the spin.
"use strict";
(() => {
  const T = THREE, P = G.player, U = Math, F = G.fx, ARMS = 3, N = 26, REACH = 9, TIME = 0.5, LONG = 2.7, TALL = 0.8; // How far, how long it takes, how much each arm winds, and how tall the blades are
  P.SPIRAL = REACH;
  const idx = []; for (let a = 0; a < ARMS; a++) for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const p = (a * (N + 1) + i) * 3 + k; idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4); }
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }), c = new T.Color(), white = new T.Color(0xffffff);
  // A few, used in turn, so spinning over and over never makes more
  const pool = [...Array(4)].map(() => { const g = new T.BufferGeometry(), n = ARMS * (N + 1) * 9; g.setAttribute("position", new T.BufferAttribute(new Float32Array(n), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(n), 3)); g.setIndex(idx); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 6; return m; }); let turnOf = 0;
  // o: at, way (1 or -1), dmg, r, color
  F.spiral = (o) => {
    const m = pool[turnOf++ % pool.length], g = m.geometry, pos = g.attributes.position.array, col = g.attributes.color.array, at = o.at.clone(), out = G.space.outside && !P.floor, turn = G.rand(6.28), got = new Set(), eye = G.v3(at.x, at.y + 0.9, at.z), floor = P.floor, r0 = 1.4, head = G.v3(); const tint = new T.Color(o.color);
    // Whoever the staff itself hits isn't hit twice
    for (const e of G.space.enemies) if (G.flat(e.pos, at) < 2.9 + e.r) got.add(e);
    F.add(m, TIME, (left) => {
      const k = G.clamp(1 - left); const go = 1 - (1 - k) ** 1.7, front = r0 + (o.r - r0) * go, fade = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
      for (let a = 0; a < ARMS; a++) for (let i = 0; i <= N; i++) {
        const u = i / N, w = turn + (a / ARMS) * U.PI * 2 + o.way * (go * 3.4 - u * LONG), r = front * (1 - u * 0.72), x = at.x + U.cos(w) * r, z = at.z + U.sin(w) * r, y = (out ? U.max(at.y - 1.5, U.min(at.y + 2.5, G.world.ground(x, z))) : at.y) + 0.75, thick = TALL * U.sin(U.min(1, u * 7 + 0.08) * 1.57) * (1 - u) ** 0.6, j = (a * (N + 1) + i) * 9, glow = fade * (1 - u) ** 0.9 * 1.5;
        for (let q = 0; q < 3; q++) { const s = q - 1; pos[j + q * 3] = x + U.cos(w) * s * thick * 0.8; pos[j + q * 3 + 1] = y + s * thick; pos[j + q * 3 + 2] = z + U.sin(w) * s * thick * 0.8; c.copy(tint); if (q === 1) c.lerp(white, 0.55); c.multiplyScalar(q === 1 ? glow : glow * 0.16); c.toArray(col, j + q * 3); }
        if (!i && k < 0.9) F.puff(head.set(x, y, z), { n: 1, color: [o.color, 0xffffff], speed: 1.4, size: 0.24, life: 0.3 });
      }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
      // It strikes as the front goes by, harder close in, and walls stop it
      for (const e of [...G.space.enemies]) { const d = G.flat(e.pos, at); if (e.gone || got.has(e) || d > front + e.r || U.abs(e.pos.y - at.y) > 2.6 || !G.reaches(eye, e, floor)) continue; got.add(e); const v = G.v3(e.pos.x - at.x, 0, e.pos.z - at.z).normalize(); const h = G.foes.hit(e, { dmg: o.dmg * (1 - 0.4 * G.clamp(d / o.r)), from: "side", dir: v, knock: 4, lift: 0, heavy: false, air: false }); if (h && h !== "block") { F.burst(G.v3(e.pos.x - v.x * e.r, e.pos.y + U.min(1, e.h * 0.6), e.pos.z - v.z * e.r), o.color, 1.4, v); G.audio.play("smack", e.pos, P.chain); P.chain++; P.chainT = 2.8; P.warm(1.2); } }
      for (const t of [...G.space.targets]) if (t.onStaff && !got.has(t) && G.flat(t.pos, at) < front + 0.4 && U.abs(t.pos.y - at.y) < 2.4 && !G.cast(eye, t.pos)) { got.add(t); t.onStaff(); }
    });
    G.audio.play("shoot"); G.input.rumble(0.4, 0.7, 130);
  };
  // Running into it sends it further, and hits harder
  P.spiral = (a) => { const k = a.force || 1; F.spiral({ at: P.pos.clone(), way: a.clip.mirrored ? -1 : 1, dmg: 8.5 * k * G.power(P.lv) * (P.rage > 0 ? 1.3 : 1), r: REACH * U.min(1.5, 1 + (k - 1) * 0.35), color: P.rage > 0 ? 0xffb020 : k > 1.3 ? 0xffd257 : 0x4fe8ff }); };
})();
