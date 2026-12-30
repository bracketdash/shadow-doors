// The six monsters that keep to one land each. Paste into the console, then: await locals() checks where they turn up and that every one of their moves
// starts, lands and ends. locals.film("magma", "spew", 0.55) stops one of them partway through a move, to look at it.
"use strict";
(() => {
  const U = Math, P = G.player, E = G.foes, out = [], ok = (n, v, x = "") => out.push(`${v ? "ok  " : "FAIL"} ${n}${x !== "" ? " (" + x + ")" : ""}`);
  const run = (secs, f) => { const n = U.round(secs * 60); for (let i = 0; i < n; i++) { G.frame(1 / 60); if (f?.(i / 60)) return i / 60; } return -1; };
  const place = (id) => { const r = G.REGIONS.find((q) => q.id === id); for (let i = 0; i < 900; i++) { const a = i * 2.4, l = 20 + i * 0.25, x = r.x + U.cos(a) * l, z = r.z + U.sin(a) * l, s = G.world.slope(x, z), y = G.world.ground(x, z); if (y > 2.5 && U.hypot(s.x, s.z) < 0.1 + i * 0.0004 && !G.space.near(x, z, 6).some((b) => b.solid && x > b.min.x - 6 && x < b.max.x + 6 && z > b.min.z - 6 && z < b.max.z + 6) && [...G.DOORS, ...G.RUINS, ...G.SITES].every((d) => G.flat(d, { x, z }) > 45)) return { x, z }; } return { x: r.x, z: r.z }; };
  const alone = () => { for (const e of G.space.enemies.slice()) E.remove(e); G.shots.length && G.shots.splice(0).forEach((s) => G.actors.remove(s.m)); };
  const scene = (id, kind, d) => { E.roam = () => {}; G.drama.reset(Object.fromEntries(Object.keys(E.KIND).map((k) => [k, 1]))); const q = place(id); P.put(q.x, G.space.top(q.x, q.z), q.z); alone(); P.act = null; P.vel.set(0, 0, 0); P.hp = P.max; P.safe = 0; const x = q.x, z = q.z - d, e = E.spawn(kind, G.v3(x, G.space.top(x, z), z), { aware: true, quiet: true, gild: false }); e.wait = 99; return e; };
  window.locals = async (moves = true) => {
    out.length = 0; const roam = E.roam; if (G.mode !== "play") G.story.fresh(); G.story.wait = 999; const L = E.LOCAL, mine = Object.values(L), land = Object.fromEntries(Object.entries(L).map(([a, b]) => [b, a]));
    ok("six lands, six monsters", mine.length === 6 && G.REGIONS.every((r) => L[r.id]));
    for (const r of G.REGIONS) ok(`${r.id}: its own in most packs, nobody else's`, r.packs.filter((p) => p.includes(L[r.id])).length >= 4 && !r.packs.flat().some((k) => land[k] && land[k] !== r.id));
    const DOOR = { glass: "glass", cap: "caps", bone: "dunes", petal: "bloom", ash: "ash", frost: "ice" }; for (const d of [...G.DOORS, G.LAST]) { const all = d.rooms.flat(2).filter((k) => land[k]); ok(`${d.name}: ${DOOR[d.id] ? "its land's own" : "none of them"}`, DOOR[d.id] ? all.length > 3 && all.every((k) => land[k] === DOOR[d.id]) : !all.length, all.length); }
    if (moves) for (const kind of mine) {
      const id = land[kind], k = E.KIND[kind]; const all = [...k.moves, ...(kind === "prism" ? ["swipe"] : [])];
      for (const m of all) { const far = ["lob", "spew", "fan", "roots", "burrow", "skewer", "squash", "flop"].includes(m), e = scene(id, kind, far ? 5 : 1.9); run(0.2); e.wait = 99; const hp = P.hp; E.begin(e, m); let hurt = false, bad = ""; const t = run(5, () => { P.vel.set(0, 0, 0); e.wait = 99; if (P.hp < hp) hurt = true; P.hp = P.max; if (!isFinite(e.pos.x + e.pos.y)) bad = "lost"; return !e.act && hurt; }); ok(`${kind}: ${m} reaches you if you stand still`, hurt && !bad, bad || t.toFixed(1)); run(1, () => { P.hp = P.max; }); ok(`${kind}: ${m} is over, and it can be hit again`, !e.act && !e.safe && !(e.deep > 0.05)); }
      await new Promise((r) => setTimeout(r, 0));
    }
    alone(); run(6, () => { P.hp = P.max; }); ok("nothing left lying about", !E.lying.some((m) => m.parent), E.lying.filter((m) => m.parent).length); E.roam = roam; return out;
  };
  // Stops partway through moves and shows them side by side: locals.film([["magma", "spew", 0.55], ["husk", "burrow", 0.4], ...]). side: which way the camera looks from
  locals.film = (list, cols = 3, side = 1.1, dist = 5) => {
    document.querySelector("#title").style.display = "none"; if (G.mode !== "play") G.story.fresh(); G.story.wait = 999; const g = document.querySelector("#game"), w = U.floor(1000 / cols), h = U.round((w * g.height) / g.width), cv = document.createElement("canvas"); cv.width = w * cols; cv.height = h * U.ceil(list.length / cols); cv.style.cssText = "position:fixed;left:0;top:0;z-index:9999"; const c = cv.getContext("2d"), cam = G.camera;
    list.forEach(([kind, m, u, d = dist, s = side, more = 0], i) => { const e = scene(E.KIND[kind].land, kind, d); G.world.time = 0.4; run(0.3); if (m) { E.begin(e, m); run(5, () => { P.safe = 1; return e.act ? e.act.t / e.act.clip.dur >= u : true; }); run(more, () => { P.safe = 1; }); } G.world.time = 0.4; const p = e.pos.clone().lerp(P.pos, 0.4), a = U.atan2(P.pos.z - e.pos.z, P.pos.x - e.pos.x) + s, l = 3.6 + d * 0.6, x = p.x + U.cos(a) * l, z = p.z + U.sin(a) * l; cam.fov = 50; cam.updateProjectionMatrix(); cam.position.set(x, U.max(p.y + 1.7, G.world.ground(x, z) + 0.8), z); cam.lookAt(p.x, p.y + 1, p.z); cam.updateMatrixWorld(); G.world.update(0.001, cam, P.pos); G.draw(); c.drawImage(g, (i % cols) * w, U.floor(i / cols) * h, w, h); });
    document.body.append(cv); G.frame = () => {}; G.draw = () => {}; return cv.height;
  };
})();
