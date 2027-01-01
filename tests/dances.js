// Every dance, both ways round, in front of several doors: no part of his legs, hips or hands goes into the ground, and he isn't left floating. Paste bot.js, then this, then: dances()
"use strict";
window.dances = () => {
  const P = G.player, U = Math, S = G.story, sp = G.world.space, R = P.rig, out = [], ok = (n, v, x = "") => out.push(`${v ? "ok" : "BAD"} ${n} ${x}`), draw = G.draw, roam = G.foes.roam, all = G.gifts.all, rifts = G.rifts.update, N = G.moves.dance.length; G.draw = () => {}; G.foes.roam = G.rifts.update = () => {}; G.gifts.all = true; bot.stop(); document.querySelector("#title").style.display = "none"; S.fresh(); S.wait = 1e9;
  const v = G.v3(), BODY = ["legL", "shinL", "footL", "legR", "shinR", "footR", "hips", "foreL", "handL"]; let m = null; R.root.traverse((o) => { if (o.isSkinnedMesh) m ||= o; }); const g = m.geometry.attributes, pts = []; for (let i = 0; i < g.position.count; i += 7) { let k = 0; for (let c = 1; c < 4; c++) if (g.skinWeight.getComponent(i, c) > g.skinWeight.getComponent(i, k)) k = c; const b = m.skeleton.bones[g.skinIndex.getComponent(i, k)], n = BODY.find((q) => R.j[q] === b); if (n) pts.push([i, n]); }
  const low = () => { let y = 99, who = ""; R.root.updateMatrixWorld(true); for (const [i, n] of pts) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); const h = v.y - U.max(P.pos.y, G.foes.floorAt(v.x, v.z, P.pos.y)); /* Over the edge of the step counts as level with him */ if (h < y) { y = h; who = n; } } return [y, who]; };
  try {
    const where = [0, 3, 10].map((i) => G.DOORS[i]); for (let n = 0; n < N * 2; n++) {
      const d = where[n % where.length]; P.act = null; G.temple.out(d); G.foes.clear(); for (let i = 0; i < 25; i++) G.frame(1 / 60); if (!P.dance(n)) { ok(`dance ${n + 1} starts`, false, P.act?.kind); continue; }
      let f = 0, worst = [9, ""], t = 0, near = 0, seen = 0, hop = 0, was = null, peak = 0; while (P.act?.clip.dance && f++ < 700) { G.frame(1 / 60); const y = R.raised; /* What keeps him up has to come and go smoothly */ if (was !== null && f > 12) hop = U.max(hop, U.abs(y - was)); was = y; if (f % 5) continue; const q = low(); seen++; if (q[0] < 0.05) near++; peak = U.max(peak, q[0]); if (q[0] < worst[0]) { worst = q; t = f / 60 / G.BEAT; } }
      ok(`dance ${(n % N) + 1}${n >= N ? ", mirrored" : ""}, at the ${d.name}`, worst[0] > -0.035 && near / seen > 0.3 && hop < 0.12, `${(worst[0] * 100).toFixed(1)} cm, ${worst[1]} at beat ${t.toFixed(1)}; on the ground ${U.round((near / seen) * 100)}%, highest ${peak.toFixed(2)} m, quickest lift ${hop.toFixed(2)}`);
      for (let i = 0; i < 40; i++) G.frame(1 / 60); if (n === N - 1) { const q = low()[0]; ok("and he stands as he did before", q > -0.04 && q < 0.03, q.toFixed(3)); }
    }
  } catch (e) { out.push("BAD stopped " + e.stack); }
  G.draw = draw; G.foes.roam = roam; G.rifts.update = rifts; G.gifts.all = all; G.toTitle(); return out;
};
