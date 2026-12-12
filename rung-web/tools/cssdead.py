# The clean cut, step 4: delete the style rules the coverage run says never matched (ranges from cover.py's _merged.json, which must have been
# made from this stylesheet), except rules a KEEP pattern names. A comment directly above a deleted rule goes with it when no rule follows it.
# Usage: cssdead.py <coverage folder> [--write]
import io,re,sys,json,os
P='/home/claude/rung-web/src/index.html'
KEEP=[r'\.ci-pane\.in-l',r'\.ci-ghost\.out-r',r'\.ci-tiles\.six \.qring',r'\.ci-tiles\.six \.opt\.tile\{gap',r'\.rows\.lvgrid li',r'\.ci-jump\{margin-top:8px',r'\.ci-head\{display:block',r'\.ci-fig\{display:none',
      r'\.fitrow::-webkit-scrollbar',r'\.fig \.plate',r'\.fig line\.bar',r'\.gift \.gsv',r'\.session\.paused \.s-pz',r'\.rw-pile\.full',r'\.pg-chip\.on\{animation:none',r'\.intro\.go']
s=io.open(P,encoding='utf-8').read()
m=max(re.finditer(r'<style[^>]*>([\s\S]*?)</style>',s),key=lambda x:len(x.group(1)))
css=m.group(1); base=m.start(1)
mg=json.load(open(os.path.join(sys.argv[1],'_merged.json')))
dead=sorted(mg['css'],reverse=True); gone=0; kept=[]
for a,b in dead:
    txt=css[a:b]
    if not re.match(r'[^{}]+\{[^{}]*\}$',txt): print('!! not a rule at',a,txt[:60]); sys.exit(1)
    if any(re.search(k,txt) for k in KEEP): kept.append(txt[:70]); continue
    e=b
    while css[e:e+1] in (' ','\t'): e+=1
    if css[e:e+1]=='\n': e+=1
    st=a
    # the comment directly above, when what follows the rule is not another rule
    pre=css[:st].rstrip(' \t')
    nxt=css[e:].lstrip()
    if pre.endswith('*/\n') or pre.endswith('*/'):
        c=pre.rfind('/*')
        follows_rule=bool(re.match(r'[^@/}][^{}]*\{',nxt))
        if c>=0 and '*/' not in pre[c:-3] and not follows_rule: st=c
    css=css[:st]+css[e:]; gone+=1
css=re.sub(r'@media[^{}]*\{\s*\}\n?','',css)
print('rules deleted: %d, kept for a suite or a reason: %d'%(gone,len(kept)))
for k in sorted(kept): print('   kept:',k)
if '--write' in sys.argv:
    s2=s[:base]+css+s[base+len(m.group(1)):]
    io.open(P,'w',encoding='utf-8').write(s2); print('saved: %d -> %d bytes'%(len(s.encode()),len(s2.encode())))
