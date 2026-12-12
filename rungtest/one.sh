#!/bin/bash
# run one suite; print its counts and where it stopped or what failed first
cd /home/claude/rungtest; n=$1; node $n.mjs > out17/$n.txt 2>&1
p=$(grep -c '^PASS' out17/$n.txt); f=$(grep -c '^FAIL' out17/$n.txt)
echo "== $n pass=$p fail=$f | $(tail -1 out17/$n.txt | cut -c1-40) | $(grep -m1 'waiting for locator' out17/$n.txt | cut -c8-110) @ $(grep -o "$n.mjs:[0-9]*" out17/$n.txt | head -1)"
grep -m${2:-2} '^FAIL' out17/$n.txt | cut -c1-200
