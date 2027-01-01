// How hard the trials are: players of different skill take each one a few times, at the level they might be by then. node tests/lab/trials.js [--tries=6]
"use strict";
const L = require("./lab"), a = L.args(), IDS = ["lights", "race", "untouched", "circle", "above"];
(async () => {
  const s = await L.serve(), b = await L.browser(), t0 = Date.now(), rows = [];
  await L.pool(IDS.map((id) => async () => {
    const p = await L.game(b, s.url, { still: true, seed: 3, size: { width: 640, height: 360 } }); await p.load("bot");
    rows.push(await p.evaluate(async ({ id, tries }) => {
      G.draw = () => {}; document.querySelector("#title").style.display = "none"; const P = G.player, TR = G.trials, q = TR.list.find((v) => v.id === id), res = { id }; const base = G.story.data();
      for (const skill of id === "race" || id === "lights" || id === "above" ? [0.7] : [0.3, 0.6, 0.9]) { let won = 0, secs = 0; const why = {}, place = G.hud.place; G.hud.place = (n) => { why[n] = (why[n] || 0) + 1; }; for (let n = 0; n < tries; n++) {
        const d = structuredClone(base); d.lv = 6; d.exp = 0; G.story.restore(d); G.gifts.all = true; G.gifts.got = {}; G.foes.roam = () => {}; G.foes.clear(); P.put(q.pos.x + 1.5, q.pos.y + 0.1, q.pos.z + 1.5); G.frame(1 / 60); TR.begin(q); let t = 0, stuck = 0, last = P.pos.clone(), side = 0;
        while (TR.on && t++ < 75 * 60) { const m = TR.marks()[0] && [...TR.marks()].sort((x, y) => x.distanceTo(P.pos) - y.distanceTo(P.pos))[0]; for (const k of ["a", "b", "x", "y", "l3"]) bot.set(k, 0);
          if (id === "untouched" || id === "circle") { if (id === "circle" && G.flat(P.pos, q.pos) > 4.6) bot.head(q.pos.x, q.pos.z); else if (G.space.enemies.some((e) => !e.gone)) bot.fight(skill); else bot.stop(); }
          else if (m) { const dd = G.flat(m, P.pos); if (t % 20 === 0) { stuck = P.pos.distanceTo(last) < 1 ? stuck + 1 : 0; last = P.pos.clone(); side = stuck ? (t / 20) % 2 ? 7 : -7 : 0; }
            if (id === "above") { if (dd > 1.2) bot.head(m.x, m.z); else bot.stop(); /* Put up on the second step, as if he'd walked up */ if (P.grounded && P.pos.y < q.pos.y + 1 && t % 240 === 1) { const w = Math.atan2(m.z - q.c.z, m.x - q.c.x), k = 8.4 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))); P.put(q.c.x + Math.cos(w) * k * 0.86, q.pos.y + 5.2, q.c.z + Math.sin(w) * k * 0.86); P.yaw = Math.atan2(-(m.x - P.pos.x), -(m.z - P.pos.z)); } if (P.pos.y > q.pos.y + 3 && P.grounded && t % 30 < 12) bot.set("y", 1); if (!P.grounded && P.jumped === 1 && P.vel.y < 1) bot.set("y", 1); if (!P.grounded && P.jumped >= 2 && P.vel.y < 1.5 && dd < 2.4) bot.set("a", 1); }
            else { bot.head(m.x + side, m.z + side); if (t % 40 === 5 && dd > 14) bot.set("l3", 1); if (stuck || (m.y - P.pos.y > 2 && dd < 5)) bot.set("y", t % 24 < 14 ? 1 : 0); if (id === "lights" && dd < 3.4) bot.set("x", t % 10 < 4 ? 1 : 0); } }
          P.hp = id === "circle" ? P.hp : P.hp; G.frame(1 / 60); }
        if (q.won) { won++; secs += t / 60; } if (G.mode !== "play") why.beaten = (why.beaten || 0) + 1; } G.hud.place = place; delete why[q.name]; res[skill] = `${won} of ${tries}${won ? `, ${(secs / won).toFixed(0)}s` : ""} ${JSON.stringify(why)}`; } return res; }, { id, tries: +a.tries || 6 }));
    if (p.errors.length) console.log(id, p.errors.slice(0, 3));
  }), 5); await b.close(); s.close(); for (const r of rows) console.log(JSON.stringify(r)); console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
