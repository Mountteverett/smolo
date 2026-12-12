# 0.25.0, part three: pause on the rest screen, and a tap anywhere on the workout holds or resumes it.
import sys; sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

# 1. the rest screen gets a Pause link beside Back
s.rep("""(moreDue()?'<button class="btn primary wide" data-a="more">Want more?</button>':'')+'<button class="btn wide" data-a="skiprest" aria-label="Skip rest">Skip</button>'+(fin?'<div class="linkrow">'+fin+'</div>':''));""",
      """(moreDue()?'<button class="btn primary wide" data-a="more">Want more?</button>':'')+'<button class="btn wide" data-a="skiprest" aria-label="Skip rest">Skip</button><div class="linkrow"><button class="link" data-a="pause">Pause</button>'+fin+'</div>');""")
s.rep("""(S.follow?'<button class="link" data-a="pause">Pause</button>':'')+fin+'</div>':""",
      """'<button class="link" data-a="pause">Pause</button>'+fin+'</div>':""")

# 2. the pause mark: one element, shown only while the session is held
s.rep("""  <div class="s-card" id="sCard" hidden aria-hidden="true"></div>""",
      """  <div class="s-pz" id="sPz" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M17 11v26M31 11v26" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg><span>Tap anywhere to resume</span></div>
  <div class="s-card" id="sCard" hidden aria-hidden="true"></div>""")

# 3. a tap on the workout that lands on no control holds it; the next one lets it go
s.rep("""function sessionClick(e){""",
      """/* A tap on the workout screen that lands on no control holds the session, and the next one lets it go.
   A max set and a check are never held, so a tap there does nothing. */
const TAP_GUARD_MS=350;
let tapT=0;
function sessionTap(e){
  if(!SS||e.target.closest('button,a,input,select,textarea,label,[data-a],[data-aim],[role="button"]')){return;}
  const now=Date.now();
  if(now-tapT<TAP_GUARD_MS){return;}
  if(SS.paused){tapT=now;resumeSession();}
  else if(pauseSession('tap')){tapT=now;buzz();}
}
function sessionClick(e){""")
s.rep("""  $('sQuit').addEventListener('click',quitSession);""",
      """  $('sQuit').addEventListener('click',quitSession);
  $('session').addEventListener('click',sessionTap);""")

# 4. styles
css = """
/* 0.25.0: the pause mark. It sits over the dimmed stage and never takes a tap. */
.s-pz{position:absolute;left:0;right:0;top:27%;z-index:3;display:none;flex-direction:column;align-items:center;gap:8px;pointer-events:none;color:var(--ink)}
.s-pz svg{width:72px;height:72px}
.s-pz span{font:600 16px/1.3 var(--font);color:var(--mute)}
.session.paused .s-pz{display:flex;animation:pzin var(--t-fast,160ms) var(--ease) both}
@keyframes pzin{from{opacity:0;scale:.86}to{opacity:1;scale:1}}
@media (prefers-reduced-motion:reduce){.session.paused .s-pz{animation:none}}
"""
i=s.s.rfind('</style>')
s.s=s.s[:i]+css+s.s[i:]
s.save()
