# clean cut, step 2f: cssVar (its last caller went with the burst) and the --warn token (nothing reads it)
import re
from cut import Src
s=Src()
s.del_fn('cssVar')
n=len(re.findall(r'--warn:#[0-9A-Fa-f]{6};',s.s))
if n!=3: s.bad.append('warn tokens %d'%n)
s.s=re.sub(r'--warn:#[0-9A-Fa-f]{6};','',s.s)
s.save()
