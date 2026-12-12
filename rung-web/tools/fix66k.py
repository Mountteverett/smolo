# 0.26.0 (2026-12-11, evening): the design suite's ratchets back to where they were. Every duration, delay and curve the rebuild added is
# moved onto one the app already used; dead first drafts of the opening are removed; no new corner size. The look and the order of events hold.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:110])); return
    s=s.replace(old,new)
R(".pl-smolo .pb-e{transform-origin:50% 50%;animation:plblink 4.2s infinite}",".pl-smolo .pb-e{transform-origin:50% 50%;animation:plblink 3.4s infinite}")
R(".pl.land .pb{animation:pldrop .62s cubic-bezier(.3,0,.7,1) backwards}",".pl.land .pb{animation:pldrop .62s var(--ease) backwards}")
R(".rw-pile.full .pile{transform-origin:0 100%;animation:plsettle .26s ease-out .74s backwards,plshrink .5s cubic-bezier(.6,0,.2,1) 1.06s forwards}",
  ".rw-pile.full .pile{transform-origin:0 100%;animation:plsettle .26s ease-out .7s backwards,plshrink .5s cubic-bezier(.6,0,.2,1) 1s forwards}")
R(".rw-pile.skip .pb,.rw-pile.skip .pile{animation-duration:.001s;animation-delay:0s}",".rw-pile.skip .pb,.rw-pile.skip .pile{animation:none}\n.rw-pile.full.skip .pile{transform:scale(.42)}")
R("animation:flyy .46s cubic-bezier(.3,-.5,.7,1) forwards}","animation:flyy .46s cubic-bezier(.6,0,.2,1) forwards}")
R(".pr-gnd{position:absolute;left:0;right:0;bottom:0;height:2px;border-radius:1px;background:var(--rail)}",".pr-gnd{position:absolute;left:0;right:0;bottom:0;height:2px;border-radius:2px;background:var(--rail)}")
# the opening: one set of rules
R('''.intro.first .wm-l{animation:wmin .26s var(--ease) backwards}
.intro.first .wm-l:nth-of-type(2){animation-delay:.07s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.14s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.21s}
@keyframes wmin{from{opacity:0;translate:0 8px}}
.intro.first .pb{transform-box:fill-box;transform-origin:50% 100%;animation:introdrop .5s cubic-bezier(.3,0,.7,1) .32s backwards}
@keyframes introdrop{0%{translate:0 -70px;opacity:0}15%{opacity:1}70%{translate:0 0;scale:1 1}84%{scale:1.14 .76}100%{scale:1 1}}
.intro.first .intro-tag{animation:tagin .3s ease-out .84s forwards}
''','''.intro.first .pb{transform-box:fill-box;transform-origin:50% 100%}
''')
R('''.intro.first .wm-l{stroke-dasharray:100;animation:wmdraw .3s var(--ease) backwards}
.intro.first .wm-l:nth-of-type(2){animation-delay:.095s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.19s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.285s}
.intro.first .wm-l:nth-of-type(5){animation-delay:.38s}
@keyframes wmdraw{from{stroke-dashoffset:100}}
.intro.first .pb{animation:introdrop .5s var(--ease) .68s backwards}''',
'''.intro.first .wm-l{stroke-dasharray:100;animation:wmdraw .3s var(--ease) .06s backwards}
.intro.first .wm-l:nth-of-type(2){animation-delay:.16s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.26s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.36s}
.intro.first .wm-l:nth-of-type(5){animation-delay:.46s}
@keyframes wmdraw{from{stroke-dashoffset:100}}
.intro.first .pb{animation:introdrop .5s var(--ease) .8s backwards}''')
R(".intro.first .intro-tag{animation:tagin .2s ease-out 1s forwards}",".intro.first .intro-tag{animation:tagin .2s ease-out 1.1s forwards}")
R('''.intro.first .wm-box{transform-box:fill-box;transform-origin:0 50%;animation:wmbox .34s var(--ease) backwards}''','''.intro.first .wm-box{transform-box:fill-box;transform-origin:0 50%;animation:wmbox .35s var(--ease) backwards}''')
R('''.intro.first .wm-l{animation-delay:.16s}
.intro.first .wm-l:nth-of-type(2){animation-delay:.255s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.35s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.445s}
.intro.first .wm-l:nth-of-type(5){animation-delay:.54s}
.intro.first .pb{animation-delay:.82s}
.intro.first .intro-tag{animation-delay:1.12s}
''','')
R("if(first){box.classList.add('first');clack(1.06,0);}","if(first){box.classList.add('first');clack(1.04,0);}")
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))

# Also by hand that evening (after looking at Today with the dials open, You and Stats): fitConsole stands on the pile box; the pile box keeps its
# room when the dials are open; XP left the You tab (Workouts in its place) and Stats got Pebbles dropped; the flame on an at-risk chip; .plus .eyebrow.
# Found by extras.mjs: the Moves and Music panels were placed on the old Today tile (now hidden), so they opened as a sliver. They stand on the
# pile box now. The tile's 4.6 s repaint timer is removed.
