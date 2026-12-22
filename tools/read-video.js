// Paste into the browser's JavaScript tool on a YouTube watch page. Opens the video's own transcript and returns it as text.
// If n is 0 the video has no transcript: pick another one. Set FROM higher to read the rest of a long video.
const FROM = 0, MAX = 45000;
const nap = ms => new Promise(r => setTimeout(r, ms)), until = async (f, n = 40) => { for (let i = 0; i < n; i++) { const v = f(); if (v) return v; await nap(250); } return null; };
const rows = () => { const s = document.querySelectorAll("ytd-transcript-segment-renderer, transcript-segment-view-model"); return s.length > 3 ? [...s] : null; };
document.querySelector("video")?.pause();
if (!rows()) { (await until(() => document.querySelector("#description-inline-expander #expand"), 20))?.click(); (await until(() => document.querySelector('ytd-video-description-transcript-section-renderer button, button[aria-label="Show transcript"]'), 20))?.click(); }
const got = await until(rows) || []; document.querySelector("video")?.pause();
const text = got.map(s => s.innerText.replace(/\s+/g, " ").replace(/^\d+(?::\d\d){1,2} (?:\d+ (?:hours?|minutes?|seconds?),? ?)+/, "")).join(" ");
({ id: new URLSearchParams(location.search).get("v"), title: document.querySelector("h1.ytd-watch-metadata")?.innerText, channel: document.querySelector("ytd-channel-name a")?.innerText, published: document.querySelector('meta[itemprop="datePublished"]')?.content?.slice(0, 10), length: document.querySelector(".ytp-time-duration")?.textContent, n: got.length, chars: text.length, text: text.slice(FROM, FROM + MAX) })
