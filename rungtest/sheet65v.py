# quick contact sheet for looking: python3 sheet65v.py out.jpg scale name1 name2 ...
import sys
from PIL import Image
out,scale=sys.argv[1],float(sys.argv[2]); ims=[Image.open(n) for n in sys.argv[3:]]
ims=[i.resize((int(i.size[0]*scale),int(i.size[1]*scale)),Image.LANCZOS) for i in ims]
H=max(i.size[1] for i in ims); W=sum(i.size[0] for i in ims)+8*(len(ims)-1)
sheet=Image.new('RGB',(W,H),'#777'); x=0
for i in ims: sheet.paste(i,(x,0)); x+=i.size[0]+8
sheet.save(out,quality=88); print(sheet.size)
