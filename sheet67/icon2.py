# After the sheet (Dec 11, 2:36 PM): the yellow-field icon in two versions at 60, 29 and 16, and the two-steps check on the move screen
# with the figure filled white.
from kit67 import *
import peb67 as P, mocks67 as M, fig67
B=cand(2)
def chalk(s): return icon(B,s,field=YEL,fill=PAPER)
def solidi(s): return icon(B,s,field=YEL,fill=INK,line=INK,eyes=YEL)
def trio(f): return '<div style="display:flex;align-items:flex-end;gap:16px">%s%s%s%s</div>'%(f(150),f(60),f(29),f(16))
COMP=['homeworkout','macrofactor','habittracker','lightly','fitbod','gymverse','strong']
def row(size,dark):
    seq=['homeworkout','macrofactor','A','habittracker','lightly','B','fitbod','gymverse','strong']
    out='<div class="srow" style="margin:0 0 12px;gap:9px"><div class="lab" style="width:30px">%d</div>'%size
    for x in seq:
        art=chalk(size) if x=='A' else solidi(size) if x=='B' else '<img src="shelf/icon-%s.png" width="%d" height="%d">'%(x,size,size)
        out+='<div class="it">%s</div>'%art
    return out+'</div>'
def move(paper):
    segs=''.join('<i class="%s"></i>'%('c' if i==0 else '') for i in range(5))
    h='<div class="backw" style="left:14px;top:88px;font-size:128px">High<br>knees</div>'
    h+='<div class="xb">%s</div><div class="segs">%s</div><div class="abs s m b" style="right:20px;top:27px">1/5</div>'%(X,segs)
    h+='<div class="abs" style="left:0;top:176px;width:390px">%s</div>'%fig67.line_figure(M.FIG_MOVE,paper=paper,vb='24 13 62 63',w=0.5)
    h+='<div class="abs pill" style="left:20px;top:596px;background:var(--ink);color:var(--bg)">Move 1</div>'
    h+='<div class="abs" style="left:17px;top:632px;font:900 150px/0.8 \'Big Shoulders Display\'">28</div><div class="abs m" style="left:178px;top:722px">seconds left</div>'
    h+='<div class="abs" style="left:20px;top:768px;width:350px;height:8px;border-radius:4px;background:var(--sunk)"><i style="display:block;width:26px;height:8px;border-radius:4px;background:var(--ink)"></i></div>'
    h+='<div class="abs" style="left:0;right:0;top:800px;display:flex;gap:30px;justify-content:center"><span class="lnk">Back</span><span class="lnk">How</span><span class="lnk">Skip</span></div>'
    return '<div class="scr">%s</div>'%h
def phone(inner,z): return '<div class="ph" style="zoom:%s">%s</div>'%(z,inner)
h='<!doctype html><html><head><meta charset="utf-8"><style>%s .sheet{width:1560px}</style></head><body><div class="sheet" style="padding-top:44px">'%CSS
h+='<h2><i>1</i>The yellow-field icon, two ways</h2><p class="lead">Pebble 2 on the yellow field at 150, 60, 29 and 16. Left: chalk pebble with an ink outline. Right: solid ink pebble with the eyes knocked out. Under them, both among your seven apps on a light page and a dark page.</p>'
h+='<div class="row" style="gap:70px;align-items:flex-end"><div>%s<div class="cap"><b>A. Chalk pebble, ink outline.</b></div></div><div>%s<div class="cap"><b>B. Solid ink pebble, eyes knocked out.</b></div></div></div>'%(trio(chalk),trio(solidi))
h+='<div class="row" style="gap:22px;margin-top:26px"><div class="shelf lt" style="margin:0;padding:18px 20px 8px">%s%s%s</div><div class="shelf dk" style="margin:0;padding:18px 20px 8px">%s%s%s</div></div>'%(row(60,0),row(29,0),row(16,0),row(60,1),row(29,1),row(16,1))
h+='<p class="lead" style="margin-top:16px"><b>My read.</b> B is the stronger icon. At 16 the chalk pebble&rsquo;s outline is about two pixels and its eyes are specks; the solid one is still a shape with two eyes. B also matches your rule that Smolo is always filled solid. A is friendlier at 150, and that is the only size where it wins.</p>'
h+='<section><h2><i>2</i>Two steps away: the count and the figure</h2><p class="lead">The move screen with the figure filled white inside the ink line, so the limb in front covers the one behind. Left: before, the fill matched the page. Middle: white fill. Right: the white-fill screen shrunk to the size it takes up in your eye from two steps (about 1.5 m), next to a phone held at arm&rsquo;s length.</p>'
h+='<div class="row" style="gap:40px;align-items:flex-end"><div><div class="pcap"><span>Page fill</span>as on the sheet</div>%s</div><div><div class="pcap"><span class="af">White fill</span>your fix 4</div>%s</div><div><div class="pcap"><span class="af">Two steps</span>simulated</div>%s<div class="cap" style="width:230px">The 28 and the pose still read. The words (&ldquo;seconds left&rdquo;, Back, How, Skip) do not, and do not need to.</div></div></div></section>'%(phone(move(BG),.7),phone(move(PAPER),.7),phone(move(PAPER),.267))
h+='</div></body></html>'
open('icon2.html','w',encoding='utf-8').write(h)
