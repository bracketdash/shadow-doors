// Films set pieces, draws each as a sheet of stills, and looks for flashes and jumps: node tests/lab/film.js [--only=fight,dance] [--secs=8]
// Every frame is stepped and then drawn, so the film is smooth however slow the computer is.
"use strict";
const L = require("./lab"), a = L.args(), { execFileSync } = require("child_process"), fs = require("fs"), path = require("path"), FPS = 30;
const SCENES = {
  title: () => { G.toTitle(); return () => {}; },
  opening: () => { G.story.fresh(); return () => {}; },
  run: () => { film.land(-34, 318); return (i) => { bot.pad.axes[1] = -1; G.cam.yaw += 0.01; if (i === 60) bot.set("l3", 1); if (i === 62) bot.set("l3", 0); if (i % 70 === 30) bot.set("y", 1); if (i % 70 === 36) bot.set("y", 0); }; },
  fly: () => { film.land(0, 200, 50); G.player.grounded = false; G.player.state = "air"; return (i) => { bot.set("b", i === 5); bot.pad.axes[1] = i > 20 ? -0.4 : 0; bot.pad.axes[0] = i > 60 ? 0.6 : 0; }; },
  fight: () => { film.land(-34, 318); film.foes(["shade", "imp", "shade", "guard", "imp", "brute"]); return () => bot.fight(0.7); },
  slam: () => { film.land(-34, 318); film.foes(["shade", "imp", "shade", "imp"]); return (i) => { bot.set("y", i === 3 || i === 12); bot.set("a", i > 22 && i < 90); }; },
  storm: () => { film.land(-34, 318); film.foes(["shade", "imp", "shade", "guard", "imp", "brute"]); G.player.heat = 100; return (i) => { if (i === 20) { bot.set("lb", 1); bot.set("rb", 1); } else if (i === 24) { bot.set("lb", 0); bot.set("rb", 0); } else if (i > 30) bot.fight(0.7); }; },
  dance: () => { G.story.fresh(); G.temple.enter(G.DOORS[0]); G.story.seal(G.DOORS[0]); return () => {}; },
  door: () => { G.story.fresh(); G.settings.god = true; G.temple.enter(G.DOORS[0]); return () => { if (G.space.enemies.length) bot.fight(0.7); else bot.pad.axes[1] = -1; }; },
  boss: () => { G.story.fresh(); G.settings.god = true; G.story.openAll(); G.temple.enter(G.LAST); G.temple.last(); return () => { if (G.space.enemies.some((e) => !e.talk)) bot.fight(0.7); else bot.pad.axes[1] = -1; }; },
  village: () => { const t = G.TOWNS[0]; film.land(t.x, t.z + 26); return () => { bot.pad.axes[1] = -0.6; }; },
  hurt: () => { film.land(-34, 318); G.settings.god = false; film.foes(["brute", "shade", "shade", "lancer"]); return () => {}; },
};
const setup = () => { const P = G.player; G.toTitle(); document.querySelector("#title").style.display = "none"; window.film = { land(x, z, up = 0) { G.story.fresh(); G.gifts.all = true; G.settings.god = true; P.put(x, G.world.space.top(x, z) + 0.05 + up, z, 0); }, foes(l) { l.forEach((k, i) => { const r = (i / l.length) * 6.28, x = P.pos.x + Math.cos(r) * 6, z = P.pos.z + Math.sin(r) * 6; G.foes.spawn(k, G.v3(x, G.foes.floorAt(x, z, P.pos.y + 2), z), { aware: true }); }); } }; };
const run = (args) => { try { return execFileSync(L.ffmpeg, args, { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1e9 }); } catch (e) { throw new Error(String(e.stderr).slice(-800)); } };
(async () => {
  const s = await L.serve(a.root ? path.resolve(a.root) : undefined), b = await L.browser(), secs = a.secs || 8; let bad = 0;
  await L.pool(Object.entries(SCENES).filter(([n]) => !a.only || String(a.only).split(",").includes(n)).map(([name, f]) => async () => {
    const dir = path.join(L.OUT, "film-" + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); const p = await L.game(b, s.url, { still: true, seed: 4, size: { width: 960, height: 540 } }); await p.load("bot"); await p.evaluate(setup); if (name === "title") await p.evaluate(() => (document.querySelector("#title").style.display = ""));
    await p.evaluate(`window.step = (${f})(); window.n = 0`); for (let i = 0; i < secs * FPS; i++) { await p.evaluate((fps) => { step(n++); for (let k = 0; k < 2; k++) { G.hud.update(1 / 60); G.frame(1 / 60); } G.light.update(); G.draw(); }, FPS); await p.screenshot({ path: path.join(dir, `${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 82 }); }
    const src = ["-y", "-framerate", String(FPS), "-i", path.join(dir, "%04d.jpg")], out = path.join(L.OUT, name); run([...src, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", out + ".mp4"]); run([...src, "-vf", `fps=${20 / secs},scale=384:-1,tile=5x4`, "-frames:v", "1", out + ".jpg"]);
    // How much the picture changes from one frame to the next. One frame that changes a lot and then changes back is a flash
    run([...src, "-vf", `scale=96:54,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=${path.relative(process.cwd(), out).replace(/\\/g, "/")}.txt`, "-f", "null", "-"]); const y = [...fs.readFileSync(out + ".txt", "utf8").matchAll(/YAVG=([\d.]+)/g)].map((m) => +m[1]), flash = []; for (let i = 1; i < y.length - 1; i++) if (Math.abs(y[i] - y[i - 1]) > 18 && Math.abs(y[i + 1] - y[i]) > 18 && Math.sign(y[i] - y[i - 1]) !== Math.sign(y[i + 1] - y[i])) flash.push(`${(i / FPS).toFixed(2)}s`); const dark = y.filter((v) => v < 18).length;
    console.log(`${flash.length || p.errors.length ? "LOOK" : "ok  "} ${name}: ${y.length} frames, brightness ${Math.min(...y).toFixed(0)} to ${Math.max(...y).toFixed(0)}${dark ? `, ${dark} nearly black` : ""}${flash.length ? ", flashes at " + flash.slice(0, 8).join(" ") : ""} ${p.errors.slice(0, 2)}`); if (p.errors.length) bad++; fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(out + ".txt"); await p.context().close();
  }), a.at || 6); await b.close(); s.close(); process.exitCode = bad ? 1 : 0;
})();
