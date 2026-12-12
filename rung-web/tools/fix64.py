# 0.25.3 (2026-12-10, night): a user's feedback Everett passed on at 20:30.
#   1. "It counts up and doesn't tell me what amt of reps i have": the all-out set (the max set) says what it is and what to beat.
#   2. The user did not know to press Done: that button says what it is for and beats with every rep.
#   3. Jumping jacks: the arms went straight up the body instead of out to the sides and overhead.
import sys
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

# ---------- version ----------
s.rep("const APP_VERSION='0.25.2';","const APP_VERSION='0.25.3';")

# ---------- 3. the jumping jack ----------
# The down pose hangs the arms a little clear of the trunk; the top pose brings the hands together over the head, as the cue has always said.
s.rep("""  jacks:{ms:1150,front:true,kf:[
    F({hd:[50,22.5],s:[50,29],h:[50,46],e1:[45.6,36.3],w1:[43.4,44.5],e2:[54.4,36.3],w2:[56.6,44.5],k1:[47.6,58.8],f1:[46.4,71.8],k2:[52.4,58.8],f2:[53.6,71.8]}),
    F({hd:[50,24],s:[50,30.5],h:[50,47.5],e1:[43.2,25.4],w1:[45.3,17.2],e2:[56.8,25.4],w2:[54.7,17.2],k1:[43.7,58.9],f1:[37.6,70.4],k2:[56.3,58.9],f2:[62.4,70.4]})]},""",
"""  /* 0.25.3: arc:true turns each arm about its shoulder between the two poses (see arcPose), so the hands sweep out to the sides and meet overhead */
  jacks:{ms:1150,front:true,arc:true,kf:[
    F({hd:[50,22.5],s:[50,29],h:[50,46],e1:[43.9,36.1],w1:[42.2,44.3],e2:[56.1,36.1],w2:[57.8,44.3],k1:[47.6,58.8],f1:[46.4,71.8],k2:[52.4,58.8],f2:[53.6,71.8]}),
    F({hd:[50,24],s:[50,30.5],h:[50,47.5],e1:[JACK_E1],w1:[JACK_W1],e2:[JACK_E2],w2:[JACK_W2],k1:[43.7,58.9],f1:[37.6,70.4],k2:[56.3,58.9],f2:[62.4,70.4]})]},""")
TOP=dict(JACK_E1='45.1,25',JACK_W1='49.2,17.6',JACK_E2='54.9,25',JACK_W2='50.8,17.6')
for k,v in TOP.items(): s.rep(k,v)

s.rep("""function lerpPose(a,b,t){const o={};for(const k in a){o[k]=[a[k][0]+(b[k][0]-a[k][0])*t,a[k][1]+(b[k][1]-a[k][1])*t];}return o;}""",
"""function lerpPose(a,b,t){const o={};for(const k in a){o[k]=[a[k][0]+(b[k][0]-a[k][0])*t,a[k][1]+(b[k][1]-a[k][1])*t];}return o;}
/* 0.25.3: arms that swing. Blending two poses joint by joint moves a hand in a straight line, so in a jumping jack the hands went straight up
   the body and the arm folded to nothing on the way: it read as arms swinging forward, not out to the sides. For a figure marked arc:true each
   arm is turned about its shoulder instead: upper arm, then forearm, each keeping its length and sweeping through the outside (screen left for
   arm 1, screen right for arm 2). The two poses themselves are drawn exactly as written. Front views only. */
function armOut(v,i){let a=Math.atan2(v[0],v[1])*180/Math.PI;if(i===1){if(a>90){a-=360;}}else if(a<-90){a+=360;}return a;}
function frontShoulders(p,B){
  const dx=p.h[0]-p.s[0],dy=p.h[1]-p.s[1],L=Math.hypot(dx,dy)||1e-6,u=[dx/L,dy/L],f=[u[1],-u[0]],c=[p.s[0]+u[0]*.9,p.s[1]+u[1]*.9];
  return [[c[0]-f[0]*4.6*B,c[1]-f[1]*4.6*B],[c[0]+f[0]*4.6*B,c[1]+f[1]*4.6*B]];
}
function arcPose(a,b,t,B){
  const o=lerpPose(a,b,t),sa=frontShoulders(a,B||1),sb=frontShoulders(b,B||1),so=frontShoulders(o,B||1),r=Math.PI/180;
  [1,2].forEach(function(i){
    let from=so[i-1];
    [['e'+i,''],['w'+i,'e'+i]].forEach(function(seg){
      const k=seg[0],pa=seg[1]?a[seg[1]]:sa[i-1],pb=seg[1]?b[seg[1]]:sb[i-1],va=[a[k][0]-pa[0],a[k][1]-pa[1]],vb=[b[k][0]-pb[0],b[k][1]-pb[1]];
      const a0=armOut(va,i),ang=(a0+(armOut(vb,i)-a0)*t)*r,l0=Math.hypot(va[0],va[1]),len=l0+(Math.hypot(vb[0],vb[1])-l0)*t;
      o[k]=[from[0]+len*Math.sin(ang),from[1]+len*Math.cos(ang)];from=o[k];
    });
  });
  return o;
}
function blendPose(fg,a,b,t,B){return fg.arc?arcPose(a,b,t,B):lerpPose(a,b,t);}""")
# From the front, raised arms are beside and behind the head, never in front of the face: the head is drawn over the arms. With the arms on top
# the figure read as seen from behind ("it's like the head is reversed").
s.rep("""const FRONT_ORDER=['lg2','st2','so2','fo2','lg1','st1','so1','fo1','nk','pe','to','H','ar2','sl2','ar1','sl1','W'];""",
"""const FRONT_ORDER=['lg2','st2','so2','fo2','lg1','st1','so1','fo1','nk','pe','to','ar2','sl2','ar1','sl1','H','W'];   /* 0.25.3: the head over the arms */""")
s.rep("""    let p=lerpPose(fg.kf[i],fg.kf[(i+1)%n],t);
    if(flip&&flip()){p=flipPose(p,fg.front,fg.mid);}""",
"""    let p=blendPose(fg,fg.kf[i],fg.kf[(i+1)%n],t,build);
    if(flip&&flip()){p=flipPose(p,fg.front,fg.mid);}""")
s.rep("""Object.assign(window.RungCore,{KITS:KITS,NOTE:NOTE,noteAt:noteAt,renderSfx:renderSfx,sfxLog:function(){return SFX_LOG;}});""",
"""Object.assign(window.RungCore,{KITS:KITS,NOTE:NOTE,noteAt:noteAt,renderSfx:renderSfx,sfxLog:function(){return SFX_LOG;},blendPose:blendPose,lerpPose:lerpPose});""")

# ---------- 1. the all-out set ----------
# its name, wherever a set is named
s.rep("""  if(st.max){return 'Max set';}""","""  if(st.max){return 'All out';}""")
s.rep("""'<b class="on">All you have</b>'""","""'<b class="on mx">All out</b>'""")
s.rep("""'<div class="rmax" id="rMax" role="list" aria-label="Max sets">'""","""'<div class="rmax" id="rMax" role="list" aria-label="All-out sets">'""")
s.rep("""      body.innerHTML='<p class="eyebrow">Max set</p><h2 class="s-name">How many?</h2>'+""","""      body.innerHTML='<p class="eyebrow">All out</p><h2 class="s-name">How many?</h2>'+""")
# what to beat, said before the set and all the way through it
s.rep("""function maxUnit(st){const best=S.top[st.id]||0,reps=st.kind==='reps';return best?'your best: '+(reps?best:fmtHold(best)):'aim past '+(reps?st.amt:st.amt+' sec');}""",
"""/* 0.25.3: an all-out set always names a number to beat. "Do your best" with nothing to aim at is the weakest goal there is; a set told to beat
   a number does more (goal setting, Locke and Latham). First the person's usual set, then their best, then the partner a fifth ahead. */
function maxUnit(st){const best=S.top[st.id]||0,reps=st.kind==='reps';return best>st.amt?'beat your best, '+(reps?best:fmtHold(best)):'beat your '+(reps?st.amt:fmtHold(st.amt));}
function maxMarks(st){
  const best=S.top[st.id]||0,reps=st.kind==='reps',top=Math.max(st.amt,best),T=top+(reps?Math.max(2,Math.round(top*.2)):Math.max(5,Math.round(top*.2/5)*5));
  const m=[['set',st.amt]];if(best>st.amt){m.push(['best',best]);}m.push(['top',T]);
  return {m:m,T:T,full:T/.9};
}
/* The bar under the count. On an all-out set it is a ladder on its side: the bar fills with every rep and each mark is a rung with its number
   under it (your set, your best, the partner's mark), lit as it is passed. */
function barMarkup(st){
  if(!st.max){return '<div class="meter" id="bar" hidden><i></i></div>';}
  const mk=maxMarks(st),who=charOf(S.char).name,names={set:'your set',best:'your best',top:who},u=st.kind==='reps'?'':' seconds';
  return '<div class="marks" id="marks" role="img" aria-label="Marks to beat: '+mk.m.map(function(x){return names[x[0]]+' '+x[1]+u;}).join(', ')+'"><div class="meter" id="bar"><i></i></div>'+
    mk.m.map(function(x){return '<span class="mrk" data-k="'+x[0]+'" data-v="'+x[1]+'" style="--at:'+(x[1]/mk.full*100).toFixed(2)+'%"><b>'+x[1]+'</b></span>';}).join('')+'</div>';
}
function marksAt(done){
  document.querySelectorAll('#marks .mrk').forEach(function(m){const on=done>=+m.dataset.v;if(on!==m.classList.contains('on')){m.classList.toggle('on',on);}});
}
/* two marks too close for both numbers to be read: the lower one keeps its rung and gives up its number */
function marksFit(){
  const ms=Array.prototype.slice.call(document.querySelectorAll('#marks .mrk'));
  for(let i=0;i<ms.length-1;i++){const a=ms[i].lastChild.getBoundingClientRect(),b=ms[i+1].lastChild.getBoundingClientRect();ms[i].classList.toggle('hid',a.width>0&&a.right>b.left-4);}
}
/* The one button that ends an all-out set. A counted set ends by itself, so here nothing on a plain "Done" said the person had to press it:
   it says what it is for, and a ring leaves it with each beep of the count-in and each rep after. */
function maxBtn(a){return '<button class="btn primary wide beat" data-a="'+a+'"><i class="ring" aria-hidden="true"></i>Tap when you’re done</button>';}
function beat(){
  const b=document.querySelector('#sActions .beat');if(!b||REDUCED){return;}
  [b,b.firstChild].forEach(function(e){e.classList.remove('go');});void b.offsetWidth;[b,b.firstChild].forEach(function(e){e.classList.add('go');});
}""")

# the move screen: the bar becomes the marks, the label is the mark to beat
s.rep("""        '<div class="dose"><b id="doseN">'+(st.max?'Max':st.amt)+'</b><span id="doseU">'+(st.max?maxUnit(st):repsUnit(mv))+'</span></div><div class="meter" id="bar" hidden><i></i></div><p class="cue">'+(st.max?'Your last set of these. Go to your last clean rep. ':'')+mv.cue+'</p>';""",
"""        '<div class="dose'+(st.max?' mx':'')+'"><b id="doseN">'+(st.max?'Max':st.amt)+'</b><span id="doseU">'+(st.max?maxUnit(st):repsUnit(mv))+'</span></div>'+barMarkup(st)+'<p class="cue">'+(st.max?'Your last set of these. As many clean reps as you can. ':'')+mv.cue+'</p>';""")
s.rep("""        '<div class="dose"><b id="doseN">'+(st.max?'Max':st.amt)+'</b><span id="doseU">'+(st.max?maxUnit(st):(st.sides?'seconds, '+(st.amt/2)+' a side':mv.unit))+'</span></div><div class="meter" id="bar" hidden><i></i></div><p class="cue">'+(st.max?'Your last hold. Stay until your form goes, then stop the clock. ':'')+mv.cue+'</p>'+thenMarkup(SS.i);""",
"""        '<div class="dose'+(st.max?' mx':'')+'"><b id="doseN">'+(st.max?'Max':st.amt)+'</b><span id="doseU">'+(st.max?maxUnit(st):(st.sides?'seconds, '+(st.amt/2)+' a side':mv.unit))+'</span></div>'+barMarkup(st)+'<p class="cue">'+(st.max?'Your last hold. Stay until your form goes, then tap. ':'')+mv.cue+'</p>'+thenMarkup(SS.i);""")
s.rep("""    if($('stage')){
      /* before a count starts, the figure moves at the pace the count will keep; a move held one side at a time turns over at the switch */
      SS.stop=runFig($('stage'),mv.fig,mv.name+' demonstration',st.g,{mood:moodNow(),""",
"""    if($('marks')){marksFit();}
    if($('stage')){
      /* before a count starts, the figure moves at the pace the count will keep; a move held one side at a time turns over at the switch */
      SS.stop=runFig($('stage'),mv.fig,mv.name+' demonstration',st.g,{mood:st.max?2:moodNow(),""")
# the rest before it says what is coming and what to beat
s.rep("""label=nx.kind==='test'?'check':amtText(nx)+(nx.mv.load?""","""label=nx.kind==='test'?'check':(nx.max?'All out. '+maxUnit(nx).replace(/^b/,'B'):amtText(nx))+(nx.mv.load?""")

# the count
# one number to beat at a time: the best when there is one (else the usual set), then the partner's mark
s.rep("""  let unit=p.open?'all you have':(p.wait?""","""  let unit=p.open?maxUnit(SS.steps[SS.i]):(p.wait?""")
s.rep("""    if(c>p.goal){unit=best>p.goal&&c<=best?'past your set. Best is '+best:(c<T?(best?'new best. ':'past your set. ')+who+' goes to '+T:'past '+who);}""",
"""    if(c>top){unit=c<=T?(best?'new best. ':'past your '+p.goal+'. ')+who+' goes to '+T:'past '+who;}""")
# the partner is passed when the rep after its mark begins, the same way a best is, so the rung and the words change together
s.rep("""    if(c===T&&!p.saidPast){p.saidPast=true;say('You outlasted me.',2600);}""","""    if(c===T+1&&!p.saidPast){p.saidPast=true;say('You outlasted me.',2600);}
    if(c===T+3&&!p.saidTap){p.saidTap=true;say('Tap the button when you stop.',3200);}   /* for someone who has stopped and is watching the count run on */""")
s.rep("""  const full=p.open?p.goal:p.n;
  if(B){B.firstChild.style.width=(Math.min(1,p.pos/full)*100).toFixed(1)+'%';}
  trailFill(p.pos/full);""",
"""  const full=p.open?p.goal:p.n;
  if(B){B.firstChild.style.width=(Math.min(1,p.pos/(p.open?p.full:full))*100).toFixed(1)+'%';}
  if(p.open){marksAt(k);}
  trailFill(p.pos/full);""")
s.rep("""      sfx('rep');
      const done=Math.floor(p.pos),left=p.n-done;""","""      sfx('rep');if(p.open){beat();}
      const done=Math.floor(p.pos),left=p.n-done;""")
s.rep("""wait:0,open:!!st.max,goal:st.amt};""","""wait:0,open:!!st.max,goal:st.amt,full:st.max?maxMarks(st).full:0};""")
s.rep("""  SS.stop=runFig($('stage'),mv.fig,mv.name+' demonstration',st.g,{mood:moodNow(),clock:function(){return SS&&SS.pc?pcPos()/rpl:0;},""",
"""  SS.stop=runFig($('stage'),mv.fig,mv.name+' demonstration',st.g,{mood:st.max?2:moodNow(),clock:function(){return SS&&SS.pc?pcPos()/rpl:0;},""")
s.rep("""  countdown(3,function(c){N.textContent=c;sfx('count');},null,function(){""","""  countdown(3,function(c){N.textContent=c;sfx('count');if(st.max){beat();}},null,function(){""")
s.rep("""  if(reps&&SS.pc&&SS.pc.open){act.innerHTML=paceRow(st.mv)+'<button class="btn primary wide" data-a="maxdone">Done</button>'+skip;return;}""",
"""  if(reps&&SS.pc&&SS.pc.open){act.innerHTML=paceRow(st.mv)+maxBtn('maxdone')+skip;return;}""")

# the hold
s.rep("""      const t1=Date.now();N.textContent='0';U.textContent='seconds held';
      $('sActions').innerHTML='<button class="btn primary wide" data-a="stophold">Stop</button>';
      SS.tick=setInterval(function(){
        if(!SS){return;}
        SS.count=Math.floor((Date.now()-t1)/1000);N.textContent=SS.count;""",
"""      const t1=Date.now(),mkFull=st.max?maxMarks(st).full:0;N.textContent='0';U.textContent=st.max?maxUnit(st):'seconds held';
      $('sActions').innerHTML=st.max?maxBtn('stophold'):'<button class="btn primary wide" data-a="stophold">Stop</button>';
      if(st.max){beat();}
      SS.tick=setInterval(function(){
        if(!SS){return;}
        const was=SS.count;
        SS.count=Math.floor((Date.now()-t1)/1000);N.textContent=SS.count;
        if(st.max){
          const B=$('bar');if(B){B.firstChild.style.width=(Math.min(1,(Date.now()-t1)/1000/mkFull)*100).toFixed(1)+'%';}
          marksAt(SS.count);if(SS.count!==was&&SS.count%2===0){beat();}
        }""")
s.rep("""            u=SS.count<=st.amt?'seconds held':(best>st.amt&&SS.count<=best?'past your set. Best is '+best:(SS.count<T?(best?'new best. ':'past your set. ')+who+' holds to '+T:'past '+who));""",
"""            u=SS.count<=top?maxUnit(st):(SS.count<T?(best?'new best. ':'past your '+fmtHold(st.amt)+'. ')+who+' holds to '+T:'past '+who);
          if(SS.count===T+10&&!st.saidTap){st.saidTap=true;say('Tap the button when you stop.',3200);}""")

# the card: ALL OUT takes the screen for a moment as the set begins, the way COOL DOWN does
s.rep("""  { const s0=SS.steps[SS.i];if(s0&&s0.part==='cool'&&SS.i>0&&SS.steps[SS.i-1].part!=='cool'){showCards([['COOL','DOWN']]);} }""",
"""  { const s0=SS.steps[SS.i];if(s0&&s0.part==='cool'&&SS.i>0&&SS.steps[SS.i-1].part!=='cool'){showCards([['COOL','DOWN']]);}else if(s0&&s0.max){showCards([['ALL','OUT']]);} }""")

# ---------- styles ----------
CSS="""
/* ---- 0.25.3: the all-out set. It is rare and it works differently (it ends when the person says so), so it does not look like any other set:
   a hi-vis pill, a bar that is a ladder of marks to beat, and a button that says what it is for and beats with the count. ---- */
.sides b.mx{background:var(--accent-bg,var(--accent));color:var(--on-accent)}
.dose.mx span{color:var(--ink);font-weight:700}
.marks{position:relative;flex:none;margin-top:14px;padding-bottom:24px}
.marks .meter{height:10px;margin-top:0;border-radius:5px;overflow:hidden}
.marks .meter i{border-radius:5px;background:var(--accent);box-shadow:inset 0 0 0 1.5px var(--ink)}
.mrk{position:absolute;left:var(--at);top:-4px;display:flex;flex-direction:column;align-items:center;width:0;pointer-events:none}
.mrk::before{content:"";flex:none;width:3px;height:18px;border-radius:2px;background:var(--mute)}
.mrk b{margin-top:5px;font:700 14px/1 var(--body);font-variant-numeric:tabular-nums;color:var(--mute)}
.mrk.on::before{background:var(--ink)}
.mrk.on b{color:var(--ink);animation:stamp .3s var(--ease)}
.mrk.hid b{visibility:hidden}
.btn.beat{position:relative}
.ring{position:absolute;inset:0;border-radius:18px;box-shadow:0 0 0 4px var(--ink);opacity:0;pointer-events:none}
.ring.go{animation:ping .9s var(--ease)}
.btn.beat.go{animation:swell .3s var(--ease)}
@keyframes ping{from{opacity:.85;transform:scale(1)}to{opacity:0;transform:scale(1.05,1.36)}}
@keyframes swell{40%{transform:scale(1.025)}}
.sides + .dose.mx{margin-top:16px}   /* clear of the block the number stands on once a best falls */
@media (prefers-reduced-motion:reduce){.mrk.on b,.ring.go,.btn.beat.go{animation:none}}
/* a short phone keeps the rungs and gives up their numbers: the words beside the count still name the one to beat */
@media (max-height:600px){.marks{margin-top:8px;padding-bottom:8px}.mrk b{display:none}.sides + .dose.mx{margin-top:12px}.dose.mx b{font-size:72px}}
"""
i=s.s.rfind('</style>');assert i>0
s.s=s.s[:i]+CSS.strip('\n')+'\n'+s.s[i:]
s.save()
