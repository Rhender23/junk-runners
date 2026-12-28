#!/bin/sh
# Joins the parts in src/ into one self-contained JunkRunners.html
set -e
cd "$(dirname "$0")"
cat src/00_shell.html src/10_tables.js src/20_rustmaw.js src/30_shaders.js src/40_gfx.js src/50_models.js src/60_sound.js src/70_game.js src/80_hud.js src/90_main.js > JunkRunners.html
sed -i.bak "s/%%REF%%/$(cat reference.txt 2>/dev/null)/" JunkRunners.html
rm -f JunkRunners.html.bak
wc -c JunkRunners.html
