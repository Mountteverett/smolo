# 0.25.0: feedback from an advanced user (relayed by Everett, Dec 10 08:44).
#  1. A way to go back in a workout, for when a move was missed or the pace got away.
#  2. Rest: the word large first, then the next move fills the screen so it is easy to see what is coming.
#  3. Music is its own screen, with no instruction line.
import sys,re
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

# ---------- 1. Back ----------
s.rep("function beginMove(){","""/* Back (0.25.0): for when a move was missed or the pace got away. In a move that has been going five seconds or more it starts that move
   again; otherwise it returns to the move before. Whatever those moves had recorded is taken off, so nothing is counted twice. */
const BACK_RESTART_MS=5000;
function canBack(){return !!SS&&(SS.phase==='move'||SS.phase==='rest')&&(SS.i>0||(SS.phase==='move'&&SS.sub!=='idle'));}
function skipRow(label){return '<div class="linkrow">'+(canBack()?'<button class="link" data-a="backstep">Back</button>':'')+'<button class="link" data-a="skip">'+label+'</button></div>';}
function goBack(){
  if(!canBack()){return;}
  const going=SS.phase==='move'&&SS.sub!=='idle',again=going&&(SS.i===0||Date.now()-SS.stepT0>=BACK_RESTART_MS),to=again?SS.i:SS.i-1;
  clearTick();
  for(let k=to;k<=Math.min(SS.i,SS.steps.length-1);k++){const st=SS.steps[k];if(st.done){SS.xp-=SS.practice?5:10;}st.done=false;delete st.got;delete st.short;delete st.auto;if(st.kind==='test'){delete st.val;}}
  track('move_back',Object.assign(workoutProps(),{from_index:SS.i+1,to_index:to+1,same_move:again,move:SS.steps[to].id,from_rest:SS.phase==='rest'}));
  SS.paused=false;$('session').classList.remove('paused');
  SS.i=to;SS.count=0;SS.chained=false;
  beginMove();
}
function beginMove(){""")
a=s.s.index("function paintActions(){"); b=s.s.index("function finishStep(done,val,short){")
seg=s.s[a:b]
n1=seg.count('''<button class="link" data-a="skip">Skip</button>'''); n2=seg.count('''<button class="link" data-a="skip">Skip the check</button>''')
n3=seg.count("""'<button class="link" data-a="skip">'+(st.max?'Skip':'Skip the check')+'</button>'""")
seg=seg.replace('''<button class="link" data-a="skip">Skip</button>''',"""'+skipRow('Skip')+'""").replace('''<button class="link" data-a="skip">Skip the check</button>''',"""'+skipRow('Skip the check')+'""")
seg=seg.replace("""'<button class="link" data-a="skip">'+(st.max?'Skip':'Skip the check')+'</button>'""","""skipRow(st.max?'Skip':'Skip the check')""")
print('skip links moved into the row:',n1,n2,n3); assert n1>=3 and n3==1
s.s=s.s[:a]+seg+s.s[b:]
s.rep("""    const fin=isCheckpoint()?'<button class="link" data-a="finish">Finish here</button>':'';""","""    const fin=(canBack()?'<button class="link" data-a="backstep">Back</button>':'')+(isCheckpoint()?'<button class="link" data-a="finish">Finish here</button>':'');""")
s.rep("""  else if(a==='skip'){finishStep(false);}
  else if(a==='start'){""","""  else if(a==='skip'){finishStep(false);}
  else if(a==='backstep'){goBack();}
  else if(a==='start'){""")

# ---------- 2. Rest: the word, then the next move takes the screen ----------
s.rep("""    (nx?'<div class="rt-next" aria-hidden="true"><div class="stage" id="stage"></div><p><span>Next</span><b>'+nx[0]+'</b>'+nx[1]+'</p></div>':'')+'</div>';
}""","""    (nx?'<div class="rt-next" aria-hidden="true"><div class="stage" id="stage"></div><p class="rt-eye">Next</p><p class="rt-name">'+nx[0]+'</p><p class="rt-amt">'+nx[1]+'</p></div>':'')+'</div>';
}
/* Rest opens on the word, large. A moment later the next move takes the whole screen: its figure as big as it will be, its name and its amount,
   with the seconds still counting under it. A rest of five seconds or less goes straight there. */
const REST_WORD_MS=2200;
function restNext(rs){
  const el=document.querySelector('#sBody .resttake');if(!el||!el.querySelector('.rt-next')){return;}
  const go=function(){if(el.isConnected){el.classList.add('nx');}};
  clearTimeout(restNextT);if(rs<=5){go();}else{restNextT=setTimeout(go,REST_WORD_MS);}
}
let restNextT=0;""")
s.rep("""    paintActions();restOpen();
    SS.stop=runFig($('stage'),nx.mv.fig,""","""    paintActions();restOpen();restNext(rs);
    SS.stop=runFig($('stage'),nx.mv.fig,""")
s.rep(""".rt-next{display:flex;flex-direction:column;align-items:center;margin-top:10px;animation:rtnext 1.1s ease 2.2s both}
.rt-next .stage{flex:none;width:150px;height:104px;min-height:0;margin:0}""",""".rt-next{display:none}""")
s.rep(""".rt-next p{margin-top:4px;font:500 16px/1.3 var(--body);color:var(--mute)}
.rt-next p span{margin-right:8px}
.rt-next p b{margin-right:6px;font-weight:700;color:var(--ink)}
""","")
s.rep("""@media (max-height:640px){.rt-next .stage{display:none}.rt-next{margin-top:8px}.rt-praise{margin-bottom:8px}}""","""@media (max-height:640px){.rt-praise{margin-bottom:8px}}""")

# ---------- 3. Music: its own screen, and the music only ----------
s.rep("""    '<p class="mu-fine">Press play, then come back.</p>'+
    '<button class="btn wide" data-a="x">Done</button>','music',function(el){""","""    '<button class="btn wide mu-done" data-a="x">Done</button>','music',function(el){""")
s.rep("const APP_VERSION='0.24.0';","const APP_VERSION='0.25.0';")
last=s.s.rfind('</style>')
s.s=s.s[:last]+'''/* ---- rest, second half: the next move takes the screen (0.25.0) ---- */
.resttake.nx{align-items:stretch;justify-content:flex-start;text-align:left}
.resttake.nx>*{animation:rtin .28s var(--ease) both}
@keyframes rtin{from{opacity:0;transform:translateY(8px)}}
.resttake.nx .rt-word,.resttake.nx .rt-praise{display:none}
.resttake.nx .rt-next{order:-1;flex:1;min-height:0;display:flex;flex-direction:column}
.resttake.nx .rt-next .stage{flex:1 1 0;min-height:120px;margin:0 0 12px}
.rt-eye{font:600 14px/1 var(--body);color:var(--mute)}
.rt-name{margin-top:6px;font:700 clamp(26px,7.6vw,32px)/1.1 var(--body)}
.rt-amt{margin-top:6px;font:600 18px/1.3 var(--body);color:var(--mute)}
.resttake.nx .dose{justify-content:flex-start;align-items:baseline;gap:10px;margin-top:14px}
.resttake.nx .dose b{font-size:56px}
.resttake.nx .dose .vh{position:static;width:auto;height:auto;margin:0;clip:auto;clip-path:none;overflow:visible;white-space:normal;font:600 16px/1.2 var(--body);color:var(--mute)}
.resttake.nx .meter{margin-top:10px}
.resttake.nx .pips{justify-content:flex-start}
/* ---- music is its own screen (0.25.0) ---- */
.scrim[data-kind="music"] .sheet{display:flex;flex-direction:column;height:100%;max-height:100%;padding:16px 20px 14px;border-radius:0;overflow-y:auto}
.scrim[data-kind="music"] .sheet::before{display:none}
.scrim[data-kind="music"] .sheet .h1{margin-top:8px}
.scrim[data-kind="music"] .sheet .mu-done{margin-top:auto}
'''+s.s[last:]
s.save()
