# clean cut, step 4 (from the coverage run): code that can never run, and two small repairs the new suites led to
import re
from cut import Src
s=Src()
# the feel dial is never reported as a dial_set, so nothing reads its val
s.rep("text:function(i){return FEELS[i][1];},read:function(i){return [FEELS[i][1],''];},val:function(i){return FEELS[i][0];}}","text:function(i){return FEELS[i][1];},read:function(i){return [FEELS[i][1],''];}}")
# bests are starred in Stats; the You tab draws no star to tap
i=s.s.index("    else if(b.dataset.pb){\n      const k=b.dataset.pb,at=S.pins.indexOf(k);"); j=s.s.index("    else if(b.dataset.a==='ends'){openEnds('you');}",i)
blk=s.s[i:j]
if blk.count('{')!=blk.count('}') or len(blk)>900 or "focus({preventScroll:true})" not in blk: s.bad.append('you pb block')
else: s.s=s.s[:i]+"    "+s.s[j+4:]
s.rep("const b=e.target.closest('[data-a],[data-pb]');if(!b){return;}\n    if(b.dataset.a==='repair')","const b=e.target.closest('[data-a]');if(!b){return;}\n    if(b.dataset.a==='repair')")
# no workout of the program holds a test (the tests are in Stats), so no slot of the pile is ever flagged
s.del_fn('nextTestSlot')
n=s.s.count("test:nextTestSlot(c),")
if n!=2: s.bad.append('nextTestSlot uses %d'%n)
s.s=s.s.replace("test:nextTestSlot(c),","")
s.rep("const today=o.today==null?-1:o.today,test=o.test==null?-1:o.test,land=o.land==null?-1:o.land;let h='';","const today=o.today==null?-1:o.today,land=o.land==null?-1:o.land;let h='';")
s.rep("\n   o.test marks a slot whose workout holds a test, o.land is the one that just landed. */","\n   o.land is the one that just landed. */")
s.rep("(o.gifts&&o.gifts.indexOf(k)>-1&&k>=n&&k!==test?'<circle class=\"pl-gift\" cx=\"12\" cy=\"15\" r=\"2.6\"/>':'')+(k===test&&k>=n?'<path class=\"pl-flag\" d=\"M10 17.5V8h6.6l-1.9 2.3 1.9 2.3H10\"/>':'')+'</g>';","(o.gifts&&o.gifts.indexOf(k)>-1&&k>=n?'<circle class=\"pl-gift\" cx=\"12\" cy=\"15\" r=\"2.6\"/>':'')+'</g>';")
# the strip is in the page from the first paint
s.rep("'<div class=\"pg-strip\" id=\"pgStrip\" hidden><h2 class=\"pg-t\">Your program</h2>","'<div class=\"pg-strip\" id=\"pgStrip\"><h2 class=\"pg-t\">Your program</h2>")
s.rep("const mark=function(){const st=$('pgStrip');if(st){st.hidden=false;paintStrip(null);}};","const mark=function(){paintStrip(null);};")
# a streak goal picked on the reward shows on the streak line at once (the line was renamed in 0.26.0 and this still looked for the old one)
s.rep("const el=$('aims'),sl=document.querySelector('#sBody .streakline');\n  if(el){el.outerHTML=aimBlock();}\n  if(sl){sl.innerHTML='day streak'+aimOf();}","const el=$('aims'),sl=document.querySelector('#sBody .rw-streak');\n  if(el){el.outerHTML=aimBlock();}\n  if(sl){sl.innerHTML='<b>'+S.streak+'-day streak</b>'+aimOf();}")
s.save()
