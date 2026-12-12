#!/bin/bash
# run every suite; write each one's output to out17/<name>.txt and print one line per suite
cd /home/claude/rungtest
run(){ n=$1; shift; "$@" node $n.mjs > out17/$n.txt 2>&1; p=$(grep -c '^PASS' out17/$n.txt); f=$(grep -c '^FAIL' out17/$n.txt); echo "$n pass=$p fail=$f $(tail -1 out17/$n.txt | cut -c1-90)"; }
for n in test6a hud timefix levels; do run $n env & done; wait
for n in levels2 extras buddy follow; do run $n env & done; wait
for n in sounds rounds standard music; do run $n env & done; wait
for n in stage10 wk6 wk9; do run $n env & done; wait
# since 0.22.0: the design rules as tests (rung-design-rules, checks A). It walks every screen twice, so it runs alone.
run design env
# since 0.23.0: the kept-plan streak
run kept env
# since 0.24.0: step-ups
run steps env
# since 0.25.0: what an advanced user asked for (Back, rest hands over to the next move, music screen, the push)
run feedback env
# since 0.25.2: pop-ups pull down and away; more goals, any number of them; the length step as timekeepers
for n in pull goals; do run $n env & done; wait
# since 0.25.3: the all-out set (what to beat, the marks, the button that beats) and the jumping jack
run allout env
# since 0.25.4: the writing rules as tests (rung-writing-rules, checks A). It rides the design walk and plays three workouts, so it runs alone.
run copy env
if [ "$1" = "all" ]; then for n in test6b track7; do run $n env RUNG_PROXY=1 & done; wait; fi
