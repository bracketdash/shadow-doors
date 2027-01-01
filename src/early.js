// Starts the graphics card on the land's shaders while the rest of the game is still loading. Firefox does them one at a time, off to the side, so this saves it several seconds.
"use strict";
(() => {
  const T = THREE, canvas = document.getElementById("game");
  try { G.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { document.getElementById("loading").textContent = G.phone ? "This phone's browser can't draw Shadow Doors. Try it on a computer." : "This browser can't draw 3D graphics. Try another one, or turn on hardware acceleration in its settings."; throw e; }
  const R = G.renderer; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.28;
  R.debug.checkShaderErrors = /\bshaders\b/.test(location.search); // Asking after each one means waiting for it. The checks do ask
  // The finish on (post.js) means drawing to a picture first, and that makes different shaders. This only has to be that kind of picture
  const like = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
  G.early = () => { const q = G.settings.quality; R.setRenderTarget((G.phone ? q > 1 : q > 0) ? like : null); R.compile(G.world.scene, G.camera); R.setRenderTarget(null); R.getContext().flush(); };
  // How many lights there are is part of every shader, so the village lamp (towns.js) has to be here already
  const lamp = (G.world.lamp = new T.PointLight(0xffa850, 0, 26, 1.6)); lamp.position.set(0, -50, 0); G.world.scene.add(lamp);
  G.early();
})();
