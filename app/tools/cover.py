# Merge the coverage every suite recorded (lib6, COVER=<folder>) and list what never ran and what never matched.
# Usage: cover.py <folder> [--list]     Reads src/index.html, which must hold the same script and stylesheet the suites ran.
import io,re,sys,json,base64,hashlib,glob,os
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','index.html')
folder=sys.argv[1]
s=io.open(SRC,encoding='utf-8').read()
h=lambda t: hashlib.md5(t.encode('utf-8')).hexdigest()[:12]
scripts=[(m.start(1),m.group(1)) for m in re.finditer(r'<script(?![^>]*src)[^>]*>([\s\S]*?)</script>',s)]
styles=[(m.start(1),m.group(1)) for m in re.finditer(r'<style[^>]*>([\s\S]*?)</style>',s)]
js_at,js=max(scripts,key=lambda x:len(x[1])); css_at,css=max(styles,key=lambda x:len(x[1]))
# offsets in coverage are in UTF-16 code units, as the browser holds the text; map them to Python string indexes
def u16map(t):
    m=[];
    for i,ch in enumerate(t):
        m.append(i)
        if ord(ch)>0xFFFF: m.append(i)
    m.append(len(t)); return m
jm=u16map(js); cm=u16map(css)
jbits=bytearray(len(jm)); cbits=bytearray(len(cm)); fns={}; used=[]
for f in sorted(x for x in glob.glob(os.path.join(folder,'*.json')) if not os.path.basename(x).startswith('_')):
    o=json.load(open(f)); got=False
    for k,v in o['js'].items():
        if v['len']!=len(jm)-1: continue
        b=base64.b64decode(v['bits']); got=True
        for i,x in enumerate(b):
            if x: jbits[i]=1
        for key,c in v['fns'].items(): fns[key]=fns.get(key,0)+c
    for k,v in o['css'].items():
        if v['len']!=len(cm)-1: continue
        b=base64.b64decode(v['bits'])
        for i,x in enumerate(b):
            if x: cbits[i]=1
    used.append(os.path.basename(f)[:-5]+('' if got else ' (no match: other build?)'))
print('suites merged:',len(used),' '.join(used))
line=lambda off: s.count('\n',0,off)+1
# ---- functions that never ran
never=[]
for key,c in fns.items():
    if c: continue
    name,rng=key.rsplit('@',1); a,b=map(int,rng.split('-'))
    never.append((jm[a],jm[b],name))
never.sort()
# keep the outermost: a never-run function inside another never-run function is part of it
top=[]
for a,b,n in never:
    if top and a>=top[-1][0] and b<=top[-1][1]: continue
    top.append((a,b,n))
print('\nFUNCTIONS THAT NEVER RAN: %d (%d bytes)'%(len(top),sum(b-a for a,b,n in top)))
for a,b,n in top:
    print('  line %d  %-22s %5d  %s'%(line(js_at+a),n or '(anonymous)',b-a,js[a:a+90].replace('\n',' ')))
# ---- blocks that never ran inside functions that did (branches), 120 characters or more
runs=[];i=0;N=len(js)
ran=bytearray(N)
for u,x in enumerate(jbits[:len(jm)-1]):
    if x: ran[jm[u]]=1
inside=bytearray(N)
for a,b,n in top:
    for k in range(a,b): inside[k]=1
i=0
while i<N:
    if not ran[i] and not inside[i]:
        j=i
        while j<N and not ran[j] and not inside[j]: j+=1
        txt=js[i:j]
        if j-i>=120 and re.search(r'[A-Za-z]',re.sub(r'/\*[\s\S]*?\*/','',txt)): runs.append((i,j))
        i=j
    else: i+=1
print('\nBLOCKS THAT NEVER RAN inside functions that did (120+ characters): %d (%d bytes)'%(len(runs),sum(b-a for a,b in runs)))
for a,b in runs: print('  line %d  %5d  %s'%(line(js_at+a),b-a,js[a:a+110].replace('\n',' ')))
# ---- style rules that never matched
cu=bytearray(len(css))
for u,x in enumerate(cbits[:len(cm)-1]):
    if x: cu[cm[u]]=1
dead=[]
for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',css):
    sel=m.group(1); core=re.sub(r'^\s*(?:/\*.*?\*/\s*)*','',sel,flags=re.S)
    st=core.strip()
    if not st or st.startswith('@') or re.match(r'^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$',st): continue
    a=m.start(1)+(len(sel)-len(core)); b=m.end()
    if not any(cu[a:b]): dead.append((a,b,st))
print('\nSTYLE RULES THAT NEVER MATCHED: %d (%d bytes)'%(len(dead),sum(b-a for a,b,t in dead)))
for a,b,t in dead: print('  line %d  %s'%(line(css_at+a),css[a:b][:150].replace('\n',' ')))
json.dump({'fn':[[a,b,n] for a,b,n in top],'blocks':runs,'css':[[a,b] for a,b,t in dead],'js_at':js_at,'css_at':css_at},open(os.path.join(folder,'_merged.json'),'w'))
