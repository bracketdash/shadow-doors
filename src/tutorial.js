// The first few minutes: a short path of islands that teaches one thing at a time. View skips it, and the title can run it again.
"use strict";
(() => {
  const P = G.player, F = G.fx, I = G.input, U = Math, $ = (s) => document.querySelector(s), X = (G.tutorial = { on: false });
  const DOOR = { id: "tutorial", name: "First steps", i: 7, practice: true, tutorial: true, state: "open" };
  const key = (k) => G.pads.btn(k === "A" ? "use" : k.trim());
  let steps = [], n = -1, shown = "", hold = 0, after = null, st = {};
  const show = (html) => { const e = $("#lesson"); if (html === shown) return; shown = html; e.innerHTML = html; e.classList.toggle("on", !!html); if (html) e.animate([{ transform: "translate(-50%, -14px)", opacity: 0 }, { transform: "translate(-50%, 0)", opacity: 1 }], 220); };
  const draw = (extra = "") => { const s = steps[n]; if (!s) return show(""); show(`<b>${s.title}</b><p>${s.text()}</p>${extra}<i>${steps.map((_, i) => `<u class="${i < n ? "done" : i === n ? "now" : ""}"></u>`).join("")}</i><small>${I.touch ? '<kbd class="btn">Skip</kbd>' : `${key("View")} Skip`}</small>`); };
  const next = () => { n++; st = {}; hold = 0; const s = steps[n]; if (!s) return; if (s.fight && !ring) { ring = { mid: G.clamp(P.pos.z, E + LONG / 2, S - LONG / 2) }; G.audio.play("gate"); } else if (!s.fight) ring = null; s.begin?.(); draw(); };
  // A spot in the fight: beside Rowan, or on his other side when that would be through the veil
  const inZ = (z) => G.clamp(z, ring.mid - LONG / 2 + 2, ring.mid + LONG / 2 - 2), ahead = (d) => (P.pos.z - d < ring.mid - LONG / 2 + 2 ? P.pos.z + d : P.pos.z - d);
  const good = () => { G.audio.play("find"); F.ring(P.mid(), 2.4, 0xffd98a, 0.4); next(); };
  const foe = (kind, x, z, o = {}) => { const top = X.y, e = G.foes.spawn(kind, G.v3(x, top, z), { pop: true, aware: true, wait: 99, camp: "room", hp: 0.8, ...o }); e.wait = o.wait ?? 99; return e; }, foes = () => G.space.enemies.filter((e) => !e.gone).length;
  // How the path is laid out. Everything heads toward -z
  // The long platform runs from S to E, and is WIDE to each side. A fight closes off LONG meters of it
  const S = -29.4, E = -151.4, WIDE = 7, LONG = 28, line = () => steps.findIndex((s) => s.title === "Take the zipline"), onDeck = () => P.grounded && P.pos.y > 3 && P.pos.y < 5 && U.abs(P.pos.x) < WIDE - 0.6 && P.pos.z < S - 0.6 && P.pos.z > E + 0.6;
  let ring = null;
  X.build = (K, sp, floor, check, { scene, ticks, veilMat }) => {
    X.y = 0; sp.start = { x: 0, y: 0, z: 2 }; floor(0, -1, 12, 14, 0); K.pillar(-4.6, 0, -5); K.pillar(4.6, 0, -5);
    floor(0, -16.4, 10, 10, 0); check(0, 0, -13.5); // a gap to jump
    floor(0, -27.2, 10, 4.4, 3.4); check(0, 3.4, -27); // a ledge to catch
    X.y = 3.4; floor(0, (S + E) / 2, WIDE * 2, S - E, 3.4); check(0, 3.4, -31); // room for three jumps at a sprint, and to fight
    for (const s of [-1, 1]) for (let z = -33; z > E; z -= 11.5) K.pillar(s * (WIDE - 0.6), 3.4, z, 4);
    X.line = K.zip(G.v3(0, 7, E + 0.8), G.v3(0, 1.4, E - 30.6)); floor(0, E - 35.6, 13, 14, -0.9); check(0, -0.9, E - 30.1); K.z = E - 42.6; K.y = -0.9; X.end = G.v3(0, -0.9, E - 37.6);
    // Veils, as in the rooms behind the doors. The far end stays shut until it's time for the zipline, and a fight shuts all four sides until every shade is gone
    const wall = (w, turn, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 7), mat), b = sp.add(0, X.y - 0.5, 0, turn ? 0.3 : w, 40, turn ? w : 0.3, { thin: true, moves: true }); m.rotation.y = turn ? U.PI / 2 : 0; scene.add(m); b.solid = false; return (x, z, on) => { m.position.set(x, X.y + 3.5, z); const a = turn ? 0.15 : w / 2, c = turn ? w / 2 : 0.15; b.min.x = x - a; b.max.x = x + a; b.min.z = z - c; b.max.z = z + c; b.solid = on; }; };
    const far = veilMat(), near = veilMat(), end = wall(WIDE * 2, false, far), four = [wall(WIDE * 2, false, near), wall(WIDE * 2, false, near), wall(LONG, true, near), wall(LONG, true, near)]; let at = (S + E) / 2; ring = null;
    ticks.push((dt) => {
      const held = X.on && n < line(), on = X.on && !!ring; if (ring) at = ring.mid; end(0, E, held); four[0](0, at + LONG / 2, on); four[1](0, at - LONG / 2, on); four[2](-WIDE, at, on); four[3](WIDE, at, on);
      far.uniforms.k.value = G.damp(far.uniforms.k.value, held ? 1 : 0, 5, dt); near.uniforms.k.value = G.damp(near.uniforms.k.value, on ? 1 : 0, 5, dt); if (!on) return;
      // Nobody gets left on the wrong side of it
      for (const e of [P, ...sp.enemies]) if (!e.gone && !e.ride && (U.abs(e.pos.x) > WIDE + 0.2 || U.abs(e.pos.z - at) > LONG / 2 + 0.2 || e.pos.y < X.y - 1.5)) { e.pos.set(G.clamp(e.pos.x, 2 - WIDE, WIDE - 2), X.y + 0.2, G.clamp(e.pos.z, at - LONG / 2 + 2, at + LONG / 2 - 2)); e.vel.set(0, 0, 0); }
    });
  };
  const make = () => [
    { title: "Get moving", text: () => `${key("LS")} walks and runs. ${key("RS")} looks around.`, done: () => { st.far = (st.far || 0) + U.hypot(P.vel.x, P.vel.z) / 60; return st.far > 12; } },
    { title: "Jump the gap", text: () => `${key("Y")} jumps. Press it again in the air to go further.`, done: () => P.grounded && P.pos.z < -11.6 },
    { title: "Catch the ledge", text: () => `Jump at the high ledge. Rowan grabs it, and pushing forward climbs up.`, done: () => P.grounded && P.pos.z < -21.6 && P.pos.y > 3 },
    { title: "Sprint", text: () => `${I.touch ? `Push forward with your left thumb and tap ${key("L3")} to run.` : I.pad ? `Push ${key("LS")} forward and click it ${key("L3")} to run.` : `Hold a direction with ${key("LS")} and press ${key("L3")} to run.`}<br>Keep ${I.touch ? "tapping" : I.pad ? "clicking" : "pressing"} it to go faster and faster. It's the quick way across the land. <em>${st.n || 0} of 3</em>`, done: () => { st.from ??= P.boosts || 0; st.n = U.min(3, (P.boosts || 0) - st.from); if (st.n >= 3) st.t = (st.t || 0) + 1 / 60; return st.t > 0.5; } },
    { title: "Three in a row", text: () => `Keep running and press ${key("Y")} again just as you land. Each jump goes higher, and the third is the big one.<br>After a long drop, Rowan rolls out of the landing.`, begin() { P.tripled = false; }, done: () => P.tripled && onDeck() && P.act?.kind !== "roll" },
    { title: "Glide", text: () => `Jump, then press ${key("B")} in the air to open the glider. ${key("LS")} flies it: back climbs, forward dives. ${key("L3")} adds speed.<br>Press ${key("B")} again to fold it and land.`, begin() { st.t = 0; }, done: () => { if (P.glide) st.t += 1 / 60; else if (st.t > 0.35 && P.grounded && P.pos.y > 3 && P.pos.y < 5) { /* Landed right up against an edge */ P.pos.z = G.clamp(P.pos.z, E + 0.7, S - 0.7); P.pos.x = G.clamp(P.pos.x, 0.7 - WIDE, WIDE - 0.7); } return st.t > 0.35 && onDeck(); } },
    { title: "Hit it", fight: true, text: () => `${key("X")} attacks. Keep pressing it: the hits join into a combo.<br>The last hit bursts a shade into smoke.`, begin() { foe("shade", 0, ahead(7)); st.t = 0; }, done: () => !foes() && (st.t += 1 / 60) > 0.9 },
    { title: "Spin", fight: true, text: () => `They're all round you. ${key("A ")} spins, and sends a spiral out to hit them all, even out of reach. In the air, it slams: the higher you are, the harder. Hold it up there to charge.`, begin() { for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6; foe("imp", G.clamp(P.pos.x + U.cos(a) * 3, -4, 4), inZ(P.pos.z + U.sin(a) * 3.2)); } st.t = 0; }, done: () => { if (P.act?.name === "spin" || P.act?.name === "slam") st.spun = true; if (!foes() && !st.spun) steps[n].begin(); return !foes() && st.spun && (st.t += 1 / 60) > 0.8; } },
    { title: "Dodge", fight: true, text: () => `A red glint means it's about to hit. ${key("B")} dodges.<br>Leave it to the last moment and everything slows down.${st.n ? ` <em>${st.n} of 2</em>` : ""}`, begin() { st.n ||= 0; foe("shade", 0, ahead(5), { wait: 1.4, hp: 40, train: true }); }, done: () => { if (!foes()) steps[n].begin(); const d = P.act?.kind === "dodge" ? P.act : null; if (d && d !== st.was) { st.was = d; const e = G.space.enemies.find((q) => !q.gone && G.flat(q.pos, P.pos) < 6); if (e?.act) { st.n++; draw(); } } for (const e of G.space.enemies) if (!e.gone && e.wait > 1.3) e.wait = 1.3; if (st.n >= 2) { for (const e of [...G.space.enemies]) G.foes.banish(e, G.v3(0, 0, -1), 6); return true; } return false; } },
    { title: "Storm", fight: true, text: () => `Hits fill the gold bar beside the map, marked Storm. When it's full, ${I.pad ? `${key("LB")} and ${key("RB")} together let` : `${key("RT")} lets`} it all go.`, begin() { P.heat = 100; P.rage = 0; for (let i = 0; i < 6; i++) { const a = i * 1.05; foe("imp", G.clamp(P.pos.x + U.cos(a) * 3.6, -4.2, 4.2), inZ(P.pos.z + U.sin(a) * 4), { hp: 1.6 }); } st.t = 0; }, done: () => { if (P.rage > 0) st.on = true; else if (!st.on) P.heat = 100; return st.on && !foes() && (st.t += 1 / 60) > 0.6; } },
    { title: "Take the zipline", text: () => `Go to the gold ring at the far end and press ${key("A")} to ride the line.`, begin() { P.rage = U.min(P.rage, 1); }, done: () => P.grounded && P.pos.z < E - 27 },
    { title: "Shut the door", text: () => `Doors like this let the shades in. Walk up and press ${key("A")} to seal it.<br>There are ${G.DOORS.length} on the island. New combos turn up as you level, and the menu keeps track of them.`, done: () => false },
  ];
  const end = () => { X.on = false; ring = null; show(""); n = -1; const f = after; after = null; G.cam.scene = null; P.sealDone = null; P.state = "ground"; G.hud.fade(); f?.(); };
  X.start = (then) => { G.story.reset(); after = then; G.mode = "play"; P.sent = 0; P.lv = 1; P.exp = 0; P.max = P.hp = G.maxHp(1); X.on = true; X.sealed = end; G.temple.enter(DOOR); steps = make(); n = -1; next(); I.eat(); };
  X.skip = end;
  X.ring = () => ring && { z0: ring.mid - LONG / 2, z1: ring.mid + LONG / 2, x: WIDE }; X.deck = { S, E, WIDE };
  X.stop = () => { X.on = false; ring = null; show(""); n = -1; after = null; };
  X.update = () => { if (!X.on) return; if (I.hit.view) { I.eat(); return end(); } draw(); if (X.line && n < line()) X.line.off = 0.2; if (steps[n]?.done()) good(); };
})();
