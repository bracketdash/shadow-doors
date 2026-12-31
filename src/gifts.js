// The big things Rowan learns, when, and the pop-up that teaches each one. They're kept well apart, so there's time to enjoy one before the next.
"use strict";
(() => {
  const P = G.player, I = G.input, U = Math, $ = (s) => document.querySelector(s), X = (G.gifts = { all: false, got: {}, on: null }); // all: everything, for the tests. got: how long he'd been playing when he learned each
  // GAP: the least time between two, in seconds of play. If one is due sooner, it waits
  X.SLAM = 4; X.TRIPLE = 9; X.GAP = 600;
  const sealed = () => G.DOORS.filter((d) => d.state === "sealed").length, WHEN = { slam: () => P.lv >= X.SLAM, glider: () => sealed() >= 2, triple: () => P.lv >= X.TRIPLE, engine: () => G.story.visits > 0 || G.story.final !== "hidden" }; // An engine is no use without the sail
  // The gauntlet has all of it, and the first lesson none
  X.has = (id) => { const d = G.space?.door; return X.all || (d?.tutorial ? false : !!d?.practice || X.got[id] !== undefined); };
  X.saved = () => ({ ...X.got });
  // From a save made before they were kept apart: he has whatever he had then
  X.load = (l) => { X.got = l ? { ...l } : {}; X.on = null; still = 0; $("#learn").classList.remove("on"); }; X.old = () => { X.load(Object.fromEntries([["slam", P.lv >= 3], ["triple", P.lv >= 5], ["glider", sealed() > 0], ["engine", WHEN.engine()]].filter((q) => q[1]).map((q) => [q[0], 0]))); };

  // ---- What each pop-up says: buttons, then what they do ----
  const LIST = {
    slam: { name: "Ground slam", say: "Straight down out of the air, onto everything underneath.", rows: () => [
      ["y a", "Jump, then press it in the air"],
      ["", "<b>Height:</b> the further you drop, the harder and wider it hits"],
      ["a", "<b>Charge:</b> hold it in the air for up to three seconds. A full charge hits almost three times as hard"],
      ["", "<b>The two multiply,</b> so charge it from as high up as you can get"]] },
    glider: { name: "Glider", say: "The sail inside the staff opens whenever he's off the ground.", rows: () => [
      ["y b", "Jump, then press it in the air. Press it again to fold the sail"],
      ["ls", "Left and right to turn. Push forward to dive and pick up speed"],
      ["ls", "Pull back to climb. That costs speed, so it only lasts until you slow down"],
      X.has("slam") ? ["a", "Slam straight out of it. You'll be a long way up"] : ["x", "Attack straight out of it"]] },
    triple: { name: "Triple jump", say: "Three jumps in a row, and the last one goes right up.", rows: () => [
      ["y y y", "Keep running, and jump again just as you land. Then once more"],
      ["", "The third goes about twice as high as a double jump, even with a quick tap"],
      ["a", "It's a fine way to start a slam: height makes it hit harder"]] },
    engine: { name: "Powered flight", say: "With the Doorwright's key tied under it, the glider really flies.", rows: () => [
      ["y b", "Open it as before. Any jump is enough to take off"],
      ["ls", "Pull back and climb for as long as you like. It never runs down"],
      ["l3", "Go faster. Press it again and again to cross the island in no time"],
      ["", "From up there it's easy to spot black clouds. There's an open door under every one"]] },
  };
  X.LIST = LIST;
  let still = 0, age = 0, looks = "", kept = "play";
  const draw = () => { const q = LIST[X.on], k = (l) => l.split(" ").filter(Boolean).map((b) => G.pads.btn(b)).join(" "); $("#learn").innerHTML = `<div><small>New ability</small><h2>${q.name}</h2><p>${q.say}</p><ul>${q.rows().map(([b, t]) => `<li><span>${k(b)}</span><em>${t}</em></li>`).join("")}</ul><button>${I.touch && !I.pad ? "" : `${G.pads.btn("a", true)} `}Got it</button></div>`; $("#learn button").onclick = close; looks = G.pads.look(); };
  const close = () => { if (!X.on) return; X.on = null; $("#learn").classList.remove("on"); I.eat(); G.mode = "play"; G.audio.play("ok"); G.hud.arrive(); G.story.save(); };
  X.tell = (id) => { X.on = id; age = 0; G.mode = "learn"; I.eat(); P.vel.set(0, 0, 0); G.audio.play("full"); I.rumble(0.3, 0.6, 260); draw(); $("#learn").classList.add("on"); };
  // While it's up, nothing else moves. It can't be closed by a button that was already being mashed
  X.show = (dt) => { age += dt; if (G.pads.look() !== looks) draw(); if (age < 0.6) return I.eat(); if (["a", "b", "x", "y", "menu", "view"].some((k) => I.hit[k])) close(); };
  const give = (id) => { still = 0; X.got[id] = G.story.secs; const then = () => X.tell(id); if (id === "glider") G.scenes.glider(then); else if (id === "engine") G.scenes.engine(then); else then(); G.story.save(); };
  // Once nobody's fighting and he's on his feet. The two out of the story need open sky, and come with a scene
  X.step = (dt, busy) => {
    const d = G.space.door; if (X.all || G.mode !== "play" || d?.tutorial || d?.practice) return; if (busy || G.foes.fight || !P.grounded || P.state !== "ground" || P.ride || P.act?.clip.dance || G.drama.busy() || G.towns.busy()) { still = 0; return; } if ((still += dt) < 1.2) return;
    const due = (id) => X.got[id] === undefined && WHEN[id]() && (id !== "engine" || X.got.glider !== undefined), out = G.space.outside;
    if (G.story.secs - U.max(-X.GAP, ...Object.values(X.got)) < X.GAP) return; for (const id of ["slam", "glider", "engine", "triple"]) if (due(id)) return id === "slam" || id === "triple" || (out && !G.story.owed() && !G.story.due()) ? give(id) : null; /* In that order: the triple jump doesn't push in front of the sail */
  };
})();
