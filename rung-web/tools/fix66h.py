# 0.26.0 (2026-12-11, 3:15 PM): the mark is locked. Pebble 2, version B, from claude/smolo-mark.md (the Logo chat; Everett said yes to B).
# The same loaf with a rounder low shoulder, a tighter high corner and level eyes a quarter bigger. The solid pebble's eyes are real holes.
# The lockup is the row: pebble, three strokes of space, S M O L O. Today's pebble keeps its eyes level and large, so it no longer tilts.
import sys,io,re
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:120])); return
    s=s.replace(old,new)
OLD='M1.5 13.27A4 4 0 0 1 4.82 9.33L17.82 7.1A4 4 0 0 1 22.5 11.04V20A2.5 2.5 0 0 1 20 22.5H4A2.5 2.5 0 0 1 1.5 20Z'
CL='M1.5 14.82A6.5 6.5 0 0 1 6.9 8.41L18.99 6.34A3 3 0 0 1 22.5 9.3V20A2.5 2.5 0 0 1 20 22.5H5A3.5 3.5 0 0 1 1.5 19Z'
OUT='M0 14.82A8 8 0 0 1 6.65 6.94L18.74 4.86A4.5 4.5 0 0 1 24 9.3V20A4 4 0 0 1 20 24H5A5 5 0 0 1 0 19Z'
HOLES='M9.2 13.3A2.1 2.1 0 1 0 13.4 13.3A2.1 2.1 0 1 0 9.2 13.3ZM15.2 13.3A2.1 2.1 0 1 0 19.4 13.3A2.1 2.1 0 1 0 15.2 13.3Z'
HOLES_S='M8.25 13.3A2.45 2.45 0 1 0 13.15 13.3A2.45 2.45 0 1 0 8.25 13.3ZM15.25 13.3A2.45 2.45 0 1 0 20.15 13.3A2.45 2.45 0 1 0 15.25 13.3Z'
LETTERS=('<path class="wm-l" pathLength="100" transform="translate(33 0)" d="M24 1.5H1.5V12H22.5V22.5H0"/><path class="wm-l" pathLength="100" transform="translate(60 0)" d="M1.5 24V1.5H22.5V24M12 1.5V13.5"/>'
         '<path class="wm-l" pathLength="100" transform="translate(87 0)" d="M1.5 1.5H22.5V22.5H1.5Z"/><path class="wm-l" pathLength="100" transform="translate(114 0)" d="M1.5 0V22.5H24"/>'
         '<path class="wm-l" pathLength="100" transform="translate(141 0)" d="M1.5 1.5H22.5V22.5H1.5Z"/>')
ROW='<g class="pb pb-ink"><path class="pb-s" fill-rule="evenodd" d="'+OUT+HOLES+'"/></g>'+LETTERS
# ---------- the drawing ----------
i=s.index("const PEB_D='"); j=s.index("function pebSvg(kind,cls){",i)
k=s.index("/* The pile. A stack is ten slots",i)   # the pile and the helpers sit between pebIn and pebSvg; keep them
s=s[:i]+("const PEB_D='"+CL+"',PEB_OUT='"+OUT+"',PEB_HOLES='"+HOLES+"',PEB_HOLES_S='"+HOLES_S+"';\n"
  "/* small is the small cut: wider, larger eyes for a lone pebble under 24 px wide */\n"
  "function pebIn(kind,small){\n"
  "  if(kind==='ink'){return '<g class=\"pb pb-ink\"><path class=\"pb-s\" fill-rule=\"evenodd\" d=\"'+PEB_OUT+(small?PEB_HOLES_S:PEB_HOLES)+'\"/></g>';}\n"
  "  const eyes=kind==='today'?(small?'<circle class=\"pb-e\" cx=\"10.7\" cy=\"13.3\" r=\"2.2\"/><circle class=\"pb-e\" cx=\"17.7\" cy=\"13.3\" r=\"2.2\"/>':'<circle class=\"pb-e\" cx=\"11.3\" cy=\"13.3\" r=\"1.9\"/><circle class=\"pb-e\" cx=\"17.3\" cy=\"13.3\" r=\"1.9\"/>'):'';\n"
  "  return '<g class=\"pb pb-'+kind+'\"><path class=\"pb-b\" d=\"'+PEB_D+'\"/>'+eyes+'</g>';\n"
  "}\n")+s[k:]
# ---------- the lockup: in the top bar, the opening and the promise ----------
for a in ['<button class="brand" id="brand" aria-label="Smolo. Change the app color"><svg class="wm" viewBox="0 0 132 24" aria-hidden="true" fill="none" stroke-width="3">',
          '<svg class="intro-m wm" id="introM" viewBox="0 0 132 24" fill="none" stroke-width="3">']:
    if s.count(a)!=1: bad.append((s.count(a),1,a[:90])); continue
    i=s.index(a); j=s.index('</svg>',i)
    s=s[:i]+a.replace('0 0 132 24','0 0 165 24')+ROW+s[j:]
i=s.index("const WORDMARK='"); j=s.index("\nfunction pebSvg(kind,cls){",i)
s=s[:i]+"const WORDMARK='<svg class=\"wm\" viewBox=\"0 0 165 24\" aria-hidden=\"true\" fill=\"none\" stroke-width=\"3\">"+ROW+"</svg>';"+s[j:]
R(OLD,CL)   # the Today tab's icon
# Smolo's mark on the all-out line is Smolo: solid, the small cut
R("pebIn(x[0]==='top'?'mark':'stone')","(x[0]==='top'?pebIn('ink',true):pebIn('stone'))")
R("pebIn(st==='done'?'stone':(st==='now'?'today':'slot'))","pebIn(st==='done'?'stone':(st==='now'?'today':'slot'),true)")
# the opening: the letters draw, the pebble drops in at the left
R("  if(first){box.classList.add('first');clack(.62,0);}\n  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,first?240:460));},first?1340:420));",
  "  if(first){box.classList.add('first');clack(.92,0);}\n  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,first?160:460));},first?1340:420));")
# ---------- icons in the page's head: the main yellow icon, the 16 px drawing for the favicon ----------
ICON16="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%23FFD60A'/%3E%3Cpath d='M2 8.82A4 4 0 0 1 5.33 4.88L11.37 3.85A2.25 2.25 0 0 1 14 6.07V11A2 2 0 0 1 12 13H4.5A2.5 2.5 0 0 1 2 10.5ZM7 7h2v2h-2ZM10 7h2v2h-2Z' fill='%2315171C' fill-rule='evenodd'/%3E%3C/svg%3E"
ICONM=("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1024 1024'%3E%3Crect width='1024' height='1024' fill='%23FFD60A'/%3E%3Cpath transform='translate(176.1 109.57) scale(27.3067)' fill='%2315171C' fill-rule='evenodd' d='"+OUT+HOLES+"'/%3E%3C/svg%3E")
R('<meta name="robots" content="noindex">\n','<meta name="robots" content="noindex">\n<link rel="icon" sizes="16x16" type="image/svg+xml" href="'+ICON16+'">\n<link rel="icon" sizes="any" type="image/svg+xml" href="'+ICONM+'">\n<meta name="theme-color" content="#ECEDEA">\n')
# ---------- styles ----------
CSS='''
/* ---- 0.26.0: the locked mark (pebble 2, version B) ---- */
.pb-s{fill:var(--ink);stroke:none}
.brand svg.wm{width:124px;height:18px}
.intro-m.wm{left:calc(50% - 124px);top:calc(50% - 18px);width:248px;height:36px}
.pr-top .wm{width:165px;height:24px}
.pl-bob{transform:none}                                             /* today's pebble keeps its eyes level */
.pilehost:has(.smolo:active) .pl-bob{transform:scale(1.09,.84)}
.mrk[data-k="top"] .mrk-p{transform-origin:50% 92%;transition:transform .2s var(--ease)}
.mrk[data-k="top"].on .mrk-p{transform:rotate(-9deg)}
:root{--peb-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='OUTHOLES'/%3E%3C/svg%3E")}
.intro.first .wm-l{stroke-dasharray:100;animation:wmdraw .3s var(--ease) backwards}
.intro.first .wm-l:nth-of-type(2){animation-delay:.095s}
.intro.first .wm-l:nth-of-type(3){animation-delay:.19s}
.intro.first .wm-l:nth-of-type(4){animation-delay:.285s}
.intro.first .wm-l:nth-of-type(5){animation-delay:.38s}
@keyframes wmdraw{from{stroke-dashoffset:100}}
.intro.first .pb{animation:introdrop .5s var(--ease) .68s backwards}
@keyframes introdrop{0%{translate:0 -36px;opacity:0}12%{opacity:1}48%{translate:0 0;scale:1 1}64%{scale:1.09 .84}100%{scale:1 1}}
.intro.first .intro-tag{animation:tagin .2s ease-out 1s forwards}
@media (prefers-reduced-motion:reduce){.mrk[data-k="top"] .mrk-p{transition:none}}
'''.replace('OUTHOLES',OUT+HOLES)
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))

# Mistake in this patch, mended by hand (2026-12-11): replacing WORDMARK up to pebSvg also removed wordSvg, backPlane and fitBack,
# which sit between them. They were put back from backup/index.pre-fix66h.html, unchanged.
