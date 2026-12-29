// Starts everything, and runs it once per frame.
"use strict";
(() => {
  const P = G.player, W = G.world, I = G.input, U = Math, canvas = document.getElementById("game");
  const R = (G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.28;
  let ratio = 1, top = 1, resize = false; const size = () => { // This wipes the picture, so only ever do it just before drawing a new one
    if (!innerWidth || !innerHeight) return; R.setPixelRatio(ratio); R.setSize(innerWidth, innerHeight, false); G.camera.aspect = innerWidth / innerHeight; G.camera.updateProjectionMatrix(); G.fx.points.material.uniforms.h.value = innerHeight * ratio * 0.85; G.hud.size(); }; addEventListener("resize", () => G.applyQuality());
  G.applyQuality = () => { const q = G.settings.quality; top = U.min(devicePixelRatio, [0.8, 1.15, 2][q], U.sqrt([2.1e6, 3.7e6, 5.6e6][q] / (innerWidth * innerHeight))); ratio = top; W.setGrass([16000, 50000, 95000][q]); W.U.uR.value = [24, 30, 34][q]; W.U.uR2.value = [54, 84, 112][q]; W.sparse = q < 1; const s = [1024, 2048, 4096][q], wide = [44, 60, 88][q], sc = W.sun.shadow.camera; sc.left = sc.bottom = -wide; sc.right = sc.top = wide; sc.updateProjectionMatrix(); if (W.sun.shadow.mapSize.x !== s) { W.sun.shadow.mapSize.set(s, s); W.sun.shadow.map?.dispose(); W.sun.shadow.map = null; } resize = true; };

  G.stop = G.slowT = 0; G.slowFoe = -9;
  const prompt = () => { let best = null, bd = 1e9; if (P.state === "ground" && !G.foes.fight && !G.story.boss()) for (const u of G.story.uses()) { const d = U.hypot(u.pos.x - P.pos.x, u.pos.z - P.pos.z); if (d < u.r && U.abs(u.pos.y - P.pos.y) < 2.6 && d < bd) { bd = d; best = u; } } G.prompt = best; };
  // If a sum ever goes wrong, go back to the last good spot, and not to a black screen
  const good = { p: P.pos.clone(), yaw: 0 }, sound = () => { const p = P.pos, v = P.vel, C = G.cam; if ([p.x, p.y, p.z, v.x, v.y, v.z, P.yaw, C.yaw, C.pitch, C.dist, C.at.x, C.at.y, C.at.z].every(Number.isFinite)) { good.p.copy(p); good.yaw = P.yaw; good.sp = G.space; return; } if (good.sp === G.space) P.put(good.p.x, good.p.y, good.p.z, good.yaw); C.dist = C.want = 6.4; C.wide = C.punch = C.pull = 0; C.foe.set(0, 0, 0); C.snap = true; C.turn = undefined; };
  const frame = (G.frame = (real) => {
    I.poll(); const dt = U.min(real, 0.05), m = G.mode;
    if (m === "play") {
      prompt(); if (I.hit.menu) return G.menu.open("pause"); if (I.hit.view && !G.space.door?.practice) return G.menu.open("map"); if (G.tutorial.on) { G.tutorial.update(); if (G.mode !== "play") return; }
      // A hit holds everything for a moment, and the last shade of a fight goes in slow motion
      let w = dt; if (G.stop > 0) { G.stop -= dt; w = dt * 0.03; } else if (G.slowT > 0) { G.slowT -= dt; w = dt * 0.3; }
      // A shade that bursts does it right away, even while the hit holds everything else
      G.popT = U.max(0, (G.popT || 0) - dt); G.fxDt = G.popT > 0 ? U.max(w, dt * 0.7) : 0;
      sound(); P.update(w, dt); if (G.mode !== "play") { G.cam.update(dt); return; }
      G.towns.mend(w); G.slowFoe -= dt; G.foes.update(G.slowFoe > 0 ? w * 0.16 : w, G.fxDt || w); G.space.tick?.(w); G.scenery.update(w); G.fx.update(G.fxDt || w); G.feel.update(w, dt); G.story.update(w, dt); if (G.space.outside) { G.foes.roam(w); G.rifts.update(w); G.courses.update(w); G.life.update(w); G.towns.update(w); W.update(w, G.camera, P.pos); } else W.U.uTime.value += w; G.cam.update(dt);
    } else if (m === "talk") { G.towns.talk.step(dt); P.pose(dt); G.fx.update(dt); G.life.update(dt); G.towns.update(dt); W.update(dt, G.camera, P.pos); G.cam.update(dt); }
    else if (m === "scene") { G.scenes.step(dt); P.pose(dt); G.fx.update(dt); G.life.update(dt); G.towns.update(dt); W.update(dt, G.camera, P.pos); G.cam.update(dt); }
    else if (m === "menu") G.menu.step(dt);
    else if (m === "dying" || m === "over") { P.drop(dt * 0.7); P.pose(dt); G.fx.update(dt * 0.3); if (G.space.outside) W.update(dt * 0.3, G.camera, P.pos); G.cam.update(dt); if (m === "over") G.menu.overStep(dt); }
    // Rowan on top of a broken wall, looking out over the village at first light
    else if (m === "title") { const t = (G.titleT = (G.titleT || 0) + dt), c = G.RUINS[0], x = c.x + 18.5, z = c.z + 4.5, y = c.y + 4.2, s = U.sin(t * 0.09), v = (G.titleView ||= { a: -1.75, time: 0.045 }), a = v.a + s * 0.09; W.time = v.time; P.pos.set(x, W.space.top(x, z, 9), z); P.vel.set(0, 0, 0); P.yaw = a + 0.5; W.update(dt, G.camera, P.pos); G.life.update(dt); G.towns.update(dt); P.pose(dt);
      const f = G.v3(-U.sin(a), 0, -U.cos(a)), r = G.v3(U.cos(a), 0, -U.sin(a)), q = P.pos; G.camera.position.set(q.x - f.x * 3.7 - r.x * 1.25, y + 1.75 + s * 0.1, q.z - f.z * 3.7 - r.z * 1.25); G.camera.lookAt(q.x + f.x * 30 - r.x * 1.25, y + 0.4, q.z + f.z * 30 - r.z * 1.25); G.menu.titleStep(dt); }
    G.air.now.value += dt; if (!G.space.outside) { G.air.rimC.value.setScalar(0); } G.post.update(dt); G.audio.update(G.space.outside ? W.g || 0 : 0.6, G.foes.fight && m === "play", G.space.outside ? W.wet : 0);
  });
  G.draw = () => { if (resize) { resize = false; size(); } const map = G.mode === "menu" && G.menu.blade === "map"; if (map) { R.setRenderTarget(null); R.render(G.chart, G.menu.mapCam); } else G.post.render(G.space.scene, G.camera); };

  // A controller doesn't count as someone being there, so ask for the screen to stay on while you play
  let awake = null, asking = false; const wake = () => { const want = G.mode === "play" && !document.hidden; if (want && !awake && !asking && navigator.wakeLock) { asking = true; navigator.wakeLock.request("screen").then((l) => { awake = l; l.addEventListener("release", () => (awake = null)); }, () => {}).finally(() => (asking = false)); } else if (!want && awake) { awake.release().catch(() => {}); awake = null; } }; setInterval(wake, 5000);

  // If frames come slowly, draw fewer pixels; when there's room, draw more again
  let last = 0, slow = 0, quick = 0, lost = false;
  // The graphics card can stop, on its own or because it was asked for too much. Wait for it, then ask for less
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; $lost("The graphics card stopped. Waiting for it…"); });
  canvas.addEventListener("webglcontextrestored", () => { lost = false; $lost(""); if (G.settings.quality) { G.settings.quality--; G.saveSettings(); G.hud.toast("Picture turned down a step", "The graphics card had trouble. Settings, Picture turns it back up"); } G.post.fresh(); });
  const $lost = (t) => { let e = document.getElementById("lost"); if (!e) { e = document.createElement("div"); e.id = "lost"; document.body.append(e); } e.textContent = t; e.style.display = t ? "grid" : "none"; };
  let hold = 0, since = 99; // Sharpen again once it runs well, but wait a while if that turns out to be too much
  const loop = (t) => { requestAnimationFrame(loop); const real = U.min(0.25, (t - last) / 1000 || 0.016); last = t; if (lost) return; G.hud.update(real); frame(real); G.draw(); if (real > 0.021 && real < 0.2) { slow += real; quick = 0; } else { quick += real; slow = U.max(0, slow - real * 0.5); } if (hold > 0) hold -= real; if (slow > 1.6 && ratio > 0.6) { ratio = U.max(0.6, ratio - 0.15); slow = 0; resize = true; if (since < 12) hold = 90; } since += real; if (quick > 5 && ratio < top && hold <= 0 && real < 0.0185) { ratio = U.min(top, ratio + 0.15); quick = since = 0; resize = true; } };
  addEventListener("error", (e) => { G.lastError = e.message; }); document.addEventListener("visibilitychange", () => { if (document.hidden && G.mode === "play") G.menu.open("pause"); });

  // Draw one of every effect before anyone's looking, so the first big hit doesn't make the graphics card stop and think. The map too
  const warm = () => { R.setRenderTarget(null); R.render(G.chart, G.menu.mapCam); const c = G.v3(), F = G.fx; G.camera.updateMatrixWorld(); c.set(0, 0, -6).applyMatrix4(G.camera.matrixWorld); F.burst(c, 0xffffff); F.crack(c, 1); F.slash(c, c, 0xffffff, 1); F.ring(c, 1, 0xffffff); F.ring(c, 1, 0xffffff, 1, true); F.arc(c, c, 0xffffff); F.wind(c, G.v3(1, 0, 0)); F.puff(c); G.foes.portal(c, 1); G.actors.traverse((o) => (o.frustumCulled = false)); F.update(0.001);
    // One of everyone, so nobody has to be made in the middle of a fight
    const cast = Object.keys(G.looks).filter((k) => k !== "rowan").map((k) => G.foes.spawn(k, c.clone(), { wait: 99 })), herd = G.life.kinds.map((k) => { const b = G.life.make(k).root; b.position.copy(c); return b; }); for (const e of cast) e.rig.root.position.copy(c); W.scene?.updateMatrixWorld(); G.draw(); for (const e of cast) G.foes.remove(e); for (const b of herd) b.removeFromParent(); F.clear(); };
  G.applyQuality(); G.saveSettings(); W.refresh(); W.settle(); G.toTitle(); G.frame(0.016); warm(); document.getElementById("loading").remove(); requestAnimationFrame(loop);
})();
