// Rowan, who seals the doors. The idea, so that later changes keep to it:
// - You see his back for most of the game, so the best of him is there: the keyhole, the split tails of the coat, the sash ends.
// - Dark hair, pale coat, dark legs. That reads on grass, on snow and on lava, and against shades that are black. Rowan-berry red is the
//   only strong color, and it marks the edges and whatever moves. Brass is for small things.
// - His right arm holds the staff, and the staff has marked it: bare, black from the fingers up, with lines that light. The left is dressed.
// - Few big shapes, not many small ones. Sizes are in meters from each joint, and forward is -z.
"use strict";
(() => {
  const T = THREE, U = Math, PI = U.PI, g = G.geo, S = G.surf, sm = G.smooth, L = G.looks, { limb, egg, paint, draw, front } = G.lookKit, F = -PI / 2, B = PI / 2, SIDES = [["L", -1], ["R", 1]], v3 = G.v3;
  // Long legs and a small head, a little under six heads tall. tails: how far the coat swings clear of a raised heel
  const Z = { hip: 0.84, thigh: 0.392, shin: 0.403, chest: 0.368, wide: 0.17, arm: 0.262, neck: 0.462, stance: 0.086, scale: 0.97, tails: 0.42 };
  const round = (r, n = 2) => G.lookKit.round(r, n);

  // ---- Colors ----
  const BERRY = 0xad212b, INKY = 0x1c2526, OAT = 0xd3bf9b, BARK = 0x5a3b2c, fade = (a, b, y0, y1, k = "cloth") => S(a, k, b, (x, y) => sm(y0, y1, y));
  const skin = S(0xb58560, "skin"), coat = fade(OAT, 0xc3ae8a, 0.34, -0.08), sleeve = fade(OAT, 0xbaa582, 0.05, -0.24), berry = S(BERRY, "cloth"), inky = S(INKY, "cloth"), slate = fade(0x34423f, 0x202a2b, 0.02, -0.34), tan = fade(0x7a4f33, 0x523424, -0.1, -0.36, "leather"), tan2 = S(0x8d6040, "leather"), bark = S(BARK, "leather"), sole = S(0x2c1e1c, "leather"), brass = S(0xdca94c, "metal"), linen = S(0xd8cbb0, "cloth");
  // Outside, edge and lining
  const lined = S(OAT, "cloth", BARK, (x, y, z, u) => u, BERRY), tailed = (y0, y1) => S(OAT, "cloth", BARK, (x, y, z, u) => (u > 0 ? u : 0.34 * sm(y0, y1, y)), BERRY), HAIR = [0x15100f, 0x49342b], hair = S(HAIR[0], "mane", HAIR[1], (x, y, z, u) => 0.12 + 0.75 * u ** 1.3), scalp = S(0x1c1412, "mane"), mark = S(0x4a3038, "skin", 0x0f0c1a, (x, y) => sm(0.03, -0.05, y)), marked = S(0xb58560, "skin", 0x4a3038, (x, y) => sm(-0.13, -0.26, y)), black = S(0x0f0c1a, "skin");

  // ---- Making cloth ----
  const mesh = (pos, idx, sh) => { const m = new T.BufferGeometry(); m.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); m.setIndex(idx); m.computeVertexNormals(); if (sh) m.sh = sh; return m; };
  // A point on a body made of rings: how high, how far round, how far off it
  const pw = (v, e) => U.sign(v) * U.abs(v) ** (2 / e), on = (rings, y, a, off = 0) => { let i = 0; const up = rings[1][0] > rings[0][0] ? 1 : -1; while (i < rings.length - 2 && (rings[i + 1][0] - y) * up < 0) i++; const p = rings[i], q = rings[i + 1], t = G.clamp((y - p[0]) / (q[0] - p[0] || 1)), at = (k, d) => G.lerp(p[k] ?? d, q[k] ?? d, t), e = at(5, 2); return v3(at(3, 0) + (at(1, 0) + off) * pw(U.cos(a), e), y, at(4, 0) + (at(2, 0) + off) * pw(U.sin(a), e)); };
  // A piece of cloth: f(u, v) gives its points. The edges named in trim, [top, bottom, start, end], and its back have colors of their own
  const sheet = (f, U0, V0, thick, trim = [0, 0, 0, 0], out) => {
    const pos = [], sh = [], idx = [], n = U0.length, w = V0.length, side = n * w, e = 1e-3, nor = v3(), c = f(0.5, 0.5), norm = (u, v) => { const p = f(u, v), du = f(U.min(1, u + e), v).sub(f(U.max(0, u - e), v)), dv = f(u, U.min(1, v + e)).sub(f(u, U.max(0, v - e))); return [p, du.cross(dv).normalize()]; }, sg = norm(0.5, 0.5)[1].dot(out ? v3(...out) : v3(c.x, 0, c.z)) > 0 ? 1 : -1;
    for (const inner of [0, 1]) for (const u of U0) for (const v of V0) { const [p, q] = norm(u, v), t = inner || u < trim[0] || u > 1 - trim[1] || v < trim[2] || v > 1 - trim[3]; p.addScaledVector(q, sg * (inner ? -thick : 0)); pos.push(p.x, p.y, p.z); sh.push(inner ? 2 : t ? 1 : 0); }
    const tri = (a, b, d) => (sg < 0 ? idx.push(a, b, d) : idx.push(a, d, b)); for (let i = 0; i < n - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, d = a + w, h = d + 1; tri(a, b, d); tri(b, h, d); tri(a + side, d + side, b + side); tri(b + side, d + side, h + side); }
    const rim = []; for (let j = 0; j < w; j++) rim.push(j); for (let i = 1; i < n; i++) rim.push(i * w + w - 1); for (let j = w - 2; j >= 0; j--) rim.push((n - 1) * w + j); for (let i = n - 2; i > 0; i--) rim.push(i * w); rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; tri(a, a + side, b); tri(b, a + side, b + side); }); return mesh(pos, idx, sh);
  };
  // Where the rows of a sheet go: even, with a sharp line at the edge of each trim
  const rows = (n, a = 0, b = 0) => { const q = []; for (let i = 0; i <= n; i++) q.push(i / n); if (a) q.push(a - 0.004, a + 0.004); if (b) q.push(1 - b - 0.004, 1 - b + 0.004); return q.sort((x, y) => x - y); };
  // A shape sewn onto a body: its outline in meters round a middle point
  const patch = (rings, y0, a0, line, off, n = 3) => { const at = (x, y) => { const Y = y0 + y, r = U.abs(on(rings, Y, 0).x); return on(rings, Y, a0 - (x / r) * U.sign(U.sin(a0)), off); }, pos = [...at(0, 0).toArray()], idx = [], m = line.length; for (let i = 1; i <= n; i++) for (const [x, y] of line) pos.push(...at((x * i) / n, (y * i) / n).toArray()); for (let k = 0; k < m; k++) { const b = (k + 1) % m; idx.push(0, 1 + k, 1 + b); for (let i = 0; i < n - 1; i++) { const p = 1 + i * m, q = p + m; idx.push(p + k, q + k, p + b, p + b, q + k, q + b); } } const q = mesh(pos, idx), N = q.attributes.normal, c = at(0, 0); if (N.getX(0) * c.x + N.getZ(0) * c.z < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; q.setIndex(idx); q.computeVertexNormals(); } q.flat = true; return q; };
  const KEYHOLE = (k) => { const l = []; for (let i = 0; i <= 14; i++) { const a = -0.98 + (i / 14) * (PI + 1.96); l.push([U.cos(a) * 0.62, 0.5 + U.sin(a) * 0.62]); } l.push([-0.36, -0.3], [-0.55, -1.15], [0, -1.15], [0.55, -1.15], [0.36, -0.3]); return l.map(([x, y]) => [x * k, y * k]); };
  const { band } = G.lookKit;
  Object.assign(G.lookKit, { sheet, rows, patch, KEYHOLE, ringsOn: on }); // The Doorwright's coat is cut the same way (doorwright.js)

  // ---- The body under the coat, and the coat's own shape ----
  const tor = round([[-0.1, 0.116, 0.1], [-0.03, 0.107, 0.092, 0, 0, 2.1], [0.08, 0.123, 0.102, 0, 0, 2.2], [0.2, 0.146, 0.107, 0, 0.001, 2.45], [0.3, 0.158, 0.106, 0, 0.003, 2.6], [0.365, 0.136, 0.09, 0, 0.006, 2.3], [0.42, 0.07, 0.066, 0, 0.006], [0.45, 0.045]], 3);

  const body = (add) => {
    add("torso", g.loft("wtor", tor, 32, (a, u) => 1 + U.sin(a * 2 + u * 12) * 0.01 + (U.sin(a) < 0 ? 0.014 * U.exp(-(((u - 0.62) / 0.17) ** 2)) * U.exp(-(((U.abs(U.cos(a)) - 0.45) / 0.3) ** 2)) : 0)), coat);
    add("torso", limb(0.047, 0.047, 0.1), skin, 0, 0.5, 0.004); add("torso", g.loft("wnk", round([[0.37, 0.09, 0.08], [0.4, 0.083, 0.079], [0.442, 0.061, 0.06], [0.446, 0.052, 0.05]]), 18), inky);
    // It crosses over from his left shoulder to his right hip, with a dark shirt at the throat
    add("torso", patch(tor, 0.32, F, [[-0.06, 0.07], [0, 0.075], [0.06, 0.07], [0.036, -0.01], [0.012, -0.1], [-0.018, -0.02]], 0.0075), inky);
    add("torso", band(tor, [[0.4, F - 0.62], [0.31, F - 0.2], [0.215, F + 0.1], [0.08, F + 0.42], [-0.06, F + 0.66]], 0.0125, 0.012, 18, 0.004), bark); add("torso", band(tor, [[0.4, F + 0.62], [0.31, F + 0.26], [0.225, F + 0.08]], 0.0115, 0.011, 9, 0.003), bark);
    for (const [y, a] of [[0.165, 0.38], [0.085, 0.57]]) { const p = on(tor, y, F + a, 0.012); add("torso", limb(0.0075, 0.0075, 0.034), brass, p.x - 0.014, p.y + 0.006, p.z, 0, -a, 1.25); }
    // A yoke over the shoulders, so the coat hangs from somewhere
    add("torso", sheet((u, v) => { const a = F + 0.62 + v * (2 * PI - 1.24), k = U.max(0, U.sin(a)), y = 0.402 - u * (0.082 + 0.03 * k + 0.02 * U.abs(U.cos(a)) ** 3), p = on(tor, y, a, 0.0075 + u * 0.009); return p; }, rows(4, 0, 0.15), rows(20), 0.008, [0, 0.15, 0, 0]), lined);
    { const p = on(tor, 0.352, F - 0.56, 0.021); add("torso", egg("wpin", 0.017, 0.017, 0.007, undefined, 14, 8), brass, p.x, p.y, p.z, 0.15, 0.4); add("torso", egg("wpn2", 0.008, 0.008, 0.006, undefined, 10, 6), berry, p.x - 0.002, p.y, p.z - 0.005, 0.15, 0.4); }
    // The keyhole
    add("torso", patch(tor, 0.19, B, KEYHOLE(0.08), 0.0045, 3), berry);
    // A collar that stands up, lined in red and open at the front
    add("torso", sheet((u, v) => { const a = F + 0.5 + v * (2 * PI - 1), k = U.cos((v - 0.5) * PI) ** 0.7 || 0, r = G.lerp(0.092, 0.112, u ** 0.8); return v3(U.cos(a) * r, 0.383 + u * (0.052 + 0.062 * k) - 0.012 * (1 - k), 0.004 + U.sin(a) * r * 0.95 + u * 0.012); }, rows(4, 0, 0.17), rows(18), 0.012, [0, 0.17, 0, 0]), lined);

    // ---- The sash, its cord, and the coat's skirt ----
    add("hips", g.loft("whp", round([[0.08, 0.104, 0.09], [0.02, 0.12, 0.1], [-0.05, 0.122, 0.105], [-0.1, 0.1, 0.09], [-0.13, 0.03]]), 22), slate);
    add("hips", g.loft("wsh", round([[0.112, 0.108, 0.092], [0.106, 0.12, 0.103], [0.06, 0.13, 0.112], [0.01, 0.134, 0.115], [0.002, 0.12, 0.1]]), 28, (a, u) => 1 + U.sin(a * 3 + u * 16) * 0.013), inky);
    for (const [y, t] of [[0.072, 0.07], [0.046, -0.06]]) add("hips", g.ring(0.1295, 0.0088, 30), berry, 0, y, 0, PI / 2 + t, t * 0.6, 0, 1.02, 0.88, 1.1);
    add("hips", g.sculpt("wkn", (x, y, z) => [x * 0.03, y * 0.024 * (1 + 0.2 * U.abs(x)), z * 0.018], 12, 9), berry, -0.052, 0.058, 0.115, 0.1, 0.35, 0.3);
    const wave = (u, v) => 1 + (0.055 * U.sin(v * 9.5 + 0.4) + 0.025 * U.sin(v * 21)) * u;
    // Behind: two long tails, longest at the split. In front: short, and cut away so the legs show
    const skirt = (a0, a1, len, r1, z1, k) => sheet((u, v) => { const a = G.lerp(a0, a1, v), l = len(v), q = u ** 0.55 * U.min(1, l / 0.4 + 0.2), w = wave(u, v) * k; return v3(G.lerp(0.137, r1, q) * w * U.cos(a), 0.05 - u * l, G.lerp(0.115, z1, q) * w * U.sin(a)); }, rows(7, 0, 0.075), rows(9, 0.07), 0.011, [0, 0.075, 0.07, 0]);
    const tail = (v) => 0.55 - 0.2 * sm(0, 1, v) - 0.03 * v, flap = (v) => 0.15 + 0.17 * sm(0, 0.9, v);
    add("skBL", skirt(B + 0.02, B + 1.66, tail, 0.225, 0.235, 1), tailed(-0.05, -0.55)); add("skBR", skirt(B - 0.02, B - 1.66, tail, 0.225, 0.235, 0.975), tailed(-0.05, -0.55)); add("skFL", skirt(F - 0.42, F - 1.62, flap, 0.245, 0.205, 1.03), tailed(0, -0.4)); add("skFR", skirt(F + 0.3, F + 1.62, flap, 0.245, 0.205, 1.05), tailed(0, -0.4));
  };

  const tan2x = S(0x8d6040, "leather", 0x6a452c, (x, y, z, u) => u);
  const limbs = (add, shine) => {
    for (const [n, s] of SIDES) {
      const R = s > 0;
      if (R) { // The marked arm: a short dark sleeve, then skin that goes black, and the last of a bandage
        add("armR", g.loft("wshR", round([[0.052, 0.006], [0.044, 0.036], [0.01, 0.059], [-0.05, 0.062], [-0.1, 0.061], [-0.106, 0.057], [-0.1, 0.048]]), 20, (a, u) => 1 + U.sin(a * 2 + u * 9) * 0.02 * u), slate); add("armR", g.loft("wshT", [[-0.092, 0.056], [-0.094, 0.0645], [-0.108, 0.064], [-0.11, 0.054]], 18), tan2); add("armR", g.loft("warR", round([[-0.05, 0.045], [-0.12, 0.054], [-0.19, 0.05], [-0.25, 0.044], [-0.28, 0.036]]), 16), marked);
        add("foreR", g.loft("wfoR", round([[0.03, 0.036], [0, 0.0455], [-0.06, 0.05], [-0.13, 0.043], [-0.21, 0.033], [-0.255, 0.029]]), 18), mark);
        for (const [y, r, t] of [[-0.012, 0.0495, 0.16], [-0.032, 0.052, -0.12], [-0.054, 0.0525, 0.1]]) add("foreR", g.loft("wbn" + y, [[0.012, r - 0.006], [0.01, r + 0.002], [-0.009, r + 0.003], [-0.012, r - 0.005]], 16), linen, 0, y, 0, t, 0, t * 0.7);
        add("foreR", g.ring(0.0345, 0.0065, 16), berry, 0, -0.218, 0, PI / 2 + 0.1);
        // The lines in it, on the outside of the arm and over the back of the hand
        const vein = (j, pts, r) => shine(j, g.tube(pts, r, { seg: 5, n: 10 }), 0xffffff), P = (y, a, r) => [U.cos(a) * r, y, U.sin(a) * r];
        for (const w of [0, PI * 0.8]) { vein("foreR", [P(-0.078, w - 0.1, 0.0475), P(-0.11, w + 0.28, 0.0455), P(-0.15, w - 0.12, 0.0405), P(-0.2, w + 0.1, 0.034)], [0.0006, 0.0034, 0.0038, 0.003]); vein("foreR", [P(-0.128, w + 0.12, 0.0435), P(-0.108, w - 0.4, 0.0455), P(-0.088, w - 0.62, 0.0475)], [0.0034, 0.0024, 0.0006]); vein("foreR", [P(-0.15, w - 0.1, 0.0405), P(-0.172, w + 0.55, 0.038), P(-0.158, w + 0.95, 0.0395)], [0.003, 0.0022, 0.0006]); }
        vein("handR", [[0.027, 0.002, 0], [0.034, -0.024, 0.008], [0.032, -0.044, -0.01]], [0.003, 0.0034, 0.0008]); vein("handR", [[0.033, -0.02, 0.005], [0.031, -0.036, 0.026]], [0.003, 0.0006]);
      } else { // The dressed arm: two tiers of cloth over the shoulder, a wide cuff and a glove
        add("armL", g.loft("wslL", round([[0.066, 0.006], [0.056, 0.042], [0.0, 0.066], [-0.1, 0.066], [-0.2, 0.063], [-0.262, 0.056], [-0.29, 0.04]]), 18, (a, u) => 1 + U.sin(a * 2 + u * 19) * 0.03 * u), sleeve);
        const tier = (r, y0, y1, k) => sheet((u, v) => { const a = PI + (v - 0.5) * 3.7, q = sm(0, 0.75, u), c = U.cos((v - 0.5) * 2.4), y = G.lerp(y0, y1 + 0.045 * (1 - c), u); return v3(U.cos(a) * G.lerp(0.012, r, q) * k, y, U.sin(a) * G.lerp(0.012, r * 1.06, q)); }, rows(6, 0, 0.13), rows(12), 0.009, [0, 0.13, 0, 0], [-1, 0.3, 0]);
        add("armL", tier(0.092, 0.062, -0.12, 1), lined); add("armL", tier(0.081, 0.074, -0.05, 1), lined);
        add("foreL", g.loft("wfoL", round([[0.03, 0.04], [0, 0.056], [-0.06, 0.063], [-0.13, 0.076], [-0.135, 0.07], [-0.12, 0.055]]), 20, (a, u) => 1 + U.sin(a * 2 - u * 9) * 0.03), sleeve); add("foreL", g.loft("wcfL", round([[-0.08, 0.066], [-0.084, 0.0745], [-0.12, 0.081], [-0.158, 0.0865], [-0.163, 0.081], [-0.13, 0.066]]), 22), berry); add("foreL", g.loft("wcfT", [[-0.07, 0.06], [-0.072, 0.0735], [-0.09, 0.0775], [-0.094, 0.07]], 22), bark); add("foreL", g.loft("wcfB", [[-0.146, 0.08], [-0.148, 0.0875], [-0.162, 0.0875], [-0.165, 0.078]], 22), bark);
        add("foreL", g.loft("wglL", round([[-0.1, 0.044], [-0.16, 0.043], [-0.22, 0.036], [-0.255, 0.035]]), 16), inky); add("foreL", g.loft("wglT", [[-0.206, 0.036], [-0.208, 0.041], [-0.224, 0.04], [-0.226, 0.034]], 16), tan2);
      }
      const hd = R ? black : inky, tip = R ? black : skin;
      add("hand" + n, g.sculpt("wpalm" + s, (x, y, z) => [s * 0.005 + x * 0.0245, -0.03 + y * 0.04, z * 0.041 * (1 - 0.12 * y)], 14, 10), hd);
      for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.0198, k = 1 - U.abs(i - 1.2) * 0.07; add("hand" + n, g.tube([[s * 0.021, -0.042, z], [s * 0.0205, -0.068 * k, z], [s * 0.001, -0.082 * k, z], [-s * 0.02, -0.072 * k, z]], [0.0118, 0.012, 0.0118, 0.0108], { seg: 6, n: 6 }), hd); add("hand" + n, g.tube([[-s * 0.016, -0.076 * k, z], [-s * 0.028, -0.06 * k, z], [-s * 0.025, -0.043, z]], [0.0102, 0.01, 0.003], { seg: 6, n: 4 }), tip); }
      add("hand" + n, g.tube([[-s * 0.006, -0.008, -0.032], [-s * 0.02, -0.028, -0.051], [-s * 0.03, -0.05, -0.047], [-s * 0.032, -0.076, -0.027]], [0.0132, 0.0128, 0.0112, 0.003], { seg: 7, n: 8 }), hd);

      // ---- Legs: full trousers, and tall boots tied with cord ----
      add("leg" + n, g.loft("wth", round([[0.05, 0.05], [0.02, 0.078], [-0.09, 0.087], [-0.21, 0.08], [-0.33, 0.069], [-0.392, 0.066], [-0.435, 0.052], [-0.45, 0.01]]), 20, (a, u) => 1 + U.sin(a * 2 + u * 15) * 0.03 * u), slate);
      add("shin" + n, g.loft("wsn", round([[0.06, 0.012], [0.045, 0.05], [0, 0.068], [-0.06, 0.075], [-0.11, 0.07], [-0.15, 0.05]]), 20, (a, u) => 1 + U.sin(a * 3 - u * 15) * 0.04 * u), slate);
      add("shin" + n, g.loft("wbt", round([[-0.092, 0.06], [-0.088, 0.073], [-0.1, 0.077], [-0.17, 0.071, 0.073, 0, 0.004], [-0.26, 0.056, 0.062, 0, 0.004], [-0.345, 0.047, 0.054], [-0.41, 0.048, 0.058]]), 20), tan);
      add("shin" + n, sheet((u, v) => { const a = F + 0.42 + v * (2 * PI - 0.84), r = G.lerp(0.077, 0.087, u); return v3(U.cos(a) * r, -0.082 - u * 0.062 - 0.012 * U.cos(v * 2 * PI) * u, U.sin(a) * r + 0.002); }, rows(3), rows(14), 0.007), tan2x);
      for (const [y, r, t] of [[-0.2, 0.0675, 0.3], [-0.215, 0.0655, -0.3], [-0.3, 0.054, 0.12]]) add("shin" + n, g.ring(r, 0.0058, 20), bark, 0, y, 0.004, PI / 2 + t, 0, 0, 1, 1.09, 1);
      add("foot" + n, g.sculpt("wft", (x, y, z) => { const f = -z; return [x * 0.05 * (1 + 0.16 * sm(-0.2, 0.5, f) - 0.32 * sm(0.55, 1, f) - 0.1 * sm(0.3, -1, f)), U.max(-0.026, 0.02 + y * (0.062 - 0.026 * sm(-0.1, 0.9, f))), z * 0.138 - 0.05]; }, 20, 12), tan);
      add("foot" + n, g.sculpt("wso", (x, y, z) => { const f = -z; return [x * 0.055 * (1 + 0.16 * sm(-0.2, 0.5, f) - 0.32 * sm(0.55, 1, f) - 0.1 * sm(0.3, -1, f)), G.clamp(-0.03 + y * 0.03, -0.043, -0.021), z * 0.144 - 0.051]; }, 20, 8), sole);
    }
  };

  // ---- The head: a longer face than the villagers have, narrow at the jaw ----
  const FACE = (y) => 1 - 0.37 * sm(0.06, -1, y) + 0.015 * sm(0.2, 0.8, y), e2 = (u, v) => U.exp(-(u * u + v * v)), h = { W: 0.1235, H: 0.151, D: 0.137, y: 0.148, z: 0, f: FACE };
  h.bump = (x, y) => { const u = x / h.W, a = U.abs(u), v = (y - h.y) / h.H; return 0.0055 * e2(u / 0.7, (v - 0.2) / 0.12) - 0.0125 * e2((a - 0.4) / 0.24, (v + 0.03) / 0.16) + 0.0075 * e2((a - 0.54) / 0.18, (v + 0.3) / 0.15) + 0.009 * e2(u / 0.11, (v + 0.08) / 0.24) + 0.006 * e2(u / 0.27, (v + 0.6) / 0.17) + 0.013 * e2(u / 0.22, (v + 0.93) / 0.16); };
  const face = (add) => {
    const tone = 0xb58560, flush = 0x9a6244, flesh = S(tone, "skin", flush, (x, y, z) => { const u = U.abs(x) / h.W, v = (y - h.y) / h.H; return z > 0.02 ? 0 : 0.34 * e2((u - 0.55) / 0.22, (v + 0.28) / 0.14) + 0.3 * e2(u / 0.16, (v + 0.3) / 0.12); }), soft = S(0xa5744f, "skin"), INK = S(0x1d1422, "skin"), brow = S(0x1c1412, "hair");
    add("head", g.sculpt("whead", (x, y, z) => { const f = FACE(y), X = x * h.W * f, Y = h.y + y * h.H; return [X, Y, z * h.D * f - h.bump(X, Y) * sm(0, 0.45, -z)]; }, 44, 32), flesh);
    // Eyes: level and narrow, with a heavy upper lid that lifts toward the outside
    const EYE = (u, v) => [u, v > 0 ? v * (0.86 - 0.3 * u * u) - 0.02 : v * (0.74 - 0.42 * u * u)], white = S(0xf6f4f2, "wet", 0xa9a3b8, (x, y) => sm(h.y - 0.004, h.y + 0.012, y)), iris = S(0xb9793a, "wet", 0x4a2611, (x, y) => sm(h.y - 0.022, h.y + 0.004, y));
    for (const s of [-1, 1]) {
      const x = s * 0.41, y = -0.05, I = x - s * 0.02; add("head", paint(h, x, y, 0.029, 0.0215, 0.0014, EYE), white); add("head", paint(h, I, y + 0.012, 0.0152, 0.0178, 0.0026), S(0x2a140b, "wet")); add("head", paint(h, I, y + 0.006, 0.013, 0.0155, 0.0034), iris); add("head", paint(h, I, y + 0.016, 0.0066, 0.0085, 0.0042), S(0x070b14, "wet")); add("head", paint(h, I - 0.045, y + 0.07, 0.0046, 0.0052, 0.0056), S(0xffffff, "wet"));
      draw(add, "head", h, [[s * 0.15, -0.075], [s * 0.26, 0.035], [s * 0.42, 0.07], [s * 0.6, 0.045], [s * 0.73, 0.005]], [0.0012, 0.0036, 0.0048, 0.0046, 0.001], INK, 0.0022); draw(add, "head", h, [[s * 0.3, -0.155], [s * 0.46, -0.18], [s * 0.61, -0.11]], [0.0004, 0.0014, 0.0004], S(0x8a4636, "skin"), 0.0014);
      { const m = g.tube([[0.14, 0.135], [0.36, 0.215], [0.57, 0.25], [0.77, 0.19]].map(([u, v]) => { const X = s * u * h.W, Y = h.y + v * h.H; return [X, Y, front(h, X, Y) - 0.0015]; }), [0.0055, 0.0088, 0.0072, 0.0015], { seg: 7, n: 12, thin: 0.5, wide: [0, 1, 0.001] }); add("head", m, brow); }
      add("lids", paint(h, x, y, 0.033, 0.027, 0.0068), soft); draw(add, "lids", h, [[s * 0.18, -0.12], [s * 0.41, -0.18], [s * 0.64, -0.1]], [0.002, 0.0042, 0.002], INK, 0.0068);
      add("head", g.sculpt("wear", (x, y, z) => { const q = (y + 1) / 2, e = U.hypot(y, z), dip = x > 0 ? -0.55 * U.exp(-((e / 0.5) ** 2)) : 0; return [(x + dip) * 0.011, y * 0.033, z * 0.02 * (0.62 + 0.38 * q)]; }, 16, 12), soft, s * 0.1225, h.y - 0.018, 0.012, 0.12, s > 0 ? 0.42 : PI - 0.42, 0);
    }
    const y = h.y, F0 = (q) => front(h, 0, q); { const m = g.tube([[0, y + 0.004, F0(y) + 0.006], [0, y - 0.021, F0(y - 0.021) - 0.0035], [0, y - 0.042, F0(y - 0.042) - 0.013], [0, y - 0.05, F0(y - 0.05) - 0.005]], [0.0036, 0.0072, 0.0092, 0.0065], { seg: 10, n: 10, thin: 0.9, wide: [1, 0, 0] }); m.flat = true; add("head", m, S(tone, "skin", flush, (x, q) => sm(y - 0.03, y - 0.05, q))); for (const s of [-1, 1]) { const q = egg("wnw", 0.006, 0.0052, 0.0078, undefined, 10, 8); q.flat = true; add("head", q, soft, s * 0.0082, y - 0.044, F0(y - 0.044) - 0.003); } }
    draw(add, "head", h, [[-0.24, -0.53], [-0.08, -0.55], [0.08, -0.545], [0.25, -0.505]], [0.0008, 0.0028, 0.0028, 0.001], S(0x4d1f1a, "skin"), 0.0012); draw(add, "head", h, [[-0.12, -0.63], [0.01, -0.65], [0.14, -0.625]], [0.0005, 0.003, 0.0005], S(0x9a523c, "skin"), 0.0002);
  };

  // ---- Hair: long, drawn back over the head to a tie, with a fringe thrown to one side ----
  const TIE = [0.35, 0.115]; // The angle up the back of the head where it's tied, and how far out
  const locks = (add) => {
    add("head", g.sculpt("wscalp", (x, y, z) => { const line = 0.6 - 1.25 * sm(-0.66, 0.3, z), k = G.lerp(0.9, 1.05, sm(line - 0.07, line + 0.07, y)), f = FACE(y); return [x * h.W * f * k, h.y + y * h.H * k, z * h.D * f * k + 0.003]; }, 32, 22), scalp);
    const dir = (az, el) => v3(U.sin(az) * U.cos(el), U.sin(el), -U.cos(az) * U.cos(el)), knot = dir(PI, TIE[0]);
    const lock = (pts, r, thin = 0.5, wide, n = 12) => add("head", g.tube(pts, r, { seg: 7, n, thin, wide }), hair);
    // Swept: from the hairline, over the skull and into the tie. No two the same, and the wide ones lie over the narrow
    for (const [az, el, r, lift, bow] of [[0.1, 0.8, 0.046, 0.15, 0.1], [-0.58, 0.64, 0.042, 0.1, -0.12], [0.74, 0.58, 0.038, 0.09, 0.14], [-1.08, 0.36, 0.036, 0.075, -0.1], [1.16, 0.3, 0.04, 0.09, 0.08], [-1.5, 0.12, 0.034, 0.07, -0.06], [1.52, 0.1, 0.034, 0.07, 0.06], [-0.25, 0.92, 0.03, 0.2, -0.16], [0.5, 0.8, 0.027, 0.185, 0.05]]) {
      const a = dir(az, el), w = a.angleTo(knot), pts = [], s = v3().crossVectors(a, knot).normalize(); for (let i = 0; i <= 5; i++) { const t = i / 5, p = a.clone().multiplyScalar(U.sin((1 - t) * w)).addScaledVector(knot, U.sin(t * w)).divideScalar(U.sin(w)).addScaledVector(s, bow * U.sin(PI * t)).normalize(), f = FACE(p.y), k = 1.02 + lift * U.sin(PI * U.min(1, t * 1.15)) ** 0.8; pts.push([p.x * h.W * f * k, h.y + p.y * h.H * k, p.z * h.D * f * k + 0.003]); } lock(pts, [r * 0.35, r * 0.95, r, r * 0.8, r * 0.45], 0.5, s.toArray());
    }
    // Loose: two layers under the tie, down to the collar, their ends kicking out
    for (const [az, el, r, len, out, lean] of [[2.5, -0.5, 0.036, 0.13, 0.4, 0.35], [-2.45, -0.5, 0.036, 0.135, 0.42, -0.4], [3.3, -0.45, 0.038, 0.15, 0.3, -0.15], [2.0, -0.2, 0.036, 0.13, 0.5, 0.45], [-1.95, -0.18, 0.036, 0.13, 0.5, -0.5], [2.85, -0.12, 0.042, 0.17, 0.45, 0.3], [-2.75, -0.08, 0.044, 0.18, 0.5, -0.25], [2.35, 0.14, 0.042, 0.17, 0.55, 0.5], [-2.3, 0.16, 0.043, 0.175, 0.6, -0.55], [3.05, 0.16, 0.036, 0.15, 0.6, 0.05], [1.66, 0.08, 0.026, 0.105, 0.3, 0.15], [-1.66, 0.08, 0.027, 0.11, 0.3, -0.15]]) {
      const p = dir(az, el); p.set(p.x * h.W * 1.03, h.y + p.y * h.H * 1.03, p.z * h.D * 1.03); const n = v3(), d = v3(), s = v3(), pts = [], w0 = v3(); for (let i = 0; i <= 5; i++) { n.set(p.x / h.W ** 2, (p.y - h.y) / h.H ** 2, p.z / h.D ** 2).normalize(); d.set(lean, -1, 0.05); d.addScaledVector(n, -d.dot(n)).normalize(); if (!i) w0.crossVectors(n, d); pts.push(p.toArray()); p.addScaledVector(d, len / 5).addScaledVector(n, (out * len * (0.25 + (i / 5) ** 2)) / 5 + 0.0035); } lock(pts, [r * 0.5, r, r * 1.02, r * 0.78, r * 0.42, 0.0008], 0.46, w0.toArray());
    }
    // The fringe: parted over his right eye, long on the left. x, up and z from the middle of the head
    const fr = (pts, r, wide = [0.75, 0.45, -0.4]) => lock(pts.map(([x, y, z]) => [x, h.y + y, z]), [r * 0.6, r, r * 0.92, r * 0.62, 0.0008], 0.42, wide, 14);
    fr([[0.03, 0.128, -0.05], [0.0, 0.158, -0.112], [-0.058, 0.124, -0.15], [-0.104, 0.052, -0.137], [-0.119, -0.03, -0.1]], 0.035); fr([[0.034, 0.128, -0.06], [0.014, 0.148, -0.118], [-0.022, 0.108, -0.151], [-0.052, 0.045, -0.153]], 0.032); fr([[0.04, 0.126, -0.05], [0.072, 0.142, -0.1], [0.108, 0.092, -0.12], [0.124, 0.02, -0.1], [0.12, -0.05, -0.075]], 0.031); fr([[0.036, 0.128, -0.06], [0.044, 0.144, -0.118], [0.056, 0.1, -0.146], [0.066, 0.06, -0.142]], 0.024); fr([[-0.05, 0.125, -0.03], [-0.098, 0.12, -0.075], [-0.13, 0.055, -0.076], [-0.133, -0.015, -0.055]], 0.031);
    for (const s of [-1, 1]) fr([[s * 0.112, 0.06, -0.05], [s * 0.127, 0.012, -0.043], [s * 0.121, -0.04, -0.052]], 0.017, [0, 0, 1]);
    // Bits that won't lie down
    fr([[0.03, 0.135, -0.03], [0.024, 0.178, -0.045], [-0.012, 0.21, -0.022], [-0.05, 0.215, 0.022]], 0.022, [0.8, 0, 0.6]); fr([[-0.03, 0.14, 0.0], [-0.052, 0.176, 0.016], [-0.09, 0.19, 0.05]], 0.02, [0.7, 0, 0.7]); fr([[0.05, 0.13, 0.01], [0.082, 0.158, 0.03], [0.1, 0.16, 0.07]], 0.019, [0.7, 0, -0.7]);
    // The tie, with three rowan berries
    const k = [0, h.y + U.sin(TIE[0]) * h.H * 1.05, U.cos(TIE[0]) * h.D * 1.06]; add("head", g.ring(0.024, 0.009, 14), berry, k[0], k[1] + 0.004, k[2] + 0.006, -0.35); const red = S(0xd8323a, "china"); for (const [x, y, z] of [[0.03, 0.0, 0.012], [0.043, -0.02, 0.004], [0.024, -0.024, 0.02]]) add("head", g.ball(0.0125, 10), red, k[0] + x, k[1] + y, k[2] + z);
  };

  // The body and its after-images share one set of parts
  let parts = null;
  L.rowan = { key: "rowan", rim: 0xfff0d8, rimPower: 0.3, size: Z, flaps: true, bright: 1.5, parts(add, shine) { if (!parts) { parts = [[], []]; const a = (...p) => parts[0].push(p), b = (...p) => parts[1].push(p); body(a); limbs(a, b); face(a); locks(a); } parts[0].forEach((p) => add(...p)); parts[1].forEach((p) => shine(...p)); } };

  // ---- What hangs off him: hair, the ends of the sash, and the keys. step moves them ----
  L.rowan.extras = (R, scene) => {
    const mat = G.anim.skin(0xfff0d8, 0.3); mat.userData.u.flash = R.mat.userData.u.flash; mat.userData.u.fade = R.mat.userData.u.fade; const c = new T.Color(), mix = (a, b) => (u) => c.set(a).lerp(new T.Color(b), u);
    const strands = [
      { on: "head", at: v3(0, h.y + U.sin(TIE[0]) * h.H * 1.05 + 0.004, U.cos(TIE[0]) * h.D * 1.06 + 0.004), k: 0.35, q: G.anim.strand(mat, { n: 8, len: 0.05, kind: "mane", calm: 0.95, off: 0.012, w: (u) => 0.02 + 0.026 * U.sin(U.min(1, u * 1.5) * 2.1) * (1 - u * 0.35) - 0.034 * u ** 5, t: (u) => 0.017 + 0.012 * U.sin(u * 2.6) - 0.016 * u ** 4, tint: (u) => c.set(HAIR[0]).lerp(new T.Color(HAIR[1]), 0.1 + 0.8 * u ** 1.6) }) },
      { on: "hips", at: v3(-0.062, 0.052, 0.128), k: 1, q: G.anim.strand(mat, { n: 11, len: 0.066, kind: "cloth", twist: 0.8, w: (u) => 0.016 + 0.022 * u, t: () => 0.0045, tint: mix(BERRY, 0x8a1a2c) }) },
      { on: "hips", at: v3(-0.036, 0.046, 0.13), k: 1, q: G.anim.strand(mat, { n: 9, len: 0.06, kind: "cloth", twist: -0.9, w: (u) => 0.015 + 0.019 * u, t: () => 0.0045, tint: mix(0xa82431, 0x761526) }) },
    ];
    // A key for every door he has shut, on a ring at his right hip
    const N = G.DOORS.length, l = [[g.ring(0.024, 0.0036, 18), S(0x8d95a3, "metal"), 0, -0.024, 0]]; for (let i = 0; i < N; i++) { const a = ((i * 7) % N) / (N - 1) * 2.1 - 1.05, z = ((i % 5) - 2) * 0.0045, d = (r, x = 0) => [U.sin(a) * r + U.cos(a) * x, -0.04 - U.cos(a) * r + U.sin(a) * x, z], m = S([0xdca94c, 0xb9bfcc, 0xb8763a][i % 3], "metal"); l.push([g.ring(0.0088, 0.0024, 10), m, ...d(0.011), 0, 0, a], [g.box(0.0048, 0.04, 0.0046), m, ...d(0.038), 0, 0, a], [g.box(0.013, 0.0048, 0.004), m, ...d(0.055, 0.007), 0, 0, a], [g.box(0.009, 0.0048, 0.004), m, ...d(0.046, 0.006), 0, 0, a]); }
    const geo = G.merge(l, true), count = (q) => (q.index ? q.index.count : q.attributes.position.count), all = count(geo), one = count(l[0][0]), keys = new T.Mesh(geo, mat), hook = new T.Group(); keys.castShadow = true; hook.position.set(0.19, 0.006, -0.03); hook.rotation.set(0, 1.3, 0.3, "XZY"); hook.scale.setScalar(1.35); hook.add(keys); R.j.skFR.add(hook);
    for (const s of strands) scene.add(s.q.mesh); const at = v3(), right = v3(), back = v3(), wind = v3(), was = v3(), vel = v3(), now = v3(); let sw = 0, sv = 0, t = 0, seen = -1;
    return { strands: strands.map((s) => s.q), keys, reset() { for (const s of strands) s.q.reset(); }, step(dt, floor = -99) {
      t += dt; for (const s of strands) { const j = R.j[s.on]; j.updateWorldMatrix(true, false); const e = j.matrixWorld.elements; right.set(e[0], e[1], e[2]).normalize(); back.set(e[8], e[9], e[10]).normalize(); wind.set(U.sin(t * 1.3) * 2 + back.x * 3, 0, U.cos(t * 0.9) * 2 + back.z * 3).multiplyScalar(s.k); s.q.update(dt, j.localToWorld(at.copy(s.at)), right, back, wind, floor); }
      // The keys swing when he speeds up or stops
      const h = U.min(dt, 0.033) || 1e-3; now.setFromMatrixPosition(R.j.hips.matrixWorld); vel.subVectors(now, was); was.copy(now); const f = G.clamp((vel.x * back.x + vel.z * back.z) / h, -20, 20); sv += (-sw * 90 - sv * 5 + (f - (keys.f || 0)) * 2.4) * h; keys.f = f; sw = G.clamp(sw + sv * h, -1, 1); if (!Number.isFinite(sw)) sw = sv = 0; keys.rotation.z = sw;
      const n = G.story?.sealed?.() || 0; if (n !== seen) { seen = n; hook.visible = n > 0; geo.setDrawRange(0, one + ((all - one) / N) * n); }
    } };
  };
})();
