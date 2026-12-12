# 0.26.0 (2026-12-11, after build order 1 version 3, 3:25 PM). The workout comes before the questions; XP shows in Stats only;
# all-out sets wait for 30 workouts or the setting; the three marks of an all-out set are stone pebbles; unlocks show on their slot.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:120])); return
    s=s.replace(old,new)
def cut(a,b,new):
    """replace from a up to (not including) b"""
    global s
    if s.count(a)!=1: bad.append((s.count(a),1,a[:120])); return
    i=s.index(a)
    if s.find(b,i+len(a))<0: bad.append((0,1,'END '+b[:100])); return
    j=s.index(b,i+len(a)); s=s[:i]+new+s[j:]
# ================= setup: the workout first =================
R("first=!S.placed||S.setup===1,tests=!first&&!!(opt&&opt.tests),ans=[],off=first?2:0,","intro=!S.placed,first=!intro&&S.setup>0,tests=!first&&!intro&&!!(opt&&opt.tests),ans=[],off=first?1:0,")
R("track('checkin_opened',{source:src||'first_open',first_time:first});","track('checkin_opened',{source:src||'first_open',first_time:first||intro});")
R("  const big=function(k){return first?'<div class=\"ci-num\" aria-hidden=\"true\">'+bigNum(k)+'<span>of '+steps+'</span></div>':'';};",
  "  const big=function(k,solo){return (first||intro)?'<div class=\"ci-num\" aria-hidden=\"true\">'+bigNum(k)+(solo?'':'<span>of '+steps+'</span>')+'</div>':'';};")
R("  const html=function(){\n    const q=i-off;",
'''  const html=function(){
    const q=i-off;
    if(intro){
      /* the promise: one line, one button, nothing else to tap */
      if(i===0){
        return '<div class="pr"><div class="pr-top">'+WORDMARK+'<p>Small counts.</p></div><div class="pr-mid">'+bigNum(3)+pebSvg('ink','pr-smolo')+'<i class="pr-gnd"></i></div>'+
          '<h2 class="pr-line">Three minutes. That’s the whole workout.</h2></div>'+
          '<button class="btn primary wide" data-a="next">Start</button>';
      }
      /* the one question before the first workout: it sets that workout's level, and nothing else */
      return '<div class="ci-top"><h2 class="h1">Starting fresh or starting again?</h2></div>'+
        '<div class="ci-tiles one">'+[['fresh','Starting fresh'],['again','Starting again']].map(function(o){return '<button class="opt tile" data-begin="'+o[0]+'"><b>'+o[1]+'</b></button>';}).join('')+'</div>'+big(1,true)+foot(true,'');
    }''')
cut("    if(first&&i===W+1){\n      /* the program: the strip above","    if(first&&i===W){",
'''    if(first&&i===W+1){
      /* the program: the strip above, the first week, the next workout, and the pile with what has dropped so far */
      const c=cur(),m=S.tune.mins||timeRest(),d=planDays(S),names=[],fl=floorOf(c),nst=Math.max(0,Math.min(10,S.rung-fl*10)),done=doneToday(),slot=(c-1)%10,x=PILE_AT[slot][0]+1.5,y=PILE_AT[slot][1]-22;
      for(let k=1;k<=d;k++){names.push(dayName(rungAt(k).f).replace(/ day$/,''));}
      return '<div class="pg-pile">'+bigNum(c)+'<div class="pilehost">'+pileMarkup(nst,{today:slot,smolo:!done})+
          (done?'':'<button class="smolo" data-a="begin" aria-label="Start '+m+' min" style="left:'+((x+3)/108*100).toFixed(2)+'%;top:'+((y+27)/105*100).toFixed(2)+'%"></button>')+'</div></div>'+
        '<p class="pg-k">Your first week</p><div class="week pg-week" role="img" aria-label="'+d+' workouts: '+names.join(', ')+'">'+names.map(function(nm,k){return '<span'+(k===S.rung?' class="td"':'')+'>'+weekPeb(k<S.rung?'stone':(k===S.rung&&!done?'due':'none'))+nm+'</span>';}).join('')+'</div>'+
        '<p class="pg-k">'+(done?'Next':'Today')+'</p><p class="pg-today">'+titleAt(c)+', '+m+' min</p>'+
        (done?'<button class="btn primary wide" data-a="fin" style="margin-top:14px">Done</button>':'<button class="btn primary wide" data-a="begin" style="margin-top:14px">Start '+m+' min</button>')+
        '<div class="ci-foot"><button class="link" data-a="back">Back</button><span></span></div>';
    }
''')
cut("    if(q<0){\n      /* the promise: one line, one button, nothing else to tap */","    const c=CHECKIN[q];","")
R("    const mark=function(){const st=$('pgStrip');if(st){st.hidden=i===0;paintStrip(null);}};","    const mark=function(){const st=$('pgStrip');if(st){st.hidden=false;paintStrip(null);}};")
R("      if(gl){toggleGoal(gl.dataset.goal,'checkin');",
'''      const bg=e.target.closest('[data-begin]');
      if(bg){
        /* fresh is Starter, again is Beginner. The first workout is low impact, because jumping has not been asked about yet. */
        const l=bg.dataset.begin==='again'?1:0,name=LV_NAMES[l].toLowerCase();
        S.lv={push:l,legs:l,core:l,cardio:l};S.soft=true;S.based=false;S.placed=true;S.setup=2;S.mode='program';if(!S.program){S.program={mins:0};}if(!prepKnown){S.prep.cool=30;prepKnown=true;}
        save();track('placement_chosen',{level:name,start:bg.dataset.begin,first_time:true,after_reset:S.epoch>0,low_impact:true});setPerson({starting_level:name});syncPerson();
        primeAudio();sfx('tick',NOTE.E5);startBuzz();leave();renderAll();startSession(cur(),false,'first_workout');return;
      }
      if(gl){toggleGoal(gl.dataset.goal,'checkin');''')
R("      else if(a==='x'){leave();renderAll();}","      else if(a==='x'){leave();renderAll();}\n      else if(a==='fin'){end('done',S.tune.mins);leave();renderAll();offerTests();}")
R("  b.setup=o.setup===1?1:0;","  b.setup=(o.setup===1||o.setup===2)?o.setup:0;   /* 1: the level questions are answered, the length is not; 2 (0.26.0): the first workout came first and the questions are still owed */")
# the tests are offered after the questions, not on the reward
R("maxBlock(r)+giftBlock(r)+whereBlock()+aimBlock()","maxBlock(r)+giftBlock(r)+aimBlock()")
R("function maxBlock(r){",
'''/* 0.26.0 (build order version 3): the on-the-spot tests are offered once the questions are done, never before a workout. */
function offerTests(){
  if(PB_KEYS.some(function(p){return S.pb[p[0]]!=null;})||!$('scrim').hidden){return;}
  track('tests_offered',{source:'after_questions'});
  openSheet('<h2 class="h1">Want your real numbers?</h2><p class="sub">Test a move now: push-ups, a wall sit or a plank. One set each.</p>'+
    '<button class="btn primary wide" data-a="go" style="margin-top:16px">Test a move</button><button class="btn wide" data-a="x" style="margin-top:8px">Not now</button>','tests',function(el){
    el.addEventListener('click',function(e){
      const b=e.target.closest('[data-a]');if(!b){return;}
      closeSheet();if(b.dataset.a==='go'){track('tests_opened',{source:'after_questions'});openCheckin('offer',{at:'where',tests:true});}
    });
  });
}
function maxBlock(r){''',1)
# the rest of the questions are offered on the reward while they are owed
R('''  act.innerHTML='<button class="btn primary wide" data-a="close">Done</button>'+
    (share?'<button class="btn wide" data-a="share" style="margin-top:8px">Share</button>':'')+
    (next?'<button class="link" data-a="next">Next pebble</button>':'');''',
'''  const owed=S.setup===2&&drop;
  if(owed){body.insertAdjacentHTML('beforeend','<p class="cue" id="rAsk">Seven quick questions shape your program.</p>');}
  act.innerHTML=owed?'<button class="btn primary wide" data-a="ask">Answer them</button><button class="link" data-a="asklater">Later</button>':
    '<button class="btn primary wide" data-a="close">Done</button>'+
    (share?'<button class="btn wide" data-a="share" style="margin-top:8px">Share</button>':'')+
    (next?'<button class="link" data-a="next">Next pebble</button>':'');''')
R("  else if(a==='where'){track('tests_opened',{source:'reward'});closeSession();openCheckin('reward',{at:'where',tests:true});}",
  "  else if(a==='ask'){track('questions_offer',{answer:'now'});closeSession();if($('scrim').hidden){openCheckin('first_pebble');}}\n"
  "  else if(a==='asklater'){S.setup=0;save();track('questions_offer',{answer:'later'});track('setup_finished',{how:'later',minutes:0});closeSession();}")
# ================= XP shows in Stats only =================
R('<button class="chip" id="chipXp" aria-label="0 XP. What XP means">','<button class="chip" id="chipXp" hidden aria-label="0 XP. What XP means">')
R("'<span><b id=\"xpUp\">+'+(REDUCED?r.xp:0)+'</b> XP'+(r.bonus?', doubled':'')+'</span></p>'+","'</p>'+")
R("else if(r.capped){note='Today’s XP is full. The workout still counts. Rest is part of the plan.';}","else if(r.capped){note='Extra work today. Rest is part of the plan.';}")
R("(r.giftXp?'You hold two already, so it became '+r.giftXp+' XP':'It covers one missed day')","(r.giftXp?'You already hold the most':'It covers one missed day')")
R("const sub=st==='done'?'':plan.label+', '+plan.mins+' min'+(bonus?', double XP':'');\n    const right=st==='done'?ICON.tick:(st==='now'?'<span class=\"here\">Start</span>':ICON.lock);\n    h+='<button class=\"trw '",
  "const sub=st==='done'?'':plan.label+', '+plan.mins+' min';\n    const right=st==='done'?ICON.tick:(st==='now'?'<span class=\"here\">Start</span>':ICON.lock);\n    h+='<button class=\"trw '")
R("  if(n%5===0){return 'Bonus pebble';}\n","")
R("    '<p class=\"sub\">Practice earns half XP.</p>'+\n","")
R("b.setAttribute('aria-label',b.textContent+(x&&b.classList.contains('primary')?', '+x.slice(1)+(b.classList.contains('dbl')?', doubled on this bonus pebble':''):''));","b.setAttribute('aria-label',b.textContent);")
R("<div class=\"stat\"><b>'+S.sessions+'</b><span>Workouts</span></div>","<div class=\"stat\"><b>'+S.sessions+'</b><span>Workouts</span></div><div class=\"stat\"><b>'+S.xp.toLocaleString('en-US')+'</b><span>XP</span></div>")
# ================= all-out sets wait =================
R("function markMax(p,st){\n  if(p.light||st.goal==='feel'||st.goal==='habit'){return p;}",
  "/* 0.26.0: all-out sets are for later. They stay off until 30 workouts are done, unless the person turns them on, or off, in Settings. */\n"
  "const ALLOUT_AFTER=30;\n"
  "function allOutOn(st){return !!st&&(st.allout===true||(st.allout==null&&(st.sessions||0)>=ALLOUT_AFTER));}\n"
  "function markMax(p,st){\n  if(!allOutOn(st)||p.light||st.goal==='feel'||st.goal==='habit'){return p;}")
R("pb:{},base:{},setup:0,tested:0,testedOn:'',","pb:{},base:{},setup:0,tested:0,testedOn:'',allout:null,")
R("  b.tested=Math.floor(num(o.tested,0,0,9));","  b.allout=o.allout===true?true:(o.allout===false?false:null);\n  b.tested=Math.floor(num(o.tested,0,0,9));")
R("    '<button class=\"rowbtn\" data-a=\"cheer\"><span>Encouragement</span>'+",
  "    '<button class=\"rowbtn\" data-a=\"allout\"><span>All-out sets</span>'+'<b class=\"sw'+(allOutOn(S)?' on':'')+'\" role=\"img\" aria-label=\"'+(allOutOn(S)?'On':'Off')+'\"><i></i></b>'+'</button>'+\n"
  "    '<button class=\"rowbtn\" data-a=\"cheer\"><span>Encouragement</span>'+")
R("    else if(b.dataset.a==='cheer'){","    else if(b.dataset.a==='allout'){S.allout=!allOutOn(S);save();track('allout_set',{on:S.allout,workouts:S.sessions});renderAll();haptic(12);}\n    else if(b.dataset.a==='cheer'){")
# the three marks are stone pebbles; the words are the build order's
R("(x[0]==='top'?pebIn('ink',true):pebIn('stone'))","pebIn('stone')")
R("names={set:'your set',best:'your best',top:who+'’s mark'}","names={set:'your set',best:'your best',top:who}")
R("if(c>top){unit=c<=T?who+'’s mark '+T:'past '+who;}","if(c>top){unit=c<=T?who+' does '+T:'past '+who;}")
R("(SS.count<T?who+'’s mark '+T:'past '+who)","(SS.count<T?who+' holds '+T:'past '+who)")
# ================= an unlock shows on the slot that gives it =================
R("pebIn(k<n?'stone':'slot')+(k===test&&k>=n?","pebIn(k<n?'stone':'slot')+(o.gifts&&o.gifts.indexOf(k)>-1&&k>=n&&k!==test?'<circle class=\"pl-gift\" cx=\"12\" cy=\"15\" r=\"2.6\"/>':'')+(k===test&&k>=n?")
R("function bigNum(n,id){","/* the slots of a stack whose pebble unlocks something */\nfunction giftSlots(fl){const out=[];for(let k=0;k<10;k++){const g=giftAt(fl*10+k+1);if(g&&g[0]!=='save'){out.push(k);}}return out;}\nfunction bigNum(n,id){")
R("pileMarkup(n,{today:slot,test:nextTestSlot(c),smolo:!done})","pileMarkup(n,{today:slot,test:nextTestSlot(c),gifts:giftSlots(fl),smolo:!done})")
R("pileMarkup(n,{today:doneToday()?-1:(c-1)%10,test:nextTestSlot(c),smolo:false})","pileMarkup(n,{today:doneToday()?-1:(c-1)%10,test:nextTestSlot(c),gifts:giftSlots(fl),smolo:false})")
# ================= the opening: the box opens first =================
R('<svg class="intro-m wm" id="introM" viewBox="0 0 165 24" fill="none" stroke-width="3">','<svg class="intro-m wm" id="introM" viewBox="0 0 165 24" fill="none" stroke-width="3"><rect class="wm-box" x="34.5" y="1.5" width="21" height="21"/>')
R("  if(first){box.classList.add('first');clack(.92,0);}\n  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,first?160:460));},first?1340:420));",
  "  if(first){box.classList.add('first');clack(1.06,0);}\n  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,first?140:460));},first?1380:420));")
HOLES_S='M8.25 13.3A2.45 2.45 0 1 0 13.15 13.3A2.45 2.45 0 1 0 8.25 13.3ZM15.25 13.3A2.45 2.45 0 1 0 20.15 13.3A2.45 2.45 0 1 0 15.25 13.3Z'
OUT='M0 14.82A8 8 0 0 1 6.65 6.94L18.74 4.86A4.5 4.5 0 0 1 24 9.3V20A4 4 0 0 1 20 24H5A5 5 0 0 1 0 19Z'
CSS='''
/* ---- 0.26.0, build order version 3 ---- */
.chip[hidden]{display:none}
.pl-gift{fill:none;stroke:var(--ink);stroke-width:1.6}
.mrk[data-k="top"].on .mrk-p{transform:none}
.wm-box{stroke:var(--ink);opacity:0}
.intro.first .wm-box{transform-box:fill-box;transform-origin:0 50%;animation:wmbox .34s var(--ease) backwards}
@keyframes wmbox{0%{opacity:1;transform:none}55%{opacity:1}100%{opacity:0;transform:scaleX(6.2)}}
.intro.first .wm-l{animation-delay:.16s}
.intro.first .wm-l:nth-of-type(2){animation-delay:.255s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.35s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.445s}
.intro.first .wm-l:nth-of-type(5){animation-delay:.54s}
.intro.first .pb{animation-delay:.82s}
.intro.first .intro-tag{animation-delay:1.12s}
/* the main button on Today carries the mark: ink on yellow, as on the icon. With it every quarter of Today holds a pebble. */
:root{--peb-mask-s:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='OUTHOLES'/%3E%3C/svg%3E")}
#todayBtn.primary[data-xp]::after{content:"";display:block;right:18px;width:22px;height:22px;padding:0;border-radius:0;background:var(--on-accent);-webkit-mask:var(--peb-mask-s) center/contain no-repeat;mask:var(--peb-mask-s) center/contain no-repeat;animation:none}
.ci-tiles.one .opt.tile{min-height:76px}
'''.replace('OUTHOLES',OUT+HOLES_S)
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))

# Added by hand after the first walk: the length chip shows only once the length has been answered in this run of the questions (lenSet).

# Added by hand after the first run of v26.mjs: the in-between font sizes it found on its stops are set to 16 or 13 px, and the trail's
# just-done flash (which was yellow) is off.

# fix66j, by hand (2026-12-11, after design.mjs ran on this build): no gradient for the empty chips (a dashed outline), the flying chip on the
# app's curve, the streak number readable when its chip is at risk (it was ink on ink), a 44 px tap target on the line that opens the Trail.
