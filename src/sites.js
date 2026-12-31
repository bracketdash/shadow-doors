// Ancient ruins all over the island, ten kinds of them (KIND). G.SITES in data.js says where each one stands, and courses.js builds them.
"use strict";
(() => {
  const U = Math, W = G.world, sp = W.space, ground = W.ground, X = (G.sites = {}), PI = U.PI, clamp = G.clamp;
  // Stone to suit the land it stands in: walls, then caps and columns
  const TONE = { glass: [0x9a98b4, 0xb9b8d0], caps: [0x8f9a8a, 0xaeb7a0], dunes: [0xc49a66, 0xdfb982], bloom: [0xb09aa0, 0xd3bcc4], ash: [0x5f5862, 0x7d737f], ice: [0xa3b1bd, 0xc6d2da], storm: [0x737983, 0x949ba5], fen: [0x76806c, 0x949d85], amber: [0x988368, 0xbca482], spring: [0xaaa698, 0xcfcab8] };
  X.tone = (x, z) => TONE[G.regionAt(x, z)?.id] || (x < -320 && W.cold(x, z) < 0.5 ? [0xb08a68, 0xcaa684] : [0xa09a92, 0xbab4a4]);

  // Tools for building at a spot, turned by quarter turns. Sizes and places are in the ruin's own directions, heights from its floor
  X.tools = (x0, z0, y, turn, L, ivy, [A, B]) => {
    const r = L.r, K = { r, A, B, L };
    K.to = (a, b) => { const [p, q] = [[a, b], [-b, a], [-a, -b], [b, -a]][turn & 3]; return [x0 + p, z0 + q]; };
    const odd = turn & 1, ry = (-turn * PI) / 2, low = (x, z, w, d) => { let m = y; for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) m = U.min(m, ground(x + a * w, z + b * d)); return m - 0.6; };
    K.solid = (a, b, w, h0, h1, d, o) => { const [x, z] = K.to(a, b); return sp.add(x, y + h0, z, odd ? d : w, h1 - h0, odd ? w : d, o); };
    // A wall from the ground (or from h0) up to h
    K.wall = (a, b, w, h, d, o = {}) => { const [x, z] = K.to(a, b), ww = odd ? d : w, dd = odd ? w : d, y0 = o.from === undefined ? low(x, z, ww, dd) : y + o.from; L.wall(x, y0, z, ww, y + h - y0, dd, o.color || A, { bh: 0.8, bw: 1.5, holes: 0.06, cap: o.flat ? undefined : B, ...o }); sp.add(x, y0, z, ww, y + h - y0, dd); if (o.ivy) { const n = U.min(o.ivy, 3); for (let k = 0; k < n; k++) { const s = r() < 0.5 ? -1 : 1, long = U.max(ww, dd), u = (r() - 0.5) * long * 0.7, out = ww >= dd ? G.v3(0, 0, s) : G.v3(s, 0, 0); ivy.push({ at: G.v3(x + (ww >= dd ? u : (s * ww) / 2), y + h - 0.05, z + (ww >= dd ? (s * dd) / 2 : u)), out, wide: 1 + r() * 1.2, long: U.min(6, (h - (o.from || 0)) * (0.35 + r() * 0.4)) }); } } };
    K.block = (a, h, b, w, hh, d, color, o = {}) => { const [x, z] = K.to(a, b); L.block(x, y + h, z, w, hh, d, color, { ry: ry + (o.spin || 0), ...o }); };
    K.column = (a, b, h, rad = 0.5, snapped = false, from = 0) => { const [x, z] = K.to(a, b); L.column(x, y + from, z, h, rad, B, { base: A, snapped, seg: 18 }); sp.add(x, y + from - 1, z, rad * 1.9, h + 1, rad * 1.9); if (snapped) L.rubble(x, z, 1.8, 5, B, K.over); else if (r() < 0.3) ivy.push({ at: G.v3(x, y + from + h - 0.2, z + rad), out: G.v3(0, 0, 1), wide: 0.6, long: 2 + r() * 2 }); };
    K.over = (x, z) => sp.top(x, z, 1.2); K.rubble = (a, b, R, n, size = 1) => { const [x, z] = K.to(a, b); L.rubble(x, z, R, n, A, K.over, { size }); };
    // Flagstones, with some gone
    K.floor = (w, d, gone = 0.12, s = 1.9) => { K.solid(0, 0, w, -1, 0.08, d); const n = U.round(w / s), m = U.round(d / s); for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) if (r() > gone) K.block(((i + 0.5) / n - 0.5) * w, -0.07 + r() * 0.03, ((k + 0.5) / m - 0.5) * d, w / n - 0.06, 0.3, d / m - 0.06, r() < 0.5 ? A : B, { rough: 0.05 }); };
    // A round arch from pier to pier, with stone filled in above it up to top
    K.arch = (a, b, spring, R, d, top, half = 1) => { const th = 0.62, n = U.max(7, U.round(R * 3.4)); for (let i = 0; i < n * half; i++) { const t = ((i + 0.5) / n) * PI; K.block(a + U.cos(t) * (R + th / 2), spring + U.sin(t) * (R + th / 2), b, th, ((R + th / 2) * PI) / n - 0.02, d + 0.12, B, { rz: t, rough: 0.03 }); }
      if (half < 1) return; const c = U.max(3, U.round((R * 2) / 1.1)), w = (R * 2) / c; for (let i = 0; i < c; i++) { const u = (i + 0.5) * w - R, y1 = spring + U.sqrt(U.max(0, (R + th * 0.75) ** 2 - u * u)), h = top - y1; if (h < 0.15) continue; const rows = U.max(1, U.round(h / 0.8)); for (let k = 0; k < rows; k++) K.block(a + u, y1 + ((k + 0.5) * h) / rows, b, w - 0.02, h / rows - 0.02, d - r() * 0.08, A); } K.solid(a, b, R * 2, spring + R + 0.1, top, d); };
    K.turned = (a, b, q) => { const [x, z] = K.to(a, b); return X.tools(x, z, y, turn + q, L, ivy, [A, B]); };
    return K;
  };

  const KIND = (X.KIND = {
    // A long hall with its roof gone: two rows of arches, and one end still standing, window and all
    hall(K) {
      const { r } = K, lost = U.floor(r() * 4), up = 6.2 + r() * 1.4; K.floor(27, 14.5);
      for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const gone = s > 0 && (i === lost || i === lost + 1); K.wall(-11 + i * 5.5, s * 4.7, 1.3, gone ? 2 + r() * 2.4 : up, 1.3, { flat: !gone }); } for (let i = 0; i < 4; i++) { if (s > 0 && i >= lost - 1 && i <= lost + 1) { K.rubble(-8.2 + i * 5.5, 4.7, 2.6, 9, 1.5); continue; } K.arch(-8.25 + i * 5.5, s * 4.7, up, 2.1, 1.15, up + 3.4); }
        for (let i = 0; i < 4; i++) if (r() < 0.75) K.wall(-9.5 + i * 6.2, s * 8.6, 5 + r(), 1 + r() * r() * 5, 0.9, { flat: r() < 0.5, ivy: 1 }); }
      const E = K.turned(-14.2, 0, 1), top = up + 6; for (const s of [-1, 1]) E.wall(s * 4.6, 0, 4.4, top - (s > 0 ? 1.6 : 0), 1.4, { flat: true, ivy: 2 }); E.wall(0, 0, 4.8, 6.4, 1.38, { from: 4.2, flat: true }); E.wall(0, 0, 4.8, top, 1.38, { from: 10.3, flat: true }); E.wall(0, 0, 3.6, top + 1.5, 1.3, { from: top, flat: true });
      for (let i = 0; i < 18; i++) { const t = (i / 18) * PI * 2; E.block(U.cos(t) * 2.05, 8.35 + U.sin(t) * 2.05, 0, 0.5, 0.7, 1.55, E.B, { rz: t }); } for (let i = 0; i < 3; i++) { const t = i * 1.047 + 0.3; E.block(0, 8.35, 0, 3.7, 0.2, 0.26, E.B, { rz: t, tint: 0.05 }); } E.solid(0, 0, 4.8, 6.3, 10.4, 0.8);
      for (const s of [-1, 1]) K.wall(14, s * 5, 1.4, 3 + r() * 3.5, 4, { flat: true, ivy: 1 }); K.rubble(13, 0, 4, 16, 1.4);
    },
    // A water channel on tall arches, broken in one place. A worn stair goes up one end
    aqueduct(K, o) {
      const { r } = K, H = 10.4 + r() * 3, P = 7.5, gap = 1 + U.floor(r() * 2); for (let i = -3; i <= 3; i++) K.wall(i * P, 0, 1.9, i === gap || i === gap + 1 ? H - 0.9 : H - 0.95, 2.3, { flat: true, bh: 0.95, bw: 1.6, ivy: 1 });
      for (let i = -3; i < 3; i++) { const a = (i + 0.5) * P, R = (P - 1.9) / 2; if (i === gap) { K.rubble(a, 0, 3.6, 22, 1.9); for (const s of [-1, 1]) K.turned(a, 0, s > 0 ? 0 : 2).arch(0, 0, H - R - 1.6, R, 2, 0, 0.32); continue; } K.arch(a, 0, H - R - 1.6, R, 2, H - 0.9); if (H > 12) K.arch(a, 0, H * 0.42 - R * 0.4, R, 1.5, H * 0.42 + R * 0.6 + 1); }
      for (const [a, b] of [[-3 * P - 1, gap * P + 1], [(gap + 1) * P - 1, 3 * P + 1]]) { const w = b - a, n = U.round(w / 1.7); K.solid((a + b) / 2, 0, w, H - 0.95, H, 2.6); for (let i = 0; i < n; i++) { const c = a + ((i + 0.5) * w) / n; K.block(c, H - 0.48, 0, w / n - 0.03, 0.94, 2.6, K.B); for (const s of [-1, 1]) if (r() < 0.72) K.block(c, H + 0.13, s * 1.12, w / n - 0.05, 0.3, 0.34, K.A); } }
      const steps = U.ceil(H / 1.75); for (let k = 1; k < steps; k++) K.wall(-3 * P - 1 - (k - 0.5) * 2.1, 0, 2.1, H - (k * H) / steps, 2.2, { flat: true, holes: 0.02 }); o.chest(3 * P - 0.6, H, 0); for (let i = 0; i < 3; i++) o.gem(-2 * P + i * 4, H, 0);
    },
    // A stepped pyramid with a stair up the front and a shrine on top
    pyramid(K, o) {
      const { r } = K, T = 2.5, half = [10.4, 7.8, 5.4, 3.2]; half.forEach((w, i) => { const top = (i + 1) * T; K.wall(0, 0, w * 2, top - 0.26, w * 2, { from: i ? top - T - 0.3 : undefined, flat: true, bh: 0.84, bw: 1.7, holes: 0.03 }); K.solid(0, 0, w * 2, top - 0.3, top, w * 2); const n = U.round(w * 1.05), s = (w * 2) / n, inner = (half[i + 1] || 0) - 0.4; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const u = (a + 0.5) * s - w, v = (b + 0.5) * s - w; if (U.max(U.abs(u), U.abs(v)) + s / 2 < inner) continue; K.block(u, top - 0.15, v, s - 0.04, 0.3, s - 0.04, r() < 0.5 ? K.A : K.B, { rough: 0.05 }); } });
      const top = T * 4, z1 = half[3], n = 22, run = top * 1.05; for (let i = 0; i < n; i++) { const h = ((i + 1) / n) * top, z = z1 + run * (1 - (i + 0.5) / n), under = U.max(0, ...half.map((w, k) => (z < w ? (k + 1) * T : 0))), t = h - under + 0.3; if (t > 0.1) K.block((r() - 0.5) * 0.06, h - t / 2, z, 3.6, t, run / n + 0.02, i % 2 ? K.A : K.B, { rough: 0.05 }); }
      { const [xa, za] = K.to(0, z1), [xb, zb] = K.to(0, z1 + run), dx = (xb - xa) / run, dz = (zb - za) / run, base = o.y; K.solid(0, z1 + run / 2, 3.6, -1, top, run, { top: (px, pz) => base + top * (1 - clamp(((px - xa) * dx + (pz - za) * dz) / run)) }); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) { K.column(a * 2.3, b * 2.3, a + b === 2 ? 1.7 : 3.6, 0.36, a + b === 2, top); K.wall(a * 9, b * 9, 1.5, T + 1.5 + r(), 1.5, { from: T, flat: true }); } K.wall(0, -2.3, 5.6, top + 4.3, 0.95, { from: top + 3.6, flat: true }); K.wall(-2.3, 0, 0.95, top + 4.3, 3.6, { from: top + 3.6, flat: true });
      o.chest(0, top, -0.4); for (const [a, h] of [[-9, T], [6.6, T * 2], [-4.4, T * 3]]) o.gem(a, h, -a * 0.4); for (const s of [-1, 1]) K.rubble(s * 11, 9, 3, 12, 1.4);
    },
    // Little rooms packed wall to wall, some fallen to the knee and some three floors high
    rooms(K, o) {
      const { r } = K, C = 5, nx = 5, nz = 4, ph = r() * 6, tall = [U.floor(r() * nx), U.floor(r() * nz)], high = (i, k) => { const d = U.hypot(i - tall[0], k - tall[1]); return clamp(8.6 - d * 2.5 + U.sin(i * 2.3 + k * 1.7 + ph) * 1.5, 0.8, 8.8); }; K.floor(nx * C, nz * C, 0.3, 2.5);
      const edge = (Q, i, k, h, out) => { const q = r(); if (q < (out ? 0.16 : 0.24)) return h > 2 ? K.rubble(0, 0, 0.1, 0) : 0; if (h > 3.4 && q < 0.62) { for (const s of [-1, 1]) Q.wall(s * 1.72, 0, 1.46, h, 0.85, { flat: true }); Q.wall(0, 0, 2.05, h, 0.8, { from: 2.7, flat: true, ivy: 1 }); } else Q.wall(0, 0, C - 0.1, h, 0.85, { flat: h < 4 || r() < 0.6, ivy: h > 3 ? 1 : 0 }); };
      for (let k = 0; k <= nz; k++) for (let i = 0; i < nx; i++) edge(K.turned((i + 0.5 - nx / 2) * C, (k - nz / 2) * C, 0), i, k, high(i, k - 0.5), !k || k === nz); for (let i = 0; i <= nx; i++) for (let k = 0; k < nz; k++) edge(K.turned((i - nx / 2) * C, (k + 0.5 - nz / 2) * C, 1), i, k, high(i - 0.5, k), !i || i === nx);
      for (let i = 0; i < 6; i++) K.rubble((r() - 0.5) * nx * C, (r() - 0.5) * nz * C, 2, 7, 1.2); o.gem((tall[0] + 0.5 - nx / 2) * C, 0.1, (tall[1] + 0.5 - nz / 2) * C); o.gem(-(tall[0] - 1.5) * C * 0.8, 0.1, -(tall[1] - 1) * C * 0.8);
    },
    // A temple on three steps, with tall columns, beams across the ones that still stand, and a gable
    temple(K, o) {
      const { r } = K, nx = 7, nz = 4, sx = 3.8, sz = 4, H = 7.6 + r() * 1.8, w = (nx - 1) * sx, d = (nz - 1) * sz, base = 1.2; for (let i = 0; i < 3; i++) { const e = 3.6 - i * 0.9, a = w + e, b = d + e, h = (i + 1) * 0.4; K.solid(0, 0, a, -1, h, b); const T = K.turned(0, 0, 0); for (const s of [-1, 1]) { const n = U.round(a / 2), m = U.round(b / 2); for (let q = 0; q < n; q++) T.block(((q + 0.5) / n - 0.5) * a, h - 0.3, s * (b / 2 - 0.5), a / n - 0.03, 0.6, 1, i % 2 ? K.B : K.A, { rough: 0.05 }); for (let q = 0; q < m; q++) T.block(s * (a / 2 - 0.5), h - 0.3, ((q + 0.5) / m - 0.5) * (b - 2), 1, 0.6, (b - 2) / m - 0.03, i % 2 ? K.B : K.A, { rough: 0.05 }); } }
      { const n = 11, m = 6, a = w - 0.2, b = d - 0.2; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) K.block(((i + 0.5) / n - 0.5) * a, base - 0.17, ((k + 0.5) / m - 0.5) * b, a / n - 0.05, 0.3, b / m - 0.05, r() < 0.5 ? K.A : K.B, { rough: 0.05 }); }
      const stands = {}, at = (i, k) => [(i - (nx - 1) / 2) * sx, (k - (nz - 1) / 2) * sz], up = (i, k) => stands[i + "," + k]; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { if (i && i < nx - 1 && k && k < nz - 1) continue; const ok = i === 0 || r() < 0.62; stands[i + "," + k] = ok; const [a, b] = at(i, k); K.column(a, b, ok ? H : 1.2 + r() * 4.4, 0.6, !ok, base); }
      const beam = (Q) => { Q.wall(0, 0, Q.w + 0.9, base + H + 1, 1.15, { from: base + H, flat: true, bh: 1, bw: 2 }); }; for (const k of [0, nz - 1]) for (let i = 0; i < nx - 1; i++) if (up(i, k) && up(i + 1, k)) { const [a, b] = at(i + 0.5, k), Q = K.turned(a, b, 0); Q.w = sx - 0.95; beam(Q); } for (const i of [0, nx - 1]) for (let k = 0; k < nz - 1; k++) if (up(i, k) && up(i, k + 1)) { const [a, b] = at(i, k + 0.5), Q = K.turned(a, b, 1); Q.w = sz - 0.95; beam(Q); }
      { const Q = K.turned(at(0, 0)[0], 0, 1); for (let j = 0; j < 4; j++) { const l = (d + 1.4) * (1 - (j + 0.35) / 4.2), n = U.max(1, U.round(l / 1.8)); for (let q = 0; q < n; q++) if (j < 2 || q || r() < 0.6) Q.block(((q + 0.5) / n - 0.5) * l, base + H + 1.32 + j * 0.64, 0, l / n - 0.03, 0.62, 1.05, j % 2 ? K.A : K.B); Q.solid(0, 0, l, base + H + 1 + j * 0.64, base + H + 1.64 + j * 0.64, 1.05); } }
      for (const s of [-1, 1]) K.wall(1.5, s * 2.6, 11, base + 2.4 + r() * 2.4, 0.8, { from: base - 0.1, ivy: 2 }); K.wall(7.2, 0, 0.8, base + 4.6, 4.4, { from: base - 0.1 }); K.rubble(w / 2 + 3, 2, 3, 14, 1.8); K.rubble(3, d / 2 + 3.4, 3, 10, 1.6); o.gem(2, base, 0);
    },
    // Rings of seats round half a stage, with a tall broken wall behind it
    theater(K, o) {
      const { r } = K, R0 = 7, n = 9, R1 = R0 + n, H = 0.48; for (let i = 0; i < n; i++) { const q = R0 + i + 0.5, m = U.round((PI * q) / 1.7), h = (i + 1) * H; for (let k = 0; k < m; k++) { if (i > 1 && r() < 0.03) continue; const t = ((k + 0.5) / m) * PI; K.block(U.cos(t) * q, h / 2 - 0.3, -U.sin(t) * q, (PI * q) / m - 0.03, h + 0.6, 1.02, (k + i) % 9 ? (i % 2 ? K.A : K.B) : K.B, { bend: q, spin: t - PI / 2 + PI, rough: 0.05 }); } }
      { const [cx, cz] = K.to(0, 0), y = o.y; K.solid(0, -R1 / 2, R1 * 2, -1, n * H, R1, { top: (x, z) => { const l = U.hypot(x - cx, z - cz); return l < R0 || l > R1 ? y - 1 : y + U.min(n, U.floor(l - R0) + 1) * H; } }); }
      { const q = R1 + 0.55, m = 22; for (let k = 0; k < m; k++) { const t = ((k + 0.5) / m) * PI, h = 5.2 + (U.sin(k * 1.3 + r()) + 1) * 1.1; const [a, b] = [U.cos(t) * q, -U.sin(t) * q]; for (let j = 0; j < 7; j++) K.block(a, ((j + 0.5) / 7) * (h + 0.6) - 0.6, b, (PI * q) / m - 0.03, (h + 0.6) / 7 - 0.02, 1.1, K.A, { bend: q, spin: t + PI / 2 }); K.solid(a, b, 2.5, -1, h, 2.5); } }
      K.wall(0, 6.4, 17, 0.9, 5, { flat: true, bh: 0.45 }); K.solid(0, 3.6, 17, -1, 0.45, 0.8); K.block(0, 0.1, 3.6, 17, 0.7, 0.8, K.B); for (let i = -2; i <= 1; i++) K.wall(i * 5.2 + 2.6, 9.8, 3.1, 6.4 + r() * 4, 1.4, { flat: true, ivy: 2 }); for (let i = -1; i <= 1; i++) { const h = 6 + r() * 2; K.wall(i * 5.2, 9.8, 2.1, h, 1.3, { from: 3.6, flat: true }); } for (let i = -2; i <= 2; i++) K.column(i * 3.8, 8, i === 1 ? 2 : 4.6, 0.4, i === 1, 0.9); K.rubble(9, 7, 3, 14, 1.5); o.gem(0, 0.9, 5.6); o.gem(0, n * H, -R1 + 0.6);
    },
    // Needles of stone standing close together, tall and short, one of them fallen
    needles(K, o) {
      const { r } = K, l = [[0, 0]], n = 9; for (let i = 0; i < 300 && l.length < n; i++) { const a = r() * 6.28, q = 3.4 + r() * 6, p = [U.cos(a) * q, U.sin(a) * q]; if (l.every((v) => U.hypot(v[0] - p[0], v[1] - p[1]) > 3.5) && !(p[0] > 1 && U.abs(p[1] - 4.5) < 2.4)) l.push(p); }
      const needle = (a, b, h, w, snapped) => { K.wall(a, b, w * 1.7, 0.55, w * 1.7, { flat: true }); const m = U.max(2, U.round(h / 2.3)); for (let j = 0; j < m; j++) { const s = w * (1 - (j / m) * 0.36); K.block(a, 0.55 + ((j + 0.5) * h) / m, b, s, h / m - 0.025, s, j % 2 ? K.A : K.B, { c: 0.07, spin: (r() - 0.5) * 0.05 }); } if (!snapped) for (let j = 0; j < 3; j++) K.block(a, 0.55 + h + 0.2 + j * 0.36, b, w * (0.52 - j * 0.15), 0.38, w * (0.52 - j * 0.15), K.B, { c: 0.1 }); else K.rubble(a, b, 2, 7, 1.4); K.solid(a, b, w * 0.94, 0, 0.55 + h + (snapped ? 0 : 0.9), w * 0.94); o.band(a, b, 0.55 + h * 0.32, w * 0.9); };
      l.forEach(([a, b], i) => needle(a, b, i ? 4 + r() * 7.5 : 14.5, i ? 1.1 + r() * 0.4 : 2, i % 4 === 3)); for (let j = 0; j < 5; j++) K.block(2 + j * 2.1, 0.55 + (j % 2) * 0.03, 4.5, 2.06, 1.3 - j * 0.1, 1.3 - j * 0.1, j % 2 ? K.A : K.B, { c: 0.08, spin: (r() - 0.5) * 0.06 }); K.solid(6.2, 4.5, 10.4, -1, 1.15, 1.25); o.gem(1.8, 0, -1.8);
    },
    // Two great piers and the arch between them, at the end of an avenue of columns
    gate(K, o) {
      const { r } = K, low = r() < 0.5 ? -1 : 1; for (const s of [-1, 1]) { const h = s === low ? 12.6 : 15.4; K.wall(s * 6.1, 0, 5.2, 5, 4.4, { flat: true, bh: 1, bw: 1.9, ivy: 1 }); K.wall(s * 6.1, 0, 4.8, 10, 3.9, { from: 4.9, flat: true, bh: 1, bw: 1.9, ivy: 2 }); K.wall(s * 6.1, 0, 4.4, h, 3.4, { from: 9.9, flat: true, bh: 1, bw: 1.9 }); K.wall(s * 6.1, 0, 5, 5.35, 4.2, { from: 4.8, flat: true, color: K.B }); K.rubble(s * 8, 3.5, 2.6, 12, 1.7); }
      K.arch(0, 0, 6.2, 3.5, 2.8, 12); K.wall(0, 0, 7.8, 12.8, 3, { from: 12 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) for (const q of [-1, 1]) { if (q < 0 && i > 1) continue; const h = [5.8, 2.2, 5.8, 3.6, 1.3][U.floor(r() * 5)]; K.column(s * 4.6, q * (6.4 + i * 4), h, 0.48, h < 5); }
      for (let i = 0; i < 12; i++) for (const a of [-1.55, 0, 1.55]) if (r() < 0.8) K.block(a, -0.09, -9 + i * 2.4, 1.5, 0.3, 2.3, r() < 0.5 ? K.A : K.B, { rough: 0.06 }); o.gem(0, 12.8, 0); o.gem(0, 0, 9);
    },
  });
  Object.assign(KIND, {
    // An old king's grave: great ribs of stone over a walled way in, and a door at the end that nobody has opened
    barrow(K, o) {
      const { r } = K; K.floor(9, 27, 0.08); for (const s of [-1, 1]) { K.wall(s * 6.6, -2, 4.2, 2.6, 22, { bh: 0.86, bw: 1.7, ivy: 2 }); K.wall(s * 7.4, -3, 2.8, 4.4, 17, { from: 2.4, ivy: 1 }); K.wall(s * 5.4, 11.4, 2, 5.2, 2, { flat: true }); K.block(s * 5.4, 5.6, 11.4, 2.4, 0.5, 2.4, K.B); K.block(s * 5.4, 6.4, 11.4, 1.1, 1.3, 1.1, K.A, { c: 0.2, spin: 0.78 }); }
      const rib = (b, R, th, gone) => { const n = 15; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * PI; if (gone && i > 5 && i < 10) continue; const w = th * (1.25 - U.sin(t) * 0.5); K.block(U.cos(t) * R, 4.3 + U.sin(t) * R * 1.06, b, w, (R * PI) / n + 0.05, w * 1.25, i % 2 ? K.A : K.B, { rz: t, rough: 0.05 }); if (i % 3 === 1 && !gone) K.block(U.cos(t) * (R + w * 0.75), 4.3 + U.sin(t) * (R * 1.06 + w * 0.75), b, w * 0.8, 0.3, 0.36, K.B, { rz: t }); } if (gone) K.rubble(0, b, 3, 16, 1.6); else K.solid(0, b, 5, 4.2 + R * 0.98, 4.3 + R * 1.06 + th * 0.4, th * 1.2); };
      rib(7.4, 6.4, 1.25); rib(2.2, 6.4, 1.25, r() < 0.6); rib(-3, 6.4, 1.25); rib(-8.2, 6.4, 1.25);
      // The door, with rings cut in it
      K.wall(0, -12.6, 11, 9.4, 2, { flat: true, bh: 1, bw: 1.9 }); K.wall(0, -12.6, 7, 11.4, 1.8, { from: 9.3, flat: true }); K.block(0, 3, -11.5, 4.6, 5.8, 0.5, 0x4d4a50, { rough: 0.02 }); K.block(0, 6.2, -11.4, 5.4, 0.6, 0.7, K.B); for (const s of [-1, 1]) K.block(s * 2.6, 3, -11.4, 0.6, 5.8, 0.7, K.B); for (const [R, n] of [[1.75, 18], [1.2, 13], [0.65, 8]]) for (let i = 0; i < n; i++) { const t = (i / n) * PI * 2; K.block(U.cos(t) * R, 3.1 + U.sin(t) * R, -11.2, 0.22, (R * 6.283) / n - 0.03, 0.16, K.B, { rz: t }); } o.band(0, -11.2, 6.7, 3.4);
      for (const s of [-1, 1]) { K.column(s * 3.1, -8.6, 2.2, 0.42); K.column(s * 3.1, 4.8, 2.2, 0.42, s > 0); } o.gem(0, 0.1, -8); o.gem(6.6, 2.6, 4); K.rubble(5, 13, 3, 12, 1.4);
    },
    // A ring of standing stones, some still carrying the ones laid across them
    henge(K, o) {
      const { r } = K, n = 10, R = 9.4, H = 4.6, gone = U.floor(r() * n), at = (i, q = R) => { const a = (i / n) * PI * 2; return [U.cos(a) * q, U.sin(a) * q, a]; }, down = (i) => { const k = (i + n) % n; return k === gone || k === (gone + 5) % n; }; for (let i = 0; i < n; i++) { const [a, b, t] = at(i); if (down(i)) { K.block(a * 0.9, 0.45, b * 0.9, 1.5, 0.95, 4.3, K.A, { spin: -t + 0.5, c: 0.2, rough: 0.1 }); K.solid(a * 0.9, b * 0.9, 2.6, -1, 0.9, 2.6); continue; } const m = 3; for (let j = 0; j < m; j++) K.block(a, (j + 0.5) * (H / m), b, 0.95 - j * 0.06, H / m + 0.02, 1.75 - j * 0.12, j % 2 ? K.B : K.A, { spin: -t, c: 0.14, rough: 0.1 }); K.solid(a, b, 1.4, -1, H, 1.4); if (!down(i + 1) && r() < 0.72) { const [c, d] = at(i + 1), q = at(i + 0.5, R * 0.955); K.block(q[0], H + 0.42, q[1], 1, 0.86, U.hypot(c - a, d - b) + 0.9, K.B, { spin: -q[2], c: 0.14, rough: 0.08 }); K.solid(q[0], q[1], 2.6, H, H + 0.85, 2.6); } }
      // Five taller ones inside, and a slab in the middle
      for (let i = 0; i < 5; i++) { const t = 0.9 + i * 1.1, a = U.cos(t) * 4.6, b = U.sin(t) * 4.6, h = 5.6 + r() * 1.6 - (i === 3 ? 3 : 0); for (let j = 0; j < 3; j++) K.block(a, (j + 0.5) * (h / 3), b, 0.85 - j * 0.1, h / 3 + 0.02, 1.25 - j * 0.14, K.A, { spin: -t, c: 0.16, rough: 0.1 }); K.solid(a, b, 1.1, -1, h, 1.1); if (i % 2 === 0) o.band(a, b, h * 0.45, 1.05); } K.block(0, 0.35, -0.6, 3.6, 0.7, 1.7, K.B, { c: 0.12, rough: 0.06, spin: 0.2 }); K.solid(0, -0.6, 3, -1, 0.7, 1.6); o.gem(0, 0.75, -0.6); K.rubble(6, 3, 2, 7, 1.2);
    },
  });
  X.NAMES = { barrow: "An old king's grave", henge: "Standing stones", hall: "A ruined hall", aqueduct: "An old aqueduct", pyramid: "A stepped pyramid", rooms: "The ruins of a town", temple: "A ruined temple", theater: "An old theater", needles: "Standing needles", gate: "A great gate" };

  // tools from courses.js: course, chestAt, chests, mats, r
  X.build = ({ course, chestAt, chests, mats, r }) => {
    const later = []; G.SITES.forEach((s, i) => { s.y = ground(s.x, s.z); const c = course(s.x, s.z, (root, ticks, parts) => {
      const kit = G.kit({ sp, scene: root, ticks, r, ...mats([0xffd36b, 0x7ff3e0, 0xc48bff][i % 3]), top: 0, floor: () => {} }), L = parts.old, ivy = [], turn = i * 3 + 1, K = X.tools(s.x, s.z, s.y, s.kind === "aqueduct" ? turn & 1 ? 1 : 0 : turn, L, ivy, X.tone(s.x, s.z));
      const o = { y: s.y, gem: (a, h, b) => { const [x, z] = K.to(a, b); kit.gem(x, s.y + h, z); }, chest: (a, h, b) => { const [x, z] = K.to(a, b); later.push([root, ticks, x, s.y + h, z]); }, band: (a, b, h, w) => { const [x, z] = K.to(a, b); parts.push([G.geo.box(w * 1.02, 0.12, w * 1.02), 0xb48bff, x, s.y + h, z]); } };
      KIND[s.kind](K, o); if (ivy.length) G.ruin.ivy(ivy, root, i + 40); }); c.far = 620; s.root = c.root; });
    // Chests go last, so older saves still match theirs
    X.chests = () => { for (const [root, ticks, x, y, z] of later) { const it = { x, z, y, lit: false }; chests.push(it); chestAt(root, ticks, x, y, z, it); } };
  };

  // Something tall beside each old ring but the first, clear of the roads
  X.beside = (i, x, z, y, L, ivy, tone) => {
    const spots = []; for (let k = 0; k < 16; k++) { const a = k * 0.3927 + 0.2, px = x + U.cos(a) * 24, pz = z + U.sin(a) * 24; if (G.roads.dist(px, pz) > 6) spots.push([px, pz, a]); } const used = []; const far = () => { const q = spots.find((p) => used.every((v) => U.hypot(v[0] - p[0], v[1] - p[1]) > 14)); if (q) used.push(q); return q; };
    const make = [null, ["arch", "arch", "posts"], ["posts", "needle", "arch", "needle"], ["pier", "pier", "posts"], ["arch", "needle", "posts", "arch"], ["needle", "pier", "needle", "posts", "needle"], ["pier", "arch", "pier"], ["posts", "pier", "posts"], ["arch", "pier", "posts"], ["posts", "arch", "posts"]][i] || [];
    for (const kind of make) { const p = far(); if (!p) break; const K = X.tools(p[0], p[1], ground(p[0], p[1]), U.abs(U.cos(p[2])) > 0.7 ? 1 : 0, L, ivy, tone), { r } = K;
      if (kind === "arch") { const h = 6 + r() * 2.6; for (const s of [-1, 1]) K.wall(s * 2.9, 0, 1.4, h, 1.5, { flat: true, ivy: 1 }); K.arch(0, 0, h - 1.6, 2.2, 1.4, h + 1.8); K.wall(0, 0, 7.4, h + 2.5, 1.6, { from: h + 1.8 }); }
      else if (kind === "posts") { for (let q = -1; q <= 1; q++) K.column(q * 3, 0, q === 1 ? 3 : 8.4, 0.58, q === 1); K.wall(-1.5, 0, 4.3, 9.3, 1.1, { from: 8.4, flat: true }); }
      else if (kind === "pier") { const h = 8 + r() * 4; K.wall(0, 0, 3.4, h, 2.2, { flat: true, bh: 0.95, ivy: 2 }); K.wall(3.4, 0, 3.4, h * 0.45, 2, { flat: true }); K.wall(-3, 0, 2.6, h * 0.25, 2, { flat: true }); K.rubble(1, 2.4, 2.6, 12, 1.6); }
      else { const h = 7 + r() * 5, w = 1.5; K.wall(0, 0, 2.5, 0.55, 2.5, { flat: true }); const m = U.round(h / 2.2); for (let j = 0; j < m; j++) { const s = w * (1 - (j / m) * 0.36); K.block(0, 0.55 + ((j + 0.5) * h) / m, 0, s, h / m - 0.025, s, j % 2 ? K.A : K.B, { c: 0.07 }); } for (let j = 0; j < 3; j++) K.block(0, 0.75 + h + j * 0.34, 0, w * (0.52 - j * 0.15), 0.36, w * (0.52 - j * 0.15), K.B, { c: 0.1 }); K.solid(0, 0, w * 0.94, 0, 1.4 + h, w * 0.94); } }
  };
})();
