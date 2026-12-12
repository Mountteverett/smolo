# 0.25.4 (2026-12-11): the words. Everett, 8:25 AM: "apply the copy queue".
# The copy chat writes every word since Dec 10 (claude/rung-copy-queue.md, skill rung-writing-rules). This script puts in:
#   parts 1 to 3  copy pass 1, the copy chat's own three patch scripts. They were written against 0.25.2; six of their replacements
#                 touched lines the burnout release (0.25.3) had already changed and are taken out here, and their version tags read 0.25.4.
#   part 4        the copy chat's answers for the all-out set's 14 lines, the six lines above redone on the 0.25.3 source, and the
#                 three changes its page lists that its files did not hold (the Music mood's name, "Add it", "your program").
# The build chat picked no words in this file. Where a line had to be fitted to a case the queue does not name, it says so.
import sys
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()
R=s.rep

# ======================= part 1, from the copy chat (its fix64.py): terms, plain phrasing, the partner's lines, the line before the cool-down, the plans sheet =======================
# 0.25.4: the words pass. Applies the writing rules (skill rung-writing-rules) to the app's own text.
# One name per thing, marks in place of cheers, a one-line cue before a move and nothing to read during it, the full words behind How.

# ---- version, page description
# (taken out: the burnout release had changed this line; see part 4)
R("each rung is a short session with animated","each rung is a short workout with animated")
R("a last dial records how the session felt","a last dial records how the workout felt")

# ---- one name per thing: a workout is a workout
R('aria-label="Workout session"','aria-label="Workout"')
R('aria-label="Leave this session"','aria-label="Leave this workout"')
R("'A stretch session has neither. They come back with Strength.'","'A stretch workout has neither. They come back with Strength.'")
R("'a '+plan.mins+'-minute session'","'a '+plan.mins+'-minute workout'")
R("+what+' session','default'","+what+' workout','default'")
R("'Stretch sessions do not use equipment.':'Stretch sessions do not use the intensity dial.'","'Stretch workouts don’t use equipment.':'Stretch workouts don’t use the intensity dial.'")
# the same screen is "Music" everywhere it is offered
R('<b>Playlist</b>','<b>Music</b>')
# the You tab is a tab
R("'Shown on the You page. Tap to take it off'","'Shown on the You tab. Tap to take it off'")
R("'Tap to show it on the You page'","'Tap to show it on the You tab'")
R("'. Open your page'","'. Open the You tab'")
# a max-effort measurement is a test (it was "check" in a workout and "test" in setup and Stats)
R("'<p class=\"eyebrow\">Check</p>","'<p class=\"eyebrow\">Test</p>")
R('<p class="eyebrow vh">Check, move ','<p class="eyebrow vh">Test, move ',2)
R("skipRow('Skip the check')","skipRow('Skip the test')",2)
R("skipRow(st.max?'Skip':'Skip the check')","skipRow(st.max?'Skip':'Skip the test')")
R("(SS.r&&SS.r.check?'Check':'Move '","(SS.r&&SS.r.check?'Test':'Move '")
# (taken out: the burnout release had changed this line; see part 4)
R("'a check: one all-out effort'","'a test: one all-out effort'")
R("'Hips and core':'Hip and core'};","'Hips and core':'Hip and core','Check':'Test'};")
# "level" is the person's level; the intensity dial has numbers
R("text:function(i){return 'Level '+(i+1);}","text:function(i){return (i+1)+' of '+LEVELS.length;}")
R("'intensity level '+(li+1)","'intensity '+(li+1)")
R("return 'You have outgrown these moves. '+listAreas(a)+' '+(a.length>1?'step':'steps')+' up a level, and intensity goes back to level 6.';","return 'You’ve outgrown these moves. '+listAreas(a)+' '+(a.length>1?'step':'steps')+' up a level, and intensity goes back to 6.';")
R("return 'Intensity stays at level '+(now+1)+'.';","return 'Intensity stays at '+(now+1)+'.';")
R("return 'Intensity is already at level '+(now+1)+', the '","return 'Intensity is already at '+(now+1)+', the '")
R("' to level '+(to+1)+' for your next rung.'","' to '+(to+1)+' for your next rung.'")
# the app's own pick is Rung's pick: "Coach" is a planned plan with a person in it, and no coach picks these
R("['auto','Coach’s pick']","['auto','Rung’s pick']")
R("return 'min, coach’s pick';","return 'min, Rung’s pick';")
R("Coach’s pick follows the ladder.","Rung’s pick follows the ladder.")
R("note='Coach’s pick for '","note='Rung’s pick for '")
R("note='Coach’s pick. Turn Time up to add rounds.';","note='Rung’s pick. Turn Time up to add rounds.';")
R("note='The coach’s moves, '","note='Rung’s moves, '")
R("Back to the coach’s pick</button>","Back to Rung’s pick</button>")
R("Use the coach’s pick</button>","Use Rung’s pick</button>")
# a streak counts days the plan was kept, rest days included, so it is never "days in a row"
R("lines.push(S.streak+' days in a row.');","lines.push(S.streak+'-day streak.');")
R("share='Day '+S.streak+' on Rung. '+(per?'About '+(per===1?'a minute':per+' minutes')+' a day, ':'')+S.streak+' days in a row.';","share=S.streak+'-day streak on Rung.'+(per?' About '+(per===1?'a minute':per+' minutes')+' a day.':'');")
R("'Progress is saved on this device.'","'Progress is saved on this phone.'")

# ---- said the way a person would say it
R("'. It will not grow or break.'","'. It won’t grow or break.'")
R("'That code does not read. Paste all of it, starting with RUNG1.'","'That code didn’t work. Paste all of it, starting with RUNG1.'")
R('data-a="counted">I am done</button>','data-a="counted">Done</button>',2)
R("It cannot be undone.","It can’t be undone.")
R("While it is paused your streak does not grow and cannot break.","While it’s paused, your streak doesn’t grow and can’t break.")
R("It is what ranks you in the weekly league.","It ranks you in the weekly league.")
R("'You have finished '+bank","'You’ve finished '+bank")
R("'You are past halfway. Finish here and what you did counts.'","'You’re past halfway. Finish here and what you did counts.'")
R("It is used only to improve Rung.","It’s used only to improve Rung.")
R("That is one rep.","That’s one rep.")
R("Do not lean back.","Don’t lean back.",2)
R("Do not stand all the way.","Don’t stand all the way.")
# what happened, then what to do
R("toast(fav?'That workout was not logged. Finish at least half the moves to count it.':(circ?'That rung was not logged. Finish at least half of one round to count it.':'That rung was not logged. Finish at least half the moves to count it.'));",
  "toast(fav?'That workout didn’t count. Finish at least half the moves next time.':(circ?'That rung didn’t count. Finish at least half of one round next time.':'That rung didn’t count. Finish at least half the moves next time.'));")

# ---- no generic welcome: the first screens say what Rung is and ask for the first choice
R("<h2 class=\"h1\">Welcome to Rung</h2>'+\n    '<p class=\"sub\">One short workout a day. Each one is a rung on the ladder.</p>'","<h2 class=\"h1\">One short workout a day</h2>'+\n    '<p class=\"sub\">Each one is a rung on the ladder.</p>'")
R("Welcome, and thanks for using Rung","Thanks for trying Rung")

# ---- a missed day gets the fact and the next step, with no slogan
R("'<p class=\"sub\">Never miss twice. Finish '+COMEBACK_MIN","'<p class=\"sub\">Finish '+COMEBACK_MIN")
R("note='Your '+r.back+'-day streak is back. That is how it is done: never miss twice.';","note='Your '+r.back+'-day streak is back.';")

# ---- the plans say what is true today: the comeback and the streak saves are free for everyone since 0.23.0
R("<li>Daily streak, with a save for one missed day</li>","<li>The streak, with streak saves and a comeback after a missed day</li>")
R("<li>Streak repair: bring back a streak you lost <em>Live now</em></li>","")
R("body part, equipment and stretch sessions <em>Live now</em>","body part, equipment and stretch workouts <em>Live now</em>")

# ---- the partner calls marks. One wording for each mark; no rotating cheers.
R("""/* Things the climber says during a workout. Short on purpose: they are read at a glance, mid-move. */
const CHEER={start:['Let’s go.','Here we go.','One move at a time.'],half:['Halfway.','Half done.','Halfway there.'],three:['Three more.','Last three.'],last:['Last one.','One more.'],
  ten:['Ten seconds.','Ten more seconds.'],rest:['Breathe.','Shake it out.','Good. Next one.','Nice work.','Slow your breath.'],lastmove:['Last move.','One move left.'],
  round:['Same again.','You know these now.'],lastround:['Last round.','One round left.'],cool:['Now slow down.','Ease off. You earned it.'],check:['Give it everything.','All you have.'],
  goal:{strong:['This is how you get stronger.','Strength is built right here.'],lean:['Every round counts.','This is the work that does it.'],
    feel:['Tomorrow feels better for this.','Energy starts here.'],habit:['Showing up is the win.','Another day, another rung.']}};""",
"""/* Things the partner says during a workout. Short on purpose: they are read at a glance, mid-move. Since 0.25.4 each one is a mark
   (halfway, last move, last round), a recovery cue at rest, or the person's own reason, and a mark has one wording, so it is recognized
   and not read. Cheers that any app could say ("Nice work", "Every round counts") are gone. */
const CHEER={half:['Halfway.'],last:['Last one.'],ten:['10 seconds.'],rest:['Breathe.','Shake it out.','Slow your breath.'],lastmove:['Last move.'],
  round:['Same moves again.'],lastround:['Last round.'],cool:['Now slow down.'],check:['All you have.']};""")
R("  const n=SS.steps.length,nx=SS.steps[SS.i],g=CHEER.goal[S.goal];","  const n=SS.steps.length,nx=SS.steps[SS.i];")
R("  if(g&&SS.rests%3===2){return g[Math.floor(SS.rests/3)%g.length];}\n","")
# the start: the person's reason, or what the workout holds. The card already says LET'S BEGIN.
R("  say(goalNow()?'Here to '+goalNow()[3]+'. Let’s go.':cheer('start'),3400);","  say(goalNow()?'Here to '+goalNow()[3]+'.':startLine(),3400);")
R("/* Back (0.25.0): for when a move was missed or the pace got away.",
  "function startLine(){const m=SS.steps.filter(function(x){return !x.part;}).length;return Math.round(SS.plan.mins)+' min, '+m+(m===1?' move.':' moves.');}\n/* Back (0.25.0): for when a move was missed or the pace got away.")
# the label under the number already counts the last reps down ("3 to go", "last one"); the bubble no longer says it a second way
R("else if(left===1&&p.n>=4){say(cheer('last'),1800);}else if(left===3&&p.n>=8){say(cheer('three'),1800);}else if(done===Math.ceil(p.n/2)&&p.n>=6){say(cheer('half'),1800);}",
  "else if(left===1&&p.n>=4&&(p.per||p.n)<6){say(cheer('last'),1800);}else if(done===Math.ceil(p.n/2)&&p.n>=6){say(cheer('half'),1800);}")
R("if(p.open){if(done===p.goal){say('That is '+p.goal+'. Every rep now is extra.',2200);}}","if(p.open){if(done===p.goal){say(p.goal+' done. Extra from here.',2600);}}")
R("    if(c===p.goal+1&&!p.saidSet){p.saidSet=true;say('That was your set. These are extra.',2600);}\n","")
R("if(SS.count===st.amt+1&&!st.saidSet){st.saidSet=true;say('That was your set. This is extra.',2600);}","if(SS.count===st.amt+1&&!st.saidSet){st.saidSet=true;say(st.amt+' sec done. Extra from here.',2600);}")
# before the cool-down: what was done, as a count, in place of praise picked at random
R("const PRAISE=['Well done','Nice workout','Strong work','Good work today','That is the work done','You showed up'];",
"""/* The line over REST before the cool-down (0.25.4): what was just done, as a count. It took the place of praise picked at random. */
function workDone(){
  const main=SS.steps.filter(function(x){return !x.part;}),did=main.filter(function(x){return x.done;}).length,all=did===main.length,R=SS.plan.rounds;
  if(!did){return '';}
  return all?(R>1?'All '+R+' rounds done':'All '+did+' moves done'):did+' of '+main.length+' moves done';
}""")
R("(SS.praise||(SS.praise=PRAISE[Math.floor(Math.random()*PRAISE.length)]))","workDone()")


# ======================= part 2, from the copy chat (its fix64b.py): one cue per move, the How link and sheet, the cue in the rest, no paragraph while a move is going =======================
# 0.25.4, part 2: a one-line cue for every move, the full words behind How, and nothing to read while a move is going.

# ---- the full words (How): cue the effect of the movement where the move has one, and say "slowly" in place of "with control"
R("Squeeze your glutes and lift your hips until knees, hips and shoulders line up.","Drive your heels down and lift your hips until knees, hips and shoulders line up.")
R("Squeeze your glutes and brace your abs so your hips neither sag nor pike.","Hold one straight line from heels to head. Hips don’t sag or pike.")
R("back flat, then squeeze your glutes to stand.","back flat, then push your hips forward to stand.")
R("back flat. Squeeze your glutes to stand.","back flat. Push your hips forward to stand.",2)
R("hold one second, lower with control.","hold one second, lower slowly.")
R("elbows close to your sides. Lower with control.","elbows close to your sides. Lower slowly.")
R("Lower with control and keep your torso still.","Lower slowly and keep your torso still.")
R("Reach forward with control.","Reach forward slowly.")

# ---- one cue for each move, six words at most: what a glance before the move can take in. Where the move has one, it names the
# effect of the movement (the floor, the wall, the bar), not a muscle.
TIPS={
 'march':'Step over low hurdles.','jacks':'Land soft and quiet.','climbers':'Like running in place.','highknees':'Run tall, land light.',
 'burpee':'Hold a pace you can keep.','jumpsquat':'Land soft, sink straight in.',
 'squat':'Sit back to a chair.','lunge':'Step back, drop straight down.','bridge':'Drive your heels into the floor.','wallsit':'Press your back into the wall.',
 'hinge':'Shut a door with your hips.','sgbridge':'Drive one heel into the floor.','bulgarian':'Drop straight down, like an elevator.',
 'bulgslow':'Three seconds down, then drive up.',
 'incline':'Chest to the edge, press away.','kneepush':'Chest between your hands.','pushup':'Push the floor away.',
 'closeinc':'Elbows brush your ribs.','closeknee':'Elbows tight to your sides.','closepush':'Elbows tight to your sides.',
 'decline':'Lower your chest between your hands.','declineslow':'Three seconds down, press up fast.','pike':'Head toward the floor, press up.','pikeslow':'Three seconds down, press back up.',
 'plank':'One straight line, heels to head.','deadbug':'Press your back into the floor.','birddog':'Reach for opposite walls.','superman':'Reach long, lift an inch.',
 'taps':'Balance a cup on your back.','legraise':'Lower slowly, back stays down.','hollow':'Press your back into the floor.','ysup':'Lift your arms in a Y.',
 'goblet':'Sit down between your knees.','dblunge':'Step back, drop straight down.','dbrdl':'Slide the weights down your thighs.','dbrow':'Pull the weights to your ribs.',
 'dbpress':'Press the weights to the ceiling.','dbohp':'Press the weights straight up.','latraise':'Lift out to shoulder height.','dbcurl':'Curl up, lower all the way.',
 'dbbug':'Press your back into the floor.','dbtri':'Push the weights straight back.',
 'bbsquat':'Push the floor away to stand.','deadlift':'Push the floor away.','bbrdl':'Slide the bar down your thighs.','bbrow':'Pull the bar to your ribs.',
 'bbpress':'Press the bar to the ceiling.','bbohp':'Press the bar straight up.','bbcurl':'Curl up without swinging.','bbbridge':'Drive your heels into the floor.',
 'bench':'Bar to mid-chest, then press.','legpress':'Press the plate away, knees soft.','latpull':'Pull the bar to your chest.','cablerow':'Pull the handle to your belly.',
 'pullup':'Chin over the bar.','hangknee':'Knees up, no swinging.',
 'fold':'Let your head hang heavy.','quadst':'Heel to glute, knees together.','calfst':'Press your back heel down.','hipfl':'Tuck your tailbone, hips forward.',
 'kneehug':'Hug both knees in.','seatfold':'Reach toward your feet.','deepsquat':'Sink low, heels down.','chestopen':'Hands back, lift your chest.',
 'sidebend':'Reach up and over.','crossarm':'Hug your arm across.','child':'Sit back, arms long.','catcow':'In: belly drops. Out: back rounds.',
 'cobra':'Press your chest up, hips down.','downdog':'Push the floor away, hips high.',
 'hesq2':'Sit straight down, stand tall.','hesq15':'Down, half up, down, stand.','hesq1':'Sit straight down, stand tall.','hesqh':'Bottom half only.','hesq1h':'Bottom half only.',
 'hesqpl':'Stay low, small pulses.','hesqp':'Hold the bottom two counts.','hesqph':'Bottom half, pause each rep.',
 'slunge2':'Back knee toward the floor.','slunge':'Back knee toward the floor.','flunge':'Step forward, push back to standing.',
 'calfr':'Reach your head to the ceiling.','calfp':'Stay high, heels never touch down.','wscalf':'Lift both heels, keep sitting.','wshold':'Heels up and hold.',
 'stagsq':'One staggered, one regular. Keep trading.','stag':'Weight on the front leg.',
 'bulg1':'Drop straight down, like an elevator.','bulgp':'Hold the bottom two counts.','bulgpl':'Stay low, small lifts.',
}
import json
for k,v in TIPS.items():
    assert len(v.split())<=6, (k,v)
js='/* One cue for each move (0.25.4), six words at most. It shows before the move and in the rest that leads to it; the full words are behind How. */\nconst TIPS='+json.dumps(TIPS,ensure_ascii=False,separators=(',',':'))+';\nfor(const k in TIPS){if(MOVES[k]){MOVES[k].tip=TIPS[k];}}\n'
R("then drive up. Finish one leg, then switch.'}});","then drive up. Finish one leg, then switch.'}});\n"+js)
R("window.RungCore={LADDER:LADDER,","window.RungCore={MOVES:MOVES,LADDER:LADDER,")

# ---- the move screen: the cue before the move, the set's own instruction on a max set or a test
# (taken out: the burnout release had changed this line; see part 4)
# (taken out: the burnout release had changed this line; see part 4)
R("<p class=\"cue\">As many clean reps as you can in one set. Stop when your form breaks. '+mv.cue+'</p>';","<p class=\"cue\">One set, as many clean reps as you can. Stop when your form breaks.</p>';")
R("<p class=\"cue\">Hold as long as you can with good form, then stop the clock. '+mv.cue+'</p>';","<p class=\"cue\">Hold until your form goes, then stop the clock.</p>';")

# ---- the rest that leads to a move shows that move's cue under its name and amount
R("<p class=\"rt-amt\">'+nx[1]+'</p></div>':'')+'</div>';","<p class=\"rt-amt\">'+nx[1]+'</p>'+(nx[2]?'<p class=\"rt-tip\">'+nx[2]+'</p>':'')+'</div>':'')+'</div>';")
R("[nx.mv.name,label]);","[nx.mv.name,label,nx.mv.tip]);",2)
R("<span>seconds to change over</span></div><div class=\"meter\" id=\"bar\"><i></i></div>':","<span>seconds to change over</span></div><div class=\"meter\" id=\"bar\"><i></i></div><p class=\"cue\">'+(nx.mv.tip||'')+'</p>':")

# ---- How: one small link. It holds the workout and opens the full words with the figure.
R("function skipRow(label){return '<div class=\"linkrow\">'+(musicFirst()?'<button class=\"link\" data-a=\"music\">Music</button>':'')+(canBack()?'<button class=\"link\" data-a=\"backstep\">Back</button>':'')+'<button class=\"link\" data-a=\"skip\">'+label+'</button></div>';}",
"""/* How (0.25.4): the full words for a move sit behind one small link, so a move that is going shows its figure, its name and its number.
   Opening it holds the workout. "Keep going" lets it go again; closing the sheet any other way leaves it held, for getting into position,
   and a tap resumes it. A max set, a max hold and a test are never held, so once one is running the link is not offered. */
function howLink(){
  if(!SS){return '';}
  const st=SS.steps[Math.min(SS.i,SS.steps.length-1)];
  if(SS.phase==='move'&&SS.sub!=='idle'&&(st.kind==='test'||st.max)){return '';}
  return '<button class="link" data-a="how">How</button>';
}
function openHow(){
  if(!SS||!$('scrim').hidden||(SS.phase!=='move'&&SS.phase!=='rest')){return;}
  const st=SS.steps[Math.min(SS.i,SS.steps.length-1)],mv=st.mv,held=pauseSession('how');
  track('how_opened',Object.assign(workoutProps(),{move:st.id,phase:SS.phase,move_index:Math.min(SS.i,SS.steps.length-1)+1,held:held}));
  openSheet('<div class="mvstage" id="hStage"></div><h2 class="h1">'+mv.name+'</h2><p class="cue">'+mv.cue+'</p>'+
    '<button class="btn primary wide" data-a="x" style="margin-top:14px">Keep going</button>','how',function(el){
    if(sheetStop){sheetStop();}
    sheetStop=runFig(el.querySelector('#hStage'),mv.fig,mv.name+' demonstration',st.g,{mood:moodNow(),flip:function(){return st.side==='R';}});
    el.addEventListener('click',function(e){
      if(!e.target.closest('[data-a="x"]')){return;}
      closeSheet();
      if(held){resumeSession();}
    });
  });
}
function skipRow(label){return '<div class="linkrow">'+(musicFirst()?'<button class="link" data-a="music">Music</button>':'')+(canBack()?'<button class="link" data-a="backstep">Back</button>':'')+howLink()+'<button class="link" data-a="skip">'+label+'</button></div>';}""")
R("    const fin=(canBack()?'<button class=\"link\" data-a=\"backstep\">Back</button>':'')+(isCheckpoint()?'<button class=\"link\" data-a=\"finish\">Finish here</button>':'');",
  "    const fin=(canBack()?'<button class=\"link\" data-a=\"backstep\">Back</button>':'')+howLink()+(isCheckpoint()?'<button class=\"link\" data-a=\"finish\">Finish here</button>':'');")
R("  else if(a==='music'){openMusic('workout');}","  else if(a==='music'){openMusic('workout');}\n  else if(a==='how'){openHow();}")

# ---- styles
css="""/* 0.25.4: once a move is going its words leave the screen, at any height: a glance takes in the figure, the name and the number */
.s-body.running .cue{display:none}
.rt-tip{margin-top:8px;font:600 18px/1.3 var(--body);color:var(--ink)}
"""
i=s.s.rfind('</style>')
s.s=s.s[:i]+css+s.s[i:]


# ======================= part 3, from the copy chat (its fix64c.py): the labels read during a set =======================
# 0.25.4, part 3: what is read while a move is going is a number and at most three words.
# a max set: the mark to beat, in the same words the set opened with ("your best: 12"), then the partner's mark, then "past Rio"
# (taken out: the burnout release had changed this line; see part 4)
# (taken out: the burnout release had changed this line; see part 4)
# the last reps: the count alone. The side in hand is already the filled pill.
R("unit=(togo===1?'last one':togo+' to go')+(p.per?(k<p.per?', left ':', right ')+sn:'');","unit=togo===1?'last one':togo+' to go';")
# the switch, in three words, the same in the label and in the call
R("(p.wait?'switch to your right '+sn:","(p.wait?'right '+sn+' now':")
R("toast('Switch to your right '+sideNoun(SS.steps[SS.i].mv));","toast('Right '+sideNoun(SS.steps[SS.i].mv)+' now.');")
R("toast('Switch to your right '+sn);","toast('Right '+sn+' now.');")
R('"march":"Step over low hurdles."','"march":"Knees up to hip height."')
R("Object.assign(window.RungCore,{amtText:amtText,said:function(){return SAID;}});","Object.assign(window.RungCore,{amtText:amtText,CHEER:CHEER,said:function(){return SAID;}});")


# ======================= part 4: the queue's answers for the all-out set, on the 0.25.3 source =======================
R("const APP_VERSION='0.25.3';","const APP_VERSION='0.25.4';")
# lines 3 to 6: the number to beat. "your best: 12", or "aim past 10" with no best yet; the rest before the set says it with a capital
R("return best>st.amt?'beat your best, '+(reps?best:fmtHold(best)):'beat your '+(reps?st.amt:fmtHold(st.amt));}",
  "return best>st.amt?'your best: '+(reps?best:fmtHold(best)):'aim past '+(reps?st.amt:fmtHold(st.amt));}")
R("label=nx.kind==='test'?'check':(nx.max?'All out. '+maxUnit(nx).replace(/^b/,'B'):amtText(nx))",
  "label=nx.kind==='test'?'test':(nx.max?'All out. '+maxUnit(nx).replace(/^[a-z]/,function(c){return c.toUpperCase();}):amtText(nx))")
# lines 7 to 9: after the mark falls, the partner's mark in three words, then "past Rio". The yellow block and "New best." carry the best.
R("if(c>top){unit=c<=T?(best?'new best. ':'past your '+p.goal+'. ')+who+' goes to '+T:'past '+who;}",
  "if(c>top){unit=c<=T?who+' does '+T:'past '+who;}")
R("u=SS.count<=top?maxUnit(st):(SS.count<T?(best?'new best. ':'past your '+fmtHold(st.amt)+'. ')+who+' holds to '+T:'past '+who);",
  "u=SS.count<=top?maxUnit(st):(SS.count<T?who+' holds '+T:'past '+who);")
# line 10: the button names what a tap does
R("""<i class="ring" aria-hidden="true"></i>Tap when you’re done</button>';}""",
  """<i class="ring" aria-hidden="true"></i>'+(a==='stophold'?'Stop the clock':'Stop the count')+'</button>';}""")
# line 11: for someone who has stopped and is watching. The queue gives the counted set's line; the hold's takes "clock" the way the
# queue's own button does.
R("say('Tap the button when you stop.',3200);}   /* for someone","say('Stopped? Stop the count.',3200);}   /* for someone")
R("st.saidTap=true;say('Tap the button when you stop.',3200);}","st.saidTap=true;say('Stopped? Stop the clock.',3200);}")
# lines 12 and 13: the line before the count starts. It stands alone now: the move's own cue is in the rest before, and How holds the
# full words. Counting your own reps there is no count to stop, so that case shows the line's first sentence only.
R("""'<p class="cue">'+(st.max?'Your last set of these. As many clean reps as you can. ':'')+mv.cue+'</p>';""",
  """'<p class="cue">'+(st.max?(S.follow?'As many clean reps as you can. Then stop the count.':'As many clean reps as you can.'):(mv.tip||''))+'</p>';""")
R("""'<p class="cue">'+(st.max?'Your last hold. Stay until your form goes, then tap. ':'')+mv.cue+'</p>'+thenMarkup(SS.i);""",
  """'<p class="cue">'+(st.max?'Hold until your form goes. Then stop the clock.':(mv.tip||''))+'</p>'+thenMarkup(SS.i);""")
# one thing per name: "All out" is the set, so the Music screen's strongest mood is "Intense" (its chip, its label and its reason line
# all read this one name)
R("['allout','All out']","['allout','Intense']")
# two lines the queue lists that the copy chat's files did not hold
R('data-a="add">Keep going</button>','data-a="add">Add it</button>')
R("A certified coach builds and adjusts your plan <em>","A certified coach builds and adjusts your program <em>")
s.save()
