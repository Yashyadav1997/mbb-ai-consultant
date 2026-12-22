#!/bin/sh
# Builds, checks, commits and pushes. Nothing is pushed unless every check passes.
# Usage: tools/publish.sh "What changed today"
set -eu
cd "$(dirname "$0")/.."
[ -n "${1:-}" ] || { echo "Say what changed: tools/publish.sh \"...\""; exit 2; }
[ "$(git branch --show-current)" = main ] || { echo "Not on main. Stopping."; exit 2; }
git remote get-url origin >/dev/null 2>&1 || { echo "No GitHub remote yet. Stopping."; exit 2; }
node tools/build.mjs
node tools/check.mjs
git add -- index.html README.md LICENSE .gitignore DAILY.md DESIGN.md src tools tests archive
if git diff --cached --name-only | grep -Eiq '\.pdf$|^casebooks/|^test-cases/|\.env'; then git reset -q; echo "A private file was about to be published. Stopping."; exit 3; fi
if git diff --cached --quiet; then echo "Nothing changed."; else git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; fi
git push origin main
[ "$(git rev-parse HEAD)" = "$(git ls-remote origin refs/heads/main | cut -f1)" ] && echo "Published $(git rev-parse --short HEAD)."
