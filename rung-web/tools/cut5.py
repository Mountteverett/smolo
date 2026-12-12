# clean cut, step 2e: names nothing refers to; color tokens nothing uses; the styles of the ladder's rail and of the old setup track
import re
from cut import Src
s=Src()
s.del_stmt("const LMARK=")
s.rep("const FAR_N=6;   /* from the side, the first six parts are the far arm and leg */\n","")
s.del_fn('secText'); s.del_fn('burst')
s.rep("const FEEL_MOODS=['glad',0,1,2,2];   /* the climber's face for each answer */\n","")
# tokens: every --name declared in a :root block that no var(--name) reads
css=s.s[s.s.index('<style'):s.s.rindex('</style>')]
decl=set(re.findall(r'(--[a-z0-9-]+)\s*:',css)); used=set(re.findall(r'var\((--[a-z0-9-]+)',s.s))|set(re.findall(r"setProperty\('(--[a-z0-9-]+)'",s.s))|set(re.findall(r'style="[^"]*?(--[a-z0-9-]+):',s.s))
unused=sorted(d for d in decl if d not in used)
print('tokens declared and never read:',unused)
s.save()
