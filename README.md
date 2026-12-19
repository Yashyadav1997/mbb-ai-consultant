# MBB AI Consultant

A single, self-contained `index.html` — no build step, no backend, no
dependencies — that bundles:

- The MBB ("McKinsey/Bain/BCG") structured problem-solving method: SCQA,
  MECE issue trees, hypothesis-driven analysis, and the Pyramid Principle.
- A framework library (Five Forces, 3Cs, 7S, Value Chain, Growth-Share
  Matrix, Cost/Profit Driver Tree, JTBD, deal screens...).
- The six-step guesstimate/market-sizing method, plus a client-side
  practice-question generator (works offline, no API key needed).
- Three live AI agents — **Strategy Memo**, **Guesstimate Coach**, and
  **Case Interview Coach** — that call Claude's Messages API directly from
  your browser, using your own API key.

## Running it

Just open `index.html` in a browser, or host it anywhere static (GitHub
Pages, Netlify, a plain file server). There is nothing to build or install.

## Using the agents

1. Get a Claude API key at [console.anthropic.com](https://console.anthropic.com/).
2. Paste it into the "Claude API key" field under **Run an agent**. It's
   stored only in your browser's `localStorage` (or in memory for the
   session, if your browser blocks that) and sent directly to
   `api.anthropic.com` — never to any server of ours, because there isn't
   one. Open the page's source to verify that yourself.
3. Pick a mode and go.

This works because Anthropic's API supports direct browser calls via the
`anthropic-dangerous-direct-browser-access` header — see
[Simon Willison's writeup](https://simonwillison.net/2024/Aug/23/anthropic-dangerous-direct-browser-access/)
for background. Your key never leaves your machine except in that one
request to Anthropic.

## Deploying to GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

Then enable GitHub Pages in the repo's Settings → Pages, serving from the
`main` branch root. The site will be live at
`https://<you>.github.io/<repo>/`.

## Where the knowledge came from

The method is synthesized from widely-taught, convergent MBB practice —
not copied from any single source. See the in-page **Resources** section
(books, YouTube channels, and case-prep creators) for the sources used as
background, and the companion Claude Skill in this repository's history
(`.claude/skills/mckinsey-consultant/`) for the fuller reference docs this
page's knowledge base was condensed from.

## License

MIT — see [LICENSE](LICENSE).
