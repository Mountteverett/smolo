# Bring the suites to 0.25.4 (the words). Run once from /home/claude/rungtest: python3 -I upd65.py
# The first two parts are the copy chat's upd64.py and upd64b.py, which it wrote against the 0.25.2 suites. Two of its edits touched
# checks the burnout release (0.25.3) had already changed; those are redone in part 3 with the rest of the all-out set's new words.
# Each changed suite keeps its old text as name.pre65.mjs.
import re,glob,os,shutil
def keep(f):
    pre=f.replace('.mjs','.pre65.mjs')
    if not os.path.exists(pre): shutil.copyfile(f,pre)
SKIP=('pubcheck','look','figlook','mkfix','copy','figframes','meas','allout')
SUITES=sorted(f for f in glob.glob('*.mjs') if '.pre' not in f and not f.startswith(SKIP))
# ---- part 1 (the copy chat's upd64.py): the blanket changes
def sub(t):
    t=t.replace("'start,music,skip'","'start,music,how,skip'")
    t=t.replace("'skiprest,backstep,finish'","'skiprest,backstep,how,finish'")
    t=t.replace("'more,skiprest,backstep'","'more,skiprest,backstep,how'")
    t=t.replace("'skiprest,backstep'","'skiprest,backstep,how'")
    t=t.replace("backstep,skip'","backstep,how,skip'")
    t=t.replace("'slower,faster,maxdone,backstep,how,skip'","'slower,faster,maxdone,backstep,skip'")   # an all-out set that is going offers no How: it cannot be held
    t=t.replace("Coach’s pick","Rung’s pick").replace("coach’s pick","Rung’s pick").replace("The coach’s moves","Rung’s moves").replace("coach’s moves","Rung’s moves")
    t=t.replace("/coach/i.test(","/Rung’s (pick|moves)/.test(")
    t=re.sub(r"'Level (\d+)'",r"'\1 of 11'",t)
    t=t.replace("/stays at level 5/","/stays at 5\\./").replace("/down two notches to level 3/","/down two notches to 3 /")
    t=t.replace("Open your page","Open the You tab")
    t=t.replace("/not logged/","/didn’t count/")
    t=t.replace("/Here to lose weight\\. Let’s go\\./","/^Here to lose weight\\.$/").replace("'Here to feel better. Let’s go.'","'Here to feel better.'")
    t=t.replace("txt === 'Day 3 on Rung. About ' + per + ' minutes a day, 3 days in a row.'","txt === '3-day streak on Rung. About ' + per + ' minutes a day.'")
    t=t.replace("'Welcome, and thanks for using Rung'","'Thanks for trying Rung'")
    t=t.replace("Playlist:Choose$/","Music:Choose$/").replace("/^Playlist/.test(t.label)","/^Music/.test(t.label)")
    return t
for f in SUITES:
    a=open(f,encoding='utf-8').read(); b=sub(a)
    if a!=b:
        keep(f); open(f,'w',encoding='utf-8').write(b); print('updated',f)
# ---- part 2 (the copy chat's upd64b.py): the lines a blanket replace could not reach
def edit(f,pairs):
    a=open(f,encoding='utf-8').read(); b=a
    for old,new,*n in pairs:
        cnt=n[0] if n else 1
        assert b.count(old)==cnt,(f,b.count(old),old[:90])
        b=b.replace(old,new)
    keep(f); open(f,'w',encoding='utf-8').write(b); print('edited',f,len(pairs))
def resub(f,pat,rep):
    a=open(f,encoding='utf-8').read(); b,n=re.subn(pat,rep,a)
    assert n>0,(f,pat)
    keep(f); open(f,'w',encoding='utf-8').write(b); print('resub',f,n)
for f in ('music.mjs','wk9.mjs'):
    resub(f,r"(legs|body|minute) session",r"\1 workout")
resub('music.mjs',r"intensity level (\d+)",r"intensity \1")
edit('test6a.mjs',[("/Stretch sessions do not use the intensity dial/","/Stretch workouts don’t use the intensity dial/"),("/do not use equipment/","/don’t use equipment/")])
edit('hud.mjs',[("/do not use the intensity dial/","/don’t use the intensity dial/")])
edit('levels2.mjs',[("/back to level 6/","/back to 6\\./")])
edit('rounds.mjs',[("/You have finished 1 round\\. Finish here and it counts\\./","/You’ve finished 1 round\\. Finish here and it counts\\./")])
edit('kept.mjs',[("/Never miss twice\\. Finish 5 minutes today or tomorrow and all 6 days come back\\./.test(sh.text)","/Finish 5 minutes today or tomorrow and all 6 days come back\\./.test(sh.text) && !/Never miss twice/.test(sh.text)")])
edit('follow.mjs',[("'switch to your right leg'","'right leg now'",3)])
edit('stage10.mjs',[
 ("check('through the workout the climber speaks at halfway and near the end of a move; a rest says only REST', seen.some(x => /^Squat: (Halfway|Half done|Halfway there)\\.$/.test(x)) && seen.some(x => /: (Last one|One more)\\.$/.test(x)) && !seen.some(x => /^rest: /.test(x)), seen);",
  "check('through the workout the partner calls halfway in one wording, leaves the last reps to the label under the number, and never cheers (0.25.4); a rest says only REST', seen.some(x => x === 'Squat: Halfway.') && !seen.some(x => /Half done|Halfway there|Three more|Last three|One more|Nice work|Good\\. Next one|Let’s go/.test(x)) && !seen.some(x => /^rest: /.test(x)), seen);"),
 ("'switch to your right leg'","'right leg now'",2),
 ("s.toast === 'Switch to your right leg'","s.toast === 'Right leg now.'"),
 ("check('a test taken from Stats is named as a check', /^Check\\[C\\.*\\]$/.test(t.parts), t);","check('a test taken from Stats is named as a test, the one name it has everywhere (0.25.4)', /^Test\\[C\\.*\\]$/.test(t.parts), t);"),
 ("check('before the cool-down the rest opens with praise, picked from a few', ['Well done', 'Nice workout', 'Strong work', 'Good work today', 'That is the work done', 'You showed up'].includes(praise) && nextSeen >= 1, [praise, nextSeen]);",
  "check('before the cool-down the rest opens with what was done, as a count, in place of praise picked at random (0.25.4)', /^(All \\d+ (moves|rounds) done|\\d+ of \\d+ moves done)$/.test(praise) && nextSeen >= 1, [praise, nextSeen]);"),
 ("/You are past halfway\\. Finish here and what you did counts\\./","/You’re past halfway\\. Finish here and what you did counts\\./"),
 ("/does not read/.test(bad)","/didn’t work/.test(bad)"),
])
# ---- part 3: the all-out set's new words (the queue's answers for lines 3 to 13), the Music mood's new name, "Add it", the version
edit('stage10.mjs',[
 ("/All out\\. Beat your \\d+/.test(seenA.nextMax)","/All out\\. Aim past \\d+ \\S/.test(seenA.nextMax)"),
 ("/^beat your \\d+$/.test(seenA.maxU)","/^aim past \\d+$/.test(seenA.maxU)"),
 ("names the number to beat (0.25.3: \"beat your 10\", it was \"aim past 10\")","names the number to beat (\"aim past 10\"; 0.25.3 said \"beat your 10\" for one night)"),
 ("\\/ Max \\/ beat your \\d+ \\/ true$/.test(seenC.maxIdle)","\\/ Max \\/ aim past \\d+ \\/ true$/.test(seenC.maxIdle)"),
 ("/^beat your \\d+ sec$/.test(seenC.hold0) && /^past your \\d+ sec\\. Rio holds to \\d+$/.test(seenC.hold.u)","/^aim past \\d+ sec$/.test(seenC.hold0) && /^Rio holds \\d+$/.test(seenC.hold.u)"),
 ("check('Keep going adds the block there and goes straight into it'","check('Add it (0.25.4; the button said Keep going, which is now only the button that resumes a held workout) adds the block there and goes straight into it'"),
])
edit('feedback.mjs',[
 ("check('an all-out set names one number to beat at a time (0.25.3: it opened on \"all you have\" with no number): the best, then new best with the partner a little ahead, then past the partner', pike.includes('beat your best, 8') && !pike.includes('all you have') && pike.includes('new best. Rio goes to 10 [best]') && pike.includes('past Rio [best]'), pike);",
  "check('an all-out set names the marks as they come, each in a number and three words or fewer (0.25.4): the best to beat, the partner a little ahead, then past the partner', pike.includes('your best: 8') && !pike.includes('all you have') && pike.includes('Rio does 10 [best]') && pike.includes('past Rio [best]') && pike.every(x => x.replace(/ \\[best\\]$/, '').split(/\\s+/).filter(w => /[a-z]/i.test(w)).length <= 3), pike);")])
edit('music.mjs',[
 ("check('rules: four moods, calm to all out', r.moods === 'calm:Calm steady:Steady upbeat:Upbeat allout:All out', r.moods);","check('rules: four moods, calm to intense (0.25.4: the strongest was named \"All out\", which is now the set and nothing else)', r.moods === 'calm:Calm steady:Steady upbeat:Upbeat allout:Intense', r.moods);"),
 ("s.moods === 'Calm Steady Upbeat+* All out'","s.moods === 'Calm Steady Upbeat+* Intense'"),
 ("check('picking All out moves the choice","check('picking Intense moves the choice"),
 ("s.moods === 'Calm Steady Upbeat* All out+'","s.moods === 'Calm Steady Upbeat* Intense+'"),
])
edit('wk9.mjs',[("m.moods === 'Calm Steady Upbeat+ All out'","m.moods === 'Calm Steady Upbeat+ Intense'")])
edit('test6b.mjs',[("'0.25.3'","'0.25.4'",open('test6b.mjs',encoding='utf-8').read().count("'0.25.3'"))])
edit('allout.mjs',[
 ("check('the rest before an all-out set says so and names the number to beat: \"All out. Beat your best, 12\"', !!r && r.nx === 'All out. Beat your best, 12', r && r.nx);",
  "check('the rest before an all-out set says so and names the number to beat: \"All out. Your best: 12\" (the copy chat’s words since 0.25.4)', !!r && r.nx === 'All out. Your best: 12', r && r.nx);"),
 ("check('one button ends the set, and it says what it is for: \"Tap when you’re done\" (it said \"Done\")', g.acts === 'slower,faster,maxdone,backstep,skip' && g.btn === 'Tap when you’re done' && g.ring, [g.acts, g.btn, g.ring]);",
  "check('one button ends the set and names what a tap does: \"Stop the count\" (0.25.4; it said \"Done\", then \"Tap when you’re done\"). No How link while it runs: the set cannot be held', g.acts === 'slower,faster,maxdone,backstep,skip' && g.btn === 'Stop the count' && g.ring, [g.acts, g.btn, g.ring]);"),
 ("check('the count opens on the number to beat, not on \"all you have\": \"beat your best, 12\"', s.n === '1' && s.u === 'beat your best, 12' && cardGone === '' && s.fill <= 5, [s, cardGone]);",
  "check('the count opens on the number to beat, not on \"all you have\": \"your best: 12\"', s.n === '1' && s.u === 'your best: 12' && cardGone === '' && s.fill <= 5, [s, cardGone]);"),
 ("s.marks === 'set:10* best:12 top:14' && s.u === 'beat your best, 12' && !s.best && /Every rep now is extra|These are extra/.test(await said(page))",
  "s.marks === 'set:10* best:12 top:14' && s.u === 'your best: 12' && !s.best && /10 done\\. Extra from here\\./.test(await said(page)) && !/Every rep now is extra|These are extra/.test(await said(page))"),
 ("check('ten done: the first rung lights, the words still name the best, and the partner says the rest are extra'","check('ten done: the first rung lights, the words still name the best, and the partner says it once: \"10 done. Extra from here.\"'"),
 ("s.marks === 'set:10* best:12* top:14' && s.u === 'new best. Rio goes to 14' && s.best && /New best\\./.test(await said(page))","s.marks === 'set:10* best:12* top:14' && s.u === 'Rio does 14' && s.best && /New best\\./.test(await said(page))"),
 ("tie === 'new best. Rio goes to 14' && tieMarks","tie === 'Rio does 14' && tieMarks"),
 ("/Tap the button when you stop\\./.test(await said(page))","/Stopped\\? Stop the count\\./.test(await said(page))"),
 ("check('with no best yet the number to beat is the usual set: \"All out. Beat your 10\", two rungs, then \"past your 10. Rio goes to 12\"', !!r && r.nx === 'All out. Beat your 10' && first.u === 'beat your 10' && first.marks === 'set:10 top:12' && s.u === 'past your 10. Rio goes to 12' && s.marks === 'set:10* top:12' && !s.best",
  "check('with no best yet the number to aim past is the usual set: \"All out. Aim past 10\", two rungs, then \"Rio does 12\"', !!r && r.nx === 'All out. Aim past 10' && first.u === 'aim past 10' && first.marks === 'set:10 top:12' && s.u === 'Rio does 12' && s.marks === 'set:10* top:12' && !s.best"),
 ("f.btnIn && f.barIn && f.u === 'new best. Rio goes to 14'","f.btnIn && f.barIn && f.u === 'Rio does 14'"),
 ("its button is still \"I am done\", then \"How many?\"', s.card === 'ALL OUT' && s.pill === 'All out' && s.n === 'Max' && s.u === 'beat your best, 12' && s.marks === 'set:10 best:12 top:14' && s.btn === 'I am done'",
  "its button is \"Done\" (0.25.4; it was \"I am done\"), then \"How many?\"', s.card === 'ALL OUT' && s.pill === 'All out' && s.n === 'Max' && s.u === 'your best: 12' && s.marks === 'set:10 best:12 top:14' && s.btn === 'Done'"),
 ("and the same button in place of \"Stop\"', !!idle && /^beat your \\d+ sec$/.test(idle.u) && /^set:\\d+ top:\\d+$/.test(idle.marks) && !!h0 && h0.btn === 'Tap when you’re done'",
  "and its own button, \"Stop the clock\"', !!idle && /^aim past \\d+ sec$/.test(idle.u) && /^set:\\d+ top:\\d+$/.test(idle.marks) && !!h0 && h0.btn === 'Stop the clock'"),
 ("/^past your \\d+ sec\\. Rio holds to \\d+$/.test(h1.u)","/^Rio holds \\d+$/.test(h1.u)"),
 ("if (!h1 && /goes to|holds to/.test(s.u)) h1 = s;","if (!h1 && / holds \\d+$/.test(s.u)) h1 = s;"),
 ("card === 'ALL OUT' && s.btn === 'Tap when you’re done' && s.marks","card === 'ALL OUT' && s.btn === 'Stop the count' && s.marks"),
])
print('done')

# Corrected by hand after the first full run on 0.25.4 (2026-12-11), and not re-run from here:
#   stage10.mjs: the rest's text now ends with the move's cue (the check above was anchored by mistake); the self-counted all-out set's row
#     reads counted,follow,backstep,how,skip, and both checks say so in their names.
#   rounds.mjs, timefix.mjs, test6a.mjs: "the Rung’s pick" in a check's pattern and in check names is "Rung’s pick" (a slip of the blanket
#     substitution; the app never said "the Rung’s").
#   kept.mjs: the paused line is "It won’t grow or break." (it was "It will not grow or break."); the old suite is kept.pre65.mjs.
