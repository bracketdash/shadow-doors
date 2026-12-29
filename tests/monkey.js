// Mashes random buttons and watches for things that should never happen. Paste after bot.js, then: monkey(60) for a minute on the island, monkey(60, "meadow") inside a door, monkey(60, 0, 7) for another run of luck.  Add { foes: 1, rage: 1 } last for shades and full storms.
"use strict";
window.monkey = (secs = 60, door = 0, seed = 1, o = {}) => {
  const P = G.player, U = Math, bad = {}, note = (k, x = "") => { (bad[k] ||= { n: 0, first: `${t.toFixed(1)}s ${P.state}/${P.act?.name || P.act?.kind || "-"}/${P.ride?.kind || "-"} at ${P.pos.toArray().map((v) => v.toFixed(1))} ${x}` }).n++; };
  let t = 0, s = seed * 7919; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647), keys = ["x", "x", "x", "x", "y", "y", "b", "a", "l3", "l3", "rt", "lb", "r3"], down = {};
  document.querySelector("#title").style.display = "none"; if (G.mode === "dying" || G.mode === "over") { G.story.retry(); document.querySelector("#gameover").style.display = "none"; } if (door) { if (G.mode !== "play") G.story.fresh(); G.temple.enter([...G.DOORS, G.LAST].find((d) => d.id === door)); bot.run(1); } else if (!o.stay) { G.story.fresh(); bot.run(2); }
  const err = []; const onerr = (e) => err.push(e.message); addEventListener("error", onerr); let still = 0, last = P.pos.clone(), dir = 0, lastAct = null, actT = 0, airT = 0, top = 0, hurtT = 0;
  for (let i = 0; i < secs * 60; i++) { t = i / 60;
    if (i % 25 === 0) { dir = rnd() * 6.28; const m = rnd() < 0.15 ? 0 : 1; bot.pad.axes[0] = U.cos(dir) * m; bot.pad.axes[1] = U.sin(dir) * m; bot.pad.axes[2] = rnd() < 0.3 ? rnd() * 2 - 1 : 0; }
    for (const k in down) if (--down[k] < 0) { bot.set(k, 0); delete down[k]; } if (rnd() < (o.rate || 0.14)) { const k = keys[U.floor(rnd() * keys.length)]; bot.set(k, 1); down[k] = 2 + U.floor(rnd() * (rnd() < 0.2 ? 30 : 6)); }
    if (o.foes && i % 240 === 0 && G.space.enemies.length < 6) { const kinds = Object.keys(G.foes.KIND).filter((k) => k !== "boss"), a = rnd() * 6.28, x = P.pos.x + U.cos(a) * 5, z = P.pos.z + U.sin(a) * 5; const y = G.foes.floorAt(x, z, P.pos.y + 1); if (U.abs(y - P.pos.y) < 3) G.foes.spawn(kinds[U.floor(rnd() * kinds.length)], G.v3(x, y, z), { aware: true }); }
    if (!o.mortal) P.hp = U.max(P.hp, 40); if (o.rage && i % 900 === 0) P.heat = 100;
    try { G.frame(1 / 60); if (i % 6 === 0) G.hud.update(0.1); if (i % 60 === 0) G.draw(); } catch (e) { note("threw " + e.message, (e.stack || "").split("\n")[1]); if (bad["threw " + e.message].n > 5) break; }
    if (G.mode !== "play") { note("mode " + G.mode); if (G.mode === "menu") { bot.tap("menu"); bot.run(0.1); } if (G.mode === "dying" || G.mode === "over") break; }
    for (const v of [...P.pos.toArray(), ...P.vel.toArray(), P.yaw, P.rush, P.top || 0, P.hp, P.heat, G.cam.yaw, G.camera.position.x, G.camera.position.y]) if (!U.abs(v + 1)) { if (v !== -1) note("NaN"); }
    let nan = false; for (const v of P.rig.now) if (v !== v) nan = true; if (nan) note("NaN pose");
    const sp = G.space, inside = [...sp.near(P.pos.x, P.pos.z, 0.05)].find((b) => b.solid && !b.moves && P.pos.x > b.min.x + 0.12 && P.pos.x < b.max.x - 0.12 && P.pos.z > b.min.z + 0.12 && P.pos.z < b.max.z - 0.12 && P.pos.y + 0.7 < G.topAt(b, P.pos.x, P.pos.z) && P.pos.y + 1 > b.min.y); if (inside && !P.ride && P.state !== "dead") note("inside a wall");
    if (sp.outside && P.pos.y < G.world.ground(P.pos.x, P.pos.z) - 0.4 && !P.ride) note("under the ground", (G.world.ground(P.pos.x, P.pos.z) - P.pos.y).toFixed(2));
    if (P.act && P.act === lastAct) { actT += 1 / 60; if (actT > (P.act.clip?.dur || 1) * 2 + 1.5 && P.act.name !== "slam") note("stuck in a move"); } else { actT = 0; lastAct = P.act; }
    if (!P.grounded && !P.ride && P.state === "air") { airT += 1 / 60; if (airT > 9) note("in the air too long"); } else airT = 0;
    if (last.distanceTo(P.pos) > 6 && !["warp"].includes(P.state)) note("jumped " + (last.distanceTo(P.pos) > 30 ? "far" : "some"), last.distanceTo(P.pos).toFixed(1)); last.copy(P.pos);
    const v = U.hypot(P.vel.x, P.vel.z); if (v > top) top = v; if (v > 62) note("too fast", v.toFixed(0));
    if (P.rig.lift > 0.02 && !P.ride && P.grounded) { hurtT++; if (hurtT > 20) note("floating after a hang"); } else hurtT = 0;
    for (const e of sp.enemies) { if (e.gone) note("gone but listed"); if (!(e.pos.y > -200)) note("shade lost", e.kind); if (e.hp <= 0 && !e.boss && !e.gone) note("dead but standing", e.kind); const w = [...sp.near(e.pos.x, e.pos.z, 0.05)].find((b) => b.solid && !b.moves && e.pos.x > b.min.x + 0.15 && e.pos.x < b.max.x - 0.15 && e.pos.z > b.min.z + 0.15 && e.pos.z < b.max.z - 0.15 && e.pos.y + 0.7 < G.topAt(b, e.pos.x, e.pos.z) && e.pos.y + 1 > b.min.y); if (w) note("shade inside a wall", e.kind); }
  }
  if (top < 5) note("never moved, so nothing was tested (reload the page first)");
  for (const k of keys) bot.set(k, 0); bot.stop(); bot.pad.axes[2] = 0; removeEventListener("error", onerr); return { t: t.toFixed(0), top: top.toFixed(0), actors: G.actors.children.length, foes: G.space.enemies.length, err: err.slice(0, 3), bad };
};
