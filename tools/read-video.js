// Reads a YouTube video's own transcript, in two calls to the browser's JavaScript tool.
//
// 1. On the video's page, run START. It returns at once and keeps working, even if the page is in a hidden tab.
// 2. Wait about 15 seconds, then run READ. If n is missing, the page is still loading: take a small screenshot
//    of that tab to wake it, wait, and run READ again. After a minute n is 0 if there's no transcript.
//    Results over about 14,000 characters get cut, so raise FROM and run READ again for the rest.

/* ---------- START ---------- */
const q = s => document.querySelector(s); window.T = undefined; window.C = 0; window.T0 = Date.now(); clearInterval(window.IV);
window.IV = setInterval(() => {
  q("video")?.pause();
  const s = document.querySelectorAll("ytd-transcript-segment-renderer, transcript-segment-view-model");
  if (s.length > 3 || Date.now() - T0 > 60000) { clearInterval(IV); window.T = [...s].map(e => e.innerText.replace(/\s+/g, " ").replace(/^\d+(?::\d\d){1,2} (?:\d+ (?:hours?|minutes?|seconds?),? ?)+/, "")).join(" "); return; }
  const b = q('ytd-video-description-transcript-section-renderer button, button[aria-label="Show transcript"]');
  if (b) { if (!window.C) { window.C = 1; b.click(); } } else q("#description-inline-expander #expand")?.click();
}, 700); "started";

/* ---------- READ ---------- */
FROM = 0; ({ title: document.title, channel: document.querySelector("ytd-channel-name a")?.innerText, published: document.querySelector('meta[itemprop="datePublished"]')?.content?.slice(0, 10), n: window.T?.length, text: window.T?.slice(FROM, FROM + 14000) });
