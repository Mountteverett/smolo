# The shelf test, rerun on Dec 11 with the locked icon (pebble 2, version B, solid ink on yellow) among the seven real app icons cut from
# Everett's four App Store search screenshots. Sizes 60, 29 and 16 px (drawn at 3x so a phone screenshot of it is honest), on white and on
# black, then the 60 px row blurred (the squint test). Also prints how far each icon's average color is from Smolo's.
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import colorsys, math, sys
S='/home/claude/sheet67/shelf/'; I='/home/claude/rung-web/icons/'
names=['fitbod','gymverse','habittracker','homeworkout','lightly','macrofactor','strong']
labels={'fitbod':'Fitbod','gymverse':'Gymverse','habittracker':'Habit Tracker','homeworkout':'Home Workout','lightly':'Lightly','macrofactor':'MacroFactor','strong':'Strong'}
real={n:Image.open(S+'icon-%s.png'%n).convert('RGB') for n in names}
smolo={60:Image.open(I+'icon-1024.png').convert('RGB'),29:Image.open(I+'icon-small.svg'.replace('.svg','')+'.png') if False else None,16:None}
def smolo_at(px,k):
    # the master above 40 px, the small cut at 29, the 16 px drawing at 16 (each scaled by k with no smoothing for the 16)
    if px>=40: return Image.open(I+'icon-1024.png').convert('RGB').resize((px*k,px*k),Image.LANCZOS)
    if px==16: return Image.open(I+'icon-16.png').convert('RGB').resize((px*k,px*k),Image.NEAREST)
    big=Image.open(I+'icon-small.svg.png').convert('RGB') if False else None
    return Image.open(I+'icon-29.png').convert('RGB').resize((px*k,px*k),Image.NEAREST) if px==29 else None
def rounded(im):
    w=im.width; m=Image.new('L',(w*4,w*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w*4-1,w*4-1),radius=int(w*4*.225),fill=255); m=m.resize((w,w),Image.LANCZOS)
    return im,m
order=['fitbod','habittracker','gymverse','SMOLO','homeworkout','lightly','macrofactor','strong']
K=3
def row(px,bg,blur=0):
    gap=18*K; W=len(order)*px*K+(len(order)+1)*gap; H=px*K+2*gap; r=Image.new('RGB',(W,H),bg); x=gap
    for n in order:
        im=smolo_at(px,K) if n=='SMOLO' else real[n].resize((px,px),Image.LANCZOS).resize((px*K,px*K),Image.NEAREST)
        im,m=rounded(im); r.paste(im,(x,gap),m); x+=px*K+gap
    return r.filter(ImageFilter.GaussianBlur(blur)) if blur else r
rows=[('60 px',row(60,(255,255,255)),row(60,(0,0,0))),('29 px',row(29,(255,255,255)),row(29,(0,0,0))),('16 px',row(16,(255,255,255)),row(16,(0,0,0))),('60 px, blurred',row(60,(255,255,255),10),row(60,(0,0,0),10))]
W=max(a.width for _,a,_ in rows)*2+3*40+150; H=sum(a.height for _,a,_ in rows)+len(rows)*24+150
out=Image.new('RGB',(W,H),(236,237,234)); d=ImageDraw.Draw(out)
try:
    f=ImageFont.truetype('/home/claude/rungtest/node_modules/@fontsource/barlow/files/barlow-latin-600-normal.ttf',34)
except Exception:
    f=ImageFont.load_default()
import glob
fp=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True); f=ImageFont.truetype(fp[0],30) if fp else ImageFont.load_default(); fs=ImageFont.truetype(fp[0],22) if fp else f
d.text((40,34),'Smolo shelf test, Dec 11: the locked icon among the seven apps from your four searches',fill=(21,23,28),font=f)
d.text((40,78),'Smolo is fourth in every row. Left: a white page. Right: a black page (the same yellow icon; there is no dark variant). Drawn at 3x.',fill=(92,96,104),font=fs)
y=130
for lab,a,b in rows:
    d.text((40,y+a.height//2-14),lab,fill=(21,23,28),font=fs); out.paste(a,(190,y)); out.paste(b,(190+a.width+40,y)); y+=a.height+24
out.save('/mnt/user-data/outputs/Smolo shelf test.png'); print(out.size)
# numbers: average color of each icon, and its distance from Smolo's (CIE76 on Lab)
def lab(rgb):
    def f(c):
        c=c/255; return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    r,g,b=[f(c) for c in rgb]; X=(.4124*r+.3576*g+.1805*b)/.95047; Y=.2126*r+.7152*g+.0722*b; Z=(.0193*r+.1192*g+.9505*b)/1.08883
    g2=lambda t: t**(1/3) if t>.008856 else 7.787*t+16/116
    return (116*g2(Y)-16,500*(g2(X)-g2(Y)),200*(g2(Y)-g2(Z)))
def mean(im):
    im=im.resize((32,32),Image.LANCZOS); px=list(im.getdata()); n=len(px); return tuple(sum(p[i] for p in px)/n for i in range(3))
sm=mean(Image.open(I+'icon-1024.png').convert('RGB')); ls=lab(sm)
print('Smolo average color',tuple(round(v) for v in sm))
for n in names:
    m=mean(real[n]); l=lab(m); de=math.dist(l,ls); h,s,v=colorsys.rgb_to_hsv(*[c/255 for c in m])
    print('%-14s avg rgb %s  hue %3d sat %.2f  distance from Smolo %5.1f'%(labels[n],tuple(round(v) for v in m),round(h*360),s,de))
