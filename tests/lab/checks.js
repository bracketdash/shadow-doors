// Every check in tests/, each on a fresh page, several at once: node tests/lab/checks.js [--in=firefox] [--only=debug,story]
"use strict";
const L = require("./lab"), a = L.args();
const LIST = [["debug"], ["story"], ["towns"], ["waves"], ["beats", "waves"], ["feel"], ["drama"], ["wright"], ["rings"], ["bugs"], ["herds"], ["ruins"], ["arts"], ["locals"], ["glide"], ["spiral"], ["force"], ["pads"], ["quiet"], ["jumps"], ["escape", "jumps"], ["slides", "jumps"], ["dances"], ["levels"], ["hearing"], ["hum", "hearing"], ["reading"], ["recorder"], ["polish"], ["touchTest", "touch", "?touch"], ["checks"], ["news"], ["reach"], ["lesson"]];
(async () => {
  const s = await L.serve(), b = await L.browser(a.in), t0 = Date.now(), only = a.only && String(a.only).split(","); let bad = 0;
  await L.pool(LIST.filter(([n]) => (!only || only.includes(n)) && !(a.in && a.in !== "chromium" && ["hearing", "hum"].includes(n) /* Only Chrome can listen faster than it plays */)).map(([name, file, query]) => async () => {
    const t = Date.now(), p = await L.game(b, s.url, { query, size: query ? { width: 844, height: 390 } : undefined }); let r;
    try { if (["checks", "news", "reach", "lesson"].includes(name)) { await p.load("bot", "bot2"); r = await p.evaluate((n) => bot[n](), name); if (name === "lesson") r = [r[0] === "done" ? "ok done" : r[0]]; } else if (name === "touchTest") { await p.load("touch"); r = [].concat(await p.evaluate(() => touchTest())); } else { await p.load("bot", file || name); r = [].concat(await p.evaluate((n) => window[n](), name)); if (name === "hearing") r = [r[0].bad < 0 && !r[0].quiet.length && !r[0].errs.length && !r[0].crash.length ? "ok no gaps" : r[0]]; if (name === "hum") r = [r[0].ok ? "ok no low note drones on" : r[0]]; } } catch (e) { r = ["BAD stopped: " + e.message.slice(0, 600)]; }
    const wrong = r.filter((q) => !/^ok|all ok|^best double jump/.test(typeof q === "string" ? q : JSON.stringify(q))); if (wrong.length || p.errors.length) bad++;
    console.log(`${wrong.length || p.errors.length ? "BAD" : "ok "} ${name.padEnd(10)} ${String(r.length).padStart(3)} checks ${((Date.now() - t) / 1000).toFixed(0)}s`, wrong.length ? wrong.slice(0, 12) : "", p.errors.length ? p.errors.slice(0, 3) : ""); await p.context().close();
  }), a.at || 6);
  await b.close(); s.close(); console.log(`${bad ? bad + " went wrong" : "All fine"}, ${((Date.now() - t0) / 1000).toFixed(0)}s`); process.exitCode = bad ? 1 : 0;
})();
