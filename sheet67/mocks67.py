# The mock screens for the brand sheet: four "after" screens built to the three screen rules, and four setup screens.
# Type on a mock is 16 or 13 px, plus one huge element. Yellow is on the main action and on today's pebble only.
from kit67 import *
import peb67 as P, fig67
FIG_MOVE=open('/home/claude/rungtest/out67/fig-move.svg',encoding='utf-8').read()
FIG_PUSH=open('/home/claude/rungtest/out65/w67-l844-5best.svg',encoding='utf-8').read()
def ph(inner): return '<div class="ph">%s</div>'%inner
def before(name): return ph('<img src="before/%s.png">'%name)
def scr(inner): return ph('<div class="scr">%s</div>'%inner)
FLAME='<svg width="14" height="16" viewBox="0 0 14 16"><path d="M7 1.2c.6 2.6 4.6 4 4.6 8.4A4.6 4.6 0 0 1 2.4 9.6c0-1.6.8-2.8 1.8-3.6.1 1.5.7 2.4 1.6 2.6C5.6 6 5.9 3.4 7 1.2z" fill="none" stroke="#15171C" stroke-width="1.7" stroke-linejoin="round"/></svg>'
NOTE='<svg width="16" height="16" viewBox="0 0 16 16"><path d="M6 12.5V3.2l7-1.4v9.2M6 12.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM13 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" fill="none" stroke="#15171C" stroke-width="1.6" stroke-linejoin="round"/></svg>'
def week(B,states,left=20,top=0,labels=None,width=350):
    L='MTWTFSS'; cw=width/7.0; h=''
    for i,s in enumerate(states):
        art=mini(B,24,s) if s!='rest' else '<div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center"><i style="width:5px;height:5px;border-radius:50%;background:var(--rail)"></i></div>'
        sub=('<div class="s m" style="margin-top:2px;text-align:center;line-height:1.15">%s</div>'%labels[i]) if labels else ''
        h+='<div class="abs" style="left:%.1fpx;top:%dpx;width:%.1fpx;display:flex;flex-direction:column;align-items:center;gap:5px">%s<div class="s %s">%s</div>%s</div>'%(left+i*cw,top,cw,art,'b' if s=='today' else 'm',L[i],sub)
    return h
def hdr(B):
    return '<div class="abs" style="left:20px;top:28px">%s</div><div class="abs" style="right:20px;top:20px;display:flex;gap:8px"><div class="pill" style="background:var(--surface);height:32px;border-radius:16px;gap:6px">%s<span style="font-size:16px">4</span></div><div class="pill" style="background:var(--surface);height:32px;border-radius:16px;gap:5px"><span style="font-size:16px">640</span><span class="m">XP</span></div></div>'%(word('SMOLO',16,gap=3),FLAME)
def today(B):
    h='<div class="backn" style="right:16px;top:70px;font-size:410px">7</div>'+hdr(B)
    h+='<div class="abs" style="left:39px;top:150px">%s</div>'%pile(6,B,width=312,test=9)
    h+=week(B,['stone','stone','stone','stone','today','hollow','hollow'],top=430)
    h+='<div class="abs b" style="left:20px;top:492px">Push day</div><div class="abs s m" style="left:20px;top:515px">5 moves, about 4 min</div>'
    h+='<div class="abs pill" style="right:20px;top:494px;background:var(--surface);height:32px;border-radius:16px">Beginner&nbsp;&nbsp;&rsaquo;</div>'
    h+='<div class="abs s m" style="left:20px;top:548px">Today&rsquo;s length, in minutes</div><div class="abs" style="left:20px;top:570px;width:350px;display:grid;grid-template-columns:repeat(6,1fr);gap:6px">%s</div>'%''.join('<div class="chipn%s">%s</div>'%(' on' if m==3 else '',m) for m in (3,5,10,15,20,30))
    h+='<div class="abs" style="left:20px;top:626px;width:226px;height:44px;border-radius:14px;background:var(--surface);display:flex;align-items:center;gap:9px;padding:0 14px">%s<span class="sb">Music</span><span class="s m" style="margin-left:auto">Choose</span></div><div class="abs lnk" style="right:24px;top:640px">Customize</div>'%NOTE
    h+='<div class="btn" style="top:692px">Drop today&rsquo;s pebble</div>'+tabs(B,1)
    return scr(h)
def reward(B):
    h='<div class="backn" style="right:16px;top:70px;font-size:410px">7</div><div class="xb">%s</div><div class="segs">%s</div>'%(X,'<i class="d"></i>'*5)
    h+='<div class="abs" style="left:39px;top:138px">%s</div>'%pile(7,B,width=312,today=False,landed=6)
    h+='<div class="abs b" style="left:20px;top:392px">Pebble 7 dropped</div><div class="abs s m" style="right:20px;top:395px">+40 XP</div>'
    h+='<div class="abs b" style="left:20px;top:436px">5-day streak</div>'+week(B,['stone','stone','stone','stone','ink','hollow','hollow'],top=466)
    h+='<div class="abs b" style="left:20px;top:536px">Pick your streak goal</div><div class="abs" style="left:20px;top:564px;width:350px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><div class="chipn" style="box-shadow:inset 0 0 0 2px var(--ink)">7 days</div><div class="chipn">14 days</div><div class="chipn">30 days</div></div>'
    h+='<div class="abs" style="left:20px;top:624px;width:350px">Tomorrow: Pull day, about 4 min. 3 pebbles to the Ember outfit.</div>'
    h+='<div class="abs s m" style="left:20px;top:676px"><b style="color:var(--ink)">28</b> reps&nbsp;&nbsp;&nbsp;<b style="color:var(--ink)">70</b> sec&nbsp;&nbsp;&nbsp;<b style="color:var(--ink)">3</b> min</div>'
    h+='<div class="btn" style="top:724px">Done</div><div class="abs lnk" style="left:0;right:0;top:798px;text-align:center">Next pebble</div>'
    return scr(h)
def allout(B):
    segs=''.join('<i class="%s" style="width:24px"></i>'%('d' if i<5 else ('c' if i==5 else '')) for i in range(9))
    h='<div class="backw" style="left:14px;top:112px;font-size:98px">Decline<br>push-up</div>'
    h+='<div class="xb">%s</div><div class="segs">%s</div><div class="abs s m b" style="right:20px;top:27px">6/9</div>'%(X,segs)
    h+='<div class="abs" style="right:20px;top:70px;display:flex;align-items:flex-end;gap:6px"><div style="background:var(--surface);border-radius:14px 14px 4px 14px;padding:8px 13px" class="sb">New best.</div>%s</div>'%P.peb(B,34,fill=PAPER)
    h+='<div class="abs" style="left:0;top:292px;width:390px">%s</div>'%fig67.line_figure(FIG_PUSH,paper=BG,vb='12 38 76 40',w=0.52)
    h+='<div class="abs pill" style="left:20px;top:506px;box-shadow:inset 0 0 0 1.5px var(--ink)">All out</div>'
    h+='<div class="abs" style="left:17px;top:536px;font:900 150px/0.8 \'Big Shoulders Display\'">13</div><div class="abs b" style="left:142px;top:626px">Smolo does 14</div>'
    def xv(v): return v/15.0*350
    marks='<svg width="350" height="56" viewBox="0 0 350 56" style="overflow:visible"><line x1="0" y1="31" x2="350" y2="31" stroke="%s" stroke-width="2" stroke-linecap="round"/><line x1="0" y1="31" x2="%.1f" y2="31" stroke="%s" stroke-width="4" stroke-linecap="round"/>'%(RAIL,xv(13),INK)
    for v,kind in ((10,'ink'),(12,'ink'),(14,'smolo')):
        x=xv(v)-15
        inner=P.inner(B,fill=INK,eyes=False) if kind=='ink' else P.inner(B,fill=PAPER,eyes=True)
        marks+='<g transform="translate(%.1f 0) scale(%.4f)">%s</g><text x="%.1f" y="50" text-anchor="middle" font-family="Barlow" font-weight="%s" font-size="13" fill="%s">%d</text>'%(x,30/24.0,inner,xv(v),700 if kind=='ink' else 600,INK if kind=='ink' else MUTE,v)
    h+='<div class="abs" style="left:20px;top:644px">%s</svg></div>'%marks
    h+='<div class="abs chipn" style="left:20px;top:704px;width:96px;background:var(--sunk)">Slower</div><div class="abs s m" style="left:0;right:0;top:718px;text-align:center">2.8 s a rep</div><div class="abs chipn" style="right:20px;top:704px;width:96px;background:var(--sunk)">Faster</div>'
    h+='<div class="btn" style="top:756px">Stop the count</div><div class="abs" style="left:0;right:0;top:820px;display:flex;gap:28px;justify-content:center"><span class="lnk s">Back</span><span class="lnk s">Skip</span></div>'
    return scr(h)
def move(B):
    segs=''.join('<i class="%s"></i>'%('c' if i==0 else '') for i in range(5))
    h='<div class="backw" style="left:14px;top:88px;font-size:128px">High<br>knees</div>'
    h+='<div class="xb">%s</div><div class="segs">%s</div><div class="abs s m b" style="right:20px;top:27px">1/5</div>'%(X,segs)
    h+='<div class="abs" style="left:0;top:176px;width:390px">%s</div>'%fig67.line_figure(FIG_MOVE,paper=BG,vb='24 13 62 63',w=0.5)
    h+='<div class="abs pill" style="left:20px;top:596px;background:var(--ink);color:var(--bg);gap:8px">Move 1<span style="display:flex;gap:4px"><i style="width:14px;height:6px;border-radius:3px;background:var(--bg)"></i><i style="width:6px;height:6px;border-radius:3px;background:#70747C"></i><i style="width:6px;height:6px;border-radius:3px;background:#70747C"></i><i style="width:6px;height:6px;border-radius:3px;background:#70747C"></i></span></div>'
    h+='<div class="abs" style="left:17px;top:632px;font:900 150px/0.8 \'Big Shoulders Display\'">28</div><div class="abs m" style="left:178px;top:722px">seconds left</div>'
    h+='<div class="abs" style="left:20px;top:768px;width:350px;height:8px;border-radius:4px;background:var(--sunk)"><i style="display:block;width:26px;height:8px;border-radius:4px;background:var(--ink)"></i></div>'
    h+='<div class="abs" style="left:0;right:0;top:800px;display:flex;gap:30px;justify-content:center"><span class="lnk">Back</span><span class="lnk">How</span><span class="lnk">Skip</span></div>'
    return scr(h)
def strip(chips,empties=0):
    return '<div class="strip"><div class="s b m">Your program</div><div class="ch">%s%s</div></div>'%(''.join('<div class="sc">%s</div>'%c for c in chips),'<div class="sc e"></div>'*empties)
def s_promise(B):
    h='<div class="backn" style="right:6px;top:112px;font-size:560px">3</div>'
    h+='<div class="abs" style="left:20px;top:30px">%s</div><div class="abs s m" style="left:20px;top:62px">Small counts.</div>'%word('SMOLO',20,gap=3)
    h+='<div class="abs" style="left:20px;top:560px;width:350px;height:2px;background:var(--rail);border-radius:1px"></div><div class="abs" style="left:44px;top:425px">%s</div>'%P.peb(B,136,fill=PAPER)
    h+='<div class="abs b" style="left:20px;top:590px;width:330px">Three minutes. That&rsquo;s the whole workout.</div><div class="abs m" style="left:20px;top:618px">A few questions, then three minutes.</div>'
    h+='<div class="btn" style="top:752px">Start</div>'
    return scr(h)
GO=['Get stronger','Get in shape','Feel better','Build a habit','Lose weight','Stress less','Stay healthy','Get back into it']
def s_question(B):
    h=strip(['Get stronger'],3)
    h+='<div class="backn" style="right:22px;top:462px;font-size:360px">1</div><div class="abs s m" style="right:128px;top:716px">of 7</div>'
    h+='<div class="abs b" style="left:20px;top:112px">What brings you here?</div><div class="abs s m" style="left:20px;top:137px">Pick all that fit. Your first pick sets your workouts.</div>'
    tiles=''.join('<div class="tile%s">%s%s</div>'%(' on' if i==0 else '',g,'<i>1</i>' if i==0 else '') for i,g in enumerate(GO))
    h+='<div class="abs" style="left:20px;top:172px;width:350px;display:grid;grid-template-columns:1fr 1fr;gap:10px 12px">%s</div>'%tiles
    h+='<svg class="abs" style="left:0;top:0" width="390" height="300" viewBox="0 0 390 300"><path d="M176 174C270 168 300 96 126 62" fill="none" stroke="%s" stroke-width="1.6" stroke-dasharray="0.1 5" stroke-linecap="round"/><path d="M133.6 59l-8.2 2.6 5.6 6.2" fill="none" stroke="%s" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'%(INK,INK)
    h+='<div class="abs sc" style="left:236px;top:97px;opacity:.55;transform:scale(1.08) rotate(8deg)">Get stronger</div>'
    h+='<div class="btn" style="top:752px">Next</div>'
    return scr(h)
def watch(n,on):
    f,st,tx=(INK,INK,BG) if on else (PAPER,INK,INK)
    return '<svg width="86" height="98" viewBox="0 0 86 98"><path d="M36 4h14M43 4v10M66 22l6 -6" fill="none" stroke="%s" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="56" r="36" fill="%s" stroke="%s" stroke-width="3"/><text x="43" y="62" text-anchor="middle" font-family="Barlow" font-weight="700" font-size="16" fill="%s">%d</text></svg>'%(st,f,st,tx,n)
def s_length(B):
    h=strip(['Get stronger','4 days a week','Beginner','3 min'])
    h+='<div class="backn" style="right:20px;top:462px;font-size:360px">7</div><div class="abs s m" style="right:186px;top:716px">of 7</div>'
    h+='<div class="abs b" style="left:20px;top:112px">How long is a usual workout?</div><div class="abs s m" style="left:20px;top:137px">In minutes. You can change it any day.</div>'
    h+='<div class="abs" style="left:20px;top:176px;width:350px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px 0;justify-items:center">%s</div>'%''.join(watch(m,m==3) for m in (3,5,10,15,20,30))
    h+='<svg class="abs" style="left:0;top:0" width="390" height="300" viewBox="0 0 390 300"><path d="M112 200C230 196 330 170 340 78" fill="none" stroke="%s" stroke-width="1.6" stroke-dasharray="0.1 5" stroke-linecap="round"/><path d="M333.6 84.6l6.6 -6.8 4.4 8.4" fill="none" stroke="%s" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'%(INK,INK)
    h+='<div class="abs sc" style="left:300px;top:128px;opacity:.55;transform:scale(1.1) rotate(-10deg)">3 min</div>'
    h+='<div class="btn" style="top:752px">Next</div>'
    return scr(h)
def s_program(B):
    h=strip(['Get stronger','4 days a week','Beginner','3 min'])
    h+='<div class="backn" style="right:26px;top:112px;font-size:420px">1</div>'
    h+='<div class="abs" style="left:24px;top:176px">%s</div>'%pile(0,B,width=342)
    h+='<div class="abs s m" style="left:20px;top:470px">Your first week</div>'+week(B,['today','hollow','rest','hollow','rest','hollow','rest'],top=496,labels=['Full<br>body','Push','','Legs','','Pull',''])
    h+='<div class="abs s m" style="left:20px;top:654px">Today</div><div class="abs b" style="left:20px;top:674px">Full body day, 3 min</div>'
    h+='<div class="btn" style="top:752px">Start 3 min</div>'
    return scr(h)
def pair(title,name,after,note):
    return ('<div><div class="pcap"><span>Before</span>%s</div>%s</div><div><div class="pcap"><span class="af">After</span>%s</div>%s<div class="pnote">%s</div></div>'%(title,before(name),title,after,note))
def secE(B):
    h='<section><h2><i>E</i>Four screens, before and after</h2><p class="lead">Before is the parked build, 0.25.4, in the light theme. After is a drawing built to the three rules from the reel: <b>three planes</b> (one huge quiet thing behind, the subject in the middle, what you tap in front), <b>yellow means only &ldquo;this is yours to do now&rdquo;</b>, and <b>no middle sizes</b> (one huge element, everything else 16 or 13). The after screens are mocks, not the app. Words on them are working words; the copy chat rules on each.</p><div class="phones">'
    h+=pair('Today','today',today(B),'Behind: the number of today&rsquo;s pebble. Middle: the pile, with Smolo over today&rsquo;s slot; a tap on it starts the workout. Front: one yellow button. The flag marks the next test. The league tab is gone.')
    h+=pair('The reward','reward',reward(B),'The pebble that just dropped sits in its slot, and its number stands behind it. The streak goal loses its yellow, so the one yellow thing is the way on.')
    h+=pair('The all-out set','allout',allout(B),'The only yellow is the button that ends the set. Three pebbles stand on a ground line at your set, your best and Smolo&rsquo;s mark; the passed ones are solid.')
    h+=pair('A move in progress','move',move(B),'The name moves behind the figure, and the count stays clear in front. Nothing is yellow, because there is nothing to press. The figure is the same pose, redrawn as one ink line.')
    h+='</div><p class="lead" style="margin-top:22px"><b>What to judge here.</b> These rules come from one creator&rsquo;s reel, with no data behind them. Two things I would look at hard: at 16 px the workout&rsquo;s name and the promise line are small, and a long move name (&ldquo;Staggered squat to squat&rdquo;) will not fit behind the figure the way &ldquo;High knees&rdquo; does. The yellow rule changes one of the design rules; the rules are updated only after you have seen it here.</p></section>'
    return h
def secF(B):
    h='<section><h2><i>F</i>Setup: promise, then questions, then the program</h2><p class="lead">Four of the screens. Each answer lands in the &ldquo;Your program&rdquo; strip as it is tapped, and the strip stays through to the program. A chip appears only for something the program uses today. The tests move out of setup, to the reward after the first workout.</p><div class="phones">'
    def one(t,s,n): return '<div><div class="pcap"><span class="af">Mock</span>%s</div>%s<div class="pnote">%s</div></div>'%(t,s,n)
    h+=one('1. The promise',s_promise(B),'One line, one button, nothing else to tap. Smolo is stone here; it turns yellow when there is a pebble to drop.')
    h+=one('2. A question',s_question(B),'&ldquo;Get stronger&rdquo; was tapped and is on its way to the strip. Later reasons get no chip, because they do not change the workouts yet. The number behind is the question you are on.')
    h+=one('3. The length',s_length(B),'The last question. The stopwatches stay, as you asked on Dec 10. The picked one is ink, not yellow.')
    h+=one('4. The program',s_program(B),'The strip, the first week, the first workout, and an empty pile with slot 1 marked. Smolo is yellow now: a tap on it or on the button starts the three minutes.')
    h+='</div></section>'
    return h
