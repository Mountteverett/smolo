# 0.26.0 (2026-12-11): the opening on a first open. The letters come in one by one, the pebble drops into place as the last letter,
# and "Small counts." fades in under them. Under 1.6 s, a tap skips it. Someone returning still gets the still mark for under half a second.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:120])); return
    s=s.replace(old,new)
i=s.index('<div class="intro" id="intro" aria-hidden="true">'); j=s.index('</svg></div>',i)
s=s[:j]+'</svg><p class="intro-tag">Small counts.</p></div>'+s[j+len('</svg></div>'):]
R("  /* 0.26.0: the still wordmark, then the app builds in under it. */\n  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,460));},420));",
  "  /* 0.26.0: someone returning gets the still wordmark, then the app builds in under it. A first open gets the opening: the letters come in,\n"
  "     the pebble drops into place as the last of them (the clack plays if sound is already awake), and \"Small counts.\" fades in. */\n"
  "  const first=!(S&&S.placed);\n"
  "  if(first){box.classList.add('first');clack(.62,0);}\n"
  "  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,first?240:460));},first?1340:420));")
CSS='''
/* ---- 0.26.0: the opening on a first open ---- */
.intro-tag{position:absolute;left:0;right:0;top:calc(50% + 32px);text-align:center;font:500 13px/1.3 var(--body);color:var(--mute);opacity:0}
.intro.first .wm-l{animation:wmin .26s var(--ease) backwards}
.intro.first .wm-l:nth-of-type(2){animation-delay:.07s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.14s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.21s}
@keyframes wmin{from{opacity:0;translate:0 8px}}
.intro.first .pb{transform-box:fill-box;transform-origin:50% 100%;animation:introdrop .5s cubic-bezier(.3,0,.7,1) .32s backwards}
@keyframes introdrop{0%{translate:0 -70px;opacity:0}15%{opacity:1}70%{translate:0 0;scale:1 1}84%{scale:1.14 .76}100%{scale:1 1}}
.intro.first .intro-tag{animation:tagin .3s ease-out .84s forwards}
@keyframes tagin{to{opacity:1}}
.intro.go .intro-tag{opacity:0;animation:none}
'''
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))
