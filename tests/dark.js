// For looking at the dark places: await dark("wood", 420) stands Rowan that far from it, looking its way
window.dark = async (id, far = 400, h = 30, pitch = 0.02, side = 0) => {
  const P = G.player, W = G.world, d = G.DOORS.find((q) => q.id === id), q = d.dark, a = Math.atan2(G.START.x - q.x, G.START.z - q.z) + side, x = q.x + Math.sin(a) * far, z = q.z + Math.cos(a) * far;
  document.querySelector("#title").style.display = "none"; G.mode = "play"; G.foes.roam = () => {}; P.put(x, Math.max(0, W.ground(x, z)) + h, z, a); W.retarget?.(); W.settle(); G.cam.pitch = pitch; G.cam.snap = true;
  return { near: G.blight.on?.name, clouds: G.blight.cloud.geometry.instanceCount };
};
