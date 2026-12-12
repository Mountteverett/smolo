# The move figure as an ink line. Today's figure is filled shapes with no outline (skin, top, shorts, shoes). This redraws the same
# shapes, in the same pose, as one line: each depth layer is painted twice, first in ink with a wide round stroke, then in paper on top,
# so only the layer's outer edge shows. Hair stays solid ink. No face, no color.
import re
import xml.etree.ElementTree as ET
def line_figure(svg_text, ink='#15171C', paper='#ECEDEA', rail='#B7B9B3', w=0.62, ground=True, cls='lfig', vb=None, extra_style=''):
    root=ET.fromstring(svg_text)
    for e in root.iter(): e.tag=e.tag.split('}')[-1]
    live=[e for e in root if e.get('class')=='live'][0]
    kids=list(live)
    def has(e,c): return c in (e.get('class') or '').split()
    far=[e for e in kids if has(e,'c-far')]
    far_paths=list(far[0]) if far else []
    body=[];near_leg=[];near_arm=[];head=None;stage='body'
    for e in kids:
        if has(e,'c-shadow') or has(e,'c-far') or has(e,'c-sweat'): continue
        if has(e,'c-head'): head=e; stage='leg'; continue
        if stage=='body': body.append(e)
        elif stage=='leg':
            near_leg.append(e)
            if has(e,'c-shoe'): stage='arm'
        else: near_arm.append(e)
    def d(e): return e.get('d')
    def layer(paths,extra=''):
        ds=''.join('<path d="%s"/>'%d(p) for p in paths if d(p))
        return '<g stroke="%s" stroke-width="%.2f" stroke-linejoin="round" stroke-linecap="round" fill="%s">%s%s</g><g fill="%s" stroke="none">%s%s</g>'%(ink,2*w,ink,ds,extra[0] if extra else '',paper,ds,extra[1] if extra else '')
    out=''
    if ground: out+='<line x1="10" y1="74" x2="90" y2="74" stroke="%s" stroke-width="1.2" stroke-linecap="round"/>'%rail
    for e in root:
        if e.get('class')=='prop': out+='<path d="%s" fill="none" stroke="%s" stroke-width="%.2f" stroke-linecap="round" stroke-linejoin="round"/>'%(e.get('d'),ink,2*w)
    out+=layer(far_paths)
    hd='';hair=''
    if head is not None:
        tr=head.get('transform')
        hdp=[c for c in head if has(c,'c-hd')][0].get('d'); hairp=[c for c in head if has(c,'c-hair')][0].get('d')
        hd=('<path transform="%s" d="%s"/>'%(tr,hdp),'<path transform="%s" d="%s"/>'%(tr,hdp))
        hair='<path transform="%s" d="%s" fill="%s" stroke="%s" stroke-width="%.2f" stroke-linejoin="round"/>'%(tr,hairp,ink,ink,w*0.6)
    out+=layer(body,hd)+hair
    out+=layer(near_leg)+layer(near_arm)
    v=vb or root.get('viewBox')
    return '<svg class="%s" viewBox="%s" preserveAspectRatio="xMidYMax meet" style="%s">%s</svg>'%(cls,v,extra_style,out)
