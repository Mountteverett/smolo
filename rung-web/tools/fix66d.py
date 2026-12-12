# 0.26.0, slice C (2026-12-11): the pile, Today, the reward, the Trail and the clack.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:110])); return
    s=s.replace(old,new)
def between(a,b,new):
    global s
    if s.count(a)!=1: bad.append((s.count(a),1,a[:110])); return
    i=s.index(a)
    if s.find(b,i)<0: bad.append((0,1,'END '+b[:100])); return
    j=s.index(b,i); s=s[:i]+new+s[j:]
def fnrep(sig,new):
    global s
    if s.count(sig)!=1: bad.append((s.count(sig),1,sig[:110])); return
    i=s.index(sig); j=s.index('{',i); d=0
    for k in range(j,len(s)):
        if s[k]=='{': d+=1
        elif s[k]=='}':
            d-=1
            if d==0: break
    s=s[:i]+new.rstrip('\n')+s[k+1:]
# ---------- the pile ----------
R("function pebSvg(kind,cls){",
'''/* The pile. A stack is ten slots in rows of 4, 3, 2 and 1, filled from the bottom row, left to right; the tenth crowns it.
   n is how many have dropped. o.today is the slot waiting for today's pebble (Smolo, yellow, hangs over it unless o.smolo is false),
   o.test marks a slot whose workout holds a test, o.land is the one that just landed. */
const PILE_AT=(function(){const out=[];[4,3,2,1].forEach(function(n,r){for(let i=0;i<n;i++){out.push([r*13+i*26,51-r*17]);}});return out;})();
function pileMarkup(n,o){
  o=o||{};
  const today=o.today==null?-1:o.today,test=o.test==null?-1:o.test,land=o.land==null?-1:o.land;let h='';
  for(let k=0;k<10;k++){
    const p=PILE_AT[k];
    h+='<g class="pl'+(k===today?' now':'')+(k===land?' land':'')+'" transform="translate('+p[0]+' '+p[1]+')">'+pebIn(k<n?'stone':'slot')+(k===test&&k>=n?'<path class="pl-flag" d="M10 17.5V8h6.6l-1.9 2.3 1.9 2.3H10"/>':'')+'</g>';
  }
  return '<svg class="pile'+(o.cls?' '+o.cls:'')+'" viewBox="-3 -27 108 105" aria-hidden="true"><line class="pl-gnd" x1="-3" y1="76.5" x2="105" y2="76.5"/>'+h+
    (today>-1&&o.smolo!==false?'<g class="pl-smolo" transform="translate('+(PILE_AT[today][0]+1.5)+' '+(PILE_AT[today][1]-22)+')"><g class="pl-bob">'+pebIn('today')+'</g></g>':'')+'</svg>';
}
/* a huge quiet number for the back plane; --d is its digit count, so two and three digits still fit the width */
function bigNum(n,id){return '<b class="bignum"'+(id?' id="'+id+'"':'')+' aria-hidden="true" style="--d:'+String(n).length+'">'+n+'</b>';}
function pebSvg(kind,cls){''')
R("  const eyes=(kind==='today'||kind==='ink')?","  const eyes=(kind==='today'||kind==='ink'||kind==='mark')?")
# ---------- Today ----------
between('    <button class="prog" id="progBtn" aria-label="Open the trail">','    <button class="weekbtn" id="weekBtn"></button>',
'''    <div class="pilebox" id="pileBox">
      <span id="todayNumHost"></span>
      <button class="prog" id="progBtn" aria-label="Open the trail"><span class="prog-txt"><b id="todayEye">Pebble 1</b><span id="todaySec">Stack 1</span></span></button>
      <div class="pilehost" id="pileHost"></div>
    </div>
    <button class="tcard" id="todayCard" hidden><span class="tc-fig" id="tcFig"></span><span class="tc-cap" id="tcCap"></span><span class="tc-pips" id="tcPips" aria-hidden="true"></span></button>
''')
R('    <button class="weekbtn" id="weekBtn"></button>\n','    <button class="weekbtn" id="weekBtn"></button>\n    <div class="t-row"><h1 class="t-title" id="todayTitle">First shapes</h1><button class="lvchip" id="lvChip"></button></div>\n    <p class="t-sub" id="todaySub"></p>\n')
fnrep("function renderToday(){",
'''/* The first pebble of the current stack that holds a test, at or after the one to drop now: it is flagged in the pile. */
function nextTestSlot(c){
  const fl=floorOf(c);
  for(let n=c;n<=fl*10+10;n++){try{if(planFor(n).steps.some(function(st){return st.kind==='test';})){return (n-1)%10;}}catch(e){return -1;}}
  return -1;
}
function todayLabel(){
  if(doneToday()){return 'Drop another pebble';}
  if(!S.rung){let m=3;try{m=planFor(cur()).mins;}catch(e){}return 'Start '+m+' min';}
  return 'Drop today’s pebble';
}
function renderToday(){
  const c=cur(),btn=$('todayBtn');
  paintTodayCard(c);
  let gifts='';
  for(let k=0;k<10;k++){const n=floorOf(c)*10+k+1,gf=giftAt(n);if(gf&&n>S.rung){gifts+=' '+giftName(gf)+' at pebble '+n+'.';}}
  $('progBtn').setAttribute('aria-label','Pebble '+c+', '+floorName(floorOf(c)).toLowerCase()+'.'+gifts+' Open the trail');
  $('todayEye').textContent='Pebble '+c;$('todaySec').textContent=floorName(floorOf(c));
  /* with today done the page is about tomorrow, and says so in the title */
  $('todayTitle').textContent=(doneToday()&&!dialsOpen()?'Tomorrow: ':'')+titleAt(c);
  $('todaySub').textContent='';
  btn.textContent=todayLabel();btnLabel();   /* the label is what an iPhone answers with a tick */
  btn.classList.toggle('primary',!doneToday());
}
''')
fnrep("function paintTodayCard(c){",
'''/* Today in three planes (0.26.0). Back: the number of the pebble to drop, huge and quiet. Middle: the pile, today's slot empty, and Smolo,
   yellow, over it; a tap on Smolo starts the workout. Front: the button. With the dials open the pile gives its room to them. */
function paintTodayCard(c){
  const open=!c||dialsOpen(),card=$('todayCard'),wb=$('weekBtn'),done=doneToday();
  $('console').hidden=!open;$('tab-today').dataset.adj=open?'1':'0';$('tuneRow').setAttribute('aria-pressed',open?'true':'false');$('tuneHide').hidden=!open||!c;card.hidden=true;
  todayCardStop();fitConsole();
  wb.innerHTML='<span class="week" aria-hidden="true">'+weekPips()+'</span>';
  wb.setAttribute('aria-label',(done?'Today is done. ':'')+'This week. Open your streak');
  const box=$('pileBox');box.hidden=open;
  if(open||!c){return;}
  const fl=floorOf(c),n=Math.max(0,Math.min(10,S.rung-fl*10)),slot=(c-1)%10,x=PILE_AT[slot][0]+1.5,y=PILE_AT[slot][1]-22;
  $('todayNumHost').innerHTML=bigNum(c,'todayNum');
  $('pileHost').innerHTML=pileMarkup(n,{today:slot,test:nextTestSlot(c),smolo:!done})+
    (done?'':'<button class="smolo" id="smolo" aria-label="'+todayLabel()+'" style="left:'+((x+3)/108*100).toFixed(2)+'%;top:'+((y+27)/105*100).toFixed(2)+'%"></button>');
}
''')
# the week as seven small pebbles
fnrep("function weekPips(){",
'''function weekPeb(kind){return kind==='rest'?'<i class="wk-rest"></i>':'<svg class="wk-p" viewBox="0 0 24 24"><g class="pb pb-'+kind+'"><path class="pb-b" d="'+PEB_D+'"/></g></svg>';}
function weekPips(){
  const done=doneToday(),now=new Date(),t=dayNum(ymd(now)),ws=weekStartNum(now);let wk='';
  ['M','T','W','T','F','S','S'].forEach(function(d,i){const on=(S.xpByDate[fromDayNum(ws+i)]||0)>0,td=ws+i===t,rs=!on&&S.rest.indexOf(ws+i)>-1;wk+='<span'+(td?' class="td"':'')+'>'+weekPeb(td?(done?'solid':'due'):(on?'stone':(rs?'rest':'none')))+d+'</span>';});
  return wk;
}
''')
fnrep("function weekDots(){",
'''function weekDots(){
  const now=new Date(),t=dayNum(ymd(now)),ws=weekStartNum(now);let h='';
  ['M','T','W','T','F','S','S'].forEach((d,i)=>{
    const on=(S.xpByDate[fromDayNum(ws+i)]||0)>0,td=ws+i===t;
    h+='<span'+(td?' class="td"':'')+'>'+weekPeb(td?(on?'solid':'due'):(on?'stone':'none'))+d+'</span>';
  });
  return h;
}
''')
R("$('progBtn').addEventListener('click',function(){goTab('ladder');});","$('progBtn').addEventListener('click',function(){goTab('ladder');});\n  $('pileHost').addEventListener('click',function(e){if(e.target.closest('#smolo')){$('todayBtn').click();}});")
# ---------- the reward ----------
R('''  body.innerHTML='<canvas class="burst" id="burst"></canvas><div class="rewtop"><div><p class="eyebrow">'+(SS.challenge?titleOf(SS.r):(SS.routine?SS.rt.name+' done':(SS.practice?'Practice logged':'Pebble '+SS.n+' dropped'+(r.floor?'. '+r.floor+' done':''))))+'</p>'+
    '<div class="dose" id="rHero">'+(days?'<b>'+S.streak+'</b><span class="streakline">day streak'+aimOf()+'</span>':'<b>+'+r.xp+'</b><span>XP</span>')+'</div></div><div class="stage short" id="stage"></div></div>'+
    '<div class="week">'+weekDots()+'</div>'+maxBlock(r)+giftBlock(r)+aimBlock()+'<p class="cue">'+note+'</p>'+workLine(r,days);''',
'''  /* 0.26.0: the pebble drops into its slot, with its number huge behind it. A full stack settles, then shrinks beside its name. */
  const drop=!SS.practice&&!SS.routine&&!SS.challenge,slot=drop?(SS.n-1)%10:-1,fl=floorOf(drop?SS.n:Math.max(1,S.rung)),full=drop&&slot===9;
  body.innerHTML='<div class="rw-pile'+(full?' full':'')+'" id="rwPile">'+bigNum(drop?SS.n:Math.max(1,S.rung))+'<div class="pilehost">'+pileMarkup(drop?slot+1:Math.max(0,Math.min(10,S.rung-fl*10)),{land:slot,smolo:false})+'</div></div>'+
    '<p class="rw-line" id="rHero"><b>'+(SS.challenge?titleOf(SS.r):(SS.routine?SS.rt.name+' done':(SS.practice?'Practice logged':'Pebble '+SS.n+' dropped'+(r.floor?'. '+r.floor+' done':''))))+'</b>'+
    '<span><b id="xpUp">+'+(REDUCED?r.xp:0)+'</b> XP'+(r.bonus?', doubled':'')+'</span></p>'+
    (days?'<p class="rw-streak"><b>'+S.streak+'-day streak</b>'+aimOf()+'</p>':'')+
    '<div class="week">'+weekDots()+'</div>'+maxBlock(r)+giftBlock(r)+aimBlock()+'<p class="cue">'+note+'</p>'+workLine(r,false);''')
R('''  SS.stop=runFig($('stage'),'jacks','Celebration',null,{mood:'glad'});
  sfx('reward');
  if(!REDUCED){
    const el=$('xpUp'),t0=performance.now();
    if(el){(function up(now){if(!el.isConnected){return;}const p=Math.max(0,Math.min(1,(now-t0)/700));el.textContent='+'+Math.round(r.xp*(1-Math.pow(1-p,3)));if(p<1){requestAnimationFrame(up);}})(t0);}
    burst($('burst'));
  }''',
'''  SS.stop=function(){};
  /* the clack lands with the pebble; a full stack gets a second one as the pile settles. Under reduced motion the pebble is already down. */
  if(drop){clack(REDUCED?0:.42,0);if(full){clack(REDUCED?.2:.95,-2);}}else{sfx('done');}
  const pile=$('rwPile'),skip=function(){pile.classList.add('skip');};
  pile.addEventListener('click',skip);   /* a tap skips the drop */
  if(!REDUCED){
    const el=$('xpUp'),t0=performance.now();
    if(el){(function up(now){if(!el.isConnected){return;}const p=Math.max(0,Math.min(1,(now-t0)/700));el.textContent='+'+Math.round(r.xp*(1-Math.pow(1-p,3)));if(p<1){requestAnimationFrame(up);}})(t0);}
  }''')
R("const line=hue?'A new color for the app':(fit?'A new outfit for your partner':","const line=hue?'A new color for the app':(fit?'A new outfit for the figure':")
# ---------- the clack ----------
R("function sfx(name,x,at){",
'''/* The clack (0.26.0): two stones meeting. Two hits 70 ms apart; each is 12 ms of noise through a band-pass (1,900 Hz, then 2,500 Hz) and one
   sine partial that dies in 60 ms. It is fixed, not one of the sound kits, and it obeys the sound switch. step raises or lowers it by a tone
   (the ALL OUT card plays three, rising). Its visual twin is the squash of the pebble as it lands. */
function clackAt(P,t,f,v){
  const c=P.ctx,src=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain(),o=c.createOscillator(),og=c.createGain();
  src.buffer=P.noise;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=4;
  ng.gain.setValueAtTime(v,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.012);
  src.connect(bp);bp.connect(ng);ng.connect(P.out);src.start(t,P.exact?.05:Math.random()*.2,.03);
  o.type='sine';o.frequency.setValueAtTime(f*.62,t);
  og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(v*.45,t+.002);og.gain.exponentialRampToValueAtTime(.0001,t+.06);
  o.connect(og);og.connect(P.out);o.start(t);o.stop(t+.08);
}
function clack(at,step){
  if(!S.sound||!SND){return;}
  try{const t=SND.ctx.currentTime+.004+(at||0),k=Math.pow(1.122,step||0);clackAt(SND,t,1900*k,.9);clackAt(SND,t+.07,2500*k,.7);SFX_LOG.push('clack');if(SFX_LOG.length>400){SFX_LOG.shift();}}catch(e){}
}
function sfx(name,x,at){''')
# ---------- the Trail ----------
fnrep("function renderLadder(){",
'''/* The Trail (0.26.0; it was the ladder). The current pile, large, at the top; under it the current stack's ten workouts as a list;
   under that, every finished stack as a small pile. No rail and no winding path. */
function renderLadder(){
  const c=cur(),fl=floorOf(c),lo=fl*10+1,hi=fl*10+10,n=Math.max(0,Math.min(10,S.rung-fl*10)),top=giftAt(hi);
  let h='<div class="tr-top">'+bigNum(fl+1)+'<div class="pilehost">'+pileMarkup(n,{today:doneToday()?-1:(c-1)%10,test:nextTestSlot(c),smolo:false})+'</div></div>'+
    '<div class="tr-h"><b>'+floorName(fl)+'</b><span>'+n+' of 10 dropped</span>'+(top?'<span class="tr-gift">'+giftChip(top)+'At the top: '+giftPhrase(top)+'</span>':'')+'</div>';
  for(let k=lo;k<=hi;k++){
    const st=k<=S.rung?'done':(k===c?'now':'locked'),plan=planFor(k),g=giftAt(k),bonus=isBonus(k);
    const sub=st==='done'?'':plan.label+', '+plan.mins+' min'+(bonus?', double XP':'');
    const right=st==='done'?ICON.tick:(st==='now'?'<span class="here">Start</span>':ICON.lock);
    h+='<button class="trw '+st+'" data-n="'+k+'" aria-label="Pebble '+k+', '+titleAt(k)+', '+(st==='done'?'dropped':st==='now'?'next up':'locked')+(g?'. Unlocks '+giftName(g):'')+'">'+
      '<svg class="trw-p" viewBox="0 0 24 24" aria-hidden="true">'+pebIn(st==='done'?'stone':(st==='now'?'today':'slot'))+'</svg><span class="n">'+k+'</span><span class="tx"><span class="t">'+titleAt(k)+'</span>'+(sub?'<span class="s">'+sub+'</span>':'')+'</span><span class="st">'+(g&&st!=='done'?giftChip(g):'')+right+'</span></button>';
  }
  if(fl>0){
    h+='<p class="tr-sub">Finished stacks</p>';
    for(let k=fl-1;k>=0;k--){h+='<div class="tr-row"><div class="pilehost">'+pileMarkup(10,{cls:'mini',smolo:false})+'</div><b>'+floorName(k)+'</b><span>Pebbles '+(k*10+1)+' to '+(k*10+10)+'</span></div>';}
  }
  $('ladder').innerHTML=h;
}
''')
R("const b=e.target.closest('.rung');if(b){openRung(+b.dataset.n,'ladder');}","const b=e.target.closest('.trw');if(b){openRung(+b.dataset.n,'ladder');}")
R("  if(t==='ladder'){scrollToCur();ladderFill(true);buddyStart(true);}else{buddyStop();}","  if(t==='ladder'){$('ladderScroll').scrollTop=0;}buddyStop();")
# ---------- styles ----------
CSS='''
/* ---- 0.26.0: the pile, Today, the reward, the Trail ---- */
.bignum{position:absolute;right:-.03em;bottom:0;z-index:0;font:900 220px/.74 var(--display);font-size:min(132cqh,calc(100cqw/(var(--d,1)*.5)));letter-spacing:-.02em;color:var(--rail);pointer-events:none;user-select:none}
.pile{display:block;width:100%;height:100%;overflow:visible}
.pilehost{position:relative;z-index:1;aspect-ratio:108/105}
.pl-gnd{stroke:var(--rail);stroke-width:1.5;stroke-linecap:round}
.pl.now .pb-slot .pb-b{stroke:var(--ink);stroke-width:1.8}
.pl-flag{fill:none;stroke:var(--ink);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.pb-solid .pb-b{fill:var(--ink)}
.pb-due .pb-b{stroke-width:2.4;stroke-dasharray:3 3}
.pb-none .pb-b{stroke:var(--rail);stroke-width:2.4}
.pb-mark .pb-b{fill:var(--bg)}
.pl-bob,.pl-smolo .pb-e,.pl.land .pb{transform-box:fill-box;transform-origin:50% 100%}
.pl-smolo .pb-e{transform-origin:50% 50%;animation:plblink 4.2s infinite}
@keyframes plblink{0%,94%,100%{transform:none}97%{transform:scaleY(.12)}}
.pl-bob{transform:rotate(-6deg)}
.pilebox{position:relative;flex:1 1 150px;min-height:150px;max-height:min(300px,78vw);margin-top:6px;container-type:size}
.pilebox[hidden]{display:none}
.pilebox .pilehost{position:absolute;left:0;bottom:0;height:calc(100% - 26px)}
.pilebox .prog{position:relative;z-index:2;width:auto;padding:4px 0}
.pilebox .prog-txt{justify-content:flex-start;gap:8px;font-size:13px}
.smolo{position:absolute;z-index:2;width:22.22%;height:22.86%;border-radius:12px}
.smolo::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--hit));height:max(100%,var(--hit));transform:translate(-50%,-50%)}
.smolo:active{scale:1}
.pilehost:has(.smolo:active) .pl-bob{transform:rotate(-6deg) scale(1.08,.86)}
.week .wk-p{display:block;width:22px;height:22px;overflow:visible}
.week .wk-rest{display:block;width:6px;height:6px;margin:8px 0;border-radius:50%;background:var(--rail)}
.week span.td{color:var(--ink);font-weight:700}
#tab-today .t-row{margin-top:10px;align-items:center}
#tab-today .t-title{margin-top:0;font:700 16px/1.25 var(--body);letter-spacing:0}
#tab-today[data-adj="0"] .plan-k{display:none}
#tab-today[data-adj="0"] .plan{padding-top:6px}
#tab-today .plan-sum{font:500 13px/1.3 var(--body);color:var(--mute)}
.cta .btn{font-size:16px}
/* the reward */
.rw-pile{position:relative;height:min(30vh,236px);margin:6px 0 0;container-type:size}
.rw-pile .pilehost{position:absolute;left:0;bottom:0;height:100%}
.pl.land .pb{animation:pldrop .62s cubic-bezier(.3,0,.7,1) backwards}
@keyframes pldrop{0%{transform:translateY(-110px);opacity:0}12%{opacity:1}68%{transform:translateY(0)}80%{transform:scale(1.14,.76)}100%{transform:none}}
.rw-pile.full .pile{transform-origin:0 100%;animation:plsettle .26s ease-out .74s backwards,plshrink .5s cubic-bezier(.6,0,.2,1) 1.06s forwards}
@keyframes plsettle{0%{transform:none}45%{transform:scale(1.03,.95)}100%{transform:none}}
@keyframes plshrink{to{transform:scale(.42)}}
.rw-pile.skip .pb,.rw-pile.skip .pile{animation-duration:.001s;animation-delay:0s}
.rw-line{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-top:14px;font:500 13px/1.3 var(--body);color:var(--mute)}
.rw-line>b{font:700 16px/1.25 var(--body);color:var(--ink)}
.rw-line span b{font-weight:600}
.rw-streak{margin-top:12px;font:500 13px/1.3 var(--body);color:var(--mute)}
.rw-streak b{font:700 16px/1.25 var(--body);color:var(--ink)}
.aims .mood.rec{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
/* the Trail */
.tr-top{position:relative;height:min(34vh,260px);container-type:size}
.tr-top .pilehost{position:absolute;left:0;bottom:0;height:100%}
.tr-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:14px 0 6px;font:500 13px/1.3 var(--body);color:var(--mute)}
.tr-h b{font:700 16px/1.25 var(--body);color:var(--ink)}
.tr-gift{display:inline-flex;align-items:center;gap:6px;flex-basis:100%}
.trw{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:6px 0;text-align:left;box-shadow:inset 0 1px 0 var(--line)}
.trw-p{flex:none;width:26px;height:26px;overflow:visible}
.trw .n{flex:none;width:26px;font:700 16px/1 var(--display);color:var(--mute)}
.trw .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.trw .t{font:600 16px/1.25 var(--body)}
.trw .s{font:500 13px/1.3 var(--body);color:var(--mute)}
.trw .st{flex:none;display:flex;align-items:center;gap:8px;color:var(--mute)}
.trw .here{padding:6px 12px;border-radius:999px;background:var(--ink);color:var(--bg);font:700 13px/1 var(--body)}
.trw.locked .t{color:var(--mute)}
.trw.done .st{color:var(--go)}
.tr-sub{margin:22px 0 4px;font:700 16px/1.25 var(--body)}
.tr-row{display:grid;grid-template-columns:64px 1fr;grid-template-rows:auto auto;column-gap:14px;align-items:center;padding:10px 0;box-shadow:inset 0 1px 0 var(--line)}
.tr-row .pilehost{grid-row:1 / 3;width:64px}
.tr-row b{align-self:end;font:600 16px/1.25 var(--body)}
.tr-row span{align-self:start;font:500 13px/1.3 var(--body);color:var(--mute)}
.pile.mini .pb-b{stroke-width:4}
@media (prefers-reduced-motion:reduce){.pl-smolo .pb-e,.pl.land .pb,.rw-pile.full .pile{animation:none}.rw-pile.full .pile{transform:scale(.42)}}
'''
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))

# Added by hand after the first look (2026-12-11), appended to the styles: no XP pill on the Today button, the Trail's container is a plain
# block with no rail, Today's title and summary sit together with no divider, and short screens drop the week row from Today.
