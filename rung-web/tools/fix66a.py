# 0.26.0, slice A (2026-12-11): the name and the words. Build order 1 (claude/rung-build-order.md) and its changes in claude/rung-memory.md.
# Rung becomes Smolo. A rung is a pebble, a floor is a stack, the Ladder tab is Trail, Rung's pick is Smolo's pick, climbing is dropping.
# Internal names stay: S.rung, rungAt, floorOf, storage keys, event names. New backup codes start SMOLO1; RUNG1 codes still load.
# Every line here is a working word; the copy chat rules on each (claude/rung-copy-queue.md).
# "floor" stays wherever it means the ground under a move.
import sys,io
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); bad=[]
def R(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: bad.append((n,count,old[:100])); return
    s=s.replace(old,new)
# ---------- the name ----------
R("const APP_VERSION='0.25.4';","const APP_VERSION='0.26.0';\n/* The name, in one place (0.26.0). Everett cleared it on Dec 11, 2026. A swap is this line plus the wordmark's letters (WORDMARK). */\nconst BRAND='Smolo';")
R("<title>Rung Workout Ladder</title>","<title>Smolo</title>")
R('content="Rung is a prototype workout app shaped like a ladder: each rung is a short workout with animated stick-figure demos, rep targets and countdown timers. The Today screen shows the next workout with its dials, time and intensity knobs to twist or step plus body part, equipment and style pickers, and a last dial records how the workout felt. Finishing a rung earns XP, extends a daily streak and moves you up a weekly practice league. Concrete gray, asphalt black and hi-vis yellow styling; a gamified fitness habit app in the style of streak-based learning apps."',
  'content="Smolo is a prototype workout app. Three minutes is the whole workout: a drawn figure shows every move, with rep targets and countdown timers, and each finished workout drops one pebble on your pile. Ten pebbles make a stack. Workouts earn XP and keep a streak that counts the days your plan was kept. Concrete gray, asphalt black and one hi-vis yellow; a small daily habit app."')
# ---------- stacks ----------
R("FLOOR_NAMES=['Ground floor','First floor','Second floor','Third floor','Fourth floor','Fifth floor','Sixth floor','Seventh floor','Eighth floor','Ninth floor'];","FLOOR_NAMES=[];   /* since 0.26.0 a floor is a stack and has a number, not a name */")
R("function floorName(k){return FLOOR_NAMES[k]||'Floor '+k;}","function floorName(k){return 'Stack '+(k+1);}")
R("if(n%10===0){return 'Up to the '+floorName(n/10).toLowerCase();}","if(n%10===0){return 'Stack '+(n/10)+', last pebble';}")
R("if(n%5===0){return 'Bonus rung';}","if(n%5===0){return 'Bonus pebble';}")
R("if(SS.n%10===0){res.floor=floorName(SS.n/10);}","if(SS.n%10===0){res.floor='Stack '+(SS.n/10);}")
R("{t:'Bonus rung',f:'Full body'","{t:'Bonus pebble',f:'Full body'",2)
R("{t:'Floor rung',f:'Full body'","{t:'Last pebble of the stack',f:'Full body'",2)
R("{from:1,name:'Ground floor',goal:'Learn the five basic shapes'}","{from:1,name:'First shapes',goal:'Learn the five basic shapes'}")
# ---------- Smolo's pick ----------
R("const FOCI=[['auto','Rung’s pick']","const FOCI=[['auto',BRAND+'’s pick']")
R("return 'min, Rung’s pick';","return 'min, '+BRAND+'’s pick';")
R("Rung’s pick follows the ladder.","'+BRAND+'’s pick follows your program.")
R("note='Rung’s pick for '+","note=BRAND+'’s pick for '+")
R("note='Rung’s pick. Turn Time up to add rounds.';","note=BRAND+'’s pick. Turn Time up to add rounds.';")
R("note='Rung’s moves, '+","note=BRAND+'’s moves, '+")
R('id="mixReset">Back to Rung’s pick</button>',"id=\"mixReset\">Back to '+BRAND+'’s pick</button>")
R('id="mixReset">Use Rung’s pick</button>',"id=\"mixReset\">Use '+BRAND+'’s pick</button>")
# ---------- the name in running text ----------
R('<p class="eyebrow">Thanks for trying Rung</p>',"<p class=\"eyebrow\">Thanks for trying '+BRAND+'</p>")
R("is shared with the maker of Rung to improve it.","is shared with the maker of '+BRAND+' to improve it.")
R("'<h2 class=\"h2\">Testing Rung for someone?</h2>","'<h2 class=\"h2\">Testing '+BRAND+' for someone?</h2>")
R("'<p class=\"fine\">Rung '+APP_VERSION+' is a prototype.","'<p class=\"fine\">'+BRAND+' '+APP_VERSION+' is a prototype.")
R("Your answers are shared with the maker of Rung as part of this test.","Your answers are shared with the maker of '+BRAND+' as part of this test.")
R("return 'Rung numbers: active '+active+' of the last 7 days, '+S.rung+' rungs climbed, streak '","return BRAND+' numbers: active '+active+' of the last 7 days, '+S.rung+' pebbles dropped, streak '")
R("'. Ladder vote: '+vote+'.';","'. Plan vote: '+vote+'.';")
R("share=S.streak+'-day streak on Rung.'","share=S.streak+'-day streak on '+BRAND+'.'")
R("It’s used only to improve Rung. No ads, and nothing is sold.","It’s used only to improve '+BRAND+'. No ads, and nothing is sold.")
R('aria-label="Rung. Change the app color"','aria-label="Smolo. Change the app color"')
# ---------- pebbles ----------
R("A new one starts with your next rung.');","A new one starts with your next pebble.');")
R("<b>Double on a bonus rung</b>Every fifth rung.</span>","<b>Double on a bonus pebble</b>Every fifth one.</span>")
R("(doneToday()?'Do the next rung':'Earn +'+gain+' XP now')","(doneToday()?'Drop another pebble':'Earn +'+gain+' XP now')")
R("', doubled on this bonus rung'","', doubled on this bonus pebble'")
R("gifts+=' '+giftName(gf)+' at rung '+n+'.';","gifts+=' '+giftName(gf)+' at pebble '+n+'.';")
R("setAttribute('aria-label','Rung '+c+', '+floorName(floorOf(c)).toLowerCase()+'.'+gifts+' Open the ladder');","setAttribute('aria-label','Pebble '+c+', '+floorName(floorOf(c)).toLowerCase()+'.'+gifts+' Open the trail');")
R("$('todayEye').textContent='Rung '+c;","$('todayEye').textContent='Pebble '+c;")
R("btn.innerHTML=(doneToday()?'Do the next rung':'Start workout')+hx();","btn.innerHTML=(doneToday()?'Drop another pebble':'Start workout')+hx();")
R("<b>'+(lo-1)+' rungs below</b>","<b>'+(lo-1)+' pebbles below</b>")
R("aria-label=\"Rung '+n+', '+titleAt(n)+', '+(st==='done'?'climbed':st==='now'?'next up':'locked')","aria-label=\"Pebble '+n+', '+titleAt(n)+', '+(st==='done'?'dropped':st==='now'?'next up':'locked')")
R("lines.push('Rung '+c+' is next. About '","lines.push('Pebble '+c+' is next. About '")
R("', unlocks at rung '+n+'\"')+'><i style=\"background:'","', unlocks at pebble '+n+'\"')+'><i style=\"background:'")
R("(open?h[1]:(h[3]?h[1]+' · rung '+n:'Rung '+n))","(open?h[1]:(h[3]?h[1]+' · pebble '+n:'Pebble '+n))")
R("'Summit looks, from rung 100'","'Summit looks, from pebble 100'")
R("' unlocks when you climb rung '+giftRung('hue',h.dataset.hue)+'.'","' unlocks when you drop pebble '+giftRung('hue',h.dataset.hue)+'.'")
R("' outfit, unlocks at rung '+n+'\"')+'>'+(open?f[1]:ICON.lock+'Rung '+n)","' outfit, unlocks at pebble '+n+'\"')+'>'+(open?f[1]:ICON.lock+'Pebble '+n)")
R("' outfit unlocks when you climb rung '+giftRung('fit',f.dataset.fit)+'.'","' outfit unlocks when you drop pebble '+giftRung('fit',f.dataset.fit)+'.'")
R("toast(c?'Climb rung '+c+' first.':'That rung is locked.');","toast(c?'Drop pebble '+c+' first.':'That pebble is locked.');")
R("'<p class=\"eyebrow\">Rung '+n+', climbed</p>","'<p class=\"eyebrow\">Pebble '+n+', dropped</p>")
R('data-a="go">Repeat this rung</button>','data-a="go">Repeat this workout</button>')
R("'<h1 class=\"h1\">Your climb</h1>","'<h1 class=\"h1\">Your pile</h1>")
R("<span>Rungs climbed</span>","<span>Pebbles dropped</span>")
R("'Plus is free until '+SEASON_LABEL:'Three ways to climb')","'Plus is free until '+SEASON_LABEL:'Three plans')")
R("return '<h2 class=\"h1\">Three ways to climb</h2>'","return '<h2 class=\"h1\">Three plans</h2>'")
R("<li>The whole ladder, as high as you climb</li>","<li>Every pebble and every stack</li>")
R("'This code holds '+st.rung+(st.rung===1?' rung, ':' rungs, ')","'This code holds '+st.rung+(st.rung===1?' pebble, ':' pebbles, ')")
R("This clears your rungs, XP, streak and personal bests.","This clears your pebbles, XP, streak and personal bests.")
R("' for your next rung.';","' for your next workout.';")
R("'That rung didn’t count. Finish at least half of one round next time.'","'That workout didn’t count. Finish at least half of one round next time.'")
R("'That rung didn’t count. Finish at least half the moves next time.'","'That workout didn’t count. Finish at least half the moves next time.'")
R("' '+togo+' rungs to '+giftPhrase(ng[1])+'.'","' '+togo+' pebbles to '+giftPhrase(ng[1])+'.'")
R("'Rung '+SS.n+' climbed'+(r.floor?'. '+r.floor+' reached':'')","'Pebble '+SS.n+' dropped'+(r.floor?'. '+r.floor+' done':'')")
R('data-a="next">Next rung</button>','data-a="next">Next pebble</button>')
R("(SS.routine?'Leave this workout?':'Leave this rung?')","'Leave this workout?'")
R("note='These dials apply when you repeat a rung.';","note='These dials apply when you repeat a workout.';")
R("note='The dials apply again from the next rung.';","note='The dials apply again from the next workout.';")
R("<p class=\"eyebrow\">'+'Rung '+c+'</p>","<p class=\"eyebrow\">'+'Pebble '+c+'</p>")
R("'<p class=\"sub\">Each one is a rung on the ladder.</p>'","'<p class=\"sub\">Each one drops a pebble on your pile.</p>'")
R('<b id="todayEye">Rung 1 of 20</b><span id="todaySec">Ground floor</span>','<b id="todayEye">Pebble 1</b><span id="todaySec">Stack 1</span>')
R('id="progBtn" aria-label="Open the ladder"','id="progBtn" aria-label="Open the trail"')
R('<section class="tab" id="tab-ladder" aria-label="Ladder" hidden>','<section class="tab" id="tab-ladder" aria-label="Trail" hidden>')
R('stroke-width="2.4" stroke-linecap="round"/></svg></span>Ladder</button>','stroke-width="2.4" stroke-linecap="round"/></svg></span>Trail</button>')
# the summit look that was named after the app: a working name until the copy chat gives one
R("['rung','Rung','#9B6DFF','linear-gradient(90deg,#FF4F9A,#9B6DFF 36%,#2BE36A 68%,#FFD60A)']","['rung','Spectrum','#9B6DFF','linear-gradient(90deg,#FF4F9A,#9B6DFF 36%,#2BE36A 68%,#FFD60A)']")
# ---------- the backup code: new ones start SMOLO1, old RUNG1 ones still load ----------
R("function backupCode(){try{return 'RUNG1.'+btoa(","function backupCode(){try{return 'SMOLO1.'+btoa(")
R("match(/^RUNG1\\.([A-Za-z0-9_-]+)$/);","match(/^(?:SMOLO1|RUNG1)\\.([A-Za-z0-9_-]+)$/);")
R("msg.textContent='That code didn’t work. Paste all of it, starting with RUNG1.';","msg.textContent='That code didn’t work. Paste all of it, starting with SMOLO1.';")
if bad:
    print('NOT SAVED. Mismatches:')
    for b in bad: print('  found %d, wanted %d: %s'%b)
    sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved',len(s))
