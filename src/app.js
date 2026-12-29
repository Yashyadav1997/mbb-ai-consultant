/* ===================== Helpers ===================== */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const EASE = "cubic-bezier(.2,.8,.2,1)";
function move(node, frames, ms = 450, delay = 0) { if (node && !calm.matches) node.animate(frames, { duration: ms, delay, easing: EASE, fill: "backwards" }); }
const rise = (node, delay = 0) => move(node, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], 420, delay);
const pick = a => a[Math.floor(Math.random() * a.length)];
const other = (a, now) => { let x; do x = pick(a); while (x === now && a.length > 1); return x; };
const trim = n => String(+(+n.toPrecision(12)).toPrecision(3)); // two steps, so 36.75 stored as 36.7499… still rounds up
function short(n, pre = "") {
  const s = n < 0 ? "−" : "", a = Math.abs(n);
  for (const [v, w] of [[1e12, " trillion"], [1e9, " billion"], [1e6, " million"]]) if (a >= v * .9995) return s + pre + trim(a / v) + w;
  return s + pre + (a >= 1000 ? (+a.toPrecision(3)).toLocaleString("en-US") : trim(a));
}
const full = (n, pre = "") => (n < 0 ? "−" : "") + pre + Math.abs(Math.round(n)).toLocaleString("en-US");
// Reads "40m", "1.2 billion", "15%", "₹3,000", "2 lakh"
function readNum(s) {
  const m = String(s).toLowerCase().replace(/[,\s$₹£€]/g, "").replace("−", "-").match(/^(-?\d*\.?\d+)(k|thousand|m|mn|million|b|bn|billion|t|tn|trillion|l|lakh|lakhs|cr|crore|crores)?(%|[a-z]*)$/);
  if (!m) return NaN;
  const u = m[2] || "", k = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, t: 1e12, tn: 1e12, trillion: 1e12, l: 1e5, lakh: 1e5, lakhs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7 };
  return parseFloat(m[1]) * (k[u] || 1);
}
// localStorage can throw in private or embedded windows
const mem = {};
const store = { get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { mem[k] = v; return false; } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch {} } };
function tween(node, to, fmt) {
  const from = node._v ?? to; node._v = to; cancelAnimationFrame(node._f);
  if (calm.matches || from === to || document.hidden) { node.textContent = fmt(to); return; }
  const t0 = performance.now();
  (function step(t) { const p = Math.min(1, Math.max(0, (t - t0) / 260)); node.textContent = fmt(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) node._f = requestAnimationFrame(step); })(t0);
}
function chips(box, items, now, onPick) {
  box.innerHTML = items.map(([v, l]) => `<button class="chip" type="button" data-v="${esc(v)}" aria-pressed="${v === now}">${esc(l)}</button>`).join("");
  box.onclick = e => { const b = e.target.closest("[data-v]"); if (!b) return; for (const c of box.querySelectorAll("[data-v]")) c.setAttribute("aria-pressed", c === b); onPick(b.dataset.v); };
}
function slider(box, list, onInput) { // [key,label,value,min,max,step,format]
  box.innerHTML = list.map(([k, l, v, lo, hi, st]) => `<label class="sl"><span>${esc(l)}</span><output></output><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}"></label>`).join("");
  const val = {}, read = () => box.querySelectorAll("input").forEach((i, n) => { val[i.dataset.k] = +i.value; i.previousElementSibling.textContent = list[n][6](+i.value); });
  box.oninput = () => { read(); onInput(val); }; read(); onInput(val);
}

/* ===================== Nav ===================== */
{
  const links = [...$("links").querySelectorAll("a")], ink = $("ink"); let cur = links[0];
  const place = () => { ink.style.transform = `translateX(${cur.offsetLeft}px) scaleX(${cur.offsetWidth / 100})`; };
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const l = links.find(a => a.hash === "#" + e.target.id); if (!l) return;
    cur.removeAttribute("aria-current"); cur = l; cur.setAttribute("aria-current", "true"); place();
    const box = $("links"); if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: l.offsetLeft - 40, behavior: calm.matches ? "auto" : "smooth" });
  }), { rootMargin: "-30% 0px -65% 0px" });
  links.forEach(a => seen.observe(document.querySelector(a.hash))); addEventListener("resize", place); place();
}

/* ===================== Issue tree ===================== */
{
  const box = $("treeBox"); let key = "profit", marks = [], timers = [], story = false;
  const leaves = () => TREES[key].b.flatMap(b => b[1]);
  const stop = () => { timers.forEach(clearTimeout); timers = []; $("treePlay").textContent = "Show me one"; };
  const state = list => list.includes("h") ? "h" : list.every(m => m === "x") ? "x" : "";
  const WORD = { h: "This is it", x: "Ruled out", "": "Open" };
  function build() {
    const t = TREES[key]; marks = leaves().map(() => ""); let n = 0;
    box.innerHTML = `<div class="nd root">${esc(t.root)}</div><div class="groups">` + t.b.map(([b, ls]) =>
      `<div class="grp"><div class="nd br">${esc(b)}</div><div class="lvs">` + ls.map(([l, a]) => `<button type="button" class="nd lf" data-i="${n++}" title="Ask for: ${esc(a)}"><span>${esc(l)}</span><i></i></button>`).join("") + `</div></div>`).join("") + `</div>`;
    box.insertAdjacentHTML("afterbegin", "<svg aria-hidden='true'></svg>");
    paint(); wires(true);
    move(box.querySelector(".root"), [{ transform: "scale(.85)", opacity: 0 }, { transform: "none", opacity: 1 }], 350);
    box.querySelectorAll(".br").forEach((e, i) => move(e, [{ transform: "translateX(-26px)", opacity: 0 }, { transform: "none", opacity: 1 }], 420, 220 + i * 90));
    box.querySelectorAll(".lf").forEach((e, i) => move(e, [{ transform: "translateX(-26px)", opacity: 0 }, { transform: "none", opacity: 1 }], 420, 520 + i * 55));
  }
  function wires(draw) {
    // layout positions, not getBoundingClientRect: the boxes may still be sliding in
    const svg = box.querySelector("svg"), R = e => ({ l: e.offsetLeft, r: e.offsetLeft + e.offsetWidth, t: e.offsetTop, b: e.offsetTop + e.offsetHeight, m: e.offsetTop + e.offsetHeight / 2 });
    const join = (a, c) => { const p = R(a), q = R(c); return q.l > p.r ? `M${p.r} ${p.m}C${(p.r + q.l) / 2} ${p.m} ${(p.r + q.l) / 2} ${q.m} ${q.l} ${q.m}` : `M${p.l + 12} ${p.b}V${q.m - 8}Q${p.l + 12} ${q.m} ${p.l + 20} ${q.m}H${q.l}`; };
    const root = box.querySelector(".root"), ds = [];
    box.querySelectorAll(".grp").forEach(g => { const br = g.querySelector(".br"); ds.push([join(root, br), br, 120]); g.querySelectorAll(".lf").forEach(l => ds.push([join(br, l), l, 430])); });
    if (svg.children.length !== ds.length) svg.innerHTML = ds.map(() => "<path/>").join("");
    ds.forEach(([d, node, wait], i) => { const p = svg.children[i]; p.setAttribute("d", d); node._w = p; p.setAttribute("class", node.classList.contains("h") ? "h" : node.classList.contains("x") ? "x" : "");
      if (draw && !calm.matches) { const L = p.getTotalLength(); move(p, [{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], 520, wait + i * 28); } });
  }
  function paint() {
    let n = 0;
    box.querySelectorAll(".grp").forEach(g => { const ms = [];
      g.querySelectorAll(".lf").forEach(l => { const m = marks[n++]; ms.push(m); l.classList.toggle("h", m === "h"); l.classList.toggle("x", m === "x"); l.lastElementChild.textContent = WORD[m]; });
      const s = state(ms), br = g.querySelector(".br"); br.classList.toggle("h", s === "h"); br.classList.toggle("x", s === "x"); });
    box.querySelectorAll(".br,.lf").forEach(e => e._w?.setAttribute("class", e.classList.contains("h") ? "h" : e.classList.contains("x") ? "x" : ""));
    const ls = leaves(), hit = ls.filter((_, i) => marks[i] === "h").map(l => l[0].toLowerCase()), out = marks.filter(m => m === "x").length, next = ls.find((_, i) => !marks[i]);
    const v = $("verdict");
    if (story && !next) v.innerHTML = `<b>Example answer:</b> ${esc(TREES[key].ans)}`;
    else if (!hit.length && !out) v.innerHTML = `<b>Nothing tested yet.</b> Start with the branch most likely to change the answer.`;
    else if (!next && !hit.length) v.innerHTML = `<b>Everything is ruled out.</b> Either a test was wrong or the tree is missing a branch.`;
    else v.innerHTML = (hit.length ? `<b>So far it comes down to ${esc(hit.join(" and "))}.</b> ` : `<b>${out} ruled out.</b> `) + (next ? `Next, test “${esc(next[0].toLowerCase())}”. Ask for: ${esc(next[1].charAt(0).toLowerCase() + next[1].slice(1))}.` : "That's your answer. Now say what to do about it.");
  }
  function play(wait) {
    stop(); story = true; marks = marks.map(() => ""); paint(); const d = TREES[key].demo;
    if (calm.matches) { marks = [...d]; paint(); return; }
    $("treePlay").textContent = "Stop";
    [...d].forEach((m, i) => timers.push(setTimeout(() => { marks[i] = m; paint(); const l = box.querySelectorAll(".lf")[i]; move(l, m === "h" ? [{ transform: "scale(1.07)" }, { transform: "none" }] : [{ transform: "translateX(7px)" }, { transform: "none" }], 320); if (i === d.length - 1) stop(); }, wait + i * 650)));
  }
  box.onclick = e => { const l = e.target.closest(".lf"); if (!l) return; stop(); if (story) marks = marks.map(() => ""); story = false; const i = +l.dataset.i; // first click after the demo starts a fresh attempt
     marks[i] = { "": "h", h: "x", x: "" }[marks[i]]; paint(); move(l, [{ transform: "scale(.96)" }, { transform: "none" }], 200); };
  $("treeClear").onclick = () => { stop(); story = false; marks = marks.map(() => ""); paint(); };
  $("treePlay").onclick = () => timers.length ? stop() : play(250);
  chips($("treeTabs"), Object.entries(TREES).map(([k, t]) => [k, t.tab]), key, k => { stop(); story = false; key = k; build(); });
  build(); if (calm.matches) play(0); else new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); if (!timers.length && marks.every(m => !m)) play(700); } }, { threshold: .4 }).observe(box);
  const size = new ResizeObserver(() => wires(false)); size.observe(box);
}

/* ===================== Daily briefing ===================== */
const DAYS = BRIEFING.days, KIND = { rise: "Profit up", fall: "Profit down", launch: "New business", deal: "Deal", economy: "Economy", idea: "New thinking" };
const longDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
{
  const list = $("newsList"), view = $("news"); let day = DAYS[0], at = 0;
  const mark = k => `<svg viewBox="0 0 16 16" aria-hidden="true">${{ rise: '<path d="M2 13 7 7l3 3 4-7M10 3h4v4"/>', fall: '<path d="m2 3 5 6 3-3 4 7M10 13h4V9"/>', launch: '<path d="M8 14V2M3 7l5-5 5 5"/>', deal: '<circle cx="5.5" cy="8" r="4"/><circle cx="10.5" cy="8" r="4"/>', economy: '<path d="M2 14V9M8 14V3M14 14V6"/>', idea: '<path d="M8 2v3M8 11v3M2 8h3M11 8h3"/><circle cx="8" cy="8" r="2"/>' }[k]}</svg>`;
  function show(i, animate = true) {
    at = i; const n = day.items[i]; [...list.children].forEach((b, x) => b.setAttribute("aria-pressed", x === i));
    view.innerHTML = `<p class="kind k-${n.k}">${mark(n.k)}${KIND[n.k]}</p><h3>${esc(n.t)}</h3><p>${esc(n.w)}</p><div class="so"><b>What to take from it</b><p>${esc(n.so)}</p></div><p><b>Try it as a case.</b> ${esc(n.q)}</p><p class="small">Useful here: ${n.f.map(esc).join(", ")}</p><div class="row"><button class="btn go" id="newsAI">Practise it with the coach</button><a href="${esc(n.s.u)}" target="_blank" rel="noopener noreferrer">${esc(n.s.n)}, ${longDate(n.s.d)}</a></div>`;
    $("newsAI").onclick = () => coachWith("case", `Interview me on a case based on recent news. Background: ${n.w} The question: ${n.q} Read me the prompt, then wait for my questions.`);
    if (!animate) return; [...view.children].forEach((e, x) => rise(e, x * 55));
    view.querySelectorAll(".kind path").forEach(p => { const L = p.getTotalLength(); move(p, [{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], 700, 120); });
  }
  function open(d, animate = true) {
    day = DAYS.find(x => x.date === d) || DAYS[0]; $("newsDate").textContent = longDate(day.date);
    list.innerHTML = day.items.map((n, i) => `<button type="button" data-i="${i}"><span class="kind k-${n.k}">${mark(n.k)}${KIND[n.k]}</span>${esc(n.t)}</button>`).join("");
    if (animate) [...list.children].forEach((e, i) => rise(e, i * 45)); show(0, animate);
  }
  list.onclick = e => { const b = e.target.closest("button"); if (!b) return; show(+b.dataset.i); if (innerWidth <= 760) view.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" }); };
  if (DAYS.length > 1) chips($("newsDays"), DAYS.map(d => [d.date, new Date(d.date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })]), DAYS[0].date, d => open(d));
  open(DAYS[0].date, false);
}

/* ===================== Lessons ===================== */
const LESSON = LESSONS.lessons;
{
  const list = $("lsList"), view = $("lesson"), more = $("lsMore"), FEW = 6; let at = 0, all = false;
  function show(i, animate = true) {
    at = i; const n = LESSON[i]; [...list.children].forEach((b, x) => b.setAttribute("aria-pressed", x === i));
    view.innerHTML = `<p class="kind topic">${esc(n.k)}</p><h3>${esc(n.q)}</h3><div class="row"><button class="btn go" id="lsShow">Show a good answer</button></div>`;
    $("lsShow").onclick = () => reveal(n); if (animate) [...view.children].forEach((e, x) => rise(e, x * 55));
  }
  function reveal(n) {
    $("lsShow").parentElement.remove(); const old = view.children.length;
    view.insertAdjacentHTML("beforeend", `<div class="so" tabindex="-1"><b>A good answer</b><p>${esc(n.a)}</p></div><p><b>Why it works.</b> ${esc(n.w)}</p><div class="row"><button class="btn go" id="lsAI">Practise it with the coach</button></div><p class="small">From <a href="https://www.youtube.com/watch?v=${esc(n.v.id)}" target="_blank" rel="noopener noreferrer">${esc(n.v.t)}</a> by ${esc(n.v.by)}, ${longDate(n.v.d)}.</p>`);
    $("lsAI").onclick = () => coachWith("case", `Drill me on one skill: ${n.t}. The idea: ${n.w} Give me a short new question that tests it, wait for my answer, then tell me what to improve.`);
    view.querySelector(".so").focus({ preventScroll: true }); [...view.children].slice(old).forEach((e, x) => rise(e, x * 70));
  }
  function draw() {
    list.innerHTML = LESSON.slice(0, all ? LESSON.length : FEW).map((n, i) => `<button type="button" data-i="${i}"><span class="kind topic">${esc(n.k)}</span>${esc(n.t)}</button>`).join("");
    more.hidden = LESSON.length <= FEW; more.textContent = all ? "Show fewer" : `Show all ${LESSON.length}`; if (at >= list.children.length) at = 0;
  }
  more.onclick = () => { all = !all; draw(); show(at, false); [...list.children].slice(FEW).forEach((e, i) => rise(e, i * 30)); };
  list.onclick = e => { const b = e.target.closest("button"); if (!b) return; show(+b.dataset.i); if (innerWidth <= 760) view.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" }); };
  draw(); show(0, false);
}

/* ===================== Worked example ===================== */
{
  const conf = [["Delivery commission is eating the margin", 70], ["Ingredient prices went up", 35], ["Fewer people visit the shops", 25], ["Rents rose at renewal", 10]];
  const fall = [["Last year", 12, 0], ["Revenue", .4], ["Ingredients", -.6], ["Labour", -.3], ["Rent", -.2], ["Commission", -3.4], ["Other", .1], ["This year", 8, 0]];
  const waterfall = () => {
    const W = Math.max(270, $("stage").clientWidth - ($("stage").clientWidth > 480 ? 48 : 32)), H = 280, k = W < 520, n = fall.length, bw = W / n, y = v => 28 + (13 - v) * (H - 70) / 13; let run = 0, s = "";
    fall.forEach(([l, v, abs], i) => { const total = abs === 0, a = total ? 0 : run, b = total ? v : run + v; run = b; const top = y(Math.max(a, b)), h = Math.max(3, Math.abs(y(a) - y(b))), col = total ? "var(--ink)" : v < 0 ? "var(--red)" : "var(--pen)";
      s += `<g class="wf"><rect x="${i * bw + 3}" y="${top}" width="${bw - 6}" height="${h}" fill="${col}"/><text x="${i * bw + bw / 2}" y="${top - 7}" text-anchor="middle" font-weight="700" font-size="${k ? 12 : 15}">${total ? "$" + v + "M" : (v > 0 ? "+" : "−") + Math.abs(v)}</text></g>`;
      s += k ? `<text transform="translate(${i * bw + bw / 2 + 4} ${H + 40}) rotate(-90)" font-size="13">${l}</text>` : `<text x="${i * bw + bw / 2}" y="${H - 18}" text-anchor="middle" font-size="13">${l}</text>`; });
    return `<svg width="${W}" height="${k ? H + 44 : H}" role="img" aria-label="Profit fell from 12 to 8 million dollars. Commission took 3.4 million of it.">${s}</svg><p style="font-weight:600;margin-top:4px">Commission explains $3.4M of the $4.0M fall. App orders mostly replaced shop visits, so revenue barely moved.</p>`;
  };
  const VIEWS = [
    () => `<dl class="scq"><dt>Situation</dt><dd>Forty shops, $60M in sales, steady for years.</dd><dt>Complication</dt><dd>Tramline joined a delivery app. Sales rose slightly and profit dropped by a third.</dd><dt>Question</dt><dd>What should the owner change in the next year to get back to $12M?</dd><dt>First guess</dt><dd>The app costs more than it brings in.</dd></dl>`,
    () => `<div class="mini"><div><b>Revenue</b><span>Shop sales, app sales, price per cup</span></div><div><b>Cost per cup</b><span>Ingredients, labour, app commission</span></div><div><b>Fixed cost</b><span>Rent, head office, equipment</span></div><div><b>Market</b><span>New rivals, office footfall</span></div></div>`,
    () => `<div class="conf">` + conf.map(([l, p]) => `<div><p><span>${l}</span><span>${p}% sure</span></p><div class="track"><i style="width:${p}%"></i></div></div>`).join("") + `</div>`,
    () => `<div class="grid2"><em style="left:10px;top:7px">Matters more</em><em style="left:10px;bottom:7px">Matters less</em><em style="right:10px;bottom:7px">Less certain</em><span class="top1" style="left:76%;top:24%">Commission<br>Do first</span><span style="left:65%;top:42%">Shop visits</span><span style="left:32%;top:33%">Ingredients</span><span style="left:22%;top:72%">Rent</span></div>`,
    waterfall,
    () => `<div class="pyr"><p>Keep the app, but stop giving away a quarter of every order.</p><div><p><b>It's the cause</b>Commission is $3.4M of the $4.0M fall.</p><p><b>It isn't new demand</b>Total sales grew by only $0.4M.</p><p><b>It can be fixed</b>Pickup orders pay no commission.</p></div></div>`,
    () => `<div class="rec"><p><b>Do this:</b> move half of app orders to Tramline's own pickup, and price the rest 10% higher.</p><p><b>What it's worth:</b> about $2.2M a year, just over half the gap. $1.7M in commission saved, plus $0.5M from the higher price if volume holds.</p><p><b>Main risk:</b> regulars drop out instead of switching. Test it in five shops first and stop if orders fall more than 10%.</p><p><b>Next 90 days:</b> choose the test shops in week 2, launch pickup by week 6, decide on all 40 in week 12.</p></div>`
  ];
  let at = 0;
  $("steps").innerHTML = STEPS.map((s, i) => `<li><button type="button" data-i="${i}">${s.n}</button></li>`).join("");
  function show(i, animate = true) {
    at = i; const s = STEPS[i], stage = $("stage");
    $("steps").querySelectorAll("button").forEach((b, n) => n === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
    $("stH").textContent = s.h; $("stP").textContent = s.p; $("stBad").innerHTML = `<span class="bad">Common mistake:</span> ${esc(s.bad)}`;
    stage.innerHTML = VIEWS[i](); $("stPrev").disabled = i === 0; $("stNext").textContent = i === STEPS.length - 1 ? "Start again" : "Next step";
    if (!animate) return;
    [...stage.querySelectorAll("dt,dd,.mini>div,.conf>div,.grid2 span,.pyr>p,.pyr>div p,.rec p")].forEach((e, n) => e.closest(".grid2") ? move(e, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.4)" }, { opacity: 1, transform: "translate(-50%,-50%)" }], 420, n * 90) : rise(e, n * 65));
    stage.querySelectorAll(".track i").forEach((e, n) => move(e, [{ transform: "scaleX(0)" }, { transform: "none" }], 700, 200 + n * 80));
    stage.querySelectorAll(".wf").forEach((e, n) => move(e, [{ opacity: 0, transform: "translateY(-18px)" }, { opacity: 1, transform: "none" }], 360, n * 130));
  }
  const go = i => { show(i); const b = $("steps").children[i].firstChild, l = $("steps"); if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - 60, behavior: calm.matches ? "auto" : "smooth" }); };
  $("steps").onclick = e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); };
  $("steps").onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (at + d + STEPS.length) % STEPS.length; go(n); $("steps").children[n].firstChild.focus(); };
  $("stNext").onclick = () => go((at + 1) % STEPS.length); $("stPrev").onclick = () => at && go(at - 1);
  show(0, false);
  let w = 0; const size = new ResizeObserver(() => { const n = $("stage").clientWidth; if (at === 4 && n !== w) show(4, false); w = n; }); size.observe($("stage"));
}

/* ===================== Frameworks ===================== */
{
  const box = $("fws");
  box.innerHTML = FW.map((f, i) => `<article class="fw" data-i="${i}"><h3><button type="button" aria-expanded="true">${esc(f.n)}</button></h3><p>${esc(f.u)}</p><ul>${f.p.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="tip"><b>Watch out:</b> ${esc(f.t)}</p>${f.src ? `<p class="small new">Added ${longDate(f.src.d)}. <a href="${esc(f.src.u)}" target="_blank" rel="noopener noreferrer">${esc(f.src.n)}</a></p>` : ""}</article>`).join("");
  const cards = [...box.children], rest = document.createElement("p"); rest.textContent = "Less useful here. Open one if you want to compare.";
  const fold = (c, off) => { c.classList.toggle("off", off); c.querySelector("button").setAttribute("aria-expanded", !off); };
  function sort(k, animate) {
    const was = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    cards.forEach(c => fold(c, !FW[c.dataset.i].f.includes(k)));
    [...cards].sort((a, b) => a.classList.contains("off") - b.classList.contains("off") || a.dataset.i - b.dataset.i).forEach((c, i, a) => { if (c.classList.contains("off") && !(i && a[i - 1].classList.contains("off"))) box.append(rest); box.append(c); });
    if (animate) cards.forEach(c => { const a = was.get(c), b = c.getBoundingClientRect(); move(c, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: "none" }], 560); });
  }
  chips($("probs"), PROBLEMS, "profit", k => sort(k, true)); sort("profit", false);
  box.onclick = e => { const c = e.target.closest(".fw"); if (!c) return; if (c.classList.contains("off")) fold(c, false); else if (e.target.closest("button")) fold(c, true); };
}

/* ===================== Profit simulator ===================== */
{
  const usd = v => "$" + v.toLocaleString("en-US"); let last;
  function chart(v) {
    const svg = $("be"), W = svg.clientWidth, H = 210; if (!W) return; const top = 24, base = H - 26, X = u => 4 + (W - 8) * u / 100000, max = Math.max(v.p * 1e5, v.f + v.c * 1e5), Y = m => base - (base - top) * m / max, be = v.p > v.c ? v.f / (v.p - v.c) : Infinity, ux = X(v.u);
    let s = `<line x1="4" y1="${base}" x2="${W - 4}" y2="${base}" stroke="var(--ink)" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(1e5)} ${Y(v.p * 1e5)}" stroke="var(--pen)" stroke-width="3"/><path d="M${X(0)} ${Y(v.f)}L${X(1e5)} ${Y(v.f + v.c * 1e5)}" stroke="var(--red)" stroke-width="3"/>`;
    s += `<line x1="${ux}" x2="${ux}" y1="${Y(v.u * v.p)}" y2="${Y(v.f + v.u * v.c)}" stroke="var(--ink)" stroke-width="5"/>`;
    if (be <= 1e5) s += `<circle cx="${X(be)}" cy="${Y(be * v.p)}" r="7" fill="var(--pad)" stroke="var(--ink)" stroke-width="2"/>`;
    s += `<text x="4" y="14" font-size="14" font-weight="600" fill="var(--pen)">Revenue</text><text x="74" y="14" font-size="14" font-weight="600" fill="var(--red)">Total cost</text><text x="4" y="${H - 7}" font-size="13">0</text><text x="${W - 4}" y="${H - 7}" font-size="13" text-anchor="end">100,000 units</text>`;
    svg.innerHTML = s;
  }
  function draw(v) {
    last = { ...v }; const pf = (p, c, u, f) => (p - c) * u - f, P = pf(v.p, v.c, v.u, v.f), be = v.p > v.c ? Math.ceil(v.f / (v.p - v.c)) : null;
    tween($("pfBig"), P, n => full(n, "$")); $("pfBig").classList.toggle("neg", P < 0);
    $("pfSay").textContent = be === null ? "You lose money on every unit, so no volume will fix this." : `${P < 0 ? "a loss" : "profit"} a year. Break-even is ${full(be)} units${v.u >= be ? `, so sales could fall ${Math.round((1 - be / v.u) * 100)}% before you lose money.` : `, ${full(be - v.u)} more than you sell.`}`;
    const g = [["Price up", pf(v.p * 1.01, v.c, v.u, v.f)], ["Variable cost down", pf(v.p, v.c * .99, v.u, v.f)], ["Units up", pf(v.p, v.c, v.u * 1.01, v.f)], ["Fixed cost down", pf(v.p, v.c, v.u, v.f * .99)]].map(([l, x]) => [l, x - P]), mx = Math.max(...g.map(x => Math.abs(x[1])), 1), box = $("pfSens");
    if (!box.children.length) box.innerHTML = g.map(([l]) => `<div><span>${l}</span><span class="track"><i></i></span><strong></strong></div>`).join("");
    g.forEach(([, x], i) => { const r = box.children[i]; r.querySelector("i").style.transform = `scaleX(${Math.max(0, x) / mx})`; r.lastElementChild.textContent = (x < 0 ? "−" : "+") + (P > 0 ? trim(Math.abs(x) / P * 100) + "%" : "$" + (Math.abs(x) / 1000).toFixed(1) + "k"); });
    chart(v);
  }
  slider($("pfS"), [["p", "Price", 20, 5, 50, 1, usd], ["c", "Variable cost per unit", 12, 1, 45, 1, usd], ["u", "Units sold", 50000, 5000, 100000, 1000, v => full(v)], ["f", "Fixed cost", 300000, 0, 1000000, 10000, usd]], draw);
  const size = new ResizeObserver(() => last && chart(last)); size.observe($("be"));
}

/* ===================== Bottleneck simulator ===================== */
{
  const cv = $("line"), cx = cv.getContext("2d"), N = ["Order", "Make", "Heat", "Serve"], C = { ink: "#191b28", pen: "#1f3fbf", red: "#cf2e36", pad: "#ffe680", line: "#cdd2de", soft: "#555a6b" };
  let rate = [70, 40, 55, 90], arrive = 50, st, W = 0, H = 250, prev = 0, on = false, raf = 0;
  const reset = () => { st = { t: 0, next: 0, q: [[], [], [], []], job: [null, null, null, null], fly: [], out: [] }; };
  const slow = () => rate.indexOf(Math.min(...rate));
  function tick(dt) { // dt in shop minutes
    st.t += dt; st.next -= dt;
    if (st.next <= 0) { st.next += 60 / arrive; if (st.q[0].length < 60) st.fly.push({ to: 0, p: 0 }); }
    st.fly = st.fly.filter(d => { d.p += dt / .5; if (d.p < 1) return true; if (d.to < 4) st.q[d.to].push(1); else st.out.push(st.t); return false; });
    for (let i = 0; i < 4; i++) { if (st.job[i] !== null) { st.job[i] -= dt; if (st.job[i] <= 0) { st.job[i] = null; st.fly.push({ to: i + 1, p: 0 }); } } if (st.job[i] === null && st.q[i].length) { st.q[i].pop(); st.job[i] = 60 / rate[i]; } }
    while (st.out[0] < st.t - 60) st.out.shift();
  }
  function paint() {
    if (!W) return; cx.clearRect(0, 0, W, H); const cw = W / 4, y = 168, b = slow(), limited = arrive > rate[b], bw = Math.min(cw - 14, 118);
    cx.strokeStyle = C.line; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, y + 22); cx.lineTo(W, y + 22); cx.stroke(); cx.textAlign = "center";
    cx.fillStyle = C.ink; for (const d of st.fly) { const a = cw * (d.to - .5), z = cw * (d.to + .5); cx.beginPath(); cx.arc(a + (z - a) * d.p, y + 22, 6, 0, 7); cx.fill(); } // drawn first, so they pass behind the steps
    for (let i = 0; i < 4; i++) {
      const x = cw * (i + .5), busy = st.job[i] !== null; cx.fillStyle = i === b && limited ? C.red : busy ? C.pen : C.ink; cx.fillRect(x - bw / 2, y, bw, 44);
      if (busy) { cx.fillStyle = "rgba(255,255,255,.35)"; cx.fillRect(x - bw / 2, y + 38, bw * (1 - st.job[i] * rate[i] / 60), 6); }
      cx.fillStyle = "#fff"; cx.font = `600 ${cw < 90 ? 13 : 15}px ${getComputedStyle(cv).fontFamily}`; cx.fillText(N[i], x, y + 25); cx.fillStyle = C.soft; cx.font = `500 13px ${getComputedStyle(cv).fontFamily}`; cx.fillText(rate[i] + "/hour", x, y + 63);
      const q = st.q[i].length, per = 4, show = Math.min(q, 32); cx.fillStyle = i === b && limited ? C.red : C.pen;
      for (let k = 0; k < show; k++) { cx.beginPath(); cx.arc(x + (k % per - 1.5) * 15, y - 14 - Math.floor(k / per) * 15, 5.5, 0, 7); cx.fill(); }
      if (q) { cx.fillStyle = C.ink; cx.font = `600 13px ${getComputedStyle(cv).fontFamily}`; cx.fillText(q + (q >= 60 && i === 0 ? "+" : "") + " waiting", x, y - 14 - Math.ceil(show / per) * 15 - 4); }
    }
  }
  function loop(t) { const dt = Math.min(.1, (t - prev) / 1000 || 0); prev = t; tick(dt); paint(); raf = on ? requestAnimationFrame(loop) : 0; }
  function say() {
    const b = slow(), cap = Math.min(...rate), out = Math.min(arrive, cap); tween($("btBig"), out, n => Math.round(n) + " an hour");
    $("btSay").textContent = arrive > cap ? `is all this shop can serve. ${N[b]} is the slowest step, so ${arrive - cap} more people join the queue every hour.` : `is every customer who walks in. The shop could handle ${cap}, so more demand would help and faster steps wouldn't.`;
  }
  const hr = v => v + "/hour";
  slider($("btS"), [["a", "Customers arriving", 50, 10, 100, 5, hr], ["0", "Order", 70, 20, 100, 5, hr], ["1", "Make", 40, 20, 100, 5, hr], ["2", "Heat", 55, 20, 100, 5, hr], ["3", "Serve", 90, 20, 100, 5, hr]], v => { arrive = v.a; rate = [v[0], v[1], v[2], v[3]]; say(); if (st) paint(); });
  reset(); for (let i = 0; i < 700; i++) tick(.1); // open with an hour already run, so the queue is visible
  const size = new ResizeObserver(() => { W = cv.clientWidth; const d = devicePixelRatio || 1; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); paint(); }); size.observe(cv);
  const vis = new IntersectionObserver(([e]) => { on = e.isIntersecting && !calm.matches; if (on && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); } }); vis.observe(cv);
}

/* ===================== Mental maths ===================== */
{
  const r = (lo, hi, st = 1) => lo + st * Math.floor(Math.random() * ((hi - lo) / st + 1));
  const D = [
    () => { const p = r(15, 85, 5), n = r(120, 960, 20); return [`What is ${p}% of ${n}?`, p * n / 100, `10% is ${n / 10}. Build up from there.`]; },
    () => { const p = r(20, 90, 5), m = pick([20, 25, 30, 40, 60, 75]), c = p * (1 - m / 100); return [`A product sells for $${p} and costs $${trim(c)} to make. What's the margin?`, m, `($${p} − $${trim(c)}) ÷ $${p}. Margin divides by price, markup by cost.`, "%"]; },
    () => { const c = r(5, 25, 5), v = r(10, 40, 5), u = r(4, 24, 2) * 1000; return [`Fixed cost is $${full(c * u)}. Price is $${c + v}, variable cost is $${v}. How many units to break even?`, u, `Each unit contributes $${c}. Divide the fixed cost by that.`]; },
    () => { const g = pick([3, 4, 6, 8, 9, 12]); return [`A market grows ${g}% a year. Roughly how many years until it doubles?`, 72 / g, `The rule of 72: 72 ÷ ${g}.`, " years"]; },
    () => { const s = pick([5, 8, 12, 15, 20, 25, 35]), m = r(200, 900, 100); return [`Sales are $${trim(m * s / 100)}M in a $${m}M market. What's the market share?`, s, `1% of the market is $${m / 100}M.`, "%"]; },
    () => { const a = r(12, 48, 2) / 10, b = r(15, 95, 5); return [`${a} million customers each spend $${b} a year. How big is the market?`, a * b * 1e6, `Do ${a} × ${b}, then add the million back.`, "", "$"]; },
    () => { const b = r(40, 200, 20), g = pick([10, 20, 25, 50]); return [`After a ${g}% rise, a price is $${trim(b * (1 + g / 100))}. What was it before?`, b, `Divide by ${1 + g / 100}. Taking ${g}% off is the trap.`, "", "$"]; },
    () => { const y = r(2, 8), p = r(15, 90, 5) / 10; return [`A machine costs $${trim(y * p)}M and adds $${p}M of profit a year. What's the payback in years?`, y, `Investment ÷ yearly profit.`, " years"]; },
    () => { const p = pick([5, 10, 20]), q = pick([5, 10, 15, 20, 25]); return [`Price goes up ${p}% and volume drops ${q}%. By what % does revenue change?`, +(((1 + p / 100) * (1 - q / 100) - 1) * 100).toFixed(2), `${1 + p / 100} × ${1 - q / 100}. The changes multiply, they don't add.`, "%"]; },
    () => { const m = pick([60, 80, 120, 160, 240]), h = pick([8, 10, 16, 20]), u = pick([50, 60, 75, 80]); return [`A line can make ${m} units an hour and runs ${h} hours a day at ${u}% utilisation. Daily output?`, m * h * u / 100, `Full output is ${full(m * h)}. Then take ${u}%.`]; }
  ];
  let cur, kind, right = 0, row = 0, t0 = Date.now(), done = false, wait;
  function next() { clearTimeout(wait); kind = other(D, kind); cur = kind(); done = false; t0 = Date.now(); $("drQ").textContent = cur[0]; $("drA").value = ""; $("drMsg").textContent = "Within 2% counts. You can type 12k, 3.5m or 40%."; rise($("drQ")); }
  $("drill").onsubmit = e => {
    e.preventDefault(); if (done) return next(); const v = readNum($("drA").value), [, a, how, suf = "", pre = ""] = cur, shown = (Math.abs(a) >= 1e6 ? short(a, pre) : (a < 0 ? "−" : "") + pre + (Number.isInteger(a) ? full(Math.abs(a)) : trim(Math.abs(a)))) + suf;
    if (Number.isNaN(v)) { $("drMsg").textContent = "Type a number, like 450, 12k or 3.5m."; return; }
    const ok = Math.abs(v - a) <= Math.abs(a) * .02 + 1e-9; done = true; row = ok ? row + 1 : 0; if (ok) right++;
    $("drMsg").textContent = `${ok ? "Right." : `It's ${shown}.`} ${how}`; $("drR").textContent = right; $("drS").textContent = row; $("drT").textContent = Math.round((Date.now() - t0) / 1000) + "s";
    move($("drA"), ok ? [{ transform: "scale(1.05)" }, { transform: "none" }] : [{ transform: "translateX(-9px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-4px)" }, { transform: "none" }], 320);
    if (ok) wait = setTimeout(next, 2600);
  };
  $("drN").onclick = () => { row = 0; $("drS").textContent = 0; next(); $("drA").focus(); };
  const clock = setInterval(() => { if (!done && !document.hidden) $("drT").textContent = Math.min(999, Math.round((Date.now() - t0) / 1000)) + "s"; }, 1000);
  $("fracs").innerHTML = FRACTIONS.map(([a, b]) => `<span>${a}<b>${b}</b></span>`).join("");
  $("forms").innerHTML = FORMULAS.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join(""); next();
}

/* ===================== Guesstimates ===================== */
let curGuess = GUESS[0];
{
  let mine = null;
  const say = v => { const g = curGuess, x = Math.max(mine / v, v / mine); $("gMsg").innerHTML = mine ? `You said <b>${esc(short(mine, g.pre))}</b>. ${x < 1.05 ? "That's the same answer." : x <= 2 ? `That's within ${x.toFixed(1)}× of this model, which is close enough for an interview.` : x <= 10 ? `That's ${x.toFixed(1)}× ${mine > v ? "higher" : "lower"}. Find the one assumption that explains the gap.` : `That's ${full(x)}× ${mine > v ? "higher" : "lower"}. Check your zeros first.`}` : "These starting numbers are assumptions. Change any you disagree with."; };
  function load(g) { curGuess = g; mine = null; $("gQ").textContent = g.q; $("gA").value = ""; $("gMsg").textContent = "Try it on paper before you look at the model."; rise($("gQ"));
    $("gM").className = "model locked"; $("gM").innerHTML = `<h3>The model stays hidden until you commit to a number</h3><p>A rough answer you worked out beats a precise one you read.</p><button class="btn" id="gShow" type="button">Show it anyway</button>`; $("gShow").onclick = open; }
  function open() {
    const g = curGuess, m = $("gM"); m.className = "model";
    m.innerHTML = `<h3>One way to build it</h3><div id="gD"></div><div style="border-top:2px solid var(--ink);padding-top:12px"><div class="big" id="gR"></div><p>${esc(g.u)}</p></div><p><b>Check it:</b> ${esc(g.c)}</p>`;
    slider($("gD"), g.d.map(([l, v, lo, hi, st, op, f], i) => [i, l, v, lo, hi, st, x => f === "%" ? trim(x) + "%" : short(x)]), v => { const t = g.d.reduce((a, d, i) => { const x = d[6] === "%" ? v[i] / 100 : v[i]; return d[5] === "*" ? a * x : a / x; }, 1); tween($("gR"), t, n => short(n, g.pre)); say(t); });
    $("gD").querySelectorAll(".sl").forEach((e, i) => { const d = g.d[i]; e.firstChild.innerHTML = `<span class="op">${i ? (d[5] === "*" ? "×" : "÷") : ""}</span>${esc(d[0])}`; if (d[2] === d[3]) e.lastChild.remove(); rise(e, i * 90); });
  }
  $("gF").onsubmit = e => { e.preventDefault(); const v = readNum($("gA").value); if (!(v > 0)) { $("gMsg").textContent = "Type a number above zero, like 40m or 250,000."; return; } mine = v; $("gM").classList.contains("locked") ? open() : $("gD").oninput(); };
  $("gN").onclick = () => load(other(GUESS, curGuess));
  $("gAI").onclick = () => coachWith("guesstimate", `Let's work on this one: ${curGuess.q} Here's my approach: `);
  load(curGuess);
}

/* ===================== Cases and clock ===================== */
{
  let kind = "all", done = new Set(), cur = CASES[25];
  try { done = new Set(JSON.parse(store.get("mbb_done") || "[]")); } catch {}
  const src = c => c.s === "ig" ? "Instagram reel" : c.s;
  $("caseN").textContent = CASES.length;
  function deal(c, animate = true) {
    cur = c; const el = $("card");
    el.innerHTML = `<div><p class="small" style="margin-bottom:8px">${esc(KINDS[c.k])}</p><p class="q">${esc(c.q)}</p></div><div class="open" id="open" hidden><p><b>One way to open</b></p><div>${c.b.map(x => `<span>${esc(x)}</span>`).join("")}</div><p><b>First question:</b> ${esc(c.f)}</p>${c.v ? `<p class="small">Case idea from <a href="https://www.youtube.com/watch?v=${esc(c.v)}" target="_blank" rel="noopener noreferrer">this ${esc(c.s)} video</a>. The opening is ours.</p>` : ""}</div><div class="row"><button class="btn go" id="cNew">New case</button><button class="btn" id="cOpen">Show an opening</button><button class="btn" id="cAI">Do it with the coach</button></div>`;
    if (animate) move(el, [{ transform: "translate(60px,10px) rotate(4deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 420);
    $("cNew").onclick = () => { const pool = CASES.filter(x => (kind === "all" || x.k === +kind) && !done.has(x.q)); deal(other(pool.length ? pool : CASES, cur)); $("cNew").focus({ preventScroll: true }); };
    $("cOpen").onclick = () => { const o = $("open"); o.hidden = !o.hidden; $("cOpen").textContent = o.hidden ? "Show an opening" : "Hide it"; o.querySelectorAll("span").forEach((s, i) => rise(s, i * 90)); };
    $("cAI").onclick = () => coachWith("case", `Interview me on this case: “${c.q}” Read me the prompt, then wait for my questions.`);
  }
  function list() {
    const w = $("find").value.trim().toLowerCase(), on = CASES.filter(c => (kind === "all" || c.k === +kind) && (!w || (c.q + src(c) + KINDS[c.k]).toLowerCase().includes(w)));
    $("list").innerHTML = on.map(c => { const i = CASES.indexOf(c), d = done.has(c.q); return `<li class="${d ? "done" : ""}"><input type="checkbox" id="c${i}" data-i="${i}" ${d ? "checked" : ""} aria-label="Done: ${esc(c.q)}"><button type="button" data-i="${i}">${esc(c.q)}</button><span>${esc(KINDS[c.k])}</span><span>${esc(src(c))}</span></li>`; }).join("");
    $("count").textContent = (on.length === CASES.length ? "" : `${on.length} shown. `) + `${done.size} of ${CASES.length} done. Tick a case when you've finished it.`;
  }
  chips($("kinds"), [["all", "All"], ...KINDS.map((k, i) => [String(i), k])], "all", k => { kind = k; list(); [...$("list").children].slice(0, 10).forEach((e, i) => rise(e, i * 25)); });
  $("kinds").insertAdjacentHTML("beforeend", `<input id="find" type="search" placeholder="Search cases" aria-label="Search cases">`); $("find").oninput = list;
  $("list").onclick = e => { const b = e.target.closest("button"); if (!b) return; deal(CASES[b.dataset.i]); $("card").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" }); };
  $("list").onchange = e => { const q = CASES[e.target.dataset.i].q; e.target.checked ? done.add(q) : done.delete(q); store.set("mbb_done", JSON.stringify([...done])); e.target.closest("li").classList.toggle("done", e.target.checked); $("count").textContent = $("count").textContent.replace(/\d+ of/, done.size + " of"); };
  deal(cur, false); list();

  const S = [["Listen and ask", 0, 3, "Repeat the goal back. Ask about business model, place, time and target."], ["Structure", 3, 6, "Ask for a minute. Draw three or four parts, then say which you'd test first."], ["Analyse", 6, 21, "One branch at a time. Say the sum in words before you calculate."], ["Recommend", 21, 25, "Answer first. Then reasons, risks and next steps."]];
  $("ckL").innerHTML = S.map(([n, a, b]) => `<li><span>${n}</span><span>${b - a} min</span><span class="track"><i></i></span></li>`).join("");
  let used = 0, start = 0, id = 0;
  function face() { const s = Math.min(1500, used + (id ? (Date.now() - start) / 1000 : 0)), left = Math.ceil(1500 - s), at = S.findIndex(x => s < x[2] * 60);
    $("ckT").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; [...$("ckL").children].forEach((li, i) => { li.classList.toggle("on", s > 0 && i === at); li.querySelector("i").style.transform = `scaleX(${Math.max(0, Math.min(1, (s / 60 - S[i][1]) / (S[i][2] - S[i][1])))})`; });
    $("ckS").textContent = !s ? "A typical case runs about 25 minutes." : at < 0 ? "Time. Give your recommendation now, even if it's rough." : S[at][3]; if (s >= 1500 && id) { clearInterval(id); id = 0; used = 1500; $("ckGo").textContent = "Start"; } }
  $("ckGo").onclick = () => { if (id) { used += (Date.now() - start) / 1000; clearInterval(id); id = 0; } else { if (used >= 1500) used = 0; start = Date.now(); id = setInterval(face, 250); } $("ckGo").textContent = id ? "Pause" : used ? "Resume" : "Start"; face(); };
  $("ckR").onclick = () => { clearInterval(id); id = 0; used = 0; $("ckGo").textContent = "Start"; face(); };
  const names = CASES.reduce((m, c) => { const n = c.s === "ig" ? "Reels by @kashishmalhotra_ on Instagram" : c.s === "News" ? "The daily news" : c.s + (c.v ? " videos on YouTube" : " consulting club casebook"); return m.set(n, (m.get(n) || 0) + 1); }, new Map());
  $("credits").innerHTML = [...names].map(([n, k]) => `<li>${esc(n)}: ${k}</li>`).join("");
}

/* ===================== Industries ===================== */
{
  const box = $("ind"), tabs = $("indTabs");
  tabs.innerHTML = INDUSTRIES.map((x, i) => `<button type="button" data-i="${i}">${esc(x.n)}</button>`).join("");
  function show(i, animate = true) { const x = INDUSTRIES[i]; [...tabs.children].forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    box.innerHTML = `<h3>${esc(x.n)}</h3><div class="eq">${x.r.map(r => `<span>${esc(r)}</span>`).join("<i>×</i>")}</div><p>Plus ${esc(x.x)}.</p><dl><dt>Big costs</dt><dd>${esc(x.c)}</dd><dt>Watch</dt><dd>${esc(x.m)}</dd></dl><p class="tip">${esc(x.t)}</p>`;
    if (animate) { box.querySelectorAll(".eq>*").forEach((e, n) => move(e, [{ opacity: 0, transform: "translateX(-22px)" }, { opacity: 1, transform: "none" }], 360, n * 70)); rise(box.querySelector("dl"), 180); rise(box.querySelector(".tip"), 280); } }
  tabs.onclick = e => { const b = e.target.closest("button"); if (b) show(+b.dataset.i); }; show(0, false);
}

/* ===================== What the coach knows ===================== */
/*PROMPTS*/
const CASE_CRAFT = `HOW A CASE INTERVIEW RUNS (about 25 minutes):
- Listen and clarify, 2-3 min: summarise the point, not every fact. Ask 3-4 short questions on business model, geography, timeframe and objective, including how success is measured.
- Structure, 2-4 min: three or four non-overlapping parts, two levels deep, in the client's own vocabulary (pipelines, not "transport", for an oil company). State a hypothesis and say which part to test first and why.
- Analyse, about 15 min: one branch at a time. Say why data is wanted before asking for it. Put the sum in words and get agreement before calculating. Say what each result means. Brainstorm in 2-3 buckets, not a list.
- Recommend, 2-4 min: answer first, then reasons with numbers, risks, next steps. No recap of the journey.
READING A CHART: ${CHARTS}
COMMON MISTAKES: a generic memorised framework; overlapping parts; unclear objective; asking for "any data on costs" with no reason; jumping between branches; silent arithmetic; dropped zeros; a number with no "so what"; hedging at the end.
FORMULAS: ${FORMULAS.map(f => f[0] + " = " + f[1]).join("; ")}.
INDUSTRY ECONOMICS: ${INDUSTRIES.map(x => `${x.n}: revenue = ${x.r.join(" x ")} (plus ${x.x}); main costs ${x.c}; watch ${x.m}. ${x.t}`).join(" | ")}
RECENT BUSINESS NEWS (reference facts from this site's briefing, each dated. Use one when it fits the case, say how old it is, and check it with a search if the case depends on it): ${DAYS.slice(0, 5).flatMap(d => d.items).map(n => `[${n.s.d}] ${n.t}. ${n.w} Lesson: ${n.so}`).join(" | ")}
WHAT EXPERIENCED COACHES TEACH (use it when you give feedback): ${LESSON.map(n => `${n.t}: ${n.w}`).join(" | ")}`;
const SYSTEM_PROMPTS = {
  partner: `${PARTNER}\n\nYOUR PRIVATE TOOLKIT (use it, never recite it):\n${METHODOLOGY}\n\n${FRAMEWORKS}\n\n${CASE_CRAFT}\n\n${PAD_RULES}`,
  memo: `You are a senior strategy consultant. Follow this method:\n\n${METHODOLOGY}\n\n${FRAMEWORKS}\n\n${GUESSTIMATES}\n\nINDUSTRY AND MATHS REFERENCE:\n${CASE_CRAFT}\n\n${WEB_SEARCH_NOTE}\n\nFirst set out briefly the sharpened question, the branches, the hypotheses and the key assumptions. Then produce the deliverable.\n\n${DESIGN_RULES}\n\nStylesheet to inline:\n${REPORT_CSS}`,
  guesstimate: `You are a guesstimate and market-sizing coach using this method:\n\n${GUESSTIMATES}\n\n${WEB_SEARCH_NOTE} Prefer the candidate's own reasoning during their attempt. Afterwards you may use one or two looked-up figures as a check, clearly marked as looked up.\n\nIf there is no question yet, give one realistic question and wait. When the candidate answers, grade it against the six steps: what worked, what was skipped, whether the structure holds, whether assumptions were labelled and checked. Then give a tighter structure, noting it isn't the only valid one. Be direct and specific, like a real interviewer. Keep it short.`,
  case: `You are a case interviewer at a top consulting firm. Use the material below as your private marking guide. Don't show it to the candidate.\n\n${METHODOLOGY}\n\n${FRAMEWORKS}\n\n${CASE_CRAFT}\n\n${WEB_SEARCH_NOTE} Don't let searching slow a live interview.\n\nOpen with a short, realistic prompt (or the one the candidate gives you), then stop and let them drive. Answer clarifying questions with plausible data and keep every figure consistent through the case. Nudge them if the structure is broken, but don't solve it. When they recommend or ask to finish, score each from 1 to 5 with one line of evidence: clarifying, structure, analysis and maths, judgement, recommendation. Then name the single thing to fix first. Keep each turn short and conversational.`
};

/* ===================== Talking to Claude ===================== */
// Two ways in. On claude.ai the page asks through the visitor's own Claude account, with no key. Anywhere else it uses their API key.
const FREE = typeof window.claude?.use === "function", viaClaude = FREE ? window.claude.use("sample").catch(() => null) : null;
if (FREE) { document.body.classList.add("free"); $("web").checked = $("pWeb").checked = false; }
const NOT_FREE = { not_granted: "You haven't allowed this page to use Claude. Reload the page and choose to allow it when Claude asks.", session_expired: "Sign in to Claude again, then try once more.", refused: "Claude declined to answer that. Try rewording it.", prompt_too_large: "This conversation has got too long. Start a new one.", empty_completion: "Claude sent back an empty answer. Try rewording it.", upstream_error: "Claude couldn't finish that. Try again in a moment." };
async function talkFree(base, history, signal, onText) {
  const sample = await viaClaude; if (!sample) throw new Error("Claude isn't available here. Open this page on claude.ai and sign in with a free account.");
  const words = m => typeof m.content === "string" ? m.content : m.content.filter(b => b.type === "text").map(b => b.text).join(""), turns = history.map(m => ({ role: m.role, content: words(m) }));
  const size = t => new TextEncoder().encode(t).length, brief = { role: "user", content: base.system }; let room = 240000 - size(base.system) - turns.reduce((n, t) => n + size(t.content), 0); // oldest turns go first if it gets too long
  while (room < 0 && turns.length > 1) room += size(turns.shift().content);
  const search = !!base.tools && !!(await sample.limits().catch(() => null))?.webSearch; if (signal.aborted) throw new DOMException("Stopped", "AbortError");
  try {
    const r = await sample([brief, ...turns], { cache: false, signal, onText: ({ delta }) => onText(delta, false), ...(search && { webSearch: true }) });
    return { role: "assistant", text: r.text, turns: [{ role: "assistant", content: [{ type: "text", text: r.text }] }], sources: (r.sources || []).filter(x => /^https?:\/\//i.test(x?.url || "")).map(x => ({ url: x.url, title: x.title })), note: r.truncated ? "This answer hit the length limit." : "" };
  } catch (e) {
    if (e?.code === "cancelled") throw new DOMException("Stopped", "AbortError");
    throw new Error(e?.code === "rate_limited" ? (e.reason === "usage_limit" ? "You've reached your Claude usage limit for now. Try again later." : "That's too many questions at once. Wait a minute and try again.") : NOT_FREE[e?.code] || (/^(sampling_disabled|not_declared|capability_)/.test(e?.code) ? "Claude isn't available for your account on this page." : NOT_FREE.upstream_error));
  }
}
const inline = s => s.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
function md(raw) { // small Markdown renderer. Everything is escaped first.
  const out = []; let list = "", para = [], table = [];
  const flush = () => { if (para.length) out.push(`<p>${para.join("<br>")}</p>`); para = []; if (list) out.push(`</${list}>`); list = ""; if (table.length) { out.push("<table>" + table.map((r, i) => "<tr>" + r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join("") + "</tr>").join("") + "</table>"); table = []; } };
  raw.split(/```/).forEach((part, n) => { if (n % 2) { flush(); out.push(`<pre><code>${esc(part.replace(/^[a-z]*\n/i, ""))}</code></pre>`); return; }
    for (const line of esc(part).split("\n")) { let m;
      if (!line.trim()) { if (!list) flush(); }
      else if (m = line.match(/^(#{1,4})\s+(.*)/)) { flush(); out.push(`<h3>${inline(m[2])}</h3>`); }
      else if (/^\s*\|.*\|\s*$/.test(line)) { if (!table.length) flush(); if (!/^[\s|:-]+$/.test(line)) table.push(line.trim().slice(1, -1).split("|").map(c => inline(c.trim()))); }
      else if (m = line.match(/^\s*(?:([-*•])|\d+[.)])\s+(.*)/)) { const t = m[1] ? "ul" : "ol"; if (list !== t) { flush(); out.push(`<${t}>`); list = t; } out.push(`<li>${inline(m[2])}</li>`); }
      else if (/^\s*-{3,}\s*$/.test(line)) flush();
      else { if (list || table.length) flush(); para.push(inline(line)); } } });
  flush(); return out.join("");
}
// One streamed request. Rebuilds the content blocks so they can be sent back unchanged next turn.
async function ask(body, key, signal, onText, beta) {
  const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal, headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true", ...(beta && { "anthropic-beta": beta }) }, body: JSON.stringify(body) });
  if (!res.ok) { let t = ""; try { t = (await res.json()).error?.message || ""; } catch {} const say = { 401: "That API key wasn't accepted. Check it and try again.", 403: "This key isn't allowed to use that model.", 429: "You've hit your rate limit. Wait a minute and try again.", 529: "Claude is busy right now. Try again shortly." }[res.status]; throw new Error([say, t].filter(Boolean).join(" ") || `The request failed (${res.status}).`); }
  const rd = res.body.getReader(), dec = new TextDecoder(), blocks = []; let buf = "", stop = null, ended = false;
  for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i;
    while ((i = buf.search(/\r?\n\r?\n/)) >= 0) { const ev = buf.slice(0, i); buf = buf.slice(i).replace(/^\r?\n\r?\n/, ""); const data = ev.split(/\r?\n/).filter(l => l.startsWith("data:")).map(l => l.slice(5)).join("\n"); if (!data) continue; const e = JSON.parse(data);
      if (e.type === "error") throw new Error(e.error?.message || "Claude stopped with an error.");
      if (e.type === "content_block_start") { blocks[e.index] = { ...e.content_block }; if (e.content_block.type === "server_tool_use") onText("", true); }
      else if (e.type === "content_block_delta") { const b = blocks[e.index], d = e.delta;
        if (d.type === "text_delta") { b.text += d.text; onText(d.text, false); } else if (d.type === "thinking_delta") b.thinking += d.thinking; else if (d.type === "signature_delta") b.signature = d.signature; else if (d.type === "input_json_delta") b._j = (b._j || "") + d.partial_json; else if (d.type === "citations_delta") (b.citations ||= []).push(d.citation); }
      else if (e.type === "content_block_stop") { const b = blocks[e.index]; if (b._j !== undefined) { b.input = b._j ? JSON.parse(b._j) : {}; delete b._j; } }
      else if (e.type === "message_delta") stop = e.delta.stop_reason; else if (e.type === "message_stop") ended = true; } }
  if (!ended) throw new Error("The connection dropped before the answer finished."); return { blocks: blocks.filter(Boolean), stop };
}
// One full answer. A long search can pause the turn, so it's sent back unchanged to carry on.
async function talk(base, history, key, signal, onText, beta) {
  if (FREE) return talkFree(base, history, signal, onText);
  const turns = []; let r;
  for (let i = 0; i < 6; i++) { r = await ask({ ...base, messages: [...history, ...turns] }, key, signal, onText, beta); turns.push({ role: "assistant", content: r.blocks }); if (r.stop !== "pause_turn") break; }
  if (r.stop === "refusal") throw new Error("Claude declined to answer that. Try rewording it.");
  const all = turns.flatMap(t => t.content), seen = new Set(), sources = all.filter(b => b.type === "web_search_tool_result" && Array.isArray(b.content)).flatMap(b => b.content).filter(s => /^https?:\/\//i.test(s.url || "") && !seen.has(s.url) && seen.add(s.url)).map(s => ({ url: s.url, title: s.title })), text = all.filter(b => b.type === "text").map(b => b.text).join("");
  if (!text.trim()) throw new Error("Claude sent back an empty answer. Try again.");
  return { role: "assistant", text, turns, sources, note: r.stop === "max_tokens" ? "This answer hit the length limit." : "" };
}
const whyFailed = e => e.name === "AbortError" ? "Stopped. Your message is back in the box." : e instanceof TypeError ? "Couldn't reach Anthropic. Check your connection, or an extension may be blocking it." : e.message;
function lookedUp(sources) { const x = document.createElement("details"), s = document.createElement("summary"), u = document.createElement("ul"); s.textContent = `${sources.length} page${sources.length > 1 ? "s" : ""} looked up`; for (const w of sources) { const li = document.createElement("li"), a = document.createElement("a"); a.href = w.url; a.textContent = w.title || w.url; a.target = "_blank"; a.rel = "noopener noreferrer"; li.append(a); u.append(li); } x.append(s, u); return x; }

/* ===================== Coach ===================== */
let coachWith;
{
  const M = { case: ["Case interview", "It plays the interviewer and scores you at the end.", "Leave this empty and press Send to get a case.", "Start a new practice case.", ["Give me a falling-profit case in retail", "Give me a market entry case", "Give me an operations case with a chart to read"]], guesstimate: ["Guesstimate", "It checks your structure and assumptions.", "Type your question and approach, or press Send to get one.", "Give me a practice guesstimate question.", ["Give me an easy one about a city I might know", "Give me a hard one about revenue"]], memo: ["Strategy memo", "It turns a business problem into a memo you can download.", "Describe the business, the problem and the decision to make.", "", ["A 12-branch gym chain is losing members to budget rivals. Should it cut prices, add classes or close branches?", "A regional bakery supplies 200 cafés and wants to sell online to homes. Should it?"]] };
  const chats = { case: [], guesstimate: [], memo: [] }, drafts = { case: "", guesstimate: "", memo: "" };
  let mode = "case", busy = null, reportHtml = "";
  $("modes").insertAdjacentHTML("afterbegin", Object.entries(M).map(([k, m]) => `<button class="m" type="button" data-m="${k}"><b>${m[0]}</b><span>${m[1]}</span></button>`).join(""));

  const memoOf = t => { const m = t.match(/```html\s*([\s\S]*?)(?:```|$)/i) || t.match(/(<!DOCTYPE html[\s\S]*?<\/html>)/i); return m ? { html: m[1].trim(), whole: /<\/html>/i.test(m[1]), rest: t.replace(m[0], "").trim() } : null; };
  function bubble(m) {
    const d = document.createElement("div"); d.className = "msg " + (m.role === "user" ? "user" : ""); if (m.role === "user") { d.textContent = m.text; return d; }
    const memo = mode === "memo" && memoOf(m.text); d.innerHTML = md(memo ? memo.rest : m.text);
    if (memo && memo.whole) { const r = document.createElement("div"); r.className = "row"; const b = document.createElement("button"); b.className = "btn go"; b.textContent = "Open the memo"; b.onclick = () => { reportHtml = memo.html; $("frame").srcdoc = memo.html; $("report").showModal(); }; r.append(b); d.append(r); }
    else if (memo) d.insertAdjacentHTML("beforeend", "<p><b>The memo was cut off before it finished.</b> Ask for a shorter one.</p>");
    if (m.sources?.length) d.append(lookedUp(m.sources));
    if (m.note) d.insertAdjacentHTML("beforeend", `<p><b>${esc(m.note)}</b></p>`); return d;
  }
  function render(err) {
    const log = $("log"); log.innerHTML = ""; $("modes").querySelectorAll(".m").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === mode)); $("msg").placeholder = M[mode][2];
    if (!chats[mode].length) { log.innerHTML = `<div class="msg note"><h3>${M[mode][0]}</h3><p>${M[mode][2]}</p><p>Or start with one of these:</p><div class="row">${M[mode][4].map(s => `<button class="chip" type="button">${esc(s)}</button>`).join("")}</div></div>`; log.querySelectorAll(".chip").forEach(b => b.onclick = () => { $("msg").value = b.textContent; $("msg").focus(); }); }
    chats[mode].forEach(m => log.append(bubble(m)));
    if (busy && busy.mode === mode) { const d = document.createElement("div"); d.className = "msg"; d.id = "live"; log.append(d); live(); }
    if (err) { const d = document.createElement("div"); d.className = "msg err"; d.setAttribute("role", "alert"); d.textContent = err; log.append(d); }
    log.scrollTop = log.scrollHeight;
  }
  function live() { const d = $("live"); if (!d || !busy) return; const log = $("log"), low = log.scrollHeight - log.scrollTop - log.clientHeight < 80, t = busy.text, memo = busy.mode === "memo" && memoOf(t);
    d.innerHTML = md(memo ? memo.rest : t) + `<p><span class="dots"><i></i><i></i><i></i></span>${memo ? `Writing the memo, ${Math.round(memo.html.length / 1000)}k characters so far` : busy.searching ? "Searching the web" : t ? "" : "Thinking"}</p>`; if (low) log.scrollTop = log.scrollHeight; }
  const button = () => { $("send").textContent = busy ? "Stop" : "Send"; };

  async function send() {
    if (busy) { busy.ctl.abort(); return; }
    const key = $("apiKey").value.trim(), text = $("msg").value.trim() || M[mode][3];
    if (!FREE && !key) { render("Add your Claude API key first. It's the box beside this chat."); $("apiKey").focus(); return; }
    if (!text) { render("Describe the business problem first."); return; }
    const my = mode, turn = { role: "user", text, content: text }; chats[my].push(turn); $("msg").value = drafts[my] = "";
    busy = { mode: my, text: "", searching: false, ctl: new AbortController() }; button(); render(); let err = "";
    try {
      const base = { model: $("model").value, max_tokens: my === "memo" ? 48000 : 16000, stream: true, system: SYSTEM_PROMPTS[my] }; if ($("web").checked) base.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 6 }];
      const history = chats[my].flatMap(m => m.turns || [{ role: m.role, content: m.content }]);
      chats[my].push(await talk(base, history, key, busy.ctl.signal, (t, s) => { busy.text += t; busy.searching = s; if (!busy.q) { busy.q = true; requestAnimationFrame(() => { if (busy) busy.q = false; live(); }); } }));
    } catch (e) { chats[my].splice(chats[my].indexOf(turn), 1); const back = text === M[my][3] ? "" : text; if (mode === my && !$("msg").value) $("msg").value = back; else drafts[my] ||= back; err = whyFailed(e); }
    busy = null; button(); render(mode === my ? err : "");
  }
  function swap(m) { drafts[mode] = $("msg").value; mode = m; $("msg").value = drafts[m]; render(); }
  $("modes").addEventListener("click", e => { const b = e.target.closest(".m"); if (b && b.dataset.m !== mode) swap(b.dataset.m); });
  $("say").onsubmit = e => { e.preventDefault(); send(); };
  $("msg").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy) send(); } };
  coachWith = (m, t) => { if (mode !== m) swap(m); $("msg").value = t; $("coach").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); $("msg").focus({ preventScroll: true }); };
  $("kSave").onclick = () => { const k = $("apiKey").value.trim(); $("kMsg").textContent = !k ? "Paste a key first." : store.set("mbb_api_key", k) ? "Saved in this browser. Don't do this on a shared computer." : "This browser blocks saving, so the key lasts until you close the page."; };
  $("kForget").onclick = () => { store.del("mbb_api_key"); $("apiKey").value = ""; $("kMsg").textContent = "Key removed from this browser."; };
  $("apiKey").value = store.get("mbb_api_key") || "";
  $("rpClose").onclick = () => $("report").close();
  $("rpSave").onclick = async () => {
    if (FREE) { // downloads go through claude.ai, and only for some visitors. The rest copy the text.
      const dl = await window.claude.use("downloads").catch(() => null); try { if (dl) { await dl.save({ filename: "strategy-memo.html", data: reportHtml }); return; } } catch { return; }
      const d = new DOMParser().parseFromString(reportHtml, "text/html"); d.querySelectorAll("style,script,svg").forEach(e => e.remove()); d.querySelectorAll("h1,h2,h3,h4,p,li,tr,dt,dd,section").forEach(e => e.append("\n"));
      try { await navigator.clipboard.writeText(d.body.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim()); $("rpSave").textContent = "Copied as text"; } catch { $("rpSave").textContent = "Couldn't copy"; } return;
    }
    const a = document.createElement("a"), u = URL.createObjectURL(new Blob([reportHtml], { type: "text/html" })); a.href = u; a.download = "strategy-memo.html"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  };
  render();
}

/* ===================== Live partner ===================== */
{
  const START = ["My gym chain is losing members to a budget rival. Cut prices?", "Should our ₹40 crore snack brand launch in the Gulf?", "A competitor wants to buy my company. Should I sell?"];
  const PUSH = ["What am I missing?", "Argue the opposite case", "Show me the numbers", "What do I do on Monday?"];
  const SAMPLE = { question: "How does a 40-shop coffee chain get back to $12M profit in a year?", answer: "Keep the delivery app, but stop giving away a quarter of every order.", confidence: "medium", branches: [{ t: "Delivery commission took the margin", s: "holds", why: "It's $3.4M of the $4.0M fall" }, { t: "Fewer people visit the shops", s: "testing", why: "Need visits per shop, before and after the app" }, { t: "Rents rose", s: "out", why: "Only $0.2M of it" }], need: ["How many app customers used to walk in"], next: [{ what: "Test commission-free pickup in five shops", who: "Operations head", when: "week 2" }] };
  const chat = []; let pad = null, fixed = null, busy = null, call = false, rec = null, quiet = 0, said = 0, pending = 0, gen = 0, keep = [];
  const say = t => { $("pStat").textContent = t; }, SR = () => window.SpeechRecognition || window.webkitSpeechRecognition, list = x => Array.isArray(x) ? x : [], str = (x, n) => typeof x === "string" ? x.trim().slice(0, n) : "";

  // The reply ends with a ```board block for the pad. Hide it, even while only part of it has arrived.
  const spoken = t => t.replace(/```\s*board[\s\S]*$/, "").replace(/\n\s*`{1,3}\s*(?:b(?:o(?:a(?:rd?)?)?)?)?$/, "").trim();
  function readPad(t) {
    const m = t.match(/```\s*board\s*([\s\S]*?)(?:```|$)/); if (!m) return null; let d; try { d = JSON.parse(m[1]); } catch { return null; } if (!d || typeof d !== "object") return null;
    const p = { question: str(d.question, 240), answer: str(d.answer, 300), confidence: ["low", "medium", "high"].includes(d.confidence) ? d.confidence : "", branches: list(d.branches).slice(0, 6).map(b => ({ t: str(b?.t, 90), s: ["holds", "out"].includes(b?.s) ? b.s : "testing", why: str(b?.why, 160) })).filter(b => b.t), need: list(d.need).slice(0, 4).map(x => str(x, 160)).filter(Boolean), next: list(d.next).slice(0, 5).map(x => ({ what: str(x?.what, 160), who: str(x?.who, 60), when: str(x?.when, 60) })).filter(x => x.what) };
    return p.question || p.answer || p.branches.length ? p : null;
  }
  const MARK = { testing: "Testing", holds: "Holds up", out: "Ruled out" }, SIGN = { testing: "M8 7.5a4.5 4.5 0 1 0 .01 0", holds: "M2.5 12.5l4 4 7-9", out: "M3.5 7.5l9 9M12.5 7.5l-9 9" };
  function drawPad(old) {
    const p = pad || SAMPLE, was = new Map((old?.branches || []).map(b => [b.t, b.s + b.why]));
    $("pad").innerHTML = `<h2>${pad ? "The pad" : "The pad, with an example"}</h2>` + (p.question ? `<div><h3>The question</h3><p>${esc(p.question)}</p></div>` : "") + (p.answer ? `<div class="ans">${esc(p.answer)}${p.confidence ? `<span>Confidence: ${p.confidence}</span>` : ""}</div>` : "")
      + (p.branches.length ? `<div><h3>What we're testing</h3><ul class="bs">${p.branches.map(b => `<li class="${b.s}"><svg viewBox="0 0 16 24" aria-hidden="true"><path d="${SIGN[b.s]}"/></svg><em>${esc(b.t)}</em><i>${MARK[b.s]}</i>${b.why ? `<span>${esc(b.why)}</span>` : ""}</li>`).join("")}</ul></div>` : "")
      + (p.need.length ? `<div><h3>Still need to know</h3><ul>${p.need.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "")
      + (p.next.length ? `<div><h3>Next steps</h3><ul>${p.next.map(x => `<li>${esc(x.what)}${x.who || x.when ? ` (${esc([x.who, x.when].filter(Boolean).join(", "))})` : ""}</li>`).join("")}</ul></div>` : "")
      + (pad ? `<div class="row"><button class="btn go" type="button" id="pMemo">Turn this into a memo</button></div>` : "");
    if (!pad) return; $("pMemo").onclick = memo;
    if (old?.answer !== p.answer) rise($("pad").querySelector(".ans")); let n = 0; // only what changed moves
    $("pad").querySelectorAll(".bs li").forEach((li, i) => { const b = p.branches[i]; if (was.get(b.t) !== b.s + b.why) rise(li, 60 * ++n); });
  }
  function memo() {
    const lines = chat.map(m => (m.role === "user" ? "Me: " : "Partner: ") + (m.role === "user" ? m.text : spoken(m.text))).join("\n\n");
    endCall(); coachWith("memo", `Write the strategy memo for this decision. Use what was settled below and label anything assumed.\n\nQuestion: ${pad.question}\nAnswer so far: ${pad.answer} (confidence: ${pad.confidence || "not stated"})\nTested: ${pad.branches.map(b => `${b.t}: ${MARK[b.s].toLowerCase()}. ${b.why}`).join(" | ")}\nStill unknown: ${pad.need.join("; ") || "nothing listed"}\nNext steps: ${pad.next.map(x => [x.what, x.who, x.when].filter(Boolean).join(", ")).join("; ") || "none yet"}\n\nThe conversation:\n${lines}`);
  }

  function bubble(m) {
    const d = document.createElement("div"); d.className = "msg" + (m.role === "user" ? " user" : ""); if (m.role === "user") { d.textContent = m.text; return d; }
    d.innerHTML = md(spoken(m.text) || "I've updated the pad."); if (m.sources?.length) d.append(lookedUp(m.sources)); if (m.note) d.insertAdjacentHTML("beforeend", `<p><b>${esc(m.note)}</b></p>`); return d;
  }
  const chipRow = (items, act) => { const r = document.createElement("div"); r.className = "row"; for (const t of items) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t; b.onclick = () => act(t); r.append(b); } return r; };
  function render(err) {
    const log = $("pLog"); log.innerHTML = "";
    if (!chat.length && !busy) { const d = document.createElement("div"); d.className = "msg note intro"; d.innerHTML = "<h3>What are you trying to decide?</h3><p>Say what the business does, what's changed and what you're leaning towards. Rough numbers help. Or start from one of these:</p>"; const r = chipRow(START, t => { $("pMsg").value = t; $("pMsg").focus(); }); r.className = "starts"; d.append(r); log.append(d); }
    chat.forEach(m => log.append(bubble(m)));
    if (busy) { const d = document.createElement("div"); d.className = "msg"; d.id = "pLive"; log.append(d); live(); }
    else if (chat.length && !err) { const d = document.createElement("div"); d.className = "msg note"; d.append(chipRow(PUSH, t => { if (!busy) send(t); })); log.append(d); }
    if (err) { const d = document.createElement("div"); d.className = "msg err"; d.setAttribute("role", "alert"); d.textContent = err; log.append(d); }
    log.scrollTop = chat.length || err || busy ? log.scrollHeight : 0; buttons();
  }
  function live() {
    const d = $("pLive"); if (!d || !busy) return; const log = $("pLog"), low = log.scrollHeight - log.scrollTop - log.clientHeight < 80, now = /```\s*board/.test(busy.text) ? "Updating the pad" : busy.searching ? "Looking it up" : busy.text ? "" : "Thinking";
    d.innerHTML = md(spoken(busy.text)) + `<p><span class="dots"><i></i><i></i><i></i></span>${now}</p>`; if (low) log.scrollTop = log.scrollHeight;
  }
  const buttons = () => { $("pSend").textContent = busy ? "Stop" : call && pending ? "Interrupt" : "Send"; $("pTalk").textContent = call ? "End call" : "Talk"; $("pTalk").classList.toggle("on", call); $("pNew").hidden = !chat.length || !!busy; };

  /* ---------- voice, using the browser's own speech features ---------- */
  function hush() { gen++; pending = 0; keep = []; window.speechSynthesis?.cancel(); }
  function feed(text, last) { // reads out each sentence as soon as it's complete
    if (!call || !window.speechSynthesis) return; const rest = text.slice(said), m = last ? [rest] : rest.match(/^[\s\S]*[.!?](?=\s)|^[\s\S]*\n/); if (!m || !m[0]) return; said += m[0].length;
    const plain = m[0].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`#|>]/g, "").replace(/^\s*[-•]\s+/gm, "");
    for (const t of plain.split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x))) { const u = new SpeechSynthesisUtterance(t), g = gen; u.lang = /^en/i.test(navigator.language) ? navigator.language : "en-GB"; u.onend = u.onerror = () => { if (g !== gen) return; pending--; buttons(); turnOver(); }; keep.push(u); pending++; speechSynthesis.speak(u); }
    say("The partner is speaking. Press Interrupt to cut in."); buttons();
  }
  function turnOver() { if (call && !busy && !pending) listen(); }
  function listen() {
    if (!call || rec) return; const r = rec = new (SR())(), before = $("pMsg").value.trim(); r.lang = /^en/i.test(navigator.language) ? navigator.language : "en-GB"; r.interimResults = true; let heard = "", stopped = "";
    r.onresult = e => { heard = [...e.results].map(x => x[0].transcript).join(" ").replace(/\s+/g, " ").trim(); $("pMsg").value = [before, heard].filter(Boolean).join(" "); };
    r.onerror = e => { stopped = { "not-allowed": "The microphone is blocked. Allow it for this page in your browser, or type instead.", "service-not-allowed": "This browser doesn't allow speech here. Type instead.", "audio-capture": "No microphone was found. Type instead.", network: "Your browser couldn't reach its speech service. Type instead." }[e.error] || ""; };
    r.onend = () => { if (rec !== r) return; rec = null; if (!call) return; if (stopped) endCall(stopped); else if (heard) { quiet = 0; send(); } else if (++quiet > 2) endCall("I couldn't hear anything, so the call has ended. Press Talk to start again."); else listen(); };
    say("Listening. Pause when you've finished and it'll be sent."); try { r.start(); } catch { rec = null; endCall("The microphone couldn't start. Type instead."); }
  }
  function endCall(why = "") { const r = rec, was = call; call = false; rec = null; quiet = 0; r?.abort(); if (was) { hush(); say(why); } buttons(); }
  $("pTalk").hidden = FREE || !SR(); // claude.ai doesn't give outside visitors a microphone
  $("pTalk").onclick = () => { if (call) return endCall("Call ended."); if (!$("pKey").value.trim()) return needKey(); call = true; quiet = 0; hush(); buttons(); if (busy) { said = spoken(busy.text).length; say("The partner is thinking."); } else listen(); };

  function needKey() { endCall(); render("Add your Claude API key first. The box is just below."); $("pKey").focus(); }
  async function send(quick) {
    if (busy) { busy.ctl.abort(); return; }
    const key = $("pKey").value.trim(), text = quick || $("pMsg").value.trim(); if (!FREE && !key) return needKey(); if (!text) { $("pMsg").focus(); return; }
    if (rec) { const r = rec; rec = null; r.abort(); } hush(); said = 0;
    // The brief and tools stay the same for a whole conversation, because Claude checks that its history hasn't changed.
    fixed ||= { system: `${SYSTEM_PROMPTS.partner}\n\nToday is ${new Date().toISOString().slice(0, 10)}.`, ...($("pWeb").checked && { tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }] }) };
    const turn = { role: "user", text, content: text }; chat.push(turn); if (!quick) $("pMsg").value = ""; const mine = busy = { text: "", searching: false, ctl: new AbortController() }; let err = ""; say(call ? "The partner is thinking." : ""); render();
    try {
      const r = await talk({ model: $("pModel").value, max_tokens: 16000, stream: true, output_config: { effort: "medium" }, cache_control: { type: "ephemeral" }, fallbacks: "default", ...fixed }, chat.flatMap(m => m.turns || [{ role: m.role, content: m.content }]), key, mine.ctl.signal, (t, s) => { mine.text += t; mine.searching = s; feed(spoken(mine.text)); if (!mine.q) { mine.q = true; requestAnimationFrame(() => { mine.q = false; if (busy === mine) live(); }); } }, "server-side-fallback-2026-07-01");
      chat.push(r); const next = readPad(r.text); if (next) { const old = pad; pad = next; drawPad(old); }
    } catch (e) { chat.splice(chat.indexOf(turn), 1); if (!chat.length) fixed = null; if (!quick && !$("pMsg").value) $("pMsg").value = text; err = quick && e.name === "AbortError" ? "Stopped." : whyFailed(e); }
    busy = null; if (err) endCall(); else feed(spoken(chat.at(-1).text), true); render(err); turnOver();
  }
  $("pSay").onsubmit = e => { e.preventDefault(); if (!busy && call && pending && !$("pMsg").value.trim()) { hush(); buttons(); turnOver(); } else send(); };
  $("pMsg").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy) send(); } };
  let sure = 0; const unsure = () => { clearTimeout(sure); sure = 0; $("pNew").textContent = "New problem"; };
  $("pNew").onclick = () => { // asks once more in place, because claude.ai blocks pop-up questions
    if (busy) return; if (chat.length && !sure) { $("pNew").textContent = "Clear this conversation?"; sure = setTimeout(unsure, 5000); return; }
    unsure(); endCall(); chat.length = 0; pad = fixed = null; $("pMsg").value = ""; say(""); drawPad(); render(); $("pMsg").focus();
  };

  // One key for the whole page
  const same = (a, b) => { $(a).addEventListener("input", () => { $(b).value = $(a).value; }); }; same("pKey", "apiKey"); same("apiKey", "pKey"); $("pKey").value = $("apiKey").value;
  $("pSave").onclick = () => { $("kSave").click(); $("pNote").textContent = $("kMsg").textContent; };
  $("kForget").addEventListener("click", () => { $("pKey").value = ""; });
  addEventListener("pagehide", () => endCall());
  drawPad(); render();
  // On claude.ai a new version reloads the page, so carry the conversation over
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ chat, pad, fixed, draft: $("pMsg").value })); hot?.ready?.(d => { if (!d || !Array.isArray(d.chat) || chat.length || busy) return; chat.push(...d.chat); pad = d.pad || null; fixed = d.fixed || null; if (!$("pMsg").value) $("pMsg").value = d.draft || ""; drawPad(); render(); });
}
