// Every level behind a door: nothing off to the side that looks like somewhere to land, and nothing hanging under the platforms that move. Paste into the console, then: levels()
"use strict";
window.levels = () => {
  const T = THREE, U = Math, S = G.story, out = [], ok = (n, v, x = "") => out.push(`${v ? "ok" : "BAD"} ${n} ${x}`), draw = G.draw, roam = G.foes.roam; G.draw = () => {}; G.foes.roam = () => {}; document.querySelector("#title").style.display = "none"; S.fresh(); S.wait = 1e9; S.final = "open";
  const crags = new Set([0, 1, 2, 3].map(() => G.ruin.crag())), bb = new T.Box3(), size = G.v3(), mid = G.v3(); let moving = 0;
  for (const d of [...G.DOORS, G.LAST]) {
    if (!d.final) d.state = "open"; G.temple.enter(d); for (let i = 0; i < 10; i++) G.frame(1 / 60); const sp = G.space, far = [], hung = []; sp.scene.updateMatrixWorld(true);
    sp.scene.traverse((m) => { if (!m.isMesh || !m.visible) return; if (m.isInstancedMesh) m.computeBoundingBox(); bb.copy((m.isInstancedMesh && m.boundingBox) || (m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox))).applyMatrix4(m.matrixWorld); bb.getSize(size); bb.getCenter(mid); if (U.abs(mid.x) > 21 && U.min(size.x, size.z) > 1.5) far.push(`${m.name || m.geometry.type} ${size.x.toFixed(1)} m at ${mid.x.toFixed(0)}`); });
    const ride = sp.boxes.filter((b) => b.moves); moving += ride.length; for (const b of ride) b.mesh?.traverse((m) => { if (crags.has(m.geometry)) hung.push(b.min.z.toFixed(0)); });
    ok(`${d.name}: nowhere false to land`, !far.length, far.slice(0, 3).join("; ")); ok(`${d.name}: what moves is only a flat stone`, !hung.length, `${ride.length} moving`); G.temple.leave();
  }
  ok("there were platforms to look at", moving > 40, moving); G.draw = draw; G.foes.roam = roam; G.toTitle(); return out;
};
