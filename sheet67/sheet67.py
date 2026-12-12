# Smolo brand sheet (build order 1, step 1). Writes sheet67.html; shot.mjs turns it into one PNG. Nothing here is the app, and nothing is published.
import sys
import peb67 as P
from kit67 import *
import mocks67 as M
BEST=int(sys.argv[1]) if len(sys.argv)>1 else 2
B=cand(BEST)
READS={1:'a doorstop, a wedge of cheese',2:'a loaf of bread',3:'a thumb, a tooth',4:'a ghost',5:'a price tag, a SIM card',6:'a house, a tent',7:'a SIM card, a file icon',8:'a SIM card',9:'a helmet, a ghost',10:'a helmet, a jelly bean',11:'a ghost, an egg',12:'a computer mouse, a whale'}
def card(c):
    pick=c['n']==BEST
    h='<div class="card%s">'%(' pick' if pick else '')
    if pick: h+='<div class="tagpick">USED BELOW</div>'
    h+='<div class="cn">%d</div><div class="cl"><b>%s, %s</b>%s</div>'%(c['n'],c['fam'],c['prop'],c['say'])
    h+='<div class="hero">%s%s<div class="circ">%s</div></div>'%(P.peb(c,128),P.solid(c,72),P.peb(c,44))
    h+='<div class="sizes">%s%s%s<div class="gapx"></div>%s%s%s</div>'%(P.peb(c,60),P.peb(c,29),P.peb(c,16),P.solid(c,60),P.solid(c,29),P.solid(c,16))
    h+='<div class="acc">Could be read as: <b>%s</b></div></div>'%READS[c['n']]
    return h
def secA():
    h='<section><h2><i>A</i>Twelve pebbles. Pick one.</h2><p class="lead">Black on white, no color, no motion. Each sits in one square cell of the lettering, drawn with the lettering&rsquo;s own line (3 on a 24 grid), on a flat base so it can sit and pile. Two dot eyes, toward the higher side, and nothing else. Each card shows the line drawing, the one-color shape with the eyes knocked out, the pebble in a circle, and both at 60, 29 and 16. The large drawing stands in for 1024: it is a vector, so nothing changes with size. <b>Zoom until a 60 is as big as an app icon on your Home Screen; the 29 and 16 are then true size.</b></p>'
    for fam,why in (('Loaf','the top edge slopes, one shoulder higher'),('Chip','one top corner cut at 45 degrees'),('River stone','a rounded top whose widest point is off center')):
        h+='<div class="fam">%s: %s</div><div class="grid4">%s</div>'%(fam,why,''.join(card(c) for c in C if c['fam']==fam))
    h+='<p class="lead" style="margin-top:20px"><b>One thing the build order assumed that is not so:</b> it asks for the pebble in &ldquo;the same stroke weight as the move figure&rdquo;. Today&rsquo;s figure has no line at all; it is filled shapes. So the pebble takes the lettering&rsquo;s line, which also lets it stand in for a letter (section D), and the figure is redrawn as a line in the mocks (section E).</p>'
    # how the picked one shows feeling: still frames only
    def pose(label,inner): return '<div style="text-align:center"><svg width="96" height="96" viewBox="-4 -4 32 32" style="overflow:visible">%s</svg><div class="cap" style="margin-top:2px">%s</div></div>'%(inner,label)
    eyes=B['eyes']; d=B['d']
    body='<path d="%s" fill="none" stroke="%s" stroke-width="3"/>'%(d,INK)
    dots=''.join('<circle cx="%.2f" cy="%.2f" r="1.5" fill="%s"/>'%(x,y,INK) for x,y in eyes)
    blink=''.join('<path d="M%.2f %.2fh3.2" stroke="%s" stroke-width="1.6" stroke-linecap="round"/>'%(x-1.6,y,INK) for x,y in eyes)
    arms='<path d="M1.5 16l-4.6 -3.4M22.5 15l4.6 -4.2" stroke="%s" stroke-width="3" stroke-linecap="round"/>'%INK
    h+='<div class="row" style="align-items:center;gap:34px;margin-top:6px"><div style="font:700 15px/1.3 Barlow;width:210px">Number %d, in stills:<div class="cap" style="font-weight:500">feeling shows as squash, tilt and blink. Arms appear only when it acts. It never cheers.</div></div>'%BEST
    h+=pose('still',body+dots)+pose('blink',body+blink)+pose('squash, on landing','<g transform="translate(12 24) scale(1.09 .84) translate(-12 -24)">%s%s</g>'%(body,dots))+pose('tilt','<g transform="rotate(-9 12 22)">%s%s</g>'%(body,dots))+pose('arms, when it acts',arms+body+dots)
    h+='</div></section>'
    return h
COMP=[('homeworkout','Home Workout'),('macrofactor','MacroFactor'),('habittracker','Habit Tracker'),('lightly','Lightly'),('fitbod','Fitbod'),('gymverse','Gymverse'),('strong','Strong')]
def secB():
    order=[];ci=0;pi=0
    for k in range(19):
        if k%3==0: order.append(('c',COMP[ci])); ci+=1
        else: order.append(('p',C[pi])); pi+=1
    def row(size,labels):
        h='<div class="srow"><div class="lab">%d</div>'%size
        for kind,x in order:
            if kind=='c': art='<img src="shelf/icon-%s.png" width="%d" height="%d">'%(x[0],size,size); lab=''
            else: art=icon(x,size); lab=str(x['n'])
            h+='<div class="it">%s%s</div>'%(art,('<em>%s</em>'%lab) if labels else '')
        return h+'</div>'
    h='<section><h2><i>B</i>The shelf test, with your four searches</h2><p class="lead">The seven apps in your screenshots (workout, habit, home workout, strength), cut from the screenshots, with the twelve pebbles among them as icons: a yellow pebble with an ink line on concrete. Numbers under the pebbles match section A.</p>'
    h+='<div class="shelf lt">'+row(60,True)+row(29,False)+row(16,False)+'</div><div class="shelf dk">'+row(60,True)+row(29,False)+row(16,False)+'</div>'
    h+='<p class="lead" style="margin-top:18px"><b>What this shelf shows.</b> Three red or pink icons, three black or navy, one pale blue. Three are letters or monograms, one is a man doing a push-up, one a check mark, one a barbell. No icon is yellow and none sits on a light gray field, so both of our fields are open here. One icon already has a face: Lightly, a soft blue cloud with eyes and brows. A pebble with two dots is a different shape, color and mood, but it is not the only face on the shelf. <b>Limits:</b> two results per search, and four of the eight are ads. Scroll each search further before treating this as settled.</p></section>'
    return h
def secC():
    def one(label,ic60): return '<div style="width:230px"><div style="display:flex;align-items:flex-end;gap:12px">%s</div><div class="cap">%s</div></div>'%(ic60,label)
    def set4(**kw): return icon(B,150,**kw)+'<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start">%s%s%s</div>'%(icon(B,29,**kw),icon(B,16,**kw),'')
    h='<section><h2><i>C</i>Two icons from number %d, and their dark variants</h2><p class="lead">The default is the yellow pebble on concrete. The second puts a stone pebble on a yellow field. Neither is near-black with yellow as its main form; the dark variants are what a phone in dark mode would show.</p><div class="row" style="gap:44px">'%BEST
    h+=one('<b>1. Yellow pebble on concrete.</b> The default.',set4())
    h+=one('<b>2. Stone pebble on yellow.</b>',set4(field=YEL,fill=PAPER))
    h+=one('1, dark variant.',set4(field='#1A1D22',fill=YEL,line=YEL,hair=False))
    h+=one('2, dark variant.',set4(field='#1A1D22',fill='#1A1D22',line=YEL,eyes=YEL,hair=False))
    h+='</div>'
    def mrow(size,dark):
        seq=[('c','homeworkout'),('c','macrofactor'),('p',1),('c','habittracker'),('c','lightly'),('p',2),('c','fitbod'),('c','gymverse'),('c','strong')]
        out='<div class="srow" style="margin:0 0 12px;gap:9px"><div class="lab" style="width:34px">%d</div>'%size
        for k,x in seq:
            if k=='c': art='<img src="shelf/icon-%s.png" width="%d" height="%d">'%(x,size,size)
            elif x==1: art=icon(B,size) if not dark else icon(B,size,field='#1A1D22',fill=YEL,line=YEL,hair=False)
            else: art=icon(B,size,field=YEL,fill=PAPER) if not dark else icon(B,size,field='#1A1D22',fill='#1A1D22',line=YEL,eyes=YEL,hair=False)
            out+='<div class="it">%s</div>'%art
        return out+'</div>'
    h+='<div class="row" style="gap:22px;margin-top:22px"><div class="shelf lt" style="margin:0;padding:18px 20px 8px">%s%s%s</div><div class="shelf dk" style="margin:0;padding:18px 20px 8px">%s%s%s</div></div><p class="lead" style="margin-top:16px"><b>My read.</b> Both icons among your seven apps, on a light page and on a dark one (dark variants on the right). On the light page icon 1 is the quietest thing in the row, and at 16 its field nearly melts into the page. Icon 2 is the loudest and holds its edge at every size. On the dark page both stand out. The build order says to default to icon 1. From this shelf I would lead with icon 2, the yellow field, and keep icon 1 for inside the app. Your call, and it is easier once the pebble is picked.</p></section>'%(mrow(60,False),mrow(29,False),mrow(16,False),mrow(60,True),mrow(29,True),mrow(16,True))
    return h
def secD():
    h='<section><h2><i>D</i>The wordmark</h2><p class="lead">S, M, O and L in the lettering the app already has, in one color, with no gray rungs inside the letters. <b>One change from the build order:</b> RUNG&rsquo;s cells touched, and four colors kept the letters apart. In one color the touching cells fuse: the M&rsquo;s leg and the O&rsquo;s side become one slab. So the lockups below put one stroke of space between the cells. The fused version is shown so you can see why.</p><div class="row" style="gap:28px">'
    def lock(svg,label,bg='#fff',col=INK,border=True,capcol=''):
        return '<div style="flex:1;background:%s;%sborder-radius:10px;padding:34px 34px 26px"><div>%s</div><div style="font:600 21px/1 Barlow;margin-top:16px;color:%s">Small counts.</div><div class="cap" style="margin-top:22px;%s">%s</div></div>'%(bg,'border:1.5px solid var(--line);' if border else '',svg,col,capcol,label)
    h+=lock(word('SMOLO',60,peb_last=B,gap=3),'<b>Lockup 1.</b> The pebble stands in for the last O.')
    h+=lock(word('SMOLO',60,peb_first=B,gap=3),'<b>Lockup 2.</b> The pebble to the left of the full word.')
    h+=lock(word('SMOLO',60,peb_last=B,ink='#F2F2EE',gap=3),'<b style="color:#F2F2EE">Lockup 1</b> on the dark theme.',bg='#0E1013',col='#F2F2EE',border=False,capcol='color:#A1A6AF')
    h+='</div><div class="row" style="gap:44px;margin-top:24px;align-items:center"><div><div>%s</div><div class="cap">Cells touching, as the build order has it. Hard to read in one color.</div></div><div><div style="display:flex;gap:26px;align-items:center;height:44px">%s%s</div><div class="cap">Both lockups at the size the app&rsquo;s top bar uses.</div></div><div class="cap" style="flex:1;margin:0">Lockup 1 needs a pebble about as wide as a letter. Numbers 1, 2, 5, 6, 9, 10 and 12 are; the square ones (3, 4, 7, 8, 11) stand as tall as the letters and read more like a sixth letter than a pebble.</div></div></section>'%(word('SMOLO',44,gap=0),word('SMOLO',18,peb_last=B,gap=3),word('SMOLO',18,peb_first=B,gap=3))
    return h
def secG():
    h='<section><h2><i>G</i>The pile: one stack at 0, 4, 7 and 10</h2><p class="lead">Ten slots in rows of 4, 3, 2 and 1, filled from the bottom row, left to right. A pebble that has dropped is stone: paper fill, ink line, no eyes. Only today&rsquo;s pebble is yellow, and it waits over its slot. The tenth crowns the pile. It is a heap, not a column and not a ladder.</p><div class="row" style="gap:18px">'
    for n,lab in ((0,'0. Nothing dropped yet. Slot 1 is marked.'),(4,'4. The bottom row is full.'),(7,'7. Today&rsquo;s is number 8.'),(10,'10. The stack is done.')):
        h+='<div class="panel" style="flex:1;padding:24px 22px 18px"><div style="height:226px;display:flex;align-items:flex-end;justify-content:center">%s</div><div class="cap">%s</div></div>'%(pile(n,B,width=290),lab)
    h+='</div></section>'
    return h
def page(parts,which,what):
    top='<div class="top"><div>%s<div style="font:600 21px/1 Barlow;margin-top:14px">Small counts.</div></div><p><b style="color:var(--ink)">Brand sheet %s of 2: %s.</b> Build order 1, step 1. Everything after section A is drawn with pebble number %d so there is something to look at. It is redrawn with the pebble you pick.</p><div class="meta">Dec 11, 2026<br>Drawings and mocks, not the app<br>Nothing here is built or published</div></div>'%(word('SMOLO',56,peb_last=B,gap=3),which,what,BEST)
    return '<!doctype html><html><head><meta charset="utf-8"><style>%s</style></head><body><div class="sheet">%s%s</div></body></html>'%(CSS,top,''.join(parts))
def closing():
    return '<section><h2><i>!</i>Not on these sheets</h2><p class="lead">No motion and no sound: the drop, the clack and the opening come in step 2. No Trail screen and no dark-theme screens yet. Nothing was tried on a phone. The words on the mocks are working words; each goes to the copy chat before it is built. The seven app icons are cut from your own screenshots and are here only to test the shelf.</p></section>'
if __name__=='__main__':
    open('sheet67-1.html','w',encoding='utf-8').write(page([secA(),secB(),secC(),secD(),secG()],'1','the pebbles and the mark'))
    open('sheet67-2.html','w',encoding='utf-8').write(page([M.secE(B),M.secF(B),closing()],'2','the screens'))
    print('written')
