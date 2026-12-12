# 0.25.2, part two. Everett, Dec 10 17:43, with the "How long is a usual workout?" screen:
#  - more than one goal can be chosen, and there are a few more reasons to choose from
#  - no XP on the length screen (a new person does not know what it is), and each length is drawn as a timekeeper
#  - setup and the first-open question are not pulled down, so their grab bars go: nothing shown that does nothing
import sys; sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

# ---- the list of reasons. The fifth entry is the kind of workout a reason makes: one of the first four, which the engine knows.
s.rep("""const GOALS=[['strong','Get stronger','More push-ups, a longer plank','get stronger'],['lean','Get in shape','Move more, most days','get in shape'],
  ['feel','Feel better','More energy, less stiffness','feel better'],['habit','Build a habit','A few minutes, every day','build a habit']];""",
"""/* Why someone is here: id, name, what it means, how the partner says it, and the kind of workout it makes. The kind is one of the first
   four ids, which is all the engine knows (rest, effort and the usual days a week). Since 0.25.2 more than one can be chosen (S.goals, in
   the order picked): the first one leads, so its kind is S.goal; the rest are what the partner brings up, turn by turn, and the usual
   days a week follow the gentlest of them. */
const GOALS=[['strong','Get stronger','More push-ups, a longer plank','get stronger','strong'],['lean','Get in shape','Move more, most days','get in shape','lean'],
  ['feel','Feel better','More energy, less stiffness','feel better','feel'],['habit','Build a habit','A few minutes, every day','build a habit','habit'],
  ['weight','Lose weight','Keep moving, short rests','lose weight','lean'],['stress','Stress less','A clear head after a hard day','stress less','feel'],
  ['health','Stay healthy','For the long run','stay healthy','feel'],['back','Get back into it','Start again, gently','get back into it','habit']];""")

# ---- state
s.rep("  if(goalOf(o.goal)){b.goal=o.goal;}",
"""  /* the reasons, in the order picked; a save from before 0.25.2 has the one goal. S.goal is always the kind of the first. */
  b.goals=(Array.isArray(o.goals)?o.goals:[]).filter(function(g,k,a){return !!goalOf(g)&&a.indexOf(g)===k;});
  if(!b.goals.length&&goalOf(o.goal)){b.goals=[o.goal];}
  b.goal=b.goals.length?goalOf(b.goals[0])[4]:null;""")
s.rep("function fresh(){return {v:2,epoch:0,updatedAt:0,placed:false,intensity:1,rung:0,xp:0,streak:0,best:0,saves:2,taps:0,tapHints:0,","function fresh(){return {v:2,epoch:0,updatedAt:0,placed:false,intensity:1,rung:0,xp:0,streak:0,best:0,saves:2,taps:0,tapHints:0,goals:[],")
s.rep("function planDays(st){const d=st&&st.days;return d>=2&&d<=7?d:(PLAN_DAYS[st&&st.goal]||3);}",
"""function planDays(st){
  const d=st&&st.days;if(d>=2&&d<=7){return d;}
  /* unset: the usual days of the gentlest reason chosen */
  let n=0;((st&&st.goals&&st.goals.length?st.goals:[st&&st.goal])).forEach(function(g){const k=goalOf(g),v=PLAN_DAYS[k?k[4]:g];if(v&&(!n||v<n)){n=v;}});
  return n||3;
}""")

# ---- icons and art for the four new reasons (the same line style; the art reuses the motions the first four have)
s.rep("""habit:'M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4M9 15l2.2 2.2 4-4.4'};""",
"""habit:'M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4M9 15l2.2 2.2 4-4.4',
  weight:'M5 5h14v14H5zM8 12a4 4 0 0 1 8 0M12 12l2-2.6',stress:'M3 16c3-3.6 6-3.6 9 0s6 3.6 9 0M12 4.6a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 0 0 0-6.4z',
  health:'M12 3l7 2.6v5.6c0 4.6-3 7.7-7 9.8c-4-2.1-7-5.2-7-9.8V5.6zM12 8.4v6M9 11.4h6',back:'M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4.4h-4.4'};""")
s.rep("""/* The same four signs, alive, for the setup tiles: a weight going up and down, a jumping jack, a heart that beats, a calendar whose days check off. */""",
"""/* The same signs, alive, for the setup tiles: a weight going up and down, a jumping jack, a heart that beats, a calendar whose days check off;
   then a scale whose needle drops, a sun over water that rises and falls like a breath, a shield whose cross lights, an arrow coming round again. */""")
s.rep("""  habit:'<rect x="8" y="10" width="32" height="30" rx="5"/><path d="M8 19h32M17 6v7M31 6v7"/>'+[0,1,2,3,4,5].map(function(k){return '<rect class="ga-day ga-fill" x="'+(13.2+(k%3)*8)+'" y="'+(23+Math.floor(k/3)*7.4)+'" width="5.6" height="5.6" rx="1.4" style="animation-delay:'+(k*.38).toFixed(2)+'s"/>';}).join('')
};""",
"""  habit:'<rect x="8" y="10" width="32" height="30" rx="5"/><path d="M8 19h32M17 6v7M31 6v7"/>'+[0,1,2,3,4,5].map(function(k){return '<rect class="ga-day ga-fill" x="'+(13.2+(k%3)*8)+'" y="'+(23+Math.floor(k/3)*7.4)+'" width="5.6" height="5.6" rx="1.4" style="animation-delay:'+(k*.38).toFixed(2)+'s"/>';}).join(''),
  weight:'<rect x="8" y="8" width="32" height="32" rx="7"/><path d="M14.5 25a9.5 9.5 0 0 1 19 0"/><path class="ga-a" d="M24 25l6.4-5.6"/><path class="ga-b" d="M24 25l-6.4-5.6"/>',
  stress:'<circle class="ga-fill" cx="24" cy="13" r="6"/><g class="ga-lift"><path d="M6 31c6-6 12-6 18 0s12 6 18 0"/></g>',
  health:'<path d="M24 5l15 5.6v11.6c0 9.6-6.4 16-15 20.4c-8.600-4.4-15-10.800-15-20.400V10.600z"/><path class="ga-day ga-fill" d="M21.4 15h5.200v6.400H33v5.200h-6.400V33h-5.200v-6.400H15v-5.200h6.400z"/>',
  back:'<g class="ga-a"><path d="M38 24a14 14 0 1 1-4.100-9.900M38 8.500v8h-8"/></g><g class="ga-b" transform="rotate(90 24 24)"><path d="M38 24a14 14 0 1 1-4.100-9.900M38 8.500v8h-8"/></g>'
};""")

# ---- choosing: any number, in order. One function for setup and for You.
s.rep("""function goalOpts(tile){
  if(tile){return GOALS.map(function(g){return '<button class="opt goal tile" data-goal="'+g[0]+'" aria-pressed="'+(S.goal===g[0])+'"><span class="tpic" aria-hidden="true"><svg class="gart" viewBox="0 0 48 48">'+GOAL_ART[g[0]]+'</svg></span><b>'+g[1]+'</b></button>';}).join('');}
  return GOALS.map(function(g){return '<button class="opt goal" data-goal="'+g[0]+'" aria-pressed="'+(S.goal===g[0])+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+GOAL_ICON[g[0]]+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+g[1]+'</b></button>';}).join('');}
function pickGoal(id,src){
  const was=S.goal;
  S.goal=goalOf(id)?id:null;save();
  track('goal_chosen',{goal:S.goal||'none',was:was||'none',source:src,first_time:!S.placed});
  setPerson({goal:S.goal||'none'});
}""",
"""const GOAL_HOW='Pick all that fit. Your first pick sets your workouts.';
/* the reason the partner brings up now: they take turns, one a workout */
function goalNow(){return S.goals.length?goalOf(S.goals[S.sessions%S.goals.length]):null;}
function goalLead(){return S.goals.length?goalOf(S.goals[0]):null;}
function goalOpts(tile){
  const lead='<i class="glead">Main</i>';
  if(tile){return GOALS.map(function(g){const on=S.goals.indexOf(g[0]);return '<button class="opt goal tile" data-goal="'+g[0]+'" aria-pressed="'+(on>-1)+'"'+(on===0?' data-lead="1"':'')+'><span class="tpic" aria-hidden="true"><svg class="gart" viewBox="0 0 48 48">'+GOAL_ART[g[0]]+'</svg></span><b>'+g[1]+'</b>'+lead+'</button>';}).join('');}
  return GOALS.map(function(g){const on=S.goals.indexOf(g[0]);return '<button class="opt goal" data-goal="'+g[0]+'" aria-pressed="'+(on>-1)+'"'+(on===0?' data-lead="1"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+GOAL_ICON[g[0]]+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+g[1]+'</b>'+lead+'</button>';}).join('');}
/* marks what is chosen on a list already on screen, without redrawing it (the art keeps moving) */
function goalMarks(el){
  el.querySelectorAll('[data-goal]').forEach(function(b){const on=S.goals.indexOf(b.dataset.goal);b.setAttribute('aria-pressed',on>-1?'true':'false');if(on===0){b.dataset.lead='1';}else{delete b.dataset.lead;}});
  const nx=el.querySelector('[data-a="next"]');if(nx){nx.classList.toggle('wait',!S.goals.length);}
}
function setGoals(ids,src){
  const was=S.goals.join(',');
  S.goals=ids.filter(function(g,k,a){return !!goalOf(g)&&a.indexOf(g)===k;});S.goal=S.goals.length?goalOf(S.goals[0])[4]:null;save();
  track('goal_chosen',{goal:S.goals[0]||'none',goals:S.goals.join(',')||'none',kind:S.goal||'none',count:S.goals.length,was:was||'none',source:src,first_time:!S.placed});
  setPerson({goal:S.goals[0]||'none',goals:S.goals.join(',')||'none'});
}
function toggleGoal(id,src){setGoals(S.goals.indexOf(id)>-1?S.goals.filter(function(g){return g!==id;}):S.goals.concat([id]),src);}""")
s.rep("""  openSheet('<h2 class="h1">What’s your goal?</h2>'+goalOpts()+
    '<button class="btn wide" data-a="x" style="margin-top:16px">Done</button>','goal',function(el){
    el.addEventListener('click',function(e){
      const g=e.target.closest('[data-goal]');
      if(g){pickGoal(g.dataset.goal,src||'you');primeAudio();sfx('tick',NOTE.A4);haptic(12);closeSheet();if(TAB==='you'){renderYou();}return;}
      if(e.target.closest('[data-a="x"]')){closeSheet();}
    });
  });""",
"""  openSheet('<h2 class="h1">What brings you here?</h2><p class="sub">'+GOAL_HOW+'</p><div class="goals2">'+goalOpts()+'</div>'+
    '<button class="btn primary wide" data-a="x" style="margin-top:16px">Done</button>','goal',function(el){
    el.addEventListener('click',function(e){
      const g=e.target.closest('[data-goal]');
      if(g){toggleGoal(g.dataset.goal,src||'you');primeAudio();sfx('tick',NOTE.A4);haptic(12);goalMarks(el);if(TAB==='you'){renderYou();}return;}
      if(e.target.closest('[data-a="x"]')){closeSheet();}
    });
  });""")

# ---- setup: the goal step picks any number, then Next
s.rep("""      return '<div class="ci-top"><h2 class="h1">What’s your goal?</h2></div><div class="ci-tiles two">'+goalOpts(true)+'</div>'+foot(true,skip);""",
"""      return '<div class="ci-top"><h2 class="h1">What brings you here?</h2><p class="sub">'+GOAL_HOW+'</p></div><div class="ci-tiles two eight">'+goalOpts(true)+'</div>'+
        '<button class="btn primary wide'+(S.goals.length?'':' wait')+'" data-a="next" style="margin-top:10px">Next</button>'+foot(true,skip);""")
s.rep("""      if(gl){pickGoal(gl.dataset.goal,'checkin');i++;primeAudio();sfx('tick',NOTE.Cs5);haptic(12);paint(1);return;}""",
"""      if(gl){toggleGoal(gl.dataset.goal,'checkin');primeAudio();sfx('tick',NOTE.Cs5);haptic(12);goalMarks(el);return;}""")
s.rep("""      else if(a==='next'){i++;primeAudio();sfx('tick',NOTE.E5);haptic(12);paint(1);}""",
"""      else if(a==='next'){if(b.classList.contains('wait')){return;}i++;primeAudio();sfx('tick',NOTE.E5);haptic(12);paint(1);}""")
s.rep("""const f=[1,2,3,4].map(function(k){return dayName(rungAt(k).f).replace(/ day$/,'');}),g=goalOf(S.goal),m=S.tune.mins||timeRest();""",
      """const f=[1,2,3,4].map(function(k){return dayName(rungAt(k).f).replace(/ day$/,'');}),g=goalLead(),m=S.tune.mins||timeRest();""")
s.rep("""(g?'<li><span>Goal</span><b>'+g[1]+'</b></li>':'')+'<li><span>Level</span>""","""(g?'<li><span>Goal</span><b>'+g[1]+(S.goals.length>1?' +'+(S.goals.length-1):'')+'</b></li>':'')+'<li><span>Level</span>""")

# ---- where the goal is said or shown
s.rep("""  const c=cur(),g=goalOf(S.goal),lines=[];""","""  const c=cur(),g=goalNow(),lines=[];""")
s.rep("""  say(goalOf(S.goal)?'Here to '+goalOf(S.goal)[3]+'. Let’s go.':cheer('start'),3400);""","""  say(goalNow()?'Here to '+goalNow()[3]+'. Let’s go.':cheer('start'),3400);""")
s.rep("""  const g=goalOf(S.goal),left=leftText(),why=(g?'<b>You came here to '+g[3]+'.</b> ':'')+left;""","""  const g=goalNow(),left=leftText(),why=(g?'<b>You came here to '+g[3]+'.</b> ':'')+left;""")
s.rep("""'<button class="rowbtn" data-a="goal"><span>Your goal</span><b>'+(goalOf(S.goal)?goalOf(S.goal)[1]:'Set it')+'</b></button>'+""",
      """'<button class="rowbtn" data-a="goal"><span>Your goal'+(S.goals.length>1?'s':'')+'</span><b>'+(goalLead()?goalLead()[1]+(S.goals.length>1?' +'+(S.goals.length-1):''):'Set it')+'</b></button>'+""")

# ---- the length step: six timekeepers, minutes inside, no XP
s.rep("""function ringPic(f,watch,mid){
  const cy=watch?27:24,r=watch?18:19;""","""function ringPic(f,watch,mid,unit){
  const cy=watch?27:24,r=watch?18:19;""")
s.rep("""    (mid?'<text class="qtx" x="24" y="26.4" text-anchor="middle">'+mid+'</text><text class="qtu" x="24" y="33.6" text-anchor="middle">XP</text>':'')+'</svg>';""",
      """    (mid?'<text class="qtx'+(unit?' big':'')+'" x="24" y="'+(cy+(unit?3.4:2.4))+'" text-anchor="middle">'+mid+'</text><text class="qtu" x="24" y="'+(cy+9.6)+'" text-anchor="middle">'+(unit||'XP')+'</text>':'')+'</svg>';""")
s.rep("""SETUP_MINS.map(function(m){return '<button class="opt tile" data-mins="'+m+'" aria-label="'+m+' minutes, about '+(m*10)+' XP"><span class="tpic" aria-hidden="true">'+ringPic(Math.round(m/30*100),false,'+'+(m*10))+'</span><b>'+m+' minutes</b></button>';}).join('')""",
      """SETUP_MINS.map(function(m){
          /* a stopwatch with a 30-minute face: the sweep is the length, the number is inside it. No XP here: a new person has not met it yet. */
          return '<button class="opt tile" data-mins="'+m+'" aria-label="'+m+' minutes"><span class="tpic" aria-hidden="true">'+ringPic(Math.round(m/30*100),true,''+m,'min')+'</span></button>';}).join('')""")

# ---- styles
s.rep(""".ci-tiles.six .qring{width:min(78px,100%)}""",""".ci-tiles.six .qring{width:min(124px,100%)}""")
s.rep("""@media (max-height:640px){.ci-tiles.six .qring{width:min(52px,100%)}""","""@media (max-height:640px){.ci-tiles.six .qring{width:min(84px,100%)}""")
s.rep(""".qring .qtx{font:900 12.5px/1 var(--display)}""",""".qring .qtx{font:900 12.5px/1 var(--display)}
.qring .qtx.big{font-size:17px}""")
css = """
/* 0.25.2: eight reasons, any number of them. Two columns of four; the art sits beside the name so all eight fit a short phone. */
.ci-tiles.eight{gap:8px;margin-top:10px}
.ci-tiles.eight .opt.goal.tile{position:relative;flex-direction:row;justify-content:flex-start;gap:10px;padding:8px 10px;text-align:left}
.ci-tiles.eight .opt.goal.tile .tpic{flex:none;width:auto}
.ci-tiles.eight .opt.goal.tile .gart{width:clamp(34px,6.4vh,56px)}
.ci-tiles.eight .opt.goal.tile b{flex:1;min-width:0;font-size:16px;line-height:1.15}
/* the first pick leads: a quiet tag, shown only on that one */
.glead{display:none;position:absolute;right:8px;top:8px;padding:2px 7px;border-radius:999px;background:var(--ink);color:var(--bg);font:700 13px/1.3 var(--body);font-style:normal}
.opt.goal[data-lead] .glead{display:block}
.opt.goal{position:relative}
.opt.goal:not(.tile) .glead{top:50%;right:14px;translate:0 -50%}
.goals2 .opt.goal{min-height:52px;margin-top:8px;padding:10px 16px}
/* Next waits for a first pick: it keeps its place and takes no tap */
.btn.wait{visibility:hidden;pointer-events:none}
/* setup and the first-open question are not pulled away, so they show no grab bar */
.scrim[data-kind="placement"] .sheet::before,.scrim[data-kind="welcome"] .sheet::before{display:none}
"""
i=s.s.rfind('</style>')
s.s=s.s[:i]+css+s.s[i:]
s.save()
