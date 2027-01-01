// The debug menu, on the ~ key. It moves the story about, changes the rules and goes anywhere. The game stands still while it's open.
// The story only ever changes through a save (S.data and S.restore), so the game ends up just as it would after loading one, and anything can be undone.
"use strict";
(() => {
  const P = G.player, W = G.world, S = G.story, I = G.input, U = Math, X = (G.debug = { on: false }), K = G.tweak, $ = (s) => document.querySelector(s), BEFORE = "shadow-doors-2-before", SLOT = "shadow-doors-2-slot";
  const clone = (o) => JSON.parse(JSON.stringify(o)), read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } }, write = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { say("This browser won't let the page keep anything"); } };

  // ---- Changing the game ----
  let hist = [], film = null; // film: how things were before a scene was put on just to watch it
  const snap = () => clone(film && G.scenes.on ? film : S.data()), side = () => G.mode === "title" || !!G.space.door?.practice, count = (d) => d.doors.filter((s) => s === "sealed").length;
  // A load sets him down a little above the spot, to be safe. With the game standing still he'd never drop back, and would creep up with every change, so he goes exactly where he was. If he hasn't moved, the camera stays too
  const load = (d) => { const c = G.cam, { yaw, pitch } = c, [x, y, z] = d.spot, here = G.space.outside && G.mode === "play" && U.hypot(x - P.pos.x, y - P.pos.y, z - P.pos.z) < 0.01; S.restore(d); if (P.pos.y - y < 0.051) P.pos.y = P.peak = y; if (here) { c.yaw = yaw; c.pitch = pitch; } };
  // Your own game, from before the first change, until you put it back or let it go
  const keep = () => { const d = side() ? S.saved() : snap(); if (d && !read(BEFORE)) write(BEFORE, { at: Date.now(), data: d }); };
  // Into the real game, on his feet, from wherever this was opened
  const ready = () => {
    if (side()) { G.tutorial.stop(); S.saved() ? S.load() : S.fresh(); } else if (G.mode !== "play") load(snap()); film = null;
    for (const s of ["#title", "#gameover"]) $(s).style.display = "none"; G.hud.quiet(); I.eat();
  };
  const remember = (what, data, soft) => { hist.push({ what, data, soft }); if (hist.length > 40) hist.shift(); };
  // A save has to make sense: the last door is only there once the other sixteen are shut
  const tidy = (d) => { if (count(d) === G.DOORS.length) { d.visits = 3; if (d.final === "hidden") d.final = "open"; } else d.final = "hidden"; return d; };
  const edit = (what, f, then) => { keep(); ready(); const d = snap(); remember(what, clone(d)); const n = tidy(f(d) || d); load(n); S.wait = 1.5; S.save(); then?.(); say(what); };
  // What Rowan is and knows can change where he stands, even in the middle of a fight. key: a slider being dragged is one change
  let held = "", heldT = 0; const live = (what, f, key = "") => { if (G.mode === "title") ready(); if (!side()) keep(); const now = performance.now(); if (!key || key !== held || now - heldT > 1200) remember(what, snap(), true); held = key; heldT = now; f(); S.save(); say(what); };
  const level = (lv, exp = 0) => { const k = P.hp / P.max; P.lv = lv; P.exp = exp; P.max = G.maxHp(lv); P.hp = U.max(1, U.round(P.max * (k || 1))); };
  const undo = () => { const h = hist.pop(); if (!h) return; held = ""; if (h.soft) { level(h.data.lv, h.data.exp); G.gifts.load(h.data.gifts); G.combos.load(h.data.combos); } else { keep(); ready(); load(h.data); } S.save(); say(`Undone: ${h.what}`); };
  X.edit = edit; X.undo = undo; X.snap = snap;

  // ---- The story, moment by moment. n: doors shut, v: visits over, w: waves of doors open ----
  const LV = [1, 4, 5, 6, 7, 8, 9, 10, 10, 11, 12, 13, 13, 14, 15, 16, 17], open = (w) => G.DOORS.some((d) => d.wave === w && d.state !== "dormant"), ORDER = G.DOORS.map((d, i) => [d.wave, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[1]);
  const MOMENTS = (X.MOMENTS = [
    { name: "The first night", say: "Five doors open", n: 0, v: 0, w: 0, done: () => true, then: () => G.scenes.opening(() => {}) },
    { name: "Someone with a key", say: "Three doors shut, three more open", n: 3, v: 0, w: 0, done: () => open(1) },
    { name: "The Doorwright, first fight", say: "Five doors shut", n: 5, v: 0, w: 1, done: () => S.visits > 0 },
    { name: "Four more doors", say: "And who's been opening them", n: 5, v: 1, w: 1, done: () => open(2) },
    { name: "The Doorwright, second fight", say: "Nine doors shut", n: 9, v: 1, w: 2, done: () => S.visits > 1 },
    { name: "The Biscuit", say: "The toy boat, then the last four doors", n: 9, v: 2, w: 2, done: () => open(3), then: () => G.scenes.after(2, () => {}) },
    { name: "The Doorwright, third fight", say: "Thirteen doors shut", n: 13, v: 2, w: 3, done: () => S.visits > 2 },
    { name: "The voice", say: "What's been asking for doors", n: 13, v: 3, w: 3, done: () => S.sealed() > 13, then: () => G.scenes.after(3, () => {}) },
    { name: "The First Door opens", say: "All sixteen shut", n: 16, v: 3, w: 3, done: () => S.final === "sealed", then: () => G.scenes.lastDoor(() => W.refresh()) },
    { name: "The last fight", say: "In the room at the end", n: 16, v: 3, w: 3, done: () => S.final === "sealed", then: () => { G.temple.enter(G.LAST); G.temple.last(); } },
    { name: "The ending", say: "The last door shuts", n: 16, v: 3, w: 3, done: () => S.final === "sealed", then: () => shut(G.LAST) },
  ]);
  let match = true; const jump = (m) => { edit(`Went to: ${m.name}`, (d) => {
    const shut = new Set(ORDER.slice(0, m.n)); G.DOORS.forEach((q, i) => { d.doors[i] = shut.has(i) ? "sealed" : q.wave <= m.w ? "open" : "dormant"; d.found[i] = +(shut.has(i) || (q.wave <= m.w && q.loud)); }); d.visits = m.v; d.final = m.n === 16 ? "open" : "hidden"; d.mark = null; d.spot = [G.START.x, W.ground(G.START.x, G.START.z) + 0.05, G.START.z]; d.yaw = 0.35;
    if (match) { d.lv = LV[m.n]; d.exp = 0; d.gifts = Object.fromEntries([["slam", d.lv >= G.gifts.SLAM], ["glider", m.n >= 2], ["triple", d.lv >= G.gifts.TRIPLE], ["engine", m.v > 0]].filter((q) => q[1]).map((q) => [q[0], d.gifts[q[0]] ?? 0])); }
  }, m.then); X.close(); };
  X.jump = jump;
  // A scene on its own. Afterwards everything is as it was
  const watch = (name, f) => { ready(); film = snap(); G.temple.leave(); const back = film, home = () => { film = null; load(back); }; X.close(); f(home); };
  const sealedScene = (n, id) => (then) => G.scenes.play(G.scenes.sealed(n, { id }), then), lesson = (id) => (then) => { then(); G.gifts.tell(id); };
  const SCENES = (X.SCENES = [["Opening", (t) => G.scenes.opening(t)], ["Doors, 2nd wave", (t) => G.scenes.wave(1, t)], ["Doors, 3rd wave", (t) => G.scenes.wave(2, t)], ["Doors, 4th wave", (t) => G.scenes.wave(3, t)], ...G.TOWNS.map((t) => [`${t.name} wakes`, sealedScene(0, t.door)]), ["The sail", (t) => G.scenes.glider(t)], ["The key", (t) => G.scenes.engine(t)], ["6 doors shut", sealedScene(6)], ["10 doors shut", sealedScene(10)], ["14 doors shut", sealedScene(14)], ["The Biscuit", (t) => G.scenes.after(2, t)], ["The voice", (t) => G.scenes.after(3, t)], ["The First Door", (t) => { S.final = "open"; G.scenes.lastDoor(t); }], ["The ending", (t) => { S.final = "sealed"; G.scenes.ending(t); }]]), LESSONS = Object.entries(G.gifts.LIST).map(([id, q]) => [q.name, lesson(id)]);

  // ---- Doors ----
  const STATES = [["dormant", "Not yet"], ["dark", "Hidden"], ["open", "Open"], ["sealed", "Shut"]], stateOf = (d) => (d.state === "open" && !d.found ? "dark" : d.state), put = (d, i, v) => { d.doors[i] = v === "dark" ? "open" : v; d.found[i] = +(v === "open" || v === "sealed"); };
  const setDoor = (q, v) => edit(`${q.name}: ${STATES.find((s) => s[0] === v)[1].toLowerCase()}`, (d) => put(d, q.i, v)), allDoors = (what, v) => edit(what, (d) => G.DOORS.forEach((q, i) => put(d, i, v)));
  const place = (x, z, yaw = 0) => { if (!G.space.outside) G.temple.leave(); G.clearShots(); P.act = null; P.fold(); P.put(x, U.max(-0.5, W.space.top(x, z)) + 0.05, z, yaw); W.settle(); };
  const travel = (what, x, z, yaw) => { keep(); ready(); remember(`Travel to ${what}`, snap()); place(x, z, yaw); S.save(); say(`Now at ${what}`); };
  const goDoor = (q) => travel(q.name, q.x, q.z + 7, 0);
  const enter = (q) => { if (q.state !== "open") { if (q.final) allDoors("Shut all sixteen", "sealed"); else setDoor(q, "open"); if (q.final && S.final !== "open") edit("Opened the First Door", (d) => { d.final = "open"; }); } else ready(); S.save(); X.close(); G.temple.enter(q); };
  // The way it goes when he does it himself: the card, the dance, and whatever the story has next
  const shut = (q) => { if (G.space.outside) { G.hud.fade(); G.clearShots(); P.fold(); G.temple.out(q); W.settle(); } S.seal(q); };
  const finish = () => { keep(); ready(); const g = G.space.door || S.near(), q = g?.door || g; if (!q) return say("There's no open door to shut"); if (S.boss()) return say("Not with the Doorwright here"); remember(`Shut the ${q.name.replace("The ", "")}`, snap()); X.close(); shut(q); };
  const rooms = () => G.space.rooms || [], beat = () => { let n = 0; for (const e of [...G.space.enemies]) { if (e.gone || e.beaten) continue; n++; if (e.boss) { e.talk = false; e.hp = 0; G.foes.onBoss(e); } else G.foes.banish(e); } return n; };
  // The room he's in finishes by itself once nothing more is coming
  const clearRoom = () => { ready(); const l = rooms().filter((q) => q.on); beat(); if (S.boss()) return say("He's beaten. Finish him"); for (const q of l) q.wave = 998; say(l.length ? "This room is clear" : "No fight going on in here"); };
  const toEnd = () => { ready(); const sp = G.space, e = sp.exit.position; for (const f of [...sp.enemies]) G.foes.remove(f); for (const q of rooms()) if (q.on) q.wave = 998; else q.done = true; sp.check = { x: 0, y: e.y - 3.2, z: e.z + 4.8 }; sp.killY = sp.check.y - 16; P.act = null; P.put(0, sp.check.y + 0.05, sp.check.z, 0); say("At the end of this door"); };
  const sealHere = () => { const q = G.space.door; keep(); ready(); remember(`Shut the ${q.name.replace("The ", "")}`, snap()); X.close(); S.seal(q); };

  // ---- Shades ----
  let many = 3; const spawn = (kind) => { if (G.mode !== "play") ready(); let n = 0; for (let i = 0; i < many; i++) for (let k = 0; k < 14; k++) { const a = P.yaw + (i - (many - 1) / 2) * 0.42 + G.rand(-0.15, 0.15) * k, l = G.rand(6, 9) - k * 0.25, x = P.pos.x - U.sin(a) * l, z = P.pos.z - U.cos(a) * l, y = G.foes.floorAt(x, z, P.pos.y + 1.2); if (U.abs(y - P.pos.y) > 3 || (G.space.outside && y < 0.3)) continue; G.foes.spawn(kind, G.v3(x, y, z), { pop: true, aware: true, wait: 0.6 + i * 0.2 }); n++; break; } say(n ? `${n} ${NAME(kind)}${n > 1 ? "s" : ""} waiting for you` : "There's no room for them here"); };
  const NAME = (k) => k[0].toUpperCase() + k.slice(1);

  // ---- Flying about: straight through everything, faster on RT or with sprint held. main.js calls tick before he moves ----
  X.tick = (dt) => {
    if (K.storm && P.rage <= 0) P.heat = 100; if (!K.fly) return false; const m = I.move, c = G.cam, v = 24 * (I.held.l3 || I.held.rt ? 5 : 1), sy = U.sin(c.yaw), cy = U.cos(c.yaw), p = c.pitch, f = -m.y, up = (I.held.y ? 1 : 0) - (I.held.a ? 1 : 0), to = P.pos;
    to.x += (-sy * U.cos(p) * f + cy * m.x) * v * dt; to.z += (-cy * U.cos(p) * f - sy * m.x) * v * dt; to.y += (U.sin(p) * f + up) * v * dt; if (G.space.outside) { to.y = G.clamp(to.y, W.ground(to.x, to.z), 600); const l = U.hypot(to.x, to.z), far = W.SIZE * 0.6; if (l > far) { to.x *= far / l; to.z *= far / l; } }
    if (U.hypot(m.x, m.y) > 0.1) P.yaw = G.dampAng(P.yaw, c.yaw + U.atan2(-m.x, -m.y), 8, dt); P.vel.set(0, 0, 0); P.act = P.glide = P.ride = null; P.grounded = false; P.state = "air"; P.safe = 0.5; P.peak = to.y; P.pose(dt); return true;
  };

  // ---- Rules ----
  const pick = (l) => l.map((v) => [v, v === 1 ? "Normal" : v > 999 ? "One hit" : `×${v}`]), CLOCK = (t) => { const h = t < 0.76 ? 6 + (t / 0.76) * 12 : 18 + ((t - 0.76) / 0.24) * 12, m = U.floor(h * 60) % 1440; return `${String(U.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
  const BADGE = { power: (v) => (v > 999 ? "one hit" : `blows ×${v}`), speed: (v) => `run ×${v}`, jump: (v) => `jump ×${v}`, pace: (v) => `game speed ×${v}`, sky: (v) => (v === "clear" ? "clear sky" : "dark sky"), storm: () => "endless Storm", fly: () => "flying", still: () => "clock stopped", frozen: () => "shades frozen", calm: () => "no packs", bare: () => "" }, NORMAL = clone(K);
  const cheats = () => [G.settings.god ? "can't be hurt" : "", ...Object.keys(BADGE).filter((k) => K[k] !== NORMAL[k]).map((k) => BADGE[k](K[k]))].filter(Boolean), any = () => G.settings.god || Object.keys(BADGE).some((k) => K[k] !== NORMAL[k]);
  const landed = () => { if (!G.space.outside && P.state === "air") { const c = G.space.check; P.put(c.x, c.y + 0.05, c.z, 0); } }; // Not left in the middle of a wall
  const rule = (k, v) => { K[k] = v; if (k === "fly" && !v) landed(); badge(); }, normal = () => { const f = K.fly; Object.assign(K, NORMAL); G.settings.god = false; if (f) landed(); badge(); say("Everything's back to normal"); };
  const badge = () => { const l = cheats(); $("#cheats").textContent = l.length ? `Debug: ${l.join(", ")}` : ""; document.body.classList.toggle("bare", K.bare); }; X.normal = normal;

  // ---- What it's made of. Each piece knows how to show how things are now, so the page is never rebuilt under the mouse ----
  let page = null, sync = []; const el = (tag, cls = "", html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; }, fresh = () => { for (const f of sync) f(); }, act = (f) => { G.audio.play("ok"); f(); if (X.on) fresh(); };
  const row = (label, note) => { const r = el("div", "row", `<span>${label}${note ? `<small>${note}</small>` : ""}</span>`); r.dataset.nav = label; return r; };
  // With a controller, A on a row (a click nobody made) and left and right move it along
  const bare = (r, f) => { r.onclick = (e) => { if (e.target === r && !e.isTrusted) f(); }; return r; };
  const seg = (label, note, opts, get, set) => { const r = row(label, note), g = el("div", "seg"); for (const [v, t] of opts) { const b = el("button", "", t); b.onclick = () => act(() => set(v)); g.append(b); sync.push(() => { const on = get() === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); } r.append(g); const by = (d, round) => { const i = opts.findIndex((o) => o[0] === get()) + d; if (round || opts[i]) act(() => set(opts[(i + opts.length) % opts.length][0])); }; r.adjust = (d) => by(d); return bare(r, () => by(1, true)); };
  const flip = (label, note, get, set) => { const b = el("button", "row flip", `<span>${label}${note ? `<small>${note}</small>` : ""}</span><i></i>`); b.dataset.nav = label; b.onclick = () => act(() => set(!get())); sync.push(() => { b.classList.toggle("yes", !!get()); b.setAttribute("aria-pressed", !!get()); }); return b; };
  const slide = (label, note, [lo, hi, step], show, get, set) => { const r = row(label, note), i = el("input"), o = el("b", "val"); Object.assign(i, { type: "range", min: lo, max: hi, step }); i.setAttribute("aria-label", label); i.oninput = () => { set(+i.value); fresh(); }; r.append(i, o); r.adjust = (d) => { set(G.clamp(+(get() + d * step).toFixed(3), lo, hi)); fresh(); }; sync.push(() => { i.value = get(); o.textContent = show(get()); }); return r; };
  const chips = (l, cls = "") => { const d = el("div", `chips ${cls}`); for (const [t, f] of l) { const b = el("button", "", t); b.dataset.nav = t; b.onclick = () => act(f); d.append(b); } return d; }, head = (t, note) => el("h4", "", `${t}${note ? `<small>${note}</small>` : ""}`), when = (e, f) => { sync.push(() => { e.hidden = !f(); }); return e; };

  const PAGES = {
    Story: () => {
      const l = el("div", "moments"); MOMENTS.forEach((m) => { const b = el("button", "row", `<i></i><span>${m.name}<small>${m.say}</small></span>`); b.dataset.nav = m.name; b.onclick = () => act(() => jump(m)); sync.push(() => { const now = MOMENTS.find((q) => !q.done()); b.classList.toggle("done", m.done()); b.classList.toggle("now", m === now); }); l.append(b); });
      return [head("Go to a moment", "It happens right away. Earlier ones undo everything after them"), flip("Set his level and abilities to match", "What he'd have by then. Off, he keeps his own", () => match, (v) => { match = v; }), l,
        head("Change one thing"), seg("Fights with the Doorwright over", "The next one comes once enough doors are shut", [[0, "0"], [1, "1"], [2, "2"], [3, "3"]], () => S.visits, (v) => edit(`Fights over: ${v}`, (d) => { d.visits = v; })), when(seg("The First Door", "Only there once all sixteen are shut", [["open", "Open"], ["sealed", "Shut"]], () => S.final, (v) => edit(`The First Door: ${v === "open" ? "open" : "shut"}`, (d) => { d.final = v; })), () => S.final !== "hidden"),
        ...G.TOWNS.map((t) => seg(t.name, `Favor: ${G.towns.TASK[t.id].name.toLowerCase()}`, [[0, "New"], [2, "Done"], [3, "Rewarded"]], () => (t.task === 1 ? 0 : t.task), (v) => edit(`${t.name}'s favor: ${v ? (v === 2 ? "done" : "rewarded") : "not done"}`, (d) => { const q = d.towns[t.id]; q[1] = v; if (v) { q[0] = 1; d.doors[G.DOORS.findIndex((x) => x.id === t.door)] = "sealed"; d.found[G.DOORS.findIndex((x) => x.id === t.door)] = 1; } else q[2] = {}; }))),
        seg("Carved stones", "", [[0, "None read"], [1, "All read"]], () => (G.stones.count() === 0 ? 0 : G.stones.all() ? 1 : -1), (v) => edit(v ? "Read every stone" : "No stones read", (d) => { d.stones = d.stones.map(() => v); })), seg("Chests", "", [[0, "None found"], [1, "All found"]], () => { const n = G.courses.chests.filter((c) => c.lit).length; return n === 0 ? 0 : n === G.courses.chests.length ? 1 : -1; }, (v) => edit(v ? "Found every chest" : "No chests found", (d) => { d.lit.s = d.lit.s.map(() => v); })),
        head("Watch a scene", "Only to look at. Nothing changes"), chips(SCENES.map(([t, f]) => [t, () => watch(t, f)])), head("See a pop-up"), chips(LESSONS.map(([t, f]) => [t, () => watch(t, f)]))];
    },
    Doors: () => {
      const inside = el("div"), t = head(""); sync.push(() => { t.textContent = G.space.door ? `You're behind the ${G.space.door.name.replace("The ", "")}` : ""; }); inside.append(t, chips([["Clear this room", clearRoom], ["Go to the end", toEnd], ["Shut it now", sealHere], ["Leave", () => { ready(); G.temple.leave(); }]])); const tally = head("All sixteen"); sync.push(() => { tally.innerHTML = `All sixteen<small>${S.sealed()} shut</small>`; });
      return [when(inside, () => G.space.door && !G.space.door.practice), head("Shut one the real way", "With its scene, the dance, and whatever the story has next"), chips([["Shut the closest door", finish]]), tally, chips([["Shut them all", () => allDoors("Shut all sixteen", "sealed")], ["Open them all", () => allDoors("Opened all sixteen", "open")], ["Back to the first night", () => edit("Doors as on the first night", (d) => G.DOORS.forEach((q, i) => put(d, i, q.wave ? "dormant" : q.loud ? "open" : "dark")))]]),
        ...G.DOORS.map((q) => { const r = seg(q.name, q.land, STATES, () => stateOf(q), (v) => setDoor(q, v)), g = el("div", "go"); for (const [n, f] of [["Go there", goDoor], ["Enter", enter]]) { const b = el("button", "", n); b.onclick = () => act(() => f(q)); g.append(b); } r.append(g); r.classList.add("door"); return bare(r, () => act(() => enter(q))); }),
        head("The First Door", "Going in shuts the other sixteen"), chips([["Go there", () => travel("the First Door", G.FINAL.x, G.FINAL.z + 4, 0)], ["Enter", () => enter(G.LAST)]])];
    },
    Rowan: () => [head("Level"), slide("Level", "", [1, G.LEVELS, 1], (v) => v, () => P.lv, (v) => live(`Level ${v}`, () => level(v), "lv")), el("p", "about"), chips([["Heal", () => { P.hp = P.max; say("Back to full health"); }]]),
      head("Abilities", "One you turn off is learned again when the story gets to it"), ...Object.entries(G.gifts.LIST).map(([id, q]) => flip(q.name, "", () => G.gifts.got[id] !== undefined, (v) => live(`${q.name} ${v ? "on" : "off"}`, () => { if (v) { G.gifts.got[id] = 0; if (id === "engine") G.gifts.got.glider ??= 0; } else { delete G.gifts.got[id]; if (id === "glider") delete G.gifts.got.engine; } }))),
      seg("Combos", "", [[0, "None found"], [1, "All found"]], () => (G.combos.known.size === 0 ? 0 : G.combos.known.size === G.combos.list.length ? 1 : -1), (v) => live(v ? "Found every combo" : "No combos found", () => G.combos.load(v ? G.combos.list.map((c) => c.id) : []))),
      head("Cheats", "These last until you reload the page"), flip("Can't be hurt", "", () => G.settings.god, (v) => { G.settings.god = v; badge(); }), flip("Endless Storm", "The gold ring is always full", () => K.storm, (v) => rule("storm", v)), flip("Fly through anything", "Look where you want to go. Jump and spin go up and down, sprint goes faster", () => K.fly, (v) => { if (G.mode !== "play") ready(); rule("fly", v); }),
      seg("His blows", "", pick([0.5, 1, 3, 1e6]), () => K.power, (v) => rule("power", v)), seg("How fast he runs", "", pick([0.5, 1, 2, 3]), () => K.speed, (v) => rule("speed", v)), seg("How high he jumps", "", pick([0.5, 1, 2, 4]), () => K.jump, (v) => rule("jump", v))],
    Shades: () => [head("Bring some in"), seg("How many", "", [[1, "1"], [3, "3"], [6, "6"], [10, "10"]], () => many, (v) => { many = v; }), chips(Object.keys(G.foes.KIND).filter((k) => k !== "boss").sort().map((k) => [NAME(k), () => spawn(k)]), "even"), head("The ones here"), chips([["Beat them all", () => { if (G.mode !== "play") ready(); const n = beat(); say(n ? `${n} beaten` : "There's nobody here"); }]]), flip("Freeze them", "", () => K.frozen, (v) => rule("frozen", v)), flip("No packs out on the land", "Doors still have their guards inside", () => K.calm, (v) => { rule("calm", v); if (v && G.space.outside && !S.boss()) G.foes.clear(); }), seg("Difficulty", "The same as in Settings", [["relaxed", "Relaxed"], ["normal", "Normal"], ["hard", "Hard"]], () => G.settings.level, (v) => { G.settings.level = v; G.saveSettings(); }), el("p", "about", "For the Doorwright, pick one of his fights on the Story page.")],
    World: () => [head("Time and weather"), slide("Time of day", "", [0, 0.995, 0.005], CLOCK, () => W.time, (v) => { W.time = v; }), chips([["Dawn", () => { W.time = 0.03; }], ["Noon", () => { W.time = 0.38; }], ["Dusk", () => { W.time = 0.74; }], ["Midnight", () => { W.time = 0.88; }]]), flip("Stop the clock", "", () => K.still, (v) => rule("still", v)), seg("Sky", "Open doors bring the dark", [["auto", "As it is"], ["clear", "Clear"], ["dark", "Dark"]], () => K.sky, (v) => rule("sky", v)),
      head("The game"), seg("Game speed", "", pick([0.25, 0.5, 1, 2]), () => K.pace, (v) => rule("pace", v)), flip("Hide everything on screen", "For pictures", () => K.bare, (v) => rule("bare", v)), flip("Show the numbers", "Frames a second, where he is, and what he's doing", () => nums, (v) => { nums = v; $("#nums").style.display = v ? "block" : "none"; })],
    Travel: () => {
      const box = el("div", "chart"), c = el("canvas"), tip = el("p", "about", "Click anywhere to go there."); c.width = c.height = 960; box.append(c); const x = c.getContext("2d"), px = (v) => (v / W.SIZE + 0.5) * 960, SPOTS = () => [...G.DOORS.map((d) => ({ x: d.x, z: d.z + 7, at: d, name: d.name, draw: () => G.hud.door(x, d.state === "dormant" ? { state: "open", found: false } : d, 1.5), dim: d.state === "dormant" })), ...G.TOWNS.map((t) => ({ x: t.x, z: t.z + 4.6, at: t, name: t.name, draw: () => G.hud.town(x, G.towns.awake(t), 1.5) })), ...G.RUINS.map((r) => ({ x: r.x, z: r.z, at: r, name: r.name, draw: () => { x.strokeStyle = "#fff"; x.lineWidth = 3; x.setLineDash([6, 4]); x.beginPath(); x.arc(0, 0, 10, 0, 7); x.stroke(); x.setLineDash([]); } })), { x: G.FINAL.x, z: G.FINAL.z + 4, at: G.LAST, name: "The First Door", draw: () => G.hud.door(x, { state: S.final === "sealed" ? "sealed" : "open", found: true }, 2) }];
      const near = (e) => { const r = c.getBoundingClientRect(), wx = ((e.clientX - r.x) / r.width - 0.5) * W.SIZE, wz = ((e.clientY - r.y) / r.height - 0.5) * W.SIZE; let b = null, bd = (16 / r.width) * W.SIZE; for (const s of SPOTS()) { const d = U.hypot(s.at.x - wx, s.at.z - wz); if (d < bd) { bd = d; b = s; } } return b || { x: wx, z: wz, name: G.regionAt(wx, wz)?.name || (W.ground(wx, wz) < 0 ? "the sea" : "this spot"), any: true }; };
      c.onmousemove = (e) => { const s = near(e); tip.textContent = `Go to ${s.name}`; }; c.onmouseleave = () => { tip.textContent = "Click anywhere to go there."; }; c.onclick = (e) => { const s = near(e); act(() => travel(s.name, s.x, s.z, s.any ? P.yaw : 0)); };
      sync.push(() => { G.hud.refreshVeil(); x.clearRect(0, 0, 960, 960); x.drawImage(W.picture, 0, 0, 960, 960); x.drawImage(G.hud.veil, 0, 0, 960, 960); for (const s of SPOTS()) { x.save(); x.globalAlpha = s.dim ? 0.5 : 1; x.translate(px(s.at.x), px(s.at.z)); s.draw(); x.restore(); } const m = G.space.outside ? P.pos : G.space.door.practice ? G.START : G.space.door; x.save(); x.translate(px(m.x), px(m.z)); x.rotate(-P.yaw); x.fillStyle = "#ffd25a"; x.strokeStyle = "#1c1330"; x.lineWidth = 5; x.beginPath(); x.moveTo(0, -19); x.lineTo(13, 14); x.lineTo(0, 6); x.lineTo(-13, 14); x.closePath(); x.stroke(); x.fill(); x.restore(); });
      return [box, tip, head("Villages"), chips(G.TOWNS.map((t) => [t.name, () => travel(t.name, t.x, t.z + 4.6)])), head("Old rings"), chips(G.RUINS.map((r) => [r.name, () => travel(r.name, r.x, r.z)])), head("Great climbs"), chips(G.REGIONS.map((q) => [q.name, () => travel(q.name, q.spot.x, q.spot.z + q.spot.r + 6)]))];
    },
    Saves: () => {
      const day = (t) => new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), about = (q) => `Level ${q.data.lv}, ${count(q.data)} doors shut. ${day(q.at)}`, info = el("p", "about"), mine = chips([["Put my game back", back], ["Keep things as they are now", () => { write(BEFORE, null); say("This is your game now"); }]]); sync.push(() => { const b = read(BEFORE); info.textContent = b ? `Kept from before your first change here. ${about(b)}.` : "Nothing's been changed. The moment you change something, your game as it was is kept here."; });
      return [head("Your own game"), info, when(mine, () => read(BEFORE)), head("Places to come back to", "They stay until you save over them"), ...[1, 2, 3].map((n) => { const r = el("div", "row slot", "<span></span>"), g = el("div", "go"), s = el("button", "", "Save here"), l = el("button", "", "Load"); s.dataset.nav = `save${n}`; l.dataset.nav = `load${n}`; s.onclick = () => act(() => { ready(); write(SLOT + n, { at: Date.now(), data: snap() }); say(`Saved in slot ${n}`); }); l.onclick = () => act(() => { const q = read(SLOT + n); if (q) edit(`Loaded slot ${n}`, () => q.data); }); g.append(s, l); r.append(g); sync.push(() => { const q = read(SLOT + n); r.firstChild.innerHTML = `Slot ${n}<small>${q ? about(q) : "Empty"}</small>`; l.disabled = !q; }); return r; })];
    },
  };
  const back = () => { const b = read(BEFORE); if (!b) return; ready(); remember("Put your game back", snap()); load(b.data); S.save(); write(BEFORE, null); say("Your game is back as it was"); };
  X.back = back;

  // ---- The panel ----
  const box = el("aside", "", '<header><h3>Debug</h3><button class="x" aria-label="Close">✕</button></header><nav></nav><main></main><footer><p role="status"></p><button class="undo">Undo</button><button class="calm">Turn off cheats</button></footer>'); box.id = "debug"; box.setAttribute("aria-label", "Debug menu"); document.body.append(box, Object.assign(el("div"), { id: "cheats" }), Object.assign(el("pre"), { id: "nums" }));
  const tabs = box.querySelector("nav"), main = box.querySelector("main"), status = box.querySelector("footer p"), HINT = "~ or Esc closes this"; let let0 = null, note = ""; const say = (t) => { note = t; status.textContent = t; };
  for (const k of Object.keys(PAGES)) { const b = el("button", "", k); b.onclick = () => { G.audio.play("menu"); show(k); }; tabs.append(b); }
  box.querySelector(".x").onclick = () => X.close(); { const u = box.querySelector(".undo"), c = box.querySelector(".calm"); u.dataset.nav = "undo"; c.dataset.nav = "calm"; u.onclick = () => act(undo); c.onclick = () => act(normal); }
  const show = (k) => { page = k; sync = []; main.innerHTML = ""; main.append(...PAGES[k]()); main.scrollTop = 0; for (const b of tabs.children) { b.classList.toggle("on", b.textContent === k); b.setAttribute("aria-pressed", b.textContent === k); }
    sync.push(() => { const u = box.querySelector(".undo"), h = hist.at(-1); u.disabled = !h; u.title = h ? h.what : ""; box.querySelector(".calm").hidden = !any(); const a = page === "Rowan" && main.querySelector(".about"); if (a) a.textContent = `Health ${U.ceil(P.hp)} of ${P.max}. Strength ${U.round(G.power(P.lv) * 100)}%.`; }); fresh(); G.menu.use(box, null); };
  X.show = show;
  // It opens over anything but the settings you got to from the title. Closing it goes on from right there
  X.open = () => { if (X.on || document.getElementById("loading") || (G.mode === "menu" && G.menu.title)) return; if (G.mode === "menu") G.menu.close(); const locked = !!document.pointerLockElement; let0 = { menu: G.menu.hold(), locked }; X.on = true; document.exitPointerLock?.(); I.eat(); say(HINT); box.classList.add("on"); document.body.classList.add("debugging"); G.audio.wake?.(); G.audio.play("ok"); show(page || "Story"); };
  X.close = () => { if (!X.on) return; X.on = false; box.classList.remove("on"); document.body.classList.remove("debugging"); document.activeElement?.blur?.(); let0.menu(); I.eat(); if (let0.locked && G.mode === "play") try { $("#game").requestPointerLock()?.catch?.(() => {}); } catch {} };
  box.onmousemove = () => box.classList.remove("keys");
  // Every frame while it's open: the land behind it keeps up, so you see what you change
  X.step = (dt) => {
    if (I.hit.menu || I.hit.b) { G.audio.play("back"); return X.close(); } if (I.hit.lb || I.hit.rb) { const l = Object.keys(PAGES), d = I.hit.rb || !I.pad ? 1 : -1; G.audio.play("menu"); return show(l[(l.indexOf(page) + d + l.length) % l.length]); } if (I.pad || I.held.up || I.held.down) box.classList.add("keys"); G.menu.nav(dt);
    if (G.mode === "play") { P.pose(0); G.cam.update(dt); if (G.space.outside) { const t = W.time; W.update(dt, G.camera, P.pos); W.time = t; } }
    G.audio.update(G.space.outside ? W.g || 0 : 0.6, false, G.space.outside ? W.wet : 0);
  };
  addEventListener("keydown", (e) => { if (e.code !== "Backquote" || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); X.on ? X.close() : X.open(); });

  // ---- The numbers ----
  let nums = false, frames = 0, was = performance.now(); X.count = () => { if (!nums) return; frames++; const now = performance.now(); if (now - was < 400) return; const v = U.hypot(P.vel.x, P.vel.z), d = G.space.door; $("#nums").textContent = `${U.round((frames * 1000) / (now - was))} fps\n${P.pos.toArray().map((q) => q.toFixed(1)).join("  ")}\n${d ? d.name : G.regionAt(P.pos.x, P.pos.z)?.name || "The middle of the island"}\n${P.act ? P.act.name || P.act.kind : P.state}, ${v.toFixed(1)} m/s\n${G.space.enemies.length} shades`; frames = 0; was = now; };
})();
