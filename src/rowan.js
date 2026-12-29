// Rowan: a traveler with a staff. About five heads tall, in a split coat, a cowl scarf and a lot of worn leather.
// Sizes are in meters from each joint, and forward is -z.
"use strict";
(() => {
  const T = THREE, U = Math, PI = U.PI, g = G.geo, S = G.surf, sm = G.smooth, L = G.looks, { limb, egg, round, paint, draw, front } = G.lookKit, FRONT = -PI / 2, SIDES = [["L", -1], ["R", 1]];
  const Z = { hip: 0.79, thigh: 0.365, shin: 0.38, chest: 0.37, wide: 0.176, arm: 0.26, neck: 0.465, stance: 0.088, scale: 1 };

  // ---- Surfaces ----
  const skin = S(0xf3c19c, "skin"), blue = S(0x3c5f86, "cloth", 0x263f60, (x, y) => sm(0.2, -0.22, y)), blue2 = S(0x234878, "cloth"), sleeve = S(0x3c5f86, "cloth"), linen = S(0xeadfc6, "cloth", 0xc9b796, (x, y) => sm(-0.05, -0.26, y)), pants = S(0x4a4148, "cloth", 0x352f38, (x, y) => sm(0, -0.3, y)), hide = S(0x7a4c2c, "leather"), dark = S(0x4b2e1e, "leather"), sole = S(0x2c1e19, "leather"), boot = S(0x6a4228, "leather", 0x4c2e1d, (x, y) => sm(-0.1, -0.36, y)), brass = S(0xd8a548, "metal"), steel = S(0xaab4c4, "metal"), wrap = S(0xdc8426, "cloth", 0xa9551a, (x, y) => sm(0.44, 0.34, y));
  const coatTrim = S(0x3c5f86, "cloth", 0xe0b04c, (x, y, z, u) => u), hair = S(0x6e2412, "hair", 0xe0682a, (x, y, z, u) => 0.12 + 0.88 * u ** 1.25), capHair = S(0x5e1f10, "hair");

  // ---- Shapes only Rowan needs ----
  const mesh = (pos, idx, sh) => { const m = new T.BufferGeometry(); m.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); m.setIndex(idx); m.computeVertexNormals(); if (sh) m.sh = sh; return m; };
  // A point on a lofted body: how high, how far round, how far off it
  const on = (rings, y, a, off = 0) => { let i = 0; while (i < rings.length - 2 && (rings[i + 1][0] - y) * (rings[i + 1][0] - rings[0][0]) < 0) i++; const p = rings[i], q = rings[i + 1], t = G.clamp((y - p[0]) / (q[0] - p[0] || 1)); return G.v3(G.lerp(p[3] || 0, q[3] || 0, t) + (G.lerp(p[1], q[1], t) + off) * U.cos(a), y, G.lerp(p[4] || 0, q[4] || 0, t) + (G.lerp(p[2], q[2], t) + off) * U.sin(a)); };
  // A strap or a trim that lies on that body: goes through [height, angle] points
  const band = (rings, way, w, t, n = 26, off = 0) => { const c = new T.CatmullRomCurve3(way.map(([y, a]) => G.v3(a, y, 0))), P = [...Array(n + 1)].map((_, i) => { const q = c.getPoint(i / n); return [on(rings, q.y, q.x, off), G.v3(U.cos(q.x), 0, U.sin(q.x))]; }), pos = [], idx = [], shape = [[-1, -0.3], [-1, 0.6], [-0.72, 1], [0.72, 1], [1, 0.6], [1, -0.3]], m = shape.length; P.forEach(([p, nor], i) => { const d = P[U.min(n, i + 1)][0].clone().sub(P[U.max(0, i - 1)][0]).normalize(), s = G.v3().crossVectors(nor, d).normalize(); for (const [u, v] of shape) pos.push(p.x + s.x * u * w + nor.x * v * t, p.y + s.y * u * w, p.z + s.z * u * w + nor.z * v * t); }); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); idx.push(a, a + m, b, b, a + m, b + m); } for (const [i, r] of [[0, 1], [n * m, 0]]) for (let j = 1; j < m - 1; j++) r ? idx.push(i, i + j, i + j + 1) : idx.push(i, i + j + 1, i + j); const q = mesh(pos, idx); return q; };
  // One panel of the coat's skirt: a closed shell with a trim along the hem and the open edge
  const panel = (a0, a1, len, k = 1) => { const V = [0, 0.09, 0.1, 0.3, 0.5, 0.7, 0.86, 1], H = [0, 0.16, 0.34, 0.52, 0.7, 0.86, 0.905, 0.915, 1], pos = [], sh = [], idx = [], w = V.length, side = w * H.length; for (const inner of [0, 1]) for (const u of H) for (const v of V) { const a = G.lerp(a0, a1, v), trim = u > 0.91 || v < 0.095, r = (1 + 0.055 * U.sin(v * 9.5 + 0.6) * u) * k, o = inner ? -0.011 : trim ? 0.0035 : 0; pos.push((G.lerp(0.128, 0.205, u ** 0.85) * r + o) * U.cos(a), 0.05 - u * len - (1 - v) * u * 0.035, (G.lerp(0.106, 0.178, u ** 0.85) * r + o) * U.sin(a)); sh.push(trim ? 1 : 0); }
    const way = a1 > a0, tri = (a, b, c) => (way ? idx.push(a, b, c) : idx.push(a, c, b)); for (let i = 0; i < H.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; tri(a, b, c); tri(b, d, c); const s = side; tri(a + s, c + s, b + s); tri(b + s, c + s, d + s); }
    const rim = []; for (let j = 0; j < w; j++) rim.push(j); for (let i = 1; i < H.length; i++) rim.push(i * w + w - 1); for (let j = w - 2; j >= 0; j--) rim.push((H.length - 1) * w + j); for (let i = H.length - 2; i > 0; i--) rim.push(i * w); rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; tri(a, a + side, b); tri(b, a + side, b + side); }); return mesh(pos, idx, sh); };

  // ---- The head ----
  const FACE = (y) => 1 - 0.36 * sm(0.02, -1, y) + 0.015 * sm(0.2, 0.8, y), e2 = (u, v) => U.exp(-(u * u + v * v)), h = { W: 0.139, H: 0.163, D: 0.152, y: 0.158, z: 0, f: FACE };
  // Brow, eye sockets, cheekbones, the bridge of the nose, mouth and chin, as pushes in and out of an egg
  h.bump = (x, y) => { const u = x / h.W, a = U.abs(u), v = (y - h.y) / h.H; return 0.006 * e2(u / 0.7, (v - 0.23) / 0.12) - 0.0135 * e2((a - 0.4) / 0.24, (v + 0.03) / 0.17) + 0.0065 * e2((a - 0.52) / 0.2, (v + 0.33) / 0.17) + 0.009 * e2(u / 0.11, (v + 0.08) / 0.24) + 0.007 * e2(u / 0.27, (v + 0.6) / 0.17) + 0.013 * e2(u / 0.24, (v + 0.93) / 0.16); };
  // Everyone on the island is made from these: arms and legs, a face, and hair. C has the surfaces
  const OWN = { linen, sleeve, hide, skin, dark, pants, boot, sole, brass, hair, capHair, trim: true, tone: 0xf3c19c, flush: 0xdc8063, soft: 0xeaaa87, iris: [0x7ec3e0, 0x1f4f86], brow: 0x7d2c13 };
  const armsLegs = (add, C) => { const { linen, sleeve, hide, skin, dark, pants, boot, sole, brass } = C;
    // ---- Arms: linen sleeves, a coat cap with a trim, bracers, and hands in fingerless gloves ----
    for (const [n, s] of SIDES) {
      add("arm" + n, g.loft("rsl", round([[0.05, 0.02], [0.035, 0.055], [-0.05, 0.064], [-0.14, 0.066], [-0.2, 0.063], [-0.245, 0.056], [-0.27, 0.045]]), 24, (a, u) => 1 + U.sin(a * 2 + u * 21) * 0.045 * u + U.sin(a * 3 - u * 13) * 0.03 * u), linen);
      add("arm" + n, g.loft("rcap", round([[0.068, 0.006], [0.058, 0.044], [0.02, 0.074], [-0.05, 0.077], [-0.1, 0.082], [-0.106, 0.076], [-0.09, 0.056]]), 28, (a, u) => 1 + U.sin(a * 3 + 1) * 0.03 * u), sleeve); if (C.trim) add("arm" + n, g.loft("rcapt", [[-0.086, 0.081], [-0.09, 0.086], [-0.107, 0.087], [-0.111, 0.08], [-0.1, 0.07]], 28, (a) => 1 + U.sin(a * 3 + 1) * 0.026), brass);
      add("fore" + n, g.loft("rfs", round([[0.03, 0.042], [0.0, 0.058], [-0.05, 0.063], [-0.1, 0.057], [-0.13, 0.046]]), 24, (a, u) => 1 + U.sin(a * 2 - u * 15) * 0.055), linen);
      if (!C.trim) { add("fore" + n, g.loft("rlong", round([[-0.09, 0.05], [-0.1, 0.058], [-0.18, 0.05], [-0.235, 0.046], [-0.246, 0.05], [-0.252, 0.044], [-0.24, 0.034]]), 22, (a, u) => 1 + U.sin(a * 2 + u * 12) * 0.03), linen); } else {
      add("fore" + n, g.loft("rbr", round([[-0.078, 0.05], [-0.074, 0.06], [-0.09, 0.063], [-0.16, 0.054], [-0.225, 0.046], [-0.238, 0.049], [-0.246, 0.044], [-0.24, 0.035]]), 26), hide);
      for (const [y, r] of [[-0.105, 0.0615], [-0.19, 0.0515]]) { add("fore" + n, g.loft("rbs" + y, [[y + 0.012, r - 0.004], [y + 0.01, r + 0.0045], [y - 0.01, r + 0.003], [y - 0.012, r - 0.006]], 24), dark); add("fore" + n, egg("rbk", 0.011, 0.0125, 0.006), brass, s * (r + 0.003), y, 0, 0, PI / 2); }
      add("fore" + n, g.sculpt("rpl", (x, y, z) => { const v = -0.148 + y * 0.058, r = G.lerp(0.056, 0.064, (y + 1) / 2), a = x * (0.75 - 0.25 * U.abs(y)); return [U.sin(a) * (r - z * 0.007), v, -U.cos(a) * (r - z * 0.007)]; }, 20, 16), brass);
      }
      add("hand" + n, g.sculpt("rpalm" + s, (x, y, z) => [s * 0.006 + x * 0.026, -0.03 + y * 0.041, z * 0.043 * (1 - 0.12 * y)], 20, 14), hide);
      for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.0205, k = 1 - U.abs(i - 1.2) * 0.07; add("hand" + n, g.tube([[s * 0.022, -0.042, z], [s * 0.021, -0.069 * k, z], [s * 0.001, -0.083 * k, z], [-s * 0.021, -0.073 * k, z]], [0.0125, 0.0128, 0.0125, 0.0118], { seg: 9, n: 8 }), hide); add("hand" + n, g.tube([[-s * 0.017, -0.076 * k, z], [-s * 0.029, -0.06 * k, z], [-s * 0.026, -0.043, z]], [0.0108, 0.0106, 0.0086, 0.002], { seg: 9, n: 8 }), skin); }
      add("hand" + n, g.tube([[-s * 0.006, -0.008, -0.034], [-s * 0.02, -0.028, -0.053], [-s * 0.03, -0.05, -0.048]], [0.014, 0.0135, 0.0125], { seg: 9, n: 8 }), hide); add("hand" + n, g.tube([[-s * 0.028, -0.046, -0.049], [-s * 0.034, -0.066, -0.038], [-s * 0.032, -0.078, -0.026]], [0.0112, 0.0108, 0.008, 0.002], { seg: 9, n: 8 }), skin);

      // ---- Legs: loose trousers gathered into folded boots ----
      add("leg" + n, g.loft("rth", round([[0.05, 0.05], [0.02, 0.079], [-0.08, 0.083], [-0.2, 0.074], [-0.31, 0.065], [-0.365, 0.063], [-0.41, 0.05], [-0.425, 0.01]]), 26, (a, u) => 1 + U.sin(a * 2 + u * 17) * 0.03 * u), pants);
      add("shin" + n, g.loft("rsh", round([[0.06, 0.012], [0.045, 0.05], [0, 0.0665], [-0.06, 0.072], [-0.12, 0.074], [-0.16, 0.06]]), 26, (a, u) => 1 + U.sin(a * 3 - u * 19) * 0.045 * u), pants);
      add("shin" + n, g.loft("rbt", round([[-0.13, 0.066], [-0.16, 0.074], [-0.22, 0.068, 0.071], [-0.3, 0.057, 0.062], [-0.35, 0.056, 0.064], [-0.39, 0.052, 0.06]]), 28, (a, u) => 1 + U.sin(u * 22 + a) * 0.02 * sm(0.4, 1, u)), boot);
      add("shin" + n, g.loft("rcf", round([[-0.118, 0.066], [-0.104, 0.077], [-0.108, 0.088], [-0.135, 0.092], [-0.178, 0.086], [-0.184, 0.08], [-0.17, 0.072]]), 30, (a, u) => 1 + U.cos(a * 2 + 0.5) * 0.025), hide); add("shin" + n, g.loft("rcf2", [[-0.176, 0.082], [-0.178, 0.088], [-0.187, 0.0875], [-0.189, 0.08]], 30, (a) => 1 + U.cos(a * 2 + 0.5) * 0.025), dark);
      add("shin" + n, g.loft("rst", [[-0.262, 0.06], [-0.264, 0.0695, 0.0735], [-0.286, 0.066, 0.07], [-0.288, 0.054]], 26), dark); add("shin" + n, egg("rbk2", 0.013, 0.014, 0.006), brass, s * 0.064, -0.275, -0.028, 0, s * 1.16);
      add("foot" + n, g.sculpt("rft", (x, y, z) => { const f = -z; return [x * 0.058 * (1 + 0.13 * sm(-0.2, 0.6, f) - 0.1 * sm(0.3, -1, f)), U.max(-0.026, 0.022 + y * (0.066 - 0.022 * sm(0, 0.9, f))), z * 0.133 - 0.045]; }, 26, 18), boot);
      add("foot" + n, g.sculpt("rsl2", (x, y, z) => { const f = -z; return [x * 0.063 * (1 + 0.13 * sm(-0.2, 0.6, f) - 0.1 * sm(0.3, -1, f)), G.clamp(-0.03 + y * 0.03, -0.043, -0.021), z * 0.139 - 0.046]; }, 26, 12), sole); add("foot" + n, g.sculpt("rtoe", (x, y, z) => [x * 0.0585, U.max(-0.024, 0.006 + y * 0.042), -0.118 + z * 0.0635], 22, 14), dark);
    }

  };
  const face = (add, shine, C) => {
    // ---- Face ----
    const flesh = S(C.tone, "skin", C.flush, (x, y, z) => { const u = U.abs(x) / h.W, v = (y - h.y) / h.H; return z > 0.02 ? 0 : 0.5 * e2((u - 0.55) / 0.22, (v + 0.28) / 0.16) + 0.3 * e2(u / 0.16, (v + 0.3) / 0.12); }), blush = S(C.soft, "skin");
    add("head", g.sculpt("rhead", (x, y, z) => { const f = FACE(y), X = x * h.W * f, Y = h.y + y * h.H; return [X, Y, z * h.D * f - h.bump(X, Y) * sm(0, 0.45, -z)]; }, 56, 44), flesh);
    const EYE = (u, v) => [u, v > 0 ? v * (1 - 0.32 * u * u) - 0.02 : v * (0.72 - 0.4 * u * u)], white = S(0xffffff, "wet", 0xb9b4c6, (x, y) => sm(h.y - 0.002, h.y + 0.014, y)), iris = S(C.iris[0], "wet", C.iris[1], (x, y) => sm(h.y - 0.022, h.y + 0.006, y)), INK = S(0x2a1620, "skin"), brow = S(C.brow, "hair");
    for (const s of [-1, 1]) {
      const x = s * 0.41, y = -0.06; add("head", paint(h, x, y, 0.0315, 0.0255, 0.0014, EYE), white); add("head", paint(h, x - s * 0.02, y + 0.012, 0.0182, 0.0215, 0.0026), S(0x17375c, "wet")); add("head", paint(h, x - s * 0.02, y + 0.008, 0.0158, 0.019, 0.0034), iris); add("head", paint(h, x - s * 0.02, y + 0.018, 0.0082, 0.0105, 0.0042), S(0x081018, "wet")); shine("head", paint(h, x - s * 0.02 - 0.045, y + 0.075, 0.0052, 0.006, 0.0056), 0xffffff); shine("head", paint(h, x - s * 0.02 + 0.05, y - 0.06, 0.0024, 0.0028, 0.0054), 0xbfe4ff);
      draw(add, "head", h, [[s * 0.17, -0.055], [s * 0.26, 0.05], [s * 0.42, 0.095], [s * 0.6, 0.045], [s * 0.7, -0.035]], [0.0012, 0.0036, 0.0048, 0.0044, 0.0012], INK, 0.0022); draw(add, "head", h, [[s * 0.28, -0.17], [s * 0.45, -0.2], [s * 0.6, -0.13]], [0.0004, 0.0016, 0.0004], S(0x9a4a38, "skin"), 0.0014); draw(add, "head", h, [[s * 0.24, 0.13], [s * 0.42, 0.165], [s * 0.6, 0.12]], [0.0004, 0.0014, 0.0004], S(0xb8694c, "skin"), 0.0006);
      { const m = g.tube([[0.13, 0.2], [0.34, 0.285], [0.55, 0.29], [0.74, 0.2]].map(([u, v]) => { const X = s * u * h.W, Y = h.y + v * h.H; return [X, Y, front(h, X, Y) - 0.0015]; }), [0.007, 0.0108, 0.0088, 0.002], { seg: 10, n: 16, thin: 0.55, wide: [0, 1, 0.001] }); add("head", m, brow); }
      add("lids", paint(h, x, y, 0.036, 0.031, 0.0068), blush); draw(add, "lids", h, [[s * 0.18, -0.12], [s * 0.41, -0.2], [s * 0.64, -0.1]], [0.002, 0.0045, 0.002], INK, 0.0068);
      // Ears, with a hollow
      add("head", g.sculpt("rear", (x, y, z) => { const q = (y + 1) / 2, e = U.hypot(y, z), dip = x > 0 ? -0.55 * U.exp(-((e / 0.5) ** 2)) : 0; return [(x + dip) * 0.012, y * 0.036, z * 0.022 * (0.62 + 0.38 * q)]; }, 24, 18), S(C.soft, "skin"), s * 0.139, h.y - 0.02, 0.014, 0.12, s > 0 ? 0.42 : PI - 0.42, 0);
    }
    { const F0 = (y) => front(h, 0, y), y = h.y; const m = g.tube([[0, y + 0.004, F0(y) + 0.007], [0, y - 0.022, F0(y - 0.022) - 0.0035], [0, y - 0.044, F0(y - 0.044) - 0.0135], [0, y - 0.053, F0(y - 0.053) - 0.0055]], [0.004, 0.0082, 0.0108, 0.0075], { seg: 14, n: 14, thin: 0.9, wide: [1, 0, 0] }); m.flat = true; add("head", m, S(C.tone, "skin", C.flush, (x, q) => sm(y - 0.03, y - 0.05, q))); for (const s of [-1, 1]) { const q = egg("rnw", 0.0068, 0.0058, 0.0085); q.flat = true; add("head", q, S(C.soft, "skin"), s * 0.0095, y - 0.047, F0(y - 0.047) - 0.003); } }
    draw(add, "head", h, [[-0.25, -0.52], [-0.1, -0.555], [0.05, -0.55], [0.27, -0.485]], [0.0008, 0.003, 0.003, 0.0012], S(0x7c3527, "skin"), 0.0012); draw(add, "head", h, [[-0.13, -0.64], [0.01, -0.665], [0.15, -0.63]], [0.0005, 0.0036, 0.0005], S(0xd98a70, "skin"), 0.0002);

  };
  const hairs = (add, C) => {
    // ---- Hair: a dark cap with pointed tufts swept up and back, each one lighter toward its tip ----
    add("head", g.sculpt("rcap2", (x, y, z) => { const line = 0.52 - 1.2 * sm(-0.62, 0.35, z), k = G.lerp(0.9, 1.055, sm(line - 0.06, line + 0.06, y)), f = FACE(y); return [x * h.W * f * k, h.y + y * h.H * k, z * h.D * f * k + 0.003]; }, 48, 36), C.capHair); if (C.bald) return;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    // Grows from a spot on the head, follows the scalp the way flow points, and lifts off it
    const tuft = (az, el, r, len, lift, flow, flat = 0.5) => { let p = G.v3(U.sin(az) * U.cos(el) * h.W, h.y + U.sin(el) * h.H, -U.cos(az) * U.cos(el) * h.D); const pts = [], F = G.v3(...flow), n = G.v3(), t = G.v3(); let w0 = null; for (let i = 0; i <= 5; i++) { n.set(p.x / h.W ** 2, (p.y - h.y) / h.H ** 2, p.z / h.D ** 2).normalize(); t.copy(F).addScaledVector(n, -F.dot(n)).normalize(); if (!i) { p.addScaledVector(n, 0.002); w0 = G.v3().crossVectors(n, t); } pts.push(p.toArray()); p.addScaledVector(t, len / 5).addScaledVector(n, (lift * len * (0.55 + i * 0.13)) / 5); } add("head", g.tube(pts, [r * 0.75, r, r * 1.02, r * 0.86, r * 0.56, 0.0008], { seg: 9, n: 13, thin: flat, wide: w0.toArray() }), C.hair); };
    // Crown and back, in rows that overlap like shingles, the lowest first
    for (const [el, n, r, len, lift, flow] of C.rows || [[-0.62, 7, 0.026, 0.1, 0.3, [0, -1.2, 0.3]], [-0.28, 9, 0.028, 0.13, 0.34, [0, -1.25, 0.5]], [0.12, 10, 0.029, 0.155, 0.4, [0, -0.95, 0.8]], [0.52, 10, 0.03, 0.17, 0.36, [0, -0.2, 1]], [0.95, 7, 0.032, 0.17, 0.34, [0, 0.35, 1]]]) for (let i = 0; i < n; i++) { const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, wide = el < 0 ? 1.15 : el < 0.3 ? 1.5 : 2.0, az = PI + u * wide + rnd() * 0.12; tuft(az, el + rnd() * 0.06, r * (1 + rnd() * 0.1), len * (1 + rnd() * 0.24), lift * (1 + rnd() * 0.25), [flow[0] + U.sin(az) * 0.35 + rnd() * 0.15, flow[1] + rnd() * 0.12, flow[2]]); }
    // The front goes up and over, parted to one side
    for (const [az, el, r, len, lift, fx] of C.fronts || [[-1.05, 0.4, 0.025, 0.14, 0.32, -0.3], [1.05, 0.38, 0.025, 0.13, 0.32, 0.35], [-0.78, 0.6, 0.029, 0.17, 0.46, -0.3], [0.8, 0.58, 0.028, 0.155, 0.42, 0.4], [-0.5, 0.74, 0.031, 0.18, 0.62, -0.1], [0.52, 0.72, 0.03, 0.165, 0.52, 0.42], [-0.2, 0.8, 0.034, 0.2, 0.74, 0.12], [0.22, 0.78, 0.032, 0.18, 0.62, 0.42], [0.02, 0.98, 0.034, 0.2, 0.6, 0.25]]) tuft(az, el, r, len, lift, [fx, 0.7, 1]);
    if (C.short) return; const lock = (pts, r) => add("head", g.tube(pts.map(([x, y, z]) => [x, h.y + y, z]), [r * 0.7, r, r * 0.86, r * 0.55, 0.0008], { seg: 10, n: 16, thin: 0.5, wide: [0.75, 0.45, -0.4] }), C.hair);
    lock([[0.035, 0.142, -0.085], [-0.005, 0.15, -0.132], [-0.05, 0.112, -0.152], [-0.078, 0.055, -0.146]], 0.027); lock([[0.03, 0.14, -0.09], [0.055, 0.137, -0.132], [0.086, 0.1, -0.138], [0.1, 0.06, -0.122]], 0.024); lock([[-0.03, 0.142, -0.07], [-0.078, 0.127, -0.108], [-0.112, 0.08, -0.106], [-0.122, 0.026, -0.086]], 0.024); lock([[0.05, 0.138, -0.06], [0.1, 0.108, -0.09], [0.123, 0.062, -0.08], [0.126, 0.015, -0.064]], 0.022);
    for (const s of [-1, 1]) add("head", g.tube([[s * 0.128, h.y + 0.05, -0.028], [s * 0.1405, h.y + 0.005, -0.034], [s * 0.134, h.y - 0.045, -0.041]], [0.019, 0.017, 0.001], { seg: 9, n: 10, thin: 0.5, wide: [0, 0, 1] }), C.hair);
  };
  const tor = round([[-0.1, 0.122, 0.102], [-0.03, 0.114, 0.095, 0, 0, 2.1], [0.08, 0.13, 0.104, 0, 0, 2.2], [0.2, 0.154, 0.118, 0, -0.002, 2.35], [0.3, 0.152, 0.113, 0, 0, 2.35], [0.365, 0.122, 0.092, 0, 0.004, 2.1], [0.42, 0.07, 0.066, 0, 0.006], [0.45, 0.045]]);
  Object.assign(G.lookKit, { armsLegs, face, hairs, OWN, body: Z, head: h, tor, band, on });
  const build = (add, shine) => {
    armsLegs(add, OWN);
    // ---- Body: a wrapped coat over a linen shirt ----
    add("torso", g.loft("rtor", tor, 40, (a, u) => 1 + U.sin(a * 2 + u * 12) * 0.012 + (U.sin(a) < 0 ? 0.03 * U.exp(-(((u - 0.62) / 0.17) ** 2)) * U.exp(-(((U.abs(U.cos(a)) - 0.45) / 0.3) ** 2)) : 0)), blue); add("torso", limb(0.05, 0.05, 0.1), skin, 0, 0.5, 0.004);
    add("torso", g.sculpt("rvee", (x, y, z) => [x * 0.062 * (0.12 + 0.88 * (y + 1) / 2), 0.31 + y * 0.085, -0.108 + 0.018 * sm(0.2, 1, y) + z * 0.016], 18, 14), S(0xeadfc6, "cloth"));
    const over = [[0.39, FRONT - 0.62], [0.31, FRONT - 0.3], [0.2, FRONT + 0.1], [0.08, FRONT + 0.42], [-0.05, FRONT + 0.52]], under = [[0.39, FRONT + 0.62], [0.32, FRONT + 0.36], [0.225, FRONT + 0.06]]; add("torso", band(tor, over, 0.014, 0.012, 30, 0.004), brass); add("torso", band(tor, under, 0.013, 0.009, 18, 0.003), brass);
    for (const [y, a] of [[0.16, 0.33], [0.1, 0.48], [0.04, 0.58]]) { const p = on(tor, y, FRONT + a, 0.008); add("torso", egg("rbn", 0.0095, 0.0095, 0.006), brass, p.x, p.y, p.z, 0, -a); }
    // The strap that carries the staff
    const strap = [[0.385, FRONT + 0.95], [0.3, FRONT + 0.62], [0.16, FRONT - 0.05], [0.04, FRONT - 0.72], [-0.03, FRONT - 1.25]], back = [[0.385, FRONT + 0.95], [0.38, FRONT + 1.9], [0.27, FRONT + 2.7], [0.12, FRONT + 3.5], [-0.03, FRONT + 2 * PI - 1.25]]; add("torso", band(tor, strap, 0.0185, 0.0135, 30, 0.008), hide); add("torso", band(tor, back, 0.0185, 0.0135, 34, 0.006), hide); { const p = on(tor, 0.235, FRONT + 0.3, 0.021); add("torso", g.ring(0.0215, 0.0052, 20), brass, p.x, p.y, p.z, 0.05, -0.3, 0.55); }
    // A leather guard over one shoulder
    for (let i = 0; i < 3; i++) add("armL", g.sculpt("rpd" + i, (x, y, z) => { const a = U.atan2(z, -x), k = U.max(0, U.cos(a)); return [(0.074 + i * 0.0045) * x * 1.02 - 0.012, 0.058 - i * 0.033 + (y > 0 ? y * 0.03 : y * 0.034 * (0.25 + 0.75 * k)), z * (0.085 + i * 0.004)]; }, 26, 16), i % 2 ? hide : S(0x8a5932, "leather")); for (const [y, z] of [[0.062, -0.045], [0.062, 0.045], [0.03, -0.055], [0.03, 0.055]]) add("armL", egg("rrv", 0.007, 0.007, 0.007), brass, -0.066, y - 0.004, z);
    add("torso", band(tor, [[0.36, FRONT - 1.15], [0.3, FRONT - 0.75], [0.27, FRONT - 0.2], [0.3, FRONT + 0.6]], 0.01, 0.009, 24, 0.006), dark);

    // ---- Waist and the coat's skirt, one panel to each quarter so it opens for the legs ----
    add("hips", g.loft("rhp", round([[0.08, 0.108, 0.092], [0.02, 0.124, 0.104], [-0.05, 0.126, 0.108], [-0.1, 0.1, 0.09], [-0.13, 0.03]]), 28), pants);
    add("hips", g.loft("rsash", round([[0.092, 0.112, 0.094], [0.086, 0.126, 0.108], [0.05, 0.134, 0.114], [0.016, 0.134, 0.114], [0.008, 0.12, 0.1]]), 34, (a, u) => 1 + U.sin(a * 4 + u * 14) * 0.014), wrap === 0 ? hide : S(0xc06a22, "cloth", 0x8f4516, (x, y) => sm(0.09, 0.0, y)));
    const waist = [[0.12, 0.13, 0.11], [-0.09, 0.14, 0.122]]; add("hips", g.loft("rblt", [[0.066, 0.13, 0.108], [0.064, 0.1395, 0.1185], [0.034, 0.141, 0.12], [0.032, 0.13, 0.108]], 36), hide); add("hips", band(waist, [[0.045, FRONT - 0.2], [0.01, FRONT + 0.6], [-0.035, FRONT + 1.5], [-0.01, FRONT + 2.6], [0.03, FRONT + 3.6], [0.045, FRONT + 2 * PI - 0.2]], 0.0125, 0.012, 44, 0.012), dark);
    add("hips", g.ring(0.026, 0.0062, 4), brass, 0, 0.049, -0.127, 0, 0, PI / 4); add("hips", limb(0.0045, 0.0045, 0.034), brass, 0, 0.066, -0.129);
    { const p = [0.137, -0.022, -0.028]; add("hips", g.sculpt("rpch", (x, y, z) => [x * 0.027 * (1 - 0.15 * y), y * 0.043, z * 0.038], 18, 14), hide, ...p); add("hips", g.sculpt("rpcf", (x, y, z) => [x * 0.031, U.max(-0.012 - 0.012 * (1 - U.abs(z)), y * 0.03), z * 0.042], 18, 14), dark, p[0], p[1] + 0.02, p[2]); add("hips", egg("rbn2", 0.006, 0.008, 0.008), brass, p[0] + 0.03, p[1] + 0.002, p[2]); add("hips", g.sculpt("rpc2", (x, y, z) => [x * 0.034, y * 0.036, z * 0.024], 18, 12), dark, -0.075, -0.004, 0.118, 0, 0.45); }
    const F = FRONT; add("skFL", panel(F - 0.1, F - 1.62, 0.25), coatTrim); add("skFR", panel(F + 0.05, F + 1.62, 0.25, 1.012), coatTrim); add("skBL", panel(-F - 0.03 + 0.06, -F + 1.72, 0.33, 0.985), coatTrim); add("skBR", panel(-F + 0.09 - 0.06, -F - 1.72, 0.33, 0.97), coatTrim);

    // ---- The scarf: a cowl with deep folds, a loose wrap over it, and a knot at the back for the tails ----
    add("torso", g.loft("rcwl", round([[0.33, 0.1, 0.09], [0.345, 0.148, 0.126, 0, 0.0], [0.372, 0.158, 0.136, 0, 0], [0.405, 0.14, 0.126, 0, 0.004], [0.432, 0.12, 0.112, 0, 0.008], [0.462, 0.107, 0.1, 0, 0.01], [0.487, 0.096, 0.092, 0, 0.012], [0.49, 0.082, 0.078, 0, 0.012], [0.46, 0.066, 0.064, 0, 0.01]]), 56, (a, u) => 1 + U.sin(a * 2 + u * 15 + 0.6) * 0.05 + U.sin(a * 5 - u * 9) * 0.022), wrap);
    add("torso", g.ring(0.116, 0.024, 40), S(0xe89334, "cloth"), 0, 0.408, 0.002, PI / 2 + 0.2, 0, 0.13, 1.06, 0.98, 1.15); add("torso", g.sculpt("rdrp", (x, y, z) => { const w = (y + 1) / 2; return [x * 0.088 * (0.1 + 0.9 * w) - 0.012, 0.305 + y * 0.07, -0.128 + 0.012 * w - 0.008 * U.cos(x * 9) * w + z * 0.014]; }, 28, 16), wrap); add("torso", g.sculpt("rknt", (x, y, z) => [0.03 + x * 0.036, 0.4 + y * 0.032 * (1 + 0.15 * U.sin(x * 5)), 0.13 + z * 0.026], 18, 14), S(0xe89334, "cloth"));

    face(add, shine, OWN); hairs(add, OWN);
  };
  // The body and its after-images share one set of parts
  let parts = null;
  L.rowan = { key: "rowan", rim: 0xffe9cf, rimPower: 0.34, size: Z, flaps: true, parts(add, shine) { if (!parts) { parts = [[], []]; build((...p) => parts[0].push(p), (...p) => parts[1].push(p)); } parts[0].forEach((p) => add(...p)); parts[1].forEach((p) => shine(...p)); } };
})();
