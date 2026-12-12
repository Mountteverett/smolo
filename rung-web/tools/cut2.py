# clean cut, step 2b: five of the six partners and the picker; the ladder (rail, climber, sections); the climber-only figures and the rear view.
import re
from cut import Src
s=Src()
def fn_edit(sig,f):
    i,k=s._fn_span(sig); s.s=s.s[:i]+f(s.s[i:k])+s.s[k:]
def need(cond,msg):
    if not cond: s.bad.append(msg)
# ---------- partners ----------
s.del_between('/* ---------- characters ----------','/* ---------- drawing a climber ----------')
s.rep('/* ---------- drawing a climber ----------','/* ---------- drawing the figure ----------')
# the head: one figure, hair and no face, from the side or the front
i,k=s._fn_span('function headMarkup(')
one=s.s[i:k]
a=one.index("    const round='"); b=one.index("  }\n  const st=ch.style")
body=one[a:b]
m=re.search(r"    if\(rear\)\{return round\+'[^\n]*\n",body); need(bool(m),'rear line in headMarkup')
body=body.replace(m.group(0),'')
s.s=s.s[:i]+"function headMarkup(front){\n"+body.replace("\n    ","\n  ").replace("    const round","  const round",1)+"}"+s.s[k:]
s.rep("/* The head, in its own frame: up is along the neck and, from the side, the face looks toward +x. About 8 units tall, as a head is on a body this size. */",
      "/* The head, in its own frame: up is along the neck and, from the side, it looks toward +x. About 8 units tall, as a head is on a body this size.\n   It has hair and no face. */")
# the body: no build per character
def bp(t):
    n=len(re.findall(r'\*B\b',t)); need(n==7,'bodyParts *B count %d'%n)
    return re.sub(r'\*B\b','',t).replace('function bodyParts(p,front,B){','function bodyParts(p,front){')
fn_edit('function bodyParts(',bp)
s.rep("/* The shapes of a body in a pose, by part. B is the build: how broad this character is. From the side, limb 1 is the near one; from the front it is\n   the one on the left of the screen. */",
      "/* The shapes of a body in a pose, by part. From the side, limb 1 is the near one; from the front it is the one on the left of the screen. */")
s.rep("function poseMarkup(p,ch,front,rear){\n  const o=bodyParts(p,front,ch.b||1),","function poseMarkup(p,front){\n  const o=bodyParts(p,front),")
s.rep("if(k==='H'){const hm=headMarkup(ch,front,rear),tr=headTurn(p);","if(k==='H'){const hm=headMarkup(front),tr=headTurn(p);")
s.rep("function poseApply(els,p,front,B){\n  const o=bodyParts(p,front,B||1),","function poseApply(els,p,front){\n  const o=bodyParts(p,front),")
s.rep("function frontShoulders(p,B){","function frontShoulders(p){")
s.rep("return [[c[0]-f[0]*4.6*B,c[1]-f[1]*4.6*B],[c[0]+f[0]*4.6*B,c[1]+f[1]*4.6*B]];","return [[c[0]-f[0]*4.6,c[1]-f[1]*4.6],[c[0]+f[0]*4.6,c[1]+f[1]*4.6]];")
s.rep("function arcPose(a,b,t,B){\n  const o=lerpPose(a,b,t),sa=frontShoulders(a,B||1),sb=frontShoulders(b,B||1),so=frontShoulders(o,B||1),r=Math.PI/180;","function arcPose(a,b,t){\n  const o=lerpPose(a,b,t),sa=frontShoulders(a),sb=frontShoulders(b),so=frontShoulders(o),r=Math.PI/180;")
s.rep("function blendPose(fg,a,b,t,B){return fg.arc?arcPose(a,b,t,B):lerpPose(a,b,t);}","function blendPose(fg,a,b,t){return fg.arc?arcPose(a,b,t):lerpPose(a,b,t);}")
s.rep("clock=opt&&opt.clock,flip=opt&&opt.flip,build=figChar(opt).b||1;let raf=0,dead=false;","clock=opt&&opt.clock,flip=opt&&opt.flip;let raf=0,dead=false;")
s.rep("let p=blendPose(fg,fg.kf[i],fg.kf[(i+1)%n],t,build);","let p=blendPose(fg,fg.kf[i],fg.kf[(i+1)%n],t);")
s.rep("poseApply(els,p,fg.front,build);","poseApply(els,p,fg.front);")
s.rep("/* opt.ch names a character (the climber's own by default). opt.mood is 0 fresh, 1 working, 2 tired, or 'glad'. */\n/* 0.26.0: one figure. Its fill and line are tokens (white with an ink line in light, the reverse in dark), and an outfit colors its kit. */\nconst FIG_ONE={id:'one',name:'',skin:'var(--fig-fill)',hair:'var(--ink)',top:'var(--fig-fill)',bot:'var(--fig-fill)',shoe:'var(--fig-fill)',style:'crop',b:1};\nfunction figChar(opt){const ok=typeof S==='object'&&S;return ok?wear(FIG_ONE):FIG_ONE;}",
      "/* The one figure. Its fill and line are tokens (white with an ink line in light, the reverse in dark), and an outfit colors its kit.\n   opt.mood is 0 fresh, 1 working, 2 tired: the sweat. */\nconst FIG_KIT={skin:'var(--fig-fill)',hair:'var(--ink)',top:'var(--fig-fill)',bot:'var(--fig-fill)',shoe:'var(--fig-fill)'};\nfunction figKit(){return typeof S==='object'&&S?wear(FIG_KIT):FIG_KIT;}")
s.rep("const fg=FIGS[id],ch=figChar(opt),mood=opt&&opt.mood!=null?opt.mood:0;","const fg=FIGS[id],ch=figKit(),mood=opt&&opt.mood!=null?opt.mood:0;")
s.rep("'<svg class=\"fig'+(fg.front?' front':'')+(fg.back?' back':'')+'\" data-mood=\"'+mood+'\" data-char=\"'+ch.id+'\" viewBox=","'<svg class=\"fig'+(fg.front?' front':'')+'\" data-mood=\"'+mood+'\" viewBox=")
s.rep("';--c-shoe:'+ch.shoe+(ch.cap?';--c-cap:'+ch.cap:'')+'\">'+","';--c-shoe:'+ch.shoe+'\">'+")
s.rep("(ghost?'<g class=\"ghost\">'+poseMarkup(ghost,ch,fg.front,fg.back)+'</g>':'')+'<g class=\"live\">'+poseMarkup(pose,ch,fg.front,fg.back)+gearMarkup(gear,pose,fg.front)+'</g></svg>';","(ghost?'<g class=\"ghost\">'+poseMarkup(ghost,fg.front)+'</g>':'')+'<g class=\"live\">'+poseMarkup(pose,fg.front)+gearMarkup(gear,pose,fg.front)+'</g></svg>';")
s.del_fn('faceMarkup')
s.rep("faceMarkup:faceMarkup,",""); s.rep("CHARS:CHARS,","")
# the picker
s.del_between("/* ---- pick your climber ----","function openChars(")
s.rep("    const runner=function(){};\n","")
s.rep("      if(el.querySelector('.chargrid')){runChars(el);}\n","")
s.rep("    runner(false);mark(0);figs();","    mark(0);figs();")
s.rep("const cc=e.target.closest('.charcard'),o=e.target.closest('[data-v]'),","const o=e.target.closest('[data-v]'),")
s.rep("      if(cc){pickChar(cc.dataset.c,'checkin');i++;primeAudio();sfx('tick',NOTE.A4);haptic(12);renderTop();runner(false);paint(1);return;}\n","")
s.rep("soft:false,based:false,char:'ace',follow:true,","soft:false,based:false,follow:true,")
s.rep("b.soft=!!o.soft;b.based=!!o.based;if(CHARS.some(c=>c.id===o.char)){b.char=o.char;}","b.soft=!!o.soft;b.based=!!o.based;")
s.rep("checkin_done:!!S.based,character:S.char,counting:","checkin_done:!!S.based,counting:")
s.rep(",level_cardio:lv.cardio,character:S.char});",",level_cardio:lv.cardio});",2)
s.rep("after_reset:S.epoch>0,character:S.char});setPerson({starting_level:'skipped'});","after_reset:S.epoch>0});setPerson({starting_level:'skipped'});")
s.rep("haptics:S.haptics,char:S.char,follow:S.follow,","haptics:S.haptics,follow:S.follow,")
# the glad face is gone with the faces
s.rep("lit?(done?'jacks':'march'):'idle','',null,{mood:lit?'glad':0});","lit?(done?'jacks':'march'):'idle','',null,null);")
s.rep("stopFig=runFig(h,MOOD_FIG[mood]||'march','',null,{mood:'glad'});","stopFig=runFig(h,MOOD_FIG[mood]||'march','',null,null);")
s.rep("stops.push(runFig(x,x.dataset.fig,'',null,{mood:'glad'}));","stops.push(runFig(x,x.dataset.fig,'',null,null));")
s.rep("SS.stop=runFig($('stage'),'jacks','Celebration',null,{mood:'glad'});","SS.stop=runFig($('stage'),'jacks','Celebration',null,null);")
# ---------- the ladder ----------
s.rep("/* How far up the logo ladder is bright: from the ground to the rung you stand on. Opening the tab lets it rise with the climber. */\n","")
s.del_fn('ladderFill',comment=False)
s.del_between("/* ---- the climber on the ladder ----","/* ---- the app's color ---- */")
s.rep("if(t==='ladder'){$('ladderScroll').scrollTop=0;}buddyStop();","if(t==='ladder'){$('ladderScroll').scrollTop=0;}")
s.rep("  buddyStop();todayCardStop();favCardStop();","  todayCardStop();favCardStop();")
s.rep("    if(e.target.closest('.lhit')){buddyTap();return;}\n","")
s.rep("window.addEventListener('resize',function(){hudHide(0);if(TAB==='ladder'){ladderFill(false);}});","window.addEventListener('resize',function(){hudHide(0);});")
s.del_stmt("const LMARK_OLD=")
s.rep("const LAP=[18,8,13,17,14,7,12,16,6,19],FLOOR_NAMES=[];   /* since 0.26.0 a floor is a stack and has a number, not a name */","const LAP=[18,8,13,17,14,7,12,16,6,19];")
s.del_stmt("const SECTIONS=[")
s.del_fn('sectionOf')
# figures only the climber used, and the view from behind
for fid,nxt in [('climb','  /* onto the rung'),('vault','  dust:{'),('dust','  lookup:{'),('lookup','  wave:{'),('wave','  march:{')]:
    pass
a=s.s.index("  /* from behind, hands on the rails"); b=s.s.index("  march:{ms:2000,kf:[",a)
need(0<b-a<4000,'climber figures span'); s.s=s.s[:a]+s.s[b:]
s.rep("  /* the climber on the Ladder page: standing easy, climbing, looking up the ladder, a wave */\n","  /* standing easy: the streak sheet and the calm music mood */\n")
s.del_stmt("const CLIMB_A=")
s.del_stmt("const FACING=")
s.rep("  renderAll();\n  if(TAB==='ladder'){scrollToCur();}\n}","  renderAll();\n}")
s.save()
