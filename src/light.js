// Shapes take up less room in memory. On phones they take up less still, and far things aren't drawn.
"use strict";
(() => {
  const T = THREE, U = Math, X = (G.light = { far: 0, pack() {}, update() {}, slim: (g) => g });
  // On a computer: colors and directions in half the room, closer than any eye can tell. The places stay, so the picture can come back if the graphics card stops
  const pack = (a, Kind, top) => { const out = new Kind(a.count * 4), s = a.array; for (let n = 0, i = 0, o = 0, l = a.count; n < l; n++, i += 3, o += 4) { const x = s[i] * top, y = s[i + 1] * top, z = s[i + 2] * top; out[o] = x < 0 ? x - 0.5 : x + 0.5; out[o + 1] = y < 0 ? y - 0.5 : y + 0.5; out[o + 2] = z < 0 ? z - 0.5 : z + 0.5; } return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(out, 4), 3, 0, true); };
  if (!G.phone) {
    X.slim = (g, body) => { const a = g.attributes; if (!a.color || !a.normal || a.position.count < 300 || a.color.itemSize !== 3 || !(a.color.array instanceof Float32Array) || !(a.normal.array instanceof Float32Array) || a.position.usage !== T.StaticDrawUsage) return g; const C = a.color.array; for (let n = C.length; n--; ) if (C[n] > 1) return g; g.setAttribute("color", pack(a.color, Uint16Array, 65535)); g.setAttribute("normal", body ? pack(a.normal, Int16Array, 32767) : pack(a.normal, Int8Array, 127)); if (a.surf) g.setAttribute("surf", pack(a.surf, Uint8Array, 255)); return g; };
    X.pack = () => { const seen = new Set(), skip = new Set(); G.actors.traverse((o) => skip.add(o)); G.world.scene.traverse((o) => { if (skip.has(o) || !o.isMesh || o.isSkinnedMesh || seen.has(o.geometry)) return; seen.add(o.geometry); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); X.slim(o.geometry); }); }; return;
  }
  X.far = 600; const list = [], at = G.v3(); let i = 0;
  const thing = (o) => o.isMesh && o.frustumCulled && !o.material.transparent && /Lambert|Toon|Standard/.test(o.material.type || "");
  // Colors and directions don't need as many digits as places do. Once the graphics card has a shape, nothing here reads it again
  const small = (a, Kind, top) => { const out = new Kind(a.count * 4), s = a.array; for (let n = 0; n < a.count; n++) for (let c = 0; c < 3; c++) out[n * 4 + c] = U.round(G.clamp(s[n * 3 + c], -1, 1) * top); const b = new T.InterleavedBuffer(out, 4); b.onUpload(function () { this.array = new Kind(0); }); return new T.InterleavedBufferAttribute(b, 3, 0, true); };
  X.slim = (g) => {
    const a = g.attributes; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
    if (!a.color || !a.normal || a.position.count < 300 || a.color.itemSize !== 3 || !(a.color.array instanceof Float32Array) || a.position.usage !== T.StaticDrawUsage) return g;
    g.setAttribute("color", small(a.color, Uint8Array, 255)); g.setAttribute("normal", small(a.normal, Int8Array, 127)); if (a.surf) g.setAttribute("surf", small(a.surf, Uint8Array, 255)); a.position.onUpload(function () { this.array = new Float32Array(0); }); return g;
  };
  X.pack = () => {
    const seen = new Set(), skip = new Set(); G.actors.traverse((o) => skip.add(o)); G.world.scene.traverse((o) => {
      if (skip.has(o) || !thing(o)) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere(); list.push(o); if (!seen.has(g)) { seen.add(g); X.slim(g); }
    }); X.update(true);
  };
  // Small things go sooner than big ones. A few hundred each frame, so it costs nothing to speak of
  X.update = (all) => { if (!G.space.outside && !all) return; const c = G.camera.position; for (let n = all ? list.length : U.min(400, list.length); n > 0; n--) { const o = list[(i = (i + 1) % list.length)], s = o.boundingSphere && o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere; at.copy(s.center).applyMatrix4(o.matrixWorld); const r = s.radius * o.matrixWorld.getMaxScaleOnAxis(), d = at.distanceTo(c) - r; if (d < U.min(X.far, 45 + r * 75)) o.layers.enable(0); else o.layers.disable(0); } };
})();
