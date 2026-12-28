// Settings, kept in the browser
"use strict";
(() => {
  const d = { sens: 1, invert: false, rumble: true, music: 0.6, sfx: 0.8, quality: 2, relaxed: false, buttons: "auto" };
  try { Object.assign(d, JSON.parse(localStorage.getItem("shadow-doors-settings") || "{}")); } catch {}
  d.god = false; G.settings = d;
  G.saveSettings = () => { const { god, ...s } = d; try { localStorage.setItem("shadow-doors-settings", JSON.stringify(s)); } catch {} G.audio.volumes(); G.applyQuality?.(); };
  G.mode = "title";
})();
