// Where the loading time goes, script by script. From a server: await loading() loads the page again inside itself, with a mark after each script.
"use strict";
window.loading = async () => {
  const h = (await (await fetch("/index.html", { cache: "no-store" })).text()).replace(/<head>/i, '<head><base href="/">').replace(/(<script[^>]*src="([^"]+)"[^>]*><\/script>)/g, '$1<script>performance.mark("$2")<\/script>'), f = document.createElement("iframe"); f.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:99"; document.body.append(f);
  await new Promise((r) => { f.contentWindow.addEventListener("load", r, { once: true }); f.onload = r; f.srcdoc = h; }); const w = f.contentWindow; for (let i = 0; i < 200 && !w.performance.getEntriesByType("mark").some((m) => /main/.test(m.name)); i++) await new Promise((r) => setTimeout(r, 100)); let t = 0; const l = w.performance.getEntriesByType("mark").map((m) => { const d = m.startTime - t; t = m.startTime; return [m.name.replace("src/", ""), d]; }); f.remove(); return [`${t.toFixed(0)} ms in all`, ...l.sort((a, b) => b[1] - a[1]).slice(0, 14).map(([n, d]) => `${n} ${d.toFixed(0)}`)];
};
