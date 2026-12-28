// Starts everything, and runs it once per frame.
"use strict";
(() => {
  const P = G.player, W = G.world, I = G.input, U = Math, canvas = document.getElementById("game");
  const R = (G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.28;
  let ratio = 1, top = 1; const size = () => { R.setPixelRatio(ratio); R.setSize(innerWidth, innerHeight, false); G.camera.aspect = innerWidth / innerHeight; G.camera.updateProjectionMatrix(); G.fx.points.material.uniforms.h.value = innerHeight * ratio * 0.85; G.hud.size(); }; addEventListener("resize", size);
  G.applyQuality = () => { const q = G.settings.quality; top = U.min(devicePixelRatio, [0.8, 1.15, 2][q]); ratio = top; W.setGrass([16000, 50000, 95000][q]); W.U.uR.value = [40, 54, 66][q]; W.sparse = q < 1; const s = [1024, 2048, 2048][q]; if (W.sun.shadow.mapSize.x !== s) { W.sun.shadow.mapSize.set(s, s); W.sun.shadow.map?.dispose(); W.sun.shadow.map = null; } size(); };

  G.stop = G.slowT = 0; G.slowFoe = -9;
  const prompt = () => { let best = null, bd = 1e9; if (P.state === "ground" && !G.foes.fight && !G.story.boss()) for (const u of G.story.uses()) { const d = U.hypot(u.pos.x - P.pos.x, u.pos.z - P.pos.z); if (d < u.r && U.abs(u.pos.y - P.pos.y) < 2.6 && d < bd) { bd = d; best = u; } } G.prompt = best; };
  const frame = (G.frame = (real) => {
    I.poll(); const dt = U.min(real, 0.05), m = G.mode;
    if (m === "play") {
      prompt(); if (I.hit.menu) return G.menu.open("pause"); if (I.hit.view && !G.space.door?.practice) return G.menu.open("map"); if (G.tutorial.on) { G.tutorial.update(); if (G.mode !== "play") return; }
      // A hit holds everything for a moment, and the last shade of a fight goes in slow motion
      let w = dt; if (G.stop > 0) { G.stop -= dt; w = dt * 0.03; } else if (G.slowT > 0) { G.slowT -= dt; w = dt * 0.3; }
      // A shade that bursts does it right away, even while the hit holds everything else
      G.popT = U.max(0, (G.popT || 0) - dt); G.fxDt = G.popT > 0 ? U.max(w, dt * 0.7) : 0;
      P.update(w, dt); if (G.mode !== "play") { G.cam.update(dt); return; }
      G.slowFoe -= dt; G.foes.update(G.slowFoe > 0 ? w * 0.16 : w, G.fxDt || w); G.space.tick?.(w); G.scenery.update(w); G.fx.update(G.fxDt || w); G.story.update(w, dt); if (G.space.outside) { G.foes.roam(w); G.rifts.update(w); G.courses.update(w); G.life.update(w); W.update(w, G.camera, P.pos); } else W.U.uTime.value += w; G.cam.update(dt);
    } else if (m === "menu") { G.menu.step(dt); if (G.mode === "menu" && G.menu.blade === "map") W.update(0.0001, G.menu.mapCam, P.pos); }
    else if (m === "dying" || m === "over") { P.drop(dt * 0.7); P.pose(dt); G.fx.update(dt * 0.3); if (G.space.outside) W.update(dt * 0.3, G.camera, P.pos); G.cam.update(dt); if (m === "over") G.menu.overStep(dt); }
    else if (m === "title") { const t = (G.titleT = (G.titleT || 0) + dt) * 0.04 + 2.3, c = G.RUINS[0], x = c.x + U.cos(t) * 62, z = c.z + U.sin(t) * 62; W.time = 0.16; W.update(dt, G.camera, G.v3(c.x, c.y, c.z)); G.camera.position.set(x, U.max(W.ground(x, z), c.y) + 15, z); G.camera.lookAt(c.x, c.y + 8, c.z); P.pose(dt); G.menu.titleStep(dt); }
    G.post.update(dt); G.audio.update(G.space.outside ? W.g || 0 : 0.6, G.foes.fight && m === "play", G.space.outside ? W.wet : 0);
  });
  G.draw = () => { const map = G.mode === "menu" && G.menu.blade === "map"; if (map) { R.setRenderTarget(null); R.render(W.scene, G.menu.mapCam); } else G.post.render(G.space.scene, G.camera); };

  // A controller doesn't count as someone being there, so ask for the screen to stay on while you play
  let awake = null, asking = false; const wake = () => { const want = G.mode === "play" && !document.hidden; if (want && !awake && !asking && navigator.wakeLock) { asking = true; navigator.wakeLock.request("screen").then((l) => { awake = l; l.addEventListener("release", () => (awake = null)); }, () => {}).finally(() => (asking = false)); } else if (!want && awake) { awake.release().catch(() => {}); awake = null; } }; setInterval(wake, 5000);

  // If frames come slowly, draw fewer pixels; when there's room, draw more again
  let last = 0, slow = 0, quick = 0;
  const loop = (t) => { requestAnimationFrame(loop); const real = U.min(0.25, (t - last) / 1000 || 0.016); last = t; G.hud.update(real); frame(real); G.draw(); if (real > 0.021 && real < 0.2) { slow += real; quick = 0; } else { quick += real; slow = U.max(0, slow - real * 0.5); } if (slow > 1.6 && ratio > 0.6) { ratio = U.max(0.6, ratio - 0.15); slow = 0; size(); } if (quick > 9 && ratio < top && real < 0.0125) { ratio = U.min(top, ratio + 0.1); quick = 0; size(); } };
  addEventListener("error", (e) => { G.lastError = e.message; }); document.addEventListener("visibilitychange", () => { if (document.hidden && G.mode === "play") G.menu.open("pause"); });

  // Draw one of every effect before anyone's looking, so the first big hit doesn't make the graphics card stop and think
  const warm = () => { const c = G.v3(), F = G.fx; G.camera.updateMatrixWorld(); c.set(0, 0, -6).applyMatrix4(G.camera.matrixWorld); F.burst(c, 0xffffff); F.crack(c, 1); F.slash(c, c, 0xffffff, 1); F.ring(c, 1, 0xffffff); F.ring(c, 1, 0xffffff, 1, true); F.arc(c, c, 0xffffff); F.wind(c, G.v3(1, 0, 0)); F.puff(c); G.foes.portal(c, 1); G.actors.traverse((o) => (o.frustumCulled = false)); F.update(0.001);
    // One of everyone, so nobody has to be made in the middle of a fight
    const cast = Object.keys(G.looks).filter((k) => k !== "rowan").map((k) => G.foes.spawn(k, c.clone(), { wait: 99 })), herd = G.life.kinds.map((k) => { const b = G.life.make(k).root; b.position.copy(c); return b; }); for (const e of cast) e.rig.root.position.copy(c); W.scene?.updateMatrixWorld(); G.draw(); for (const e of cast) G.foes.remove(e); for (const b of herd) b.removeFromParent(); F.clear(); };
  G.applyQuality(); G.saveSettings(); W.refresh(); W.settle(); G.toTitle(); G.frame(0.016); warm(); document.getElementById("loading").remove(); requestAnimationFrame(loop);
})();
