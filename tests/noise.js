// Plays every sound over and over through the game's sound desk, kept offline, at several sample rates. Paste it, then: await noise(). gap is the longest silence in seconds, and bad is when a broken value turned up (-1 is never).
"use strict";
window.noise = async (rates = [44100, 48000, 96000], many = 4) => {
  const A = G.audio, out = {}; for (const rate of rates) { const secs = 40, per = 30, off = new OfflineAudioContext(2, rate * secs, rate), er = new Set(); Object.defineProperty(off, "state", { get: () => "running" }); A.open(off); A.error = ""; const l = A.names; let i = 0;
    for (let k = 0; k < secs * per - 2; k++) off.suspend((k + 1) / per).then(() => { if (k > 4 && k < per * 30) for (let q = 0; q < many; q++) { A.play(l[Math.floor(Math.random() * l.length)], null, [0, 1, 7, 40, undefined, 0.5][i++ % 6]); if (A.error) er.add(A.error); } return off.resume(); }).catch((e) => er.add(e.message));
    const b = await off.startRendering(), d = b.getChannelData(0), peaks = []; let bad = -1, run = 0, gap = 0; for (let j = 0; j < d.length; j++) { if (!Number.isFinite(d[j])) { bad = j / rate; break; } if (j > rate && j < rate * 30) { run = Math.abs(d[j]) < 2e-4 ? run + 1 : 0; gap = Math.max(gap, run); } } for (let s = 0; s < secs; s += 2) { let m = 0; for (let j = s * rate; j < (s + 2) * rate; j++) m = Math.max(m, Math.abs(d[j])); peaks.push(+m.toFixed(3)); } out[rate] = { bad, gap: +(gap / rate).toFixed(2), er: [...er], peaks }; }
  return out;
};
