# The 0.25.0 picture for Everett: eight phone screens in two rows, one short caption each.
from PIL import Image, ImageDraw, ImageFont
import textwrap
R='/home/claude/rungtest/'
panels=[('shots56/s59-1-move.png','Back, beside Skip'),
        ('shots56/s59-2-rest-word.png','Rest opens big'),
        ('out17/pz-rest-run.png','Then the next move takes over'),
        ('shots56/s59-5-music.png','Music is its own screen'),
        ('shots56/s59-6-togo.png','Last reps count down'),
        ('shots56/s59-7-best.png','A max set names the mark to beat'),
        ('out17/pz-move.png','Tap anywhere to pause'),
        ('out17/pz-rest.png','Rest can be paused too')]
W,H=585,1266; pad=36; cap=120; cols=4
f=ImageFont.truetype('/home/claude/rungtest/assets/barlow700.ttf',40); n=ImageFont.truetype('/home/claude/rungtest/assets/barlow700.ttf',30)
rows=(len(panels)+cols-1)//cols
img=Image.new('RGB',(cols*W+(cols+1)*pad, rows*(H+cap)+ (rows+1)*pad),'#15171C')
d=ImageDraw.Draw(img)
for i,(p,t) in enumerate(panels):
    c,r=i%cols,i//cols; x=pad+c*(W+pad); y=pad+r*(H+cap+pad)
    im=Image.open(R+p).convert('RGB')
    assert im.size==(W,H),(p,im.size)
    img.paste(im,(x,y))
    d.ellipse((x,y+H+22,x+46,y+H+68),fill='#FFD60A'); 
    tw=d.textlength(str(i+1),font=n); d.text((x+23-tw/2,y+H+27),str(i+1),font=n,fill='#15171C')
    lines=textwrap.wrap(t,width=24)
    assert len(lines)<=2,(t,lines)
    for k,l in enumerate(lines):
        assert d.textlength(l,font=f)<=W-62,(l,d.textlength(l,font=f))
        d.text((x+62,y+H+18+k*46),l,font=f,fill='#F2F2EE')
img.save(R+'Rung 0.25 user feedback.png'); print(img.size)
img.resize((img.width//3,img.height//3)).save(R+'out17/sheet60-small.png')
