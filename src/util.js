// Shared helpers: math, noise, random numbers, and building meshes.
"use strict";
window.G = {};
(() => {
  const T = THREE;
  G.v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  G.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  G.smooth = (a, b, x) => { const t = G.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  G.wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  G.dampAng = (a, b, k, dt) => a + G.wrap(b - a) * (1 - Math.exp(-k * dt));
  G.rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  G.pick = (list) => list[Math.floor(Math.random() * list.length)];
  G.flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  G.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Gradient noise, about -1 to 1
  const perm = new Uint8Array(512), r = G.rng(7331);
  { const p = [...Array(256).keys()]; for (let i = 255; i; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
  const GX = [], GY = []; for (let i = 0; i < 16; i++) { GX.push(Math.cos((i / 16) * Math.PI * 2)); GY.push(Math.sin((i / 16) * Math.PI * 2)); }
  G.noise = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, a = X & 255, b = Y & 255;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const c = (b + 1) & 255, p = perm[a], q = perm[(a + 1) & 255], h0 = perm[p + b] & 15, h1 = perm[q + b] & 15, h2 = perm[p + c] & 15, h3 = perm[q + c] & 15; // Written out, since the land calls it millions of times
    const n0 = GX[h0] * fx + GY[h0] * fy, n1 = GX[h1] * (fx - 1) + GY[h1] * fy, n2 = GX[h2] * fx + GY[h2] * (fy - 1), n3 = GX[h3] * (fx - 1) + GY[h3] * (fy - 1), top = n0 + (n1 - n0) * u; return (top + (n2 + (n3 - n2) * u - top) * v) * 1.5;
  };
  G.fbm = (x, y, n = 4) => { let s = 0, a = 0.55; for (let i = 0; i < n; i++) { s += G.noise(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 31; a *= 0.5; } return s; };

  // Materials: soft bands of light for people and things, plain for the land
  const steps = new T.DataTexture(new Uint8Array([90, 165, 225, 255]), 4, 1, T.RedFormat); steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
  const cache = {};
  G.toon = (color, opts = {}) => { const k = color + JSON.stringify(opts); return (cache[k] ||= new T.MeshToonMaterial({ color, gradientMap: steps, ...opts })); };
  G.glow = (color, opacity = 1) => { const k = "g" + color + opacity; return (cache[k] ||= new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, fog: true })); };
  G.steps = steps;
  G.toonOwn = (color, opts = {}) => new T.MeshToonMaterial({ color, gradientMap: steps, ...opts });

  const geos = {};
  const geo = (k, make) => (geos[k] ||= make());
  G.geo = {
    box: (w, h, d) => geo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)),
    ball: (r, s = 14) => geo(`s${r},${s}`, () => new T.SphereGeometry(r, s, Math.ceil(s * 0.7))),
    cyl: (a, b, h, s = 10) => geo(`c${a},${b},${h},${s}`, () => new T.CylinderGeometry(a, b, h, s)),
    cone: (r, h, s = 10) => geo(`k${r},${h},${s}`, () => new T.ConeGeometry(r, h, s)),
    cap: (r, l) => geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 4, 10)),
    ring: (r, t, s = 28) => geo(`t${r},${t},${s}`, () => new T.TorusGeometry(r, t, 8, s)),
    ico: (r, d = 0) => geo(`i${r},${d}`, () => new T.IcosahedronGeometry(r, d)),
  };
  G.mesh = (geometry, material, x = 0, y = 0, z = 0, parent) => {
    const m = new T.Mesh(geometry, typeof material === "object" ? material : G.toon(material));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m;
  };

  // Many small shapes as one colored geometry: [geometry, color, x, y, z, rx, ry, rz, sx, sy, sz]
  G.merge = (parts) => {
    const pos = [], nor = [], col = [], m = new T.Matrix4(), c = new T.Color(), e = new T.Euler(), q = new T.Quaternion();
    for (const [g0, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      m.compose(G.v3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), G.v3(sx, sy, sz)); g.applyMatrix4(m);
      for (const v of g.attributes.position.array) pos.push(v); for (const v of g.attributes.normal.array) nor.push(v); c.set(color);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    }
    const out = new T.BufferGeometry();
    out.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); out.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return out;
  };

  // A rounded, tapering limb hanging down from y = 0
  G.geo.limb = (a, b, l, s = 10) => geo(`l${a},${b},${l},${s}`, () => { const p = []; for (let i = 0; i <= 4; i++) { const t = (i / 4) * Math.PI / 2; p.push(new T.Vector2(Math.max(0.0001, Math.sin(t) * b), -l - Math.cos(t) * b)); } for (let i = 1; i <= 4; i++) { const t = (i / 4) * Math.PI / 2; p.push(new T.Vector2(Math.max(0.0001, Math.cos(t) * a), Math.sin(t) * a)); } return new T.LatheGeometry(p, s); });
  // A round shape from a side view: [radius, y] from the bottom up
  G.geo.turn = (pts, s = 14) => geo("t" + pts.join() + s, () => new T.LatheGeometry([[0, pts[0][1] + 0.03], ...pts].map(([r, y]) => new T.Vector2(Math.max(0.0001, r), y)), s));
  // Picks from a list without repeating the last few
  G.shuffle = (list, keep = 2) => { const past = []; return () => { const l = list.filter((x) => !past.includes(x)), x = G.pick(l.length ? l : list); past.push(x); while (past.length > Math.min(keep, list.length - 1)) past.shift(); return x; }; };
})();
