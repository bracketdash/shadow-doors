// Photo mode, from the pause screen: everything holds still while you move the camera about and take pictures. They're saved as files on this computer.
"use strict";
(() => {
  const X = (G.photo = { on: false }), I = G.input, P = G.player, U = Math, FAR = 14, $ = (s) => document.querySelector(s); let yaw = 0, pitch = 0, zoom = 58, hide = false, said = 0, keys = "";
  const at = G.v3(), bar = document.createElement("div"); bar.id = "photo"; document.body.append(bar);
  const label = () => { const look = G.pads.look() + I.pad; if (keys === look) return; keys = look; bar.innerHTML = `<b></b>${[["LS", "Move"], ["RS", "Look"], ["RT", "Up"], ["LT", "Down"], ["RB", "Closer"], ["LB", "Wider"], ["Y", "Hide Rowan"], ["A", "Take the picture"], ["B", "Done"]].map(([k, t]) => `<span>${k === "RS" && !I.pad ? "<kbd>Mouse</kbd>" : G.pads.btn(k, true)} ${t}</span>`).join("")}`; };
  X.open = () => { const c = G.camera; X.on = true; G.mode = "photo"; at.copy(c.position); yaw = G.cam.yaw; pitch = G.cam.pitch; zoom = 58; hide = false; said = 0; keys = ""; label(); document.body.classList.add("photo"); I.eat(); };
  X.close = () => { X.on = false; document.body.classList.remove("photo"); P.rig.root.visible = true; G.camera.fov = 58; G.camera.updateProjectionMatrix(); G.cam.snap = true; G.mode = "play"; document.exitPointerLock?.(); I.eat(); G.audio.play("back"); };
  // The picture has to be read right after it's drawn, or the browser has already let it go
  X.take = () => new Promise((done) => { G.draw(); G.renderer.domElement.toBlob((b) => { if (!b) return done(null); const a = document.createElement("a"), url = URL.createObjectURL(b); a.href = url; a.download = `shadow-doors-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-")}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 9000); done(b); }, "image/png"); G.audio.play("grab"); said = 2; bar.firstChild.textContent = "Saved to your downloads"; bar.animate([{ background: "rgba(255,255,255,.5)" }, {}], 200); });
  X.step = (dt) => {
    label(); if (I.hit.b || I.hit.menu) return X.close(); if (I.hit.y) { hide = !hide; G.audio.play("menu"); } P.rig.root.visible = !hide; const s = G.settings.sens, c = G.camera, fine = zoom / 58;
    yaw -= (I.look.x * 2 * dt + I.mx * 0.0022) * s * fine; pitch = G.clamp(pitch - (I.look.y * 1.5 * dt + I.my * 0.0022) * s * fine * (G.settings.invert ? -1 : 1), -1.45, 1.45); zoom = G.clamp(zoom + ((I.held.lb ? 1 : 0) - (I.held.rb ? 1 : 0) + (I.held.down ? 1 : 0) - (I.held.up ? 1 : 0)) * 32 * dt + I.scroll * 3, 16, 90);
    const v = 5 * dt, sy = U.sin(yaw), cy = U.cos(yaw), f = -I.move.y * v, r = I.move.x * v, was = at.clone(), mid = P.mid(); at.x += -sy * U.cos(pitch) * f + cy * r; at.z += -cy * U.cos(pitch) * f - sy * r; at.y += U.sin(pitch) * f + (I.trig.rt - I.trig.lt) * v;
    // Close enough to be a picture of him, and never inside something
    const d = at.clone().sub(mid); if (d.length() > FAR) at.copy(mid).add(d.setLength(FAR)); if (G.space.outside) at.y = U.max(at.y, G.world.ground(at.x, at.z) + 0.25); if (was.distanceToSquared(at) > 1e-8 && G.cast(was, at, G.space, (b) => b.thin || b.top)) at.copy(was);
    c.position.copy(at); c.rotation.set(pitch, yaw, 0, "YXZ"); if (U.abs(c.fov - zoom) > 0.01) { c.fov = zoom; c.updateProjectionMatrix(); } G.air.who.value.z = 9; G.world.U.uWho.value.z = 0; if (said > 0 && (said -= dt) <= 0) bar.firstChild.textContent = ""; if (I.hit.a) X.take();
  };
})();
