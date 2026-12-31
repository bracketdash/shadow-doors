// The second set of combos: when each one happens, and what the bigger ones do. player.js asks pick() before anything else, and calls begin() once the move is going.
"use strict";
(() => {
  const T = THREE, P = G.player, F = G.fx, I = G.input, U = Math, X = (G.arts = {}), can = (id) => G.combos.can(id);
  X.RANGE = { touchdown: 5.5, hammer: 6.5, heel: 5, lunge: 9.5, sidestep: 7, skim: 11, aftershock: 5, throw: 16, hawk: 16, bolt: 12, echo: 14 };
  X.STILL = new Set(["aftershock", "bolt", "echo", "throw"]); // He stays where he is for these
  X.OPEN = new Set(["touchdown", "hammer", "lunge", "sidestep"]); // A combo goes on from these
  const near = (r, high) => P.aimFor(r, high);
  X.pick = (kind) => {
    const a = P.act, air = !P.grounded, since = 0.9 - (P.rollT || 0);
    if (kind === "light") {
      if (P.counter > 0 && can("counter")) return null;
      if (air) {
        if (P.glide) { if (can("skim") && P.above() < 5 && near(X.RANGE.skim, 5)) return "skim"; const e = can("hawk") && near(X.RANGE.hawk, 6); return e && U.abs(e.pos.y - P.pos.y) < 9 ? "hawk" : null; }
        if (P.jumped === 1 && P.upT < 0.2 && !P.airHits && !a && can("heel") && near(4.4, 3)) return "heel";
        if (P.dashed && since < 0.5 && can("skim") && near(X.RANGE.skim, 5)) return "skim";
        return null;
      }
      if (near(6)?.state === "daze") return null;
      if (a?.kind === "slamEnd") return can("aftershock") ? "aftershock" : null;
      if (a?.kind === "attack" && (a.name === "spin" || a.name === "whirl") && can("hammer")) return near(X.RANGE.hammer) ? "hammer" : null;
      if (since < 0.55 && P.way === "back" && can("lunge") && near(X.RANGE.lunge)) return "lunge";
      if (since < 0.55 && P.way === "side" && can("sidestep") && near(X.RANGE.sidestep)) return "sidestep";
      if (P.landT < 0.26 && P.leapt > 0.5 && !P.combo && can("touchdown") && near(X.RANGE.touchdown)) return "touchdown";
    } else if (kind === "hold") {
      if (P.echoT > 0 && can("echo") && near(X.RANGE.echo)) return "echo"; if (air) return null;
      if (P.rollT > 0 && P.way === "back" && can("throw") && near(X.RANGE.throw)) return "throw";
      if (P.rage > 0 && can("bolt") && P.rollT <= 0 && P.fastT <= 0 && P.combo < 3 && near(X.RANGE.bolt)) return "bolt";
    }
    return null;
  };

  const might = (n, k = 1) => n * k * G.power(P.lv) * (P.rage > 0 ? 1.3 : 1), mid = (e) => G.v3(e.pos.x, e.pos.y + e.h * 0.55, e.pos.z), away = (e, p) => { const d = G.v3(e.pos.x - p.x, 0, e.pos.z - p.z); if (d.lengthSq() < 0.01) d.z = 1; return d.normalize(); };
  const round = (p, r, high = 5) => G.space.enemies.filter((e) => !e.gone && !e.talk && G.flat(e.pos, p) < r + e.r && U.abs(e.pos.y - p.y) < high).sort((a, b) => G.flat(a.pos, p) - G.flat(b.pos, p));
  const hit = (e, dmg, d, o) => { const h = G.foes.hit(e, { dmg, from: "back", dir: d, knock: 5, lift: 3, heavy: true, air: false, ...o }); if (h && h !== "block") { P.chain++; P.chainT = 2.8; P.warm(1.5); } return h; };
  // Things that happen a little later, even if he's moved on. They go when the place does
  const after = (life, f) => { let t = 0; const m = new T.Group(); F.add(m, life, (k, dt) => { const was = t; t += dt; f(t, was, m); }); };

  // The staff, let go of. It goes out as far as it can, through whoever's there, and back to his hand
  let flyer = null; const staff = P.rig.weapon; X.home = () => { staff.visible = true; };
  X.fling = (f, k) => {
    flyer ||= (() => { const s = staff.clone(true), g = new T.Group(); s.position.set(0, 0, 0); s.quaternion.identity(); s.rotation.z = U.PI / 2; s.visible = true; g.add(s); return g; })(); const at = P.pos.clone(), eye = P.mid(), LIFE = 0.42, wall = G.cast(eye, eye.clone().addScaledVector(f, 14)), LONG = wall ? U.max(2, 14 * wall.t - 0.6) : 14, got = [new Set(), new Set()], p = G.v3(); let t = 0, home = false; staff.visible = false; G.audio.play("whoosh");
    F.add(flyer, LIFE + 0.2, (_, dt) => {
      if (home) { flyer.visible = false; return; } t += dt; const u = U.min(1, t / LIFE), back = u > 0.5 ? 1 : 0, l = U.sin(u * U.PI) * LONG, from = back ? P.mid() : eye; p.copy(from).addScaledVector(f, l + 0.6); if (back) p.lerp(eye.clone().addScaledVector(f, l + 0.6), 1 - (u - 0.5) * 2); if (G.space.outside) p.y = U.max(p.y, G.world.ground(p.x, p.z) + 0.6);
      flyer.position.copy(p); flyer.rotation.y += dt * 38; F.puff(p, { n: 3, color: [0x4fe8ff, 0xffffff], speed: 1.5, size: 0.36, life: 0.25 }); if (u >= 1 || staff.visible) flyer.visible = false; else flyer.visible = true;
      for (const e of round(p, 1.5, 2.4)) if (!got[back].has(e)) { got[back].add(e); const d = back ? f.clone().negate() : f.clone(); hit(e, might(13, k), d, { knock: back ? 7 : 4, lift: back ? 4 : 1, from: "side" }); F.burst(mid(e), 0x8ff5ff, 1.6, d); G.audio.play("smack", e.pos, P.chain); G.stop = U.max(G.stop, 0.03); }
      for (const q of [...G.space.targets]) if (q.onStaff && q.pos.distanceTo(p) < 1.6) q.onStaff();
      if (u >= 1) { home = true; X.home(); G.audio.play("dodge"); I.rumble(0.3, 0.5, 80); }
    });
  };
  // Lightning on everyone in reach, one after another
  const strike = (p, dmg, e) => { const top = G.v3(p.x + G.rand(-3, 3), p.y + 15, p.z + G.rand(-3, 3)); for (let i = 0; i < 2; i++) F.arc(top, p, i ? 0xffffff : 0xffe08a, 0.2); F.ring(G.v3(p.x, p.y + 0.15, p.z), 2.2, 0xffd257, 0.3, true); F.puff(p, { n: 12, color: [0xffe08a, 0xffffff], speed: 6, up: 2, size: 0.24, life: 0.35 }); G.audio.play("crack", p); if (e) hit(e, dmg, away(e, P.pos), { lift: 6 }); };
  X.bolts = (r, dmg, n = 8) => { const l = round(P.pos, r, 7).slice(0, n); F.shake = U.max(F.shake, 0.5); l.forEach((e, i) => after(0.12 + i * 0.07, (t, was) => { const at = 0.02 + i * 0.07; if (was < at && t >= at && !e.gone) strike(e.pos.clone(), dmg, e); })); return l.length; };
  // Copies of him that each take one
  X.shadows = (r, dmg) => { const l = round(P.pos, r, 3).slice(0, 8); l.forEach((e, i) => after(0.2 + i * 0.08, (t, was) => { const at = 0.06 + i * 0.08; if (was >= at || t < at || e.gone) return; const d = away(e, P.pos), s = i % 2 ? 1 : -1, q = e.pos.clone().add(G.v3(d.z * s, 0, -d.x * s).multiplyScalar(e.r + 1)); P.ghostAt(q, U.atan2(-(e.pos.x - q.x), -(e.pos.z - q.z)), 0x7ff7ff); F.slash(mid(e), d, 0xbffcff, 3.4); F.burst(mid(e), 0x8ff5ff, 1.8, d); hit(e, dmg, d, { from: "side" }); G.audio.play("crack", e.pos); })); return l.length; };
  // The end of a slam held all the way
  X.skybreak = (p, r, dmg) => { G.combos.did("skybreaker"); const n = 7, a0 = G.rand(6.28); for (let i = 0; i < n; i++) after(0.1 + i * 0.05, (t, was) => { const at = 0.04 + i * 0.05; if (was < at && t >= at) { const a = a0 + (i / n) * 6.28, q = G.v3(p.x + U.cos(a) * r * 0.8, p.y, p.z + U.sin(a) * r * 0.8); q.y = G.foes.floorAt(q.x, q.z, p.y + 2); if (q.y > p.y - 6) strike(q, 0); } }); after(0.3, (t, was) => { if (was < 0.2 && t >= 0.2) { F.ring(G.v3(p.x, p.y + 0.2, p.z), r * 1.5, 0xffe2a0, 0.5, true); for (const e of round(p, r * 1.5, 4)) hit(e, dmg, away(e, p), { lift: 8 }); G.audio.play("boom"); } }); };

  X.begin = (k, a, f) => {
    if (k === "aftershock") { P.safe = U.max(P.safe, 0.3); a.onHit = () => after(0.3, (t, was) => { if (was < 0.14 && t >= 0.14) { F.ring(G.v3(P.pos.x, P.pos.y + 0.15, P.pos.z), 8, 0xffd257, 0.4, true); for (const e of round(P.pos, 8, 3)) if (G.flat(e.pos, P.pos) > 4) hit(e, might(10), away(e, P.pos), { lift: 6 }); } }); }
    else if (k === "throw") a.onHit = () => X.fling(f, a.force);
    else if (k === "bolt") { P.safe = U.max(P.safe, 0.75); a.onHit = () => X.bolts(X.RANGE.bolt, might(20)); }
    else if (k === "echo") { P.safe = U.max(P.safe, 0.9); P.echoT = 0; a.onHit = () => X.shadows(X.RANGE.echo, might(24)); }
    else if (k === "hawk") { P.safe = U.max(P.safe, 0.4); G.drama.rushed(0.8); }
    else if (k === "skim") { P.safe = U.max(P.safe, 0.3); P.rollT = 0; }
  };
})();
