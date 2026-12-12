# Shared pieces for the Smolo brand sheet: the lettering, the pile, icons, small line icons, and the sheet's CSS.
import peb67 as P
INK,PAPER,BG,RAIL,YEL,MUTE,SUNK=P.INK,P.PAPER,P.BG,P.RAIL,P.YEL,P.MUTE,P.SUNK
C=P.candidates()
def cand(n): return [c for c in C if c['n']==n][0]
def PH(c): return 19.2 if c['prop']=='5:4' else 24.0   # outer height of the pebble in its 24 cell
# the app's own lettering (GLYPH in the source): 24-unit cells, stroke 3, cells touch
GLYPH={'S':'M24 1.5H1.5V12H22.5V22.5H0','M':'M1.5 24V1.5H22.5V24M12 1.5V13.5','O':'M1.5 1.5H22.5V22.5H1.5Z','L':'M1.5 0V22.5H24',
       'R':'M1.5 24V1.5H16.5V12.75M1.5 12.75H22.5V24','E':'M24 1.5H1.5V22.5H24M1.5 12H16.5','T':'M0 1.5H24M12 1.5V24','A':'M1.5 24V1.5H22.5V24M1.5 12.75H22.5','U':'M1.5 0V22.5H22.5V0'}
def word(w='SMOLO',h=24,ink=INK,peb_last=None,peb_first=None,fill='none',gap=0):
    """gap: units between cells. 0 is how the app's lettering is built (cells touch)."""
    x=0;g=''
    if peb_first is not None:
        g+='<g transform="translate(0 0)">%s</g>'%P.inner(peb_first,fill=fill,ink=ink); x=24+9
    for i,ch in enumerate(w):
        if peb_last is not None and i==len(w)-1: g+='<g transform="translate(%s 0)">%s</g>'%(x,P.inner(peb_last,fill=fill,ink=ink))
        else: g+='<path transform="translate(%s 0)" d="%s"/>'%(x,GLYPH[ch])
        x+=24+gap
    x-=gap
    return '<svg height="%s" width="%.1f" viewBox="0 0 %s 24" fill="none" stroke="%s" stroke-width="3" style="display:block;overflow:visible">%s</svg>'%(h,h*x/24.0,x,ink,g)
def pile(n,c,width=300,today=True,test=None,landed=None,empty=True,flips=(0,1,0,0,1,0,1,0,1,0),ground=True,guide=True,smolo_fill=YEL,stone=PAPER,ink=INK,rail=RAIL,lift=21.5):
    """Ten slots in rows of 4, 3, 2 and 1, filled from the bottom row, left to right. n pebbles have dropped; today's waits over slot n."""
    cw,gap=24.0,2.6; H=PH(c); pitch=H-4.6; W=4*cw+3*gap; top=19.0; base=top+24+3*pitch
    slots=[]
    for r,k in enumerate([4,3,2,1]):
        for j in range(k): slots.append((r*(cw+gap)/2+j*(cw+gap), base-r*pitch-24))
    def at(i,inner,flip=False,rot=0):
        x,y=slots[i]; t='translate(%.2f %.2f)'%(x,y)
        if rot: t+=' rotate(%s 12 24)'%rot
        if flip: t+=' translate(24 0) scale(-1 1)'
        return '<g transform="%s">%s</g>'%(t,inner)
    g=''
    if ground: g+='<line x1="-7" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width="1.5" stroke-linecap="round"/>'%(base+0.75,W+7,base+0.75,rail)
    if empty:
        for i in range(n,10):
            me=(today and i==n)
            g+=at(i,'<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-dasharray="%s" stroke-linecap="round"/>'%(c['d'],ink if me else rail,1.6 if me else 1.3,'2.6 2.6'),flip=bool(flips[i]))
            if test is not None and i==test: x,y=slots[i]; g+='<path transform="translate(%.2f %.2f)" d="M10 17V9.5M10 9.8h6l-1.8 2.3 1.8 2.3h-6" fill="none" stroke="%s" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'%(x,y,MUTE)
    for i in range(min(n,10)):
        g+=at(i,P.inner(c,fill=stone,ink=ink,eyes=False),flip=bool(flips[i]))
        if landed is not None and i==landed:
            x,y=slots[i]; yt=y+(24-H)
            g+='<g stroke="%s" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M%.2f %.2fl-2.6 -4.4M%.2f %.2fl0 -5M%.2f %.2fl2.6 -4.4"/></g>'%(ink,x+4.5,yt-2.4,x+12,yt-3.4,x+19.5,yt-2.4)
    if today and n<10:
        x,y=slots[n]; sy=y-lift
        if guide: g+='<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width="1.3" stroke-dasharray="0.1 3.2" stroke-linecap="round"/>'%(x+12,sy+25.4,x+12,y+(24-H)-1.2,ink)
        g+='<g transform="translate(%.2f %.2f) rotate(-5 12 22)">%s</g>'%(x,sy,P.inner(c,fill=smolo_fill,ink=ink,eyes=True))
    hgt=base+2.4
    return '<svg width="%s" height="%.1f" viewBox="-8 0 %.2f %.2f" style="display:block;overflow:visible">%s</svg>'%(width,width*hgt/(W+16),W+16,hgt,g)
def icon(c,size,field=BG,fill=YEL,ink=INK,line=None,eyes=None,k=0.60,hair=True,cls=''):
    """An app icon: the field with the pebble centered on it."""
    H=PH(c); s=100*k/24.0; x=(100-24*s)/2; y=(100-H*s)/2-(24-H)*s
    line=line or ink; eyes=eyes or ink
    art='<path d="%s" fill="%s" stroke="%s" stroke-width="3" stroke-linejoin="miter"/>'%(c['d'],fill,line)+''.join('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" stroke="none"/>'%(ex,ey,P.ER,eyes) for ex,ey in c['eyes'])
    return '<svg class="ico %s" width="%s" height="%s" viewBox="0 0 100 100" style="display:block;border-radius:22.5%%;%s"><rect width="100" height="100" fill="%s"/><g transform="translate(%.2f %.2f) scale(%.4f)">%s</g></svg>'%(cls,size,size,'box-shadow:0 0 0 0.5px rgba(21,23,28,.18);' if hair else '',field,x,y,s,art)
def mini(c,size,kind):
    """A small pebble for the week row: stone (a kept day), today (ink outline), hollow (a day to come)."""
    if kind=='stone': inner='<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>'%(c['d'],PAPER,INK)
    elif kind=='ink': inner='<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>'%(c['d'],INK,INK)
    elif kind=='today': inner='<path d="%s" fill="none" stroke="%s" stroke-width="2.4" stroke-dasharray="2.6 2.6"/>'%(c['d'],INK)
    else: inner='<path d="%s" fill="none" stroke="%s" stroke-width="2.2"/>'%(c['d'],RAIL)
    return '<svg width="%s" height="%s" viewBox="0 0 24 24" style="display:block">%s</svg>'%(size,size,inner)
FONTS='/home/claude/rung-web/fonts/'
CSS='''
@font-face{font-family:Barlow;font-weight:500;src:url(file://%(F)sbarlow-500.woff2)}
@font-face{font-family:Barlow;font-weight:600;src:url(file://%(F)sbarlow-600.woff2)}
@font-face{font-family:Barlow;font-weight:700;src:url(file://%(F)sbarlow-700.woff2)}
@font-face{font-family:"Big Shoulders Display";font-weight:700;src:url(file://%(F)sbigshoulders-700.woff2)}
@font-face{font-family:"Big Shoulders Display";font-weight:900;src:url(file://%(F)sbigshoulders-900.woff2)}
:root{--bg:#ECEDEA;--surface:#FFFFFF;--sunk:#E1E2DE;--ink:#15171C;--mute:#5C6068;--rail:#B7B9B3;--accent:#FFD60A;--line:rgba(21,23,28,.11)}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--ink);font:500 17px/1.45 Barlow,sans-serif;-webkit-font-smoothing:antialiased}
.sheet{width:1560px;padding:56px 60px 70px}
.top{display:flex;align-items:flex-end;justify-content:space-between;gap:40px;padding-bottom:26px;border-bottom:3px solid var(--ink)}
.top p{margin:0;color:var(--mute);max-width:640px;font-size:17px}
.top .meta{text-align:right;font:600 15px/1.5 Barlow;color:var(--mute)}
section{margin-top:54px}
h2{margin:0 0 6px;font:700 34px/1.1 Barlow;display:flex;align-items:center;gap:16px;letter-spacing:-.01em}
h2 i{font-style:normal;width:46px;height:46px;border:3px solid var(--ink);display:inline-flex;align-items:center;justify-content:center;font:700 24px/1 Barlow}
.lead{margin:8px 0 22px;color:var(--mute);max-width:1100px}
.lead b{color:var(--ink);font-weight:700}
.grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.fam{font:700 15px/1 Barlow;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:26px 0 10px}
.card{border:1.5px solid var(--line);border-radius:6px;padding:16px 18px 14px;position:relative;background:#fff}
.card.pick{border:3px solid var(--ink);padding:14.5px 16.5px 12.5px}
.cn{font:900 54px/0.9 "Big Shoulders Display";position:absolute;left:18px;top:14px}
.cl{margin-left:64px;font:600 14px/1.3 Barlow;color:var(--mute);min-height:42px}
.cl b{display:block;color:var(--ink);font:700 16px/1.2 Barlow}
.hero{display:flex;align-items:flex-end;gap:14px;margin-top:8px}
.hero .circ{width:72px;height:72px;border-radius:50%%;background:var(--bg);display:flex;align-items:center;justify-content:center}
.sizes{display:flex;align-items:flex-end;gap:9px;margin-top:14px;padding-top:12px;border-top:1.5px solid var(--line)}
.sizes .gapx{width:14px}
.sizes span{font:600 12px/1 Barlow;color:var(--mute);align-self:flex-end;margin-left:auto}
.acc{margin-top:10px;font:500 14px/1.3 Barlow;color:var(--mute)}
.acc b{color:var(--ink);font-weight:600}
.tagpick{position:absolute;right:-3px;top:-3px;background:var(--ink);color:#fff;font:700 13px/1 Barlow;padding:7px 10px;letter-spacing:.04em}
.shelf{border-radius:10px;padding:22px 26px 18px;margin-top:14px}
.shelf.lt{background:#fff;border:1.5px solid var(--line)}
.shelf.dk{background:#000;color:#fff}
.srow{display:flex;align-items:flex-end;gap:13px;margin:0 0 14px}
.srow .lab{width:54px;font:700 13px/1 Barlow;color:var(--mute);align-self:center}
.srow .it{display:flex;flex-direction:column;align-items:center;gap:6px;width:60px}
.srow .it em{font:600 12px/1 Barlow;font-style:normal;color:var(--mute)}
.srow img{display:block;border-radius:22.5%%}
.row{display:flex;gap:28px;align-items:flex-start}
.panel{background:var(--bg);border-radius:10px;padding:26px 28px}
.cap{font:600 14px/1.35 Barlow;color:var(--mute);margin-top:10px}
.cap b{color:var(--ink)}
.phones{display:grid;grid-template-columns:repeat(4,335.4px);gap:28px 32.8px}
.pcap{font:700 15px/1.2 Barlow;margin:0 0 9px;display:flex;gap:8px;align-items:center}
.pcap span{font:700 12px/1 Barlow;letter-spacing:.06em;text-transform:uppercase;padding:5px 7px 4px;border:1.5px solid var(--ink)}
.pcap span.af{background:var(--ink);color:#fff}
.pnote{font:500 15px/1.4 Barlow;color:var(--mute);margin-top:10px}
.ph{width:390px;height:844px;border-radius:40px;overflow:hidden;background:var(--bg);zoom:.86;box-shadow:0 0 0 1.5px rgba(21,23,28,.2)}
.ph img{width:390px;height:844px;display:block}
/* ---------- the mock screens: 16 and 13 px, and one huge thing ---------- */
.scr{position:relative;width:390px;height:844px;background:var(--bg);overflow:hidden;font:500 16px/1.35 Barlow;color:var(--ink)}
.scr .abs{position:absolute}
.scr .backn{position:absolute;color:var(--rail);font:900 430px/0.8 "Big Shoulders Display";letter-spacing:-.01em}
.scr .backw{position:absolute;color:var(--rail);font:700 108px/0.9 Barlow;letter-spacing:-.035em}
.scr .b{font-weight:700}.scr .sb{font-weight:600}.scr .m{color:var(--mute)}.scr .s{font-size:13px;line-height:1.3}
.scr .btn{position:absolute;left:20px;right:20px;height:56px;border-radius:18px;background:var(--accent);color:var(--ink);font:700 16px/54px Barlow;text-align:center;box-shadow:inset 0 -3px 0 rgba(21,23,28,.18)}
.scr .lnk{font:600 16px/1 Barlow;color:var(--mute);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}
.scr .chipn{height:44px;border-radius:14px;background:var(--surface);display:flex;align-items:center;justify-content:center;font:700 16px/1 Barlow}
.scr .chipn.on{background:var(--ink);color:var(--bg)}
.scr .pill{display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:13px;font:700 13px/1 Barlow}
.scr .tabs{position:absolute;left:0;right:0;bottom:0;height:84px;border-top:1px solid var(--line);display:flex;padding:0 6px 14px}
.scr .tab{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:600 13px/1 Barlow;color:var(--mute)}
.scr .tab.on{color:var(--ink);font-weight:700}
.scr .xb{position:absolute;left:20px;top:14px;width:44px;height:44px;border-radius:50%%;background:var(--sunk);display:flex;align-items:center;justify-content:center}
.scr .segs{position:absolute;left:78px;top:33px;display:flex;gap:5px}
.scr .segs i{width:44px;height:6px;border-radius:3px;background:var(--sunk)}
.scr .segs i.d{background:var(--ink)}
.scr .segs i.c{background:var(--ink);opacity:.45}
.scr .strip{position:absolute;left:0;right:0;top:0;padding:18px 20px 12px;background:var(--surface);border-bottom:1px solid var(--line);height:92px}
.scr .strip .ch{display:flex;gap:6px;margin-top:9px}
.scr .sc{height:30px;padding:0 10px;border-radius:9px;border:1.5px solid var(--ink);font:600 13px/27px Barlow;white-space:nowrap;background:var(--surface)}
.scr .sc.e{border:1.5px dashed var(--rail);width:58px}
.scr .tile{height:58px;border-radius:14px;background:var(--surface);padding:0 14px;display:flex;align-items:center;justify-content:space-between;font:600 16px/1.1 Barlow}
.scr .tile.on{background:var(--ink);color:var(--bg)}
.scr .tile i{font-style:normal;width:20px;height:20px;border-radius:50%%;background:var(--bg);color:var(--ink);font:700 13px/20px Barlow;text-align:center}
''' % dict(F=FONTS)
def tabicons(c):
    s='stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"'
    trail='<svg width="26" height="24" viewBox="0 0 26 24" %s><path d="M2 21h10v-6.5H2zM14 21h10v-6.5H14zM8 12.5h10V6H8z"/></svg>'%s
    today='<svg width="24" height="24" viewBox="0 0 24 24"><path d="%s" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>'%c['d']
    stats='<svg width="24" height="24" viewBox="0 0 24 24" %s><path d="M5 20V12M12 20V5M19 20V9M3 20h18"/></svg>'%s
    you='<svg width="24" height="24" viewBox="0 0 24 24" %s><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-6 8-6s7 1.5 8 6"/></svg>'%s
    return trail,today,stats,you
def tabs(c,on=1):
    ic=tabicons(c); names=['Trail','Today','Stats','You']
    return '<div class="tabs">'+''.join('<div class="tab%s">%s%s</div>'%(' on' if i==on else '',ic[i],names[i]) for i in range(4))+'</div>'
X='<svg width="16" height="16" viewBox="0 0 16 16"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11" stroke="#15171C" stroke-width="2.2" stroke-linecap="round"/></svg>'
