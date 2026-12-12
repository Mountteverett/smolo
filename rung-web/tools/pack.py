# Refresh the Rung transfer pack after a release. Run from anywhere: python3 -I /home/claude/rung-web/tools/pack.py
#
# Needs two things on disk first:
#   /home/claude/packin/manifest.json and /home/claude/packin/index.html   the pack's current ones (read_file with paths, then copy here)
#   /home/claude/docs/rung-transfer.md                                     the note, already updated for this release
# It writes /home/claude/packout/: the new manifest.json, the new index.html (the same page, with the note's text replaced) and, under f/,
# every file that is new or changed since the pack's manifest. It prints the list to give publish_files (patch mode, the pack's slug).
import os, json, hashlib, html, re, shutil, datetime
ROOT='/home/claude'; IN=ROOT+'/packin'; OUT=ROOT+'/packout'; NOTE=ROOT+'/docs/rung-transfer.md'
# files to carry that the old manifest does not list yet (add new ones here each release)
ADD=['rung-web/tools/fix64.py','rung-web/tools/pack.py','rung-web/backup/index.v25-0.25.2-2026-12-10.html',
     'rungtest/allout.mjs','rungtest/pubcheck253.mjs','rungtest/look65.mjs','rungtest/lookjack.mjs','rungtest/figframes.mjs','rungtest/meas65.mjs','rungtest/sheet65.py','rungtest/sheet65v.py',
     # 0.25.4
     'rung-web/tools/fix65.py','rung-web/backup/index.v26-0.25.3-2026-12-10.html','rungtest/copy.mjs','rungtest/upd65.py','rungtest/pubcheck254.mjs',
     'rungtest/look66.mjs','rungtest/meas66.mjs','rungtest/sheet66.py']
PLAIN=('.html','.json','.md','.woff2','.ttf')
def served(dest):
    d,b=os.path.split(dest)
    if b.startswith('.'): b='dot-'+b[1:]
    name=(d.replace('/','__')+'__'+b) if d else b
    return 'f/'+name+('' if name.endswith(PLAIN) else '.txt')
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
old=json.load(open(IN+'/manifest.json',encoding='utf-8'))
was={e['dest']:e for e in old['files']}
dests=[e['dest'] for e in old['files']]+[d for d in ADD if d not in was]
files=[];changed=[]
for d in dests:
    p=os.path.join(ROOT,d); assert os.path.isfile(p),('missing',d)
    e={'served':was[d]['served'] if d in was else served(d),'dest':d,'sha256':sha(p),'bytes':os.path.getsize(p),'exec':bool(was.get(d,{}).get('exec')) or d.endswith('.sh')}
    files.append(e)
    if d not in was or was[d]['sha256']!=e['sha256']: changed.append(e)
assert len({e['served'] for e in files})==len(files)
# batches: under 32 files and 4 MiB each, biggest first
batches=[];cur=[];size=0
for e in sorted(files,key=lambda e:-e['bytes']):
    if cur and (len(cur)>=30 or size+e['bytes']>3400000): batches.append(cur);cur=[];size=0
    cur.append(e['served']);size+=e['bytes']
if cur: batches.append(cur)
src=open(ROOT+'/rung-web/src/index.html',encoding='utf-8').read()
ver=re.search(r"APP_VERSION='([^']+)'",src).group(1)
man={'rung_transfer_manifest':1,'made':datetime.date.today().isoformat(),'app_version':ver,'live_sha256':sha(ROOT+'/rung-web/dist-artifact/index.html'),'root':ROOT,
     'note':'Fetch every batch with read_file(paths=...), plus restore.py; put them in one folder; run: python3 -I restore.py <that folder>','batches':batches,'files':files}
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT+'/f')
json.dump(man,open(OUT+'/manifest.json','w',encoding='utf-8'),indent=1)
for e in changed: shutil.copyfile(os.path.join(ROOT,e['dest']),os.path.join(OUT,e['served']))
# ---- the page: same head, styles and "how to switch chats" box; the note's text is rebuilt from the Markdown ----
def inline(s):
    s=html.escape(s,quote=False)
    return re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
def note_html(md):
    out=[];lines=md.split('\n');i=0;assert lines[0].startswith('# ')
    i=1
    def close(stack):
        while stack: out.append('</li></%s>'%stack.pop())
    stack=[]   # open lists, outermost first: 'ol' or 'ul'
    while i<len(lines):
        l=lines[i];i+=1
        if not l.strip(): continue
        m=re.match(r'^(\s*)(\d+\.|-)\s+(.*)$',l)
        if m:
            depth=1 if len(m.group(1))>=2 else 0; kind='ol' if m.group(2)[0].isdigit() else 'ul'
            while len(stack)>depth+1: out.append('</li></%s>'%stack.pop())
            if len(stack)==depth+1: out.append('</li>')
            else: out.append('<%s>'%kind); stack.append(kind)
            out.append('<li>'+inline(m.group(3)))
            continue
        close(stack)
        if l.startswith('## '): out.append('<h2>'+inline(l[3:])+'</h2>')
        else: out.append('<p>'+inline(l)+'</p>')
    close(stack)
    return '\n'.join(out)
page=open(IN+'/index.html',encoding='utf-8').read()
a=page.index('<section class="notes">')+len('<section class="notes">'); b=page.index('</section>',a)
page=page[:a]+'\n'+note_html(open(NOTE,encoding='utf-8').read())+'\n'+page[b:]
page,n=re.subn(r'(<p class="lede">)[^<]*(</p>)',lambda m:m.group(1)+'Everything a new chat needs to carry on building Rung. Refreshed '+datetime.date.today().strftime('%b %-d, %Y')+', at version '+ver+'.'+m.group(2),page); assert n==1
open(OUT+'/index.html','w',encoding='utf-8').write(page)
print('version',ver,'| files',len(files),'| batches',[len(x) for x in batches],'| changed or new',len(changed))
print(json.dumps([{'as':'index.html','path':OUT+'/index.html'},{'as':'manifest.json','path':OUT+'/manifest.json'}]+[{'as':e['served'],'path':os.path.join(OUT,e['served'])} for e in changed]))
