#!/bin/sh
# Joins the parts in src/ into one self-contained JunkRunners.html and writes LICENSE.
# The owner's name, website and year are in owner.txt
set -e
cd "$(dirname "$0")"
YEAR=$(sed -n 's/^YEAR=//p' owner.txt); OWNER=$(sed -n 's/^OWNER=//p' owner.txt); SITE=$(sed -n 's/^SITE=//p' owner.txt)
NOTICE="© $YEAR $OWNER. All rights reserved. Free to play on $SITE. You may not copy, re-host, modify or sell this game without written permission. Tips are welcome and optional."
printf '%s\n' "$NOTICE" > LICENSE
cat src/00_shell.html src/10_tables.js src/20_rustmaw.js src/30_shaders.js src/40_gfx.js src/50_models.js src/60_sound.js src/70_game.js src/80_hud.js src/90_main.js |
  sed -e "s|%%NOTICE%%|$NOTICE|" -e "s|%%YEAR%%|$YEAR|" -e "s|%%OWNER%%|$OWNER|" -e "s/%%REF%%/$(cat reference.txt)/" > JunkRunners.html
wc -c JunkRunners.html
# index.html is the same game, so that a web host opens it at the short address
cp JunkRunners.html index.html
