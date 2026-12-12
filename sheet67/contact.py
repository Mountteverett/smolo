import peb67 as P
C=P.candidates()
h='<html><body style="margin:0;background:#fff;font:600 13px sans-serif"><div style="display:grid;grid-template-columns:repeat(4,300px);gap:6px;padding:14px">'
for c in C:
    h+='<div style="padding:10px;border:1px solid #ddd"><div>%d %s %s</div><div style="display:flex;align-items:flex-end;gap:10px">%s%s%s%s%s%s</div></div>'%(c['n'],c['fam'],c['prop'],P.peb(c,150),P.solid(c,60),P.peb(c,60),P.peb(c,29),P.peb(c,16),P.solid(c,16))
h+='</div></body></html>'
open('contact.html','w').write(h)
