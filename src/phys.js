// Solid things are upright boxes, over a height map outside or over nothing at all in a temple.
"use strict";
(() => {
  // How high a box's top is here. A roof has a top that slopes.
  G.topAt = (b, x, z) => (b.top ? b.top(G.clamp(x, b.min.x, b.max.x), G.clamp(z, b.min.z, b.max.z)) : b.max.y);
  // A space is a place you can be in: the land, or one temple
  G.makeSpace = (o) => {
    const grid = new Map(), C = 16, all = [], loose = [];
    const sp = {
      name: "", ground: () => -Infinity, water: () => null, killY: -40, targets: [], updrafts: [], movers: [], bars: [], rails: [], enemies: [], ...o, boxes: all,
      // [x, z] is the middle, y the bottom
      add(x, y, z, w, h, d, opts = {}) {
        const b = { min: G.v3(x - w / 2, y, z - d / 2), max: G.v3(x + w / 2, y + h, z + d / 2), solid: true, climb: false, vel: G.v3(), ...opts };
        all.push(b);
        if (opts.moves) loose.push(b);
        else for (let i = Math.floor(b.min.x / C); i <= Math.floor(b.max.x / C); i++) for (let k = Math.floor(b.min.z / C); k <= Math.floor(b.max.z / C); k++) { const key = i * 4096 + k; (grid.get(key) || grid.set(key, []).get(key)).push(b); }
        return b;
      },
      remove(b) { b.solid = false; b.gone = true; for (const l of [all, loose]) { const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } for (const l of grid.values()) { const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } },
      // The highest thing to stand on that isn't far above the ground
      top(x, z, reach = 2.6) { const g = sp.ground(x, z); let y = g; for (const b of sp.near(x, z, 0.1)) if (b.solid && x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z && G.topAt(b, x, z) < g + reach) y = Math.max(y, G.topAt(b, x, z)); return y; },
      near(x, z, r) {
        const out = loose.slice();
        for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let k = Math.floor((z - r) / C); k <= Math.floor((z + r) / C); k++) { const l = grid.get(i * 4096 + k); if (l) for (const b of l) if (!out.includes(b)) out.push(b); }
        return out;
      },
    };
    return sp;
  };
  G.shift = (b, x, y, z) => { b.min.x += x; b.max.x += x; b.min.y += y; b.max.y += y; b.min.z += z; b.max.z += z; };

  // Moves something round and upright: { pos, vel, r, h, step }. Leaves grounded, floor and wall behind on it.
  G.move = (e, dt, sp = G.space) => {
    const n = Math.max(1, Math.ceil((Math.hypot(e.vel.x, e.vel.z) * dt) / 0.35)), step = e.step ?? 0.5;
    e.wall = null;
    for (let i = 0; i < n; i++) {
      e.pos.x += (e.vel.x * dt) / n; e.pos.z += (e.vel.z * dt) / n;
      for (const b of sp.near(e.pos.x, e.pos.z, e.r)) {
        if (!b.solid || b === e.self || e.pos.y + step >= G.topAt(b, e.pos.x, e.pos.z) || e.pos.y + e.h <= b.min.y) continue;
        const cx = G.clamp(e.pos.x, b.min.x, b.max.x), cz = G.clamp(e.pos.z, b.min.z, b.max.z);
        let dx = e.pos.x - cx, dz = e.pos.z - cz, d = Math.hypot(dx, dz);
        if (d >= e.r) continue;
        if (d > 1e-5) { dx /= d; dz /= d; e.pos.x = cx + dx * e.r; e.pos.z = cz + dz * e.r; }
        else {
          const l = e.pos.x - b.min.x, r = b.max.x - e.pos.x, f = e.pos.z - b.min.z, k = b.max.z - e.pos.z, m = Math.min(l, r, f, k);
          dx = dz = 0;
          if (m === l) { dx = -1; e.pos.x = b.min.x - e.r; } else if (m === r) { dx = 1; e.pos.x = b.max.x + e.r; } else if (m === f) { dz = -1; e.pos.z = b.min.z - e.r; } else { dz = 1; e.pos.z = b.max.z + e.r; }
        }
        e.wall = { x: dx, z: dz, box: b };
      }
    }
    const was = e.grounded, y0 = e.pos.y;
    let y = y0 + e.vel.y * dt, floor = sp.ground(e.pos.x, e.pos.z), on = null;
    for (const b of sp.near(e.pos.x, e.pos.z, e.r)) {
      if (!b.solid || b === e.self) continue;
      const dx = e.pos.x - G.clamp(e.pos.x, b.min.x, b.max.x), dz = e.pos.z - G.clamp(e.pos.z, b.min.z, b.max.z);
      if (dx * dx + dz * dz > e.r * e.r * 0.6) continue;
      const top = G.topAt(b, e.pos.x, e.pos.z);
      if (top <= y0 + step + 0.02 + Math.max(0, b.vel.y * dt)) { if (top > floor) { floor = top; on = b; } }
      else if (b.min.y >= y0 + e.h - 0.3 && y + e.h > b.min.y) { y = b.min.y - e.h; e.vel.y = Math.min(0, e.vel.y); }
    }
    e.grounded = false; e.floor = on;
    if (y <= floor) { e.fell = -e.vel.y; y = floor; e.vel.y = Math.max(0, e.vel.y); e.grounded = true; }
    else if (was && e.vel.y <= 0.01 && y - floor < 0.55) { y = floor; e.grounded = true; }
    e.pos.y = y;
    if (on && e.grounded) { e.pos.x += on.vel.x * dt; e.pos.z += on.vel.z * dt; }
  };

  // First thing a straight line meets: { t (0 to 1), pos, normal, box | terrain }. skip(box) lets it through some.
  G.cast = (a, b, sp = G.space, skip) => {
    let best = null;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, len = Math.hypot(dx, dy, dz), D = [dx, dy, dz], A = [a.x, a.y, a.z];
    const seen = sp.near((a.x + b.x) / 2, (a.z + b.z) / 2, Math.max(Math.abs(dx), Math.abs(dz)) / 2 + 0.1);
    for (const q of seen) {
      if (!q.solid || skip?.(q)) continue;
      const lo = [q.min.x, q.min.y, q.min.z], hi = [q.max.x, q.max.y, q.max.z];
      let t0 = 0, t1 = 1, ax = -1, ok = true;
      for (let i = 0; i < 3 && ok; i++) {
        if (Math.abs(D[i]) < 1e-9) { if (A[i] < lo[i] || A[i] > hi[i]) ok = false; continue; }
        let u = (lo[i] - A[i]) / D[i], v = (hi[i] - A[i]) / D[i]; if (u > v) [u, v] = [v, u];
        if (u > t0) { t0 = u; ax = i; } if (v < t1) t1 = v; if (t0 > t1) ok = false;
      }
      if (ok && ax >= 0 && (!best || t0 < best.t)) { const n = G.v3(); n.setComponent(ax, -Math.sign(D[ax])); best = { t: t0, normal: n, box: q }; }
    }
    if (sp.outside) {
      const n = Math.ceil(len / 1.5); let p = 0;
      for (let i = 1; i <= n; i++) {
        const t = i / n; if (best && p > best.t) break;
        if (a.y + dy * t < sp.ground(a.x + dx * t, a.z + dz * t)) {
          let lo = p, hi = t; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (a.y + dy * m < sp.ground(a.x + dx * m, a.z + dz * m)) hi = m; else lo = m; }
          if (!best || lo < best.t) best = { t: lo, normal: sp.normal(a.x + dx * lo, a.z + dz * lo), terrain: true };
          break;
        }
        p = t;
      }
    }
    if (best) best.pos = G.v3(a.x + dx * best.t, a.y + dy * best.t, a.z + dz * best.t);
    return best;
  };
  // Can a blow from here land on that, or is there a wall between? who: { pos, r, h, floor }. floor: what the one hitting stands on.
  // Any part of it showing will do. Hills, poles thin enough to swing round, and what either one stands on don't count
  G.reaches = (from, who, floor, sp = G.space) => {
    const flat = { near: sp.near }, skip = (b) => b === floor || b === who.floor || b === who.self || b.top || Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < 1.45, p = who.pos, h = who.h || 1, dx = p.x - from.x, dz = p.z - from.z, l = Math.hypot(dx, dz) || 1, s = (who.r || 0.4) * 0.8, sx = (-dz / l) * s, sz = (dx / l) * s, high = G.v3(from.x, from.y + 0.6, from.z);
    const clear = (a, x, y, z) => !G.cast(a, G.v3(x, y, z), flat, skip);
    return clear(from, p.x, p.y + h * 0.55, p.z) || clear(high, p.x, p.y + h * 0.9, p.z) || clear(from, p.x + sx, p.y + h * 0.55, p.z + sz) || clear(from, p.x - sx, p.y + h * 0.55, p.z - sz);
  };
})();
