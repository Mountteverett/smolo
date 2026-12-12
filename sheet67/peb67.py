# Smolo brand sheet (build order 1, step 1): the twelve pebble candidates as drawings, and the helpers that draw them.
# Every pebble is drawn in one 24-unit square cell with the lettering's own line: stroke 3, centerline inset 1.5, flat base on the cell's baseline.
import math
INK='#15171C'; PAPER='#FFFFFF'; BG='#ECEDEA'; RAIL='#B7B9B3'; YEL='#FFD60A'; MUTE='#5C6068'; SUNK='#E1E2DE'
X0,X1,YB=1.5,22.5,22.5
def _u(ax,ay):
    l=math.hypot(ax,ay); return (ax/l,ay/l)
def rpoly(pts,radii):
    """Closed path through pts (clockwise on screen), each corner rounded by its radius (0 = sharp)."""
    n=len(pts); segs=[]
    for i in range(n):
        p0,p1,p2=pts[i-1],pts[i],pts[(i+1)%n]; r=radii[i]
        if r<=0: segs.append(('L',p1,None,0)); continue
        v1=_u(p0[0]-p1[0],p0[1]-p1[1]); v2=_u(p2[0]-p1[0],p2[1]-p1[1])
        ang=math.acos(max(-1,min(1,v1[0]*v2[0]+v1[1]*v2[1])))
        t=r/math.tan(ang/2)
        t=min(t,0.5*math.hypot(p0[0]-p1[0],p0[1]-p1[1]),0.5*math.hypot(p2[0]-p1[0],p2[1]-p1[1])); r=t*math.tan(ang/2)
        a=(p1[0]+v1[0]*t,p1[1]+v1[1]*t); b=(p1[0]+v2[0]*t,p1[1]+v2[1]*t)
        segs.append(('A',a,b,r))
    d=''
    for i,(k,a,b,r) in enumerate(segs):
        d+=('M' if i==0 else 'L')+'%.2f %.2f'%a
        if k=='A': d+='A%.2f %.2f 0 0 1 %.2f %.2f'%(r,r,b[0],b[1])
    return d+'Z'
def loaf(ytl,ytr,rt,rb):
    return rpoly([(X0,ytl),(X1,ytr),(X1,YB),(X0,YB)],[rt,rt,rb,rb])
def chip(yt,cut,side,r,rb):
    if side=='R': pts=[(X0,yt),(X1-cut,yt),(X1,yt+cut),(X1,YB),(X0,YB)]; rad=[r,0,0,rb,rb]
    else: pts=[(X0,yt+cut),(X0+cut,yt),(X1,yt),(X1,YB),(X0,YB)]; rad=[0,0,r,rb,rb]
    return rpoly(pts,rad)
def river(ax,yt,ysl,ysr,rb,kl=0.62,kr=0.62):
    """Flat base, a rounded top whose highest point (ax,yt) is off center. ysl/ysr: where each side turns upright."""
    d ='M%.2f %.2f'%(X0+rb,YB)
    d+='L%.2f %.2f'%(X1-rb,YB)
    d+='A%.2f %.2f 0 0 0 %.2f %.2f'%(rb,rb,X1,YB-rb)
    d+='L%.2f %.2f'%(X1,ysr)
    d+='C%.2f %.2f %.2f %.2f %.2f %.2f'%(X1,ysr-(ysr-yt)*kr, ax+(X1-ax)*kr,yt, ax,yt)
    d+='C%.2f %.2f %.2f %.2f %.2f %.2f'%(ax-(ax-X0)*kl,yt, X0,ysl-(ysl-yt)*kl, X0,ysl)
    d+='L%.2f %.2f'%(X0,YB-rb)
    d+='A%.2f %.2f 0 0 0 %.2f %.2f'%(rb,rb,X0+rb,YB)
    return d+'Z'
T54=24-19.2+1.5   # top centerline for a 5:4 pebble (6.3); 1:1 is 1.5
def candidates():
    C=[]
    def add(i,fam,prop,d,eyes,say): C.append(dict(n=i,fam=fam,prop=prop,d=d,eyes=eyes,say=say))
    # Loaf: the top edge slopes, one shoulder higher. Four corner sizes.
    add(1,'Loaf','5:4',loaf(T54,T54+4.2,2,1.5),[(6.2,12.4),(12.2,13.4)],'left shoulder high, tight corners')
    add(2,'Loaf','5:4',loaf(T54+3.6,T54,4,2.5),[(11.6,14.0),(17.6,13.0)],'right shoulder high')
    add(3,'Loaf','1:1',loaf(1.5,7.2,6,3),[(6.4,11.6),(12.4,12.6)],'square, left high, eyes mid')
    add(4,'Loaf','1:1',loaf(8.4,1.5,8.5,4.5),[(11.4,14.4),(17.4,13.4)],'square, softest corners, eyes low')
    # Chip: one top corner cut at 45 degrees.
    add(5,'Chip','5:4',chip(T54,7,'R',2.5,2),[(5.8,13.2),(11.8,13.2)],'cut on the right')
    add(6,'Chip','5:4',chip(T54,9.5,'L',3.5,2.5),[(12.2,12.6),(18.2,12.6)],'big cut on the left')
    add(7,'Chip','1:1',chip(1.5,9,'R',3,2.5),[(5.6,10.4),(11.6,10.4)],'square, cut right, eyes high')
    add(8,'Chip','1:1',chip(1.5,6.5,'L',5,4),[(11.4,13.6),(17.4,13.6)],'square, small cut, soft corners')
    # River stone: a rounded top whose widest point is off center.
    add(9,'River stone','5:4',river(8.6,T54,15.0,17.4,3.2),[(6.0,13.4),(12.0,13.8)],'peak to the left')
    add(10,'River stone','5:4',river(15.2,T54,18.4,13.4,3.2,0.78,0.55),[(11.8,14.0),(17.8,13.2)],'peak to the right, broad top')
    add(11,'River stone','1:1',river(9.4,1.5,11.5,14.5,4),[(6.2,10.2),(12.2,10.6)],'square, peak left, eyes high')
    add(12,'River stone','5:4',river(16.4,T54+0.6,19.2,13.8,2.6,0.5,0.7),[(12.6,14.6),(18.4,14.0)],'low wedge, long left slope')
    return C
ER=1.5   # an eye is a dot as wide as the line
def peb(c,size,fill='none',ink=INK,eyes=True,flip=False,sw=3,extra='',cls=''):
    """Line pebble as an <svg> of size px."""
    g='<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="miter"/>'%(c['d'],fill,ink,sw)
    if eyes: g+=''.join('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" stroke="none"/>'%(x,y,ER,ink) for x,y in c['eyes'])
    if flip: g='<g transform="translate(24 0) scale(-1 1)">'+g+'</g>'
    return '<svg class="peb %s" width="%s" height="%s" viewBox="0 0 24 24" %s>%s</svg>'%(cls,size,size,extra,g)
def solid(c,size,col=INK,hole=PAPER,flip=False):
    """One-color shape with the eyes knocked out."""
    g='<path d="%s" fill="%s" stroke="%s" stroke-width="3" stroke-linejoin="miter"/>'%(c['d'],col,col)
    g+=''.join('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" stroke="none"/>'%(x,y,ER+0.15,hole) for x,y in c['eyes'])
    if flip: g='<g transform="translate(24 0) scale(-1 1)">'+g+'</g>'
    return '<svg class="peb" width="%s" height="%s" viewBox="0 0 24 24">%s</svg>'%(size,size,g)
def inner(c,fill='none',ink=INK,eyes=True,sw=3):
    g='<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="miter"/>'%(c['d'],fill,ink,sw)
    if eyes: g+=''.join('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" stroke="none"/>'%(x,y,ER,ink) for x,y in c['eyes'])
    return g
