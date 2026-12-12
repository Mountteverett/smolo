# The clean cut, step 4: declarations that can never apply. When the same selector is written twice at the top level of the stylesheet, the later
# rule wins for every property it sets, so the earlier rule's declaration of that property is dead. This removes those, and a rule left empty.
# Usage: cssdup.py [--write]
import io,re,sys
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read()
m=max(re.finditer(r'<style[^>]*>([\s\S]*?)</style>',s),key=lambda x:len(x.group(1)))
css=m.group(1); base=m.start(1)
# top-level rules: walk the text, tracking depth
rules=[];i=0;n=len(css);depth=0;start=0
while i<n:
    c=css[i]
    if css.startswith('/*',i):
        j=css.find('*/',i+2); i=n if j<0 else j+2
        if depth==0: start=i
        continue
    if c=='{':
        if depth==0: sel=css[start:i]; open_at=i
        depth+=1
    elif c=='}':
        depth-=1
        if depth==0:
            body=css[open_at+1:i]
            if not sel.strip().startswith('@') and '{' not in body and '/*' not in body:
                rules.append([start,open_at,i,re.sub(r'\s+',' ',sel.strip())])
            start=i+1
    i+=1
def decls(body):
    out=[];d=0;cur='';
    for ch in body:
        if ch=='(' : d+=1
        elif ch==')': d-=1
        if ch==';' and d==0: out.append(cur);cur=''
        else: cur+=ch
    if cur.strip(): out.append(cur)
    return [x for x in out if x.strip()]
prop=lambda d: d.split(':',1)[0].strip().lower()
later={}   # selector -> set of properties set by later rules
edits=[];removed=0;emptied=0
for st,op,en,sel in reversed(rules):
    body=css[op+1:en]; ds=decls(body)
    seen=later.setdefault(sel,set())
    keep=[d for d in ds if not (prop(d) in seen and '!important' not in d)]
    if len(keep)!=len(ds):
        removed+=len(ds)-len(keep)
        if keep: edits.append((op+1,en,';'.join(k.strip() if False else k for k in keep)))
        else: edits.append((st,en+1,None)); emptied+=1
    for d in ds: seen.add(prop(d))
print('declarations a later same-selector rule overrides: %d; rules left empty and removed: %d'%(removed,emptied))
if '--write' in sys.argv:
    out=css
    for a,b,txt in sorted(edits,reverse=True):
        if txt is None:
            # the rule goes, with the newline after it and a comment directly above it that described only it
            e=b
            if out[e:e+1]=='\n': e+=1
            out=out[:a]+out[e:]
        else: out=out[:a]+txt+out[b:]
    s2=s[:base]+out+s[base+len(css):]
    io.open(P,'w',encoding='utf-8').write(s2); print('saved: %d -> %d bytes'%(len(s.encode()),len(s2.encode())))
