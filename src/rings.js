// Ten brass rings for the staff. He can wear two, and each changes how he fights instead of making a number bigger. Trials in the ruins and people in the villages give them (trials.js, tales.js).
"use strict";
(() => {
  const P = G.player, F = G.fx, U = Math, X = (G.rings = { got: new Set(), worn: [], hits: 0 }), power = () => G.power(P.lv), S = () => G.story.tale;
  const LIST = (X.LIST = [
    { id: "echo", name: "Echo ring", color: 0x7ff7ff, does: "A perfect dodge sends a shock out all round you" },
    { id: "kite", name: "Kite ring", color: 0x9fe08a, does: "Sprint into a shade and you bowl it over" },
    { id: "glass", name: "Glass ring", color: 0xd8f0ff, does: "A perfect dodge turns every bolt near you back on whoever sent it" },
    { id: "anchor", name: "Anchor ring", color: 0x8fa4c8, needs: "slam", does: "While you charge a slam or come down with one, nothing knocks you out of it, and hits hurt half as much" },
    { id: "thorn", name: "Thorn ring", color: 0xb48bff, needs: "slam", does: "A slam lands again a second later, half as hard" },
    { id: "ember", name: "Ember ring", color: 0xff8a3a, does: "The last blow of a combo bursts, and catches everyone close by" },
    { id: "feather", name: "Feather ring", color: 0xffffff, does: "Hits you land in the air give back a little health" },
    { id: "twin", name: "Twin ring", color: 0xffd25a, does: "The last blow of a combo on the ground flies on ahead of you" },
    { id: "fisher", name: "Net ring", color: 0x58b7c9, needs: "slam", does: "Charging a slam in the air draws the shades in under you" },
    { id: "tide", name: "Tide ring", color: 0x4f8fff, does: "In the Storm, every shade you send back makes it last longer" },
  ]), of = (id) => LIST.find((q) => q.id === id);
  X.of = of; X.has = (id) => X.worn.includes(id) && !G.space.door?.tutorial;
  X.wear = (id) => { const i = X.worn.indexOf(id); if (i >= 0) X.worn.splice(i, 1); else { X.worn.push(id); if (X.worn.length > 2) X.worn.shift(); } show(); };
  X.give = (id) => { const q = of(id); if (!q || X.got.has(id)) return; X.got.add(id); if (X.worn.length < 2) { X.worn.push(id); show(); } G.hud.card(q.name, "A ring for the staff", q.does); G.audio.play("full"); F.ring(P.mid(), 3, q.color, 0.7); F.puff(P.mid(), { n: 30, color: [q.color, 0xffffff], speed: 5, up: 2, size: 0.26, life: 0.8 }); if (!X.worn.includes(id)) G.hud.toast("You're wearing two already", "Change them in the pause menu, under Staff rings"); };
  X.saved = () => ({ got: [...X.got], worn: [...X.worn] });
  X.load = (d) => { X.got = new Set((d?.got || []).filter(of)); X.worn = (d?.worn || []).filter((id) => X.got.has(id)).slice(0, 2); act = slam = null; later.length = 0; kite.clear(); seen = S().perfect; sent = P.sent; show(); };
  // On the staff itself: a band of color either side of his hands
  const bands = [0.36, -0.36].map((y) => { const m = new THREE.Mesh(G.geo.cyl(0.042, 0.042, 0.05, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.y = y; m.visible = false; P.rig.weapon.add(m); return m; });
  const show = () => bands.forEach((m, i) => { const q = of(X.worn[i]); m.visible = !!q; if (q) m.material.color.setHex(q.color); });

  // ---- What they do ----
  let act = null, slam = null, seen = 0, sent = 0; const later = [], kite = new Map(), around = (at, r, tall = 2.5) => G.space.enemies.filter((e) => !e.gone && !e.talk && G.flat(e.pos, at) < r + e.r && U.abs(e.pos.y - at.y) < tall), away = (e, at) => { const d = G.v3(e.pos.x - at.x, 0, e.pos.z - at.z); return d.lengthSq() < 0.01 ? G.v3(0, 0, 1) : d.normalize(); };
  const hit0 = G.foes.hit, hurt0 = P.hurt, shock = (at, r, dmg, o, not) => { for (const e of around(at, r)) if (e !== not && G.reaches(P.pos, e, P.floor)) hit0(e, { dmg, from: "back", dir: away(e, at), knock: 9, lift: 4, heavy: true, air: false, ...o }); };
  G.foes.hit = (e, o) => {
    const was = e.hp, done = hit0(e, o); if (done !== true) return done; const a = P.act;
    if (!P.grounded && a?.kind === "attack" && X.has("feather") && P.hp > 0 && was > 0) { P.hp = U.min(P.max, P.hp + P.max * 0.012); F.puff(P.mid(), { n: 3, color: [0x7dff8a, 0xffffff], speed: 1.5, up: 1.5, size: 0.18, life: 0.5 }); }
    if (a?.kind === "attack" && (a.name === "finish" || a.name === "airEnd") && !a.ember && X.has("ember")) { a.ember = true; const c = G.v3(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z); F.ring(c, 3.6, 0xff8a3a, 0.4); F.puff(c, { n: 34, color: [0xff8a3a, 0xffd98a, 0xff5a1e], speed: 9, up: 2, size: 0.34, life: 0.5 }); G.audio.play("burst", e.pos); shock(e.pos.clone(), 3.4, 13 * power(), { knock: 7 }, e); }
    return done;
  };
  P.hurt = (n, from, push, up) => {
    const a = P.act; if (X.has("anchor") && a?.kind === "attack" && a.name === "slam" && G.mode === "play" && P.safe <= 0 && P.state !== "dead") { const d = n * 0.5 * (G.hurts[G.settings.level] || G.hurts.normal); if (d < P.hp) { if (!G.settings.god) P.hp -= d; P.safe = 0.6; X.hits++; P.calm = 4; G.audio.play("clang"); G.hud.flash = U.max(G.hud.flash, 0.5); F.burst(P.mid(), 0x8fa4c8, 1.2); return true; } }
    const done = hurt0(n, from, push, up); if (done) X.hits++; return done;
  };
  X.update = (dt) => {
    // A perfect dodge
    if (S().perfect !== seen) { const more = S().perfect > seen; seen = S().perfect; if (more && X.has("echo")) { F.ring(P.pos.clone().setY(P.pos.y + 0.3), 6, 0x7ff7ff, 0.5, true); G.audio.play("thump"); shock(P.pos.clone(), 5.5, 15 * power(), { knock: 10, lift: 5 }); } if (more && X.has("glass")) for (const s of G.shots) if (!s.mine && s.pos.distanceTo(P.pos) < 10) { G.foes.bounce(s); G.audio.play("reflect"); } }
    // Shades sent back in the Storm
    if (P.sent !== sent) { const n = P.sent - sent; sent = P.sent; if (n > 0 && P.rage > 0 && X.has("tide")) P.rage = U.min(9, P.rage + 0.55 * n); }
    // The last blow goes on without him
    const a = P.act; if (a !== act) act = a; if (a?.kind === "attack" && a.name === "finish" && !a.twin && a.f && a.t / a.clip.dur > (a.clip.hit?.[0] || 0.4) && X.has("twin")) { a.twin = true; F.crescent(P.pos, a.f, a.clip.mirrored, 14 * power()); }
    // A slam, and then another where it landed
    if (P.slammed !== slam) { slam = P.slammed; if (slam && X.has("thorn")) later.push({ t: 0.95, at: P.pos.clone(), ...slam }); }
    for (let i = later.length - 1; i >= 0; i--) { const q = later[i]; if ((q.t -= dt) > 0) { if (U.random() < dt * 30) { const k = U.random() * 6.283; F.puff(G.v3(q.at.x + U.cos(k) * q.r, q.at.y + 0.15, q.at.z + U.sin(k) * q.r), { n: 1, color: 0xb48bff, speed: 0.4, up: 1.6, size: 0.22, life: 0.5 }); } continue; } later.splice(i, 1); F.ring(q.at.clone().setY(q.at.y + 0.3), q.r, 0xb48bff, 0.45, true); F.puff(q.at, { n: 30, color: [0xb48bff, 0xffffff], speed: 7, up: 4, size: 0.32, life: 0.5 }); G.audio.play("boom"); shock(q.at, q.r, q.dmg * 0.5 * power(), { from: "up", lift: 6 }); }
    // Reeling them in
    if (a?.charging && a.name === "slam" && X.has("fisher")) for (const e of around(P.pos, 10, 60)) { if (e.boss || e.tough || e.fly) continue; const d = G.flat(e.pos, P.pos); if (d < 1.2) continue; const v = G.v3(P.pos.x - e.pos.x, 0, P.pos.z - e.pos.z).setLength(U.min(9, d * 3)); G.move({ pos: e.pos, vel: v, r: e.r, h: e.h, step: 0.5 }, dt, e.sp); if (U.random() < dt * 14) F.puff(e.pos, { n: 1, color: 0x58b7c9, speed: 0.5, up: 1, size: 0.25, life: 0.4 }); }
    // Running them down
    for (const [e, t] of kite) t - dt > 0 && !e.gone ? kite.set(e, t - dt) : kite.delete(e);
    const v = U.hypot(P.vel.x, P.vel.z); if (v > 9.5 && P.grounded && P.sprint && !a && !P.ride && X.has("kite")) for (const e of around(P.pos, 0.9)) { if (kite.has(e) || e.born > 0) continue; kite.set(e, 1.2); const f = G.v3(P.vel.x / v, 0, P.vel.z / v); P.safe = U.max(P.safe, 0.35); hit0(e, { dmg: U.min(30, 6 + v * 0.5) * power(), from: "side", dir: f, knock: U.min(20, 7 + v * 0.4), lift: 6, heavy: true, air: false }); F.burst(G.v3(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z), 0x9fe08a, 1.4, f); G.audio.play("crack", e.pos); G.input.rumble(0.5, 0.3, 90); P.chain++; P.chainT = 2.8; G.stop = U.max(G.stop, 0.03); }
  };
})();
