// Staging: finishing moves up close, big shades and the Doorwright coming on, the frames where a blow turns to ink, and speed lines.
// Everything here is short. Dodge or jump cuts a finishing move off, and any button skips an entrance.
"use strict";
(() => {
  const P = G.player, F = G.fx, M = G.moves, U = Math, C = G.cam, I = G.input, $ = (s) => document.querySelector(s), D = (G.drama = { hold: false, on: null, lines: 0 }), N = G.settings;
  let rest = 0, met = {}, cut = null, say = null;

  // ---- Ink: for a couple of frames the picture is only light and dark. Never twice in a second, and not at all with flashes turned down ----
  let inkT = 0, inkWait = 0; D.ink = 0;
  D.impact = (color = 0xffb43d, secs = 0.075) => { D.lines = U.max(D.lines, 1); if (inkWait > 0 || !N.flashes) return false; inkT = secs; inkWait = 1.1; G.post.inkC.set(color); return true; };
  D.rushed = (k = 0.6) => { D.lines = U.max(D.lines, k); };
  // Lines streaming in from the edges, redrawn a few times a second as if by hand
  let hand = 0, seed = 0;
  D.draw = (o, w, h, dt) => {
    const fast = G.mode === "play" && !D.hold ? G.clamp((U.hypot(P.vel.x, P.vel.z) - 21) / 16) * 0.55 : 0; D.lines = U.max(0, D.lines - dt * 3.2); const k = U.max(D.lines, fast) * (N.flashes ? 1 : 0.4); if (k < 0.04) return; if ((hand -= dt) < 0) { hand = 0.045; seed = U.random() * 1e4; }
    const r = G.rng(seed | 0), n = 46, R0 = U.hypot(w, h) * 0.5; o.save(); o.translate(w / 2, h / 2); o.fillStyle = `rgba(255,255,255,${(0.6 * U.min(1, k)).toFixed(3)})`; o.beginPath(); for (let i = 0; i < n; i++) { const a = ((i + r() * 0.9) / n) * 6.283, l = R0 * (0.98 - k * (0.16 + r() * 0.34)), t = 0.0025 + r() * 0.009, c = U.cos(a), s = U.sin(a); o.moveTo(c * l, s * l); o.lineTo(U.cos(a - t) * R0 * 1.05, U.sin(a - t) * R0 * 1.05); o.lineTo(U.cos(a + t) * R0 * 1.05, U.sin(a + t) * R0 * 1.05); } o.fill(); o.restore();
  };

  // ---- Words under the picture ----
  const box = () => $("#scene"), show = (text, secs, bars) => { const b = box(), p = b.querySelector("p"); b.classList.add("on"); b.classList.toggle("free", !bars); p.textContent = text; p.getAnimations().forEach((a) => a.cancel()); p.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: G.words(secs * 1000), fill: "forwards" }); };
  const hush = () => { say = null; if (!G.scenes.on) box().classList.remove("on", "free"); };
  D.line = (text, secs = 2.8) => { if (cut || G.scenes.on) return; show(text, secs, false); say = { t: G.words(secs) }; };

  // ---- Shots: { secs, pos, look, to, end, text, go, tick } in the middle of play. Rowan waits, and so does everything but the star ----
  D.stage = (star, shots, done) => { D.drop(); cut = { star, shots, i: -1, t: 0, done }; star.star = true; star.lit = 0; star.rig.flash(0); /* Not white from a blow, all through its big moment */ D.hold = true; P.safe = U.max(P.safe, 0.5); P.act = null; step(); };
  const step = () => { const s = cut, q = s.shots[++s.i]; if (!q) return over(); s.t = 0; C.snap = true; C.look = q.look.clone(); C.roll = q.roll || 0; q.go?.(); if (q.text) show(q.text, q.secs, true); else { box().classList.add("on"); box().classList.remove("free"); box().querySelector("p").textContent = ""; } };
  const over = () => { const s = cut; if (!s) return; cut = null; s.star.star = false; D.hold = false; C.scene = C.look = null; C.snap = true; C.roll = 0; hush(); P.safe = U.max(P.safe, 0.6); I.eat(); s.done?.(); };
  // Reading speed: an entrance and whoever's making it run slower or faster together, so a blow still lands on its moment. One with nothing to read is never slowed
  D.rate = () => (cut ? 1 / (cut.shots[cut.i]?.text ? G.words() : U.min(1, G.words())) : 1);
  // Somewhere the camera can see it from
  const clear = (look, l, also) => { for (const p of l) { p.y = U.max(p.y, (G.space.outside ? G.world.ground(p.x, p.z) : -99) + 0.35, G.foes.floorAt(p.x, p.z, look.y) + 0.25); if (!G.cast(look, p, G.space) && !also?.some((q) => G.cast(q, p, G.space))) return p; } if (also) return clear(look, l); const h = G.cast(look, l[0], G.space), q = look.clone().lerp(l[0], U.max(0.25, (h?.t ?? 1) - 0.12)); return q; };
  const spin = (d, a) => G.v3(d.x * U.cos(a) + d.z * U.sin(a), 0, d.z * U.cos(a) - d.x * U.sin(a)), near = (p, d, a, l, y) => p.clone().addScaledVector(spin(d, a), l).add(G.v3(0, y, 0));

  // ---- The first time you meet each of the big ones ----
  const WHO = (D.WHO = { ...G.foes.WHO, brute: ["The Brute", "Light hits won't move it. Heavy ones will"], colossus: ["The Colossus", "Jump the ring when it lands"], reaper: ["The Reaper", "Its scythe comes all the way round. Jump it, or get in close"] });
  const intro = (e) => {
    met[e.kind] = 1; const d = G.v3(P.pos.x - e.pos.x, 0, P.pos.z - e.pos.z).normalize(), eye = e.pos.clone().add(G.v3(0, e.h * 0.72, 0)), c = M.enter[e.kind], secs = c.dur + 0.15; e.yaw = U.atan2(-d.x, -d.z); e.vel.set(0, 0, 0); e.wait = 0.9;
    D.stage(e, [{ secs, pos: clear(eye, [near(e.pos, d, 0.5, 1.6 + e.h * 0.75, 0.5), near(e.pos, d, -0.5, 1.6 + e.h * 0.75, 0.5), near(e.pos, d, 0, 2 + e.h * 0.7, 1)]), look: eye, zoom: 0.16, roll: 0.05, go() { e.act = null; e.react = { kind: "taunt", clip: c, t: 0, dur: c.dur }; e.rig.cut(0.1); G.audio.play("roar", null, e.h); G.hud.place(...WHO[e.kind]); }, tick(t, was) { const at = c.dur * (e.kind === "brute" ? 0.55 : 0.5); if (was < at && t >= at) { F.shake = 0.5; F.ring(e.pos.clone().setY(e.pos.y + 0.3), 4 + e.h, 0x9b3dff, 0.5, true); I.rumble(0.6, 0.3, 300); } } }]);
  };

  // ---- The Doorwright, three times over. Each time he's less sure of himself ----
  const LINES = [null,
    { on: ["Rowan? I threw that bar in the sea.", "Put it down, and go home."], mid: ["You swing it like an oar.", "Enough. I've work to do."] },
    { on: ["You brought me home an empty boat.", "I'm bringing home my boy."], mid: ["Every one you shut, I hear him less!", "He's only lost. He's only lost."] },
    { on: ["Listen. He's just behind me.", "If that isn't my Tam, I don't want to know."], mid: ["Don't you touch that door!", "He said Papa. You didn't hear him say it."] }];
  // The third visit falls between the second fight and the last
  LINES[2.5] = { on: ["Thirteen. You don't even stop to look at them.", "I made every one with a handle he could reach."], mid: ["I'm so close. Can't you hear him?", "He'd be twelve this spring. Twelve!"] };
  D.boss = (e, n, done) => {
    const d = G.v3(P.pos.x - e.pos.x, 0, P.pos.z - e.pos.z).normalize(), at = e.pos.clone(), eye = at.clone().add(G.v3(0, 1.62, 0)), feet = at.clone().add(G.v3(0, 0.3, 0)), c = M.enter["boss" + n], w = LINES[n]; e.yaw = U.atan2(-d.x, -d.z);
    const go = (from) => () => { e.act = null; e.react = { kind: "enter", clip: c, t: from * c.dur, dur: c.dur }; e.rig.cut(0); }, near2 = clear(eye, [near(at, d, 0.32, 1.9, 1.5), near(at, d, -0.32, 1.9, 1.5), near(at, d, 0, 2.4, 1.6)]), wide = clear(eye, [near(at, d, 0.7, 5.4, 0.7), near(at, d, -0.7, 5.4, 0.7), near(at, d, 0.2, 5, 1.6)]), shoulder = clear(eye, [P.pos.clone().addScaledVector(d, 2.1).add(spin(d, 1.57).multiplyScalar(0.9)).add(G.v3(0, 1.75, 0)), near(at, d, 0, 6, 2)]);
    const hit = (u, f) => (t, was, t0) => { const a = u * c.dur - t0; if (was < a && t >= a) f(); }, slam = () => { F.shake = 0.7; F.ring(at.clone().setY(at.y + 0.15), 9, 0xff4d6d, 0.6, true); F.puff(at, { n: 34, color: [0x9b3dff, 0x3a2050], speed: 8, up: 1, size: 0.5, life: 0.6 }); G.audio.play("thump"); I.rumble(0.8, 0.4, 260); D.impact(0xff4d6d); };
    const shots = {
      // Out of a door as if he had all night
      1: () => [{ secs: 1.4, pos: clear(feet, [near(at, d, 0.4, 1.5, 0.35), near(at, d, -0.4, 1.5, 0.35)]), look: feet, end: eye, text: w.on[0], go: go(0), rise: 0.7 }, { secs: 1.75, pos: near2, look: eye, text: w.on[1], roll: 0.04, zoom: 0.12, tick: hit(0.82, slam), t0: 1.4 }],
      // Down out of the sky
      2: () => [{ secs: 1.35, pos: wide, look: at.clone().add(G.v3(0, 0.9, 0)), text: w.on[0], roll: -0.07, go: go(0), tick(t, was) { const k = U.min(1, t / 0.7); e.pos.y = at.y + 11 * (1 - k * k); e.vel.y = 0; if (was < 0.7 && t >= 0.7) slam(); }, t0: 0 }, { secs: 1.6, pos: near2, look: eye, text: w.on[1], roll: 0.05, zoom: 0.14, go() { e.pos.y = at.y; } }],
      // Already there, sitting on the ground. He gets up as if it hurt
      2.5: () => [{ secs: 2, pos: near2, look: at.clone().add(G.v3(0, 0.9, 0)), end: eye, text: w.on[0], go: go(0), rise: 1.8 }, { secs: 1.7, pos: wide, look: at.clone().add(G.v3(0, 1, 0)), text: w.on[1], roll: -0.06, zoom: 0.1, tick: hit(0.78, slam), t0: 2 }],
      // His back turned. He knew you'd come
      3: () => [{ secs: 1.7, pos: shoulder, look: eye, text: w.on[0], zoom: 0.12, go: go(0) }, { secs: 1.5, pos: near2, look: eye, text: w.on[1], zoom: 0.14, roll: 0.03 }, { secs: 1.35, pos: wide, look: eye, roll: -0.09, go() { G.hud.place("The Doorwright", "He won't leave this door"); G.audio.play("open"); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5; G.foes.portal(near(at, d.clone().negate(), a, 3.4, 1.6 + (i % 2) * 0.8), 1.7, 1.5); } }, tick: hit(0.86, slam), t0: 3.2 }],
    }[n]();
    for (const q of shots) if (q.t0 !== undefined && q.tick && q.tick.length === 3) { const f = q.tick, t0 = q.t0; q.tick = (t, was) => f(t, was, t0); }
    if (n < 3) G.hud.place("The Doorwright", n === 1 ? "He's come to stop you" : n === 2 ? "He's back, and stronger" : "He hasn't slept"); D.stage(e, shots, () => { e.pos.y = U.max(at.y, e.pos.y > at.y + 0.5 ? at.y : e.pos.y); e.vel.set(0, 0, 0); e.react = null; e.rig.cut(0.2); done(); });
  };
  D.turn = (e) => { const l = LINES[e.stage || 1].mid; D.line(l[(e.said = (e.said ?? -1) + 1) % l.length]); D.impact(0xff4d6d); };

  // ---- Great keys out of the sky. Each one marks the ground first ----
  let keyGeo = null; const key = () => (keyGeo ||= G.merge([[G.geo.cyl(0.07, 0.05, 1.9, 10), G.surf(0xb98a3e, "metal"), 0, 0.95, 0], [G.geo.ring(0.24, 0.06, 20), G.surf(0xb98a3e, "metal"), 0, 2.1, 0], [G.geo.box(0.36, 0.1, 0.08), G.surf(0x8a5a22, "metal"), 0.18, 0.2, 0], [G.geo.box(0.26, 0.1, 0.08), G.surf(0x8a5a22, "metal"), 0.14, 0.42, 0]], true)), brass = G.anim.skin(0xffc070, 0.3);
  D.key = () => new THREE.Mesh(key(), brass);
  D.rain = (e, n) => { for (let i = 0; i < n; i++) { let wait = i * 0.3, m = null, r = null, hit = false, at = null; const all = wait + 1.5; const holder = new THREE.Group(); G.actors.add(holder); F.add(holder, all, (k, dt) => {
    if ((wait -= dt) > 0) return; if (!m) { at = P.pos.clone().add(G.v3(P.vel.x, 0, P.vel.z).multiplyScalar(i % 2 ? 0.45 : 0)); if (i % 3 === 2) at.add(G.v3(G.rand(-2.4, 2.4), 0, G.rand(-2.4, 2.4))); at.y = G.foes.floorAt(at.x, at.z, P.pos.y + 0.3); if (at.y < P.pos.y - 5) at.y = P.pos.y; r = new THREE.Mesh(G.geo.ring(1, 0.05, 40), G.glow(0xff4d6d)); r.rotation.x = 1.57; r.position.copy(at).setY(at.y + 0.08); m = new THREE.Mesh(key(), brass); m.scale.setScalar(1.3); holder.add(r, m); G.audio.play("tell", at); }
    const t = -wait, q = U.min(1, t / 0.72); r.scale.set(1.45 * (1.5 - q * 0.5), 1.45 * (1.5 - q * 0.5), 3); m.visible = q > 0.35; m.position.copy(at).setY(at.y - 0.3 + 16 * U.max(0, 1 - ((q - 0.35) / 0.65) ** 2)); m.rotation.y += dt * 12 * (q < 1); if (q >= 1 && !hit) { hit = true; r.visible = false; F.crack(at, 1.8, 0xff4d6d); F.puff(at, { n: 14, color: 0x6a5a69, dark: 0.8, speed: 6, size: 0.45 }); F.shake = U.max(F.shake, 0.35); G.audio.play("thump", at); if (e && !e.gone && G.flat(P.pos, at) < 1.55 && P.pos.y < at.y + 1.6 && P.pos.y > at.y - 1.5) P.hurt(15 * e.power, at, 6, 5); } if (t > 1.1) m.position.y -= (t - 1.1) * 9;
  }); } };

  // ---- Finishing moves ----
  const line = (l, u) => { let i = 0; while (i < l.length - 2 && u > l[i + 1][0]) i++; const a = l[i], b = l[i + 1], k = G.clamp((u - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * (b[2] > a[2] ? 1 - (1 - k) ** 2 : k * k)]; }, pick = G.shuffle(M.finisher, 1);
  D.can = (e, o) => !D.on && !cut && !e.finishing && e.sp === G.space && G.mode === "play" && P.grounded && !P.ride && e.grounded && !e.fly && !e.four && !e.glide && !G.space.door?.tutorial && P.act?.kind === "attack" && P.act.name !== "comet" && G.flat(e.pos, P.pos) < 5.5 && (e.boss || (rest <= 0 && (e.tough || (["guard", "lancer", "reaper", "roller"].includes(e.kind) && o.heavy && U.random() < 0.3 && !e.sp.enemies.some((f) => f !== e && !f.gone && f.aware)))));
  D.finish = (e, o) => {
    if (!D.can(e, o)) return false; const s = P.pos.clone(), to = e.pos.clone(), d = G.v3(to.x - s.x, 0, to.z - s.z), l = d.length() || 1; d.divideScalar(l); const gap = e.r + 0.55, tall = 0.7 + e.h * 0.72, far = to.clone().addScaledVector(d, gap + 1.5), fy = G.foes.floorAt(far.x, far.z, to.y + 0.5), open = U.abs(fy - to.y) < 0.5 && !G.cast(to.clone().setY(to.y + 0.7), far.clone().setY(to.y + 0.7), G.space), high = !G.cast(to.clone().setY(to.y + 0.8), to.clone().setY(to.y + tall * 1.4 + 2), G.space);
    if (U.abs(to.y - s.y) > 1) return false; let q = null; for (let i = 0; i < 4 && !q; i++) { const c = pick(); if (c.name === "ghostcut" ? open : high) q = c; } if (!q) return false;
    const spot = (x) => (x <= 1 ? x * U.max(0, l - gap) : U.max(l - gap, 0) + ((x - 1) / 0.95) * (gap * 2 + 0.95)), path = (u) => { const [x, y] = line(q.path, u), k = spot(x), p = s.clone().addScaledVector(d, k); p.y = s.y + (to.y - s.y) * G.clamp(k / l) + y * tall; return p; };
    e.hp = U.max(1, e.hp); e.finishing = e.safe = e.star = true; e.act = null; e.vel.set(0, 0, 0); e.yaw = U.atan2(d.x, d.z); const k = M.react.kneel[0]; e.react = { kind: "kneel", clip: k, t: 0, dur: 9 }; e.state = "live"; e.rig.cut(0.08);
    const a = P.start("attack", q, { name: "finisher", dry: true, rate: e.boss ? 0.95 : 1.2, fade: 0.04, push: 0, pushT: 0, f: { x: d.x, z: d.z }, path, till: 0.985, face: () => U.atan2(-d.x, -d.z) + (0), onHit() { land(); } }); P.yaw = U.atan2(-d.x, -d.z); P.safe = 3; P.combo = P.gap = 0; P.trailOn?.(0xffd257);
    const eye = to.clone().add(G.v3(0, e.h * 0.62, 0)), side = U.random() < 0.5 ? 1 : -1, up = q.name === "ghostcut" ? 0 : 1, size = 2.3 + e.h * 0.95, views = (x, wide = 0) => [near(to, d, x, size + wide, 0.45), near(to, d, -x, size + wide, 0.45), ...[1.4, 0.6, 1.75, 0.3].flatMap((k) => [1, -1].map((m) => near(to, d, x * k * m, size + wide, 1.1)))], seen = [s.clone().setY(s.y + 1), to.clone().setY(to.y + tall * 1.3 + 0.8).addScaledVector(d, -gap), far.clone().setY(to.y + 0.9)].slice(0, q.name === "ghostcut" ? 3 : 2);
    D.on = { e, a, q, d, landed: false, i: 0, shots: [{ until: q.land - 0.13, pos: clear(eye, views(side * 1.75, up * (0.9 + e.h * 0.5)), seen), look: s.clone().lerp(eye, 0.55).setY(eye.y * 0.6 + s.y * 0.4 + 0.5 + up * e.h * 0.32), roll: side * 0.07 }, { until: 9, pos: clear(eye, views(side * 0.75), seen.slice(1)), look: eye.clone().addScaledVector(d, -0.2), roll: -side * 0.13 }], taps: (q.taps || []).slice() };
    C.snap = true; C.look = D.on.shots[0].look.clone(); C.roll = side * 0.07; D.rushed(0.8); G.audio.play("effort", null, 2); G.stop = U.max(G.stop, 0.09); return true;
  };
  const land = () => {
    const s = D.on; if (!s || s.landed) return; s.landed = true; s.after = s.a.t + 0.12; const e = s.e, m = e.pos.clone().add(G.v3(0, e.h * 0.6, 0)); D.impact(e.boss ? 0xff4d6d : 0xffb43d, 0.1); F.slash(m, s.d, 0xffe2a0, 4); F.burst(m, 0xffb43d, 3, s.d); F.crack(e.pos, 3 + e.h * 0.6, 0xffb43d); F.ring(e.pos.clone().setY(e.pos.y + 0.12), 6, 0xffd257, 0.45, true); F.shake = 0.8; G.stop = 0.16; I.rumble(1, 0.8, 320); G.audio.play("crack"); G.audio.play("boom"); P.warm(12); P.chain++; P.chainT = 2.8; e.finishing = false; G.foes.banish(e, s.d); G.slowT = U.max(G.slowT, e.boss ? 0.9 : 0.3);
    for (const f of [...G.space.enemies]) if (!f.gone && G.flat(f.pos, m) < 5 && U.abs(f.pos.y - P.pos.y) < 2) { const v = G.v3(f.pos.x - m.x, 0, f.pos.z - m.z); if (v.lengthSq() < 0.01) v.z = 1; G.foes.hit(f, { dmg: 18 * G.power(P.lv), from: "back", dir: v.normalize(), knock: 9, lift: 5, heavy: true, air: false }); }
  };
  const done = () => { const s = D.on; D.on = null; if (!s) return; if (!s.landed && !s.e.gone) { s.e.finishing = s.e.star = s.e.safe = false; if (s.e.sp === G.space) G.foes.banish(s.e, s.d); } rest = 9; C.scene = C.look = null; C.snap = true; C.roll = 0; P.safe = 0.5; };

  // Stop everything, with nothing left behind. kill: the scene's own ending doesn't happen
  D.drop = () => { if (D.on) done(); if (cut) { const s = cut; cut = null; s.star.star = false; D.hold = false; C.scene = C.look = null; C.roll = 0; hush(); s.done?.(); } };
  D.reset = (l) => { const s = cut; cut = null; fallen = null; seen(true); for (const m of [...G.actors.children]) if (m.name === "way out") G.actors.remove(m); if (s) s.star.star = false; if (D.on) { D.on.e.finishing = false; D.on = null; } D.hold = false; C.scene = C.look = null; C.roll = 0; rest = 0; inkT = D.ink = D.lines = 0; hush(); met = l ? { ...l } : {}; };
  // ---- Beaten. He's a man, so he doesn't burst: he gets up, opens a door of his own and goes through it. The last time, he can't get up ----
  const OFF = { 1: "Not yet. I can't stop yet.", 2: "You don't know what you're shutting him out of.", 2.5: "There's still one more door. He's behind it. He has to be." };
  let fallen = null, slow = 0; D.down = (e) => { if (e.down) return; e.down = e.beaten = e.safe = true; e.finishing = e.star = false; e.act = null; e.state = "live"; e.vel.set(0, 0, 0); e.react = { kind: "kneel", clip: M.react.kneel[0], t: 0, dur: 99 }; e.rig.cut(0.1); fallen = e; slow = 0; G.slowT = 0.5; C.last = 0.75; };
  const seen = D.seen = (on) => { D.alone = !on; P.rig.root.visible = P.rig.weapon.visible = on; }; // He'd fill the picture in a close-up of someone he's standing next to
  // Which way is open, for a few running steps and a door at the end of them
  const wayOut = (e, d) => { for (const l of [4, 3, 2.2]) for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) { const f = spin(d, U.PI + a), p = e.pos.clone().addScaledVector(f, l), y = G.foes.floorAt(p.x, p.z, e.pos.y + 0.6), m = e.pos.clone().addScaledVector(f, l / 2); if (U.abs(y - e.pos.y) < 0.7 && U.abs(G.foes.floorAt(m.x, m.z, e.pos.y + 0.6) - e.pos.y) < 0.7 && !G.cast(e.pos.clone().setY(e.pos.y + 0.9), p.clone().setY(y + 0.9).addScaledVector(f, 0.6), G.space)) return [f, l, y]; } return [spin(d, U.PI), 2.2, e.pos.y]; };
  const play = (e, clip) => { e.act = null; e.react = { kind: "enter", clip, t: 0, dur: clip.dur + 9 }; e.rig.cut(0.12); };
  const flee = (e) => {
    const d = G.v3(P.pos.x - e.pos.x, 0, P.pos.z - e.pos.z); if (d.lengthSq() < 0.01) d.z = 1; d.normalize(); const at = e.pos.clone(), [f, l, y1] = wayOut(e, d), eye = at.clone().add(G.v3(0, 1.25, 0)), c = M.escape, end = at.clone().addScaledVector(f, l).setY(y1), mat = G.portal(0x9b3dff), door = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat), frame = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48), G.glow(0xffd98a));
    door.add(frame); door.position.copy(end).setY(y1 + 1.42); door.rotation.y = U.atan2(-f.x, -f.z); door.scale.setScalar(0.001); door.visible = false; door.name = "way out"; G.actors.add(door); const size = (k) => { door.visible = k > 0.01; door.scale.set(1.15 * U.max(k, 0.001), 1.5 * U.max(k, 0.001), 1); }; e.talk = true; e.yaw = U.atan2(-d.x, -d.z); 
    const look2 = at.clone().lerp(end, 0.55).add(G.v3(0, 1.1, 0)), views = [0.75, -0.75, 1.1, -1.1, 0.4, -0.4].map((a) => near(at.clone().lerp(end, 0.2), f.clone().negate(), a, 5, 1.5));
    D.stage(e, [
      { secs: 2.1, pos: clear(eye, [near(at, d, 0.45, 2.7, 0.9), near(at, d, -0.45, 2.7, 0.9), near(at, d, 0.1, 3, 1.5)]), look: eye.clone().setY(at.y + 0.95), end: eye, text: OFF[e.stage || 1], zoom: 0.08, roll: 0.03, go() { seen(false); play(e, c.up); G.audio.play("grab"); }, tick(t, was) { const o = 2.1 * 0.8; if (was < o && t >= o) { G.audio.play("open", end); F.ring(door.position.clone(), 3, 0xffd98a, 0.5); F.shake = 0.35; I.rumble(0.5, 0.3, 240); } if (t > o) size(G.smooth(0, 1, (t - o) / 0.42)); } },
      { secs: 1.5, pos: clear(look2, views), look: look2, end: end.clone().setY(y1 + 1.2), zoom: 0.06, roll: -0.04, go() { seen(true); size(1); play(e, c.run); e.yaw = U.atan2(-f.x, -f.z); G.audio.play("effort", at, 1); }, tick(t, was) {
        const u = G.clamp(t / 1.0), k = u < 0.52 ? (u / 0.52) ** 1.3 * 0.55 : 0.55 + ((u - 0.52) / 0.48) * 0.62; e.pos.copy(at).addScaledVector(f, l * k); e.pos.y = G.lerp(at.y, y1, U.min(1, k)) + (u > 0.5 ? U.sin(((u - 0.5) / 0.5) * U.PI * 0.8) * 0.55 : 0); e.vel.set(0, 0, 0); if (k >= 1.04) e.through = true;
        if (was < 0.5 && t >= 0.5) G.audio.play("whoosh", e.pos); if (was < 0.86 && t >= 0.86) { G.audio.play("warp", end); F.ring(door.position.clone(), 2.4, 0xc79bff, 0.4); } if (t > 1.02) size(1 - G.smooth(0, 1, (t - 1.02) / 0.3)); if (was < 1.3 && t >= 1.3) { G.audio.play("thump", end); F.puff(door.position.clone(), { n: 12, color: [0xffd98a, 0xffffff], speed: 3, size: 0.16, life: 0.5 }); } } },
    ], () => { seen(true); G.actors.remove(door); door.geometry.dispose(); frame.geometry.dispose(); G.foes.remove(e); F.spill(U.round(e.exp * 1.5), at.clone().setY(at.y + 1), 4, 3); });
  };
  // The last fight. Both knees, and the key out of his hand
  const kneel = (e) => {
    const d = G.v3(P.pos.x - e.pos.x, 0, P.pos.z - e.pos.z); if (d.lengthSq() < 0.01) d.z = 1; d.normalize(); const at = e.pos.clone(), eye = at.clone().add(G.v3(0, 1, 0)), w = e.rig.weapon; e.talk = true; e.yaw = U.atan2(-d.x, -d.z); let down = null;
    D.stage(e, [{ secs: 3.4, pos: clear(eye, [near(at, d, 0.5, 2.9, 0.8), near(at, d, -0.5, 2.9, 0.8), near(at, d, 0, 3.2, 1.5)]), look: eye, end: eye.clone().setY(at.y + 0.75), rise: 1.6, text: "I'm so tired, Rowan.", zoom: 0.12, go() { seen(false); play(e, M.escape.fall); G.audio.play("daze", at); }, tick(t, was) {
      if (was < 0.85 && t >= 0.85 && w) { const p = G.v3(), q = new THREE.Quaternion(); w.getWorldPosition(p); w.getWorldQuaternion(q); w.removeFromParent(); e.rig.weapon = null; w.position.copy(p); w.quaternion.copy(q); w.scale.setScalar(e.rig.S.scale); G.actors.add(w); const s = spin(d, 1.57); down = { p, q, to: at.clone().addScaledVector(s, -0.85).addScaledVector(d, 0.35).setY(at.y + 0.09), r: new THREE.Quaternion().setFromUnitVectors(G.v3(0, 1, 0), d.clone().addScaledVector(s, 0.5).normalize()) }; }
      if (down) { const k = G.clamp((t - 0.85) / 0.42), u = k * k; w.position.copy(down.p).lerp(down.to, u); w.quaternion.copy(down.q).slerp(down.r, u); if (k >= 1 && !down.hit) { down.hit = true; G.audio.play("clang", at); F.puff(down.to, { n: 8, color: 0xb9a98c, dark: 0.6, speed: 2, size: 0.25 }); } }
      if (was < 1.05 && t >= 1.05) { G.audio.play("thump", at); F.puff(at, { n: 10, color: 0xb9a98c, dark: 0.6, speed: 2.5, size: 0.3 }); F.shake = 0.25; I.rumble(0.4, 0.2, 200); } } }], () => { seen(true); if (w) w.removeFromParent(); G.story.finish(e); });
  };
  D.saved = () => ({ ...met }); D.pace = () => (cut || (D.on && !D.on.landed) ? 0.1 : 1); D.busy = () => !!(cut || D.on);
  // Before Rowan moves
  D.step = (dt) => {
    if (fallen && !cut && !D.on) { const e = fallen; if (e.gone || e.sp !== G.space) fallen = null; else if ((slow += dt) > 0.15 && (P.grounded || slow > 1.5)) { fallen = null; e.stage === 3 && G.story.boss() === e ? kneel(e) : flee(e); return; } }
    rest -= dt; if (say && (say.t -= dt) <= 0) hush();
    if (cut) {
      const s = cut, q = s.shots[s.i], was = s.t; s.t += dt * D.rate(); P.safe = U.max(P.safe, 0.3); if (s.star.gone || s.star.sp !== G.space) return over(); const f = box().querySelector("span"), foot = `${G.pads.btn("a", true)} Skip`; if (f._h !== foot) f.innerHTML = f._h = foot;
      if ((s.i || s.t > 0.6) && ["a", "b", "x", "y"].some((k) => I.hit[k])) { I.eat(); return over(); } I.move.x = I.move.y = 0; I.eat(); q.tick?.(s.t, was); if (cut !== s) return; const k = G.clamp(s.t / (q.rise || q.secs)), e = k * k * (3 - 2 * k), look = q.end ? q.look.clone().lerp(q.end, e) : q.look, pos = q.zoom ? q.pos.clone().lerp(look, q.zoom * (s.t / q.secs)) : q.pos.clone(); if (q.end) pos.y += (q.end.y - q.look.y) * e * 0.7; C.scene = { pos, look }; C.snap = true; C.look = look.clone(); if (s.t >= q.secs) step(); return;
    }
    if (D.on) {
      const s = D.on, u = s.a.t / s.q.dur; if (P.act !== s.a || s.e.sp !== G.space) return done(); if (I.hit.b || I.hit.a || (s.landed && s.a.t > s.after && (I.hit.x || I.hit.y))) { P.act = null; return done(); }
      while (s.taps.length && u >= s.taps[0]) { s.taps.shift(); const m = s.e.pos.clone().add(G.v3(0, s.e.h * (0.35 + 0.15 * (3 - s.taps.length)), 0)); F.burst(m, 0x8ff5ff, 1.6, s.d); G.audio.play("smack", null, 3 - s.taps.length); G.stop = 0.04; s.e.rig.flash(0.8, 0xffffff); s.e.lit = 0.08; s.e.rig.jolt(s.d.x, s.d.z, 0.4); }
      if (u > s.shots[s.i].until) { s.i++; C.snap = true; C.look = s.shots[s.i].look.clone(); C.roll = s.shots[s.i].roll; } const q = s.shots[s.i]; C.scene = { pos: q.pos, look: q.look }; return;
    }
    if (P.grounded && P.state === "ground" && !G.story.boss() && !G.space.door?.tutorial && !G.space.door?.practice) for (const e of G.space.enemies) if (WHO[e.kind] && !met[e.kind] && e.aware && e.born <= 0 && !e.gone && e.state === "live" && e.grounded && !e.act && G.flat(e.pos, P.pos) < 13 && P.act?.kind !== "hurt" && !G.cast(P.mid(), e.pos.clone().setY(e.pos.y + e.h * 0.6), G.space)) { intro(e); break; }
  };
  // After everything, by the clock on the wall
  D.update = (dt) => { inkWait -= dt; D.ink = inkT > 0 ? 1 : 0; inkT -= dt; };
})();
