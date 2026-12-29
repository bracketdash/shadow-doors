// Pictures of set places side by side, to compare the look before and after a change. Paste into the console, then: views("land"), views("regions"), views("moods") or views([[name, x, z, yaw, pitch, dist, time, doors shut], …]). views() puts it away.
"use strict";
window.VIEWS = {
  land: [["start, morning", -34, 326, 0.35, -0.18, 7, 0.2, 0], ["river", 60, 200, -0.9, -0.22, 8, 0.33, 12], ["wood", 262, 120, 1.2, -0.12, 7, 0.3, 12], ["mountains", 40, -330, 0.1, -0.05, 8, 0.12, 12], ["mesa", -330, 160, 0.8, -0.1, 8, 0.6, 12], ["shore, sunset", 160, 560, 3.6, -0.08, 8, 0.73, 12]],
  regions: [["glass", 560, -370, 0.3, -0.12, 8, 0.3, 12], ["caps", 640, 440, 0.4, -0.1, 8, 0.3, 12], ["dunes", -760, 110, 0.4, -0.12, 8, 0.4, 12], ["bloom", -520, 640, 0.5, -0.1, 8, 0.25, 12], ["ash", 60, 845, 0.2, -0.1, 8, 0.68, 12], ["ice", -200, -780, 0.6, -0.1, 8, 0.2, 12]],
  moods: [["gloom", -120, 215, 0.3, -0.14, 7, 0.3, 0], ["night", -34, 330, 0.35, -0.12, 7, 0.88, 12], ["dawn", 120, 270, 1.6, -0.06, 8, 0.03, 12], ["high noon", -60, 110, 0.2, -0.25, 9, 0.38, 12], ["from above", -60, 90, 2.4, -0.3, 12, 0.24, 6, 40], ["last door", 0, -20, 0, -0.1, 9, 0.35, 12]],
};
window.views = (set, cols = 3) => {
  let c = document.querySelector("#sheet"); if (!set) { c?.remove(); G.frame = window.keepFrame || G.frame; window.keepFrame = null; return "put away"; }
  const P = G.player, W = G.world, list = typeof set === "string" ? VIEWS[set] : set, rows = Math.ceil(list.length / cols), out = []; document.querySelector("#title").style.display = "none"; window.keepFrame ||= G.frame; G.frame = () => {}; const frame = window.keepFrame, roam = G.foes.roam;
  if (!c) { c = document.createElement("canvas"); c.id = "sheet"; c.style.cssText = "position:fixed;inset:0;z-index:99;width:100%;height:100%;background:#000"; document.body.append(c); } c.width = 1800; c.height = Math.round((1800 / cols) * (innerHeight / innerWidth)) * rows; const x = c.getContext("2d"), w = c.width / cols, h = c.height / rows;
  G.foes.roam = () => {}; G.story.fresh();
  list.forEach(([name, px, pz, yaw, pitch, dist, time, shut, lift = 0, door], i) => {
    G.DOORS.forEach((d, n) => (d.state = n < shut ? "sealed" : "open")); G.story.visits = 2; G.story.final = "hidden"; W.refresh(); W.settle(); W.g = undefined; W.U.uFogD.value = 0.002;
    if (door) { G.temple.enter([...G.DOORS, G.LAST].find((d) => d.id === door)); for (const r of G.space.rooms) r.done = true; if (pz === "start") { px = G.space.start.x; pz = G.space.start.z; } if (typeof pz === "string" && pz.startsWith("room")) { const e = G.space.rooms[+pz.slice(4)].entry; px = e.x; pz = e.z; } } else if (!G.space.outside) G.setSpace(W.space);
    const y = door ? Math.max(...G.space.boxes.filter((b) => b.solid && px > b.min.x && px < b.max.x && pz > b.min.z && pz < b.max.z).map((b) => b.max.y), -40) : W.space.top(px, pz); P.act = null; P.put(px, Math.max(y, door ? -99 : 0.2) + 0.05 + lift, pz, yaw); G.cam.pitch = pitch; G.cam.want = dist; W.time = time;
    for (let n = 0; n < 50; n++) { if (lift) { P.pos.y = y + lift; P.vel.set(0, 0, 0); } W.time = time; frame(1 / 60); G.cam.pitch = pitch; G.cam.want = dist; G.cam.yaw = yaw; } const gl = G.renderer.getContext(), t = performance.now(); for (let n = 0; n < 4; n++) { G.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } const ms = (performance.now() - t) / 4; G.draw(); x.drawImage(G.renderer.domElement, (i % cols) * w, Math.floor(i / cols) * h, w, h);
    x.font = "600 18px 'Segoe UI'"; x.fillStyle = "#000a"; x.fillRect((i % cols) * w, Math.floor(i / cols) * h, 220, 26); x.fillStyle = "#fff"; x.fillText(`${name}  ${ms.toFixed(1)} ms`, (i % cols) * w + 8, Math.floor(i / cols) * h + 19); out.push(`${name} ${ms.toFixed(1)}`);
  });
  G.foes.roam = roam; return out.join(", ") + ` at ${G.renderer.domElement.width}x${G.renderer.domElement.height}, ${G.renderer.info.render.triangles} triangles, ${G.renderer.info.render.calls} calls in the last pass`;
};
