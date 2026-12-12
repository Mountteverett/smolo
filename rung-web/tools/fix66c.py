# 0.26.0, slice B (2026-12-11): one line-drawn figure and Smolo.
# The six partners and Bolt retire. The move figure is one person, the plainest build (Ace's), no name and no face: an ink line with a
# white fill, hair solid. Each depth layer is painted twice (line under, fill over) so the limb in front covers the one behind.
# Outfits still dress it. Saved progress keeps its S.char; nothing reads it for drawing any more.
# Smolo speaks the bubbles and owns the mark to beat.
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
    i=s.index(a); j=s.index(b,i)
    s=s[:i]+new+s[j:]
# ---------- the one figure ----------
R("function figChar(opt){const mine=!(opt&&opt.ch),ok=typeof S==='object'&&S,ch=charOf(mine?(ok?S.char:''):opt.ch);return (mine||opt.fit)&&ok?wear(ch):ch;}",
  "/* 0.26.0: one figure. Its fill and line are tokens (white with an ink line in light, the reverse in dark), and an outfit colors its kit. */\n"
  "const FIG_ONE={id:'one',name:'',skin:'var(--fig-fill)',hair:'var(--ink)',top:'var(--fig-fill)',bot:'var(--fig-fill)',shoe:'var(--fig-fill)',style:'crop',b:1};\n"
  "function figChar(opt){const ok=typeof S==='object'&&S;return ok?wear(FIG_ONE):FIG_ONE;}")
R("function headMarkup(ch,front,rear,own){\n  const st=ch.style;let back='',hair='',extra='';",
  "function headMarkup(ch,front,rear,own){\n"
  "  /* 0.26.0: the one figure has a head and hair, and no face */\n"
  "  if(ch.id==='one'){\n"
  "    const round='<path class=\"c-hd\" d=\"M-3 -.8C-3 -3.2 -1.7 -4.2 0 -4.2C1.7 -4.2 3 -3.2 3 -.8C3 1.6 1.9 3.9 0 3.9C-1.9 3.9 -3 1.6 -3 -.8Z\"/>';\n"
  "    if(rear){return round+'<path class=\"c-hair\" d=\"M-3.2 .6C-3.5 -3.3 -1.9 -4.55 0 -4.55C1.9 -4.55 3.5 -3.3 3.2 .6C2.8 2.3 1.5 3.05 0 3.05C-1.5 3.05 -2.8 2.3 -3.2 .6Z\"/>';}\n"
  "    if(front){return round+'<path class=\"c-hair\" d=\"M-3.15 -.7C-3.4 -3.4 -1.9 -4.55 0 -4.55C1.9 -4.55 3.4 -3.4 3.15 -.7C2.75 -2.25 1.6 -2.95 0 -2.95C-1.6 -2.95 -2.75 -2.25 -3.15 -.7Z\"/>';}\n"
  "    return '<path class=\"c-hd\" d=\"M.2 -4.1C2 -4.1 3 -3.2 2.95 -2.1L3.15 -.95 3.05 -.45 4 .9 3.25 1.3 3.4 1.8 3.05 2.15 3.25 2.55 2.95 3.3C2.7 3.8 2.2 3.9 1.6 3.75L-.5 3C-1.3 2.7 -1.5 2.2 -1.7 1.5C-2.9 1.2 -3.4 .2 -3.4 -.9C-3.4 -2.9 -1.8 -4.1 .2 -4.1Z\"/>'+\n"
  "      '<path class=\"c-hair\" d=\"M2.98 -2.05C3.05 -3.35 2 -4.35 .2 -4.35C-2.05 -4.35 -3.65 -3.05 -3.65 -.95C-3.65 .1 -3.3 .95 -2.55 1.45L-2.3 .1C-2.1 -.75 -1.5 -1.2 -.75 -1.15L-.3 -2.3C.9 -2.85 2.1 -2.6 2.98 -2.05Z\"/>';\n"
  "  }\n"
  "  const st=ch.style;let back='',hair='',extra='';")
between("function poseMarkup(p,ch,front,rear){","/* Moves a drawn character to a pose. els are its .cj parts",
'''/* 0.26.0: the figure is a line drawing. Its parts come in depth layers, far to near, and each layer is painted twice: once as line (the same
   shapes with a round stroke, class co) and once as fill on top, so only the layer's outline shows and a near limb covers a far one. */
const SIDE_LAYERS=[6,10,14,16],FRONT_LAYERS=[4,8,11,13,15,16];
function poseMarkup(p,ch,front,rear){
  const o=bodyParts(p,front,ch.b||1),order=front?FRONT_ORDER:SIDE_ORDER,ends=front?FRONT_LAYERS:SIDE_LAYERS;
  let h='<ellipse class="cj c-shadow" cx="'+o.sd[0].toFixed(1)+'" cy="74.2" rx="'+o.sd[1].toFixed(1)+'" ry="1.05"/>',from=0;
  ends.forEach(function(to,li){
    let line='',fill='';
    for(let i=from;i<to;i++){
      const k=order[i];
      if(k==='H'){const hm=headMarkup(ch,front,rear),tr=headTurn(p);line+='<g class="co" transform="'+tr+'">'+hm+'</g>';fill+='<g class="cj c-head" transform="'+tr+'">'+hm+'</g>';}
      else{line+='<path class="co" d="'+o[k]+'"/>';fill+='<path class="cj '+PART_CLASS[k.slice(0,2)]+'" d="'+o[k]+'"/>';}
    }
    const far=!front&&li===0;
    h+=(far?'<g class="c-far">':'')+'<g class="ol">'+line+'</g>'+fill+(far?'</g>':'');
    from=to;
  });
  return h+sweatMarkup(p,front);
}
''')
between("function poseApply(els,p,front,B){","/* Weights ride on the figure: dumbbells and handles",
'''function poseApply(els,p,front,B){
  const o=bodyParts(p,front,B||1),order=front?FRONT_ORDER:SIDE_ORDER,cos=els._co||(els._co=els[0].parentNode.querySelectorAll('.co'));let c=0;
  els[0].setAttribute('cx',o.sd[0].toFixed(1));els[0].setAttribute('rx',o.sd[1].toFixed(1));
  for(let i=0;i<order.length;i++){
    const k=order[i],el=els[i+1];
    if(k==='H'){const tr=headTurn(p);el.setAttribute('transform',tr);if(cos[c]){cos[c].setAttribute('transform',tr);}c++;}
    else if(k==='W'){const deg=headDeg(p),at=SWEAT_AT[front?'front':'side'];el.setAttribute('transform',headTurn(p));for(let j=0;j<el.children.length;j++){el.children[j].setAttribute('transform',dropAt(at[j],deg));}}
    else{el.setAttribute('d',o[k]);if(cos[c]){cos[c].setAttribute('d',o[k]);}c++;}   /* the line copy moves with its part */
  }
}
''')
# ---------- the top bar: no partner's face ----------
R('<button class="buddy" id="buddy"></button>','<button class="buddy" id="buddy" hidden></button>')
R("  const bd=$('buddy');\n  bd.innerHTML=faceMarkup(S.char,doneToday()?'glad':(S.streak>0?1:0));\n  bd.setAttribute('aria-label','Your partner: '+charOf(S.char).name+'. Open the You tab');\n","")
R("$('feelFace').innerHTML=faceMarkup(S.char,FEEL_MOODS[SS.feel]);","$('feelFace').innerHTML=pebSvg('ink');")
# ---------- Smolo owns the mark to beat ----------
R("const mk=maxMarks(st),who=charOf(S.char).name,names={set:'your set',best:'your best',top:who}","const mk=maxMarks(st),who=BRAND,names={set:'your set',best:'your best',top:who+'’s mark'}")
R("T=top+Math.max(2,Math.round(top*.2)),who=charOf(S.char).name;\n    if(c>top){unit=c<=T?who+' does '+T:'past '+who;}","T=top+Math.max(2,Math.round(top*.2)),who=BRAND;\n    if(c>top){unit=c<=T?who+'’s mark '+T:'past '+who;}")
R("T=top+Math.max(5,Math.round(top*.2/5)*5),who=charOf(S.char).name,","T=top+Math.max(5,Math.round(top*.2/5)*5),who=BRAND,")
R("(SS.count<T?who+' holds '+T:'past '+who)","(SS.count<T?who+'’s mark '+T:'past '+who)")
# ---------- the partner sheet becomes the outfit sheet ----------
R("const FITS=[['own','Their own',null],","const FITS=[['own','Plain',null],")
between("function openChars(src){","/* ---- the check-in ----",
'''function openChars(src){
  if(SS){return;}
  if(!$('scrim').hidden){closeSheet();}
  track('characters_opened',{source:src||'you'});
  const fits=function(){return FITS.map(function(f){const open=fitOpen(f[0]),n=giftRung('fit',f[0]);return '<button class="mood'+(open?'':' locked')+'" data-fit="'+f[0]+'" aria-pressed="'+(S.fit===f[0])+'"'+(open?'':' aria-label="'+f[1]+' outfit, unlocks at pebble '+n+'"')+'>'+(open?f[1]:ICON.lock+'Pebble '+n)+'</button>';}).join('');};
  /* 0.26.0: one figure, so this sheet is only its outfit */
  openSheet('<h2 class="h1">Outfit</h2><div class="fit-fig" id="fitFig" aria-hidden="true"></div>'+
    '<div class="fitrow" id="fitRow" role="group" aria-label="Outfit">'+fits()+'</div>'+
    '<button class="btn primary wide" data-a="x" style="margin-top:16px">Done</button>','chars',function(el){
    let stop=runFig($('fitFig'),'jacks','',null,null);
    if(sheetStop){sheetStop();}
    sheetStop=function(){stop();};
    el.addEventListener('click',function(e){
      const f=e.target.closest('[data-fit]');
      if(f){
        if(f.classList.contains('locked')){toast('The '+fitOf(f.dataset.fit)[1]+' outfit unlocks when you drop pebble '+giftRung('fit',f.dataset.fit)+'.');return;}
        if(S.fit!==f.dataset.fit){S.fit=f.dataset.fit;save();sfx('tick',NOTE.E5);haptic(12);track('outfit_set',{outfit:S.fit,source:src||'you'});}
        $('fitRow').innerHTML=fits();stop();stop=runFig($('fitFig'),'jacks','',null,null);renderAll();return;
      }
      if(e.target.closest('[data-a="x"]')){closeSheet();}
    });
  });
}
''')
R("<button class=\"rowbtn\" data-a=\"chars\"><span>Your partner</span><b>'+charOf(S.char).name+'</b></button>","<button class=\"rowbtn\" data-a=\"chars\"><span>Outfit</span><b>'+((fitOf(S.fit)&&fitOpen(S.fit)?fitOf(S.fit):FITS[0])[1])+'</b></button>")
# ---------- styles ----------
CSS='''
/* ---- 0.26.0: the line figure ---- */
:root{--fig-fill:var(--surface);--fig-line:var(--ink)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--fig-fill:var(--ink);--fig-line:var(--bg)}}
:root[data-theme="dark"]{--fig-fill:var(--ink);--fig-line:var(--bg)}
.fig .co{fill:var(--fig-line);stroke:var(--fig-line);stroke-width:1.24px;stroke-linejoin:round;stroke-linecap:round}
.fig .c-neck,.fig .c-ear,.fig .c-far .c-skin{fill:var(--c-skin)}
.fig .c-far .c-top{fill:var(--c-top)}
.fig .c-far .c-bot{fill:var(--c-bot)}
.fig .c-far .c-shoe{fill:var(--c-shoe)}
.fig .c-sole,.fig .c-far .c-sole{fill:var(--fig-fill)}
.fig .c-sweat path{fill:var(--fig-line)}
.fig .c-shadow{display:none}
.fit-fig{height:min(34vh,240px);margin-top:12px}
.say{margin-left:34px}
.say::before{content:"";position:absolute;left:-30px;bottom:-2px;width:24px;height:24px;background:var(--ink);-webkit-mask:var(--peb-mask) center/contain no-repeat;mask:var(--peb-mask) center/contain no-repeat}
:root{--peb-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='M0 13.27A5.5 5.5 0 0 1 4.57 7.85L17.57 5.62A5.5 5.5 0 0 1 24 11.04V20A4 4 0 0 1 20 24H4A4 4 0 0 1 0 20ZM10.1 14a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM16.1 13a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z'/%3E%3C/svg%3E")}
'''
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))
