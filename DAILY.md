# Daily update

The rules for the routine that updates this site each morning. It may not change this file, `tools/` or `tests/`.

## 1. Start safely
1. `git status --porcelain --untracked-files=no`. If anything is listed, the owner has unfinished edits. Stop and report. Don't commit, stash or discard them.
2. `git pull --ff-only origin main`. If it fails, stop and report.
3. Read `DESIGN.md`, `src/briefing.json` and the start of `src/data.js`.
4. If `src/briefing.json` already has an entry for today, leave it alone unless something in it is wrong, and go on to section 3. Never add a second entry for the same day.

## 2. Business briefing, every day
Search for real business news from the last few days, then write 5 to 8 items in `src/briefing.json`, as a new entry at the top of `days`.

Cover at least four kinds, and always at least one `rise`, one `fall` and one `launch`:

| `k` | What it covers |
| --- | --- |
| `rise` | A company whose profit or forecast went up, and why |
| `fall` | A company whose profit or forecast went down, and why |
| `launch` | A new business, big funding round, listing or product line |
| `deal` | A merger, sale or partnership |
| `economy` | Rates, trade, regulation, prices |
| `idea` | New research or a new way of thinking about business |

Mix countries and industries. Include India on most days. Don't repeat a story from the last 14 days unless something important changed.

Each item: `t` headline, `w` what happened, `so` what a consultant should take from it, `q` a case question, `f` frameworks from the page that fit, `s` the source (`n` name, `u` link to the article, `d` its date).

**Facts**
- Open the source and read it. Never write from a search summary or from memory.
- Prefer the company's own results, filings or press release, then central banks and regulators, then established newsrooms. No blogs, AI-written roundups or stock tips.
- Every number must be on the page you link to. If sources disagree or you can't open one, drop the story.
- Say which profit it is: operating, net or per share.
- Write in your own words. No quotations. No investment advice, and nothing negative about a private person.
- A quiet day with five solid items beats eight weak ones. If you can't find five, skip the briefing for the day and say so.

Move days older than the newest 14 into `archive/YYYY-MM.json`.

## 3. Frameworks and cases, only when earned
- At most one new framework a week in `FW` in `src/data.js`. It must come from a named, credible source, do something the existing ones don't, and be useful in a case. Add `src: { n, u, d }`. If a tool has just been renamed, skip it.
- At most one new case a day in `CASES`, only if a news item makes a really good one. Use `s: "News"`.
- Fix anything on the page that has become untrue.
- Never use the Harvard, Kellogg, MIT Sloan, Tuck or Darden casebooks. Never copy text from any casebook.

## 4. Design, one small step a day
1. Look up one specific topic in motion, colour, layout, interaction or accessibility. Rotate the topics.
2. Compare it with the page as it is now. Make one small improvement, about 40 changed lines at most, in `src/style.css`, `src/app.js` or `src/body.html`.
3. Follow `DESIGN.md`. If nothing would make the page clearly better, change nothing. That's a good result.
4. Add one line to "Learned" in `DESIGN.md`. Keep the newest 60.
5. Run `node tools/check.mjs --shots <temp folder>` and look at the desktop and phone pictures.

## 5. Publish
`tools/publish.sh "Daily update, <date>: <what changed>"`

It builds, runs every check, and pushes only if they all pass. If a check fails, fix the content or design and try again, up to three times. If it still fails, undo today's own changes with `git checkout -- src index.html DESIGN.md archive` and try once more with the briefing alone. Never weaken a check, force a push, rewrite history or push another way.

## 6. Report
Two or three sentences: the lead story, what changed in the design, and whether it was published. Say plainly what was skipped or failed.
