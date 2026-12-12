# Names in the app's script that nothing refers to. A report only; it deletes nothing.
import io,re,sys,os,glob
HERE=os.path.dirname(os.path.abspath(__file__))
P=os.path.join(HERE,'..','src','index.html')
s=io.open(P,encoding='utf-8').read()
# the scripts, with comments and string contents kept apart
blocks=[(m.start(1),m.end(1)) for m in re.finditer(r'<script(?![^>]*src)[^>]*>([\s\S]*?)</script>',s)]
js=''.join(s[a:b] for a,b in blocks)
def strip_comments(t):
    out=[];i=0;n=len(t);q=None
    while i<n:
        c=t[i]
        if q:
            out.append(c)
            if c=='\\': out.append(t[i+1]); i+=2; continue
            if c==q: q=None
            i+=1; continue
        if c in '\'"`': q=c; out.append(c); i+=1; continue
        if t.startswith('/*',i):
            j=t.find('*/',i+2); i=n if j<0 else j+2; continue
        if t.startswith('//',i) and (i==0 or t[i-1] not in ':\\'):
            j=t.find('\n',i); i=n if j<0 else j; continue
        out.append(c); i+=1
    return ''.join(out)
code=strip_comments(js)
tests=''
for f in glob.glob(os.path.join(HERE,'..','..','tests','*.mjs')):
    tests+=io.open(f,encoding='utf-8').read()
core=re.search(r'window\.(?:RungCore|SmoloCore)=\{([\s\S]*?)\};',code)
core_txt=core.group(0) if core else ''
names={}
for m in re.finditer(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(',code): names.setdefault(m.group(1),'function')
for m in re.finditer(r'(?m)^(?:const|let|var)\s+([^;\n]*)',code):
    # declarators at depth 0 of the statement's first line
    d=0;cur='';parts=[]
    for ch in m.group(1):
        if ch in '([{': d+=1
        elif ch in ')]}': d-=1
        if ch==',' and d==0: parts.append(cur);cur=''
        else: cur+=ch
    parts.append(cur)
    for p in parts:
        mm=re.match(r'\s*([A-Za-z_$][\w$]*)\s*(?:=|$)',p)
        if mm: names.setdefault(mm.group(1),'const')
def span_of_function(name):
    m=re.search(r'\bfunction\s+'+re.escape(name)+r'\s*\(',code)
    if not m: return None
    j=code.index('{',m.end());d=0
    for k in range(j,len(code)):
        if code[k]=='{': d+=1
        elif code[k]=='}':
            d-=1
            if d==0: return (m.start(),k+1)
dead=[];exp_only=[]
for nm,kind in sorted(names.items()):
    rx=re.compile(r'(?<![\w$.])'+re.escape(nm)+r'(?![\w$])')
    hits=[m.start() for m in rx.finditer(code)]
    sp=span_of_function(nm) if kind=='function' else None
    outside=[h for h in hits if not (sp and sp[0]<=h<sp[1])]
    if kind!='function': outside=outside[1:]   # the declaration itself
    in_core=[h for h in outside if core and core.start()<=h<core.end()]
    rest=[h for h in outside if h not in in_core]
    if not rest:
        if in_core:
            used=re.search(r'(?:SmoloCore|\bC)\.'+re.escape(nm)+r'\b',tests) is not None
            exp_only.append((nm,kind,used))
        else: dead.append((nm,kind))
print('NO REFERENCE (%d):'%len(dead)); print('  '+' '.join(n for n,k in dead))
print('ONLY IN THE TEST EXPORT (%d):'%len(exp_only))
print('  used by a suite: '+' '.join(n for n,k,u in exp_only if u))
print('  not used by any suite: '+' '.join(n for n,k,u in exp_only if not u))
# keys the export lists, and whether a suite reads them
if core:
    keys=re.findall(r'(?:^|,)\s*([A-Za-z_$][\w$]*)\s*:',core.group(1))
    unused=[k for k in keys if not re.search(r'(?:SmoloCore|\bC)\.'+re.escape(k)+r'\b',tests)]
    print('EXPORT KEYS NO SUITE READS (%d of %d):'%(len(unused),len(keys))); print('  '+' '.join(unused))
