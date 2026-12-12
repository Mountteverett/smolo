# clean cut, step 4: the written workouts lose the titles nobody sees, and the last "floor" in a name goes
import re
from cut import Src
s=Src()
a=s.s.index("const WRITTEN=["); b=s.s.index("\n];",a)
blk=s.s[a:b]
n1=len(re.findall(r"\{t:'(?:[^'\\]|\\.)*',",blk)); n2=len(re.findall(r"tt:\[[^\]]*\],",blk))
blk2=re.sub(r"\{t:'(?:[^'\\]|\\.)*',","{",blk); blk2=re.sub(r"tt:\[[^\]]*\],","",blk2)
print('titles removed:',n1,'level titles removed:',n2)
if n1<20: s.bad.append('written titles')
s.s=s.s[:a]+blk2+s.s[b:]
s.rep("function titleOf(r){const l=r.tt?lvOf(S,'push'):0;return l?r.tt[l-1]:r.t;}\n","")
s.rep("workout_title:SS.n?titleAt(SS.n):titleOf(SS.r),","workout_title:SS.n?titleAt(SS.n):SS.r.t,")
s.rep("(SS.challenge?titleOf(SS.r):(SS.routine?","(SS.challenge?SS.r.t:(SS.routine?")
s.rep("if(SS.n%10===0){res.floor='Stack '+(SS.n/10);}","if(SS.n%10===0){res.stack='Stack '+(SS.n/10);}")
s.rep("(r.floor?'. '+r.floor+' done':'')","(r.stack?'. '+r.stack+' done':'')")
s.save()
