#!/bin/sh
# joins the source files into the one page that ships
cd "$(dirname "$0")" && cat src/*.html src/*.js > JunkRunner.html && cp JunkRunner.html index.html && wc -c JunkRunner.html
