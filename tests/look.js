// Readability and layout: contrast, text size, tap targets, sideways scroll, motion preference
window.T0 = (async () => {
  const R = [], ok = (n, c, x = "") => R.push((c ? "ok   " : "FAIL ") + n + (c ? "" : "  -> " + x)), calmNow = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rgb = s => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; }, mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const under = e => { const stack = []; for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3]) stack.push(c); if (c[3] === 1) break; } return stack.reduceRight((b, c) => mix(c, b), [255, 255, 255, 1]); };
  if (calmNow) ok("reduced motion shows the finished example", document.querySelectorAll(".lf.x,.lf.h").length > 0 && !document.getAnimations().some(a => a.playState === "running"));
  await Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => 0)));
  const low = new Set(), tiny = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.data.trim() || !e || ["SCRIPT", "STYLE", "OPTION"].includes(e.tagName) || !e.getClientRects().length || e.closest("svg,:disabled")) continue;
    const cs = getComputedStyle(e), size = parseFloat(cs.fontSize), bg = under(e); let fg = rgb(cs.color), op = 1; for (let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; fg[3] *= op; const a = lum(mix(fg, bg)), b = lum(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = size >= 24 || (size >= 18.6 && +cs.fontWeight >= 700);
    if (c < (big ? 3 : 4.5)) low.add(`"${n.data.trim().slice(0, 30)}" ${c.toFixed(1)}`); if (size < 13) tiny.add(`"${n.data.trim().slice(0, 30)}" ${size}px`); }
  ok("text contrast", !low.size, [...low].slice(0, 6).join("; ")); ok("no tiny text", !tiny.size, [...tiny].slice(0, 6).join("; "));
  const small = [...document.querySelectorAll(".btn,.chip,select,.lf,#list button,#newsList button,#lsList button")].filter(e => e.offsetHeight && e.offsetHeight < 38); ok("buttons are easy to tap", !small.length, small.slice(0, 5).map(e => e.textContent.slice(0, 20) + e.offsetHeight).join("; "));
  ok("no sideways scroll", document.documentElement.scrollWidth <= innerWidth, document.documentElement.scrollWidth); ok("one main heading", document.querySelectorAll("h1").length === 1); const ids = [...document.querySelectorAll("[id]")].map(e => e.id); ok("ids are unique", new Set(ids).size === ids.length);
  const labels = [...document.querySelectorAll("#newsList .kind")].map(e => e.offsetHeight); ok("news labels sit on one line", Math.max(...labels) < 32, labels.join()); 
  ok("controls have names", ![...document.querySelectorAll("button,input,select,textarea")].some(e => !(e.textContent.trim() || e.getAttribute("aria-label") || e.closest("label"))));
  return R.filter(x => x.startsWith("FAIL")).concat(R.length + " checks, " + R.filter(x => x.startsWith("ok")).length + " passed");
})();
