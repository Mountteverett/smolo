# 0.25.1: "Staggered squat to squat" is drawn from the front. One leg goes back, then out to the side, and from the side the step out
# could not be seen. Unflipped it is the left leg in front (the figure's left is on screen right); the right leg steps back, then out.
import sys; sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()
a=s.s.index("  stagsq:{ms:5600,kf:[")
b=s.s.index("]},",a)+3
new = """  /* from the front since 0.25.1: the back foot sits higher and tucked in, then steps level and wide. mid keeps a mirrored copy on the same spot. */
  stagsq:{ms:5600,front:true,mid:50,kf:[
    F({hd:[53,22.5],s:[53,29],h:[53,46],e1:[49.2,37.6],w1:[52.6,45.6],e2:[56.8,37.6],w2:[53.4,45.6],k1:[50.2,56.6],f1:[50.6,66.2],k2:[56.2,58.8],f2:[56.5,71.8]}),
    F({hd:[53,31.3],s:[53,37.8],h:[53,54.6],e1:[49.2,46.4],w1:[52.6,54.4],e2:[56.8,46.4],w2:[53.4,54.4],k1:[47.8,62.6],f1:[50.6,66.2],k2:[58.4,62.4],f2:[56.5,71.8]}),
    F({hd:[50,22.5],s:[50,29],h:[50,46],e1:[46.2,37.6],w1:[49.6,45.6],e2:[53.8,37.6],w2:[50.4,45.6],k1:[45.6,58.8],f1:[43.5,71.8],k2:[54.4,58.8],f2:[56.5,71.8]}),
    F({hd:[50,32.4],s:[50,38.9],h:[50,55.6],e1:[46.2,47.5],w1:[49.6,55.5],e2:[53.8,47.5],w2:[50.4,55.5],k1:[40.6,61.6],f1:[43.5,71.8],k2:[59.4,61.6],f2:[56.5,71.8]})]},"""
s.s=s.s[:a]+new+s.s[b:]
# a front figure can name the line it mirrors on, so a body that shifts sideways keeps its planted foot still when flipped
s.rep("""function flipPose(p,front){
  const o={hd:p.hd,s:p.s,h:p.h,e1:p.e2,w1:p.w2,e2:p.e1,w2:p.w1,k1:p.k2,f1:p.f2,k2:p.k1,f2:p.f1};
  if(front){const c=2*p.h[0];for(const k in o){o[k]=[c-o[k][0],o[k][1]];}}""",
"""function flipPose(p,front,mid){
  const o={hd:p.hd,s:p.s,h:p.h,e1:p.e2,w1:p.w2,e2:p.e1,w2:p.w1,k1:p.k2,f1:p.f2,k2:p.k1,f2:p.f1};
  if(front){const c=2*(mid!=null?mid:p.h[0]);for(const k in o){o[k]=[c-o[k][0],o[k][1]];}}""")
s.rep("if(flip&&flip()){p=flipPose(p,fg.front);}","if(flip&&flip()){p=flipPose(p,fg.front,fg.mid);}")
s.save()
