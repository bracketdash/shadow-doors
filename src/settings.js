// Settings, kept in the browser
"use strict";
(() => {
  const d = { sens: 1, invert: false, rumble: true, music: 0.6, sfx: 0.8, quality: G.phone ? 0 : 2, level: "normal", buttons: "auto", shake: 1, follow: true, flashes: true, voices: true, big: false, goal: true, pace: 1, edges: false, read: "fast" };
  try { Object.assign(d, JSON.parse(localStorage.getItem("shadow-doors-settings") || "{}")); } catch {}
  if (d.relaxed) d.level = "relaxed"; delete d.relaxed; // How it was kept before 1.3
  d.god = false; G.settings = d;
  G.saveSettings = () => { const { god, ...s } = d; try { localStorage.setItem("shadow-doors-settings", JSON.stringify(s)); } catch {} G.audio.volumes(); if (G.air) G.air.edge.value = d.edges ? 1 : 0; document.documentElement.classList.toggle("big", d.big); G.applyQuality?.(); };
  // How long words stay up. Every timed message, caption and scene goes through here: G.words(3) is three seconds on Fast
  const READ = (G.READ = { normal: 1.6, fast: 1, rapid: 0.55 }); G.words = (secs = 1) => secs * (READ[d.read] || 1);
  // What the debug menu (debug.js, on the ~ key) can bend. This is how things normally are, and a reload puts them back
  G.tweak = { power: 1, speed: 1, jump: 1, pace: 1, sky: "auto", storm: false, fly: false, still: false, frozen: false, calm: false, bare: false };
  G.mode = "title";
})();
