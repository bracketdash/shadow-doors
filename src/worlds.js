// What makes each world behind a door its own: a way across that no other has, the route, the shape of its rooms, its sky, and what floats around it.
"use strict";
(() => {
  const T = THREE, P = G.player, F = G.fx, g = G.geo, M = G.mesh, U = Math;

  // ---- One way across for each world. The number is how hard: 1 the first time, 2 the second ----
  // Same rules as the ones in kit.js: start at the far edge of what came before, and leave K.z and K.y at the near edge of what comes next
  G.moreWays = (K, o) => {
    const { sp, scene, ticks, wall: WALL, light: LIGHT, color, top } = o, X = o.x || 0, box = K.box;
    // A platform that comes round again: at(k) gives where it is, for k from 0 to 1
    const loop = (w, d, secs, ph, at) => { const b = box(X, 0, 0, w, 0.5, d, top, { moves: true }), n = G.v3(), was = G.v3(X, 0, 0); let k0 = 0; K.under(0, 0.95, 0, w, d, b.mesh); ticks.push((dt, t) => { const k = (t / secs + ph) % 1; at(k, n); const dx = n.x - was.x, dy = n.y - was.y, dz = n.z - was.z; if (k < k0 || !dt) b.vel.set(0, 0, 0); else b.vel.set(dx / dt, dy / dt, dz / dt); k0 = k; G.shift(b, dx, dy, dz); b.mesh.position.set(n.x, n.y + 0.25, n.z); const s = U.min(1, k * 9, (1 - k) * 9); b.mesh.scale.setScalar(0.05 + 0.95 * s); b.solid = s > 0.5; was.copy(n); }); return b; };
    return {
      // Meadow: a wheel lying flat, turning. Step on and be carried round
      carousel(n = 1) {
        const R = n > 1 ? 7 : 6.2, cz = K.z - R - 3.4, y = K.y, ring = (sp.turns ||= []), speed = n > 1 ? 0.55 : 0.4, root = new T.Group(); root.position.set(X, y - 0.9, cz); scene.add(root); M(g.ring(R, 0.16, 48), WALL, 0, 0, 0, root).rotation.x = U.PI / 2; for (let i = 0; i < 2; i++) M(g.box(R * 2, 0.22, 0.3), WALL, 0, 0, 0, root).rotation.y = (i * U.PI) / 2; ticks.push((dt, t) => (root.rotation.y = -t * speed));
        ring.push({ z: cz, r: R }); for (let i = 0; i < 4; i++) K.rider(X, cz, 4, 4, y, (t, v) => { const a = t * speed + (i * U.PI) / 2; v.set(U.cos(a) * R, 0, U.sin(a) * R); });
        if (n < 2) { K.floor(X, cz, 3.4, 3.4, y + 0.3); K.gem(X, y + 0.3, cz); } else { M(g.cyl(0.8, 1.1, 5, 10), WALL, X, y + 0.6, cz, scene); M(g.ico(0.7), LIGHT, X, y + 3.7, cz, scene); sp.add(X, y - 2, cz, 1.6, 5.2, 1.6); } K.z = cz - R - 3.4;
      },
      // Hill: steps round the outside of a tower
      spiral(n = 1) {
        const cz = K.z - 7.4, y = K.y, s = n > 1 ? -1 : 1, count = 7, up = n > 1 ? 1.75 : 1.5; const h = count * up + 5; box(X, y - 6, cz, 5, h + 6, 5, WALL); M(g.box(6, 0.6, 6), top, X, y + h, cz, scene); M(g.cone(4.4, 3.4, 4), top, X, y + h + 2, cz, scene).rotation.y = U.PI / 4; for (const q of [0.35, 0.7]) M(g.box(5.3, 0.3, 5.3), LIGHT, X, y + h * q, cz, scene).castShadow = false;
        for (let i = 0; i < count; i++) { const a = U.PI / 2 - (i / (count - 1)) * U.PI, x = X + U.cos(a) * 4.8 * s, z = cz + U.sin(a) * 5.7; K.y += up; if (n > 1 && i % 3 === 2) K.rider(x, z, 2.8, 2.6, K.y, (t, v) => v.set(U.sin(t * 1.1 + i) * 0.9 * s + 0.9 * s, 0, 0)); else { const b = box(x, K.y - 0.5, z, 2.9, 0.5, 2.7, top); b.shelf = true; } if (i === 3) K.gem(x, K.y, z); } K.z = cz - 5.7 - 1.35 - 2.4;
      },
      // Wood: platforms on ropes. The first lot swing across, the second swing away from you
      swings(n = 1) {
        const L = 8.5, w = n > 1 ? 0.95 : 0.9, amp = n > 1 ? 0.46 : 0.42, reach = U.sin(amp) * L, across = n < 2; let z = across ? K.z - 3.6 : K.z - 1.6 - 1.9 - reach; const count = across ? 4 : 2, y = K.y;
        for (let i = 0; i < count; i++) { const cz = z, ph = across ? i * 1.3 : i * U.PI, ropes = new T.Group(); ropes.position.set(X, y + L, cz); scene.add(ropes); for (const s of [-1, 1]) M(g.cyl(0.05, 0.05, L, 6), 0x8a6a3e, s * 1.9, -L / 2, 0, ropes); M(g.cyl(0.24, 0.24, 5.4, 8), WALL, 0, 0, 0, ropes).rotation.z = U.PI / 2; for (const s of [-1, 1]) M(g.ico(0.3), LIGHT, s * 2.8, 0, 0, ropes);
          K.rider(X, cz, 4.2, 3.8, y, (t, v) => { const a = U.sin(t * w + ph) * amp; if (across) { v.set(U.sin(a) * L, (1 - U.cos(a)) * L, 0); ropes.rotation.z = a; } else { v.set(0, (1 - U.cos(a)) * L, U.sin(a) * L); ropes.rotation.x = -a; } }); z -= across ? 5.8 : reach * 2 + 3.8 + 1.4; }
        K.z = across ? z + 5.8 - 1.9 - 2 : z + (reach * 2 + 5.2) - reach - 1.9 - 1.6;
      },
      // Mesa: columns that go up and down
      pistons(n = 1) {
        let z = K.z; const count = n > 1 ? 6 : 4, y = K.y; for (let i = 0; i < count; i++) { z -= 3.2; const x = n > 1 ? (i % 2 ? 1.7 : -1.7) : 0, b = K.rider(X + x, z, 3.2, 3.2, y + 0.3, (t, v) => v.set(0, U.sin(t * (n > 1 ? 1.35 : 1.05) + i * 1.5) * 1.9, 0)); M(g.box(2.7, 9, 2.7), WALL, 0, -4.8, 0, b.mesh); M(g.box(3.35, 0.2, 3.35), LIGHT, 0, -0.4, 0, b.mesh).castShadow = false; z -= 1.5; } K.y += 0.6; K.z = z - 0.9;
      },
      // Pine: a sled that sets off once you're on it
      raft(n = 1) {
        for (let k = 0; k < n; k++) {
          const z0 = K.z - 4.2, len = n > 1 ? 26 : 38, y = K.y, turns = n > 1 ? 1 : 1.5, side = k % 2 ? -1 : 1, place = (s, v) => { const u = s / len; b && (b.going = s < len - 0.3); return v.set(U.sin(u * U.PI * 2 * turns) * 4.4 * side, U.sin(u * U.PI) * 2.2, -s); }; let s = 0, idle = 0, b;
          b = K.rider(X, z0, 5.4, 6, y, (t, v) => place(s, v)); for (const q of [-1, 1]) { M(g.box(0.35, 0.5, 6.8), 0x8a5a34, q * 2.7, 0.2, 0, b.mesh); M(g.cone(0.3, 1.2, 6), 0x8a5a34, q * 2.7, 0.5, -3.5, b.mesh).rotation.x = -0.9; } M(g.ico(0.4), LIGHT, 0, 1.6, -2.7, b.mesh); M(g.cyl(0.08, 0.1, 1.6, 6), 0x8a5a34, 0, 0.7, -2.7, b.mesh);
          // Rowan stands on it: off it goes. Left alone, it comes back
          ticks.unshift((dt) => { const on = P.grounded && P.floor === b; idle = on ? 0 : idle + dt; if (on) s = U.min(len, s + dt * G.lerp(3, 7.5, G.clamp(s / 5)) * G.clamp((len - s) / 3 + 0.25)); else if (idle > 2 || P.pos.z > z0 + 3.2) s = U.max(0, s - dt * 16); if (on && s < len - 0.1 && U.random() < dt * 40) F.puff(G.v3(P.pos.x + G.rand(-2.6, 2.6), b.min.y, b.max.z), { n: 1, color: [color, 0xffffff], speed: 1, up: 0.6, size: 0.22, life: 0.6 }); });
          const v = G.v3(); for (let i = 1; i < 6; i++) { place((i / 6) * len, v); const m = M(g.ring(3.6, 0.13, 36), LIGHT, X + v.x, y + 1.9 + v.y, z0 + v.z, scene); m.castShadow = false; if (i % 2) K.gem(X + v.x, y + v.y + 0.3, z0 + v.z); }
          K.z = z0 - len - 3 - 1.4; if (k < n - 1) { K.floor(X, K.z - 1.6, 4.4, 3.2, K.y); K.z -= 3.2 - 0.6; }
        }
      },
      // Glass: half of them are there, then the other half
      phase(n = 1) {
        const half = n > 1 ? 1.35 : 1.7, over = n > 1 ? 0.55 : 0.75, ghost = G.glow(color, 0.16); let z = K.z; (n > 1 ? [0, 1.8, -0.6, -2.2, 0, 1.4, 0] : [0, 1.2, -1.2, 1, 0]).forEach((x, i) => {
          z -= 3.5; K.y += 0.3; const y = K.y, b = box(X + x, y - 0.4, z, 3.6, 0.4, 3.6, top, { shaky: true, left: 1 }), h = M(g.box(3.6, 0.4, 3.6), ghost, X + x, y - 0.2, z, scene), rim = M(g.box(3.8, 0.12, 3.8), LIGHT, 0, -0.16, 0, b.mesh); h.castShadow = rim.castShadow = false;
          ticks.push((dt, t) => { const u = (t + (i % 2) * half) % (half * 2), was = b.solid, left = (b.left = half + over - u); b.solid = left > 0; b.mesh.visible = b.solid && (left > 0.5 || U.sin(t * 60) > 0); h.visible = !b.mesh.visible; if (b.solid && !was && U.abs(P.pos.z - z) < 20) { G.audio.play("gem", G.v3(X + x, y, z)); F.puff(G.v3(X + x, y, z), { n: 8, color: [color, 0xffffff], speed: 4, size: 0.18, life: 0.35 }); } }); z -= 1.3; }); K.z = z - 1;
      },
      // Cap: every one of them throws you
      caps(n = 1) {
        let z = K.z - 0.6; const cols = [0xe0673f, 0x58b7c9, 0xb471d6, 0xe8b23f]; (n > 1 ? [0, 2.4, -2.4, 1.6, 0] : [0, 1.6, 0]).forEach((x, i) => {
          z -= 3.4; K.y += i ? 2.2 : 0; const y = K.y; sp.add(X + x, y - 0.9, z, 4.2, 0.9, 4.2); const l = [[g.ball(2.9, 20), cols[i % 4], 0, -0.75, 0, 0, 0, 0, 1, 0.3, 1], [g.cyl(2.6, 1.1, 0.7, 20), 0xf2dcc0, 0, -1.05, 0], [g.cyl(0.6, 0.9, 7, 10), 0xe9e0cf, 0, -4.6, 0]]; for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4; l.push([g.ball(0.34, 8), 0xffefe0, U.cos(a) * 1.95, -0.14, U.sin(a) * 1.95, 0, 0, 0, 1, 0.4, 1]); } M(G.merge(l), G.world.propMat, X + x, y, z, scene); K.pad(X + x, y, z, n > 1 ? 17.5 : 16.5); z -= n > 1 ? 3.6 : 3.2; }); K.y += 2; K.z = z + 0.4;
      },
      // Tide: from one jet to the next
      jets(n = 1) {
        const count = n > 1 ? 4 : 3, y = K.y; let z = K.z - 3.6; for (let i = 0; i < count; i++) { K.fan(X, y - 9, z, 2.9, y + 6 + i * 2); (sp.fans ||= []).push({ x: X, z, r: 2.9 }); const m = M(g.ring(3, 0.28, 30), WALL, X, y - 7.4, z, scene); m.rotation.x = U.PI / 2; K.gem(X, y + 4.6 + i * 2, z - 4.2); z -= 8.4; } K.y += 5 + (count - 1) * 2 - 1.6; K.z = z + 8.4 - 5;
      },
      // Bone: along a back, with the ribs overhead. The second time it falls apart
      spine(n = 1) {
        const count = 12, y = K.y, l = []; let z = K.z; for (let i = 0; i < count; i++) { z -= 1.5; const u = i / (count - 1), x = U.sin(u * U.PI * 2) * 2.6, h = y + U.sin(u * U.PI) * 2.4; if (n > 1) K.crumble(X + x, z, 2.4, 2.3, h); else { const b = box(X + x, h - 0.7, z, 2.3, 0.7, 2.3, top); b.shelf = true; l.push([g.cone(0.3, 1.2, 5), 0xe0d2b0, X + x, h - 1.2, z, U.PI]); } if (i % 2) l.push([g.ring(3.7 - U.abs(u - 0.4) * 1.6, 0.24, 26), 0xeee3c8, X + x, h + 0.7, z]); if (i % 4 === 2) K.gem(X + x, h + (n > 1 ? 1 : 0), z); z -= n > 1 ? 1.8 : 1.5; } M(G.merge(l), G.world.propMat, 0, 0, 0, scene); K.z = z - 0.9;
      },
      // Petal: petals that rise without end, or drift by in rows
      stream(n = 1) {
        for (let q = 0; q < n; q++) { const z = K.z - 3.3, y = K.y; for (let i = 0; i < 4; i++) loop(4.2, 3.8, n > 1 ? 5.6 : 6.6, i / 4, (k, v) => v.set(X + U.sin(k * 6.28 + q * 3) * 0.8, y - 3 + k * 13, z)); K.y += 7; K.z = z - 3.4; if (q < n - 1) { K.floor(X, K.z - 1.8, 4.6, 3.6, K.y); K.z -= 3.6; } }
      },
      leaves() { let z = K.z; const y = K.y; for (let row = 0; row < 4; row++) { z -= 3.1; const rz = z, s = row % 2 ? -1 : 1; for (let i = 0; i < 4; i++) loop(4.6, 3.4, 11, i / 4 + row * 0.1, (k, v) => v.set(X + (k - 0.5) * 34 * s, y + 0.2 * row, rz)); z -= 1.7; } K.y += 0.6; K.z = z - 0.6; },
      // Frost: a chute of ice, with gaps to clear
      slide(n = 1) {
        const parts = n > 1 ? 3 : 2, len = n > 1 ? 17 : 22, fall = n > 1 ? 3.2 : 4.6, v = n > 1 ? 15 : 13; for (let i = 0; i < parts; i++) {
          const z0 = K.z, y0 = K.y, cz = z0 - len / 2, b = sp.add(X, y0 - fall - 0.8, cz, 6.4, fall + 0.8, len, { top: (x, z) => y0 - fall * G.clamp((z0 - z) / len) }); b.vel.set(0, (-v * fall) / len, -v); b.ice = true; const m = M(g.box(6.4, 0.6, U.hypot(len, fall)), 0xcdefff, X, y0 - fall / 2 - 0.29, cz, scene); m.rotation.x = -U.atan2(fall, len); for (const s of [-1, 1]) { const e = M(g.box(0.4, 0.5, U.hypot(len, fall)), LIGHT, X + s * 3.2, y0 - fall / 2 + 0.05, cz, scene); e.rotation.x = m.rotation.x; e.castShadow = false; }
          for (const u of [0.35, 0.7]) K.gem(X + (u < 0.5 ? -1.6 : 1.6), y0 - fall * u, z0 - len * u); ticks.push((dt) => { if (P.grounded && P.floor === b) { if (U.random() < dt * 60) F.puff(P.pos, { n: 1, color: 0xffffff, speed: 1.6, up: 1.6, size: 0.3, life: 0.4 }); P.rush = U.max(P.rush, 0.5); } });
          K.y -= fall + (i < parts - 1 ? 0.8 : 0.3); K.z -= len + (i < parts - 1 ? 4.6 : 0.2); }
      },
      // Ash: fire across the way, on and off
      vents(n = 1) {
        const count = n > 1 ? 6 : 4, gap = n > 1 ? 5.2 : 6.6, y = K.y; let z = K.z; for (let i = 0; i < count; i++) {
          K.floor(X, z - gap / 2, 4.8, gap - (n > 1 ? 1.4 : 0.02), y); const vz = z - (n > 1 ? 3.3 : gap / 2), plate = M(g.box(4.4, 0.1, 1.5), LIGHT, X, y + 0.04, vz, scene), fire = M(g.box(4.2, 3.6, 0.9), G.glow(0xff7a2a, 0.4), X, y + 1.8, vz, scene), hot = M(g.box(3.9, 3, 0.4), G.glow(0xffd257, 0.6), X, y + 1.5, vz, scene), v = { z: vz, on: false, soon: false }; plate.castShadow = fire.castShadow = hot.castShadow = false; (sp.vents ||= []).push(v); v.flat = n < 2; let k = 0;
          ticks.push((dt, t) => { const T0 = n > 1 ? 2.7 : 3.1, u = (t + i * 1.15) % T0, burn = 1.15, was = v.on; v.on = u < burn; v.soon = u > T0 - 0.6; k = G.damp(k, v.on ? 1 : 0, v.on ? 20 : 12, dt); fire.visible = hot.visible = k > 0.03; fire.scale.set(1, k * (0.94 + U.sin(t * 37) * 0.06), 1); fire.position.y = y + 1.8 * k; hot.scale.set(1, k * (0.9 + U.sin(t * 51) * 0.1), 1); hot.position.y = y + 1.5 * k; plate.visible = !v.soon || U.sin(t * 40) > 0; if (v.on && !was && U.abs(P.pos.z - vz) < 16) G.audio.play("shoot", G.v3(X, y, vz));
            if (v.on && U.random() < dt * 40) F.puff(G.v3(X + G.rand(-2.1, 2.1), y + 0.2, vz), { n: 1, color: [0xff7a2a, 0xffd257], up: 8, speed: 0.6, size: 0.4, life: 0.5 }); if (v.on && k > 0.6 && !P.ride && U.abs(P.pos.z - vz) < 0.75 && U.abs(P.pos.x - X) < 2.5 && P.pos.y > y - 0.6 && P.pos.y < y + 3.3 && P.act?.kind !== "dodge") P.hurt(9, G.v3(P.pos.x, y, vz - 1), 7, 4); }); z -= gap; } K.z = z - (n > 1 ? 1 : 2);
      },
      // Storm: lightning strikes the middle of every slab, on a beat. The ring on the floor says when
      bolts(n = 1) {
        const count = n > 1 ? 6 : 5, T0 = n > 1 ? 2.5 : 3; let z = K.z; for (let i = 0; i < count; i++) {
          z -= 3.4; K.y += 0.35; const x = X + (n > 1 ? (i % 2 ? 1.4 : -1.4) : 0), y = K.y, vz = z, v = { z: vz, on: false, soon: false }; K.floor(x, z, 4.6, 3.8, y); (sp.vents ||= []).push(v); if (i % 2) K.gem(x + 1.8, y, z + 1);
          const ring = M(g.ring(1.45, 0.07, 36), LIGHT, x, y + 0.06, vz, scene), spot = M(new T.CircleGeometry(1.4, 28), G.glow(0xdfeaff, 0.35), x, y + 0.05, vz, scene), rod = M(g.cyl(0.05, 0.12, 0.35, 8), WALL, x, y + 0.1, vz, scene); ring.rotation.x = U.PI / 2; spot.rotation.x = -U.PI / 2; ring.castShadow = spot.castShadow = false; void rod;
          const pts = [...Array(9)].map((_, k) => G.v3(x + (k ? U.sin(k * 2.7 + i) * 0.9 : 0), y + k * 3.6, vz + (k ? U.cos(k * 3.9 + i) * 0.8 : 0))), arc = M(g.tube(pts, [0.13, 0.12, 0.11, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], { n: 34, seg: 5 }), G.glow(0xeaf2ff), 0, 0, 0, scene), halo = M(g.tube(pts, pts.map(() => 0.34), { n: 34, seg: 6 }), G.glow(0x7fa8ff, 0.35), 0, 0, 0, scene); arc.castShadow = halo.castShadow = false;
          ticks.push((dt, t) => { const u = (t + i * 1.05) % T0, was = v.on; v.on = u < 0.28; v.soon = u > T0 - 0.85; const k = v.soon ? (u - T0 + 0.85) / 0.85 : 0; spot.visible = v.soon; spot.scale.setScalar(U.max(0.01, k)); ring.scale.setScalar(1 + (v.soon ? U.sin(t * 34) * 0.05 : 0)); arc.visible = halo.visible = v.on && U.sin(t * 90 + i) > -0.6;
            if (v.soon && U.random() < dt * 50) F.puff(G.v3(x + G.rand(-1.3, 1.3), y + 0.1, vz + G.rand(-1.3, 1.3)), { n: 1, color: [0x9fc4ff, 0xffffff], up: 3.4, speed: 0.3, size: 0.14, life: 0.45 });
            if (v.on && !was && U.abs(P.pos.z - vz) < 26) { G.audio.play("crack", G.v3(x, y, vz)); G.audio.play("shoot", G.v3(x, y, vz)); F.ring(G.v3(x, y + 0.15, vz), 2.2, 0xcfe0ff, 0.3, true); F.puff(G.v3(x, y + 0.2, vz), { n: 18, color: [0xcfe0ff, 0xffffff], speed: 6, up: 3, size: 0.24, life: 0.35 }); if (U.abs(P.pos.z - vz) < 9) F.shake = U.max(F.shake, 0.25); }
            if (v.on && !P.ride && U.hypot(P.pos.x - x, P.pos.z - vz) < 1.55 && P.pos.y > y - 0.6 && P.pos.y < y + 6 && P.act?.kind !== "dodge") P.hurt(9, G.v3(x, y, vz - 0.4), 5, 4); }); z -= 1.9; } K.z = z - 1.6;
      },
      // Fen: leaves that hold you for a while, and go under if you stay
      lilies(n = 1) {
        const count = n > 1 ? 6 : 5, y = K.y; let z = K.z; for (let i = 0; i < count; i++) {
          z -= 3.5; let s = 0; const x = X + (n > 1 ? 0 : [0, 1.5, -1.2, 1, 0][i]), b = K.rider(x, z, 3.7, 3.5, y + 0.15 * i, (t, v) => v.set(n > 1 ? U.sin(t * 0.85 + i * 1.7) * 1.7 : 0, -s, 0));
          M(g.cyl(2.5, 2.3, 0.16, 26), 0x6f9a3c, 0, 0.24, 0, b.mesh); M(g.ring(2.42, 0.1, 30), 0x4f7a2e, 0, 0.3, 0, b.mesh).rotation.x = U.PI / 2; for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, q = M(g.box(0.05, 0.02, 2), 0x8fb858, U.sin(a) * 1.2, 0.325, U.cos(a) * 1.2, b.mesh); q.rotation.y = a; q.castShadow = false; } if (i % 2) { for (let k = 0; k < 6; k++) { const a = k * 1.047, q = M(g.cone(0.16, 0.6, 5), 0xffd6ec, 1.7 + U.cos(a) * 0.2, 0.55, 1.5 + U.sin(a) * 0.2, b.mesh); q.rotation.set(U.sin(a) * 0.6, 0, -U.cos(a) * 0.6); } M(g.ball(0.13, 10), LIGHT, 1.7, 0.6, 1.5, b.mesh); }
          let wet = 0; ticks.unshift((dt) => { const on = P.grounded && P.floor === b; s = on ? U.min(9, s + dt * ((n > 1 ? 0.7 : 0.45) + s * 1.15)) : U.max(0, s - dt * 2.6); if (on && (wet -= dt) < 0) { wet = 0.25; F.ring(G.v3(P.pos.x, b.max.y + 0.05, P.pos.z), 1.4, color, 0.5, true); } }); z -= 1.75; } K.y += 0.15 * count; K.z = z - 1.6;
      },
      // Amber: great logs swinging across the bridge
      logs(n = 1) {
        const count = n > 1 ? 5 : 4, gap = 6.6, w = n > 1 ? 1.85 : 1.5, y = K.y, L = 6.4; let z = K.z; for (let i = 0; i < count; i++) {
          K.floor(X, z - gap / 2, n > 1 ? 3 : 3.8, gap - 0.02, y); const vz = z - gap / 2, v = { z: vz, on: false, soon: false, flat: true }, top0 = y + 7.4, arm = new T.Group(); (sp.vents ||= []).push(v); arm.position.set(X, top0, vz); scene.add(arm); M(g.box(1.5, 0.9, 1.5), WALL, X, top0 + 0.35, vz, scene); M(g.ico(0.35), LIGHT, X, top0 + 1.2, vz, scene); for (const s of [-1, 1]) M(g.cyl(0.05, 0.05, L, 6), 0x8a6a3e, 0, -L / 2, s * 0.35, arm);
          const log = M(g.cyl(0.72, 0.78, 2.1, 14), 0x7a5232, 0, -L, 0, arm); log.rotation.z = U.PI / 2; for (const s of [-1, 1]) { M(g.cyl(0.6, 0.6, 0.06, 14), 0xd9b27a, s * 1.07, -L, 0, arm).rotation.z = U.PI / 2; M(g.ring(0.79, 0.07, 22), LIGHT, s * 0.7, -L, 0, arm).rotation.y = U.PI / 2; } const c = G.v3(), swing = (t) => U.sin(U.sin(t * w + i * 1.25) * 1.12) * L;
          ticks.push((dt, t) => { const a = U.sin(t * w + i * 1.25) * 1.12; arm.rotation.z = a; c.set(X + U.sin(a) * L, top0 - U.cos(a) * L, vz); const was = v.on; v.on = U.abs(swing(t)) < 2; v.soon = U.abs(swing(t + 0.25)) < 2 || U.abs(swing(t + 0.5)) < 2; if (v.on && !was && U.abs(P.pos.z - vz) < 14) G.audio.play("whoosh", c); if (!P.ride && U.abs(P.pos.z - vz) < 1.05 && U.abs(P.pos.x - c.x) < 1.4 && P.pos.y < c.y + 0.8 && P.pos.y + 1.6 > c.y - 0.7 && P.act?.kind !== "dodge") { if (P.hurt(9, G.v3(P.pos.x - U.cos(t * w + i * 1.25) * 2, y, vz), 11, 5)) G.audio.play("thump", c); } });
          if (i % 2) K.gem(X, y, z - gap + 0.6); z -= gap; } K.z = z - 1.8;
      },
      // Spring: stand on a spout and wait for it to blow
      spouts(n = 1) {
        const count = n > 1 ? 4 : 3, T0 = n > 1 ? 2.2 : 2.6; let z = K.z - 0.3; for (let i = 0; i < count; i++) {
          z -= i ? 5.9 : 3.6; if (i) K.y += 4; const y = K.y, x = X + (n > 1 && i ? (i % 2 ? 1.8 : -1.8) : 0), l = [[g.loft("spt1", [[-0.9, 1.2], [-0.4, 2.2], [-0.06, 2.35], [0, 2.2], [0.001, 0.002]], 28), 0xd8cdb0, 0, 0, 0], [g.ring(1.25, 0.16, 28), 0xc9925c, 0, 0.02, 0, U.PI / 2], [g.ring(1.75, 0.12, 28), 0xe6dcc2, 0, 0.0, 0, U.PI / 2], [g.cyl(0.8, 0.3, 6, 10), 0xb8ab8c, 0, -3.8, 0]]; M(G.merge(l), G.world.propMat, x, y, z, scene); sp.add(x, y - 0.9, z, 3.9, 0.9, 3.9); const pool = M(new T.CircleGeometry(1.15, 28), G.glow(0x5fe0dc, 0.75), x, y + 0.03, z, scene); pool.rotation.x = -U.PI / 2; pool.castShadow = false; const jet = M(g.cyl(0.8, 0.55, 7, 16), G.glow(0xd8fffa, 0.4), x, y + 3.5, z, scene); jet.castShadow = false; (sp.spouts ||= []).push({ x, z, y }); let k = 0; const cz = z;
          ticks.push((dt, t) => { const u = (t + i * 0.8) % T0, on = u < 0.55, soon = u > T0 - 0.8; k = G.damp(k, on ? 1 : 0, on ? 22 : 7, dt); jet.visible = k > 0.03; jet.scale.set(1, U.max(0.01, k), 1); jet.position.y = y + 3.5 * k; pool.scale.setScalar(soon ? 1 + U.sin(t * 40) * 0.07 : 1); if ((soon || on) && U.random() < dt * (on ? 60 : 26)) F.puff(G.v3(x + G.rand(-0.9, 0.9), y + 0.1, cz + G.rand(-0.9, 0.9)), { n: 1, color: [0xffffff, 0xcffff8], up: on ? 13 : 2.4, speed: 0.7, size: on ? 0.4 : 0.2, life: 0.6 });
            if (on && P.grounded && !P.ride && P.vel.y < 4 && U.abs(P.pos.y - y) < 0.7 && U.hypot(P.pos.x - x, P.pos.z - cz) < 2) { P.act = null; P.jump(); P.vel.y = 18.4; P.holdY = false; G.audio.play("pad"); F.ring(G.v3(x, y + 0.3, cz), 2.4, color, 0.35, true); G.input.rumble(0.3, 0.6, 120); } }); if (i) K.gem(x, y + 2.4, z + 2.6); z -= 0; } K.y += 4; K.z = z - 3.4;
      },
    };
  };

  // ---- What floats round each world: islands, and what stands on them ----
  // island [color, kind of ground], what's big, what's small, and how big
  const LAND = {
    meadow: [0x8a7d68, -3, ["oak", "elm", "oak", "rock", "birch"], ["daisy", "poppy", "bush", "fern"], 1.15], hill: [0x9a8a72, -3, ["maple", "menhir", "elm", "maple"], ["hedge", "poppy", "bush"], 1.25], wood: [0x5f6a58, -3, ["willow", "oak", "stump", "willow"], ["fern", "shrooms", "fern"], 1.7],
    mesa: [0xb0673f, -4, ["redrock", "cactus", "redrock"], ["tuft", "pebbles"], 1.9], pine: [0x7f93a8, -6, ["snowpine", "snowpine", "snowrock"], ["pebbles", "bell"], 1.25], glass: [0x6d6490, -4, ["shard", "geode", "shard"], ["shardlet", "shardlet"], 1.7],
    cap: [0x6e6078, -3, ["cap", "cap"], ["shrooms", "fern", "shrooms"], 1.7], tide: [0xb9ab88, -4, ["palm", "palm", "rock"], ["reed", "tuft"], 1.2], bone: [0xc9b27a, -4, ["ribs", "dead", "menhir"], ["bones", "tuft"], 1.4],
    petal: [0x9a7480, -3, ["blossom", "blossom", "blossom", "rock"], ["pinks", "rosebush", "pinks"], 1.35], frost: [0x9cb4c6, -6, ["ice", "whale", "ice"], ["shardlet", "pebbles"], 1.5], ash: [0x443b42, -4, ["basalt", "vent", "burnt"], ["embers", "embers"], 1.6], storm: [0x6d7684, -4, ["menhir", "snowpine", "rock", "menhir"], ["heather", "pebbles", "heather"], 1.4], fen: [0x5a6048, -3, ["willow", "stump", "log", "dead"], ["reed", "shrooms", "fern"], 1.4], amber: [0x8a6a48, -3, ["aspen", "rowan", "aspen", "rock"], ["goldfern", "goldfern", "shrooms"], 1.25], spring: [0xb0a68c, -4, ["mound", "redrock", "dead"], ["pebbles", "tuft"], 1.2],
    practice: [0x5f5680, -4, ["menhir", "dead", "shard"], ["shardlet", "tuft"], 1.4],
  };
  LAND.tutorial = LAND.meadow;

  // ---- Each world: route (what's before each room, then before the door), rooms [width, depth, cover], sky [below, above, horizon, cloud], fog, sun, and what's in the air [colors, rise, how much] ----
  G.WORLDS = {
    meadow: { route: [["isles", "carousel"], ["bars", "cliff"], ["carousel:2", "rail"]], rooms: [[27, 24, "poles"], [30, 24, "ring"]], sky: [[0.1, 0.2, 0.2], [0.3, 0.52, 0.5], [0.98, 0.8, 0.45], [0.4, 0.5, 0.3]], fog: 0x24443c, sun: 0xffe9b8, air: [[0xfff3b0, 0x9dff8a], 0.4, 9] },
    hill: { route: [["spiral", "pillars"], ["wheel", "zip", "zigzag"], ["spiral:2", "cannon"]], rooms: [[24, 24, "keep"], [26, 26, "walls"]], sky: [[0.24, 0.13, 0.12], [0.5, 0.36, 0.34], [1, 0.68, 0.32], [0.5, 0.34, 0.16]], fog: 0x4a3028, sun: 0xffd09a, air: [[0xffd36b, 0xffffff], 0.2, 5] },
    wood: { route: [["swings", "lift"], ["bars", "swings:2"], ["crumble", "movers", "rail"]], rooms: [[26, 23, "grove"], [28, 26, "grove"]], sky: [[0.02, 0.12, 0.14], [0.08, 0.3, 0.32], [0.4, 0.8, 0.66], [0.1, 0.5, 0.42]], fog: 0x0e3336, sun: 0xc8ffe6, air: [[0x7ff3e0, 0xd8ff9a], 0.5, 16] },
    mesa: { route: [["pistons", "pad"], ["wheel", "pistons:2"], ["bars", "zip"]], rooms: [[30, 21, "walls"], [27, 27, "keep"]], sky: [[0.3, 0.1, 0.08], [0.56, 0.26, 0.26], [1, 0.5, 0.2], [0.55, 0.24, 0.1]], fog: 0x54281e, sun: 0xffbf82, air: [[0xffa35a, 0xe3bd72], 0.1, 8] },
    pine: { route: [["raft", "cliff"], ["lift", "pillars"], ["raft:2", "cannon"]], rooms: [[26, 24, "grove"], [30, 24, "poles"]], sky: [[0.06, 0.12, 0.26], [0.22, 0.38, 0.6], [0.8, 0.86, 0.95], [0.3, 0.5, 0.6]], fog: 0x24405e, sun: 0xeaf4ff, air: [[0xffffff, 0xcfe6ff], -1.4, 22] },
    glass: { route: [["phase", "zigzag"], ["rail", "phase:2"], ["lift", "crumble", "cannon"]], rooms: [[23, 27, "lanes"], [30, 23, "ring"]], sky: [[0.12, 0.08, 0.3], [0.36, 0.3, 0.66], [0.6, 0.9, 1], [0.5, 0.4, 0.8]], fog: 0x2e2a5e, sun: 0xdfe4ff, air: [[0xa6e8ff, 0xc9b8ff], 0.3, 12] },
    cap: { route: [["caps", "wheel"], ["pillars", "caps:2"], ["movers", "zip"]], rooms: [[26, 26, "ring"], [28, 24, "poles"]], sky: [[0.12, 0.05, 0.16], [0.3, 0.2, 0.42], [1, 0.55, 0.7], [0.2, 0.55, 0.45]], fog: 0x34203e, sun: 0xffd6e6, air: [[0xffa0c8, 0x9dffd0], 0.7, 16] },
    tide: { route: [["jets", "isles"], ["zip", "movers"], ["jets:2", "rail"]], rooms: [[31, 22, "poles"], [26, 26, "ring"]], sky: [[0.01, 0.14, 0.22], [0.08, 0.42, 0.52], [0.7, 0.98, 0.94], [0.2, 0.6, 0.66]], fog: 0x0e4250, sun: 0xd8fff8, air: [[0x7fe8ff, 0xffffff], 1.6, 18] },
    bone: { route: [["spine", "cannon"], ["bars", "wheel"], ["spine:2", "zip"]], rooms: [[30, 22, "lanes"], [27, 27, "ring"]], sky: [[0.28, 0.2, 0.1], [0.55, 0.45, 0.28], [1, 0.86, 0.5], [0.6, 0.45, 0.2]], fog: 0x5a4526, sun: 0xffe3a8, air: [[0xe3bd72, 0xfff0c8], 0.1, 14] },
    petal: { route: [["stream", "pad"], ["leaves", "bars"], ["stream:2", "rail"]], rooms: [[26, 24, "grove"], [30, 25, "keep"]], sky: [[0.24, 0.1, 0.2], [0.62, 0.38, 0.52], [1, 0.8, 0.78], [0.8, 0.4, 0.5]], fog: 0x5a2c46, sun: 0xffe0e8, air: [[0xffc4da, 0xf29bbd], -0.9, 26] },
    frost: { route: [["slide", "cliff"], ["pillars", "zip"], ["crumble", "lift"], ["slide:2", "cannon"]], rooms: [[27, 23, "ring"], [30, 22, "walls"], [28, 28, "keep"]], sky: [[0.08, 0.2, 0.34], [0.38, 0.58, 0.74], [0.9, 0.98, 1], [0.3, 0.7, 0.6]], fog: 0x3c5e78, sun: 0xf2fbff, air: [[0xffffff, 0xe4f6ff], -2.4, 34] },
    ash: { route: [["vents", "pad"], ["crumble", "lift"], ["zigzag", "vents:2"], ["cannon", "zip"]], rooms: [[26, 23, "poles"], [24, 28, "lanes"], [30, 27, "keep"]], sky: [[0.42, 0.08, 0.02], [0.14, 0.07, 0.09], [1, 0.32, 0.08], [0.4, 0.12, 0.05]], fog: 0x2c1214, sun: 0xffb08a, air: [[0xff7a2a, 0xffd257], 1.8, 22] },
    storm: { route: [["bolts", "cliff"], ["pillars", "zip"], ["bolts:2", "cannon"]], rooms: [[28, 24, "lanes"], [30, 26, "keep"]], sky: [[0.06, 0.08, 0.14], [0.2, 0.25, 0.36], [0.62, 0.7, 0.86], [0.42, 0.46, 0.6]], fog: 0x222c3e, sun: 0xd4e2ff, air: [[0x9fc4ff, 0xffffff], -6, 30] },
    fen: { route: [["lilies", "bars"], ["movers", "lilies:2"], ["crumble", "lift", "rail"]], rooms: [[27, 25, "ring"], [29, 25, "grove"]], sky: [[0.05, 0.1, 0.06], [0.18, 0.27, 0.18], [0.72, 0.8, 0.42], [0.3, 0.42, 0.2]], fog: 0x1c2c1c, sun: 0xeaffc0, air: [[0xb8ff8a, 0xfff6a0], 0.4, 14] },
    amber: { route: [["logs", "zigzag"], ["bars", "rail"], ["logs:2", "cannon"]], rooms: [[28, 25, "grove"], [28, 28, "keep"]], sky: [[0.26, 0.14, 0.05], [0.56, 0.38, 0.2], [1, 0.76, 0.34], [0.7, 0.42, 0.14]], fog: 0x52341a, sun: 0xffdf9a, air: [[0xffc24a, 0xe07a2a, 0xffe49a], -1, 24] },
    spring: { route: [["spouts", "isles"], ["crumble", "spouts:2"], ["wheel", "zip"]], rooms: [[30, 23, "poles"], [27, 27, "ring"]], sky: [[0.1, 0.24, 0.26], [0.42, 0.56, 0.56], [1, 0.84, 0.62], [0.6, 0.78, 0.76]], fog: 0x3c5a5a, sun: 0xfff2d6, air: [[0xffffff, 0xcffff8], 1.4, 18] },
    // The last door asks for something from most of the others
    first: { route: [["carousel:2", "bolts:2", "swings:2"], ["phase:2", "lilies:2", "pistons:2", "rail"], ["jets:2", "logs:2", "stream:2", "caps:2"], ["slide:2", "spouts:2", "vents:2", "cannon"], []], rooms: [[28, 24, "lanes"], [28, 26, "grove"], [30, 26, "keep"], [40, 38, "ring"]], sky: [[0.05, 0.01, 0.1], [0.2, 0.05, 0.2], [1, 0.2, 0.34], [0.5, 0.08, 0.4]], fog: 0x1c0a26, sun: 0xffc2cc, air: [[0xff4d7a, 0xb04dff], 0.9, 20] },
  };
  G.WORLDS.plain = { sky: [[0.1, 0.07, 0.22], [0.3, 0.22, 0.42], [0.85, 0.55, 0.42], [0.2, 0.32, 0.5]], fog: 0x1d1436, sun: 0xffe2c0, rooms: [] };

  // Scatters them to both sides, clear of the way through. k moves them gently
  G.dress = (door, scene, ticks, r, end) => {
    // The last door has a piece of every land, broken off
    const w = G.WORLDS[door.id] || G.WORLDS.plain, FL = G.flora, all = Object.values(LAND).slice(0, 16); FL.sun.uSunC.value.set(w.sun).multiplyScalar(1.1);
    const parts = new Map(), put = (geo, home, x, y, z, s, a) => { if (!parts.has(geo)) parts.set(geo, []); parts.get(geo).push([home, new T.Matrix4().compose(G.v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, a, 0)), G.v3(s, s, s))]); }, homes = [];
    for (let i = 0, n = U.max(16, U.round(-end.z / 7)); i < n; i++) { const L = door.final ? all[i % 16] : LAND[door.id] || LAND.meadow, near = i % 3 < 2, s = near ? 0.75 + r() * 0.75 : 1.8 + r() * 1.6, side = i % 2 ? 1 : -1, h = { x: side * (near ? 27 + r() * 16 : 52 + r() * 46), y: -11 + r() * 24 + (i / n) * end.y, z: 14 - ((i + r()) / n) * (-end.z + 60), s, a: r() * 6.28, p: r() * 6, m: new T.Matrix4() }; homes.push(h);
      put(FL.isle(L[0], L[1], i % 3), h, 0, 0, 0, 1, 0); const big = FL.kinds[L[2][U.floor(r() * L[2].length)]].near; put(big, h, (r() - 0.5) * 1.6, 0.22, (r() - 0.5) * 1.6, L[4] * (0.75 + r() * 0.35), r() * 6.28); for (let k = 0; k < 6; k++) { const a = k * 1.05 + r(), d = 1.5 + r() * 1.3; put(FL.small[L[3][U.floor(r() * L[3].length)]], h, U.cos(a) * d, 0.16, U.sin(a) * d, 0.9 + r() * 0.6, r() * 6.28); } }
    const list = [...parts].map(([geo, l]) => { const m = new T.InstancedMesh(geo.clone(), FL.inside, l.length); m.frustumCulled = false; m.name = "isles"; scene.add(m); return [m, l]; }), at = new T.Matrix4(), one = G.v3(), q = new T.Quaternion(), up1 = G.v3(0, 1, 0);
    const drift = (dt, t) => { for (const h of homes) h.m.compose(one.set(h.x, h.y + U.sin(t * 0.4 + h.p) * 0.7, h.z), q.setFromAxisAngle(up1, h.a + U.sin(t * 0.1 + h.p) * 0.06), G.v3(h.s, h.s, h.s)); for (const [m, l] of list) { l.forEach(([h, o], i) => m.setMatrixAt(i, at.multiplyMatrices(h.m, o))); m.instanceMatrix.needsUpdate = true; } }; drift(0, 0); ticks.push(drift); if (!w.air) return w;
    const [cols, up, many] = w.air; ticks.push((dt) => { if (U.random() < dt * many) F.puff(G.v3(P.pos.x + G.rand(-15, 15), P.pos.y + (up < 0 ? G.rand(3, 11) : G.rand(-3, 6)), P.pos.z + G.rand(-20, 8)), { n: 1, color: cols, speed: 0.5, up, size: 0.15, life: 2.6, drag: 0.4 }); });
    return w;
  };
})();
