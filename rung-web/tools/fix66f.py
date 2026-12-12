# 0.26.0, slice E (2026-12-11): a move in three planes, the all-out set, and yellow kept for what is yours to do now.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:120])); return
    s=s.replace(old,new)
# ---------- the back plane of a move ----------
R("function pebSvg(kind,cls){",
'''/* a word in the line lettering, standing still: one color, one stroke between cells */
function wordSvg(w){
  let h='',x=0;
  for(let i=0;i<w.length;i++){const c=w.charAt(i),tick=c==="'";if(GLYPH[c]){h+='<path class="wm-l" transform="translate('+x+' 0)" d="'+GLYPH[c]+'"/>';}x+=(tick?9:24)+3;}
  return '<svg class="wd" viewBox="0 0 '+(x-3)+' 24" fill="none" stroke-width="3" aria-hidden="true">'+h+'</svg>';
}
/* The back plane of a move (0.26.0): its name, huge and quiet, behind the figure. On an all-out set it is ALL OUT in the drawn lettering
   and the move's name goes small in front. A long name shrinks and wraps to three lines; if it still cannot fit, the move's number stands in. */
function backPlane(st){
  if(st.max){return '<div class="mv-back ao" id="mvBack" aria-hidden="true">'+wordSvg('ALL')+wordSvg('OUT')+'</div>';}
  return '<div class="mv-back" id="mvBack" aria-hidden="true" data-n="'+(SS.i+1)+'"><span>'+st.mv.name+'</span></div>';
}
function fitBack(){
  const el=$('mvBack'),stage=$('stage'),nm=document.querySelector('#sBody .s-name');
  if(!el||!stage){return;}
  el.style.top=stage.offsetTop+'px';el.style.height=stage.offsetHeight+'px';
  if(el.classList.contains('ao')){if(nm){nm.classList.add('sm');}return;}
  const sp=el.firstChild,W=el.clientWidth,H=el.clientHeight;
  if(!W||!H){return;}
  let fs=Math.min(112,Math.round(W*.3));
  const fits=function(){sp.style.fontSize=fs+'px';return sp.scrollWidth<=W+1&&sp.offsetHeight<=Math.min(H,fs*.92*3+2);};
  while(fs>=44&&!fits()){fs-=6;}
  if(fs<44){el.classList.add('num');sp.textContent=el.dataset.n;sp.style.fontSize='';}
  if(nm){nm.classList.toggle('vh',!el.classList.contains('num'));nm.classList.toggle('sm',el.classList.contains('num'));}
}
function pebSvg(kind,cls){''')
R("      body.innerHTML=bub+'<div class=\"stage\" id=\"stage\"></div>'+eye+'<h2 class=\"s-name\">'+mv.name+'</h2>'+sidesMarkup(st)+effortMarkup(st)+",
  "      body.innerHTML=bub+backPlane(st)+'<div class=\"stage\" id=\"stage\"></div>'+eye+'<h2 class=\"s-name\">'+mv.name+'</h2>'+sidesMarkup(st)+effortMarkup(st)+",2)
R("      body.innerHTML=bub+'<div class=\"stage\" id=\"stage\"></div><p class=\"eyebrow vh\">Test, move '+(SS.i+1)+' of '+n+'</p>'+trailMarkup(SS.i,false)+'<h2 class=\"s-name\">'+mv.name+'</h2>'+",
  "      body.innerHTML=bub+backPlane(st)+'<div class=\"stage\" id=\"stage\"></div><p class=\"eyebrow vh\">Test, move '+(SS.i+1)+' of '+n+'</p>'+trailMarkup(SS.i,false)+'<h2 class=\"s-name\">'+mv.name+'</h2>'+",2)
R("    if($('marks')){marksFit();}\n    if($('stage')){",
  "    if($('marks')){marksFit();}\n    fitBack();\n    if($('stage')){")
# ---------- the figure at full size: its view is the box its own keyframes fill ----------
R("function figMarkup(id,pose,ghost,label,gear,opt){",
'''/* The box a figure's keyframes fill, props included, measured once. With it a standing figure is drawn as tall as its stage (0.26.0).
   sym makes the box even about the figure's middle, for a move that turns over to its other side. */
const FIGBOX={};
function figBox(id,sym){
  const key=id+(sym?'|s':'');
  if(FIGBOX[key]){return FIGBOX[key];}
  const fg=FIGS[id],host=document.createElement('div');let x0=1e9,y0=1e9,x1=-1e9;
  host.style.cssText='position:absolute;left:-9999px;top:0;width:336px;height:264px;visibility:hidden';document.body.appendChild(host);
  try{
    fg.kf.forEach(function(p,k){
      host.innerHTML=figMarkup(id,p,null,'',null,null);
      const list=[host.querySelector('.live')].concat(k?[]:[].slice.call(host.querySelectorAll('.prop')));
      list.forEach(function(e){const b=e.getBBox();if(b.width||b.height){x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);}});
    });
  }catch(e){x0=8;y0=11;x1=92;}
  host.remove();
  if(!(x1>x0)){x0=8;y0=11;x1=92;}
  if(sym){const m=fg.mid!=null?fg.mid:50,a=Math.min(x0,2*m-x1),b=Math.max(x1,2*m-x0);x0=a;x1=b;}
  x0-=3;x1+=3;y0=Math.min(y0-3,46);
  return FIGBOX[key]=[x0,y0,x1-x0,75.5-y0].map(function(v){return +v.toFixed(1);});
}
function figMarkup(id,pose,ghost,label,gear,opt){''')
R("'\" viewBox=\"8 11 84 66\" preserveAspectRatio=\"xMidYMax meet\" role=\"img\" aria-label=\"'+(label||'Move demonstration')+'\"'+",
  "'\" viewBox=\"'+(opt&&opt.fit?figBox(id,opt.sym).join(' '):'8 11 84 66')+'\" preserveAspectRatio=\"xMidYMax meet\" role=\"img\" aria-label=\"'+(label||'Move demonstration')+'\"'+")
R("  if(!host||!fg){return function(){};}\n  if(REDUCED){","  if(!host||!fg){return function(){};}\n  host.classList.toggle('fit',!!(opt&&opt.fit));\n  if(REDUCED){")
R("SS.stop=runFig($('stage'),mv.fig,mv.name+' demonstration',st.g,{mood:st.max?2:moodNow(),","SS.stop=runFig($('stage'),mv.fig,mv.name+' demonstration',st.g,{fit:true,sym:!!(st.sides||st.side),mood:st.max?2:moodNow(),",2)
# ---------- the all-out marks: three pebbles on a ground line ----------
R("return '<span class=\"mrk\" data-k=\"'+x[0]+'\" data-v=\"'+x[1]+'\" style=\"--at:'+(x[1]/mk.full*100).toFixed(2)+'%\"><b>'+x[1]+'</b></span>';",
  "return '<span class=\"mrk\" data-k=\"'+x[0]+'\" data-v=\"'+x[1]+'\" style=\"--at:'+(x[1]/mk.full*100).toFixed(2)+'%\"><svg class=\"mrk-p\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">'+pebIn(x[0]==='top'?'mark':'stone')+'</svg><b>'+x[1]+'</b></span>';")
R("else if(s0&&s0.max){showCards([['ALL','OUT']]);}","else if(s0&&s0.max){showCards([['ALL','OUT']]);clack(.1,0);clack(.34,2);clack(.58,4);}")
# ---------- styles ----------
CSS='''
/* ---- 0.26.0: a move in three planes ---- */
.mv-back{position:absolute;left:24px;right:24px;top:10px;z-index:0;overflow:hidden;pointer-events:none}
.mv-back span{display:block;font:700 96px/.92 var(--body);letter-spacing:-.025em;color:var(--rail)}
.mv-back.num span{font:900 220px/.74 var(--display);font-size:min(100cqh,220px)}
.mv-back.ao .wd{display:block;width:62%;height:auto;margin-bottom:5%;overflow:visible}
.mv-back .wm-l{stroke:var(--rail)}
.s-body .stage{position:relative;z-index:1}
.stage.fit{box-shadow:0 3px 0 var(--rail)}
.stage.fit .gnd{display:none}
.s-name.sm{font:700 16px/1.25 var(--body);letter-spacing:0}
.s-body .dose span{font:600 16px/1.2 var(--body)}
/* the marks of an all-out set: three pebbles on a ground line, solid once passed */
.marks{margin-top:30px}
.marks .meter{height:3px;border-radius:2px;overflow:visible;background:var(--rail)}
.marks .meter i{height:3px;border-radius:2px;background:var(--ink);box-shadow:none}
.mrk{top:-22px}
.mrk::before{display:none}
.mrk-p{flex:none;width:22px;height:22px;overflow:visible}
.mrk .pb-b{fill:var(--bg)}
.mrk .pb-mark .pb-e{fill:var(--ink)}
.mrk.on .pb-b{fill:var(--ink)}
.mrk.on .pb-mark .pb-e{fill:var(--bg)}
.mrk b{margin-top:8px;font-size:13px}
/* ---- 0.26.0: yellow means one thing, this is yours to do now. It stays on a screen's main button and on today's pebble.
   Every other mark that was yellow is ink. ---- */
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--lit:var(--ink)}}
:root[data-theme="dark"]{--lit:var(--ink)}
.chip.flame.lit svg,.k-tick.on,.gchip.sv,.pbpin[aria-pressed="true"] .pbstar,.saves svg.on,.pbrow[aria-pressed="true"] .pbstar{fill:var(--ink)}
.k-fill,.k-ptr,.xw-ring .on{stroke:var(--ink)}
.chip.risk,.lvchip.unset,.tchip,.board li.me,.xw-pic.x2 b,.fv-list li.on::before,.here{background:var(--ink);color:var(--bg)}
.hud-i.rest::after,.hud-tip,.segbar i.on,.rowbtn .sw.on,.cal i.on.today,.segs i.cur,.pips i.next,.aimbar i,.ci-road i.tst,.ci-strip i.on,.mood.match::after,.sw-bar i,.xw-bars i.td,.meter i,.s-body.last .meter i{background:var(--ink);box-shadow:none}
.tp i.cur u{background:var(--bg)}
.tp i.next{box-shadow:inset 0 0 0 1.5px var(--bg)}
.stat.pin{box-shadow:inset 0 -4px 0 var(--ink)}
.plus .eyebrow{color:var(--mute)}
.sides b.mx{background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
.dose b.best{background:var(--ink);color:var(--bg);box-shadow:0 0 0 8px var(--ink)}
'''
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))
