# 0.25.1: Everett's second round on the Dec 10 feedback.
#  - the music choice is in front of every workout (Today in both modes, and the first screen of any workout)
#  - rest shows REST for five seconds, then hands the screen to the next move, on the rest's own clock
#  - no Pause or Resume button: a tap on the screen holds and resumes
import sys; sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

s.rep("APP_VERSION='0.25.0'","APP_VERSION='0.25.1'")

# ---- saved state: how often a tap has held a workout, and how often the hint was shown
s.rep("b.seenPlans=!!o.seenPlans;","b.seenPlans=!!o.seenPlans;b.taps=Math.floor(num(o.taps,0,0));b.tapHints=Math.floor(num(o.tapHints,0,0));")

# ---- Today: on the program the options row stays, with the playlist alone in it
s.rep("$('progRow').hidden=!prog;$('nwOpts').hidden=prog;","$('progRow').hidden=!prog;$('nwOpts').hidden=false;$('nwOpts').classList.toggle('solo',prog);")

# ---- music can open over a workout that has not started
s.rep("""function openMusic(src){
  if(SS||!$('scrim').hidden){return;}
  if(!S.placed){openPlacement();return;}
  const c=cur(),n=c,r=rungAt(n),plan=planFor(n),fit=moodFor(plan,r,S.intensity);let mood=fit[0];""",
"""function openMusic(src){
  if(!$('scrim').hidden||(SS&&!musicFirst())){return;}
  if(!S.placed){openPlacement();return;}
  /* before the first move of a workout it fits that workout (a favorite too); from Today, the next rung */
  const c=SS?SS.n:cur(),n=c,r=SS?SS.r:rungAt(n),plan=SS?SS.plan:planFor(n),fit=moodFor(plan,r,SS?SS.I:S.intensity);let mood=fit[0];""")

s.rep("""function skipRow(label){return '<div class="linkrow">'+(canBack()?'<button class="link" data-a="backstep">Back</button>':'')+'<button class="link" data-a="skip">'+label+'</button></div>';}""",
"""/* the first screen of any workout, before anything runs: the one place inside a workout where music is offered */
function musicFirst(){return !!SS&&SS.phase==='move'&&SS.i===0&&SS.sub==='idle'&&!(SS.r&&SS.r.check);}
function skipRow(label){return '<div class="linkrow">'+(musicFirst()?'<button class="link" data-a="music">Music</button>':'')+(canBack()?'<button class="link" data-a="backstep">Back</button>':'')+'<button class="link" data-a="skip">'+label+'</button></div>';}""")
s.rep("""  else if(a==='backstep'){goBack();}""","""  else if(a==='backstep'){goBack();}
  else if(a==='music'){openMusic('workout');}""")

# ---- actions: no Pause, no Resume. A tap on the screen does both.
old_start=s.s.index("function paintActions(){")
old_end=s.s.index("/* Holding a session stops its clocks")
new_paint = """function paintActions(){
  if(!SS){return;}
  const act=$('sActions'),st=SS.steps[Math.min(SS.i,SS.steps.length-1)];
  /* since 0.25.1 nothing here holds or resumes a session: a tap on the screen does both, so held and running show the same controls */
  if(SS.phase==='rest'){
    const fin=(canBack()?'<button class="link" data-a="backstep">Back</button>':'')+(isCheckpoint()?'<button class="link" data-a="finish">Finish here</button>':'');
    act.innerHTML=(SS.plan.style==='stretch'?'<button class="btn wide" data-a="skiprest">Skip rest</button>':
      (moreDue()?'<button class="btn primary wide" data-a="more">Want more?</button>':'')+'<button class="btn wide" data-a="skiprest" aria-label="Skip rest">Skip</button>')+(fin?'<div class="linkrow">'+fin+'</div>':'');
    return;
  }
  const reps=st.kind==='reps',skip=''+skipRow('Skip')+'';
  if(SS.paused){
    act.innerHTML=reps?'<div class="linkrow"><button class="link" data-a="self">Count it myself</button>'+skip.replace('<div class="linkrow">',''):skip;
    return;
  }
  if(reps&&SS.pc&&SS.pc.open){act.innerHTML=paceRow(st.mv)+'<button class="btn primary wide" data-a="maxdone">Done</button>'+skip;return;}
  /* in a count, "Stop here" keeps the reps done so far: the set counts, and the next one asks for a little less */
  act.innerHTML=(reps?paceRow(st.mv):'')+(reps&&SS.pc?'<div class="linkrow"><button class="link" data-a="stop">Stop here</button>'+skip.replace('<div class="linkrow">',''):skip);
}
"""
s.s=s.s[:old_start]+new_paint+s.s[old_end:]

# ---- the mark over the workout: held (tap to resume), or the hint that a tap holds it
s.rep("""<div class="s-pz" id="sPz" aria-hidden="true"><b><svg viewBox="0 0 48 48"><path d="M16 10v28M32 10v28" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>Tap anywhere to resume</b></div>""",
"""<div class="s-pz" id="sPz" aria-hidden="true"><b class="pz-go"><svg viewBox="0 0 48 48"><path d="M17 10.5v27l22-13.500z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>Tap anywhere to resume</b><b class="pz-hint"><svg viewBox="0 0 48 48"><path d="M16 10v28M32 10v28" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>Tap the screen to pause</b></div>""")

s.rep("""const TAP_GUARD_MS=350;
let tapT=0;""","""const TAP_GUARD_MS=350,TAP_HINT_MS=3200,TAP_HINTS=5;
let tapT=0,hintT=0;
/* With no Pause button, the first workouts say once, as the first move gets going, that a tap holds it. It stops after five showings, or
   as soon as the person has held a workout by tap. */
function tapHint(){
  if(!SS||SS.hinted||S.taps>0||S.tapHints>=TAP_HINTS){return;}
  const st=SS.steps[SS.i];if(!st||st.kind==='test'||st.max){return;}
  SS.hinted=true;S.tapHints++;save();
  const z=$('sPz');z.classList.add('hint');clearTimeout(hintT);hintT=setTimeout(function(){z.classList.remove('hint');},TAP_HINT_MS);
}
function tapHintOff(){clearTimeout(hintT);$('sPz').classList.remove('hint');}""")
s.rep("""  if(SS.paused){tapT=now;resumeSession();}
  else if(pauseSession('tap')){tapT=now;buzz();}""","""  if(SS.paused){tapT=now;resumeSession();}
  else if(pauseSession('tap')){tapT=now;buzz();if(!S.taps){S.taps=1;save();}}""")
# held in any way: the hint has no more to say
s.rep("""  SS.paused=true;
  const U=$('doseU');""","""  SS.paused=true;tapHintOff();
  const U=$('doseU');""")

# the hint fires when a move starts running
n=s.s.count("SS.sub='run';sfx('go');")
assert n==2,n
s.s=s.s.replace("SS.sub='run';sfx('go');","SS.sub='run';sfx('go');tapHint();")

# ---- rest: the word for five seconds, on the rest's own clock, then the next move
s.rep("""const REST_WORD_MS=2200;
function restNext(rs){
  const el=document.querySelector('#sBody .resttake');if(!el||!el.querySelector('.rt-next')){return;}
  const go=function(){if(el.isConnected){el.classList.add('nx');}};
  clearTimeout(restNextT);if(rs<=5){go();}else{restNextT=setTimeout(go,REST_WORD_MS);}
}
let restNextT=0;""","""const REST_WORD_MS=5000,REST_NEXT_MIN_MS=3000;
/* how long the word holds the screen: five seconds, less on a short rest so the next move always gets its last three */
function restWordMs(rs){return Math.max(0,Math.min(REST_WORD_MS,rs*1000-REST_NEXT_MIN_MS));}
function restNext(){const el=document.querySelector('#sBody .resttake');if(el&&el.querySelector('.rt-next')){el.classList.add('nx');}}""")
s.rep("""    paintActions();restOpen();restNext(rs);""","""    paintActions();restOpen();
    const wordMs=restWordMs(rs);let handed=wordMs<=0;if(handed){restNext();}""")
s.rep("""    countdown(rs,function(c){N.textContent=c;},function(p){B.style.width=(p*100).toFixed(1)+'%';},beginMove);
  }else if(SS.phase==='feel'){""","""    /* the hand-over runs on the rest's own clock, so a held rest holds the word too */
    countdown(rs,function(c){N.textContent=c;},function(p){B.style.width=(p*100).toFixed(1)+'%';if(!handed&&p*rs*1000>=wordMs){handed=true;restNext();}},beginMove);
  }else if(SS.phase==='feel'){""")

# ---- styles
s.rep(""".s-pz b{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 18px 0 14px;border-radius:999px;background:var(--ink);color:var(--bg);font:600 15px/1.2 var(--body)}
.s-pz svg{width:20px;height:20px;flex:none}
.session.paused .s-pz{display:flex;animation:pzin var(--t-press) var(--ease) both}""",
""".s-pz b{display:none;align-items:center;gap:8px;min-height:44px;padding:0 18px 0 14px;border-radius:999px;background:var(--ink);color:var(--bg);font:600 15px/1.2 var(--body)}
.s-pz svg{width:20px;height:20px;flex:none}
/* held: the one hi-vis thing on the screen says what a tap does now */
.s-pz .pz-go{min-height:56px;padding:0 24px 0 18px;background:var(--accent-bg,var(--accent));color:var(--on-accent);font:700 17px/1.2 var(--body)}
.session.paused .s-pz,.s-pz.hint{display:flex;animation:pzin var(--t-press) var(--ease) both}
.session.paused .s-pz .pz-go,.session:not(.paused) .s-pz.hint .pz-hint{display:flex}""")
s.rep("""@media (prefers-reduced-motion:reduce){.session.paused .s-pz{animation:none}}""","""@media (prefers-reduced-motion:reduce){.session.paused .s-pz,.s-pz.hint{animation:none}}""")

css = """
/* 0.25.1: on the program the options row holds the playlist alone, as one line across */
.nw-opts.solo{grid-template-columns:minmax(0,1fr);margin:2px 0 10px}
.nw-opts.solo .nwo:not(#musicBtn){display:none}
.nw-opts.solo .nwo{grid-template-columns:auto auto minmax(0,1fr);gap:0 8px;min-height:48px;padding:8px 14px}
.nw-opts.solo .nwo span{grid-column:auto;text-align:right}
"""
i=s.s.rfind('</style>')
s.s=s.s[:i]+css+s.s[i:]
s.save()
