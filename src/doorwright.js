// The Doorwright, as anyone in Gullhaven would know him: a joiner past fifty, gone grey at the edges, in the one good coat he owns. He's a person, not a shade, and he's built like the villagers (figure.js, folk.js).
// What sets him apart:
// - A long plum coat with a short cape at the shoulders, lined in crimson. It swings, so he has a shape of his own from far off.
// - Brass wherever he's touched something: the keyhole that holds his cape, his cuffs, and a ring of keys on his belt, one for each door.
// - He never stopped being a joiner. There are chisels in his pouch, and a pencil behind his ear.
"use strict";
(() => {
  const U = Math, PI = U.PI, g = G.geo, S = G.surf, sm = G.smooth, K = G.lookKit, { limb, egg, round, sheet, rows, patch, KEYHOLE, tor, body: Z0, head: h } = K, on = K.ringsOn, F = -PI / 2, B = PI / 2, v3 = G.v3;
  const PLUM = 0x462f4b, DEEP = 0x2b1f2c, CRIMSON = 0x8a2433, EDGE = 0x8f6c38, brass = S(0xdca94c, "metal"), old = S(0xa87a34, "metal"), steel = S(0xaab0bd, "metal"), hide = S(0x5f3d28, "leather"), ash = S(0xb98a58, "leather"), beard = S(0x3a3236, "hair", 0xaaa2a8, (x, y, z, u) => 0.2 + 0.8 * u);
  // Outside, a brass edge, and the lining
  const coat = (y0, y1) => S(PLUM, "cloth", EDGE, (x, y, z, u) => (u > 0 ? u : 0), CRIMSON), plum = S(PLUM, "cloth", DEEP, (x, y) => sm(0.02, -0.26, y)), red = S(CRIMSON, "cloth");
  const base = G.folk("wright", { skin: "tan", hair: "pepper", style: "back", top: 0xcbbd9f, vest: 0x7a2034, sleeves: PLUM, legs: 0x2f2a33, boots: 0x3c2a22, iris: [0xc79a52, 0x5a3a18] });
  const key = (add, j, x, y, z, k, turn, c) => { add(j, g.ring(0.0135 * k, 0.0042 * k, 14), c, x, y, z, 0, turn); add(j, limb(0.0042 * k, 0.0036 * k, 0.062 * k), c, x, y - 0.014 * k, z); add(j, g.box(0.016 * k, 0.014 * k, 0.005 * k), c, x + U.cos(turn) * 0.009 * k, y - 0.066 * k, z - U.sin(turn) * 0.009 * k); };
  G.looks.boss = { key: "boss", shade: false, rim: 0xffe2c0, rimPower: 0.34, bright: 1.5, flaps: true, size: { ...Z0, scale: 1.1, tails: 0.42 }, parts(add, shine) {
    base.parts(add, shine);
    // ---- The coat: open down the front, so the waistcoat shows ----
    add("torso", sheet((u, v) => on(tor, 0.395 - u * 0.47, F + 0.5 + 0.12 * u + v * (2 * PI - 1 - 0.24 * u), 0.02 + 0.012 * u), rows(8), rows(26, 0.03, 0.03), 0.01, [0, 0, 0.03, 0.03]), coat());
    // The cape, in one piece over both shoulders
    add("torso", sheet((u, v) => { const a = F + 0.52 + v * (2 * PI - 1.04), c = U.abs(U.cos(a)), k = U.max(0, U.sin(a)); const p = on(tor, 0.408 - u * (0.14 + 0.05 * k), a, 0.022 + u * 0.03 + 0.034 * c * sm(0.1, 0.7, u)); p.y += 0.012 * c * (1 - u); return p; }, rows(7, 0, 0.09), rows(30, 0.025, 0.025), 0.01, [0, 0.09, 0.025, 0.025]), coat());
    // A high collar, turned out to show the lining
    add("torso", sheet((u, v) => { const a = F + 0.62 + v * (2 * PI - 1.24), k = U.cos((v - 0.5) * PI) ** 0.6 || 0, r = G.lerp(0.098, 0.13, u ** 1.4); return v3(U.cos(a) * r, 0.385 + u * (0.05 + 0.062 * k), 0.006 + U.sin(a) * r * 0.95 + u * 0.014); }, rows(5, 0, 0.12), rows(20), 0.012, [0, 0.12, 0, 0]), coat());
    // What holds the cape: a brass keyhole on each side and a chain between
    for (const s of [-1, 1]) { const p = on(tor, 0.352, F + s * 0.6, 0.036); add("torso", egg("dwpin", 0.019, 0.019, 0.007, undefined, 16, 8), brass, p.x, p.y, p.z, 0.1, -s * 0.5); add("torso", egg("dwph", 0.0052, 0.0052, 0.004, undefined, 8, 6), S(0x1c1420, "skin"), p.x, p.y + 0.003, p.z - 0.0065); add("torso", g.box(0.0052, 0.013, 0.004), S(0x1c1420, "skin"), p.x, p.y - 0.005, p.z - 0.0065); }
    { const a = on(tor, 0.35, F - 0.5, 0.042), b = on(tor, 0.35, F + 0.5, 0.042); for (let i = 0; i <= 8; i++) { const t = i / 8, p = a.clone().lerp(b, t); add("torso", g.ring(0.0072, 0.0021, 10), brass, p.x, p.y - 0.03 * U.sin(t * PI), p.z - 0.012 * U.sin(t * PI), i % 2 ? PI / 2.4 : 0, 0, 0.3); } }
    for (let i = 0; i < 4; i++) { const p = on(tor, 0.27 - i * 0.062, F, 0.019); add("torso", egg("dwbt", 0.008, 0.008, 0.0045, undefined, 10, 6), brass, p.x, p.y, p.z); }
    // The keyhole on his back, in brass thread: a plain frame around it, like a door
    add("torso", patch(tor.map(([y, a, b, ...r]) => [y, a + 0.022, b + 0.022, ...r]), 0.1, B, KEYHOLE(0.04), 0.014, 2), S(EDGE, "cloth"));
    // A leather apron, worn pale at the knees
    add("hips", sheet((u, v) => { const a = F + (v - 0.5) * (1.24 - 0.16 * u), q = 0.15 + 0.045 * u ** 0.7; return v3(q * U.cos(a), 0.052 - u * 0.37, q * 0.94 * U.sin(a)); }, rows(6), rows(8), 0.01, [0, 0.04, 0.05, 0.05]), S(0x6b4730, "leather", 0x4a2f20, (x, y, z, u) => (u > 0 ? u : 0), 0x4a2f20));
    // ---- The skirts, in four pieces that swing with his legs ----
    const wave = (u, v) => 1 + (0.05 * U.sin(v * 9 + 0.6) + 0.02 * U.sin(v * 20)) * u;
    const skirt = (a0, a1, len, r1, z1) => sheet((u, v) => { const a = G.lerp(a0, a1, v), l = len(v), q = u ** 0.6, w = wave(u, v); return v3(G.lerp(0.156, r1, q) * w * U.cos(a), 0.055 - u * l, G.lerp(0.138, z1, q) * w * U.sin(a)); }, rows(8, 0, 0.05), rows(9, 0.06), 0.011, [0, 0.05, 0.06, 0]);
    const tail = (v) => 0.66 - 0.06 * v, flap = (v) => 0.5 + 0.09 * sm(0, 0.8, v);
    add("skBL", skirt(B + 0.03, B + 1.62, tail, 0.262, 0.27), coat()); add("skBR", skirt(B - 0.03, B - 1.62, tail, 0.262, 0.27), coat()); add("skFL", skirt(F - 0.5, F - 1.6, flap, 0.27, 0.235), coat()); add("skFR", skirt(F + 0.5, F + 1.6, flap, 0.27, 0.235), coat());
    // ---- Sleeves, with wide cuffs turned back ----
    for (const [n, s] of K.SIDES) {
      add("fore" + n, g.loft("dwcf", round([[-0.085, 0.055], [-0.082, 0.07], [-0.1, 0.0745], [-0.165, 0.07], [-0.176, 0.065], [-0.17, 0.05]]), 24, (a, u) => 1 + U.sin(a * 2 + 1) * 0.02), red); add("fore" + n, g.loft("dwcg", [[-0.08, 0.066], [-0.078, 0.0735], [-0.09, 0.0765], [-0.093, 0.07]], 24), S(EDGE, "cloth"));
      for (const y of [-0.115, -0.145]) add("fore" + n, egg("dwbt", 0.008, 0.008, 0.0045, undefined, 10, 6), brass, s * 0.0725, y, 0, 0, s * PI / 2);
    }
    // ---- On his belt: the keys, and a pouch with his chisels ----
    add("hips", g.ring(0.15, 0.0115, 34), hide, 0, 0.047, 0, PI / 2, 0, 0, 1, 0.9, 1.5); add("hips", g.box(0.046, 0.036, 0.012), brass, 0, 0.047, -0.144);
    { const x = -0.148, z = -0.082; add("hips", g.ring(0.03, 0.0046, 20), brass, x - 0.014, 0.008, z, 0, 1.0); [[0, 1.25, 0.1, brass], [-0.014, 1.05, 0.9, old], [0.012, 1.15, 1.7, brass], [0.004, 0.9, 2.5, old], [-0.006, 1.35, 3.3, brass]].forEach(([d, k, t, c], i) => key(add, "hips", x - 0.02 + d * 0.5, -0.03 - i * 0.002, z + d, k, t, c)); }
    add("hips", g.sculpt("dwpo", (x, y, z) => [x * 0.022, y * 0.05 * (1 - 0.1 * y), z * 0.042], 14, 12), hide, 0.172, -0.012, -0.05, 0, 0.2); for (const [z, c, l] of [[-0.072, ash, 0.05], [-0.05, steel, 0.062], [-0.03, ash, 0.044]]) { add("hips", limb(0.0078, 0.0068, l), c, 0.172, 0.032 + l, z); }
    // A short beard that follows his jaw, and a moustache
    const jaw = (az, v, out) => { const f = h.f(v), q = U.sqrt(1 - v * v); return [U.sin(az) * h.W * f * q * out, h.y + v * h.H, -U.cos(az) * h.D * f * q * out]; };
    for (let i = -6; i <= 6; i++) { const az = i * 0.2, c = U.cos(az), a = jaw(az, -0.5 + 0.34 * U.abs(az) ** 2 * 0.62, 0.985), b = jaw(az * 0.95, -0.76, 1.09), d = jaw(az * 0.8, -0.93, 1.3); add("head", g.tube([a, b, d, [d[0] * 0.8, h.y - h.H * (1.02 + 0.24 * c * c), d[2] * (0.98 - 0.06 * c)]], [0.013, 0.021, 0.019, 0.002], { seg: 9, n: 10, thin: 0.55, wide: [U.cos(az), 0, U.sin(az)] }), beard); }
    for (const s of [-1, 1]) add("head", g.tube([[0, h.y - 0.062, K.front(h, 0, h.y - 0.062) - 0.004], [s * 0.026, h.y - 0.067, K.front(h, s * 0.026, h.y - 0.067) - 0.007], [s * 0.05, h.y - 0.083, K.front(h, s * 0.05, h.y - 0.083) - 0.005], [s * 0.061, h.y - 0.104, K.front(h, s * 0.061, h.y - 0.1) - 0.002]], [0.0085, 0.0118, 0.0095, 0.002], { seg: 9, n: 12 }), beard);
    // A pencil behind his ear
    add("head", limb(0.0052, 0.0052, 0.1), S(0xd9912e, "leather"), 0.147, h.y + 0.05, -0.062, 1.25, 0, 0.06); add("head", g.cone(0.0052, 0.016, 8), S(0xe8cfa4, "leather"), 0.1465, h.y + 0.0525, -0.0745, -1.89, 0, 0);
  } };
})();
