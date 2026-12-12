# clean cut, found while bringing the suites over: the reward chord (the reward plays the clack) and the block the count stood on at a new best
from cut import Src
s=Src()
s.rep("  else if(name==='reward'){[NOTE.A4,NOTE.Cs5,NOTE.E5,NOTE.A5].forEach(function(f,i){n(f,i*.085,.75,.8);});n(NOTE.Cs6,.34,.7,2);n(NOTE.E6,.34,.5,2);}","  else if(name==='reward'){",1) if False else None
import re
m=re.search(r"  else if\(name==='reward'\)\{[^\n]*\n",s.s)
if not m: s.bad.append('reward sound')
else: s.s=s.s[:m.start()]+s.s[m.end():]
s.rep("$('sBody').classList.toggle('last',togo<=3&&(p.per||p.n)>=6);N.classList.toggle('best',!!(best&&c>best));","$('sBody').classList.toggle('last',togo<=3&&(p.per||p.n)>=6);")
s.rep("          N.classList.toggle('best',!!(best&&SS.count>best));\n","")
print('block css:',s.del_css(r'\.dose b\.best\b'))
s.save()
