#!/bin/bash
# Run every suite, two at a time. Each suite's output goes to out/<name>.txt; one line per suite is printed, then the total.
# Usage: ./runall.sh            every suite
#        ./runall.sh a b c      only these
cd "$(dirname "$0")"; mkdir -p out
ALL="v26 design brand promise story smolo mover lead skip safety voice comeback standing aya copy paths remote site test6a hud timefix levels levels2 extras follow sounds rounds standard music stage10 kept steps feedback pull goals allout wk6 wk9 test6b track7"
LIST="${*:-$ALL}"
run(){ n=$1; e=""; case $n in test6b|track7|site) e="SMOLO_PROXY=1";; esac
  env $e node $n.mjs > out/$n.txt 2>&1; p=$(grep -c '^PASS' out/$n.txt); f=$(grep -c '^FAIL' out/$n.txt)
  last=$(tail -1 out/$n.txt | cut -c1-60); case "$last" in *passed*) ;; *) f=$((f+1)); last="DID NOT FINISH: $last";; esac
  echo "$n pass=$p fail=$f  $last"; }
set -- $LIST
while [ $# -gt 0 ]; do run $1 & if [ $# -gt 1 ]; then run $2 & shift; fi; shift; wait; done | tee out/_summary.txt
awk '{split($2,a,"=");split($3,b,"=");p+=a[2];f+=b[2]} END{print "TOTAL pass=" p " fail=" f; exit f>0}' out/_summary.txt
