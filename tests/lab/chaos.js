// Random button mashing, all over the game, looking for what should never happen: node tests/lab/chaos.js [--secs=90] [--seeds=3] [--from=1]
// Each run has its own luck and can be played again exactly: node tests/lab/chaos.js --again=meadow:foes:2 [--secs=90]
"use strict";
const L = require("./lab"), a = L.args(), secs = a.secs || 90, seeds = a.seeds || 2, from = a.from || 1;
const KINDS = { foes: { foes: 1, rage: 1 }, calm: {}, wander: { wander: 1 }, brawl: { wander: 1, foes: 1, rage: 1, rate: 0.25 }, mortal: { foes: 1, mortal: 1 } };
const FINE = /^mode (menu|scene|learn|talk|dying|over)$|^jumped/; // Falling back to the last safe spot is a jump too; those are counted but aren't wrong
(async () => {
  const s = await L.serve(), b = await L.browser(), ids = await (async () => { const p = await L.game(b, s.url, { still: true }), l = await p.evaluate(() => [...G.DOORS, G.LAST].map((d) => d.id)); await p.context().close(); return l; })(), all = {}, t0 = Date.now(); let runs = 0, cells = 0;
  const plan = []; if (a.again) { const [place, kind, seed] = String(a.again).split(":"); plan.push([place, kind, +seed]); } else for (let i = from; i < from + seeds; i++) { for (const d of ids) plan.push([d, i % 2 ? "foes" : "calm", i]); for (const k of ["wander", "brawl", "mortal", "wander", "brawl", "wander"]) plan.push(["land", k, i * 10 + plan.length]); }
  await L.pool(plan.map(([place, kind, seed]) => async () => {
    const p = await L.game(b, s.url, { still: true, seed, size: { width: 640, height: 360 } }); let r; try { await p.load("bot", "monkey"); r = await p.evaluate(([secs, place, seed, o]) => monkey(secs, place === "land" ? 0 : place, seed, o), [secs, place, seed, KINDS[kind]]); } catch (e) { r = { bad: { ["stopped: " + e.message.slice(0, 300)]: { n: 1, first: "" } } }; }
    runs++; cells += r.cells || 0; for (const m of [...(r.err || []), ...p.errors]) (r.bad["error " + m] ||= { n: 1, first: "" }); const name = `${place}:${kind}:${seed}`; if (a.again) console.log(JSON.stringify(r, null, 1)); for (const k in r.bad) { const w = ((all[k] ||= { runs: 0, n: 0, where: [] }).runs++, all[k]); w.n += r.bad[k].n; w.where.push(`${name} ${r.bad[k].first}`); } await p.context().close();
  }), a.at || 7); await b.close(); s.close();
  const wrong = Object.entries(all).filter(([k]) => !FINE.test(k)).sort((x, y) => y[1].runs - x[1].runs); console.log(`${runs} runs, ${(runs * secs / 60).toFixed(0)} minutes of play in ${((Date.now() - t0) / 1000).toFixed(0)}s. Ground covered: ${cells} squares of 40 m`); console.log("Expected:", Object.entries(all).filter(([k]) => FINE.test(k)).map(([k, v]) => `${k} ${v.n}`).join(", ") || "-"); for (const [k, v] of wrong) console.log(`WRONG ${k}: ${v.n} times in ${v.runs} runs\n   ${v.where.slice(0, 5).join("\n   ")}`); if (!wrong.length) console.log("Nothing that should never happen did"); L.write("chaos.json", all); process.exitCode = wrong.length ? 1 : 0;
})();
