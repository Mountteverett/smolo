# Cut Smolo's two families down to the characters the app shows and write them to fonts/. build.mjs puts them inside the page.
# Barlow 500/600/700 (words), Big Shoulders Display 700/900 (numerals). Both are SIL Open Font License; the license files sit beside them.
import subprocess,os,shutil
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','tests','node_modules','@fontsource')   # run from app/
uni='U+0020-007E,U+00A0,U+00B0,U+00B7,U+00BD,U+00D7,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026,U+2032,U+2033'
jobs=[('barlow','barlow-latin-%d-normal.woff2',[500,600,700],'barlow-%d.woff2'),('big-shoulders-display','big-shoulders-display-latin-%d-normal.woff2',[700,900],'bigshoulders-%d.woff2')]
for pkg,pat,ws,out in jobs:
    for w in ws:
        src=os.path.join(SRC,pkg,'files',pat%w); dst=os.path.join('fonts',out%w)
        subprocess.check_call(['pyftsubset',src,'--unicodes='+uni,'--layout-features=*','--flavor=woff2','--output-file='+dst,'--no-hinting','--desubroutinize'])
        print(dst,os.path.getsize(src),'->',os.path.getsize(dst))
    for lic in ('LICENSE','LICENSE.md','OFL.txt'):
        p=os.path.join(SRC,pkg,lic)
        if os.path.exists(p): shutil.copy(p,os.path.join('fonts',pkg+'-'+lic)); print('license',p)

# Big Shoulders Display has no fixed-width figures: its "1" is half as wide as its other digits, so a count shifts every time a 1 comes or goes.
# The app already asks for tabular figures wherever a number counts (font-variant-numeric:tabular-nums). This gives the numerals a real tnum
# feature: each digit again, on the widest digit's width, centered. Modifying the font is allowed by its license (OFL 1.1, no reserved name).
import copy
from fontTools.ttLib import TTFont
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
def add_tnum(path):
    f=TTFont(path); glyf=f['glyf']; hm=f['hmtx']; cm=f.getBestCmap()
    names=[cm[ord(c)] for c in '0123456789']; W=max(hm[n][0] for n in names)
    for n in names:
        g=copy.deepcopy(glyf[n]); adv,lsb=hm[n]; dx=round((W-adv)/2)
        if dx and g.numberOfContours>0: g.coordinates.translate((dx,0)); g.recalcBounds(glyf)
        glyf[n+'.tf']=g; hm[n+'.tf']=(W,lsb+dx)
    addOpenTypeFeaturesFromString(f,'feature tnum { '+' '.join('sub %s by %s.tf;'%(n,n) for n in names)+' } tnum;')
    f.flavor='woff2'; f.save(path); print(path,'tnum width',W,os.path.getsize(path))
for w in (700,900): add_tnum('fonts/bigshoulders-%d.woff2'%w)
