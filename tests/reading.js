// Reading speed: how long words, scenes and entrances stay up at each setting. Paste after bot.js, then: await reading()
"use strict";
window.reading = async () => {
  const out = [], ok = (n, v, x = "") => out.push(`${v ? "ok" : "BAD"} ${n} ${x}`), N = G.settings, H = G.hud, S = G.story, P = G.player, was = N.read, near = (a, b, t) => Math.abs(a - b) <= t, wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s), draw = G.draw; G.draw = () => {};
  const K = { normal: 1.6, fast: 1, rapid: 0.55 }, f = (n = 1) => { for (let i = 0; i < n; i++) G.frame(1 / 60); };
  // Timers: caught as they're set, so nobody has to sit and wait
  const real = window.setTimeout, timed = (go) => { const l = []; window.setTimeout = (q, ms) => { l.push(ms); return real(() => {}, 0); }; try { go(); } finally { window.setTimeout = real; } return l[0]; };
  for (const k in K) {
    N.read = k; const all = { toast: [3600, () => H.toast("A", "b")], combo: [4600, () => H.found(G.combos.list[0])], place: [3200, () => H.place("A", "b")], card: [3800, () => H.card("A", "b", "c")], grade: [2600, () => H.grade("A", "b", 1)], saved: [1400, () => H.saved()], picked: [1700, () => H.got("exp", 1)] }, bad = [];
    for (const n in all) { const ms = timed(all[n][1]); if (!near(ms, all[n][0] * K[k], 1)) bad.push(`${n} ${ms}`); } H.say("Hello"); const d = $("#say").getAnimations()[0].effect.getTiming().duration; if (!near(d, 1500 * K[k], 1)) bad.push(`say ${d}`); ok(`messages on ${k}`, !bad.length, bad.join());
    $("#toasts").textContent = ""; for (let i = 0; i < 6; i++) timed(() => H.toast("A", "b")); ok(`messages at once on ${k}`, $("#toasts").children.length === (k === "normal" ? 4 : 3)); $("#toasts").textContent = "";
    // The opening: every line comes up, for as long as it should, and play starts after
    S.fresh(); f(5); let t = 0; const lines = []; G.scenes.opening(() => {}); while (G.mode === "scene" && t < 90) { f(); t += 1 / 60; const w = $("#scene p").textContent; if (lines.at(-1) !== w) lines.push(w); } ok(`the opening on ${k}`, near(t, 33.6 * K[k], 0.6) && lines.length === 7 && G.mode === "play", `${t.toFixed(1)} s, ${lines.length} lines`);
    // More doors open partway through a scene, whatever the speed
    S.fresh(); f(5); let done = false; G.scenes.wave(1, () => (done = true)); t = 0; while (G.mode === "scene" && t < 40) { f(); t += 1 / 60; } const open = G.DOORS.filter((d) => d.wave === 1).every((d) => d.state === "open"); ok(`a scene that opens doors on ${k}`, done && open && near(t, 11.4 * K[k], 0.4), `${t.toFixed(1)} s`);
    // The Doorwright's entrances, with the blow in them still landing
    for (const [n, secs] of [[1, 3.15], [2, 2.95], [2.5, 3.7], [3, 4.55]]) { S.fresh(); f(5); const e = G.foes.spawn("boss", G.v3(P.pos.x, G.world.space.top(P.pos.x, P.pos.z - 7), P.pos.z - 7), { talk: true, aware: true, camp: "boss", grounded: true }); let hit = 0, over = false; const ring = G.fx.ring; G.fx.ring = (...a) => { if (a[3] === 0xff4d6d || a[2] === 0xff4d6d) hit++; return ring(...a); }; G.drama.boss(e, n, () => (over = true)); t = 0; while (!over && t < 20) { f(); t += 1 / 60; } G.fx.ring = ring; const want = (n === 3 ? 3.2 * K[k] + 1.35 * Math.min(1, K[k]) : secs * K[k]); ok(`entrance ${n} on ${k}`, over && near(t, want, 0.25) && hit > 0, `${t.toFixed(2)} s, ${hit} blows`); G.foes.remove(e); }
    // A line while you play
    S.fresh(); f(5); G.drama.line("Somewhere, something knocked.", 4.5); t = 0; while ($("#scene").classList.contains("on") && t < 20) { f(); t += 1 / 60; } ok(`a voice on ${k}`, near(t, 4.5 * K[k], 0.15), `${t.toFixed(2)} s`);
  }
  N.read = "nonsense"; ok("a damaged setting plays as Fast", G.words(2) === 2); N.read = "fast"; S.fresh(); G.menu.open("settings"); const row = [...document.querySelectorAll("button, .row, [data-k]")].find((b) => /Reading speed/.test(b.textContent)); ok("it's in Settings", !!row && /Fast/.test(row.textContent)); G.menu.close(); N.read = was; G.saveSettings(); G.draw = draw; await wait(0); return out;
};
