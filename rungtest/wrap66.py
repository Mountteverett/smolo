# Skip a section of an older suite whose subject is gone in 0.26.0: wraps it in if (!gone(name, why)) { ... }. A .pre66 copy is kept.
# usage: wrap66.py <suite> <line> <why> [block]   line is the section's header line, or with "block" any line inside one top-level { } block
import sys,io,os,re
n,line,why=sys.argv[1],int(sys.argv[2]),sys.argv[3]; block=len(sys.argv)>4
f=n+'.mjs'; L=io.open(f,encoding='utf-8').read().split('\n')
pre=n+'.pre66.mjs'
if not os.path.exists(pre): io.open(pre,'w',encoding='utf-8').write('\n'.join(L))
if 'gone' not in L[0] and not any(re.match(r"import \{[^}]*\bgone\b",x) for x in L[:12]):
    for i,x in enumerate(L[:12]):
        m=re.match(r"import \{([^}]*)\} from './lib6\.mjs';",x)
        if m: L[i]="import {"+m.group(1).rstrip()+", gone } from './lib6.mjs';"; break
    else: sys.exit('no lib import in '+f)
hdr=re.compile(r"^\s{0,2}// -{4,}")
if block:
    a=line-1
    while a>0 and L[a].rstrip()!='{': a-=1
    b=line-1
    while b<len(L) and L[b].rstrip()!='}': b+=1
    name='block at line %d'%(a+1); start=a; end=b+1
else:
    assert hdr.match(L[line-1]),L[line-1][:60]
    name=re.sub(r"^\s*// -+\s*|\s*-+\s*$","",L[line-1]); start=line; end=start
    while end<len(L) and not hdr.match(L[end]): end+=1
    # never swallow the suite's own ending
    while end>start and re.search(r"finish\(\)|browser\.close\(\)",L[end-1]) : end-=1
L[start:end]=["if (!gone(%r, %r)) {"%(n+': '+name[:90],why)]+L[start:end]+["}"]
io.open(f,'w',encoding='utf-8').write('\n'.join(L)); print(f,name[:60],start+1,end)
