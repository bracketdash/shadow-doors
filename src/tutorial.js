// The first few minutes: a short path of islands that teaches one thing at a time. View skips it, and the title can run it again.
"use strict";
(() => {
  const P = G.player, F = G.fx, I = G.input, U = Math, $ = (s) => document.querySelector(s), X = (G.tutorial = { on: false });
  const DOOR = { id: "tutorial", name: "First steps", i: 7, practice: true, tutorial: true, state: "open" };
  const key = (k) => { const pad = I.pad || !!I.padName, t = pad ? k : { LS: "W A S D", RS: "Mouse", L3: "Shift", X: "Click", Y: "Space", A: "E", "A ": "F", B: "Q", RT: "F", View: "M" }[k] || k; return `<kbd class="btn ${pad && k.trim().length === 1 ? k.trim().toLowerCase() : ""}">${t.trim()}</kbd>`; };
  let steps = [], n = -1, shown = "", hold = 0, after = null, st = {};
  const show = (html) => { const e = $("#lesson"); if (html === shown) return; shown = html; e.innerHTML = html; e.classList.toggle("on", !!html); if (html) e.animate([{ transform: "translate(-50%, -14px)", opacity: 0 }, { transform: "translate(-50%, 0)", opacity: 1 }], 220); };
  const draw = (extra = "") => { const s = steps[n]; if (!s) return show(""); show(`<b>${s.title}</b><p>${s.text()}</p>${extra}<i>${steps.map((_, i) => `<u class="${i < n ? "done" : i === n ? "now" : ""}"></u>`).join("")}</i><small>${key("View")} Skip</small>`); };
  const next = () => { n++; st = {}; hold = 0; const s = steps[n]; if (!s) return; s.begin?.(); draw(); };
  const good = () => { G.audio.play("find"); F.ring(P.mid(), 2.4, 0xffd98a, 0.4); next(); };
  const foe = (kind, x, z, o = {}) => { const top = X.y, e = G.foes.spawn(kind, G.v3(x, top, z), { pop: true, aware: true, wait: 99, camp: "room", hp: 0.8, ...o }); e.wait = o.wait ?? 99; return e; }, foes = () => G.space.enemies.filter((e) => !e.gone).length;
  // How the path is laid out. Everything heads toward -z
  X.build = (K, sp, floor, check) => {
    X.y = 0; sp.start = { x: 0, y: 0, z: 2 }; floor(0, -1, 12, 14, 0); K.pillar(-4.6, 0, -5); K.pillar(4.6, 0, -5);
    floor(0, -16.4, 10, 10, 0); check(0, 0, -13.5); // a gap to jump
    floor(0, -27.2, 10, 4.4, 3.4); check(0, 3.4, -27); // a ledge to catch
    X.y = 3.4; floor(0, -49.4, 11, 40, 3.4); check(0, 3.4, -31); // room to run, then to fight
    for (const s of [-1, 1]) for (const z of [-33, -41, -49, -57, -65]) K.pillar(s * 4.9, 3.4, z, 4);
    X.line = K.zip(G.v3(0, 7, -68.6), G.v3(0, 1.4, -100)); floor(0, -105, 13, 14, -0.9); check(0, -0.9, -99.5); K.z = -112; K.y = -0.9; X.end = G.v3(0, -0.9, -107);
  };
  const make = () => [
    { title: "Get moving", text: () => `${key("LS")} walks and runs. ${key("RS")} looks around.`, done: () => { st.far = (st.far || 0) + U.hypot(P.vel.x, P.vel.z) / 60; return st.far > 12; } },
    { title: "Jump the gap", text: () => `${key("Y")} jumps. Press it again in the air to go further.`, done: () => P.grounded && P.pos.z < -11.6 },
    { title: "Catch the ledge", text: () => `Jump at the high ledge. Rowan grabs it, and pushing forward climbs up.`, done: () => P.grounded && P.pos.z < -21.6 && P.pos.y > 3 },
    { title: "Sprint", text: () => `Push ${key("LS")} forward and click it ${key("L3")} to run flat out.`, done: () => { if (P.sprint && P.grounded) st.t = (st.t || 0) + 1 / 60; return st.t > 0.7; } },
    { title: "Three in a row", text: () => `Keep running and press ${key("Y")} again just as you land. Each jump goes higher, and the third is the big one.<br>After a long drop, Rowan rolls out of the landing.`, begin() { P.tripled = false; }, done: () => P.tripled && P.grounded && P.act?.kind !== "roll" },
    { title: "Hit it", text: () => `${key("X")} attacks. Keep pressing it: the hits join into a combo.<br>The last hit bursts a shade into smoke.`, begin() { foe("shade", 0, P.pos.z - 7 < -62 ? P.pos.z + 7 : P.pos.z - 7); st.t = 0; }, done: () => !foes() && (st.t += 1 / 60) > 0.9 },
    { title: "Spin", text: () => `They're all round you. ${key("A ")} hits everyone close by. In the air, it slams.`, begin() { for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6; foe("imp", G.clamp(P.pos.x + U.cos(a) * 3, -4, 4), G.clamp(P.pos.z + U.sin(a) * 3.2, -66, -32)); } st.t = 0; }, done: () => { if (P.act?.name === "spin" || P.act?.name === "slam") st.spun = true; if (!foes() && !st.spun) steps[n].begin(); return !foes() && st.spun && (st.t += 1 / 60) > 0.8; } },
    { title: "Dodge", text: () => `A red glint means it's about to hit. ${key("B")} dodges.<br>Leave it to the last moment and everything slows down.${st.n ? ` <em>${st.n} of 2</em>` : ""}`, begin() { st.n = 0; foe("shade", 0, P.pos.z - 5 < -64 ? P.pos.z + 5 : P.pos.z - 5, { wait: 1.4, hp: 40, train: true }); }, done: () => { const d = P.act?.kind === "dodge" ? P.act : null; if (d && d !== st.was) { st.was = d; const e = G.space.enemies.find((q) => !q.gone && G.flat(q.pos, P.pos) < 6); if (e?.act) { st.n++; draw(); } } for (const e of G.space.enemies) if (!e.gone && e.wait > 1.3) e.wait = 1.3; if (st.n >= 2) { for (const e of [...G.space.enemies]) G.foes.banish(e, G.v3(0, 0, -1), 6); return true; } return false; } },
    { title: "Storm", text: () => `Hits fill the gold ring round the map, marked Storm. When it's full, ${key("RT")} lets it all go.`, begin() { P.heat = 100; P.rage = 0; for (let i = 0; i < 6; i++) { const a = i * 1.05; foe("imp", G.clamp(P.pos.x + U.cos(a) * 3.6, -4.2, 4.2), G.clamp(P.pos.z + U.sin(a) * 4, -66, -32), { hp: 1.6 }); } st.t = 0; }, done: () => { if (P.rage > 0) st.on = true; else if (!st.on) P.heat = 100; return st.on && !foes() && (st.t += 1 / 60) > 0.6; } },
    { title: "Take the zipline", text: () => `Go to the gold ring at the far end and press ${key("A")} to ride the line.`, begin() { P.rage = U.min(P.rage, 1); }, done: () => P.grounded && P.pos.z < -97 },
    { title: "Shut the door", text: () => `Doors like this let the shades in. Walk up and press ${key("A")} to seal it.<br>There are ${G.DOORS.length} on the island. New combos turn up as you level, and the menu keeps track of them.`, done: () => false },
  ];
  const end = () => { X.on = false; show(""); n = -1; const f = after; after = null; G.cam.scene = null; P.sealDone = null; P.state = "ground"; G.hud.fade(); f?.(); };
  X.start = (then) => { G.story.reset(); after = then; G.mode = "play"; P.sent = 0; P.lv = 1; P.exp = 0; P.max = P.hp = G.maxHp(1); X.on = true; X.sealed = end; G.temple.enter(DOOR); steps = make(); n = -1; next(); I.eat(); };
  X.skip = end;
  X.stop = () => { X.on = false; show(""); n = -1; after = null; };
  X.update = () => { if (!X.on) return; if (I.hit.view) { I.eat(); return end(); } draw(); if (X.line && n < steps.findIndex((s) => s.title === "Take the zipline")) X.line.off = 0.2; if (steps[n]?.done()) good(); };
})();
