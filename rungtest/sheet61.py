import sys
from PIL import Image
tag=sys.argv[1]; names=sys.argv[2:]
ims=[Image.open('/home/claude/rungtest/out17/t61-%s-%s.png'%(tag,n)) for n in names]
c=Image.new('RGB',(sum(i.width for i in ims)+10*(len(ims)-1),max(i.height for i in ims)),'#888'); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width+10
k=2 if len(ims)<=4 else 3
c.resize((c.width//k,c.height//k)).save('/home/claude/rungtest/out17/t61-%s.png'%tag); print(c.size)
