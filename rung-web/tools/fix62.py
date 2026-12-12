# 0.25.2: a pop-up can be pulled down and away, and every pop-up leaves by sliding down off the screen.
# Everett, Dec 10 17:36, with the XP sheet's grab bar circled: "I should be able to slide this down. Any pop up should slide down and away".
import sys; sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()
s.rep("APP_VERSION='0.25.1'","APP_VERSION='0.25.2'")

# ---- the way out: the sheet slides off the bottom at full strength while only the backdrop fades
s.rep(""".scrim.out{z-index:31;pointer-events:none;animation:fadeout .2s var(--ease) forwards}
.scrim.out .sheet{animation:sheetout .2s var(--ease) forwards}
@keyframes fadeout{to{opacity:0}}
@keyframes sheetout{to{transform:translateY(64px)}}""",
""".scrim.out{z-index:31;pointer-events:none;background:none;animation:none}
.scrim.out::before{content:"";position:absolute;inset:0;background:var(--scrim);animation:fadeout .2s var(--ease) forwards}
/* 0.25.2: down and away. It starts from wherever a pull left it (--pull) and ends past the bottom edge, so the quick part of the curve is the part on screen. */
.scrim.out .sheet{animation:sheetout .3s var(--ease) forwards}
@keyframes fadeout{to{opacity:0}}
@keyframes sheetout{from{transform:translateY(var(--pull,0px))}to{transform:translateY(115%)}}
/* while a finger pulls it the sheet follows with no animation; let go short of the mark and it settles back. "pulled" stays, so the way in never replays. */
.sheet.pulled{animation:none}
.sheet.pull{-webkit-user-select:none;user-select:none}
.sheet.back{transition:transform var(--t-press) var(--ease)}""")

# ---- the ghost keeps the sheet's kind (a full-screen sheet leaves as a full-screen sheet) and starts where a pull left it
s.rep("""    ghost.className='scrim out';ghost.setAttribute('aria-hidden','true');ghost.inert=true;""",
"""    ghost.className='scrim out';ghost.setAttribute('aria-hidden','true');ghost.inert=true;
    if(sc.dataset.kind){ghost.dataset.kind=sc.dataset.kind;}
    copy.classList.remove('pull','back');copy.style.transform='';if(PULL_FROM>0){copy.style.setProperty('--pull',PULL_FROM.toFixed(1)+'px');}""")
s.rep("""    setTimeout(function(){ghost.remove();},260);""","""    setTimeout(function(){ghost.remove();},SHEET_OUT_MS);""")

s.rep("""let sheetStop=null;   /* stops a figure that a sheet left moving */""",
"""let sheetStop=null;   /* stops a figure that a sheet left moving */
/* ---------- a sheet can be pulled down and away (0.25.2) ----------
   A pull starts anywhere on the sheet while nothing under the finger has scrolled, follows the finger, and on letting go either closes the
   sheet from where it is or settles back. Controls that take their own drags (a dial) keep them. Setup and the first-open question are not
   pop-ups and stay put; a panel on Today is a tab, not a sheet. */
const SHEET_OUT_MS=320,PULL_AWAY=90,PULL_FLICK=.5,PULL_FLICK_MIN=24,NO_PULL={welcome:1,placement:1};
let pull=null,PULL_FROM=0,PULL_T=-1e9;
function pullStart(target,x,y,t,slop){
  const sc=$('scrim'),sheet=sc.firstChild;pull=null;
  if(sc.hidden||!sheet||sc.classList.contains('panel')||NO_PULL[sc.dataset.kind]||!sheet.contains(target)){return;}
  if(target.closest('input,select,textarea,[contenteditable]')){return;}
  for(let n=target;n&&n!==sc;n=n.parentNode){
    if(n.scrollTop>0||getComputedStyle(n).touchAction==='none'){return;}   /* it has scrolled, or it takes its own drags: the gesture is not ours */
  }
  pull={sheet:sheet,x:x,y:y,dy:0,vy:0,ly:y,lt:t,slop:slop,live:false};
}
/* true while the gesture is, or may become, a pull: the caller then keeps the page from scrolling under it */
function pullMove(x,y,t){
  if(!pull){return false;}
  const dy=y-pull.y,dx=x-pull.x;
  if(!pull.live){
    if(dy<0||Math.abs(dx)>Math.max(pull.slop,dy)){pull=null;return false;}   /* upward or sideways: it belongs to the content */
    if(dy<pull.slop){return dy>0;}
    pull.live=true;pull.sheet.classList.remove('back');pull.sheet.classList.add('pulled','pull');
  }
  if(t>pull.lt){pull.vy=(y-pull.ly)/(t-pull.lt);pull.ly=y;pull.lt=t;}
  pull.dy=Math.max(0,dy);pull.sheet.style.transform='translateY('+pull.dy.toFixed(1)+'px)';
  return true;
}
function pullEnd(cancel){
  const p=pull;pull=null;
  if(!p||!p.live){return false;}
  const sheet=p.sheet,sc=$('scrim');
  if(!cancel&&!sc.hidden&&sc.firstChild===sheet&&(p.dy>=Math.min(PULL_AWAY,sheet.offsetHeight*.3)||(p.vy>=PULL_FLICK&&p.dy>=PULL_FLICK_MIN))){
    PULL_FROM=p.dy;try{closeSheet();}finally{PULL_FROM=0;}
  }else{
    sheet.classList.remove('pull');sheet.classList.add('back');sheet.style.transform='';
    setTimeout(function(){sheet.classList.remove('back');},200);
  }
  return true;
}
function wirePull(){
  const sc=$('scrim');
  sc.addEventListener('touchstart',function(e){if(e.touches.length===1){const t=e.touches[0];pullStart(e.target,t.clientX,t.clientY,e.timeStamp,3);}else{pullEnd(true);}},{passive:true});
  /* not passive: an iPhone only lets a page take a drag away from scrolling on the first moves */
  sc.addEventListener('touchmove',function(e){if(!pull){return;}const t=e.touches[0];if(pullMove(t.clientX,t.clientY,e.timeStamp)&&e.cancelable){e.preventDefault();}},{passive:false});
  sc.addEventListener('touchend',function(){pullEnd(false);});
  sc.addEventListener('touchcancel',function(){pullEnd(true);});
  /* a mouse can pull it too; the click a mouse leaves behind after a pull is not a click */
  sc.addEventListener('mousedown',function(e){if(e.button===0){pullStart(e.target,e.clientX,e.clientY,e.timeStamp,8);}});
  window.addEventListener('mousemove',function(e){if(pull){pullMove(e.clientX,e.clientY,e.timeStamp);}});
  window.addEventListener('mouseup',function(){if(pullEnd(false)){PULL_T=performance.now();}});
  window.addEventListener('click',function(e){if(performance.now()-PULL_T<350){PULL_T=-1e9;e.stopPropagation();e.preventDefault();}},true);
}""")
s.rep("""  $('scrim').addEventListener('click',function(e){if(e.target===$('scrim')&&$('scrim').dataset.kind!=='welcome'){closeSheet();}});""",
"""  $('scrim').addEventListener('click',function(e){if(e.target===$('scrim')&&$('scrim').dataset.kind!=='welcome'){closeSheet();}});
  wirePull();""")
s.save()
