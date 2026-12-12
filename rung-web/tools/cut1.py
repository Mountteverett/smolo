# clean cut, step 2a: the league and XP. A saved XP number is ignored on load; the per-day record becomes "did" (workouts counted that day).
import re
from cut import Src
s=Src()
# ---------- the league ----------
s.del_between('<section class="tab" id="tab-league"','<section class="tab" id="tab-stats"')
s.del_between('  <button data-tab="league">','  <button data-tab="today"')
s.del_stmt("const RIVALS=")
s.del_fn('rivalXP'); s.del_fn('renderLeague')
s.rep("  if(TAB==='league'){renderLeague();}\n","")
s.rep("const TABS=['today','ladder','league','stats','you'];\n/* 0.26.0: the league's rivals are simulated, so the tab is hidden until they are real. One flag; the code and its suites are kept. */\nconst LEAGUE_ON=!!window.__rungLeague;","const TABS=['today','ladder','stats','you'];")
s.rep("  if(TABS.indexOf(t)<0||(t==='league'&&!LEAGUE_ON)){t='today';}","  if(TABS.indexOf(t)<0){t='today';}")
s.rep("const NAVO=['ladder','league','today','stats','you']","const NAVO=['ladder','today','stats','you']")
s.rep("\n  if(!LEAGUE_ON){const lb=$('nav').querySelector('[data-tab=\"league\"]');if(lb){lb.hidden=true;}}","")
print('league css:',s.del_css(r'\.board\b|\.zone\b|tab-league|\.nav button\[hidden\]'))
# ---------- XP ----------
s.rep("Ten pebbles make a stack. Workouts earn XP and keep a streak that counts the days your plan was kept.","Ten pebbles make a stack. A streak counts the days your plan was kept.")
s.rep('    <button class="chip" id="chipXp" hidden aria-label="0 XP. What XP means"><b id="xpN">0</b><span>XP</span></button>\n','')
print('xp css:',s.del_css(r'\[data-xp\]|\.xpop\b|\.xw\b|\.xw-|\.fv-xp\b|\.chip\[hidden\]'))
s.s=re.sub(r'@keyframes xpop\{[^{}]*\{[^{}]*\}\}\n?','',s.s,count=1)
s.rep("placed:false,intensity:1,rung:0,xp:0,streak:0,","placed:false,intensity:1,rung:0,streak:0,")
s.rep("joined:null,xpByDate:{},","joined:null,did:{},")
s.rep("b.xp=Math.floor(num(o.xp,0,0));","")
s.rep("  if(o.xpByDate&&typeof o.xpByDate==='object'){for(const k in o.xpByDate){if(re.test(k)){const v=Math.floor(num(o.xpByDate[k],0,0));if(v>0){b.xpByDate[k]=v;}}}}",
      "  /* the days a workout counted: date to how many. A save or an old RUNG1 code from before 0.26.0 kept XP by date; any XP that day means one. */\n"
      "  if(o.did&&typeof o.did==='object'){for(const k in o.did){if(re.test(k)){const v=Math.floor(num(o.did[k],0,0,99));if(v>0){b.did[k]=v;}}}}\n"
      "  else if(o.xpByDate&&typeof o.xpByDate==='object'){for(const k in o.xpByDate){if(re.test(k)&&num(o.xpByDate[k],0,0)>0){b.did[k]=1;}}}")
s.rep("SAVES_MAX=3,XP_DAY_CAP=600,COMEBACK_MIN=5;","SAVES_MAX=3,COMEBACK_MIN=5;")
i,k=s._fn_span('function complete(')
s.s=s.s[:i]+'''function complete(st,today,mins){
  const out={streakUp:false,earnedSave:false,back:0};
  const first=st.lastDone!==today;
  if(first){
    st.streak=(st.streak||0)+1;st.lastDone=today;out.streakUp=true;
    if(st.streak>st.best){st.best=st.streak;}
  }
  if(st.pause){st.pause=null;}   /* a workout ends a pause */
  if(st.joined==null){st.joined=dayNum(today);}
  st.did[today]=(st.did[today]||0)+1;st.sessions++;
  /* a perfect week: the day the week's workout days are all done, a streak save is earned */
  if(first){
    const t=dayNum(today),ws=wkStart(t);let n=0;
    for(let d=ws;d<=t;d++){if(d===t||(st.did[fromDayNum(d)]||0)>0){n++;}}
    if(n===planDays(st)&&st.saves<SAVES_MAX){st.saves++;out.earnedSave=true;}
  }
  if((mins||0)>=COMEBACK_MIN&&canRepair(st,today)){out.back=st.lost.was;repair(st,today);}
  return out;
}'''+s.s[k:]
s.rep("  if((remote.xp||0)!==(local.xp||0)){return (remote.xp||0)>(local.xp||0)?'remote':'local';}","  if((remote.sessions||0)!==(local.sessions||0)){return (remote.sessions||0)>(local.sessions||0)?'remote':'local';}")
s.del_fn('myWeekXP')
s.rep("rivalXP:rivalXP,myWeekXP:myWeekXP,","")
s.rep("XP_DAY_CAP:XP_DAY_CAP,","")
s.rep("xpFull:function(p,n,pr){return xpFull(p,n,pr);},","")
s.rep("xp_total:S.xp,","",2)
s.rep("for(const k in S.xpByDate){if(dayNum(k)<cut){delete S.xpByDate[k];}}","for(const k in S.did){if(dayNum(k)<cut){delete S.did[k];}}")
s.rep("(S.placed||S.xp>0)","(S.placed||S.sessions>0)")
s.rep("$('streakN').textContent=S.streak;$('xpN').textContent=S.xp;","$('streakN').textContent=S.streak;")
s.rep("$('chipXp').setAttribute('aria-label',S.xp+' XP. What XP means');","")
s.s=s.s.replace("S.xpByDate[","S.did[")
s.del_fn('openXp')
s.rep("  $('chipXp').addEventListener('click',function(){openXp('top_bar');});\n","")
s.rep("const b=$('todayBtn'),x=b.dataset.xp;b.setAttribute('aria-label',b.textContent);","const b=$('todayBtn');b.setAttribute('aria-label',b.textContent);")
s.rep("(unit||'XP')","(unit||'')")
s.rep("Start workout<span class=\"fv-xp\">+'+xpFull(plan,0,false)+' XP</span></button>'+","Start workout</button>'+")
s.rep("+st.xp+' XP and a '+st.streak+'-day streak.","+'and a '+st.streak+'-day streak.")
s.rep("This clears your pebbles, XP, streak and personal bests.","This clears your pebbles, streak and personal bests.")
s.rep("<div class=\"stat\"><b>'+S.xp.toLocaleString('en-US')+'</b><span>XP</span></div>","")
s.rep("<div class=\"stat\"><b>'+S.rung+'</b><span>Pebbles dropped</span></div></div>'+\n    '<h2 class=\"h2\">Beat your best</h2>","</div>'+\n    '<h2 class=\"h2\">Beat your best</h2>")
s.del_fn('xpFull'); s.del_fn('isBonus',comment=False)
s.rep("stop:null,xp:0,count:0,","stop:null,count:0,")
s.rep("if(st.done){SS.xp-=SS.practice?5:10;}","")
s.rep("  if(done){SS.xp+=SS.practice?5:10;}\n","")
s.rep("  let xp=SS.challenge?20:Math.max(5,Math.round(xpFull(P,SS.n,SS.practice&&!SS.routine)*did/(SS.steps.length||1)/5)*5);const res={xp:0,test:null,best:false,rounds:banked,of:circ?P.rounds:0};","  const res={test:null,best:false,rounds:banked,of:circ?P.rounds:0};")
s.rep("{S.pb[key]=test.val;res.best=true;xp+=20;}","{S.pb[key]=test.val;res.best=true;}")
s.rep("S.rung=SS.n;res.bonus=isBonus(SS.n);res.gift=giftAt(SS.n);","S.rung=SS.n;res.gift=giftAt(SS.n);")
s.rep("if(S.saves<SAVES_MAX){S.saves++;}else{xp+=100;res.giftXp=100;}","if(S.saves<SAVES_MAX){S.saves++;}else{res.giftFull=true;}")
s.rep("  const out=complete(S,today,xp,P.mins||0);xp=out.xp;","  const out=complete(S,today,P.mins||0);")
s.rep("  res.xp=xp;res.streakUp=out.streakUp;res.earnedSave=out.earnedSave;res.back=out.back;res.capped=out.capped;","  res.streakUp=out.streakUp;res.earnedSave=out.earnedSave;res.back=out.back;")
s.rep("xp_earned:xp,","")
s.rep("  else if(r.capped){note='Extra work today. Rest is part of the plan.';}\n","")
s.rep("(r.giftXp?'You already hold the most':","(r.giftFull?'You already hold the most':")
s.rep("is_bonus:isBonus(SS.n),","")
s.rep("plan=planFor(k),g=giftAt(k),bonus=isBonus(k);","plan=planFor(k),g=giftAt(k);")
s.rep("  if(days){bits.push('<span><b id=\"xpUp\">+'+(REDUCED?r.xp:0)+'</b> XP'+(r.bonus?', doubled':'')+'</span>');}\n","")
s.rep("  { const x=$('todayBtn'),v='+'+xpFull(plan,c,false)+' XP';if(x.dataset.xp&&x.dataset.xp!==v){x.classList.remove('xpop');void x.offsetWidth;x.classList.add('xpop');}x.dataset.xp=v;x.classList.toggle('dbl',isBonus(c));btnLabel(); }","  btnLabel();")
# the count-up of XP on the reward
s.s,n=re.subn(r"  if\(!REDUCED\)\{\n    const el=\$\('xpUp'\),t0=performance\.now\(\);\n    if\(el\)\{[^\n]*\n  \}\n","",s.s)
if n!=1: s.bad.append('xpUp block: %d'%n)
# the Today button carries the mark, as one plain rule
css='''
#todayBtn.primary::after{content:"";position:absolute;right:18px;top:50%;width:22px;height:22px;transform:translateY(-50%);background:var(--on-accent);-webkit-mask:var(--peb-mask-s) center/contain no-repeat;mask:var(--peb-mask-s) center/contain no-repeat}
'''
i=s.s.rindex('</style>'); s.s=s.s[:i]+css+s.s[i:]
s.save()
