# 0.22.0, pass 1 of the design-rules audit (rung-design-rules, version 1). What a visitor would notice, fixed without changing the look:
# fonts inside the file, digits that hold their width, nothing under 13px, contrast, tap targets of 44, a pressed state on everything tappable,
# no ease-in on interface, no animated width/height/left, no gradients or logo colors on ordinary screens, no third typeface.
import sys,re
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()

# ---- type: the two families live in the file (build.mjs fills the placeholder from fonts/) ----
s.rep('''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;900&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
''','')
s.rep('''<style>
/* Rung v2. Plan: the settings are the screen.''','''<style>
/*%FONTS%*/
/* Rung v2. Plan: the settings are the screen.''')
s.rep('''Type: Barlow for words in sentence case, Big Shoulders Display for numerals and the wordmark.''','''Type: Barlow (500, 600, 700) for words in sentence case, Big Shoulders Display (700, 900) for numerals. Both ship inside this file, cut down to
   the characters the app shows; the numerals carry fixed-width figures (tnum) so a count never shifts. No third family.''')
s.rep('''--display:"Big Shoulders Display","DIN Condensed","Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif;
--body:"Barlow","Avenir Next","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
--ease:cubic-bezier(.2,.8,.2,1);color-scheme:light}''','''--display:"Big Shoulders Display","DIN Condensed","Avenir Next Condensed",sans-serif;
--body:"Barlow","Avenir Next","Segoe UI","Helvetica Neue",sans-serif;
--ease:cubic-bezier(.2,.8,.2,1);--t-press:120ms;--hit:44px;color-scheme:light}''')
s.rep('''body{background:var(--bg);color:var(--ink);font:400 16px/1.45 var(--body);-webkit-font-smoothing:antialiased;''','''body{background:var(--bg);color:var(--ink);font:500 16px/1.45 var(--body);font-synthesis:none;-webkit-font-smoothing:antialiased;''')
s.rep('''button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}''','''button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
b,strong{font-weight:700}
/* Feedback: everything tappable presses in, within one press (120ms). scale is a property of its own, so it never fights a transform already on
   the element. Components with a pressed look of their own are left to it. */
:where(button,a[href],[role="button"]){transition:scale var(--t-press) var(--ease)}
:where(button,a[href],[role="button"]):not(.btn,.chip,.buddy,.lvchip,.charcard,.tile,.opt,.mood,.nwo,.k-step,.rowbtn,.mvbtn,.link):active{scale:.97}
.tap:active>button:not(.k-step){scale:.97}''')
s.rep('''.fine{margin-top:20px;font:400 13px/1.5 var(--body)''','''.fine{margin-top:20px;font:500 13px/1.5 var(--body)''')
s.rep('''.rt-praise{margin-bottom:16px;font:900 clamp(32px,9.6vw,44px)/1 var(--display);text-transform:uppercase;letter-spacing:.01em}''','''.rt-praise{margin-bottom:16px;font:700 clamp(28px,8.4vw,38px)/1.08 var(--body)}''')
s.rep('''font:500 16px/1.3 ui-monospace,Menlo,monospace;resize:none;word-break:break-all}''','''font:500 16px/1.3 var(--body);resize:none;word-break:break-all}''')

# ---- type: nothing under 13px ----
for old,new,cnt in [
 ('.k-unit{font:600 12px/1 var(--body)','.k-unit{font:600 13px/1 var(--body)',1),
 ('bottom:9px;font:600 12px/1 var(--body);color:var(--knob-mute);white-space:nowrap;transform:translateX(-50%)}','bottom:8px;font:600 13px/1 var(--body);color:var(--knob-mute);white-space:nowrap;transform:translateX(-50%)}',1),
 ('.tile-l{display:flex;align-items:center;justify-content:space-between;gap:4px;font:600 12.5px/1.2 var(--body)','.tile-l{display:flex;align-items:center;justify-content:space-between;gap:4px;font:600 13px/1.2 var(--body)',1),
 ('.plus-cap{margin-top:10px;font:500 12.5px/1.3 var(--body)','.plus-cap{margin-top:10px;font:500 13px/1.3 var(--body)',1),
 ('  .tile-l{font-size:12px}','  .tile-l{font-size:13px;letter-spacing:-.01em}',1),
 ('  .k-unit{font-size:11px}','  .k-unit{font-size:13px}',1),
 ('.board .pts small{margin-left:4px;font:600 11.5px/1 var(--body)','.board .pts small{margin-left:4px;font:600 13px/1 var(--body)',1),
 ('#stList small{display:block;margin-top:2px;font:500 12.5px/1.2 var(--body)','#stList small{display:block;margin-top:2px;font:500 13px/1.2 var(--body)',1),
 ('.pbrow .pbn small{display:block;margin-top:2px;font:500 12.5px/1.2 var(--body)','.pbrow .pbn small{display:block;margin-top:2px;font:500 13px/1.2 var(--body)',1),
 ('.cal em{padding-bottom:2px;font:600 12px/1 var(--body)','.cal em{padding-bottom:2px;font:600 13px/1 var(--body)',1),
 ('.week span{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;font:600 12px/1 var(--body)','.week span{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;font:600 13px/1 var(--body)',1),
 ('background:var(--sunk);color:var(--ink);font:600 11.5px/1.5 var(--body);font-style:normal;white-space:nowrap}','background:var(--sunk);color:var(--ink);font:600 13px/1.4 var(--body);font-style:normal;white-space:nowrap}',1),
 ('.nwo span{grid-column:1 / -1;min-width:0;font:500 12.5px/1.2 var(--body)','.nwo span{grid-column:1 / -1;min-width:0;font:500 13px/1.2 var(--body)',1),
 ('align-items:center;gap:5px;font:600 11.5px/1 var(--body);color:var(--mute)}','align-items:center;gap:5px;font:600 13px/1 var(--body);color:var(--mute)}',1),
 ('background:var(--knob);color:var(--on-knob);font:600 12.5px/1 var(--body);font-style:normal;white-space:nowrap}','background:var(--knob);color:var(--on-knob);font:600 13px/1 var(--body);font-style:normal;white-space:nowrap}',1),
 ('background:var(--sunk);color:var(--ink);font:700 12px/1 var(--body);transition:backg','background:var(--sunk);color:var(--ink);font:700 13px/1 var(--body);transition:backg',1),
 ('.nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 0;font:600 12px/1 var(--body);color:var(--mute)}','.nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 0;font:600 13px/1 var(--body);color:var(--mute)}\n.nav button:active{scale:1}\n.nav button:active .ico{scale:.88}',1),
]: s.rep(old,new,cnt)
# ---- color: league zones. Bright colors are fills, not small text, on a light page; red is for real errors, not for dropping a league. ----
s.rep('''.board li.zone{display:block;min-height:0;margin-top:6px;padding:8px 12px 4px;border-top:2px dashed currentColor;box-shadow:none;font:600 12.5px/1.2 var(--body)}
.board li.zone.up{color:var(--go)}
.board li.zone.down{color:var(--warn)}''','''.board li.zone{display:flex;align-items:center;gap:6px;min-height:0;margin-top:6px;padding:8px 12px 4px;border-top:2px dashed var(--zc);box-shadow:none;font:600 13px/1.2 var(--body);color:var(--mute);--zc:var(--rail)}
.board li.zone svg{flex:none;width:12px;height:12px;fill:none;stroke:var(--zc);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.board li.zone.up{--zc:var(--go)}
.board li.zone.down{--zc:var(--mute)}''')
s.rep('''h+='<li class="zone up" aria-hidden="true">▲ Moves up</li>';''','''h+='<li class="zone up" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2 8.5L6 4l4 4.5"/></svg>Moves up</li>';''')
s.rep('''h+='<li class="zone down" aria-hidden="true">▼ Drops out</li>';''','''h+='<li class="zone down" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2 3.5L6 8l4-4.5"/></svg>Drops out</li>';''')
s.rep('''.rung.locked .s{opacity:.8}
''','')
# ---- color: gradients and logo colors are for the logo, brand words and earned looks ----
s.rep('''.resttake .meter i{border-radius:5px;background:linear-gradient(90deg,var(--lg2),var(--lg3),var(--lg4),var(--lg5))}''','''.resttake .meter i{border-radius:5px}''')
s.rep('''.sw-bar i{display:block;height:100%;min-width:10px;border-radius:5px;background:linear-gradient(90deg,var(--lg2),var(--lg3),var(--lg4),var(--lg5));animation:swgrow .9s var(--ease) .2s backwards}
@keyframes swgrow{from{width:0}}''','''.sw-bar i{display:block;height:100%;min-width:10px;border-radius:5px;background:var(--accent);transform-origin:left;animation:swgrow .9s var(--ease) .2s backwards}
@keyframes swgrow{from{transform:scaleX(0)}}''')
s.rep('''font-variant-numeric:tabular-nums;background:linear-gradient(90deg,var(--lg2),var(--lg3),var(--lg4),var(--lg5));-webkit-background-clip:text;background-clip:text;color:transparent}''','''font-variant-numeric:tabular-nums;color:var(--ink)}''')

# ---- motion: no ease-in on interface; position, scale and opacity only ----
s.rep('''.ci-ghost.out-l{animation:ciOutL .24s ease-in both}
.ci-ghost.out-r{animation:ciOutR .24s ease-in both}''','''.ci-ghost.out-l{animation:ciOutL .24s ease-in-out both}
.ci-ghost.out-r{animation:ciOutR .24s ease-in-out both}''')
s.rep('''.scrim.out{z-index:31;pointer-events:none;animation:fadeout .2s ease-in forwards}
.scrim.out .sheet{animation:sheetout .2s ease-in forwards}''','''.scrim.out{z-index:31;pointer-events:none;animation:fadeout .2s var(--ease) forwards}
.scrim.out .sheet{animation:sheetout .2s var(--ease) forwards}''')
s.rep('''pointer-events:none;transition:left .62s cubic-bezier(.45,0,.25,1)}''','''pointer-events:none;transition:translate .62s cubic-bezier(.45,0,.25,1)}''')
s.rep('''      const left=((at+.5)/n*100).toFixed(2)+'%',moving=!!dir&&run.style.left!==left;
      run.classList.toggle('back',dir<0&&moving&&!REDUCED);
      if(moving&&!REDUCED){runner(true);}
      run.style.left=left;
    };
    run.addEventListener('transitionend',function(e){if(e.propertyName==='left'){run.classList.remove('back');runner(false);}});''','''      /* the runner is moved with translate, never left: position and scale are all that animate (design rules, Motion) */
      const left=((at+.5)/n*run.parentNode.clientWidth).toFixed(1)+'px 0',moving=!!dir&&run.style.translate!==left;
      run.classList.toggle('back',dir<0&&moving&&!REDUCED);
      if(moving&&!REDUCED){runner(true);}
      run.style.translate=left;
    };
    run.addEventListener('transitionend',function(e){if(e.propertyName==='translate'){run.classList.remove('back');runner(false);}});''')
s.rep('''background:rgba(255,255,255,.1);transform:translateX(-50%);transition:width .2s var(--ease)}''','''background:rgba(255,255,255,.1);transform:translateX(-50%)}''')
s.rep('''.ladder::after{height:var(--climbed,0px);max-height:calc(100% - 40px);transition:height 1.2s var(--ease)}''','''.ladder::after{top:16px;clip-path:inset(max(0px,calc(100% - var(--climbed,0px))) 0 0 0);transition:clip-path 1.2s var(--ease)}''')
s.rep('''.aimbar i{animation:grow .7s var(--ease) backwards}
@keyframes grow{from{width:0}}''','''.aimbar i{transform-origin:left;animation:grow .7s var(--ease) backwards}
@keyframes grow{from{transform:scaleX(0)}}''')

# ---- feedback: pressed states for what the general rule does not reach, or should not scale ----
s.rep('''.tap:active .k-step{transform:scale(.92);background:var(--rail)}''','''.tap:active .k-step,.k-step:active,.stepper button:active{transform:scale(.92);background:var(--rail)}
.stepper button{transition:transform var(--t-press) var(--ease),background var(--t-press)}
.knob:active .k-grip{opacity:.62}''')
s.rep('''.link{padding:10px 4px;font:600 15px/1.2 var(--body);color:var(--ink);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px}''','''.link{padding:10px 4px;font:600 15px/1.2 var(--body);color:var(--ink);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px;transition:opacity var(--t-press) var(--ease)}
.link:active{opacity:.55}''')
s.rep('''.rows li:last-child,.rowbtn:last-child{box-shadow:none}''','''.rows li:last-child,.rowbtn:last-child{box-shadow:none}
.rowbtn{transition:background var(--t-press) var(--ease)}
.rowbtn:active{background:var(--sunk)}''')
s.rep('''.mvbtn{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:46px;padding:10px 0;font:inherit;text-align:left}''','''.mvbtn{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:46px;padding:10px 0;font:inherit;text-align:left;transition:opacity var(--t-press) var(--ease)}
.mvbtn:active{opacity:.55}''')

# ---- shape: every tap target reaches 44 by 44. Where the shape is smaller, the hit area grows around it and the shape stays as drawn. ----
s.rep('''.buddy{flex:none;width:32px;height:32px;border-radius:50%;overflow:hidden;background:var(--surface)}
.buddy .fig{width:100%;height:100%}''','''.buddy{flex:none;width:32px;height:32px;border-radius:50%;background:var(--surface)}
.buddy .fig{width:100%;height:100%;border-radius:50%;clip-path:circle(50%)}''')
last=s.s.rfind('</style>')
s.s=s.s[:last]+'''/* ---- tap targets (0.22.0): 44 by 44 for everything, by growing the hit area, not the shape ---- */
.brand,.chip,.buddy,.link,.tchip,.lvchip,.weekbtn,.btn.mini,.k-step,.pbpin{position:relative}
.brand::after,.chip::after,.buddy::after,.link::after,.tchip::after,.lvchip::after,.weekbtn::after,.btn.mini::after,.k-step::after,.pbpin::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--hit));height:max(100%,var(--hit));transform:translate(-50%,-50%)}
'''+s.s[last:]
s.save()
