# clean cut, step 3: names that become permanent take the new words. Run on the source; the same identifier map is applied to the suites.
import io,re,sys
from cut import Src
IDS=[('RungCore','SmoloCore'),('__rungNoIntro','__smoloNoIntro'),('RUNG_ENV','SMOLO_ENV'),('RUNG_ANALYTICS','SMOLO_ANALYTICS'),
 ('rungAt','workoutAt'),('RUNGS','WRITTEN'),('LADDER','STEP_UP'),('floorOf','stackOf'),('floorName','stackName'),('giftRung','giftPebble'),
 ('checkRung','testWorkout'),('openRung','openWorkout'),('dialRung','dialPebble'),('renderLadder','renderTrail'),('ladderScroll','trailScroll'),
 ('coachTimes','pickTimes'),('coachPass','pickPass'),('coachRounds','pickRounds'),('isCoachTune','isPickTune'),('COACH_CAP','PICK_CAP'),('COACH_ROUNDS','PICK_ROUNDS'),
 ('openChars','openOutfit'),('paintTodayCard','paintToday'),('rungs_climbed','pebbles_dropped'),('rung_title','workout_title'),('coach_mood','fitting_mood'),
 ('characters_opened','outfit_opened'),('coach_rounds','pick_rounds')]
def ids(t):
    for a,b in IDS: t=re.sub(r'(?<![\w$])'+re.escape(a)+r'(?![\w$])',b,t)
    return t
if __name__=='__main__':
    s=Src()
    # the ladder's rails on the streak sheet and on the Trail's container
    s.rep('<span class="sw-rail l" aria-hidden="true"></span><span class="sw-rail r" aria-hidden="true"></span>','')
    print('rail css:',s.del_css(r'\.sw-rail\b|\.ladder::(?:before|after)|\.ladder\.norise'))
    m=re.search(r'@keyframes swclimb\{[^{}]*\{[^{}]*\}\}\n?',s.s)
    if not m: s.bad.append('swclimb')
    else: s.s=s.s[:m.start()]+s.s[m.end():]
    n0=s.s.count('--lmtile:')
    s.s=re.sub(r':root\{--lmtile:url\("[^"]*"\)\}\n','',s.s)
    s.s=re.sub(r'@media \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme="light"\]\)\{--lmtile:url\("[^"]*"\)\}\}\n','',s.s)
    s.s=re.sub(r':root\[data-theme="dark"\]\{--lmtile:url\("[^"]*"\)\}\n','',s.s)
    if n0!=3 or '--lmtile' in s.s: s.bad.append('lmtile: had %d, left %d'%(n0,s.s.count('--lmtile')))
    s.rep(".sw-rail,.sw-flame .fl,",".sw-flame .fl,") if '.sw-rail,.sw-flame .fl,' in s.s else None
    # identifiers
    s.s=ids(s.s)
    # storage
    s.rep("'rung.progress.v1'","'smolo.progress.v1'"); s.rep("'rung.tester.v1'","'smolo.tester.v1'"); s.rep("'rung.workout.v1'","'smolo.workout.v1'")
    # the count of pebbles dropped
    s.rep("intensity:1,rung:0,streak:0,","intensity:1,pebbles:0,streak:0,")
    n=len(re.findall(r'\.rung\b',s.s)); print('.rung ->',n)
    s.s=re.sub(r'\.rung\b','.pebbles',s.s)
    s.rep("b.pebbles=Math.floor(num(o.pebbles,","b.pebbles=Math.floor(num(o.pebbles!=null?o.pebbles:o.rung,")   # a save or code from before 0.26.0 called it rung
    n=len(re.findall(r'(?<=[,{])rung:',s.s)); print('rung: props ->',n)
    s.s=re.sub(r'(?<=[,{])rung:','pebble:',s.s)
    s.rep("floor:SS.n?stackOf(SS.n):null","stack:SS.n?stackOf(SS.n):null")
    # the summit look that carried the old name
    s.rep("['rung','Spectrum',","['spectrum','Spectrum',"); s.rep("150:['hue','rung']","150:['hue','spectrum']")
    s.rep("  b.hue=hueOf(o.hue)?o.hue:'yellow';","  b.hue=o.hue==='rung'?'spectrum':(hueOf(o.hue)?o.hue:'yellow');   /* the look at pebble 150 was saved as 'rung' before 0.26.0 */")
    # sheets and tabs
    s.rep("<button class=\"btn wide\" data-a=\"x\">Close</button>','rung',function(el){","<button class=\"btn wide\" data-a=\"x\">Close</button>','workout',function(el){")
    n=s.s.count("'ladder'"); print("'ladder' ->",n); s.s=s.s.replace("'ladder'","'trail'")
    s.rep('id="tab-ladder"','id="tab-trail"'); s.rep('<div class="ladder" id="ladder">','<div class="trail" id="trail">'); s.rep('data-tab="ladder"','data-tab="trail"')
    for a,b in [(r'#tab-ladder\b','#tab-trail'),(r'#ladder\b','#trail'),(r'\.ladder\b','.trail')]:
        n=len(re.findall(a,s.s)); print(a,'->',n); s.s=re.sub(a,b,s.s)
    n=len(re.findall(r"kind(?:===|!==|:)'coach'",s.s)); print("kind 'coach' ->",n)
    s.s=re.sub(r"(kind(?:===|!==|:))'coach'",r"\1'pick'",s.s)
    s.rep("(p.kind==='rounds'?'pick_rounds':'coach'))","(p.kind==='rounds'?'pick_rounds':'pick'))")
    s.rep("data-a=\"chars\"","data-a=\"outfit\""); s.rep("b.dataset.a==='chars'","b.dataset.a==='outfit'"); s.rep("Done</button>','chars',function(el){","Done</button>','outfit',function(el){")
    s.save()
