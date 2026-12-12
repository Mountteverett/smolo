# clean cut, step 4: the test export keeps only what a suite reads (tools/dead.py lists the rest)
import io,re,sys,subprocess
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read()
out=subprocess.run(['python3','/home/claude/rung-web/tools/dead.py'],capture_output=True,text=True).stdout
m=re.search(r'EXPORT KEYS NO SUITE READS[^\n]*\n\s*([^\n]*)',out)
drop=set(m.group(1).split())
print('dropping',len(drop))
def split_top(body):
    parts=[];d=0;cur=''
    for ch in body:
        if ch in '({[': d+=1
        elif ch in ')}]': d-=1
        if ch==',' and d==0: parts.append(cur);cur=''
        else: cur+=ch
    if cur.strip(): parts.append(cur)
    return parts
def prune(start_pat):
    global s
    a=s.index(start_pat); i=s.index('{',a+len(start_pat)-1); d=0
    for j in range(i,len(s)):
        if s[j]=='{': d+=1
        elif s[j]=='}':
            d-=1
            if d==0: break
    parts=split_top(s[i+1:j]); seen=set(); keep=[]; gone=[]
    for p in parts:
        k=p.strip().split(':',1)[0].strip()
        if k in drop or k in seen: gone.append(k); continue
        seen.add(k); keep.append(p.strip())
    # re-wrap at about 400 columns
    lines=[];cur=''
    for p in keep:
        if len(cur)+len(p)>380: lines.append(cur);cur=''
        cur+=p+','
    lines.append(cur.rstrip(','))
    s=s[:i+1]+'\n  '.join(lines)+s[j:]
    return gone
g=[]
g+=prune('window.SmoloCore={')
for pat in ['Object.assign(window.SmoloCore,{KITS','Object.assign(window.SmoloCore,{MOODS','Object.assign(window.SmoloCore,{amtText']:
    g+=prune(pat)
print('removed keys:',len(g),' '.join(g))
io.open(P,'w',encoding='utf-8').write(s)
