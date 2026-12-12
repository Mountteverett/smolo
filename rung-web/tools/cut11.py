# clean cut, step 4: selectors, animations and a color token that nothing can reach; comments brought to the app as it is now
import io,re,sys
P='/home/claude/rung-web/src/index.html'
s=io.open(P,encoding='utf-8').read(); n0=len(s.encode()); bad=[]
m=max(re.finditer(r'<style[^>]*>([\s\S]*?)</style>',s),key=lambda x:len(x.group(1)))
css=m.group(1)
# 1. selectors that name a class the page and script never build
DEAD=['c-ear','c-topf','ci-road','ci-strip','pgnote','segbar','tune-row','tst']
dre=re.compile(r'\.(?:'+'|'.join(map(re.escape,DEAD))+r')(?![\w-])')
def fix_rule(mm):
    sel,body=mm.group(1),mm.group(2)
    if not dre.search(sel): return mm.group(0)
    lead=re.match(r'\s*',sel).group(0)
    parts=[p for p in sel.strip().split(',') if not dre.search(p)]
    fix_rule.n+=1
    if not parts: return lead
    return lead+','.join(parts)+'{'+body+'}'
fix_rule.n=0
# only plain rules (no nested braces); comments are stepped over
out=[];i=0
for c in re.finditer(r'/\*[\s\S]*?\*/',css):
    out.append(re.sub(r'([^{}/]+)\{([^{}]*)\}',fix_rule,css[i:c.start()])); out.append(c.group(0)); i=c.end()
out.append(re.sub(r'([^{}/]+)\{([^{}]*)\}',fix_rule,css[i:])); css=''.join(out)
print('rules with a dead selector fixed:',fix_rule.n)
# 2. animations nothing plays
for k in ['introweave','rtnext','xwfill','xwpop','xwbar']:
    a=css.find('@keyframes '+k+'{')
    if a<0: bad.append('keyframes '+k); continue
    d=0
    for j in range(css.index('{',a),len(css)):
        if css[j]=='{': d+=1
        elif css[j]=='}':
            d-=1
            if d==0: break
    e=j+1
    if css[e:e+1]=='\n': e+=1
    css=css[:a]+css[e:]
def rep(a,b,cnt=1):
    global css
    if css.count(a)!=cnt: bad.append('css %d x %r'%(css.count(a),a[:60])); return
    css=css.replace(a,b)
rep("@media (prefers-reduced-motion:reduce){.rt-next{animation:none}}\n","")
rep(";--pb-hole:var(--bg)}","}")
s=s[:m.start(1)]+css+s[m.end(1):]

# 3. comments
EXACT=[
 ("/* Rung v2. Plan: the settings are the screen. Today shows the next workout with its dials in plain sight, and one hi-vis action per view.","/* Smolo. Today shows the next workout, and there is one hi-vis action per view."),
 ("/* The mark: a ladder and R, U, N, G, drawn with one stroke width and the same gap between every pair, each in a color of its own */","/* The wordmark in the top bar */"),
 ("/* The logo is the ladder mark: R, U, N, G drawn in square cells that touch. Standing (.up) the cells stack into a ladder; lying down they read as the word. Each cell swings on an arc about the top-left corner and stays upright. */\n\n",""),
 ("/* Opening. The logo is the first thing on screen: R, U, N and G in one box, their colors running through each other. The box slowly lengthens into the\n   standing ladder. Going from standing to lying always passes back through the box: it closes up, then opens to the right. A tap skips it. */","/* Opening. The wordmark is the first thing on screen and the app builds in under it. A tap skips it. */"),
 ("/* setup fills the screen: a track with the partner on it, then one question whose answers take all the room */","/* the questions fill the screen: one at a time, with answers that take all the room */"),
 ("/* ---- ladder: the left bar is the Rung mark, repeated from the ground up. It is faint above you and bright as far as you have climbed. ---- */","/* ---- trail ---- */"),
 ("/* ---- league and you ---- */","/* ---- you ---- */"),
 ("/* Today is home: in the middle, and a diamond like the test marks on the ladder */","/* Today is home: in the middle */\n"),
 ("/* what XP means */\n",""),
 ("/* a short phone keeps the rungs and gives up their numbers:","/* a short phone keeps the marks and gives up their numbers:"),
 ("/* The ladder has no top (0.16.0). A rung is one workout, counted for life. The first twenty are written out above; after them every floor of ten\n   takes the harder ones in turn. Every fifth rung is a bonus rung (double XP) and every tenth is the last of its floor. */","/* The trail has no end. A pebble is one workout, counted for life. The first twenty are written out above; after them every stack of ten\n   takes the harder ones in turn. Every tenth is the last of its stack. */"),
 ("the first page of colors; the rest are the summit looks, opened at rungs 100, 150, 200 and 300","the first page of colors; the rest are the later looks, opened at pebbles 100, 150, 200 and 300"),
 ("/* What climbing gives: a color at the first bonus rung, then something at the top of every floor, colors and outfits in turn while they last.\n   After that each floor gives a streak save. The rung it opens at is the only record:","/* What the trail gives: a color at pebble 5, then something at the top of every stack, colors and outfits in turn while they last.\n   After that each stack gives a streak save. The pebble it opens at is the only record:"),
 ("/* The Plus dials only apply while Plus is open to the climber. */\n",""),
 ("/* The five dials. Intensity and time are in Basic. Body part, equipment and style are Plus dials. */","/* The five dials. Intensity and time are on Today. Body part, equipment and style open in sheets. */"),
 ("the three Plus dials in their sheets","the three dials in their sheets"),
 ("/* A Plus dial opens in a sheet: the knob, and every option as a chip. */","/* A sheet dial: the knob, and every option as a chip. */"),
 ("outside the ladder: it never moves a rung, and it counts for the day, the streak and XP.","outside the trail: it never drops a pebble, and it counts for the day and the streak."),
 ("/* A rung's name. The written rungs keep theirs; a bonus rung and the last rung of a floor say what they are; the rest are named for their work. */","/* A pebble's name: the last of a stack says so, and the rest are named for their work. */"),
 ("/* A rung's title and a section's name and goal, as they read at the climber's level. */","/* An area's name. */"),
 ("the checks on the ladder then measure the climber for real. */","the tests in Stats then measure the person for real. */"),
 ("/* Setup, as one climb in. It fills the screen: a track across the top with the partner on it, and under it one page at a time whose answers are\n   tiles, centered and moving: a count that ticks up, a clock that fills, a week that lights. An answer sends the partner running to the next mark\n   while the page slides away.","/* The questions. They fill the screen, one page at a time, and the answers are tiles, centered and moving: a count that ticks up, a clock\n   that fills, a week that lights. An answer slides the page away."),
 (" No XP here: a new person has not met it yet. */"," */"),
 ("so a rung can be climbed without touching the phone.","so a workout can be done without touching the phone."),
 ("/* The day count leads (XP means little on day one), then the week,","/* The day count leads, then the week,"),
 ("that comes in after the rest: XP, reps, seconds on the clock, minutes, rounds. */","that comes in after the rest: reps, seconds on the clock, minutes, rounds. */"),
 ("/* The rung the dials on Today speak for,","/* The workout the dials on Today speak for,"),
 ("/* The four tests. They used to be rungs; now they are challenges in Stats, taken whenever the climber likes. */","/* The four tests, taken from Stats whenever the person likes. */"),
 ("and min and max are the rungs climbed between which it is offered.","and min and max are the pebbles dropped between which it is offered."),
 ("/* The level a climber holds in an area, the move that stands in a written slot at that level, and the check a rung asks for. */","/* The level a person holds in an area, and the move that stands in a written slot at that level. */"),
 ("/* The Trail (0.26.0; it was the ladder). The current pile,","/* The Trail. The current pile,"),
 ("under that, every finished stack as a small pile. No rail and no winding path. */","under that, every finished stack as a small pile. */"),
 ("the next step of the ladder takes this move's place","the next step up takes this move's place"),
 ("the lower one keeps its rung and gives up its number","the lower one keeps its mark and gives up its number"),
 ("/* What the rung just climbed gave:","/* What the pebble just dropped gave:"),
 ("from Today,the next rung */","from Today, the next pebble */"),
 ("/* Opening. The boxed logo is already on screen (it is in the page, so it shows before this script runs). The box lengthens into the standing ladder,\n   which then goes to its place: the mark on the welcome sheet for a newcomer; for everyone else the top bar, by closing back into the box and opening\n   to the right. The screen comes in behind it. A tap skips the rest. */","/* Opening. The wordmark is already on screen (it is in the page, so it shows before this script runs). The screen comes in behind it.\n   A tap skips the rest. */"),
 ("/* 0.26.0: someone returning gets the still wordmark,","/* Someone returning gets the still wordmark,"),
 ("/* someone who climbed before cool-downs existed gets the short one, like a new climber */","/* a save from before cool-downs existed gets the short one, like a new person */"),
 ("Level 0 is the ladder as written;","Level 0 is the program as written;"),
 ("/* ---------- today and the ladder ---------- */","/* ---------- today and the trail ---------- */"),
 ("                      /* the button says one thing; XP is counted on the reward */\n",""),
]
for a,b in EXACT:
    if s.count(a)!=1: bad.append('%d x %r'%(s.count(a),a[:70])); continue
    s=s.replace(a,b)
SUBS=[(r"\bthe coach's pick\b","the program's pick"),(r"\bThe coach's pick\b","The program's pick"),(r"\bfollows the coach\b","follows the program"),(r"\bcounts as the coach's too\b","counts as the program's too"),
 (r"\bthe coach's single pass\b","the program's single pass"),(r"\bthe coach's\b","the program's"),(r"\bthe coach\b","the program"),
 (r"\ba new climber\b","a new person"),(r"\bclimber's\b","person's"),(r"\bclimbers\b","people"),(r"\bclimber\b","person"),
 (r"\bevery partner can wear\b","the figure can wear"),(r"\ba partner's own kit\b","the figure's own kit"),(r"\bthe partner\b","the figure"),(r"\bpartner\b","figure"),
 (r"\bRung(?!1)\b","Smolo"),(r"\brungs\b","workouts"),(r"\brung\b","workout")]
KEEPC=["kept XP by date","was saved as 'rung' before"]
def csub(mm):
    t=mm.group(0)
    if any(k in t for k in KEEPC): return t
    for a,b in SUBS: t=re.sub(a,b,t)
    return t
s=re.sub(r'/\*[\s\S]*?\*/',csub,s)
if bad:
    print('NOT SAVED:'); [print('  ',b) for b in bad]; sys.exit(1)
io.open(P,'w',encoding='utf-8').write(s); print('saved: %d -> %d bytes'%(n0,len(s.encode())))
words=re.compile(r'\b(rungs?|ladders?|climbers?|climb(?:ed|ing)?|partners?|coach(?:es)?|XP|league|summit|buddy|Rung|Plus)\b')
for c in re.finditer(r'/\*[\s\S]*?\*/|<!--[\s\S]*?-->',s):
    h=set(x.group(0) for x in words.finditer(c.group(0)))
    if h: print(s.count('\n',0,c.start())+1,sorted(h),c.group(0)[:200].replace('\n',' ⏎ '))
