// The shape of the northern half of the island from above, lit from one side, with what stands on it. Paste into the console, then: relief()
"use strict";
window.relief = () => {
  const n = 760, c = document.createElement("canvas"), x = c.getContext("2d"), W = G.world, im = x.createImageData(n, n); c.id = "scape"; c.width = c.height = n; c.style.cssText = "position:fixed;left:0;top:0;z-index:9999"; let top = 0, steep = 0, land = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i / n - 0.5) * 2304, Z = (j / n) * 1152 - 1152, h = W.ground(X, Z), o = (j * n + i) * 4, s = W.slope(X, Z), v = h < 0 ? 0 : 70 + h * 0.75 + (s.x + s.z) * 55; if (h > 0) { land++; if (Math.hypot(s.x, s.z) > 1.5) steep++; } top = Math.max(top, h); im.data[o] = h < 0 ? 20 : v; im.data[o + 1] = h < 0 ? 60 : v; im.data[o + 2] = h < 0 ? 120 : v; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); x.font = "11px sans-serif"; const at = (q) => [(q.x / 2304 + 0.5) * n, ((q.z + 1152) / 1152) * n], m = (q, t, k = "red") => { const [a, b] = at(q); x.fillStyle = k; x.fillRect(a - 2, b - 2, 4, 4); x.fillText(t, a + 4, b); };
  for (const l of G.roads.lines) { x.strokeStyle = "#e0a040"; x.beginPath(); l.pts.forEach((p, i) => x[i ? "lineTo" : "moveTo"](...at(p))); x.stroke(); } for (const d of G.DOORS) m(d, d.id); for (const s of G.SITES) m(s, s.kind); for (const r of G.REGIONS) m(r.spot, "climb"); for (const s of G.courses.chests) m(s, "", "cyan"); for (const s of G.rifts.list) m(s, "", "violet"); document.body.append(c); return [top.toFixed(0), (steep / land).toFixed(3)];
};
