// Packs that were already out there: they walk the land in no hurry, a long way off, and haven't seen you. Spot one from the air, fold the glider, and drop on it.
"use strict";
(() => {
  const E = G.foes, P = G.player, U = Math, F = G.fx, herds = (E.herds = []), MOST = G.phone ? 2 : 4, FAR = (E.FAR = G.phone ? 170 : 240), HIGH = 7;
  const sealed = () => G.DOORS.filter((d) => d.state === "sealed").length, W = () => G.world, top = (x, z) => W().space.top(x, z), alive = (h) => h.list.filter((e) => !e.gone);
  // Open, dry, fairly level ground, away from anyone's home and from the doors, which have shades of their own
  const good = (x, z) => { const y = W().ground(x, z); if (y < 1.2 || U.hypot(x, z) > W().SIZE * 0.5 || U.abs(top(x, z) - y) > 0.6) return false; for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (U.abs(W().ground(x + a, z + b) - y) > 2) return false; const p = { x, z }; return !G.towns.at(p, 75) && !G.DOORS.some((d) => G.flat(d, p) < 55) && !G.RUINS.some((v) => G.flat(v, p) < 40) && !G.rifts.list.some((r) => G.flat(r, p) < 25) && G.flat(G.LAST, p) > 80; };
  const clear = (a, b) => { const n = U.ceil(G.flat(a, b) / 5); for (let i = 1; i <= n; i++) if (!good(G.lerp(a.x, b.x, i / n), G.lerp(a.z, b.z, i / n))) return false; return true; };
  const next = (h) => { const lost = !good(h.x, h.z); /* Somewhere they wouldn't have picked, after a chase: any way out will do */ h.to = null; h.rest = G.rand(3, 8); for (let i = 0; i < 6; i++) { const a = G.rand(6.28), l = G.rand(20, 55), q = { x: h.x + U.cos(a) * l, z: h.z + U.sin(a) * l }; if (lost ? good(q.x, q.z) : clear(h, q)) { h.to = q; return; } } };
  const make = (E.herd = (x, z, kinds) => {
    const h = { x, z, to: null, rest: G.rand(0, 3), late: 0, list: [] }, n = sealed(), own = G.regionAt(x, z)?.packs || E.PACKS, pack = kinds || [...G.pick(own), "shade", ...(n > 2 ? ["imp"] : []), ...(n > 6 ? ["hound"] : [])];
    pack.forEach((k, i) => { const a = i * 2.4, r = i ? 1.2 + U.sqrt(i) * 1.5 : 0, p = G.v3(x + U.cos(a) * r, 0, z + U.sin(a) * r); p.y = top(p.x, p.z); const e = E.spawn(k, p, { camp: "herd", quiet: true }); e.herd = h; e.off = { x: U.cos(a) * r, z: U.sin(a) * r }; h.list.push(e); }); herds.push(h); return h;
  });
  // Come in far off, and not where you'd see them appear: behind you, or a long way ahead
  let wait = 0; const add = () => { for (let i = 0; i < 8; i++) { const a = G.rand(6.28), l = G.rand(FAR * 0.5, FAR * 0.85), x = P.pos.x + U.cos(a) * l, z = P.pos.z + U.sin(a) * l, ahead = U.abs(G.wrap(U.atan2(-(x - P.pos.x), -(z - P.pos.z)) - G.cam.yaw)) < 0.9; if (ahead && l < FAR * 0.65) continue; if (W().gloomAt(x, z) > 0.16 && !herds.some((h) => G.flat(h, { x, z }) < 60) && good(x, z)) { make(x, z); return true; } } return false; };
  E.graze = (dt) => {
    for (let i = herds.length - 1; i >= 0; i--) {
      const h = herds[i], l = alive(h); if (!l.length) { herds.splice(i, 1); wait = U.max(wait, G.rand(15, 30)); continue; }
      if (G.flat(h, P.pos) > FAR + 15 && l.every((e) => G.flat(e.pos, P.pos) > FAR)) { for (const e of l) E.remove(e); herds.splice(i, 1); wait = U.min(wait, 1); continue; }
      if (l.some((e) => e.aware)) { h.x = l[0].pos.x; h.z = l[0].pos.z; h.to = null; h.rest = 2; continue; }
      if (h.rest > 0) { if ((h.rest -= dt) <= 0 && !h.to) next(h); } else if (h.to) { const d = G.flat(h, h.to), slow = l.some((e) => G.flat(e.pos, h) > 9); if (slow) { if ((h.late += dt) > 6) { h.late = 0; h.x = l[0].pos.x; h.z = l[0].pos.z; next(h); } } else if (d < 0.5) next(h); else { h.late = 0; const s = U.min(d, 2 * dt) / d; h.x += (h.to.x - h.x) * s; h.z += (h.to.z - h.z) * s; } } else next(h);
      // A thread of shadow over them, seen from a long way off
      const d = G.flat(h, P.pos); if (d > 24 && U.random() < dt * 5) F.puff(G.v3(h.x + G.rand(-1.5, 1.5), top(h.x, h.z) + 1.5, h.z + G.rand(-1.5, 1.5)), { n: 1, color: 0x2c1450, dark: 0.8, speed: 0.3, up: 5, drag: 0.4, size: 1.5, life: 2.6 });
    }
    if ((wait -= dt) > 0 || !G.space.outside || G.story.final === "open" || herds.length >= MOST) return; wait = add() ? 2.5 : 1.5;
  };
  // Where one of a pack walks while nobody's about
  E.walk = (e) => { const h = e.herd, x = h.x + e.off.x, z = h.z + e.off.z, d = U.hypot(x - e.pos.x, z - e.pos.z); if (d < 0.6 && !h.to) return null; return d < 0.35 ? null : { x, z, speed: G.clamp(1 + d * 0.8, 1.2, 4.5) }; };

  // ---- From above ----
  P.above = () => (P.grounded || !G.space.outside ? 0 : P.pos.y - G.foes.floorAt(P.pos.x, P.pos.z, P.pos.y));
  // The one a slam from here would come down on: under him or ahead, no further off than a bit more than he is high
  P.prey = () => { if (P.above() < HIGH || !G.gifts.has("slam")) return null; const push = U.hypot(G.input.move.x, G.input.move.y) > 0.3, w = push ? P.want : P.yaw; let best = null, bd = 1e9; for (const e of G.space.enemies) { const d = G.flat(e.pos, P.pos), dy = P.pos.y - e.pos.y; if (e.gone || e.talk || e.safe || dy < 5 || d > U.min(56, 3 + dy * 1.25)) continue; const off = U.abs(G.wrap(U.atan2(-(e.pos.x - P.pos.x), -(e.pos.z - P.pos.z)) - w)); if (off > 1.3 && d > 5) continue; const s = d + off * 8; if (s < bd && !G.cast(P.mid(), G.v3(e.pos.x, e.pos.y + 0.8, e.pos.z))) { bd = s; best = e; } } return best; };
  // Packs he can see from up there, for the marks on the screen
  let seen = [], look = 0; E.spotted = (dt) => { if (!G.space.outside || P.above() < HIGH) { look = 0; P.quarry = null; return (seen = []); } if ((look -= dt) <= 0) { look = 0.25; seen = herds.filter((h) => { const l = alive(h); return l.length && !l.some((e) => e.aware) && !G.cast(P.mid(), G.v3(l[0].pos.x, l[0].pos.y + 1.6, l[0].pos.z)); }); P.quarry = P.prey(); } if (P.quarry?.gone) P.quarry = null; return seen; };
})();
