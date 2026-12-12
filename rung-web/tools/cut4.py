# clean cut, step 2d: the partner's face in the top bar
from cut import Src
s=Src()
s.rep('    <button class="buddy" id="buddy" hidden></button>\n','')
s.rep("  $('buddy').addEventListener('click',function(){track('top_bar_tapped',{item:'partner',tab:TAB});sfx('tick');haptic(12);showTab('you');});\n","")
s.rep(":not(.btn,.chip,.buddy,.lvchip,.charcard,.tile,",":not(.btn,.chip,.lvchip,.tile,")
print('buddy css:',s.del_css(r'\.buddy\b'))
s.save()
