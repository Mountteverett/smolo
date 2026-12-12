# Static design audit of src/index.html against the rung-design-rules checks (A). Prints counts and samples.
import re,sys,collections
s=open(sys.argv[1] if len(sys.argv)>1 else 'src/index.html').read()
styles=[(m.start(1),m.group(1)) for m in re.finditer(r'<style>(.*?)</style>',s,re.S)]
css='\n'.join(x for _,x in styles)
print('style blocks',len(styles),'css chars',len(css),'total',len(s))
# strip comments
cssn=re.sub(r'/\*.*?\*/','',css,flags=re.S)
def top(c,n=40): return ', '.join(f'{k}×{v}' for k,v in c.most_common(n))
rad=collections.Counter(re.findall(r'border-radius:([^;}]+)',cssn)); print('\nRADIUS',len(rad),sum(rad.values()),top(rad,60))
dur=collections.Counter(re.findall(r'(?<![\w.-])(\d*\.?\d+m?s)\b',' '.join(re.findall(r'(?:transition|animation)[a-z-]*:([^;}]+)',cssn)))); print('\nDURATIONS',len(dur),sum(dur.values()),top(dur,60))
cur=collections.Counter(re.findall(r'cubic-bezier\([^)]*\)|\bease-in-out\b|\bease-out\b|\bease-in\b|\blinear\b|\bease\b(?!-)|steps\([^)]*\)',' '.join(re.findall(r'(?:transition|animation)[a-z-]*:([^;}]+)',cssn)))); print('\nCURVES',top(cur))
print('\nTRANSITION ALL',len(re.findall(r'transition:[^;}]*\ball\b',cssn)), re.findall(r'[^{}]*\{[^{}]*transition:[^;}]*\ball\b[^;}]*',cssn)[:5])
tp=collections.Counter()
for t in re.findall(r'transition(?:-property)?:([^;}]+)',cssn):
    for part in t.split(','):
        w=part.strip().split(' ')[0]
        tp[w]+=1
print('\nTRANSITION PROPS',top(tp,60))
# keyframes animating layout props
kf=re.findall(r'@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}',cssn)
bad=[(n,sorted(set(re.findall(r'(?<![\w-])(width|height|margin(?:-\w+)?|padding(?:-\w+)?|top|left|right|bottom|max-height|max-width|min-height|font-size)\s*:',b)))) for n,b in kf]
print('\nKEYFRAMES',len(kf),'layout-animating:',[(n,p) for n,p in bad if p])
fs=collections.Counter(re.findall(r'font-size:([^;}]+)',cssn)); print('\nFONT-SIZE',len(fs),top(fs,80))
fo=collections.Counter(re.findall(r'font:([^;}]+)',cssn)); print('\nFONT shorthand',len(fo),top(fo,80))
ff=collections.Counter(re.findall(r'font-family:([^;}]+)',cssn)); print('\nFONT-FAMILY',top(ff))
fw=collections.Counter(re.findall(r'font-weight:([^;}]+)',cssn)); print('\nFONT-WEIGHT',top(fw))
# raw colors outside :root token blocks
body=re.sub(r':root[^{]*\{[^}]*\}','',cssn)
body=re.sub(r'@media \(prefers-color-scheme:dark\)\{:root[^{]*\{[^}]*\}\}','',body)
cols=collections.Counter(re.findall(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)',body)); print('\nRAW COLORS in rules',len(cols),sum(cols.values()),top(cols,80))
print('\nGRADIENTS',len(re.findall(r'gradient\(',body)),'BLUR',len(re.findall(r'blur\(',body)),'BACKDROP',len(re.findall(r'backdrop-filter',body)))
sh=collections.Counter(re.findall(r'box-shadow:([^;}]+)',body)); print('\nBOX-SHADOW',len(sh),top(sh,40))
# inline styles produced by JS / html
inl=re.findall(r'style="([^"]*)"',s); print('\nINLINE style attrs',len(inl))
icol=collections.Counter(c for i in inl for c in re.findall(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)',i)); print('inline raw colors',top(icol,30))
# emoji
emo=re.findall(r'[\U0001F300-\U0001FAFF☀-➿⭐⬆✅❌️]',s); print('\nEMOJI-ish chars',collections.Counter(emo).most_common(40))
print('\nvh units',len(re.findall(r'\d(?:d|s|l)?vh',cssn)), collections.Counter(re.findall(r'\d+((?:d|s|l)?vh)',cssn)))
print('safe-area',len(re.findall(r'safe-area',s)),'viewport',re.findall(r'<meta name="viewport"[^>]*>',s))
print(':active rules',len(re.findall(r':active',cssn)))
