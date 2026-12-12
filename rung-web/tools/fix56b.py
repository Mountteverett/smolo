# 0.22.0 pass 1, part 2: tap targets the first pass could not grow (clipped by their container).
import sys
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()
# the chip row hid its overflow to drop chips that wrap to a second line; that also cut the grown hit areas. Clip 6px outside the row instead:
# the first line's hit areas (32 + 6 + 6 = 44) stay, a wrapped line (it starts 6px below) is still hidden.
s.rep('''.chips{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:6px;height:32px;min-width:0;overflow:hidden}''','''.chips{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:6px;height:32px;min-width:0;clip-path:inset(-6px 0)}''')
s.rep('''.plus-cap{margin-top:10px;font:500 13px/1.3 var(--body)''','''.plus-cap{margin-top:10px;padding-bottom:6px;font:500 13px/1.3 var(--body)''')
s.rep('''.plus-cap .tune-hide{display:inline;min-height:0;margin:-8px 0 -8px 4px;padding:8px 4px;font:inherit;color:inherit;text-decoration:underline}''','''.plus-cap .tune-hide{display:inline-block;min-height:0;margin:-14px 0 -14px 4px;padding:14px 4px;font:inherit;color:inherit;text-decoration:underline}
.plus-cap .tune-hide::after{display:none}''')
s.save()
# (applied inline afterwards: .chips clip widened to inset(-6px); .ci-foot links given a real 44 box)
