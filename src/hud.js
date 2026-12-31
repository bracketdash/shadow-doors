// Everything drawn over the game while you play: the map with its gauges, prompts, bars, combo count and cards.
"use strict";
(() => {
  const P = G.player, W = G.world, U = Math, $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const H = (G.hud = { flash: 0 }), over = $("#over"), o = over.getContext("2d"), mini = $("#mini"), m = mini.getContext("2d");
  H.toast = (title, text = "") => { const t = document.createElement("div"); t.className = "toast"; t.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`; const box = $("#toasts"); box.append(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => t.remove(), 3600); };
  // What you just picked up, at the left. More of the same adds to the one that's showing
  const GOT = { exp: ["EXP", "#6ff3ff"], hp: ["Health", "#7dff8a"], heat: ["Storm", "#ffc23d"] }, got = {};
  H.got = (kind, n) => { if (G.space.door?.tutorial && kind === "exp") return; let q = got[kind]; if (!q) { const e = document.createElement("div"); e.className = "got"; e.style.setProperty("--c", GOT[kind][1]); $("#got").append(e); q = got[kind] = { e, n: 0 }; } q.n += n; q.e.innerHTML = `<i></i>${GOT[kind][0]} <b>+${q.n}</b>`; q.e.firstElementChild.animate([{ transform: "rotate(45deg) scale(1.9)" }, { transform: "rotate(45deg) scale(1)" }], 180); clearTimeout(q.t); q.t = setTimeout(() => { delete got[kind]; q.e.classList.add("off"); setTimeout(() => q.e.remove(), 350); }, 1700); };
  // The buttons of a combo
  H.keys = (l) => l.map((k) => { const m = k.match(/^(.*?)([XYAB])$/); return m && (m[1] === "" || /[a-z] $/i.test(m[1])) ? `${m[1] ? `<span>${m[1].trim()}</span> ` : ""}${G.pads.btn(m[2])}` : `<span>${k}</span>`; }).join(" ");
  H.found = (c) => { const t = document.createElement("div"); t.className = "toast combo"; t.innerHTML = `<small>Combo found</small><b>${c.name}</b><span class="how">${H.keys(c.keys)}</span>`; const box = $("#toasts"); box.append(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => t.remove(), 4600); };
  // Something new he can do
  H.gift = (name, text, keys) => { const t = document.createElement("div"); t.className = "toast combo gift"; t.innerHTML = `<small>New</small><b>${name}</b><span class="how">${H.keys(keys)}</span><span>${text}</span>`; const box = $("#toasts"); box.append(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => t.remove(), 9000); };
  const flashUp = (id, ms) => { let t; return (f) => { const e = $(id); f(e); for (const o of ["#place", "#card"]) $(o).classList.toggle("on", o === id); clearTimeout(t); t = setTimeout(() => e.classList.remove("on"), ms); }; }, place = flashUp("#place", 3200), card = flashUp("#card", 3800);
  H.place = (name, text = "") => place((p) => { p.children[0].textContent = name; p.children[1].textContent = text; }); H.card = (big, small, text) => card((c) => { c.children[0].textContent = small; c.children[1].textContent = big; c.children[2].textContent = text; });
  const pop = (text, cls) => { const e = $("#say"); e.textContent = text; e.className = cls || ""; e.getAnimations().forEach((a) => a.cancel()); e.animate([{ opacity: 0, transform: "scale(1.7)" }, { opacity: 1, transform: "scale(1)", offset: 0.12 }, { opacity: 1, transform: "scale(1)", offset: 0.75 }, { opacity: 0, transform: "scale(0.96)" }], { duration: 1500, easing: "ease-out" }); };
  H.say = (t, c) => pop(t, c); H.level = (lv) => pop(`Level ${lv}`, "gold");
  // How a fight went
  let gradeT; H.grade = (name, text, exp) => { const e = $("#grade"); e.innerHTML = `<b>${name}</b><span>${text}</span><i>${exp}</i>`; e.classList.add("on"); clearTimeout(gradeT); gradeT = setTimeout(() => e.classList.remove("on"), 2600); };
  H.quiet = () => { for (const o of ["#place", "#card"]) $(o).classList.remove("on"); };
  // After a scene that ends on Rowan, everything on top comes in slowly
  H.arrive = () => { const c = document.documentElement.classList; c.add("arriving"); clearTimeout(H.arriving); H.arriving = setTimeout(() => c.remove("arriving"), 1800); };
  H.fade = () => $("#fade").animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], 600);
  // A small word at the edge whenever your game is kept
  let savedT; H.saved = () => { const e = $("#saved"); e.classList.add("on"); clearTimeout(savedT); savedT = setTimeout(() => e.classList.remove("on"), 1400); };
  // A village, and a place you marked
  H.town = (x, up, s = 1) => { x.save(); x.scale(s, s); x.fillStyle = up ? "#ffb45a" : "#8d8798"; x.strokeStyle = "#2a1c14"; x.lineWidth = 2.5; x.lineJoin = "round"; x.beginPath(); x.moveTo(-9, 9); x.lineTo(-9, -1); x.lineTo(-12, -1); x.lineTo(0, -11); x.lineTo(12, -1); x.lineTo(9, -1); x.lineTo(9, 9); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#2a1c14"; x.fillRect(-3, 2, 6, 7); x.restore(); };
  H.pin = (x, s = 1) => { x.save(); x.scale(s, s); x.fillStyle = "#ff6a5a"; x.strokeStyle = "#fff"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 11); x.quadraticCurveTo(-9, 0, -8, -5); x.arc(0, -5, 8, Math.PI, 0); x.quadraticCurveTo(9, 0, 0, 11); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -5, 3, 0, 7); x.fill(); x.restore(); };
  H.dot = (x) => { x.fillStyle = "#ffe36b"; x.strokeStyle = "#4a3408"; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); x.stroke(); };
  let teach = 0; H.teach = () => { teach = 45; };
  const css = (el, k, v) => { if (el["_" + k] !== v) { el["_" + k] = v; el.style[k] = v; } }, html = (el, v) => { if (el._h !== v) { el._h = v; el.innerHTML = v; return true; } };
  H.size = () => { const k = G.phone ? U.min(2, devicePixelRatio) : 1; H.w = innerWidth; H.h = innerHeight; over.width = H.w * k; over.height = H.h * k; o.setTransform(k, 0, 0, k, 0, 0); };
  H.project = (p, cam = G.camera) => { const v = p.clone().project(cam); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * H.w, (0.5 - v.y * 0.5) * H.h, v.z]; };

  // ---- Mini-map, compass and the ring ----
  const fog = document.createElement("canvas"); fog.width = fog.height = 48; const fc = fog.getContext("2d"), fd = fc.createImageData(48, 48); let fogT = 0;
  const veil = () => { for (let i = 0; i < 48 * 48; i++) { const g = W.gloomAt(((i % 48) / 47 - 0.5) * W.SIZE, (U.floor(i / 48) / 47 - 0.5) * W.SIZE); fd.data.set([44, 18, 74, U.max(0, g - 0.3) * 260], i * 4); } fc.putImageData(fd, 0, 0); };
  // Past the edge of the map the sea goes on in the same color as the corner
  const drop = document.createElement("canvas"); drop.width = drop.height = 1; const dc = drop.getContext("2d", { willReadFrequently: true }); H.sea = "#123447";
  const shore = () => { dc.drawImage(W.picture, 1, 1, 1, 1, 0, 0, 1, 1); dc.drawImage(fog, 0, 0, 1, 1, 0, 0, 1, 1); H.sea = `rgb(${[...dc.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; };
  H.veil = fog; H.refreshVeil = veil;
  let lag = 1, xp = 0, heat = 0;
  const drawMini = (dt) => {
    const c = 270, R = 166, z = 1.05; m.clearRect(0, 0, 540, 540); if ((fogT -= dt) < 0) { fogT = 2; veil(); shore(); }
    m.save(); m.beginPath(); m.arc(c, c, R, 0, 7); m.clip(); m.fillStyle = H.sea; m.fillRect(0, 0, 540, 540); m.translate(c, c); m.rotate(G.cam.yaw);
    const px = (x, y) => [(x - P.pos.x) * z, (y - P.pos.z) * z];
    if (G.space.outside) { const s = W.SIZE * z, [x, y] = px(-W.SIZE / 2, -W.SIZE / 2); m.drawImage(W.picture, x, y, s, s); m.drawImage(fog, x, y, s, s); }
    else { m.fillStyle = "#2a2344"; m.fillRect(-300, -300, 600, 600); m.scale(3, 3); m.fillStyle = "#8b93b5"; for (const b of G.space.boxes) { if (b.max.y > P.pos.y + 3.5 || b.max.y < P.pos.y - 14 || b.moves) continue; const k = b.max.y - P.pos.y; m.globalAlpha = k > 0.6 ? 0.35 : 0.8; m.fillRect((b.min.x - P.pos.x) * z, (b.min.z - P.pos.z) * z, (b.max.x - b.min.x) * z, (b.max.z - b.min.z) * z); } m.globalAlpha = 1; const e = G.space.exit; if (e) { m.fillStyle = "#c48bff"; m.beginPath(); m.arc((e.position.x - P.pos.x) * z, (e.position.z - P.pos.z) * z, 3, 0, 7); m.fill(); } m.scale(1 / 3, 1 / 3); }
    const spot = (x, y, draw, edge) => { let [a, b] = px(x, y); const l = U.hypot(a, b), k = R - 16; if (l > k) { if (!edge) return; a *= k / l; b *= k / l; } m.save(); m.translate(a, b); m.rotate(-G.cam.yaw); draw(l > k); m.restore(); };
    if (G.space.outside) {
      for (const v of G.RUINS) spot(v.x, v.z, () => { m.strokeStyle = "#fff"; m.lineWidth = 3.5; m.setLineDash([6, 4]); m.beginPath(); m.arc(0, 0, 9, 0, 7); m.stroke(); m.setLineDash([]); });
      for (const t of G.SITES) spot(t.x, t.z, () => { m.fillStyle = "#e9e2d6"; m.strokeStyle = "#2a2038"; m.lineWidth = 2; m.beginPath(); m.rect(-9, 5, 18, 4); for (const [x, h] of [[-8, 12], [-2, 8], [4, 14]]) m.rect(x, 5 - h, 4, h); m.fill(); m.stroke(); });
      for (const t of G.courses.chests) spot(t.x, t.z, () => { m.fillStyle = t.lit ? "#8fc77a" : "#7ff3e0"; m.strokeStyle = "#17323a"; m.lineWidth = 2.5; m.beginPath(); m.ellipse(0, -3, 11, 4, 0, 0, 7); m.moveTo(-8, -1); m.lineTo(0, 11); m.lineTo(8, -1); m.fill(); m.stroke(); });
      if (G.story.final !== "open") for (const r of G.rifts.list) if (r.shut <= 0) spot(r.x, r.z, () => { m.fillStyle = "#c77bff"; m.strokeStyle = "#fff"; m.lineWidth = 2.5; m.beginPath(); m.moveTo(0, -11); m.lineTo(6, 0); m.lineTo(0, 11); m.lineTo(-6, 0); m.closePath(); m.fill(); m.stroke(); });
      const goal = G.story.goal(); for (const d of G.DOORS) spot(d.x, d.z, () => door(m, d, d === goal ? 1.35 : 1), d === goal);
      for (const t of G.TOWNS) spot(t.x, t.z, () => { H.town(m, G.towns.awake(t), 1.15); if (G.towns.offer(t)) { m.fillStyle = "#fff"; m.strokeStyle = "#2a1c14"; m.lineWidth = 5; m.font = "800 22px 'Segoe UI', system-ui, sans-serif"; m.textAlign = "center"; m.textBaseline = "middle"; m.strokeText("!", 14, -13); m.fillText("!", 14, -13); } });
      for (const q of G.towns.marks()) spot(q.x, q.z, () => H.dot(m), true); if (G.story.mark) spot(G.story.mark.x, G.story.mark.z, () => H.pin(m, 1.3), true);
      if (G.story.final !== "hidden") spot(G.LAST.x, G.LAST.z, () => door(m, { state: G.story.final, found: true, big: true }, 1.5), true);
    }
    for (const e of G.space.enemies) if (e.aware && !e.gone) spot(e.pos.x, e.pos.z, () => { m.fillStyle = "#ff5a5a"; m.beginPath(); m.arc(0, 0, 5, 0, 7); m.fill(); });
    m.restore(); m.save(); m.translate(c, c); m.rotate(G.cam.yaw - P.yaw); m.fillStyle = "#fff"; m.strokeStyle = "#1c1330"; m.lineWidth = 4; m.beginPath(); m.moveTo(0, -15); m.lineTo(10, 11); m.lineTo(0, 5); m.lineTo(-10, 11); m.closePath(); m.stroke(); m.fill(); m.restore();
    // Compass, just outside the map
    const TAU = U.PI * 2, bar = (r, a, b, color, w, cap = "butt") => { m.lineCap = cap; m.strokeStyle = color; m.lineWidth = w; m.beginPath(); m.arc(c, c, r, a, b, b < a); m.stroke(); };
    bar(R + 11, 0, TAU, "rgba(18,13,30,.9)", 26); m.textAlign = "center"; m.textBaseline = "middle"; m.font = "700 20px 'Segoe UI', system-ui, sans-serif"; ["N", "E", "S", "W"].forEach((l, i) => { const a = -U.PI / 2 + (i * U.PI) / 2 + G.cam.yaw; m.fillStyle = i ? "#d9d3e6" : "#ff8a6a"; m.fillText(l, c + U.cos(a) * (R + 11), c + U.sin(a) * (R + 11) + 1); });
    // Two gauges fill upward from your level: health on the left, storm on the right. Each carries its own name
    const now = performance.now(), k = G.clamp(P.hp / P.max), Q = R + 39, from = U.PI / 2 + 0.36, span = 2.36; lag = lag < k ? k : G.damp(lag, k, 2.4, dt); xp = G.damp(xp, P.lv >= G.LEVELS ? 1 : P.exp / G.need(P.lv), 8, dt); heat = P.rage > 0 ? P.rage / 9 : G.damp(heat, P.heat / 100, 10, dt);
    const full = P.rage > 0 || P.heat >= 100, green = P.low ? (U.sin(now / 90) > 0 ? "#ff4a4a" : "#ff9a7a") : k < 0.55 ? "#ffc93c" : "#6fe06a", gold = full && U.sin(now / 70) > 0 ? "#fff3c4" : "#ffb020";
    for (const [s, v, color, name] of [[1, k, green, "HEALTH"], [-1, heat, gold, "STORM"]]) {
      const at = (u) => U.PI / 2 + s * (from - U.PI / 2 + span * u); bar(Q, at(0), at(1), "rgba(255,217,138,.55)", 30, "round"); bar(Q, at(0), at(1), "rgba(16,11,28,.96)", 26, "round");
      const run = (a, b, col, w) => { m.lineCap = "round"; m.strokeStyle = col; m.lineWidth = w; m.beginPath(); m.arc(c, c, Q, at(a), at(b), s < 0); m.stroke(); }; if (s > 0 && lag > k + 0.004) run(0, lag, "rgba(255,255,255,.85)", 15); if (v > 0.004) { run(0, v, color, 17); m.globalAlpha = 0.45; m.lineCap = "round"; m.strokeStyle = "#fff"; m.lineWidth = 3; m.beginPath(); m.arc(c, c, Q + 4, at(0), at(v), s < 0); m.stroke(); m.globalAlpha = 1; }
      // The name follows the curve, on a tab over the top end of its gauge
      m.font = "800 25px 'Segoe UI', system-ui, sans-serif"; const step = 0.1, mid = at(0.72), n = name.length, half = (n / 2) * step + 0.05; bar(Q + 27, mid - half, mid + half, "rgba(16,11,28,.92)", 28, "round"); m.fillStyle = color; [...name].forEach((l, i) => { const a = mid + (i - (n - 1) / 2) * step; m.save(); m.translate(c + U.cos(a) * (Q + 27), c + U.sin(a) * (Q + 27)); m.rotate(a + U.PI / 2); m.fillText(l, 0, 1); m.restore(); });
    }
    // Your level, with EXP filling the ring round it
    { const y = c + Q + 1, ring = (r, a, color, w) => { m.lineCap = "butt"; m.strokeStyle = color; m.lineWidth = w; m.beginPath(); m.arc(c, y, r, -U.PI / 2, -U.PI / 2 + a * TAU); m.stroke(); }; m.fillStyle = "#160f28"; m.beginPath(); m.arc(c, y, 43, 0, 7); m.fill(); ring(43, 1, "rgba(255,217,138,.7)", 2); ring(36, 1, "rgba(255,255,255,.14)", 8); ring(36, xp, "#6ff3ff", 8); m.fillStyle = "#ffe7b0"; m.font = "800 32px 'Segoe UI', system-ui, sans-serif"; m.fillText(P.lv, c, y - 6); m.fillStyle = "#6ff3ff"; m.font = "800 17px 'Segoe UI', system-ui, sans-serif"; m.fillText("LVL", c, y + 17); }
  };
  const door = (H.door = (x, d, s) => { x.save(); x.scale(s, s); x.fillStyle = d.state === "sealed" ? "#ffd25a" : "#8a35e8"; x.strokeStyle = d.state === "sealed" ? "#6b4a08" : "#f0dcff"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-8, 11); x.lineTo(-8, -3); x.arc(0, -3, 8, U.PI, 0); x.lineTo(8, 11); x.closePath(); x.fill(); x.stroke(); x.fillStyle = d.state === "sealed" ? "#6b4a08" : "#fff"; x.font = "800 14px 'Segoe UI', system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(d.state === "sealed" ? "✓" : d.found ? "!" : "?", 0, 1); x.restore(); });

  // Shades close by but out of view: which side to turn the camera, and how pressing it is. Brighter when they're close or about to hit
  const edge = [0, 0], v = G.v3(); H.edge = edge;
  const edges = (dt) => { const cam = G.camera, wide = U.tan((cam.fov * U.PI) / 360) * cam.aspect, want = [0, 0], f = cam.getWorldDirection(G.v3()), yaw = U.atan2(f.x, -f.z);
    if (P.state !== "dead" && !G.cam.scene) for (const e of G.space.enemies) { const d = G.flat(e.pos, P.pos); if (e.gone || e.talk || e.state === "daze" || d > (e.aware ? 22 : 12) || U.abs(e.pos.y - P.pos.y) > 14) continue; const a = G.wrap(U.atan2(e.pos.x - cam.position.x, -(e.pos.z - cam.position.z)) - yaw); v.set(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z).applyMatrix4(cam.matrixWorldInverse); if (v.z < 0 && U.abs(v.x) < -v.z * wide + e.r * 0.3) { e.edge = null; continue; } if (e.edge == null || U.abs(a) < 2.7) e.edge = a > 0 ? 1 : 0; // Right behind you, it keeps to one side
      want[e.edge] = U.max(want[e.edge], G.lerp(0.85, 0.4, G.clamp(d / 18)) + (e.act ? 0.15 + U.sin(performance.now() / 60) * 0.1 : 0)); }
    ["#edgeL", "#edgeR"].forEach((k, i) => { edge[i] = G.damp(edge[i], want[i], want[i] > edge[i] ? 14 : 7, dt); css($(k), "opacity", edge[i] < 0.01 ? "0" : edge[i].toFixed(2)); }); };

  // ---- Per frame ----
  H.update = (dt) => {
    o.clearRect(0, 0, over.width, over.height); if (G.mode !== "menu") G.drama.draw(o, over.width, over.height, dt); const play = G.mode === "play", hud = $("#hud"); hud.classList.toggle("off", !play || G.drama.busy()); if (G.mode === "menu") return; css($("#goal"), "opacity", "0"); H.flash = U.max(0, H.flash - dt * 1.6); if (!play) return; if (G.space.door?.tutorial) teach = 0; drawMini(dt); edges(dt); teach -= dt; const pad = G.input.pad, story = !G.space.door?.practice;
    css($("#low"), "opacity", P.low ? (0.45 + U.sin(performance.now() / 180) * 0.25).toFixed(2) : "0"); css($("#flash"), "opacity", (U.min(1, H.flash) * (G.settings.flashes ? 1 : 0.35)).toFixed(2));
    const pr = G.prompt; css($("#prompt"), "display", pr ? "block" : "none"); if (pr) html($("#prompt"), G.pads.btn("use") + esc(pr.label));
    html($("#keys"), teach > 0 && !G.input.touch ? [["x", "Attack. Keep pressing for a combo"], ["a", G.gifts.has("slam") ? "Spin, for a wide spiral. In the air, slam" : "Spin, for a wide spiral"], ["b", G.gifts.has("glider") ? "Dodge. In the air, open the glider" : "Dodge"], ["y", "Jump. You catch ledges by yourself"], ["l3", pad ? "Click the stick to sprint, again to go faster" : "Sprint, and again to go faster"]].map(([k, t]) => `<span>${G.pads.btn(k)} ${t}</span>`).join("") : "");
    css($("#storm"), "display", P.heat >= 100 && !G.input.touch ? "block" : "none"); if (P.heat >= 100) html($("#storm"), (pad ? G.pads.btn("lb") + G.pads.btn("rb") : G.pads.btn("rt")) + "Storm");
    const c = $("#combo"); css(c, "opacity", P.chain > 2 && !G.cam.scene ? "1" : "0"); if (P.chain > 2 && html(c, `<b>${P.chain}</b> hits`)) c.firstChild.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], 140);
    const b = G.story.boss(); css($("#bossbar"), "display", b && !b.talk ? "block" : "none"); if (b) css($("#bossbar i"), "width", U.round((b.hp / b.max) * 1000) / 10 + "%");
    for (const e of G.space.enemies) { if (G.drama.busy() || e.boss || e.gone || (e.hp >= e.max && e.state !== "daze")) continue; const d = e.pos.distanceTo(P.pos); if (d > 26) continue; const q = H.project(G.v3(e.pos.x, e.pos.y + e.h + 0.45, e.pos.z)); if (!q) continue; const w = e.kind === "colossus" ? 130 : e.tough ? 84 : 50, x = q[0] - w / 2, y = q[1]; if (e.state === "daze") continue; o.fillStyle = "rgba(10,6,18,.82)"; o.fillRect(x - 2, y - 2, w + 4, 8); o.fillStyle = e.gild ? "#ffc84a" : "#c98bff"; o.fillRect(x, y, w * G.clamp(e.hp / e.max), 4); }
    // A mark on the one X will go for
    const tg = G.foes.fight && P.state !== "dead" && P.aimFor(8, P.grounded ? 3.2 : 6); if (tg) { const q = H.project(G.v3(tg.pos.x, tg.pos.y + tg.h + 0.62, tg.pos.z)); if (q) { const y = q[1] - 8 + U.sin(performance.now() / 130) * 2; o.fillStyle = tg.state === "daze" ? "#ffe36b" : "#8ff5ff"; o.strokeStyle = "rgba(10,6,18,.85)"; o.lineWidth = 3; o.lineJoin = "round"; o.beginPath(); o.moveTo(q[0] - 8, y - 9); o.lineTo(q[0] + 8, y - 9); o.lineTo(q[0], y + 1); o.closePath(); o.stroke(); o.fill(); } }
    // From the air: a small mark over each pack that hasn't seen you, and a ring round the one a slam would come down on
    if (P.state !== "dead" && !G.cam.scene && !G.drama.busy()) { const l = G.foes.spotted(dt), now = performance.now(), prey = l.length || P.quarry ? P.quarry : null; for (const h of l) { if (prey?.herd === h) continue; const q = H.project(G.v3(h.x, W.ground(h.x, h.z) + 3.4, h.z)); if (!q) continue; const [x, y] = q; o.beginPath(); o.moveTo(x - 9, y - 7); o.lineTo(x, y + 1); o.lineTo(x + 9, y - 7); o.lineCap = o.lineJoin = "round"; o.strokeStyle = "rgba(10,6,18,.8)"; o.lineWidth = 7; o.stroke(); o.strokeStyle = "#ffcf5a"; o.lineWidth = 3; o.stroke(); }
      if (prey) { const q = H.project(G.v3(prey.pos.x, prey.pos.y + prey.h * 0.5, prey.pos.z)); if (q) { const r = 19 + U.sin(now / 110) * 2; o.lineCap = "round"; for (const [c, w] of [["rgba(10,6,18,.8)", 7], ["#ff6a4a", 3.2]]) { o.strokeStyle = c; o.lineWidth = w; for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785 + now / 900; o.beginPath(); o.arc(q[0], q[1], r, a - 0.45, a + 0.45); o.stroke(); } } } } }
    // An arrow at the edge of the screen toward the next door
    const goal = story && G.space.outside && !b && !G.foes.fight && G.story.goal(); if (goal && G.flat(goal, P.pos) > 14) { const q = H.project(G.v3(goal.x, W.ground(goal.x, goal.z) + 9, goal.z)); if (q) { const x = G.clamp(q[0], 40, H.w - (G.input.touch ? 190 : 40)), y = G.clamp(q[1], G.input.touch ? 70 : 110, H.h * 0.7); o.save(); o.translate(x, y); goal.mark ? H.pin(o, 1.2) : H.door(o, { state: "open", found: true }, 1.1); o.font = "700 14px 'Segoe UI', system-ui, sans-serif"; o.textAlign = "center"; o.lineWidth = 4; o.strokeStyle = "rgba(12,6,20,.85)"; const t = `${U.round(G.flat(goal, P.pos))} m`; o.strokeText(t, 0, 32); o.fillStyle = "#fff"; o.fillText(t, 0, 32); o.restore(); } }
    // What you're doing, top right: the next door or your mark, or a favor
    { const f = G.TOWNS.find((t) => t.task === 1), show = G.settings.goal && story && !G.space.door?.tutorial && !b && !G.foes.fight && !G.cam.scene, box = $("#goal"); css(box, "opacity", show ? "1" : "0"); if (show) { const t = f && G.towns.TASK[f.id], [a, n, s] = f ? ["Favor", t.name, G.towns.busy() ? G.towns.leg : `${f.n} of ${t.n}`] : !G.space.outside ? ["Inside", G.space.door.name.replace("The ", ""), "Clear every room, then seal it"] : goal ? [goal.mark ? "Your mark" : "Next", goal.mark ? G.regionAt(goal.x, goal.z)?.name || "On the map" : goal.name.replace("The First", "First"), `${U.round(G.flat(goal, P.pos) / 10) * 10} m ${G.wayTo(goal)}`] : ["The island is safe", "Wander", ""]; const [e1, e2, e3] = box.children; if (e1.textContent !== a) e1.textContent = a; if (e2.textContent !== n) e2.textContent = n; if (e3.textContent !== s) e3.textContent = s; } }
    { const c = G.towns.clock, e = $("#clock"); css(e, "display", c > 0 ? "block" : "none"); if (c > 0) html(e, `${c.toFixed(1)}<small>${G.towns.leg}</small>`); }
  };
  G.wayTo = (p) => ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"][(U.round((U.atan2(p.x - P.pos.x, -(p.z - P.pos.z)) / U.PI) * 4) + 8) % 8];
  H.over = o; H.size();
})();
