#!/usr/bin/env bash
# Fails if the committed translation files (*.xlf) do not match the texts in
# the code, i.e. if extracting again changes them. Used by CI; locally it also
# fails on uncommitted .xlf changes.
set -euo pipefail

pnpm nx run-many -t extract-i18n

changes=$(git status --porcelain --untracked-files=all -- '*.xlf')
if [ -n "$changes" ]; then
  echo "::error::Translation files are out of date. Run 'pnpm i18n' and commit the changes."
  echo "$changes"
  git diff -- '*.xlf'
  exit 1
fi

echo "Translation files are up to date."
