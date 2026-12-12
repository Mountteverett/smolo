# 0.23.0: the kept-plan streak (psychology research, recommendation 1, plus the XP cap from recommendation 9).
# The streak counts days the plan was kept. A plan is so many workout days a week; the days between are rest, and rest is part of the plan.
#  - rest days up to (7 - workout days) a week are kept by themselves and add to the streak;
#  - a streak save covers a missed day past that. Two to start, one more for each perfect week, three at most;
#  - a streak that ends comes back whole if a workout of 5 minutes or more is finished that day or the next ("never miss twice"). No paid repair;
#  - a pause for sickness, injury or travel: the streak neither grows nor breaks; a workout ends the pause;
#  - XP from one day stops at 600, so nobody is paid to overdo it.
import sys
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

# ---------- state ----------
s.rep("streak:0,best:0,saves:1,lastDone:null,","streak:0,best:0,saves:2,lastDone:null,")
s.rep("hue:'yellow',fit:'own',favs:{},work:{},top:{}};}","hue:'yellow',fit:'own',favs:{},work:{},top:{},days:0,rest:[],pause:null};}")
s.rep("b.saves=Math.floor(num(o.saves,1,0,2));","b.saves=Math.floor(num(o.saves,2,0,SAVES_MAX));")
s.rep("  b.aim=AIMS.indexOf(+o.aim)>-1?+o.aim:0;","""  b.aim=AIMS.indexOf(+o.aim)>-1?+o.aim:0;
  b.days=(+o.days>=2&&+o.days<=7)?Math.floor(+o.days):0;   /* workout days a week; 0 follows the goal */
  b.rest=Array.isArray(o.rest)?o.rest.filter(function(d){return typeof d==='number'&&isFinite(d);}).slice(-60):[];   /* days kept as rest */
  b.pause=(o.pause&&isFinite(+o.pause.from)&&isFinite(+o.pause.until))?{from:+o.pause.from,until:+o.pause.until}:null;""")

# ---------- rules ----------
old=s.s[s.s.index("function settle(st,today){"):s.s.index("function merge(local,remote){")]
new='''/* ---- the kept-plan streak (0.23.0) ----
   The streak counts days the plan was kept. A plan is so many workout days a week (planDays); the days between are rest, and rest is part of
   the plan: up to 7 minus planDays of them in a Monday-to-Sunday week are kept by themselves and add to the streak. Past that a streak save
   covers a missed day. A paused day (sick, hurt, away) neither adds nor breaks. Nothing here can be bought. */
const PLAN_DAYS={strong:4,lean:4,feel:3,habit:3},SAVES_MAX=3,XP_DAY_CAP=600,COMEBACK_MIN=5;
function planDays(st){const d=st&&st.days;return d>=2&&d<=7?d:(PLAN_DAYS[st&&st.goal]||3);}
function wkStart(d){const a=fromDayNum(d).split('-');return d-((new Date(+a[0],+a[1]-1,+a[2]).getDay()+6)%7);}
function restLeft(st,d){const ws=wkStart(d),used=(st.rest||[]).filter(function(x){return x>=ws&&x<ws+7;}).length;return Math.max(0,7-planDays(st)-used);}
function paused(st,d){return !!(st.pause&&d>=st.pause.from&&d<=st.pause.until);}
function settle(st,today){
  if(!st.lastDone||!st.streak){return null;}
  const t=dayNum(today),from=dayNum(st.lastDone)+1;
  if(st.pause&&t>st.pause.until&&from>st.pause.until){st.pause=null;}
  if(t-from<1){return null;}
  /* walk the days nobody worked out: a paused day is passed over, a rest day the week still allows is kept, anything else needs a save.
     Worked out first on a copy, so a streak that cannot be held loses nothing else on its way out. */
  const rest=(st.rest||[]).slice(),pd=planDays(st);let kept=0,need=0;
  for(let d=from;d<t;d++){
    if(paused(st,d)){continue;}
    const ws=wkStart(d),used=rest.filter(function(x){return x>=ws&&x<ws+7;}).length;
    if(7-pd-used>0){rest.push(d);kept++;}else{need++;}
  }
  if(need>st.saves){const was=st.streak;st.streak=0;st.lost={was:was,day:t};return {type:'lost',was:was};}
  st.saves-=need;st.rest=rest.slice(-60);st.streak+=kept;if(st.streak>st.best){st.best=st.streak;}
  st.lastDone=fromDayNum(t-1);
  return need?{type:'saved',used:need,rested:kept,streak:st.streak}:(kept?{type:'rested',rested:kept,streak:st.streak}:null);
}
/* The comeback: a streak that ended can be earned back on the day it is found or the day after, by finishing a workout of 5 minutes or more. */
function canRepair(st,today){return !!(st.lost&&st.lost.was>0&&dayNum(today)-st.lost.day>=0&&dayNum(today)-st.lost.day<=1);}
function repair(st,today){
  if(!canRepair(st,today)){return false;}
  const now=st.streak||0;
  st.streak=st.lost.was+now;
  if(!now){st.lastDone=fromDayNum(dayNum(today)-1);}
  if(st.streak>st.best){st.best=st.streak;}
  st.lost=null;st.repairs=(st.repairs||0)+1;
  return true;
}
function pauseStreak(st,today,days){const t=dayNum(today);st.pause={from:t,until:t+Math.max(1,Math.min(30,Math.floor(days)))-1};return st.pause;}
function complete(st,today,xp,mins){
  const out={streakUp:false,earnedSave:false,back:0,capped:false,xp:xp};
  /* XP from one day stops at the cap: a second long session still counts as a workout, it just is not paid for */
  const room=Math.max(0,XP_DAY_CAP-(st.xpByDate[today]||0));if(xp>room){xp=room;out.capped=true;out.xp=xp;}
  const first=st.lastDone!==today;
  if(first){
    st.streak=(st.streak||0)+1;st.lastDone=today;out.streakUp=true;
    if(st.streak>st.best){st.best=st.streak;}
  }
  if(st.pause){st.pause=null;}   /* a workout ends a pause */
  if(st.joined==null){st.joined=dayNum(today);}
  st.xp+=xp;st.xpByDate[today]=(st.xpByDate[today]||0)+xp;st.sessions++;
  /* a perfect week: the day the week's workout days are all done, a streak save is earned */
  if(first){
    const t=dayNum(today),ws=wkStart(t);let n=0;
    for(let d=ws;d<=t;d++){if(d===t||(st.xpByDate[fromDayNum(d)]||0)>0){n++;}}
    if(n===planDays(st)&&st.saves<SAVES_MAX){st.saves++;out.earnedSave=true;}
  }
  if((mins||0)>=COMEBACK_MIN&&canRepair(st,today)){out.back=st.lost.was;repair(st,today);}
  return out;
}
'''
s.rep(old,new)
s.rep("if(res.gift&&res.gift[0]==='save'){if(S.saves<2){S.saves++;}else{xp+=100;res.giftXp=100;}}","if(res.gift&&res.gift[0]==='save'){if(S.saves<SAVES_MAX){S.saves++;}else{xp+=100;res.giftXp=100;}}")
s.rep("""  const out=complete(S,today,xp);
  S.minutes=Math.round((S.minutes+(Date.now()-SS.t0)/60000)*10)/10;
  save();
  res.xp=xp;res.streakUp=out.streakUp;res.earnedSave=out.earnedSave;""","""  const out=complete(S,today,xp,P.mins||0);xp=out.xp;
  S.minutes=Math.round((S.minutes+(Date.now()-SS.t0)/60000)*10)/10;
  save();
  res.xp=xp;res.streakUp=out.streakUp;res.earnedSave=out.earnedSave;res.back=out.back;res.capped=out.capped;
  if(out.back){track('streak_came_back',{streak_restored:S.streak,streak_was:out.back,repairs_total:S.repairs});}""")
s.rep("""  }else if(r.earnedSave){note='Seven days in a row. You earned a streak save.';}""","""  }else if(r.back){note='Your '+r.back+'-day streak is back. That is how it is done: never miss twice.';}
  else if(r.earnedSave){note='A perfect week: every planned day done. You earned a streak save.';}
  else if(r.capped){note='Today’s XP is full. The workout still counts. Rest is part of the plan.';}""")

# ---------- what the person is told ----------
s.rep("""  if(ev.type==='saved'){track('streak_saved',{streak:ev.streak,saves_used:ev.used,saves_left:S.saves});}
  else{track('streak_lost',{streak_was:ev.was,repair_available:canRepair(S,ymd(new Date()))&&seasonOpen()});}""","""  if(ev.type==='saved'){track('streak_saved',{streak:ev.streak,saves_used:ev.used,saves_left:S.saves,rest_days_kept:ev.rested||0});}
  else if(ev.type==='rested'){track('streak_rest_kept',{streak:ev.streak,rest_days_kept:ev.rested,workout_days_a_week:planDays(S)});}
  else{track('streak_lost',{streak_was:ev.was,repair_available:canRepair(S,ymd(new Date()))});}""")
s.rep("""  if(ev.type==='saved'){toast('Streak save used. Your '+ev.streak+'-day streak is safe.');}
  else if(canRepair(S,ymd(new Date()))&&$('scrim').hidden&&!SS){openRepair('auto');}""","""  if(ev.type==='saved'){toast('Streak save used. Your '+ev.streak+'-day streak is safe.');}
  else if(ev.type==='rested'){toast((ev.rested===1?'Rest day kept.':ev.rested+' rest days kept.')+' Your streak is '+ev.streak+'.');}
  else if(canRepair(S,ymd(new Date()))&&$('scrim').hidden&&!SS){openRepair('auto');}""")
s.rep("""  $('chipStreak').classList.toggle('risk',S.streak>0&&!doneToday());""","""  /* at risk only when a day without a workout would cost something: no rest day left this week, no pause */
  const tn=dayNum(ymd(new Date()));$('chipStreak').classList.toggle('risk',S.streak>0&&!doneToday()&&!paused(S,tn)&&restLeft(S,tn)===0);""")
s.rep("""const on=(S.xpByDate[fromDayNum(ws+i)]||0)>0,td=ws+i===t;wk+='<span><i class="'+(td?(done?'on done':'due'):(on?'on':''))+'"></i>'+d+'</span>';""","""const on=(S.xpByDate[fromDayNum(ws+i)]||0)>0,td=ws+i===t,rs=!on&&S.rest.indexOf(ws+i)>-1;wk+='<span><i class="'+(td?(done?'on done':'due'):(on?'on':(rs?'rest':'')))+'"></i>'+d+'</span>';""")

# the comeback sheet replaces paid repair
old=s.s[s.s.index("function openRepair(src){"):s.s.index("function testerLine(){")]
new='''function openRepair(src){
  if(!S.lost){return;}
  const was=S.lost.was,t=dayNum(ymd(new Date())),lastDay=t-S.lost.day>=1;
  track('streak_repair_offered',{streak_was:was,source:src||'you_tab',repair_available:true});
  openSheet('<h2 class="h1">Your '+was+'-day streak ended</h2>'+
    '<p class="sub">Never miss twice. Finish '+COMEBACK_MIN+' minutes '+(lastDay?'today':'today or tomorrow')+' and all '+was+' days come back.</p>'+
    '<button class="btn primary wide" data-a="fix">Start the comeback</button><button class="btn wide" data-a="x">Start a new streak</button>','repair',function(el){
    el.addEventListener('click',function(e){
      const b=e.target.closest('[data-a]');if(!b){return;}
      closeSheet();
      if(b.dataset.a==='fix'){
        /* the comeback is a workout of 5 minutes or more: today's length is raised to that if it was shorter */
        const today=ymd(new Date());if(buildPlan(S,cur(),seasonOpen(),dayNum(today)).mins<COMEBACK_MIN){S.today={d:today,mins:COMEBACK_MIN};save();renderAll();}
        track('streak_comeback_started',{streak_was:was});primeAudio();startBuzz();startSession(cur(),false,'comeback');
      }else if(b.dataset.a==='x'){track('streak_repair_declined',{streak_was:was});}
    });
  });
}
/* a pause for sickness, injury or travel: the streak neither grows nor breaks while it runs, and a workout ends it */
const MONTHS='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function dayShort(n){const a=fromDayNum(n).split('-');return MONTHS[+a[1]-1]+' '+(+a[2]);}
function openPause(){
  openSheet('<h2 class="h1">Pause your streak</h2><p class="sub">For sickness, injury or travel. While it is paused your streak does not grow and cannot break. A workout ends the pause.</p>'+
    '<div class="choices">'+[3,7,14,30].map(function(n){return '<button class="choice" data-p="'+n+'">'+n+' days</button>';}).join('')+'</div><button class="link mlink" data-a="x">Not now</button>','pause',function(el){
    el.addEventListener('click',function(e){
      const p=e.target.closest('[data-p]'),x=e.target.closest('[data-a="x"]');if(!p&&!x){return;}
      closeSheet();
      if(p){const u=pauseStreak(S,ymd(new Date()),+p.dataset.p);save();renderAll();toast('Streak paused until '+dayShort(u.until)+'.');track('streak_paused',{days:+p.dataset.p,streak:S.streak});}
    });
  });
}
'''
s.rep(old,new)

# the streak sheet: rest days named, the plan in view, a pause
s.rep("""  const line=!lit?(S.best>0?'You reached '+S.best+' days before. Light it again today.':'One workout lights it.'):(done?'Safe for today. Tomorrow makes it '+(n+1)+'.':'Work out today to make it '+(n+1)+'. Miss a day and it goes out.');""","""  const tn=dayNum(ymd(new Date())),rl=restLeft(S,tn),psd=paused(S,tn);
  const line=psd?'Paused until '+dayShort(S.pause.until)+'. It will not grow or break.':(!lit?(S.best>0?'You reached '+S.best+' days before. Light it again today.':'One workout lights it.'):(done?'Safe for today. Tomorrow makes it '+(n+1)+'.':'Work out today to make it '+(n+1)+'.'+(rl>0?' Or rest: '+rl+(rl===1?' rest day':' rest days')+' left this week.':' No rest days left this week.')));""")
s.rep("""  facts.push(S.saves+(S.saves===1?' streak save':' streak saves')+(S.saves>0?', each covers a missed day':''));
  if(lit&&!done){facts.push(hrs+(hrs===1?' hour':' hours')+' left today');}""","""  facts.push(S.saves+(S.saves===1?' streak save':' streak saves')+(S.saves>0?', each covers a missed day':''));
  if(lit&&!done&&!psd&&rl===0){facts.push(hrs+(hrs===1?' hour':' hours')+' left today');}""")
s.rep("""    '<p class="sw-facts">'+facts.join(' · ')+'</p>'+
    (done?'<button class="btn wide" data-a="x">Done for today</button>':'<button class="btn primary wide" data-a="go">Start workout</button>')+'</div>','streak',function(el){""","""    '<p class="sw-facts">'+facts.join(' · ')+'</p>'+
    '<div class="sw-plan"><span>Workout days a week</span><span class="lvstep"><button class="k-step" data-d="-1" aria-label="One day fewer">'+ICON.minus+'</button><b id="swDays">'+planDays(S)+'</b><button class="k-step" data-d="1" aria-label="One day more">'+ICON.plus+'</button></span></div>'+
    (done?'<button class="btn wide" data-a="x">Done for today</button>':'<button class="btn primary wide" data-a="go">Start workout</button>')+
    (psd?'<button class="link sw-pause" data-a="resume">Resume my streak now</button>':'<button class="link sw-pause" data-a="pause">Pause for sickness, injury or travel</button>')+'</div>','streak',function(el){""")
s.rep("""    sheetStop=function(){stop();};
    el.addEventListener('click',function(e){
      const b=e.target.closest('[data-a]');if(!b){return;}
      closeSheet();
      if(b.dataset.a==='go'){primeAudio();startBuzz();startSession(cur(),false,'streak');}
    });""","""    sheetStop=function(){stop();};
    el.addEventListener('click',function(e){
      const dd=e.target.closest('[data-d]');
      if(dd){   /* the plan: workout days a week, 2 to 7. The rest of the week is rest, and rest keeps the streak. */
        const v=Math.max(2,Math.min(7,planDays(S)+(+dd.dataset.d)));if(v===planDays(S)){return;}
        S.days=v;save();sfx('tick');haptic(12);el.querySelector('#swDays').textContent=v;renderTop();track('plan_days_set',{workout_days_a_week:v});
        const r2=restLeft(S,tn),ln=el.querySelector('.sw-line');if(ln&&lit&&!done&&!psd){ln.textContent='Work out today to make it '+(n+1)+'.'+(r2>0?' Or rest: '+r2+(r2===1?' rest day':' rest days')+' left this week.':' No rest days left this week.');}
        return;
      }
      const b=e.target.closest('[data-a]');if(!b){return;}
      closeSheet();
      if(b.dataset.a==='go'){primeAudio();startBuzz();startSession(cur(),false,'streak');}
      else if(b.dataset.a==='pause'){openPause();}
      else if(b.dataset.a==='resume'){S.pause=null;save();renderAll();toast('Streak resumed.');track('streak_resumed',{streak:S.streak});}
    });""")

# You: three saves, and the comeback in place of "Repair"
s.rep("""aria-label="You hold '+S.saves+' of 2">'+[0,1].map(function(k){""","""aria-label="You hold '+S.saves+' of '+SAVES_MAX+'">'+[0,1,2].map(function(k){""")
s.rep("""</div><p class="sub" style="margin-top:8px">One covers a missed day.</p>'+""","""</div><p class="sub" style="margin-top:8px">One covers a missed day. A perfect week earns one.</p>'+""")
s.rep("""<span>Your '+S.lost.was+'-day streak ended</span><b>Repair</b></button>""","""<span>Your '+S.lost.was+'-day streak ended</span><b>Come back</b></button>""")
s.rep("RUNGS:RUNGS,rungAt:rungAt,","RUNGS:RUNGS,rungAt:rungAt,planDays:planDays,restLeft:restLeft,paused:paused,pauseStreak:pauseStreak,wkStart:wkStart,XP_DAY_CAP:XP_DAY_CAP,SAVES_MAX:SAVES_MAX,")
s.rep("const APP_VERSION='0.22.0';","const APP_VERSION='0.23.0';")

# ---------- styles ----------
last=s.s.rfind('</style>')
s.s=s.s[:last]+'''/* ---- the kept-plan streak (0.23.0) ---- */
.week i.rest{background:var(--rail)}
.sw-plan{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;max-width:340px;margin-top:14px;padding:4px 4px 4px 16px;border-radius:18px;background:var(--surface);font:600 15px/1.2 var(--body);text-align:left}
.sw-plan .lvstep b{min-width:30px;font:900 21px/1 var(--display)}
.sw .sw-pause{margin-top:2px;font-size:14px;color:var(--mute)}
@media (max-height:700px){.sw-hero{height:104px}.sw-plan{margin-top:8px}.sw-goal{margin-top:10px}}
'''+s.s[last:]
s.save()
