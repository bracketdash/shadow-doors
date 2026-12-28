// Every bug found in the big check, played through again. Paste after bot.js, then: bugs()
"use strict";
window.bugs = () => {
  const P = G.player, U = Math, out = [], ok = (n, v, x = "") => out.push(`${v ? "ok" : "BAD"} ${n} ${x}`), pad = bot.pad, frames = (n, f) => { for (let i = 0; i < n; i++) { if (f?.(i) === true) return i; G.frame(1 / 60); } return n; }, stick = (x, y) => { pad.axes[0] = x; pad.axes[1] = y; }, clear = () => { G.foes.clear(); G.clearShots(); };
  const land = () => { stick(0, 0); G.story.fresh(); $t(); bot.run(0.5); }, $t = () => { document.querySelector("#title").style.display = "none"; document.querySelector("#gameover").style.display = "none"; };
  const at = (dx = 0, dz = 0) => { const x = P.pos.x + dx, z = P.pos.z + dz; return G.v3(x, G.foes.floorAt(x, z, P.pos.y + 1), z); };
  // Bars: turn round after a few swings, and Y still lets go at once
  land(); G.temple.enter(G.DOORS.find((d) => d.id === "meadow")); bot.run(0.3);
  { const b = G.space.bars[0]; P.pos.set(b.p.x, b.p.y - 1.7, b.p.z); P.grounded = false; P.state = "air"; frames(4); const on = P.ride?.kind === "bar"; frames(160); const f = P.ride?.f; stick(0, 0); if (f) { const w = [-f.x, -f.z], c = G.cam.yaw; stick(w[0] * U.cos(c) - w[1] * U.sin(c), w[0] * U.sin(c) + w[1] * U.cos(c)); } frames(3); stick(0, 0); bot.set("y", 1); const n = frames(200, () => P.ride?.kind !== "bar"); bot.set("y", 0); ok("bar lets go after turning round", on && n < 60, `${n} frames`); }
  // A room can't be jumped over, and an open room keeps the door from sealing
  land(); G.temple.enter(G.DOORS.find((d) => d.id === "meadow")); bot.run(0.2); { const u = G.space.uses.find((q) => q.label === "Seal the door"); ok("no sealing with rooms left", !u.when()); for (const q of G.space.rooms) q.done = true; ok("sealing once they're clear", u.when()); }
  // Falling back to the start gives the air dodge back
  P.dashed = true; P.put(0, 0.1, 2); ok("air dodge comes back", !P.dashed);
  // Practice goes on past wave 23
  { G.story.practice(); bot.run(0.5); P.put(0, 0, -5); let bad = "", k = new Set(); for (let i = 0; i < 9000 && k.size < 30; i++) { P.hp = P.max; try { G.frame(1 / 60); } catch (e) { bad = e.message; break; } if (G.space.enemies.length) { k.add(G.space.rooms[0].wave); for (const e of [...G.space.enemies]) G.foes.remove(e); } } ok("practice past wave 23", !bad && k.size >= 28, `${k.size} waves ${bad}`); }
  // Beaten in the air: Rowan comes down. It saves, and starting again is quiet
  land(); { const r = G.RUINS[2]; P.put(r.x + 3, G.world.ground(r.x + 3, r.z) + 0.1, r.z); G.rifts.drop(); clear(); const e = G.rifts.list.find((q) => q.x === r.x); e.shut = 200; P.lv = 4; P.pos.y += 5; P.grounded = false; P.hp = 1; P.safe = 0; P.hurt(50, P.pos.clone().add(G.v3(1, 0, 0)), 7, 6); const y0 = P.pos.y; frames(80); const floor = G.foes.floorAt(P.pos.x, P.pos.z, P.pos.y + 1); ok("falls when beaten in the air", P.pos.y - floor < 0.3 && y0 - floor > 3, `${y0.toFixed(1)} to ${P.pos.y.toFixed(1)}, floor ${floor.toFixed(1)}`); ok("saves when beaten", G.story.saved().lv === 4); G.mode = "play"; G.story.retry(); $t(); frames(60); ok("starting again is quiet", !G.rifts.active && !G.space.enemies.length && e.shut > 0, `${G.flat(P.pos, e).toFixed(0)} m off`); }
  // The Doorwright can't be hit while he's talking
  land(); { const e = G.foes.spawn("shade", at(2), { aware: true, wait: 99 }); e.born = 0; e.talk = true; const hp = e.hp; for (let i = 0; i < 6; i++) { bot.tap("x"); bot.run(0.2); } ok("no hits during the talk", e.hp === hp && P.aimFor(6) !== e); clear(); }
  // EXP on time, even when a perfect dodge slows the rest
  land(); { const e = G.foes.spawn("imp", at(2), { aware: true, wait: 99 }); e.born = 0; frames(5); G.foes.banish(e, G.v3(1, 0, 0), 6); G.slowFoe = 3; const was = P.exp, n = frames(200, () => P.exp > was || G.fx.orbs?.length > 0 || !G.space.outside); let t = 0; frames(200, () => P.exp > was || (t++, false)); ok("exp on time in slow motion", t < 150, `${t} frames`); G.slowFoe = -9; }
  // Swimming ends a sprint, and stays at the top
  land(); { P.put(110, 0.4, 0); P.sprint = true; P.rush = 1; P.top = 35; stick(1, 0); frames(100); P.rig.root.updateMatrixWorld(true); const h = P.rig.j.head.getWorldPosition(G.v3()).y; ok("water ends a sprint", P.state === "swim" && P.rush < 0.05, `head at ${h.toFixed(2)}`); ok("swims at the surface", h > -0.05); stick(0, 0); }
  // Clicking the stick mid-swing doesn't turn the swing
  land(); { const e = G.foes.spawn("guard", at(2.2), { aware: true, wait: 99 }); e.born = 0; bot.tap("x"); frames(2); const y = P.yaw; stick(0, 1); bot.set("l3", 1); frames(2); bot.set("l3", 0); ok("a swing keeps its aim", !P.act || U.abs(G.wrap(P.yaw - y)) < 0.6, (P.yaw - y).toFixed(2)); ok("and the sprint still comes", P.sprint); stick(0, 0); clear(); }
  // Slams go through beside a ledge
  land(); G.temple.enter(G.DOORS.find((d) => d.id === "wood")); bot.run(0.2); { P.pos.set(0, 5, 2); P.grounded = false; P.state = "air"; P.vel.set(0, 0, 0); G.frame(1 / 60); bot.set("a", 1); frames(3); bot.set("a", 0); const slam = P.act?.name === "slam"; frames(60); ok("a slam lands", slam && P.grounded && !P.ride); }
  // Menus: a stick that's already pushed does nothing, up and down go round, shoulders change column
  land(); { const cur = () => document.querySelector("#menu .on")?.dataset.nav; stick(1, 0); frames(20); const s = G.settings.sens; bot.tap("menu"); frames(60); ok("a pushed stick is ignored", cur() === "Keep playing" && G.settings.sens === s, cur()); stick(0, 0); frames(4); bot.tap("rb"); frames(3); const c1 = cur(); bot.tap("rb"); frames(3); ok("shoulders change column", c1 === "sens" && cur() === "Keep playing", `${c1} ${cur()}`); bot.tap("rb"); stick(0, -1); frames(3); stick(0, 0); frames(3); ok("up from the top goes on", cur() !== "sens", cur()); bot.tap("b"); frames(3); ok("closes", G.mode === "play"); }
  // The tutorial's zipline waits for its turn, and a fight there stays on land
  { G.tutorial.start(() => {}); $t(); bot.run(0.3); P.put(0, 3.45, -66, 0); stick(0, -1); frames(60); ok("the line waits", P.ride?.kind !== "rail" && P.pos.z > -78, `z ${P.pos.z.toFixed(0)}`); stick(0, 0); G.tutorial.stop(); }
  // Nothing builds up from going in and out
  land(); { const geo = () => G.renderer.info.memory.geometries, d = G.DOORS[3], go = () => { G.temple.enter(d); bot.run(0.1); G.draw(); G.temple.leave(); bot.run(0.1); G.draw(); }; for (let i = 0; i < 3; i++) go(); const a = geo(), t = G.renderer.info.memory.textures; for (let i = 0; i < 6; i++) go(); ok("doors leave nothing behind", geo() - a < 30 && G.renderer.info.memory.textures - t < 3, `shapes ${a} to ${geo()}, pictures ${t} to ${G.renderer.info.memory.textures}`); }
  G.toTitle(); return out;
};
