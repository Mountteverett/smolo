# clean cut, step 2c: the old Today tile; the four logo colors; the tests offer that sat on the reward; the plans sheet, Plus and Coach; the beating ring.
import re
from cut import Src
s=Src()
def need(cond,msg):
    if not cond: s.bad.append(msg)
# ---------- the old Today tile ----------
s.rep('    <button class="tcard" id="todayCard" hidden><span class="tc-fig" id="tcFig"></span><span class="tc-cap" id="tcCap"></span><span class="tc-pips" id="tcPips" aria-hidden="true"></span></button>\n','')
s.rep("  /* The climber's face: glad once today is done, a bead of sweat while a streak is still waiting on today. */\n","")
s.rep("let TC=null,TCM=null,TCI=0;\n","")
s.del_stmt("const GP={pos:0")
s.rep("function todayCardStop(){if(TC){TC();TC=null;}}\n","")
s.del_between("/* The tile on Today is the next workout, shown:","function fitConsole(){")
s.del_fn('gymHurry',comment=False)
s.rep("const open=!c||dialsOpen(),card=$('todayCard'),wb=$('weekBtn'),done=doneToday();","const open=!c||dialsOpen(),wb=$('weekBtn'),done=doneToday();")
s.rep("$('tuneHide').hidden=!open||!c;card.hidden=true;","$('tuneHide').hidden=!open||!c;")
s.rep("  const box=$('pileBox');box.hidden=false;box.classList.toggle('under',open);\n  todayCardStop();\n","  $('pileBox').classList.toggle('under',open);\n")
s.rep("/* every few seconds the tile moves on to the workout's next move */\n/* 0.26.0: the tile is gone (Today shows the pile), so nothing is repainted on a timer */\n","")
s.rep("if(t==='today'){rollGym();}","")
s.rep("  todayCardStop();favCardStop();","  favCardStop();")
s.rep("  $('todayCard').addEventListener('click',gymHurry);\n","")
s.rep("window.addEventListener('resize',function(){fitGym();fitConsole();});","window.addEventListener('resize',fitConsole);")
print('tile css:',s.del_css(r'\.tcard\b|\.tc-(?:fig|cap|pips)\b|#todayCard\b'))
# ---------- the four logo colors ----------
for theme in (1,2,3):
    pass
n=len(re.findall(r'--lg1:#[0-9A-Fa-f]{6};--lg2:#[0-9A-Fa-f]{6};--lg3:#[0-9A-Fa-f]{6};--lg4:#[0-9A-Fa-f]{6};--lg5:#[0-9A-Fa-f]{6};',s.s)); need(n==3,'lg token sets: %d'%n)
s.s=re.sub(r'--lg1:#[0-9A-Fa-f]{6};--lg2:#[0-9A-Fa-f]{6};--lg3:#[0-9A-Fa-f]{6};--lg4:#[0-9A-Fa-f]{6};--lg5:#[0-9A-Fa-f]{6};','',s.s)
print('lettering css:',s.del_css(r'^\s*\.lg[1-5]$|\.lgc\b|\.lm0\b'))
# the streak's flame and its marks reached: ink and stone, as everything that is not yours to do now
s.rep(".sw-flame.lit .fl0{fill:var(--lg2)}.sw-flame.lit .fl1{fill:var(--lg3);animation-duration:1.3s;animation-delay:-.4s}.sw-flame.lit .fl2{fill:var(--lg4);animation-duration:1.1s;animation-delay:-.7s}.sw-flame.lit .fl3{fill:var(--lg5);animation-duration:.9s;animation-delay:-.2s}",
      ".sw-flame.lit .fl0{fill:var(--ink)}.sw-flame.lit .fl1{fill:var(--mute);animation-duration:1.3s;animation-delay:-.4s}.sw-flame.lit .fl2{fill:var(--rail);animation-duration:1.1s;animation-delay:-.7s}.sw-flame.lit .fl3{fill:var(--bg);animation-duration:.9s;animation-delay:-.2s}")
s.rep(".sw-flame .sp{fill:var(--lg5);opacity:0;animation:swspark 2.6s ease-out infinite}",".sw-flame .sp{fill:var(--ink);opacity:0;animation:swspark 2.6s ease-out infinite}")
s.rep(".sw-flame .sp1{fill:var(--lg2);animation-delay:.5s}.sw-flame .sp2{fill:var(--lg4);animation-delay:1.1s}.sw-flame .sp3{fill:var(--lg3);animation-delay:1.6s}.sw-flame .sp4{animation-delay:2.1s}",
      ".sw-flame .sp1{animation-delay:.5s}.sw-flame .sp2{animation-delay:1.1s}.sw-flame .sp3{animation-delay:1.6s}.sw-flame .sp4{animation-delay:2.1s}")
s.rep(".sw-flame .ember{fill:var(--lg5);animation:swember 1.8s ease-in-out infinite;transform-origin:12px 16.6px}",".sw-flame .ember{fill:var(--mute);animation:swember 1.8s ease-in-out infinite;transform-origin:12px 16.6px}")
s.rep(".sw-mss span.on{color:#15171C}\n.sw-mss span.c0{background:var(--lg2)}.sw-mss span.c1{background:var(--lg3);color:#fff}.sw-mss span.c2{background:var(--lg4)}.sw-mss span.c3{background:var(--lg5)}",
      ".sw-mss span.on{background:var(--ink);color:var(--bg)}")
s.rep("'<span class=\"'+(n>=g?'on c'+(i%4):(g===goal?'next':''))+'\">'+g+'</span>'","'<span class=\"'+(n>=g?'on':(g===goal?'next':''))+'\">'+g+'</span>'")
s.rep("STREAK_GOALS.slice(0,6).map(function(g,i){return","STREAK_GOALS.slice(0,6).map(function(g){return")
s.rep("/* ---- the streak, as a place: the flame in the logo's four colors, the week, how far the next mark is, and what is at stake today ---- */","/* ---- the streak, as a place: the flame, the week, how far the next mark is, and what is at stake today ---- */")
s.rep("/* Between moves the screen says one thing: REST, in the logo's four colors, with the seconds left under it, while the wordmark drifts across the top.\n   What comes next is still there for a screen reader. */","/* Between moves the screen says one thing: REST, in the line lettering, with the seconds left under it.\n   What comes next is still there for a screen reader. */")
s.rep("/* Branded cards. A word drawn by the logo's rules (boxy line letters in touching cells, one logo color each, opening out of a box) takes the\n   screen for a moment where something starts:","/* Cards. A word in the line lettering (boxy line letters, one color, one stroke apart, opening out of a box) takes the\n   screen for a moment where something starts:")
s.rep("/* since 0.26.0 the cells stand one stroke (3) apart: in one color, touching cells fuse */\n","/* the cells stand one stroke (3) apart */\n")
# ---------- the tests offer that sat on the reward ----------
s.del_fn('whereBlock')
s.rep("setup:0,tested:0,testedOn:'',allout:null,","setup:0,allout:null,")
s.rep("  b.tested=Math.floor(num(o.tested,0,0,9));b.testedOn=typeof o.testedOn==='string'?o.testedOn.slice(0,10):'';\n","")
# ---------- plans, Plus, Coach ----------
s.rep("/* The business model, as the app states it: Basic is free for good, Plus is the cheap upgrade, Coach is the expensive one with a person. */\nconst SEASON_END='2027-03-07',SEASON_LABEL='March 7';\nconst LADDER_VOTES=[['pullup','First pull-up'],['toes','Touch your toes'],['tenpush','Ten push-ups'],['handstand','Handstand hold']];\n","")
s.del_fn('seasonOpen')
s.rep("function planFor(n){return buildPlan(S,n,seasonOpen());}\nfunction tuneNow(){return tuneOf(S,seasonOpen());}","function planFor(n){return buildPlan(S,n);}\nfunction tuneNow(){return tuneOf(S);}")
s.rep("function tuneOf(st,plus){","function tuneOf(st){")
s.rep("focus:plus?t.focus:'auto',gear:plus?t.gear:'none',style:plus?t.style:'strength',seed:t.seed};}","focus:t.focus,gear:t.gear,style:t.style,seed:t.seed};}")
s.rep("function buildPlan(st,n,plus,today,r0){\n  const r=r0||rungAt(n),I=st.intensity,t=tuneOf(st,plus);","function buildPlan(st,n,today,r0){\n  const r=r0||rungAt(n),I=st.intensity,t=tuneOf(st);")
s.rep("buildPlan(S,cur(),seasonOpen(),dayNum(ymd(new Date()))).mins<COMEBACK_MIN","buildPlan(S,cur(),dayNum(ymd(new Date()))).mins<COMEBACK_MIN")
s.rep("buildPlan(S,1,seasonOpen(),undefined,r)","buildPlan(S,1,undefined,r)")
s.rep("buildPlan(tmp,SS.n||1,true,undefined,rungAt(SS.n||1))","buildPlan(tmp,SS.n||1,undefined,rungAt(SS.n||1))")
s.rep("buildPlan(S,next,seasonOpen(),dayNum(ymd(new Date()))+1).mins","buildPlan(S,next,dayNum(ymd(new Date()))+1).mins")
s.rep(",dialRung(),seasonOpen()).mins;",",dialRung()).mins;")
s.rep(",dialRung(),seasonOpen());",",dialRung());")
s.rep("    '<div class=\"plus\"><p class=\"eyebrow\">'+(seasonOpen()?'Founding season':'Plans')+'</p><h3>'+(seasonOpen()?'Plus is free until '+SEASON_LABEL:'Three plans')+'</h3>'+\n    '<button class=\"btn wide\" data-a=\"plans\" style=\"margin-top:12px\">See the plans</button></div>'+\n","")
s.del_fn('plansHTML'); s.del_fn('openPlans')
s.rep("shares:0,seenPlans:false,seenDials:false,intent:{plus:null,coach:false,ladder:null},tune:","shares:0,seenDials:false,tune:")
s.rep("b.shares=Math.floor(num(o.shares,0,0));b.seenPlans=!!o.seenPlans;b.taps=","b.shares=Math.floor(num(o.shares,0,0));b.taps=")
s.rep("  if(o.intent&&typeof o.intent==='object'){\n    b.intent.plus=['yes','cheaper','no'].indexOf(o.intent.plus)>-1?o.intent.plus:null;\n    b.intent.coach=!!o.intent.coach;\n    b.intent.ladder=LADDER_VOTES.some(l=>l[0]===o.intent.ladder)?o.intent.ladder:null;\n  }\n","")
m=re.search(r",?\n?\s*plus_interest:S\.intent\.plus\|\|'not_answered',wants_coach:S\.intent\.coach,ladder_vote:S\.intent\.ladder\|\|'none'\}\);",s.s); need(bool(m),'person props')
if m: s.s=s.s[:m.start()]+'});'+s.s[m.end():]
m=re.search(r"  if\(finished&&!quiet&&S\.sessions>=3&&!S\.seenPlans&&\$\('scrim'\)\.hidden\)\{openPlans\('after_third_workout'\);\}\n",s.s); need(bool(m),'after third workout')
if m: s.s=s.s[:m.start()]+s.s[m.end():]
s.rep("/* 'on', 'off' (this style does not use the dial) or 'locked' (a Plus dial outside the free season). */","/* 'on', or 'off' when this style does not use the dial. */")
s.rep("  if(d.plus&&!seasonOpen()){return 'locked';}\n","")
s.rep("const d=DIALS[name],st=dialState(name),i=st==='locked'?0:d.get(),txt=st==='locked'?'Plus':d.text(i);","const d=DIALS[name],st=dialState(name),i=d.get(),txt=d.text(i);")
s.rep("read=el.querySelector('.k-read'),r=st==='locked'?['Plus','']:d.read(i);","read=el.querySelector('.k-read'),r=d.read(i);")
s.rep("el.classList.toggle('off',st==='off');el.classList.toggle('locked',st==='locked');","el.classList.toggle('off',st==='off');")
s.rep("if(tile){tile.classList.toggle('off',st==='off');tile.classList.toggle('locked',st==='locked');tile.querySelector","if(tile){tile.classList.toggle('off',st==='off');tile.querySelector")
s.rep("  $('plusCap').textContent=seasonOpen()?'Plus dials, free until '+SEASON_LABEL+'.':'Plus dials. Tap one to see the plans.';\n","")
s.rep("  if(st==='locked'){openPlans('locked_dial');return;}\n","",3)
s.rep("    if(e.target.closest('[data-a=\"plans\"]')){openPlans('ladder_top');return;}\n","")
s.rep("    if(b.dataset.a==='plans'){openPlans('you_tab');}\n    else if(b.dataset.a==='repair'){openRepair('you_tab');}","    if(b.dataset.a==='repair'){openRepair('you_tab');}")
s.rep("sweep:250,plus:true,tune:true,","sweep:250,tune:true,"); s.rep("sweep:180,plus:true,tune:true,","sweep:180,tune:true,"); s.rep("sweep:90,plus:true,tune:true,","sweep:90,tune:true,")
s.rep("is_plus_dial:!!d.plus,","")
s.rep('      <p class="plus-cap"><span id="plusCap"></span> <button class="link tune-hide" id="tuneHide" hidden>Hide the dials</button></p>','      <p class="dials-cap"><button class="link tune-hide" id="tuneHide" hidden>Hide the dials</button></p>')
s.s=s.s.replace('.plus-cap','.dials-cap')
s.rep("  const plus={yes:'yes',cheaper:'only if cheaper',no:'no'}[S.intent.plus]||'not answered';\n  const vote=(LADDER_VOTES.find(l=>l[0]===S.intent.ladder)||[])[1]||'none';\n","")
s.rep("', posts copied '+S.shares+\n    '. Would pay for Plus: '+plus+'. Wants Coach: '+(S.intent.coach?'yes':'no')+'. Plan vote: '+vote+'.';","', posts copied '+S.shares+'.';")
print('plans css:',s.del_css(r'\.plus(?![-\w])|\.tier\b'))
# ---------- the beating ring ----------
s.rep("/* The one button that ends an all-out set. A counted set ends by itself, so here nothing on a plain \"Done\" said the person had to press it:\n   it says what it is for, and a ring leaves it with each beep of the count-in and each rep after. */\nfunction maxBtn(a){return '<button class=\"btn primary wide beat\" data-a=\"'+a+'\"><i class=\"ring\" aria-hidden=\"true\"></i>'+(a==='stophold'?'Stop the clock':'Stop the count')+'</button>';}",
      "/* The one button that ends an all-out set. A counted set ends by itself, so a plain \"Done\" would not say the person has to press it:\n   it says what it is for. It is the only yellow on the screen. */\nfunction maxBtn(a){return '<button class=\"btn primary wide\" data-a=\"'+a+'\">'+(a==='stophold'?'Stop the clock':'Stop the count')+'</button>';}")
s.del_fn('beat',comment=False)
s.rep("sfx('rep');if(p.open){beat();}","sfx('rep');")
s.rep("countdown(3,function(c){N.textContent=c;sfx('count');if(st.max){beat();}},null,function(){","countdown(3,function(c){N.textContent=c;sfx('count');},null,function(){")
s.rep("      if(st.max){beat();}\n","")
s.rep("marksAt(SS.count);if(SS.count!==was&&SS.count%2===0){beat();}","marksAt(SS.count);")
print('ring css:',s.del_css(r'\.btn\.beat\b|^\s*\.ring\b|\.ring\.go\b'))
for kf in ('ping','swell'):
    m=re.search(r'@keyframes '+kf+r'\{(?:[^{}]*\{[^{}]*\})+\}\n?',s.s); need(bool(m),'keyframes '+kf)
    if m: s.s=s.s[:m.start()]+s.s[m.end():]
s.rep("/* ---- 0.25.3: the all-out set. It is rare and it works differently (it ends when the person says so), so it does not look like any other set:\n   a hi-vis pill, a bar that is a ladder of marks to beat, and a button that says what it is for and beats with the count. ---- */",
      "/* ---- the all-out set. It is rare and it ends when the person says so. The back plane says ALL OUT; under the count a ground line carries\n   stone pebbles (the usual set, the best, Smolo's mark), each solid once passed; the only yellow is the button that ends it. ---- */")
s.rep("/* The bar under the count. On an all-out set it is a ladder on its side: the bar fills with every rep and each mark is a rung with its number\n   under it (your set, your best, the partner's mark), lit as it is passed. */","/* The bar under the count. On an all-out set it is a ground line: it fills with every rep and each mark is a stone pebble with its number\n   under it (your set, your best, Smolo's mark), solid once passed. */")
# empty media blocks left behind
s.s=re.sub(r'@media[^{}]*\{\s*\}\n?','',s.s)
s.save()
