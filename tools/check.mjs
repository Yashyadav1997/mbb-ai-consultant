// Checks the content, then the page in headless Chrome at three widths. Exits 1 if anything fails.
// Usage: node tools/check.mjs [--shots folder]
import { readFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createServer } from "node:http"; import { spawn } from "node:child_process"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
import { build } from "./build.mjs";
const root = fileURLToPath(new URL("..", import.meta.url)), read = f => readFileSync(root + f, "utf8"), fails = [], bad = m => fails.push(m), wait = ms => new Promise(r => setTimeout(r, ms));
const shots = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;

/* ---------- content ---------- */
const html = read("index.html"); if (html !== build()) bad("index.html doesn't match src/. Run node tools/build.mjs");
if (html.length > 450 * 1024) bad(`index.html is ${Math.round(html.length / 1024)} KB. The limit is 450.`);
if (/<(?:script|img|iframe|source|video)[^>]+src=["']?https?:|<link[^>]+href=["']?https?:|@import|url\(\s*["']?https?:/i.test(html)) bad("The page loads something from another site");
const calls = [...html.matchAll(/fetch\(\s*["'`]([^"'`]+)/g)].map(m => m[1]); if (calls.some(u => u !== "https://api.anthropic.com/v1/messages")) bad("Unexpected network call: " + calls);
if (/sk-ant-[A-Za-z0-9]{6}/.test(html)) bad("Something that looks like an API key is in the page");
const D = new Function(read("src/data.js") + ";return{TREES,STEPS,PROBLEMS,FW,GUESS,CASES,KINDS,INDUSTRIES}")(), names = new Set(D.FW.map(f => f.n));
for (const c of D.CASES) if (/kellogg|sloan|tuck|darden|harvard|hbs/i.test(c.s)) bad("Case from a restricted book: " + c.q);
for (const c of D.CASES) { if (!D.KINDS[c.k] || !c.s || !c.q || c.q.length > 160 || !c.f || c.f.length > 120 || !(c.b?.length >= 2 && c.b.length <= 5)) bad("Case needs a kind, source, prompt, 2 to 5 opening points and a first question: " + c.q); if (c.v !== undefined && !/^[\w-]{11}$/.test(c.v)) bad("Case has a bad video id: " + c.q); }
if (new Set(D.CASES.map(c => c.q)).size !== D.CASES.length) bad("The same case is in twice"); if (D.CASES.length > 150) bad("Keep at most 150 cases (now " + D.CASES.length + ")");
{ const v = D.CASES.map(c => c.v).filter(Boolean); if (new Set(v).size !== v.length) bad("The same video is used for two cases"); }
for (const f of D.FW) { for (const p of f.f) if (!D.PROBLEMS.some(x => x[0] === p)) bad(`Framework ${f.n} points to unknown problem ${p}`); if (f.src && !/^https:\/\//.test(f.src.u)) bad(`Framework ${f.n} has no https source`); }
for (const [k, t] of Object.entries(D.TREES)) if (t.b.flatMap(b => b[1]).length !== t.demo.length) bad(`Tree ${k} demo length`);
const iso = /^\d{4}-\d{2}-\d{2}$/, today = new Date(Date.now() + 14 * 36e5).toISOString().slice(0, 10), days = JSON.parse(read("src/briefing.json")).days, hosts = {};
if (!days.length || days.length > 14) bad(`Keep 1 to 14 days in the briefing (now ${days.length})`);
days.forEach((d, i) => {
  const at = `Briefing ${d.date}`; if (!iso.test(d.date) || d.date > today) bad(at + ": bad date"); if (i && d.date >= days[i - 1].date) bad(at + ": days must run newest first, one entry each");
  if (d.items.length < 5 || d.items.length > 8) bad(at + ": needs 5 to 8 items"); if (new Set(d.items.map(n => n.k)).size < 4) bad(at + ": needs at least 4 different kinds"); if (new Set(d.items.map(n => n.t)).size !== d.items.length) bad(at + ": repeated headline");
  d.items.forEach((n, j) => { const w = `${at} item ${j + 1}`, long = (f, m) => { if (typeof n[f] !== "string" || !n[f].trim() || n[f].length > m) bad(`${w}: "${f}" must be 1 to ${m} characters`); };
    long("t", 90); long("w", 340); long("so", 260); long("q", 200); if (!["rise", "fall", "launch", "deal", "economy", "idea"].includes(n.k)) bad(`${w}: unknown kind ${n.k}`);
    if (!Array.isArray(n.f) || !n.f.length || n.f.some(x => !names.has(x))) bad(`${w}: "f" must name frameworks on the page: ${n.f}`);
    if (!n.s?.n || !/^https:\/\/[^\s"<>]+$/.test(n.s?.u || "")) bad(`${w}: needs a named https source`); else { const u = new URL(n.s.u); if (u.pathname.length < 2) bad(`${w}: link to the article, not a home page`); }
    if (!iso.test(n.s?.d || "") || n.s.d > d.date || (new Date(d.date) - new Date(n.s.d)) / 864e5 > 31) bad(`${w}: source date must be within 31 days before the briefing`);
    if (/\b(?:you should|we recommend|time to) (?:buy|sell|invest)|\bbuy (?:the|this) stock|price target/i.test(n.w + n.so + n.q)) bad(`${w}: reads like investment advice`); });
});
const words = days[0].items.map(n => [n.t, n.w, n.so, n.q].join(" ")).join(" "); const banned = ["delve", "game-changer", "game changer", "unlock", "landscape", "leverage the", "in today's", "—", "seamless", "robust"]; for (const x of banned) if (words.toLowerCase().includes(x)) bad(`Latest briefing uses "${x}". Write it plainly.`);

const lessons = JSON.parse(read("src/lessons.json")).lessons, old = existsSync(root + "archive/lessons.json") ? JSON.parse(read("archive/lessons.json")).lessons : [], ids = [...lessons, ...old].map(n => n.v?.id);
if (!lessons.length || lessons.length > 30) bad(`Keep 1 to 30 lessons on the page (now ${lessons.length})`); if (new Set(ids).size !== ids.length) bad("The same video is used in two lessons");
lessons.forEach((n, i) => { const w = `Lesson ${i + 1}`; for (const [f, m] of [["t", 60], ["q", 200], ["a", 320], ["w", 320]]) if (typeof n[f] !== "string" || !n[f].trim() || n[f].length > m) bad(`${w}: "${f}" must be 1 to ${m} characters`);
  if (!["Structure", "Numbers", "Estimating", "Communicating", "Recommending", "Business sense", "Preparing"].includes(n.k)) bad(`${w}: unknown topic ${n.k}`); if (!iso.test(n.date) || n.date > today || (i && n.date > lessons[i - 1].date)) bad(`${w}: bad date, or not newest first`);
  if (!/^[\w-]{11}$/.test(n.v?.id || "") || !n.v?.t || !n.v?.by || !iso.test(n.v?.d || "")) bad(`${w}: credit the video with its id, title, channel and date`); if (n.date === lessons[0].date) for (const x of banned) if ([n.t, n.q, n.a, n.w].join(" ").toLowerCase().includes(x)) bad(`${w} uses "${x}". Write it plainly.`); });

/* ---------- page ---------- */
const chrome = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(p => p && existsSync(p));
if (!chrome) bad("Chrome not found. Set CHROME to its path."); else {
  const [freeTest, freeFake] = read("tests/free.js").split("/* ---------- FAKE ---------- */");
  const files = { "/free.js": ["text/javascript", freeTest], "/": ["text/html", html], "/page.js": ["text/javascript", read("tests/page.js")], "/coach.js": ["text/javascript", read("tests/coach.js")], "/partner.js": ["text/javascript", read("tests/partner.js")], "/look.js": ["text/javascript", read("tests/look.js")] };
  const server = createServer((q, r) => { const f = files[q.url.split("?")[0]]; r.writeHead(f ? 200 : 404, { "content-type": (f?.[0] || "text/plain") + ";charset=utf-8" }); r.end(f?.[1] || ""); }); await new Promise(r => server.listen(0, "127.0.0.1", r));
  const origin = `http://127.0.0.1:${server.address().port}`, dir = mkdtempSync(join(tmpdir(), "mbb-check-")), p = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  try {
    const url = await new Promise((ok, no) => { let b = ""; const t = setTimeout(() => no(new Error("Chrome didn't start")), 20000); p.stderr.on("data", d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) { clearTimeout(t); ok(m[0]); } }); p.on("exit", () => no(new Error("Chrome closed early"))); });
    const ws = new WebSocket(url); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error("Can't talk to Chrome")); }); let id = 0; const open = new Map(), subs = [];
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const o = open.get(m.id); open.delete(m.id); m.error ? o[1](new Error(m.error.message)) : o[0](m.result); } else subs.forEach(f => f(m)); };
    const send = (method, params = {}, sessionId) => new Promise((a, b) => { open.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params, sessionId })); });
    async function run(name, width, height, calm, scripts, shoot = true, before = "") {
      const { browserContextId } = await send("Target.createBrowserContext"), { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId, width, height }), { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true }), seen = [];
      subs.push(m => { if (m.sessionId !== s) return; if (m.method === "Runtime.exceptionThrown") seen.push("script error: " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200)); if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") seen.push("console error"); if (m.method === "Network.requestWillBeSent" && !/^(data|blob|about):/.test(m.params.request.url) && !m.params.request.url.startsWith(origin)) seen.push("outside request: " + m.params.request.url); });
      for (const d of ["Page", "Runtime", "Network"]) await send(d + ".enable", {}, s);
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }, s); await send("Emulation.setFocusEmulationEnabled", { enabled: true }, s); await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: calm ? "reduce" : "no-preference" }] }, s);
      const js = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(name + ": " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
      if (before) await send("Page.addScriptToEvaluateOnNewDocument", { source: before }, s);
      await send("Page.navigate", { url: origin + "/" }, s); await wait(calm ? 700 : 7000); if (await js("scrollY") !== 0) bad(name + ": the page jumps on load");
      if (shots && shoot) { mkdirSync(shots, { recursive: true }); const tall = await js("document.documentElement.scrollHeight"); await send("Emulation.setDeviceMetricsOverride", { width, height: Math.min(tall, 15000), deviceScaleFactor: 1, mobile: false }, s); await wait(500); writeFileSync(join(shots, name + ".png"), Buffer.from((await send("Page.captureScreenshot", { format: "png" }, s)).data, "base64")); await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }, s); await wait(200); }
      for (const [file, v] of scripts) { const out = await js(`(async()=>{document.documentElement.style.scrollBehavior="auto";await new Promise((r,j)=>{const s=document.createElement("script");s.src="/${file}.js";s.onload=r;s.onerror=j;document.head.append(s)});return await window.${v}})()`); console.log(`${name}, ${file}: ${out.at(-1)}`); out.slice(0, -1).forEach(f => bad(`${name}, ${f}`)); }
      [...new Set(seen)].forEach(x => bad(`${name}: ${x}`)); await send("Target.closeTarget", { targetId });
    }
    const page = [["look", "T0"], ["page", "T1"]], coach = [["coach", "T2"]], partner = [["partner", "T3"]], free = [["look", "T0"], ["free", "T4"]]; // each run has its own tab, so they go side by side
    for (const r of await Promise.allSettled([run("desktop", 1280, 820, false, page), run("desktop", 1280, 820, false, coach, false), run("desktop", 1280, 820, false, partner, false), run("phone", 375, 812, false, partner, false), run("free-desktop", 1280, 820, false, free, true, freeFake), run("free-phone", 375, 812, false, free, true, freeFake), run("phone", 375, 812, false, page), run("phone", 375, 812, false, coach, false), run("tablet", 768, 1024, false, page), run("reduced-motion", 1280, 820, true, [["look", "T0"]])])) if (r.status === "rejected") bad(r.reason.message);
    ws.close();
  } catch (e) { bad(e.message); } finally { p.kill(); server.close(); await wait(400); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
}
if (fails.length) { console.error("\nFAILED\n- " + fails.join("\n- ")); process.exit(1); } console.log("All checks passed."); process.exit(0);
