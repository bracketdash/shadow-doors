// Pictures from the scenes, side by side. Paste after bot.js, then: reel([["glider", 1, 6], ["after:2", 3]]) with the seconds to stop at. Reload afterwards.
"use strict";
window.reel = (list, cols = 3, w = 640) => {
  const P = G.player, X = G.scenes, U = Math, run = (s) => { for (let i = 0; i < s * 60; i++) G.frame(1 / 60); }; document.querySelector("#title").style.display = "none"; document.querySelector("#hud").style.display = "none"; G.foes.roam = () => {};
  const h = U.round((w * innerHeight) / innerWidth), n = list.reduce((s, l) => s + l.length - 1, 0), c = document.createElement("canvas"), o = c.getContext("2d"); c.width = cols * w; c.height = U.ceil(n / cols) * h; let k = 0;
  for (const [name, ...at] of list) { G.story.fresh(); G.foes.clear(); if (name === "ending") { G.story.final = "sealed"; G.world.refresh(); } run(0.5); const [id, v] = name.split(":"); if (id === "door") X.play(X.sealed(+v.split("/")[0], G.DOORS.find((d) => d.id === v.split("/")[1])), () => {}); else v ? X[id](+v, () => {}) : X[id](() => {}); let t = 0; for (const s of at) { run(s - t); t = s; G.draw(); o.drawImage(document.querySelector("#game"), (k % cols) * w, U.floor(k / cols) * h, w, h); o.font = "15px sans-serif"; o.fillStyle = "#fff"; o.fillText(`${name} ${s}: ${document.querySelector("#scene p").textContent.slice(0, 70)}`, (k % cols) * w + 8, U.floor(k / cols) * h + 20); k++; } }
  G.frame = () => {}; G.draw = () => {}; c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#000;z-index:99"; document.body.append(c);
};
