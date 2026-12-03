#!/bin/sh
# Build theme.css from the modules in src/ (joined in file-name order), minified by tools/minify.py
# (comments and extra whitespace go; the /* @settings */ block that Style Settings reads stays).
# Obsidian loads only theme.css, so edit src/*.css and run this; commit both.
#   ./build.sh          rebuild theme.css
#   ./build.sh --check  fail if theme.css is not what src/ builds
cd "$(dirname "$0")" || exit 1
build() { cat src/*.css | python3 tools/minify.py; }
if [ "$1" = "--check" ]; then
  build | cmp -s - theme.css || { echo "theme.css is out of date: run ./build.sh" >&2; exit 1; }
  echo "theme.css matches src/"
else
  build > theme.css
fi
