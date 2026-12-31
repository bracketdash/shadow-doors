// Roads between the doors, villages and rings, and the bridges over the river. world.js asks for them once it knows the height of the land.
"use strict";
(() => {
  const U = Math, R = (G.roads = { lines: [], bridges: [] });
  // Where the river can be crossed: [z, half length]
  const CROSS = [-110, 300, 470], WIDE = 2.6;
  // Which places have a road between them. A name is a door, a village, a ring, or "last"
  const LINKS = "old lanternford|old meadow|old hill|meadow last|meadow mesa|hill mesa|lanternford wood|lanternford salt|wood pinehollow|pinehollow fern|pinehollow pine|pinehollow last|fern glass|pine frost|hill blossom|blossom petal|mesa redwell|redwell sand|sand bone|salt gullhaven|gullhaven tide|gullhaven cap|wood cap|salt ashring|ashring ash|old ashring|redwell blossom|sand cairnhold|cairnhold thunderring|thunderring storm|frost thunderring|glass steam|steam spring|fern mire|mire fen|cap fen|cap amberring|gullhaven amberring|amberring amber|ashring amberring";
  // The old rings by the names used here, in the order they stand in data.js
  R.RINGS = ["old", "fern", "salt", "sand", "blossom", "ashring", "thunderring", "mire", "amberring", "steam"];
  R.plan = (ground, SIZE, riverX) => {
    const H = SIZE / 2, C = 12, N = SIZE / C, cost = new Float32Array(N * N), used = new Uint8Array(N * N), at = (i) => ({ x: ((i % N) + 0.5) * C - H, z: (U.floor(i / N) + 0.5) * C - H }), cell = (x, z) => G.clamp(U.floor((z + H) / C), 0, N - 1) * N + G.clamp(U.floor((x + H) / C), 0, N - 1);
    const places = {}; for (const d of G.DOORS) places[d.id] = { x: d.x, z: d.z + 9 }; for (const t of G.TOWNS) places[t.id] = { x: t.x, z: t.z }; R.RINGS.forEach((k, i) => (places[k] = { x: G.RUINS[i].x, z: G.RUINS[i].z })); places.last = { x: G.FINAL.x, z: G.FINAL.z + 26 };
    // A bridge runs straight along x, from bank to bank
    for (const z of CROSS) { const m = riverX(z); let a = m, b = m; while (ground(a, z) < 2.2 && m - a < 90) a -= 1; while (ground(b, z) < 2.2 && b - m < 90) b += 1; a -= 4; b += 4; R.bridges.push({ z, a, b, ya: ground(a, z), yb: ground(b, z), rise: 2.6, w: WIDE }); }
    for (let i = 0; i < N * N; i++) { const p = at(i), h = ground(p.x, p.z), s = U.hypot(ground(p.x + 6, p.z) - ground(p.x - 6, p.z), ground(p.x, p.z + 6) - ground(p.x, p.z - 6)) / 12, wet = h < 1.6 && !R.bridges.some((b) => U.abs(p.z - b.z) < C * 0.6 && p.x > b.a - C && p.x < b.b + C); cost[i] = (1 + s * s * 40 + (s > 0.75 ? 25 : 0) + (G.SITES.some((v) => U.hypot(v.x - p.x, v.z - p.z) < v.r + 14) ? 60 : 0)) * (wet ? 60 : 1); }
    const G0 = new Float32Array(N * N), from = new Int32Array(N * N);
    const route = (a, b) => {
      G0.fill(1e9); from.fill(-1); const s = cell(a.x, a.z), e = cell(b.x, b.z), ex = e % N, ez = U.floor(e / N), heap = [[0, s]]; G0[s] = 0;
      const push = (v) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const v = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return v; };
      while (heap.length) { const [, i] = pop(); if (i === e) break; const x = i % N, z = U.floor(i / N); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { if ((!dx && !dz) || x + dx < 0 || x + dx >= N || z + dz < 0 || z + dz >= N) continue; const j = (z + dz) * N + x + dx, g = G0[i] + U.hypot(dx, dz) * cost[j] * (used[j] ? 0.35 : 1); if (g < G0[j] - 1e-4) { G0[j] = g; from[j] = i; push([g + U.hypot(x + dx - ex, z + dz - ez) * 0.35, j]); } } }
      const l = []; for (let i = e; i >= 0; i = from[i]) l.unshift(i); for (const i of l) used[i] = 1; const pts = l.map(at); if (pts.length) { pts[0] = { x: a.x, z: a.z }; pts[pts.length - 1] = { x: b.x, z: b.z }; } return pts;
    };
    // Cut the corners, twice
    const round = (l) => { const o = [l[0]]; for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1]; o.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 }); } o.push(l.at(-1)); return o; };
    for (const k of LINKS.split("|")) { const [a, b] = k.split(" "), l = route(places[a], places[b]); if (l.length > 1) R.lines.push({ a, b, pts: round(round(l)) }); }
    // On a bridge, keep to the middle of it
    for (const l of R.lines) for (const p of l.pts) for (const b of R.bridges) if (p.x > b.a - 6 && p.x < b.b + 6 && U.abs(p.z - b.z) < 14) p.z = b.z;
    // How far it is to the nearest road, looked up square by square
    const Q = 24, near = new Map(); for (const l of R.lines) for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], n = U.ceil(U.hypot(b.x - a.x, b.z - a.z) / 8); for (let k = 0; k <= n; k++) { const cx = U.floor(G.lerp(a.x, b.x, k / n) / Q), cz = U.floor(G.lerp(a.z, b.z, k / n) / Q); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const key = (cx + u) * 4096 + cz + v, s = near.get(key) || near.set(key, new Set()).get(key); s.add(a).add(b); (s.seg ||= new Set()).add(a); a.to ||= []; if (!a.to.includes(b)) a.to.push(b); } } }
    R.dist = (x, z) => { const s = near.get(U.floor(x / Q) * 4096 + U.floor(z / Q)); if (!s?.seg) return 99; let best = 99; for (const a of s.seg) for (const b of a.to) { const dx = b.x - a.x, dz = b.z - a.z, t = G.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)); best = U.min(best, U.hypot(x - a.x - dx * t, z - a.z - dz * t)); } return best; };
    return R;
  };
  // The picture the ground reads: red is road, green is shade under trees and walls, blue is trodden earth
  R.picture = (SIZE, spots) => {
    const S = G.phone ? 2048 : 2560, k = S / SIZE, H = SIZE / 2, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"), px = (v) => (v + H) * k; x.fillStyle = "#000"; x.fillRect(0, 0, S, S); x.globalCompositeOperation = "lighter"; x.lineCap = x.lineJoin = "round";
    const line = (l, w, style) => { x.strokeStyle = style; x.lineWidth = w * k; x.beginPath(); l.pts.forEach((p, i) => x[i ? "lineTo" : "moveTo"](px(p.x), px(p.z))); x.stroke(); };
    x.globalCompositeOperation = "lighten"; for (const [w, v] of [[8.4, 45], [6.8, 90], [5.4, 150], [4, 215], [2.6, 255]]) for (const l of R.lines) line(l, w, `rgb(${v},0,0)`);
    for (const t of G.TOWNS) { const g = x.createRadialGradient(px(t.x), px(t.z), 0, px(t.x), px(t.z), 26 * k); g.addColorStop(0, "rgb(255,0,150)"); g.addColorStop(0.5, "rgb(200,0,120)"); g.addColorStop(1, "rgb(0,0,0)"); x.fillStyle = g; x.beginPath(); x.arc(px(t.x), px(t.z), 26 * k, 0, 7); x.fill(); }
    x.globalCompositeOperation = "lighter"; for (const [sx, sz, r, a] of spots) { const g = x.createRadialGradient(px(sx), px(sz), 0, px(sx), px(sz), r * k); g.addColorStop(0, `rgba(0,255,0,${a})`); g.addColorStop(0.55, `rgba(0,255,0,${a * 0.6})`); g.addColorStop(1, "rgba(0,255,0,0)"); x.fillStyle = g; x.fillRect(px(sx) - r * k, px(sz) - r * k, r * 2 * k, r * 2 * k); }
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
  };
  // Stone arches and a paved deck, with low walls to keep you on it
  R.build = (W) => {
    const sp = W.space; for (const b of R.bridges) {
      const L = G.ruin.pile(U.round(b.z) + 9000), len = b.b - b.a, cx = (b.a + b.b) / 2, A = 0xa39a8e, B = 0xb7ada0, top = (x) => { const t = G.clamp((x - b.a) / len); return G.lerp(b.ya, b.yb, t) + 0.12 + U.sin(t * U.PI) * b.rise; }; b.top = top; const y0 = top(cx), n = U.round(len / 1.15);
      for (let i = 0; i < n; i++) { const x = b.a + ((i + 0.5) / n) * len, y = top(x), tilt = U.atan2(top(x + 0.5) - top(x - 0.5), 1); for (let k = 0; k < 4; k++) L.block(x - cx, y - y0 - 0.2, -WIDE + (k + 0.5) * (WIDE / 2), len / n - 0.03, 0.4, WIDE / 2 - 0.03, k % 2 ? A : B, { rz: tilt, rough: 0.03 }); for (const s of [-1, 1]) { L.block(x - cx, y - y0 - 0.75, s * (WIDE + 0.05), len / n - 0.02, 0.9, 0.75, A, { rz: tilt, rough: 0.05 }); if (i % 6 !== 5) L.block(x - cx, y - y0 + 0.36, s * (WIDE + 0.12), len / n - 0.04, 0.78, 0.5, B, { rz: tilt, rough: 0.06 }); else L.block(x - cx, y - y0 + 0.6, s * (WIDE + 0.12), 0.95, 1.25, 0.85, A, { rough: 0.06 }); } }
      const piers = U.max(2, U.round(len / 13)); for (let i = 1; i < piers; i++) { const x = b.a + (i / piers) * len, y = top(x) - y0, deep = W.ground(x, b.z) - y0; for (const k of [0, 1]) L.wall(x - cx, deep - 0.6, 0, 2 - k * 0.5, k ? y - 0.9 - deep + 0.6 : 2.6, WIDE * 2 + 1.4 - k, A, { bh: 0.8, bw: 1.5, holes: 0 }); sp.add(x, deep + y0 - 1, b.z, 2, y - 1 - deep + 0.6, WIDE * 2 + 1); }
      for (let i = 0; i < piers; i++) { const x0 = b.a + (i / piers) * len, w = len / piers, m = x0 + w / 2, y = top(m) - y0 - 1.1; for (let q = 0; q <= 10; q++) { const a = (q / 10) * U.PI, ax = m + U.cos(a) * (w / 2 - 0.8), ay = y - 3 + U.sin(a) * 2.7; if (ay + y0 > W.ground(ax, b.z) - 0.4) for (const s of [-1, 1]) L.block(ax - cx, ay, s * (WIDE + 0.12), 1.35, 0.7, 0.7, q % 2 ? A : B, { rz: a - U.PI / 2 + 1.5708, rough: 0.04 }); } }
      const m = G.ruin.mesh(L, W.scene, cx, y0, b.z); m.name = "bridge"; G.ruin.ivy([{ at: G.v3(-len * 0.28, top(b.a + len * 0.22) - y0 + 0.3, WIDE + 0.45), out: G.v3(0, 0, 1), wide: 3, long: 2.4 }, { at: G.v3(len * 0.2, top(b.a + len * 0.7) - y0 + 0.3, -WIDE - 0.45), out: G.v3(0, 0, -1), wide: 3, long: 2.6 }], m, 7);
      sp.add(cx, U.min(b.ya, b.yb) - 0.4, b.z, len, b.rise + 1.2, WIDE * 2, { top: (x) => top(x), bridge: true }); b.box = sp.boxes.at(-1); b.box.max.y = y0 + 0.4;
      const q = U.ceil(len / 3); for (let i = 0; i < q; i++) { const x = b.a + ((i + 0.5) / q) * len, y = top(x); for (const s of [-1, 1]) sp.add(x, y - 1.6, b.z + s * (WIDE + 0.12), len / q, 2.35, 0.5); }
    }
  };
})();
