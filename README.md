# MBB AI Consultant

A one-page site for practising consulting cases. The page is a single `index.html` with no server and no dependencies. A routine adds a sourced business briefing each day.

## What's on the page

- **Live partner.** Bring a real business problem and talk it through, by voice or by typing. An AI partner asks the hard questions, gives an early answer and keeps a pad beside the chat with the question, the answer so far, the issue tree, what's missing and next steps. Turn it into a memo when you're done. Free on claude.ai, or with your own Claude API key anywhere else.
- **Issue trees.** Six common problems. Click a cause to confirm it or rule it out, and the page tells you what to test next.
- **News.** Five to eight real business stories a day: profits up and down, new businesses, deals, the economy and new thinking. Each has a source, a lesson and a case question.
- **Lessons.** One new skill a day from case coaches, business schools and NPTEL lectures. Answer the question first, then compare.
- **Method.** One made-up case worked through seven steps.
- **Frameworks.** 14 of them. Pick your problem and the useful ones move to the front.
- **Numbers.** A profit and break-even simulator, a bottleneck simulator, endless maths drills and a formula sheet.
- **Guesstimates.** 20 questions. Commit to a number, then compare it with a model you can adjust.
- **Cases.** More than 40 short prompts, with new ones from Indian business school clubs, each with a suggested opening and first question, plus a 25-minute case clock.
- **Industries.** How 12 industries make money.
- **AI coach.** Case interviewer, guesstimate coach and strategy memo writer. Needs your own Claude API key.

Everything except the partner and the coach works offline. Animation turns off if your device asks for reduced motion.

## Running it

Open `index.html` in a browser, or put it on any static host.

## Using the partner and the coach

There are two ways to run the same page:

- **Free, on claude.ai.** Publish `index.html` as a Claude artifact with the `sample` (web search on) and `downloads` capabilities, then share it from its page on claude.ai. Each visitor signs in and uses their own Claude account and limits, so nobody needs a key and the owner isn't charged. Typing only, no voice.
- **Anywhere else, with a key.** Each person uses their own Claude API key, as below.

1. Get a Claude API key at [console.anthropic.com](https://console.anthropic.com/).
2. Paste it into the key box. It's only saved if you press **Remember key**, and then only in that browser.
3. For the partner, describe the problem and press **Send**, or press **Talk** for a spoken conversation. For the coach, pick a mode and press **Send**.

The key and your messages go straight from your browser to `api.anthropic.com`, using Anthropic's `anthropic-dangerous-direct-browser-access` header. Don't save a key on a shared computer. You pay Anthropic for what you use, and web searches cost extra. The partner starts on Claude Opus 5.6, which needs Anthropic's standard 30-day data retention.

**Talk** uses your browser's own speech features and works in Chrome, Edge and Safari. Some browsers send the audio to their maker to turn it into text. The partner is software, not a person, and isn't connected to any consulting firm.

## Changing it

Edit the files in `src/`, not `index.html`. You need Node 22 or later and Google Chrome.

| Path | What it's for |
| --- | --- |
| `src/briefing.json` | The news, newest day first |
| `src/lessons.json` | Lessons from videos, newest first |
| `src/data.js` | Frameworks, cases, guesstimates, industries |
| `src/app.js`, `src/style.css`, `src/body.html` | How the page works and looks |
| `src/prompts.js` | What the partner and the coach are told |
| `DAILY.md` | Rules for the daily update |
| `DESIGN.md` | Design rules, and what's been learned so far |
| `tools/read-video.js` | Reads a YouTube video's transcript in the browser |
| `archive/` | Older briefings and lessons |

```bash
node tools/build.mjs    # rebuild index.html
node tools/check.mjs    # test it on desktop, tablet and phone sizes
```

`tools/publish.sh "What changed"` does both, then commits and pushes. It stops if any check fails.

## The daily update

A scheduled task in the Claude desktop app follows `DAILY.md`. It reads the news, writes the briefing, writes a lesson from one video and a case from another, makes at most one small design improvement and publishes if every check passes. The news items are written by AI from the linked sources, so check the source before relying on a number. Nothing here is investment advice.

`.gitignore` keeps `casebooks/` out of git because those PDFs are copyrighted. Don't remove that line.

## Sources

The case prompts are reworded and shortened. The suggested openings and first questions were written for this page. Cases taken from a video link to it, and the page counts every source under "Where this comes from".

| Source | Prompts |
| --- | --- |
| Reels by `@kashishmalhotra_` on Instagram | 17 |
| Cornell Johnson | 4 |
| Chicago Booth | 3 |
| IIM Ahmedabad, INSEAD, NYU Stern, Duke Fuqua, Michigan Ross, Wharton | 2 each |
| Yale | 1 |
| YouTube videos by the consulting clubs of IIM Bangalore, IIM Ahmedabad and IIM Lucknow, and an ISB class | 10, growing |

Lessons are written in our own words with our own examples, and each links to the video it came from.

The Booth, Ross, Fuqua, Stern, Wharton and Johnson books also informed the interview, industry and maths notes.

**Not used:** Harvard, Kellogg, MIT Sloan, Dartmouth Tuck and UVA Darden. Their notices limit the books to club members, and Darden also rules out use in AI tools. An earlier version of this page included five prompts from Kellogg and MIT Sloan. They've been removed.

Not affiliated with McKinsey, BCG, Bain or any school named here.

## Licence

MIT. See [LICENSE](LICENSE).
