// How high and how far each jump goes. Paste after bot.js, then: jumps(). The third in a row should beat the best double jump, held or tapped, at a run or flat out.
"use strict";
window.jumps = () => {
  const P = G.player, U = Math, { set } = bot, out = [], frame = (n = 1) => { for (let i = 0; i < n; i++) G.frame(1 / 60); }, roam = G.foes.roam; G.foes.roam = () => {}; document.querySelector("#title").style.display = "none";
  const spot = () => { bot.stop(); set("y", 0); set("l3", 0); G.story.fresh(); G.temple.enter({ id: "tutorial", name: "", i: 7, practice: true, tutorial: true, state: "open" }); P.put(0, 3.45, -31, 0); frame(8); };
  // Two presses, the second after wait frames
  const twice = (wait) => { spot(); set("y", 1); let top = 0; for (let t = 1; t < 160; t++) { if (t === wait - 2) set("y", 0); if (t === wait) set("y", 1); frame(); top = U.max(top, P.pos.y - 3.4); if (t > 20 && P.grounded) break; } set("y", 0); return top; };
  const three = (hold, clicks) => {
    spot(); set("y", 0); bot.pad.axes[1] = -1; frame(20); for (let c = 0; c < clicks; c++) { set("l3", 1); frame(); set("l3", 0); frame(8); } frame(12); const tops = [], hops = [], z0 = P.pos.z, y1 = P.pos.y;
    for (let n = 0; n < 3; n++) { const y0 = P.pos.y; let top = 0; set("y", 1); for (let i = 0; i < 160; i++) { if (i === hold) set("y", 0); frame(); top = U.max(top, P.pos.y - y0); if (i > 5 && P.grounded) break; } set("y", 0); frame(2); hops.push(P.hops); tops.push(top); }
    bot.stop(); return { tops, hops, far: z0 - P.pos.z, ran: -31 - P.pos.z, fell: P.pos.y < y1 - 0.5 };
  };
  let best = 0; for (let w = 8; w < 40; w++) best = U.max(best, twice(w)); out.push(`best double jump ${best.toFixed(2)}`);
  for (const [name, hold, clicks] of [["running, held", 60, 0], ["running, tapped", 4, 0], ["sprint, held", 60, 1], ["sprint, tapped", 4, 1]]) { const r = three(hold, clicks), t = r.tops, good = t[2] > best + 0.6 && t[2] < best + 5 && t[1] > t[0] && !r.fell; out.push(`${good ? "ok" : "BAD"} ${name}: ${t.map((v) => v.toFixed(2)).join(", ")}, ${r.far.toFixed(0)} m, ${r.ran.toFixed(0)} m with the run-up${r.fell ? ", and fell off" : ""}`); }
  G.temple.leave(); G.foes.roam = roam; G.toTitle(); return out;
};
// Tries to leave each fight in the tutorial: sprinting, jumping, dodging and mashing at every side, and jumping the far end before the fights
window.escape = () => {
  const P = G.player, U = Math, { set } = bot, out = [], frame = (n = 1) => { for (let i = 0; i < n; i++) G.frame(1 / 60); }, title = () => document.querySelector("#lesson b")?.textContent, X = G.tutorial, foes = () => G.space.enemies.filter((e) => !e.gone); document.querySelector("#title").style.display = "none";
  const flee = (dx, dz, secs) => { for (let i = 0; i < secs * 60; i++) { G.cam.yaw = 0; bot.pad.axes[0] = dx; bot.pad.axes[1] = dz; set("l3", i % 30 < 2); set("y", i % 22 < 16); set("b", i % 47 < 3); frame(); } bot.stop(); for (const k of ["y", "b", "l3"]) set(k, 0); };
  const D = X.deck; X.start(() => {}); frame(30); const skipTo = (name, z) => { for (let i = 0; i < 40 && title() !== name; i++) { P.put(0, i < 8 ? 0.05 : 3.45, i < 4 ? 0 : i < 8 ? -16 : z, 0); if (title() === "Get moving") { bot.pad.axes[1] = -1; frame(90); bot.stop(); } else if (title() === "Sprint") { P.sprint = true; P.rush = 1; bot.pad.axes[1] = -1; set("l3", 1); frame(3); set("l3", 0); frame(60); bot.stop(); } else frame(20); } return title() === name; };
  const got = skipTo("Hit it", -40); P.put(0, 3.45, X.deck.E + 6, 0); flee(0, -1, 9); out.push(`${got && P.pos.z > D.E && X.ring() ? "ok" : "BAD"} the far end stays shut before the fights: z ${P.pos.z.toFixed(0)}, ${title()}`);
  for (const z of [-34, -70, D.E + 3]) { X.start(() => {}); frame(20); skipTo("Hit it", z); frame(20); const r = X.ring(), bad = []; for (const name of ["Hit it", "Spin", "Dodge", "Storm"]) { if (title() !== name) { bad.push(`${name} never came, ${title()}`); break; }
      for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0], [0.7, -0.7]]) { flee(dx, dz, 2.5); if (title() !== name && name !== "Dodge") bad.push(`${name} moved on`); if (P.pos.z < r.z0 - 0.3 || P.pos.z > r.z1 + 0.3 || U.abs(P.pos.x) > r.x + 0.3 || P.pos.y < 3) bad.push(`${name} got out at ${P.pos.toArray().map((v) => v.toFixed(0))}`); if (title() !== name) break; }
      if (title() === name && !foes().length) bad.push(`${name}: nobody to fight`);
      for (let i = 0; i < 6000 && title() === name; i++) { if (!P.grounded && P.state !== "ground" && i % 90 === 0) P.put(0, 3.45, (r.z0 + r.z1) / 2, 0); const q = foes()[0]; P.hp = P.max; if (name === "Dodge") { const e = foes().find((e) => e.act); set("b", e && e.act.t / e.act.dur > e.act.clip.wind - 0.12 ? 1 : 0); } else if (name === "Spin") set("a", i % 30 < 3); else if (name === "Storm") { set("lb", i < 60 && i % 20 < 3); set("rb", i < 60 && i % 20 < 3); set("x", i % 12 < 3); } else set("x", i % 12 < 3); if (q && G.flat(q.pos, P.pos) > 2.5) { const a = U.atan2(q.pos.x - P.pos.x, q.pos.z - P.pos.z); G.cam.yaw = 0; bot.pad.axes[0] = U.sin(a); bot.pad.axes[1] = U.cos(a); } else bot.stop(); frame(); } for (const k of ["x", "a", "b", "lb", "rb"]) set(k, 0); bot.stop(); frame(20); }
    if (X.ring()) bad.push("still shut in"); if (title() !== "Take the zipline") bad.push(`ended at ${title()}`); else { P.put(0, 3.45, D.E + 8, 0); frame(60); if (G.space.near(0, D.E, 0.2).some((b) => b.solid && b.moves && b.max.y > 20)) bad.push("the far end never opened"); } out.push(`${bad.length ? "BAD" : "ok"} no way out of the fights at z ${z.toFixed(0)}, and they open when won ${bad.join("; ")}`); X.stop(); }
  G.temple.leave(); G.toTitle(); return out;
};
