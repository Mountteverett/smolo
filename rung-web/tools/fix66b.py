# 0.26.0, slice A, part 2 (2026-12-11): the lettering in one color with one stroke of space, the SMOLO wordmark, the pebble as a drawing,
# the League tab behind a flag, and light first with a three-way theme setting.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:100])); return
    s=s.replace(old,new)
PEB='M1.5 13.27A4 4 0 0 1 4.82 9.33L17.82 7.1A4 4 0 0 1 22.5 11.04V20A2.5 2.5 0 0 1 20 22.5H4A2.5 2.5 0 0 1 1.5 20Z'
WM=('<path class="wm-l" d="M24 1.5H1.5V12H22.5V22.5H0"/><path class="wm-l" transform="translate(27 0)" d="M1.5 24V1.5H22.5V24M12 1.5V13.5"/>'
    '<path class="wm-l" transform="translate(54 0)" d="M1.5 1.5H22.5V22.5H1.5Z"/><path class="wm-l" transform="translate(81 0)" d="M1.5 0V22.5H24"/>'
    '<g class="pb pb-ink" transform="translate(108 0)"><path class="pb-b" d="'+PEB+'"/><circle class="pb-e" cx="11.6" cy="14" r="1.5"/><circle class="pb-e" cx="17.6" cy="13" r="1.5"/></g>')
# ---------- the theme is set before the first paint: light for a first open, what they had for anyone returning ----------
R('<meta name="robots" content="noindex">\n<script>',
  '<meta name="robots" content="noindex">\n<script>\n/* 0.26.0: a first open is light, whatever the phone says. Someone returning keeps what they had: their choice, or the phone\'s setting. */\n'
  'try{var p0=JSON.parse(localStorage.getItem("rung.progress.v1")||"null"),th0=p0?(p0.theme==="light"||p0.theme==="dark"?p0.theme:""):"light";if(th0){document.documentElement.setAttribute("data-theme",th0);}}catch(e){document.documentElement.setAttribute("data-theme","light");}\n</script>\n<script>')
# ---------- the pebble ----------
R("const LMARK='<svg class=\"lmark\"",
  "/* Smolo, the pebble (0.26.0): pebble 2 of the brand sheet, as drawn. One 24-unit cell, the lettering's own line, a flat base.\n"
  "   kind: today (yellow fill, ink line: the one to tap), ink (solid, eyes knocked out: Smolo everywhere else), stone (a pebble that has\n"
  "   dropped: surface fill, no eyes), slot (an empty place in the pile). Smolo is never white inside an outline. */\n"
  "const PEB_D='"+PEB+"',PEB_EYES=[[11.6,14],[17.6,13]];\n"
  "function pebIn(kind){\n"
  "  const eyes=(kind==='today'||kind==='ink')?PEB_EYES.map(function(e){return '<circle class=\"pb-e\" cx=\"'+e[0]+'\" cy=\"'+e[1]+'\" r=\"1.5\"/>';}).join(''):'';\n"
  "  return '<g class=\"pb pb-'+kind+'\"><path class=\"pb-b\" d=\"'+PEB_D+'\"/>'+eyes+'</g>';\n"
  "}\n"
  "function pebSvg(kind,cls){return '<svg class=\"peb'+(cls?' '+cls:'')+'\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">'+pebIn(kind)+'</svg>';}\n"
  "const LMARK=pebSvg('ink','lmark');\nconst LMARK_OLD='<svg class=\"lmark\"")
# ---------- the wordmark in the top bar ----------
i=s.index('<button class="brand" id="brand" aria-label="Smolo. Change the app color"><svg viewBox="0 0 96 24"'); j=s.index('</svg></button>',i)
s=s[:i]+'<button class="brand" id="brand" aria-label="Smolo. Change the app color"><svg class="wm" viewBox="0 0 132 24" aria-hidden="true" fill="none" stroke-width="3">'+WM+s[j:]
# ---------- the opening: the still mark, half a second at most (the first-open drawing and the drop come with the clack) ----------
i=s.index('<div class="intro" id="intro" aria-hidden="true">'); j=s.index('</svg></div>',i)
s=s[:i]+'<div class="intro" id="intro" aria-hidden="true"><i class="intro-bg"></i><svg class="intro-m wm" id="introM" viewBox="0 0 132 24" fill="none" stroke-width="3">'+WM+s[j:]
i=s.index('function introRun(){'); j=s.index('function firstRun(){',i)
s=s[:i]+'''function introRun(){
  const box=$('intro');if(!box){return;}
  if(REDUCED||window.__rungNoIntro){box.remove();return;}
  const app=$('app'),timers=[];let over=false;
  const done=function(){
    if(over){return;}over=true;timers.forEach(clearTimeout);
    box.remove();setTimeout(function(){app.classList.remove('build');},900);
  };
  box.addEventListener('click',done);   /* on the click, not the press: the mark is still under the finger when it lifts, so the tap cannot fall through to the screen behind */
  /* 0.26.0: the still wordmark, then the app builds in under it. */
  timers.push(setTimeout(function(){app.classList.add('build');box.classList.add('go');timers.push(setTimeout(done,460));},420));
}
'''+s[j:]
# ---------- drawn words: one color, one stroke of space between cells ----------
R("function wordUnits(w){let n=0;for(let i=0;i<w.length;i++){n+=w.charAt(i)===\"'\"?9:24;}return n;}",
  "/* since 0.26.0 the cells stand one stroke (3) apart: in one color, touching cells fuse */\nfunction wordUnits(w){let n=0;for(let i=0;i<w.length;i++){n+=(w.charAt(i)===\"'\"?9:24)+(i?3:0);}return n;}")
R("if(GLYPH[c]){h+='<g class=\"rtc\" style=\"--x:'+x+'px\"><path class=\"lg'+(2+((tick?k+3:k)%4))+'\" d=\"'+GLYPH[c]+'\"/></g>';}if(!tick){k++;}x+=tick?9:24;}",
  "if(GLYPH[c]){h+='<g class=\"rtc\" style=\"--x:'+x+'px\"><path class=\"wm-l\" d=\"'+GLYPH[c]+'\"/></g>';}if(!tick){k++;}x+=(tick?9:24)+3;}")
i=s.index("const RESTWORD='<svg class=\"rt-logo box\""); j=s.index("</svg>';",i)+len("</svg>';")
s=s[:i]+('''const RESTWORD='<svg class="rt-logo box" viewBox="0 0 105 24" fill="none" stroke-width="3" aria-hidden="true">'+
  '<g class="rtc" style="--k:0"><path class="wm-l" d="M1.5 24V1.5H16.5V12.75M1.5 12.75H22.5V24"/></g>'+
  '<g class="rtc" style="--k:1"><path class="wm-l" d="M24 1.5H1.5V22.5H24M1.5 12H16.5"/></g>'+
  '<g class="rtc" style="--k:2"><path class="wm-l" d="M24 1.5H1.5V12H22.5V22.5H0"/></g>'+
  '<g class="rtc" style="--k:3"><path class="wm-l" d="M0 1.5H24M12 1.5V24"/></g></svg>';''')+s[j:]
# ---------- tabs: Trail and Today as line icons, no yellow diamond; the League tab behind a flag ----------
R('<path d="M7 3v18M17 3v18M7 8h10M7 12.5h10M7 17h10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></span>Trail</button>',
  '<path d="M2.5 20.5h9v-6h-9zM12.5 20.5h9v-6h-9zM7.5 13.5h9v-6h-9z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></span>Trail</button>')
R('<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 12l3.6-4.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></span>Today</button>',
  '<path d="'+PEB+'" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></span>Today</button>')
R("const TABS=['today','ladder','league','stats','you'];",
  "const TABS=['today','ladder','league','stats','you'];\n/* 0.26.0: the league's rivals are simulated, so the tab is hidden until they are real. One flag; the code and its suites are kept. */\nconst LEAGUE_ON=!!window.__rungLeague;")
R("function showTab(t){\n  if(TABS.indexOf(t)<0){t='today';}","function showTab(t){\n  if(TABS.indexOf(t)<0||(t==='league'&&!LEAGUE_ON)){t='today';}")
R("' It ranks you in the weekly league.</p>'","(LEAGUE_ON?' It ranks you in the weekly league.':'')+'</p>'")
R("<button class=\"link xw-lg\" data-a=\"league\">See this week’s league</button></div>','xp'","'+(LEAGUE_ON?'<button class=\"link xw-lg\" data-a=\"league\">See this week’s league</button>':'')+'</div>','xp'")
# ---------- theme ----------
R("sound:true,haptics:true,","sound:true,haptics:true,theme:'light',")
R("b.sound=o.sound!==false;b.haptics=o.haptics!==false;","b.sound=o.sound!==false;b.haptics=o.haptics!==false;\n  b.theme=(o.theme==='light'||o.theme==='dark')?o.theme:'auto';   /* 0.26.0: saved before the setting existed means it followed the phone, and still does */")
R("function adopt(r){\n  S=r;applyHue();","/* Light, dark, or the phone's own setting (0.26.0). */\nfunction applyTheme(){if(S.theme==='light'||S.theme==='dark'){document.documentElement.setAttribute('data-theme',S.theme);}else{document.documentElement.removeAttribute('data-theme');}}\nfunction adopt(r){\n  S=r;applyHue();applyTheme();")
R("loadLocal();applyHue();","loadLocal();applyHue();applyTheme();\n  if(!LEAGUE_ON){const lb=$('nav').querySelector('[data-tab=\"league\"]');if(lb){lb.hidden=true;}}")
R("<button class=\"rowbtn\" data-a=\"hue\"><span>App color</span><b>'+(hueOf(S.hue)||HUES[0])[1]+'</b></button>'+",
  "<button class=\"rowbtn\" data-a=\"hue\"><span>App color</span><b>'+(hueOf(S.hue)||HUES[0])[1]+'</b></button><button class=\"rowbtn\" data-a=\"theme\"><span>Light or dark</span><b>'+({light:'Light',dark:'Dark'}[S.theme]||'Match phone')+'</b></button>'+")
R("else if(b.dataset.a==='haptics'){S.haptics=S.haptics===false;save();renderAll();haptic(12);}",
  "else if(b.dataset.a==='haptics'){S.haptics=S.haptics===false;save();renderAll();haptic(12);}\n    else if(b.dataset.a==='theme'){S.theme=S.theme==='light'?'dark':(S.theme==='dark'?'auto':'light');save();applyTheme();track('theme_set',{theme:S.theme});renderYou();haptic(12);}")
# ---------- styles ----------
CSS='''
/* ---- 0.26.0: Smolo ---- */
.peb{display:block;overflow:visible}
.pb-b{fill:none;stroke:var(--ink);stroke-width:3}
.pb-today .pb-b{fill:var(--accent)}
.pb-ink .pb-b{fill:var(--ink)}
.pb-stone .pb-b{fill:var(--surface)}
.pb-slot .pb-b{stroke:var(--rail);stroke-width:1.5;stroke-dasharray:2.6 2.6}
.pb-e{fill:var(--ink);stroke:none}
.pb-ink .pb-e{fill:var(--pb-hole,var(--bg))}
.wm-l{stroke:var(--ink)}
.brand svg.wm{width:99px;height:18px}
.intro-m.wm{left:calc(50% - 99px);top:calc(50% - 18px);width:198px;height:36px;transform:none;transition:opacity .3s ease-out}
.intro.go .intro-m.wm{opacity:0}
.rt-logo .rtc{transform:translateX(calc(var(--k)*27px))}
.rt-logo.box .rtc{transform:translateX(40.5px)}
.ci-hello .lmark{width:56px;height:56px}
.nav button[hidden]{display:none}
.nav button.home .ico{width:56px;height:30px;margin:0;border-radius:999px;background:none;box-shadow:none;color:inherit;transform:none}
.nav button.home .ico svg{transform:none}
.nav button.home[aria-current="page"] .ico{background:var(--sunk);color:var(--ink);box-shadow:none}
'''
i=s.rindex('</style>'); s=s[:i]+CSS+s[i:]
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))

# Applied by hand after this ran (2026-12-11): const BRAND moved from beside APP_VERSION to the first line of the app's script,
# because FOCI (defined earlier) reads it. Running fix66a + fix66b again on index.pre-fix66a.html needs that same move.
