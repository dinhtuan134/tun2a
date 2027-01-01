#!/usr/bin/env bash
set -euo pipefail
case "$1" in news.json|market.json) ;; *) exit 2 ;; esac
out="$RUNNER_TEMP/output"
if [ ! -d "$out" ]; then
  git worktree add --detach "$out" origin/public-data
fi
cp "reader/website/$1" "$out/$1"
cd "$out"
git add -- "$1"
if git diff --cached --quiet; then exit 0; fi
git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m "$2"
for attempt in 1 2 3; do
  if git push origin HEAD:public-data; then exit 0; fi
  git fetch origin public-data
  git rebase FETCH_HEAD
done
exit 1
