// Post-deploy check of the live site, run locally (needs Google Chrome and Node 22+).
//
//   node .github/scripts/check_live.mjs                  # https://kubershahi.github.io
//   node .github/scripts/check_live.mjs http://127.0.0.1:4000
//
// For every page in sitemap.xml, plus /cv/ and /404.html, it loads the page three ways
// (desktop, desktop on a slow connection, phone on a slow connection) and reports the
// layout shift (CLS), console errors, and transfer size. Exits 1 if any page has
// CLS >= 0.1 (Google's "good" limit), a console error, or an HTTP status >= 400.
// Links are checked separately: `lychee --no-progress <url>` (lychee is in environment.yml).

import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = (process.argv[2] || "https://kubershahi.github.io").replace(/\/$/, "");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const MODES = [
  { name: "desktop", width: 1366, slow: false },
  { name: "desktop slow", width: 1366, slow: true },
  { name: "phone slow", width: 390, slow: true },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pages() {
  const xml = await (await fetch(`${base}/sitemap.xml`)).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  return [...new Set([...urls, "/cv/", "/404.html"])].sort();
}

async function measure(path, mode) {
  const profile = mkdtempSync(join(tmpdir(), "check-live-"));
  const port = 9400 + Math.floor(Math.random() * 500);
  const chrome = spawn(
    CHROME,
    ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--disable-gpu", "about:blank"],
    { stdio: "ignore" }
  );
  try {
    let ws;
    for (let i = 0; i < 50 && !ws; i++) {
      try {
        const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
        if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
      } catch {}
      if (!ws) await sleep(200);
    }
    await new Promise((r) => (ws.onopen = r));
    let id = 0;
    const pending = new Map();
    const errors = [];
    let bytes = 0;
    let status = 0;
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pending.has(d.id)) pending.get(d.id)(d.result), pending.delete(d.id);
      if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === "Log.entryAdded" && d.params.entry.level === "error") errors.push(`${d.params.entry.text} ${d.params.entry.url || ""}`.trim());
      if (d.method === "Network.loadingFinished") bytes += d.params.encodedDataLength;
      if (d.method === "Network.responseReceived" && d.params.type === "Document" && !status) status = d.params.response.status;
    };
    const send = (method, params = {}) =>
      new Promise((r) => {
        const i = ++id;
        pending.set(i, r);
        ws.send(JSON.stringify({ id: i, method, params }));
      });
    for (const domain of ["Runtime", "Log", "Network", "Page"]) await send(`${domain}.enable`);
    await send("Network.setCacheDisabled", { cacheDisabled: true });
    if (mode.slow)
      await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await send("Emulation.setDeviceMetricsOverride", { width: mode.width, height: 900, deviceScaleFactor: 1, mobile: mode.width < 500 });
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        "window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});" +
        // A page that redirects (404.html goes home after 3 s) saves its own score on the way out.
        "addEventListener('pagehide',()=>sessionStorage.setItem('cls '+location.pathname,window.__cls));",
    });
    await send("Page.navigate", { url: `${base}${path}` });
    await sleep(mode.slow ? 12000 : 5000);
    const r = await send("Runtime.evaluate", {
      expression: `Number(sessionStorage.getItem(${JSON.stringify("cls " + path)}) ?? window.__cls)`,
      returnByValue: true,
    });
    ws.close();
    return { cls: r.result.value ?? 0, errors, kb: Math.round(bytes / 1024), status };
  } finally {
    chrome.kill();
    await new Promise((r) => chrome.on("exit", r));
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {}
  }
}

let failed = false;
console.log(`Checking ${base}\n`);
console.log("page".padEnd(42) + MODES.map((m) => m.name.padStart(16)).join("") + "   KB");
for (const path of await pages()) {
  const results = [];
  for (const mode of MODES) results.push(await measure(path, mode));
  // /404.html answers 404 by design
  const badStatus = path !== "/404.html" && results[0].status >= 400;
  const bad = badStatus || results.some((r) => r.cls >= 0.1 || r.errors.length);
  failed ||= bad;
  console.log(
    `${bad ? "✗" : "✓"} ${path.padEnd(40)}` +
      results.map((r) => `CLS ${r.cls.toFixed(3)}`.padStart(16)).join("") +
      `${String(results[0].kb).padStart(5)}`
  );
  if (badStatus) console.log(`    HTTP ${results[0].status}`);
  for (const e of new Set(results.flatMap((r) => r.errors))) console.log(`    error: ${e}`);
}
console.log(failed ? "\nProblems found (see ✗ above)." : "\nAll pages OK: CLS < 0.1, no console errors.");
process.exit(failed ? 1 : 0);
