#!/bin/bash
# A/B study, second pass (bots fixed: press Save after a pick, pins fresh per step, a second try at the first idea)
cd /c/Dev/rjukan-v3-3d
AB_DIR=raw/ab/A-build node qa-fixes/serve.mjs 5392 > raw/ab/serveA.log 2>&1 &
node qa-fixes/serve.mjs 5391 > raw/ab/serveB.log 2>&1 &
sleep 2
URL0=http://127.0.0.1:5392/ OUT=raw/ab/A2 node tools/persona-batch.mjs "guesser:1,careful:1,explorer:1" 5 3 1
URL0=http://127.0.0.1:5391/ OUT=raw/ab/B2 node tools/persona-batch.mjs "guesser:1,careful:1,explorer:1" 5 3 1
for s in p2.pipes p3.bench p4.build; do URL0=http://127.0.0.1:5391/ START=$s OUT=raw/ab/B2-$s node tools/persona-batch.mjs "guesser:1" 4 1 1 & done
wait
URL0=http://127.0.0.1:5391/ START=end.quiz OUT=raw/ab/B2-end.quiz node tools/persona-batch.mjs "guesser:1,careful:1" 4 2 1
echo ALL-DONE
