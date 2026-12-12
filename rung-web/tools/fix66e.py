# 0.26.0, slice D (2026-12-11): setup as promise, then questions, then the program.
# The partner page becomes the promise. Every answer lands in a "Your program" strip as a chip (only for what the program uses today).
# The big number on every question is its step. The tests leave setup: they are offered on the reward after the first workout and once
# more on a later day. The program page shows the strip, the first week, the first workout and an empty pile with slot 1 marked.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:120])); return
    s=s.replace(old,new)
def between(a,b,new):
    global s
    if s.count(a)!=1: bad.append((s.count(a),1,a[:120])); return
    i=s.index(a)
    if s.find(b,i)<0: bad.append((0,1,'END '+b[:100])); return
    j=s.index(b,i); s=s[:i]+new+s[j:]
WM=('<path class="wm-l" d="M24 1.5H1.5V12H22.5V22.5H0"/><path class="wm-l" transform="translate(27 0)" d="M1.5 24V1.5H22.5V24M12 1.5V13.5"/>'
    '<path class="wm-l" transform="translate(54 0)" d="M1.5 1.5H22.5V22.5H1.5Z"/><path class="wm-l" transform="translate(81 0)" d="M1.5 0V22.5H24"/>')
R("function pebSvg(kind,cls){","/* the wordmark: S M O L in the line lettering, one stroke apart, and the pebble as its last letter */\nconst WORDMARK='<svg class=\"wm\" viewBox=\"0 0 132 24\" aria-hidden=\"true\" fill=\"none\" stroke-width=\"3\">"+WM+"<g transform=\"translate(108 0)\">'+pebIn('ink')+'</g></svg>';\nfunction pebSvg(kind,cls){")
# ---------- state: how often the tests have been offered ----------
R("pb:{},base:{},setup:0,","pb:{},base:{},setup:0,tested:0,testedOn:'',")
R("  b.setup=o.setup===1?1:0;","  b.setup=o.setup===1?1:0;\n  b.tested=Math.floor(num(o.tested,0,0,9));b.testedOn=typeof o.testedOn==='string'?o.testedOn.slice(0,10):'';")
# ---------- the flow ----------
R("const resumed=!!(opt&&opt.at==='where'),first=!S.placed||S.setup===1,ans=[],off=first?2:0,W=off+CHECKIN.length,n=W+(first?3:1),",
  "const resumed=!!(opt&&opt.at==='where'),first=!S.placed||S.setup===1,tests=!first&&!!(opt&&opt.tests),ans=[],off=first?2:0,W=off+CHECKIN.length,n=W+(first?2:1),steps=CHECKIN.length+2,")
R("  const html=function(){\n    const q=i-off;",
  "  /* the back plane of a question: its step, huge and quiet, never anything else */\n"
  "  const big=function(k){return first?'<div class=\"ci-num\" aria-hidden=\"true\">'+bigNum(k)+'<span>of '+steps+'</span></div>':'';};\n"
  "  const html=function(){\n    const q=i-off;")
between("    if(first&&i===W+2){","    if(first&&i===W+1){",
'''    if(first&&i===W+1){
      /* the program: the strip above, the first week, the first workout, and an empty pile with its first slot marked. Smolo starts it too. */
      const m=S.tune.mins||timeRest(),d=planDays(S),names=[],x=PILE_AT[0][0]+1.5,y=PILE_AT[0][1]-22;
      for(let k=1;k<=d;k++){names.push(dayName(rungAt(k).f).replace(/ day$/,''));}
      return '<div class="pg-pile">'+bigNum(1)+'<div class="pilehost">'+pileMarkup(0,{today:0})+
          '<button class="smolo" data-a="begin" aria-label="Start '+m+' min" style="left:'+((x+3)/108*100).toFixed(2)+'%;top:'+((y+27)/105*100).toFixed(2)+'%"></button></div></div>'+
        '<p class="pg-k">Your first week</p><div class="week pg-week" role="img" aria-label="'+d+' workouts: '+names.join(', ')+'">'+names.map(function(nm,k){return '<span'+(k?'':' class="td"')+'>'+weekPeb(k?'none':'due')+nm+'</span>';}).join('')+'</div>'+
        '<p class="pg-k">Today</p><p class="pg-today">'+dayName(rungAt(1).f)+', '+m+' min</p>'+
        '<button class="btn primary wide" data-a="begin" style="margin-top:14px">Start '+m+' min</button><div class="ci-foot"><button class="link" data-a="back">Back</button><button class="link" data-a="later">Later</button></div>';
    }
''')
R("    if(first&&i===W+1){\n      const f=[1,2,3,4].map(function(k){return rungAt(k).f;});","    if(first&&i===W){\n      const f=[1,2,3,4].map(function(k){return rungAt(k).f;});")
R("          return '<button class=\"opt tile\" data-mins=\"'+m+'\" aria-label=\"'+m+' minutes\"><span class=\"tpic\" aria-hidden=\"true\">'+ringPic(Math.round(m/30*100),true,''+m,'min')+'</span></button>';}).join('')+'</div>'+",
  "          return '<button class=\"opt tile\" data-mins=\"'+m+'\" aria-label=\"'+m+' minutes\"><span class=\"tpic\" aria-hidden=\"true\">'+ringPic(Math.round(m/30*100),true,''+m,'min')+'</span></button>';}).join('')+'</div>'+big(steps)+")
R("(first?'Test any of these now to log your real number.':LV_NAMES[all]+' moves overall.')","(tests?'Test any of these now to log your real number.':LV_NAMES[all]+' moves overall.')")
R("const l=lv[a[0]],mv=variantOf(EG[a[0]],tmp)[0],k=first?TEST[a[0]]:null,","const l=lv[a[0]],mv=variantOf(EG[a[0]],tmp)[0],k=tests?TEST[a[0]]:null,")
R("(first?'<button class=\"btn primary wide\" data-a=\"next\" style=\"margin-top:12px\">Next</button>':'<button class=\"btn primary wide\" data-a=\"go\" style=\"margin-top:12px\">Use these levels</button>')+foot(!resumed,'');",
  "(tests?'<button class=\"btn primary wide\" data-a=\"x\" style=\"margin-top:12px\">Done</button>':'<button class=\"btn primary wide\" data-a=\"go\" style=\"margin-top:12px\">Use these levels</button>')+foot(!resumed,'');")
R("<div class=\"ci-tiles two eight\">'+goalOpts(true)+'</div>'+\n        '<button class=\"btn wide'","<div class=\"ci-tiles two eight\">'+goalOpts(true)+'</div>'+big(1)+\n        '<button class=\"btn wide'")
between("    if(q<0){\n      return '<div class=\"ci-top\"><div class=\"ci-hello\">'","    const c=CHECKIN[q];",
'''    if(q<0){
      /* the promise: one line, one button, nothing else to tap */
      return '<div class="pr"><div class="pr-top">'+WORDMARK+'<p>Small counts.</p></div><div class="pr-mid">'+bigNum(3)+pebSvg('ink','pr-smolo')+'<i class="pr-gnd"></i></div>'+
        '<h2 class="pr-line">Three minutes. That’s the whole workout.</h2><p class="pr-sub">A few questions, then three minutes.</p></div>'+
        '<button class="btn primary wide" data-a="next">Start</button>';
    }
''')
R("      '<div class=\"ci-tiles '+(c.o.length>2?'two':'one')+'\">'+c.o.map(function(o,k){return '<button class=\"opt tile\" data-v=\"'+k+'\"'+(ans[q]===k?' aria-pressed=\"true\"':'')+'><span class=\"tpic\" aria-hidden=\"true\">'+qPic(c,k)+'</span><b>'+o[0]+'</b></button>';}).join('')+'</div>'+\n      foot(i>0,skip);",
  "      '<div class=\"ci-tiles '+(c.o.length>2?'two':'one')+'\">'+c.o.map(function(o,k){return '<button class=\"opt tile\" data-v=\"'+k+'\"'+(ans[q]===k?' aria-pressed=\"true\"':'')+'><span class=\"tpic\" aria-hidden=\"true\">'+qPic(c,k)+'</span><b>'+o[0]+'</b></button>';}).join('')+'</div>'+big(q+2)+\n      foot(i>0,skip);")
# ---------- the strip in place of the track ----------
R("  let dots='';for(let k=0;k<n;k++){dots+='<i></i>';}\n  openSheet('<div class=\"ci-track\"><span class=\"ci-run\" id=\"ciRun\" aria-hidden=\"true\"></span><div class=\"ci-dots\" aria-hidden=\"true\">'+dots+'</div></div><div class=\"ci-stage\">",
  "  const strip=first?'<div class=\"pg-strip\" id=\"pgStrip\" hidden><h2 class=\"pg-t\">Your program</h2><div class=\"pg-chips\">'+['goal','days','level','soft','mins'].map(function(k){return '<span class=\"pg-chip\" data-k=\"'+k+'\"></span>';}).join('')+'</div></div>':'';\n"
  "  openSheet(strip+'<div class=\"ci-stage\">")
between("    const run=$('ciRun');","    /* the pictures in the tiles: counts tick up dot by dot",
'''    const runner=function(){};
    /* The strip: what the program is built from, as chips. A chip exists only for something the program uses today: the lead reason, the
       days a week, the level, low impact if chosen, the length. A new chip travels from the answer that made it, on a short arc. */
    const chipText=function(k){
      if(k==='goal'){const g=goalLead();return g?g[1]:'';}
      if(k==='days'){return S.goals.length?planDays(S)+' days a week':'';}
      if(k==='level'){if(committed){return LV_NAMES[overallLv(S)];}const a=[ans[0],ans[1],ans[2]].filter(function(v){return v!=null;});return a.length?LV_NAMES[Math.round(a.reduce(function(p,v){return p+v;},0)/a.length)]:'';}
      if(k==='soft'){return (committed?S.soft:ans[4]===1)?'Low impact':'';}
      return S.program?(S.tune.mins||timeRest())+' min':'';
    };
    const fly=function(from,chip){
      const a=from.getBoundingClientRect(),b=chip.getBoundingClientRect(),ar=$('app').getBoundingClientRect(),g=document.createElement('span');
      const x0=a.left+a.width/2-b.width/2,y0=a.top+a.height/2-b.height/2;let over=false;
      g.className='pg-fly';g.setAttribute('aria-hidden','true');g.innerHTML='<i>'+chip.textContent+'</i>';
      g.style.cssText='left:'+(x0-ar.left).toFixed(1)+'px;top:'+(y0-ar.top).toFixed(1)+'px;--dx:'+(b.left-x0).toFixed(1)+'px;--dy:'+(b.top-y0).toFixed(1)+'px';
      const land=function(){if(over){return;}over=true;g.remove();chip.classList.add('on');};
      chip.classList.add('due');$('app').appendChild(g);g.addEventListener('animationend',function(e){if(e.target===g){land();}});setTimeout(land,520);
    };
    const paintStrip=function(from){
      const st=$('pgStrip');if(!st){return;}
      st.querySelectorAll('.pg-chip').forEach(function(c){
        const t=chipText(c.dataset.k),was=c.textContent;
        if(t===was){return;}
        c.textContent=t;c.classList.remove('due');
        if(!t){c.classList.remove('on');return;}
        if(!was&&from&&!REDUCED&&st.offsetHeight){fly(from,c);}else{c.classList.add('on');}
      });
    };
    const mark=function(){const st=$('pgStrip');if(st){st.hidden=i===0;paintStrip(null);}};
''')
R("if(gl){toggleGoal(gl.dataset.goal,'checkin');primeAudio();sfx('tick',NOTE.Cs5);haptic(12);goalMarks(el);return;}","if(gl){toggleGoal(gl.dataset.goal,'checkin');primeAudio();sfx('tick',NOTE.Cs5);haptic(12);goalMarks(el);paintStrip(gl);return;}")
R("if(first&&i===W){committed=false;commit();}paint(1);return;}","if(first&&i===W){committed=false;commit();}paintStrip(o);paint(1);return;}")
R("i++;primeAudio();sfx('tick',NOTE.E5);haptic(12);paint(1);return;\n      }\n      if(!b){return;}","i++;primeAudio();sfx('tick',NOTE.E5);haptic(12);paintStrip(mn);paint(1);return;\n      }\n      if(!b){return;}")
R("      if(a==='back'){i=Math.max(0,i-1);paint(-1);}","      if(a==='back'){i=Math.max(0,i-1);paint(-1);}\n      else if(a==='x'){leave();renderAll();}")
# a test taken from the levels page comes back to it
R("if(toSetup&&S.setup===1&&!quiet){renderAll();openCheckin('resume',{at:'where'});return;}","if(toSetup&&!quiet){renderAll();openCheckin('resume',{at:'where',tests:true});return;}")
# ---------- the tests, offered on the reward ----------
R("function maxBlock(r){",
'''/* 0.26.0: "Here's where you are right now" left setup. It is offered on the reward after the first workout, and once more on a later
   day if no test has been taken. */
function whereBlock(){
  if(!SS||SS.practice||SS.routine||SS.challenge){return '';}
  if(!SS.whereShown){
    const any=PB_KEYS.some(function(p){return S.pb[p[0]]!=null;}),today=ymd(new Date());
    if(any||!(S.tested===0||(S.tested===1&&S.testedOn!==today))){return '';}
    S.tested++;S.testedOn=today;saveLocal();SS.whereShown=true;track('tests_offered',{times:S.tested});
  }
  return '<div class="gift" id="rWhere"><div><b>Here’s where you are right now</b><span>Test a move to log your real number.</span></div><button class="btn mini" data-a="where">Test</button></div>';
}
function maxBlock(r){''')
R("'<div class=\"week\">'+weekDots()+'</div>'+maxBlock(r)+giftBlock(r)+aimBlock()+'<p class=\"cue\">'+note+'</p>'+workLine(r,false);","'<div class=\"week\">'+weekDots()+'</div>'+maxBlock(r)+giftBlock(r)+whereBlock()+aimBlock()+'<p class=\"cue\">'+note+'</p>'+workLine(r,false);")
R("  else if(a==='close'){closeSession();}","  else if(a==='close'){closeSession();}\n  else if(a==='where'){track('tests_opened',{source:'reward'});closeSession();openCheckin('reward',{at:'where',tests:true});}")
# ---------- styles ----------
CSS='''
/* ---- 0.26.0: setup ---- */
.pg-strip{flex:none}
.pg-strip[hidden]{display:none}
.pg-t{font:500 13px/1.3 var(--body);color:var(--mute)}
.pg-chips{display:flex;flex-wrap:wrap;gap:6px;min-height:32px;margin-top:6px}
.pg-chip{display:inline-flex;align-items:center;height:32px;min-width:64px;padding:0 12px;border-radius:999px;font:600 13px/1 var(--body);color:transparent;box-shadow:inset 0 0 0 1.5px var(--rail);white-space:nowrap}
.pg-chip:empty{box-shadow:none;background:repeating-linear-gradient(90deg,var(--rail) 0 4px,transparent 4px 8px) 0 0/100% 1.5px no-repeat,repeating-linear-gradient(90deg,var(--rail) 0 4px,transparent 4px 8px) 0 100%/100% 1.5px no-repeat;opacity:.7}
.pg-chip[data-k="soft"]:empty{display:none}
.pg-chip.on{color:var(--ink);background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--ink);animation:chipin .22s var(--ease)}
@keyframes chipin{from{transform:scale(.9)}to{transform:none}}
.pg-fly{position:absolute;z-index:80;pointer-events:none;animation:flyx .46s linear forwards}
.pg-fly i{display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:999px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--ink);font:600 13px/1 var(--body);font-style:normal;white-space:nowrap;animation:flyy .46s cubic-bezier(.3,-.5,.7,1) forwards}
@keyframes flyx{to{transform:translateX(var(--dx))}}
@keyframes flyy{to{transform:translateY(var(--dy))}}
.ci-num{position:relative;flex:1 1 0;min-height:0;container-type:size;pointer-events:none}
.ci-num span{position:absolute;right:calc(min(132cqh,200cqw)*.5 + 10px);bottom:6px;font:500 13px/1 var(--body);color:var(--mute)}
.ci-pane:has(.ci-num) .ci-tiles{flex:0 1 auto;grid-auto-rows:minmax(60px,auto)}
.ci-pane:has(.ci-num) .ci-tiles.six{grid-auto-rows:auto}
.ci-pane .h1{font:700 16px/1.3 var(--body);letter-spacing:0}
.ci-pane .sub{font-size:13px}
.ci-pane .opt.tile b{font-size:16px}
.pr{flex:1;min-height:0;display:flex;flex-direction:column}
.pr-top .wm{width:132px;height:24px;overflow:visible}
.pr-top p{margin-top:8px;font:500 13px/1.3 var(--body);color:var(--mute)}
.pr-mid{position:relative;flex:1;min-height:120px;container-type:size}
.pr-smolo{position:absolute;left:4%;bottom:0;z-index:1;width:auto;height:34%;aspect-ratio:1;--pb-hole:var(--bg)}
.pr-gnd{position:absolute;left:0;right:0;bottom:0;height:2px;border-radius:1px;background:var(--rail)}
.pr-line{margin-top:18px;font:700 16px/1.3 var(--body)}
.pr-sub{margin:4px 0 18px;font:500 13px/1.4 var(--body);color:var(--mute)}
.pg-pile{position:relative;flex:1 1 0;min-height:120px;margin-top:10px;container-type:size}
.pg-pile .pilehost{position:absolute;left:0;bottom:0;height:min(100%,300px)}
.pg-k{margin-top:14px;font:500 13px/1.3 var(--body);color:var(--mute)}
.pg-week{justify-content:flex-start;gap:14px;margin-top:8px}
.pg-week span{flex:0 0 auto;font-size:13px}
.pg-today{margin-top:2px;font:700 16px/1.3 var(--body)}
@media (prefers-reduced-motion:reduce){.pg-chip.on{animation:none}}
'''
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))
