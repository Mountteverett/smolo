# 0.25.0, part 2 (Everett, Dec 10 08:48: "nothing pushing them forward when the workout gets really hard").
# A push that is shown, not only said, at the two points where people stop:
#  - the last stretch of a set: the count turns into "3 to go", "2 to go", "last one" and the bar turns hi-vis (goal gradient: effort rises as the end comes into view);
#  - a max set: past the working amount the label names the mark to beat (the person's own best), and passing it flips the number to "new best"
#    (seeing one's own progress, and a standard just above reach).
import sys
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()
s.rep("""  const sn=sideNoun(SS.steps[SS.i].mv),num=String(p.per?(k%p.per)+1:k+1),unit=p.open?'all you have':(p.wait?'switch to your right '+sn:(p.per?'of '+p.per+(k<p.per?', left ':', right ')+sn:'of '+p.n));
  sidesAt(p.per?((p.wait||k>=p.per)?2:1):0);""","""  const sn=sideNoun(SS.steps[SS.i].mv),num=String(p.per?(k%p.per)+1:k+1);
  let unit=p.open?'all you have':(p.wait?'switch to your right '+sn:(p.per?'of '+p.per+(k<p.per?', left ':', right ')+sn:'of '+p.n));
  /* the push (0.25.0). The last stretch of a set counts down in words and the bar turns hi-vis. In a max set the label names the mark to
     beat once the working amount is behind: the person's own best, then "new best" the moment it falls. */
  const c=k+1,best=p.open?(S.top[SS.steps[SS.i].id]||0):0,togo=p.open||p.wait?99:(p.per?p.per-(k%p.per):p.n-k);
  if(p.open){
    if(c>p.goal){unit=best>p.goal&&c<=best?'past your set. Best is '+best:(best?'new best':'past your set');}
    if(c===p.goal+1&&!p.saidSet){p.saidSet=true;say('That was your set. These are extra.',2600);}
    if(best&&c===best+1&&!p.saidBest){p.saidBest=true;say('New best.',2600);sfx('tick');haptic(20);}
  }else if(togo<=3&&(p.per||p.n)>=6){unit=(togo===1?'last one':togo+' to go')+(p.per?(k<p.per?', left ':', right ')+sn:'');}
  $('sBody').classList.toggle('last',togo<=3&&(p.per||p.n)>=6);N.classList.toggle('best',!!(best&&c>best));
  sidesAt(p.per?((p.wait||k>=p.per)?2:1):0);""")
s.rep("""        SS.count=Math.floor((Date.now()-t1)/1000);N.textContent=SS.count;
        if(st.max&&SS.count>=Math.max(180,st.amt*3)){clearTick();st.auto=true;finishStep(true,st.amt);}""","""        SS.count=Math.floor((Date.now()-t1)/1000);N.textContent=SS.count;
        if(st.max){   /* a max hold: the same marks as a max set, in seconds */
          const best=S.top[st.id]||0,u=SS.count<=st.amt?'seconds held':(best>st.amt&&SS.count<=best?'past your set. Best is '+best:(best?'new best':'past your set'));
          if(U.textContent!==u){U.textContent=u;}
          N.classList.toggle('best',!!(best&&SS.count>best));
          if(SS.count===st.amt+1&&!st.saidSet){st.saidSet=true;say('That was your set. This is extra.',2600);}
          if(best&&SS.count===best+1&&!st.saidBest){st.saidBest=true;say('New best.',2600);sfx('tick');haptic(20);}
        }
        if(st.max&&SS.count>=Math.max(180,st.amt*3)){clearTick();st.auto=true;finishStep(true,st.amt);}""")
s.rep("""        N.textContent=c;if(c<=3){sfx('count');}""","""        N.textContent=c;if(c<=3){sfx('count');}
        if(c<=5&&st.amt>=15){$('sBody').classList.add('last');}""")
s.rep("""$('session').classList.remove('paused');$('sBody').classList.remove('counting','running');""","""$('session').classList.remove('paused');$('sBody').classList.remove('counting','running','last');""")
last=s.s.rfind('</style>')
s.s=s.s[:last]+'''/* ---- the push (0.25.0): the last stretch and a new best are shown, not only said ---- */
.s-body.last .meter i{background:var(--accent);box-shadow:inset 0 0 0 1.5px var(--ink)}
.s-body.last .dose span{color:var(--ink);font-weight:700}
.dose b.best{border-radius:14px;background:var(--accent);color:var(--on-accent);box-shadow:0 0 0 8px var(--accent)}
'''+s.s[last:]
s.save()
# (applied inline afterwards: the partner as pacer in max sets, see README 0.25.0)
