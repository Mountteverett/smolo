# The 0.25.3 picture for Everett: eight phone screens in two rows, one short caption each.
from PIL import Image, ImageDraw, ImageFont
import textwrap
R='/home/claude/rungtest/'
panels=[('out65/after-d844-0rest.png','The rest names the number to beat'),
        ('out65/after-d844-1card.png','ALL OUT takes the screen'),
        ('out65/after-d844-3run.png','A number to beat, and the marks'),
        ('out65/after-d844-5best.png','Marks light as you pass them'),
        ('out65/after-d844-2getset.png','The button beats with every rep'),
        ('out65/after-d844-8nudge.png','If you stop, your partner says how'),
        ('out65/jack-mid.png','Jumping jacks: arms out to the sides'),
        ('out65/jack-top.png','Hands meet overhead, head in front')]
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
img.save(R+'Rung 0.25.3 burnout set.png'); print(img.size)
img.resize((img.width//3,img.height//3)).save(R+'out65/sheet65-small.png')
