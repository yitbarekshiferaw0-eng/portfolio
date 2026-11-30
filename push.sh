#!/usr/bin/env bash
# Publish this folder to GitHub and turn on GitHub Pages (the live demo).
# Usage:  bash push.sh
set -euo pipefail
cd "$(dirname "$0")"

OWNER="yitbarekshiferaw0-eng"
REPO="portfolio"

command -v git >/dev/null || { echo "git is not installed. Run: sudo apt install git"; exit 1; }
command -v gh  >/dev/null || { echo "GitHub CLI is not installed. Run: sudo apt install gh"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Sign in first. Run: gh auth login"; exit 1; }

LOGIN="$(gh api user -q .login)"
if [ "$LOGIN" != "$OWNER" ]; then
  echo "You are signed in as '$LOGIN', but this site is set up for '$OWNER'."
  echo "Run 'gh auth login' with the right account, then try again."
  exit 1
fi

[ -d .git ] || git init -q
git config user.name  >/dev/null || git config user.name "Yitbarek"
git config user.email >/dev/null || git config user.email "yitbarekshiferaw0@gmail.com"
gh auth setup-git

git add -A
git diff --cached --quiet || git commit -q -m "Update portfolio website"
git branch -M main

if ! git remote get-url origin >/dev/null 2>&1; then
  if gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then
    echo "A repository named '$REPO' already exists on your account. Nothing was pushed."
    echo "Change REPO at the top of push.sh (and the addresses in index.html), then try again."
    exit 1
  fi
  gh repo create "$OWNER/$REPO" --public --description "My software developer portfolio"
  git remote add origin "https://github.com/$OWNER/$REPO.git"
fi
git push -u origin main

if ! gh api "repos/$OWNER/$REPO/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null \
    || echo "Turn Pages on by hand: repository Settings > Pages > Deploy from a branch > main > / (root)."
fi

echo
echo "Code:      https://github.com/$OWNER/$REPO"
echo "Live demo: https://$OWNER.github.io/$REPO/   (can take a few minutes the first time)"
