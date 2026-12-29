// Plays one door over and over with bot.js, and notes where it was if it never got through. Paste after bot.js, then: watch("frost", 30)
"use strict";
window.watch = (id, secs = 30, skill = 0.7) => {
  const P = G.player, draw = G.draw, frame = G.frame, out = [], end = performance.now() + secs * 1000; let n = 0, k = 0, last = []; G.draw = () => {};
  G.frame = (dt) => { frame(dt); if (k++ % 1200 === 0) { last.push([U(k / 60), at(P.pos), P.state, P.ride?.kind || "", G.space.enemies.map((e) => `${e.kind} ${at(e.pos)} ${U(e.hp)}`).join("; "), (G.space.rooms || []).map((r) => (r.on ? "on" : r.done ? "done" : "-")).join()].join(" | ")); last = last.slice(-3); } if (performance.now() > end) throw new Error("time"); };
  const U = Math.round, at = (v) => v.toArray().map(U).join();
  try { for (;;) { G.story.fresh(); document.querySelector("#title").style.display = "none"; G.foes.roam = () => {}; P.lv = 11; P.max = P.hp = 240; const d = [...G.DOORS, G.LAST].find((q) => q.id === id); if (d.final) G.story.final = "open"; G.temple.enter(d); k = 0; last = []; try { out.push(bot.door(d, skill) ? `done in ${U(k / 60)}s` : `fell after ${U(k / 60)}s`); } catch (e) { if (e.message === "time") throw e; out.push([e.message, ...last]); } document.querySelector("#gameover").style.display = "none"; n++; } } catch (e) { out.push([e.message, `${U(k / 60)}s into the next`, ...last]); }
  G.frame = frame; G.draw = draw; return JSON.stringify(out);
};
