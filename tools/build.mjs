// Builds index.html from src/. No dependencies. Usage: node tools/build.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url)), read = f => readFileSync(root + f, "utf8");
const put = (s, mark, text) => { if (s.split(mark).length !== 2) throw new Error(`Expected ${mark} exactly once`); return s.split(mark).join(text); };

export function build() {
  // "<" is escaped so text from the news can never close the script tag
  const data = f => JSON.stringify(JSON.parse(read(f))).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
  const js = `const BRIEFING = ${data("src/briefing.json")};\nconst LESSONS = ${data("src/lessons.json")};\n${read("src/data.js")}\n${put(read("src/app.js"), "/*PROMPTS*/", read("src/prompts.js"))}`;
  if (/<\/script/i.test(js)) throw new Error("A script would be cut short by </script");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MBB AI Consultant</title>
<meta name="description" content="Work on a real business problem with a live AI partner, by voice or text, then practise consulting cases: a sourced daily business briefing, interactive issue trees, simulators, guesstimates, maths drills, a case bank and an AI coach. The AI uses your own Claude API key, or your Claude account on claude.ai.">
<meta name="claude:search" content="MBB AI Consultant: a live AI strategy partner and case interview practice page. Describe a business decision and the partner challenges it and keeps a working answer, issue tree and next steps on a yellow legal pad. Also has a daily business news briefing, case prompts, guesstimates, frameworks, lessons and simulators. Runs on the visitor's own Claude account with no API key.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='5' fill='%23ffe680'/%3E%3Cpath d='M7 16h7M14 16l8-8M14 16h9M14 16l8 8' stroke='%231f3fbf' stroke-width='3' fill='none'/%3E%3C/svg%3E">
<style>
${read("src/style.css")}</style>
</head>
<body>
${read("src/body.html")}<script>
"use strict";
${js}</script>
</body>
</html>
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = build();
  if (process.argv.includes("--check")) { if (html !== read("index.html")) { console.error("index.html is out of date. Run: node tools/build.mjs"); process.exit(1); } }
  else { writeFileSync(root + "index.html", html); console.log(`Built index.html, ${Math.round(html.length / 1024)} KB`); }
}
