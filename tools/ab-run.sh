#!/bin/bash
# A/B study 2026-12-08: A = the deployed preview build (raw/ab/A-build), B = the new local build. Then B only, bots started at later steps.
cd /c/Dev/rjukan-v3-3d
AB_DIR=raw/ab/A-build node qa-fixes/serve.mjs 5392 > raw/ab/serveA.log 2>&1 &
node qa-fixes/serve.mjs 5391 > raw/ab/serveB.log 2>&1 &
sleep 2
URL0=http://127.0.0.1:5392/ OUT=raw/ab/A node tools/persona-batch.mjs "careful:1,guesser:1,explorer:1" 5 3 1
URL0=http://127.0.0.1:5391/ OUT=raw/ab/B node tools/persona-batch.mjs "careful:1,guesser:1,explorer:1" 5 3 1
for s in p1.sort p2.pipes p3.bench p4.build end.quiz; do
  URL0=http://127.0.0.1:5391/ START=$s OUT=raw/ab/B-$s node tools/persona-batch.mjs "guesser:1,explorer:1" 4 3 1
done
echo ALL-DONE
