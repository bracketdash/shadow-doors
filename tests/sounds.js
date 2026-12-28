// Renders every sound without playing it, and measures it. Open index.html, paste this into the console, then: await sounds().
"use strict";
window.sounds = async () => {
  const out = []; for (const name of G.audio.names) { const c = new OfflineAudioContext(2, 48000 * 3, 48000); G.audio.error = ""; G.audio.open(c, true); G.audio.play(name, null, 0); const b = await c.startRendering(), l = b.getChannelData(0); let top = 0, sum = 0, end = 0, at = 0, z = 0; for (let i = 0; i < l.length; i++) { const v = Math.abs(l[i]); if (v > top) { top = v; at = i; } sum += v * v; if (v > 0.004) end = i; if (i && l[i] * l[i - 1] < 0) z++; } out.push({ name, peak: +top.toFixed(2), peakMs: Math.round(at / 48), rms: +Math.sqrt(sum / Math.max(1, end)).toFixed(3), ms: Math.round(end / 48), hz: Math.round(z / 2 / Math.max(0.01, 3)), bad: G.audio.error || (top > 0.99 ? "clips" : top < 0.02 ? "too quiet" : "") }); }
  return out;
};
