// The music. Every land and village has a tune of its own, and a fight there plays the same tune in a minor key, with more of the band joining in as it heats up.
// One tune belongs to Tam, the Doorwright's boy. It's in the title, behind the doors and at the end. His father has one too, and each time they meet, the boy's pushes further into it.
"use strict";
(() => {
  const X = (G.score = { heat: 0, name: "" }), U = Math, N = (n) => 440 * 2 ** ((n - 69) / 12);
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], MIX = [0, 2, 4, 5, 7, 9, 10], SAND = [0, 1, 4, 5, 7, 8, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
  // Eight bars of eight, and eight more to follow them (more). 1 to 7 are the notes of the scale, a to g the same an octave up, E F G the three just below. - holds, . rests
  const T = (X.tunes = {
    home: { key: 67, scale: MAJ, bpm: 88, lead: "flute", back: "harp", tune: "3--21-23 5---.... 6--54-32 2---.... 3--21-23 5--a..65 6-5-3-21 1---....", more: "5-5-6-5- 3---2-1- 4-4-5-4- 2---.... 5-5-6-a- 7-6-5--- 4-3-2-G- 1---...." },
    trail: { key: 65, scale: MAJ, bpm: 96, lead: "guitar", back: "guitar", tap: "x...x.x.", tune: "1-3-5-3- 6-5-3--- 2-3-4-6- 5---.... 1-3-5-a- b-a-6--- 5-4-2-G- 1---....", more: "6-6-5-3- 4---3--- 2-4-6-4- 3---.... 6-6-a-6- 5-4-3--- 2-3-4-2- 1---...." },
    river: { key: 62, scale: MIX, bpm: 80, lead: "harp", back: "harp", tune: "5--6a--- 6-5-3-2- 3--56--- 5---.... a--b5--- 6-5-4-3- 2--3G-2- 1---....", more: "3--45--- 4-3-2--- 2--34--- 3---.... 6--7a--- 7-6-5--- 4--32-G- 1---...." },
    hearth: { key: 69, scale: DOR, bpm: 90, lead: "fiddle", back: "harp", tune: "1-2-3-5- 4-3-1--- 1-2-3-7- 5---.... 6-5-4-5- 3-4-1--- 2-3-2-G- 1---....", more: "5-6-7--- 6-5-4--- 4-5-6-4- 5---.... 7-6-5-3- 4-5-4--- 3-2-1-G- 1---...." },
    glass: { key: 64, scale: LYD, bpm: 78, lead: "bell", back: "bell", tune: "5---4--- 7---.... 3---4-5- 2---.... 5---4--- a---7-5- 4---3--- 1---....", more: "3---5--- a---7--- 6---5-4- 3---.... 2---4--- 6---5-4- 3---2--- 1---...." },
    caps: { key: 62, scale: DOR, bpm: 104, lead: "marimba", back: "marimba", tap: "x..x..x.", tune: "1.3.5.3. 4.2.1... 1.3.5.7. 5---.... 7.5.4.3. 4.2.1.G. 1.3.2.1. 1---....", more: "5.5.6.5. 7.5.4... 4.4.5.4. 3---.... 5.6.7.a. 7.5.4.2. 3.1.2.G. 1---...." },
    dunes: { key: 64, scale: SAND, bpm: 82, lead: "reed", back: "guitar", tap: "x.xx.xx.", tune: "5---6-54 5---.... 4-3-4-32 1---.... 5---6-7a 7-6-5--- 4-32-1-2 1---....", more: "1---2-32 1---.... 3-4-5-43 2---.... 5---a-76 5-4-3--- 2-32-1-2 1---...." },
    bloom: { key: 62, scale: MAJ, bpm: 84, lead: "koto", back: "harp", tune: "5-6-a--- 6-5-3--- 2-3-5-6- 5---.... a-b-c--- b-a-6--- 5-3-2-3- 1---....", more: "3-5-6-5- 3-2-1--- 2-3-5-3- 2---.... 6-a-b-a- 6-5-3--- 2-3-2-E- 1---...." },
    ash: { key: 60, scale: MIN, bpm: 72, lead: "strings", back: "guitar", tap: "x.....x.", tune: "1---3--- 2---1-G- 1---5--- 4---.... 6---5--- 3---2-1- G---1-2- 1---....", more: "5---4--- 3---2-3- 4---3--- 2---.... 5---6--- 7---5-3- 2---G-2- 1---...." },
    ice: { key: 71, scale: MIN, bpm: 68, lead: "flute", back: "bell", tune: "5------- 3---4--- 2------- ........ 5---7--- a---7-5- 4---2--- 1-------", more: "3---5--- 4------- 3---2--- 1---.... 6---5--- 3---4-5- 2------- 1-------" },
    storm: { key: 57, scale: MIN, bpm: 76, lead: "strings", back: "low", tap: "x.....x.", tune: "1--5--4- 3---1--- 1--5--7- 6---.... 6--5--4- 3--2--1- G--1--2- 1---....", more: "3--4--5- 6---5--- 4--3--2- 5---.... a--7--5- 6--4--3- 2--1--G- 1---...." },
    fen: { key: 64, scale: DOR, bpm: 70, lead: "reed", back: "marimba", tune: "1---2-3- 1---.... 5---4-3- 2---.... 1---2-3- 6---5--- 3-2-G-2- 1---....", more: "3---4-5- 4---.... 2---3-4- 3---.... 5---6-5- 4---3--- 2-1-G-2- 1---...." },
    amber: { key: 65, scale: MIX, bpm: 86, lead: "fiddle", back: "guitar", tap: "x...x...", tune: "3-5-6--- 5-3-2--- 3-5-7-6- 5---.... a--7-6-- 5-3-2--- 3-2-1-G- 1---....", more: "6--5-3-- 5---6--- 4--3-2-- 3---.... 6-7-a--- 7-6-5--- 4-3-2-G- 1---...." },
    spring: { key: 67, scale: LYD, bpm: 80, lead: "harp", back: "bell", tune: "1-3-5--- 4---3--- 2-4-6--- 5---.... 7--6-5-- 4---2--- 3-2-1-2- 1---....", more: "5-4-3--- 6---5--- 4-3-2--- 3---.... 5-7-a--- 7--5-4-- 3-4-2--- 1---...." },
    cairnhold: { key: 62, scale: DOR, bpm: 98, lead: "fiddle", back: "low", tap: "x..xx...", tune: "1-1-5-4- 3-4-5--- 7-6-5-3- 4---.... 1-1-5-4- 3-2-1--- G-1-2-G- 1---....", more: "5-5-7-6- 5-4-5--- 4-4-6-5- 3---.... 5-5-a-7- 6-5-4--- 3-2-1-G- 1---...." },
    lanternford: { key: 65, scale: MAJ, bpm: 108, lead: "squeeze", back: "guitar", tap: "x.x.x.x.", tune: "5-5-6-5- 3---1--- 4-4-5-4- 2---.... 5-5-6-5- a---6--- 5-4-3-2- 1---....", more: "3-3-4-3- 1---3--- 2-2-3-2- 5---.... a-a-b-a- 6---5--- 4-3-2-G- 1---...." },
    pinehollow: { key: 69, scale: DOR, bpm: 94, lead: "fiddle", back: "guitar", tap: "x...x.x.", tune: "1-234--- 3-212--- 1-235--- 4---.... 5-6-7-5- 4-323--- 2-1-G-2- 1---....", more: "5-675--- 4-543--- 3-454--- 2---.... a-7-6-5- 7-654--- 3-2-1-2- 1---...." },
    redwell: { key: 67, scale: MIX, bpm: 100, lead: "guitar", back: "guitar", tap: "x.xxx.x.", tune: "1-3-5-6- 7-6-5--- 4-5-6-4- 5---.... 7-6-5-6- 4-3-1--- 2-3-4-2- 1---....", more: "5-5-7-6- 5-4-3--- 4-4-6-5- 3---.... 7-a-7-6- 5-6-5--- 4-3-2-G- 1---...." },
    gullhaven: { key: 62, scale: MAJ, bpm: 112, lead: "squeeze", back: "harp", tap: "x.x.x.x.", tune: "1-1-5-5- 6-5-3--- 4-4-3-2- 2---.... 1-1-5-5- 6-a-6--- 5-4-3-2- 1---....", more: "3-3-5-5- 6-a-6--- 5-5-4-4- 3---.... 3-3-5-5- 6-b-a--- 7-6-5-2- 1---...." },
    tam: { key: 69, scale: MIN, bpm: 74, lead: "box", back: "box", tune: "3-2-1--- 5-4-3--- 6-5-3-1- 2---.... 3-2-1--- 5-7-a--- 7-5-4-2- 1---....", more: "5-5-6--- 5-3-1--- 4-4-5--- 2---.... 5-6-7--- a-7-5-3- 4-3-2-G- 1---...." },
    // The Doorwright's own: a man at his bench who can't put down the hammer. The same key as the boy's, so one can run into the other
    wright: { key: 57, scale: HARM, bpm: 84, lead: "strings", back: "low", tap: "x..x.x..", tune: "1-1-G-1- 3---2-1- 1-1-3-4- 5---.... 6-6-5-3- 4---3-2- 1-2-3-G- 1---....", more: "5---5-4- 3-4-5--- 6---5-4- 3---.... a---7-6- 5-4-3--- 2-3-2-G- 1---...." },
    // Behind the doors: something quick and curious, then the boy's tune, slow and far off, with holes in it
    deep: { key: 64, scale: MIN, bpm: 92, lead: "box", back: "marimba", tap: "x.....x.", tune: "1-5-3-5- 1-5-4-2- 3-7-5-7- 4---.... 6-5-4-3- 5-4-3-1- 2-4-3-G- 1---....", more: "5-3-1-3- 6-4-2-4- 7-5-3-5- 2---.... a-7-5-3- 6-5-4-2- 3-2-1-G- 1---...." },
    climb: { key: 62, scale: DOR, bpm: 100, lead: "marimba", back: "harp", tap: "x..x..x.", tune: "1--3--5- 6-5-3--- 1--3--7- 5---.... 7--6--5- 4-5-3--- 2--4--3- 1---....", more: "5--7--a- 7-6-5--- 4--6--7- 5---.... 3--5--6- 7-5-4--- 3--2--G- 1---...." },
    dark: { key: 62, scale: MIN, bpm: 66, lead: "box", back: "harp", thin: 0.8, tune: "3-2-1--- ........ 5-4-3--- ........ 6-5-3-1- 2------- ........ ........" },
    big: { key: 60, scale: MIN, bpm: 138, lead: "strings", back: "low", tune: "1--1--2- 1--1--G- 1--1--3- 4--3--2- 5--5--6- 5--4--3- 4--3--2- 1---G-1-", more: "5--5--6- 5--5--4- 3--3--4- 5--4--3- a--a--7- 6--5--4- 5--4--2- 1---G-1-" },
  });
  const steps = (s) => [...s.replace(/ /g, "")], deg = (c) => { const i = "EFG1234567abcdefg".indexOf(c); return i < 0 ? null : i - 3; };
  const note = (t, scale, d) => t.key + scale[((d % 7) + 7) % 7] + 12 * U.floor(d / 7);
  for (const k in T) {
    const t = T[k]; t.name = k; t.parts = [t.tune, t.more].filter(Boolean).map((text) => {
      const l = steps(text), notes = [], chords = []; l.forEach((c, i) => { const d = deg(c); if (d === null) return; let n = 1; while (l[i + n] === "-") n++; notes.push([i, d, n]); });
      // Chords that fit the tune: whichever holds most of each bar's notes, home at both ends, never the same three times running
      for (let b = 0; b < 8; b++) { let best = 0, bs = -1; for (const r of [0, 3, 4, 5, 1, 2]) { let s = r === 0 ? 0.3 : 0.1 - r * 0.01; if (chords[b - 1] === r) s -= 0.8; for (const [i, d, n] of notes) if (i >> 3 === b && [0, 2, 4].includes((((d - r) % 7) + 7) % 7)) s += n * (i % 4 ? 0.6 : 1); if (s > bs) { bs = s; best = r; } } chords.push(b === 0 || b === 7 ? 0 : best); } return { notes, chords };
    }); Object.assign(t, t.parts[0]);
  }
  // What plays each note
  const play = (q, name, f, len, vol, at, out) => { const o = (x) => ({ out, ...x }), t = q.tone; ({
    flute: () => { t(f, f, len * 1.15, vol, "triangle", at, o({ rise: 0.05 })); t(f * 2, f * 2, len, vol * 0.16, "sine", at, o({ rise: 0.07 })); }, bell: () => { t(f, f, len + 1.3, vol * 0.8, "sine", at, o({ rise: 0.002 })); t(f * 2.76, f * 2.76, 0.5, vol * 0.2, "sine", at, o({ rise: 0.001 })); }, box: () => { t(f * 2, f * 2, len + 0.8, vol * 0.7, "sine", at, o({ rise: 0.001 })); t(f * 6.1, f * 6.1, 0.13, vol * 0.13, "sine", at, o({ rise: 0.001 })); },
    marimba: () => { t(f, f, 0.34, vol * 1.3, "sine", at, o({ rise: 0.002 })); t(f * 3.9, f * 3.9, 0.06, vol * 0.3, "sine", at, o({ rise: 0.001 })); }, harp: () => { t(f, f, len + 0.7, vol, "triangle", at, o({ rise: 0.003 })); }, koto: () => { t(f * 1.012, f, len + 0.5, vol, "sawtooth", at, o({ rise: 0.002, cut: 3200, cut1: 500, drop: 0.07 })); }, guitar: () => { t(f, f, U.min(len, 0.5) + 0.3, vol * 0.8, "sawtooth", at, o({ rise: 0.003, cut: 2100, cut1: 380 })); },
    reed: () => { t(f * 0.985, f, len * 1.1, vol * 0.75, "sawtooth", at, o({ rise: 0.04, cut: 1700, cut1: 1000, q: 3, drop: 0.09 })); }, squeeze: () => { for (const k of [1, 1.006]) t(f * k, f * k, len, vol * 0.34, "square", at, o({ rise: 0.03, cut: 1900, cut1: 1300 })); }, fiddle: () => { for (const k of [1, 1.004]) t(f * k * 0.99, f * k, len * 1.1, vol * 0.45, "sawtooth", at, o({ rise: 0.06, cut: 2500, cut1: 1500, drop: 0.08 })); },
    strings: () => { for (const k of [0.997, 1.004]) t(f * k, f * k, len * 1.25, vol * 0.6, "sawtooth", at, o({ rise: 0.09, cut: 1300, cut1: 700 })); }, low: () => { t(f / 2, f / 2, len + 0.8, vol, "triangle", at, o({ rise: 0.02 })); },
  })[name](); };

  // ---- Where you are ----
  // In the open, and behind the doors, one tune follows another
  const WALK = [T.home, T.trail, T.river, T.hearth], DOOR = [T.deep, T.climb, T.dark]; let turn = 0;
  X.where = () => { const p = G.player.pos; if (G.mode === "title" || G.scenes.on || G.story.final === "sealed" && G.story.boss()) return T.tam; if (!G.space.outside) return G.space.door?.practice ? T.home : DOOR[turn % 3]; const v = G.TOWNS.find((q) => U.hypot(q.x - p.x, q.z - p.z) < q.r + 16); if (v) return T[v.id]; const r = G.regionAt(p.x, p.z); return r ? T[r.id] : WALK[turn % 4]; };
  let cur = null, step = 0, pass = 0, rest = 0, ease = 0; X.fresh = () => { cur = null; step = pass = rest = ease = 0; };
  // What he's up to joins in, a little at a time: drums and a walking bass for speed, high strings up in the air, a slow double knock with shades about, and less of everything at night
  const mood = (X.mood = { pace: 0, sky: 0, dread: 0, night: 0 }), feel = () => {
    const P = G.player, W = G.world, out = G.space.outside, on = G.mode === "play" || G.mode === "menu", v = U.hypot(P.vel.x, P.vel.z), up = out ? P.pos.y - W.ground(P.pos.x, P.pos.z) : 0; let n = 0; if (on) for (const e of G.space.enemies) if (!e.gone && G.flat(e.pos, P.pos) < 55) n++;
    const to = { pace: on ? G.clamp((v - 11) / 9) : 0, sky: on && P.glide ? G.clamp((up - 6) / 16) : 0, dread: on ? U.max(G.clamp(n / 4), out ? G.clamp(((W.g || 0) - 0.25) * 1.6) : 0) : 0, night: out ? W.U.uNight.value : 0 }; for (const k in to) mood[k] += (to[k] - mood[k]) * (to[k] > mood[k] ? 0.45 : 0.25);
  };
  // One eighth of a calm bar. Gives back how long it lasts
  X.calm = (q, at, loud = 1) => {
    // The first half, the second, and the first again, then quiet for a while, then the next one
    if (rest > 0) { rest--; if (X.where() !== cur) rest = 0; else if (rest) return 0.25; else turn++; }
    if (step % 8 === 0) { feel(); const w = X.where(); if (w !== cur) { const first = !cur; cur = w; step = 0; pass = 0; X.name = w.name; if (!first) return 60 / w.bpm; } } const t = cur, i = step % 64, bar = i >> 3, e = i % 8, len = 30 / t.bpm, out = q.mus, { notes, chords } = t.parts[pass === 1 ? t.parts.length - 1 : 0], r = chords[bar], m = mood, far = pass === 2 && bar % 2, sing = ease <= 0, lift = m.night > 0.6 && t.key > 64 ? -12 : 0;
    // The chord under it swells and is gone before the bar is out, so nothing hums on underneath
    if (!e) for (const d of [r, r + 2, r + 4]) { const f = N(note(t, t.scale, d) - (note(t, t.scale, d) > 69 ? 12 : 0)); q.tone(f, f, len * 5.5, 0.02 * loud, "triangle", at, { out, rise: len * 1.5 }); }
    if (t.thin === undefined ? e % 2 === 0 && U.random() < 0.72 - m.night * 0.25 : U.random() < 0.4) play(q, t.back, N(note(t, t.scale, r + [0, 4, 7, 4, 9, 7, 4, 2][e]) - 12), len * 1.6, 0.034 * loud, at, out);
    if (t.tap?.[e] === "x" && m.night < 0.75) { q.tone(e % 4 ? 190 : 120, e % 4 ? 120 : 62, 0.09, (e ? 0.05 : 0.1) * loud, "sine", at, { out, rise: 0.001 }); }
    if (m.pace > 0.15) { const k = m.pace * loud; if (e % 2 === 0) { const f = N(note(t, t.scale, r + [0, 4, 7, 4][e / 2]) - (t.key > 64 ? 24 : 12)); q.tone(f, f, len * 1.5, 0.075 * k, "triangle", at, { out, rise: 0.006 }); } if (e % 4 === 0) q.tone(130, 58, 0.11, 0.13 * k, "sine", at, { out, rise: 0.001 }); q.hiss(7000, 6000, 0.035, (e % 2 ? 0.022 : 0.011) * k, "highpass", at, 1, { out }); }
    if (m.sky > 0.1 && e % 4 === 0) { const f = N(note(t, t.scale, r + (e ? 4 : 0)) + (t.key > 64 ? 0 : 12)); play(q, "strings", f, len * 3.4, 0.022 * m.sky * loud, at, out); }
    if (m.dread > 0.2 && !e) for (const d of [0, 0.2]) q.tone(74, 42, 0.2, (d ? 0.1 : 0.15) * m.dread * loud, "sine", at + d, { out, drop: 0.08, rise: 0.003 });
    if (sing) for (const [k, d, n] of notes) if (k === i && (!t.thin || U.random() < t.thin)) play(q, t.lead, N(note(t, t.scale, d) + lift), n * len * 0.96, 0.075 * loud * (1 - m.night * 0.2), at + U.random() * 0.012, out);
    // The last time round, every other bar has an echo an octave up
    if (far && sing) for (const [k, d, n] of notes) if (k === i && n > 1) play(q, "bell", N(note(t, t.scale, d) + 12), len, 0.018 * loud, at + len, out);
    if (ease > 0) ease--; if (++step % 64 === 0 && ++pass >= 3) { pass = 0; if (G.mode !== "title" && !G.scenes.on) rest = U.round(G.rand(24, 48)); else turn++; } return len;
  };

  // ---- A fight ----
  const BASS = "x..x..x.x..x..x.", KICK = "x.....x...x.....", FILL = "x.....x.x.x...x."; let beat = 0, song = null, up = 0, minor = MIN, part = 0;
  // Which tune comes next, eight bars at a time. Against the Doorwright it's his to begin with, and by the end there's only the boy's
  const W0 = [T.wright, 0], W1 = [T.wright, 1], T0 = [T.tam, 0], T1 = [T.tam, 1], DUEL = { 1: [[W0, W1], [W0, W1], [W0, W1]], 2: [[W0, W1], [W0, T0], [W0, T0, W1, T1]], 2.5: [[W0, T0], [W0, T0, W1, T1], [T0, W0]], 3: [[W0, W1, T0], [T0, W0, T1, W1], [T0, T1]] };
  const score = (b, n) => { if (b) { const l = (DUEL[b.stage] || DUEL[3])[U.min(2, b.phase || 0)]; [song, part] = l[n % l.length]; } else part = song.more && n % 3 === 1 ? 1 : 0; };
  // How hard it's going: who's here, how the combo runs, how close he is to a Storm
  const heat = () => { const P = G.player, b = G.story.boss(); let n = 0, big = false; for (const e of G.space.enemies) if (!e.gone && e.aware && G.flat(e.pos, P.pos) < 20) { n += e.tough ? 3 : 1; big ||= e.tough && !e.boss; } return { big, k: b ? 0.45 + (b.phase || 0) * 0.25 : U.min(1, 0.12 + n * 0.07 + U.min(20, P.chain || 0) * 0.018 + P.heat * 0.0025) }; };
  X.start = () => { const b = G.story.boss(), w = X.where(), h = heat(); beat = 0; X.heat = h.k; song = b ? T.wright : h.big ? T.big : w === T.dark ? T.tam : w; rest = 0; up = 0; minor = song.scale === SAND || song.scale === DOR ? song.scale : MIN; score(b, 0); X.name = "fight " + song.name; };
  X.fight = (q, at) => {
    const b = G.story.boss(), rage = G.player.rage > 0; if (!song) X.start(); if (beat % 16 === 0) { const h = heat(); X.heat += (h.k - X.heat) * (h.k > X.heat ? 0.7 : 0.25); if (b) up = U.min(4, (b.phase || 0) * 2); else if (h.big && song !== T.big && beat % 64 === 0) { song = T.big; minor = MIN; } if (beat % 128 === 0 || (b && b.phase !== X.phase)) { beat -= beat % 128; score(b, b && b.phase !== X.phase ? 0 : beat >> 7); } X.phase = b ? b.phase : 0; if (b) minor = song === T.wright ? HARM : MIN; X.name = "fight " + song.name; }
    const bpm = b ? [0, 150, 158, 168][U.round(b.stage || 3)] : song === T.big ? 138 : 148, len = 15 / bpm, h = rage ? 1 : X.heat, i = beat % 16, bar = (beat >> 4) % 8, j = beat % 128, o = { out: q.fight }, low = song.key > 64 ? -24 : -12, tn = (d, s = 0) => N(note(song, minor, d) + s + up), { notes, chords } = song.parts[part], r = chords[bar], heavy = song === T.big;
    // Drums come first, then more of them
    if ((bar % 4 === 3 ? FILL : KICK)[i] === "x") { q.tone(150, 44, 0.17, 0.62, "sine", at, { ...o, drop: 0.05, rise: 0.001 }); q.hiss(3000, 1200, 0.012, 0.2, "bandpass", at, 1, o); } if (h > 0.2 && (i % 8 === 4 || (bar === 7 && i > 11))) { q.hiss(2100, 1300, 0.13, 0.34, "bandpass", at, 0.5, o); q.tone(210, 150, 0.08, 0.22, "triangle", at, o); } if (i % 2 === 0 && (h > 0.3 || i % 4 === 2) || h > 0.8) q.hiss(9000, 8000, i % 4 === 2 ? 0.05 : 0.02, i % 4 === 2 ? 0.045 : 0.028, "highpass", at, 1, o); if (heavy && (i === 0 || i === 3 || i === 6 || i === 14)) q.tone(84, 48, 0.3, 0.42, "sine", at, { ...o, drop: 0.12, rise: 0.001 }); if (h > 0.45 && (i === 10 || i === 13)) q.tone(98, 70, 0.14, 0.24, "sine", at, { ...o, drop: 0.06 });
    // His hammer, on an anvil somewhere
    if (b && song === T.wright && (i === 4 || i === 12 || i === 14)) for (const [k, v] of [[1, 0.05], [1.51, 0.032], [2.76, 0.018]]) q.tone(1180 * k, 1172 * k, i === 14 ? 0.12 : 0.24, v * (0.6 + h * 0.4), "sine", at, { ...o, rise: 0.001 });
    if (beat % 128 === 0 && beat) q.hiss(6500, 3500, 0.8, 0.12, "highpass", at, 0.7, o);
    if (BASS[i] === "x") q.tone(tn(r - 7, low), tn(r - 7, low), len * 1.8, 0.24, "sawtooth", at, { ...o, cut: 500 + h * 450, cut1: 160, q: 3 });
    if (h > 0.26) { const a = tn(r + [0, 2, 4, 7, 4, 2][i % 6], -12); q.tone(a, a, len * 1.5, (i % 4 === 0 ? 0.08 : 0.05) * (0.6 + h * 0.4), "sawtooth", at, { ...o, cut: 1300 + h * 1500, cut1: 700, q: 1.5 }); } if (i % 8 === 0) for (const d of [r, r + 2, r + 4]) q.tone(tn(d, -12), tn(d, -12), len * 7.5, 0.035, "sawtooth", at, { ...o, cut: 700 + h * 500, rise: 0.05 });
    // The tune, once it's worth singing about
    if (j % 2 === 0 && (h > 0.42 || b || (beat >> 7) % 2)) for (const [k, d, n] of notes) if (k === j / 2) { const f = tn(d, song.key > 66 ? 0 : 12 * (song.key < 63 && !heavy)); for (const s of [1, 1.005]) q.tone(f * s, f * s, n * 2 * len * 1.02, 0.066, "square", at, { ...o, cut: 2300, cut1: 1100, rise: 0.012 }); if (h > 0.75) q.tone(f * 2, f * 2, n * 2 * len, 0.03, "sawtooth", at, { ...o, cut: 3600, cut1: 1500, rise: 0.02 }); if (b && (b.stage || 3) > 2) play(q, "strings", f / 2, n * 2 * len, 0.06, at, q.fight); }
    beat++; return len;
  };
  // Won: the band lands together, back in the major
  X.over = (q, at) => { if (!song) return; const t = song; song = null; cur = null; step = pass = rest = 0; ease = 16; /* Two bars of only the harp, before anybody sings */ if (G.space.enemies.some((e) => !e.gone && e.aware) || G.player.state === "dead") return; for (const [n, v] of [[-24, 0.13], [-12, 0.1], [0, 0.07], [4, 0.05], [7, 0.05], [12, 0.045]]) q.tone(N(t.key + up + n), N(t.key + up + n), 1.7, v, "triangle", at + U.max(0, n) * 0.012, { out: q.mus, rise: 0.008 }); };
})();
