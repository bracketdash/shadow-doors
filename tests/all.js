// Runs one of the checks after bot.js and shows only what went wrong: await all("bugs"). Reload the page between checks.
"use strict";
window.all = async (name, ...files) => {
  const load = async (f) => (0, eval)(await (await fetch(`/tests/${f}.js`, { cache: "no-store" })).text()), t = performance.now(); await load("bot"); for (const f of files.length ? files : [name]) await load(f);
  const roam = G.foes.roam; let r; try { r = await window[name](); } catch (e) { return [name, e.stack]; } finally { G.foes.roam = roam; /* Many checks send the packs away and forget them */ } const l = [].concat(r); return [name, l.length, l.filter((q) => !/^ok/.test(q)), `${((performance.now() - t) / 1000).toFixed(1)}s`];
};
