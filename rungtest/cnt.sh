#!/bin/bash
cd /home/claude/rungtest; n=$1; node $n.mjs > out17/$n.txt 2>&1
echo "$n: $(grep -c '^PASS' out17/$n.txt) pass, $(grep -c '^FAIL' out17/$n.txt) fail, $(grep -c '^SKIP' out17/$n.txt) skip | $(grep -o "$n.mjs:[0-9]*" out17/$n.txt | head -1)"
