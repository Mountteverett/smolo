# 0.24.0: step-ups (workout research, skill sections 5 and 7). When a person's working amount on a move reaches the top of its range
# (20 reps, 90 seconds) the move has become too light to keep adding to: the next step of its ladder takes its place for them.
# Three steps are added above the old ceiling, each the same move lowered over three seconds: slow feet-up push-ups, slow pike push-ups,
# slow Bulgarian split squats. They reuse their figures at a slower pace, so the app's count slows with them.
import sys
sys.path.insert(0,'/home/claude/rung-web/tools')
from patch import Src
s=Src()
s.rep("(function(){const part={lunge:'leg',","""Object.assign(MOVES,{
  declineslow:{name:'Slow decline push-up',fig:'declineslow',kind:'reps',cue:'Feet on a couch or a sturdy chair, hands under your shoulders. Take three seconds to lower your chest between your hands, then press up fast.'},
  pikeslow:{name:'Slow pike push-up',fig:'pikeslow',kind:'reps',cue:'Hips high, body in an upside-down V. Take three seconds to lower the top of your head between your hands, then press back up.'},
  bulgslow:{name:'Slow Bulgarian split squat',fig:'bulgslow',kind:'reps',each:true,side:'leg',cue:'Back foot on a couch or chair behind you. Take three seconds to lower until your front thigh is level, then drive up. Finish one leg, then switch.'}});
(function(){const part={lunge:'leg',""")
s.rep("window.RungCore={fresh:fresh,","""/* the slow steps are their base move at a slower pace: one figure, drawn once */
FIGS.declineslow=Object.assign({},FIGS.decline,{ms:4800});FIGS.pikeslow=Object.assign({},FIGS.pike,{ms:5000});FIGS.bulgslow=Object.assign({},FIGS.bulgarian,{ms:5200});
window.RungCore={LADDER:LADDER,fresh:fresh,""")
s.rep("const WORK0={pushup:[8,18],","const WORK0={declineslow:[4,9],pikeslow:[4,8],bulgslow:[5,8],pushup:[8,18],")
s.rep("const WORK_REL={pushup:['pushup',.7],","const WORK_REL={declineslow:['pushup',.35],pikeslow:['pushup',.3],pushup:['pushup',.7],")
s.rep("""function areaLv(id,st){const m=MIX[id];return m?lvOf(st,AREA_OF[m.grp]):0;}
function effortOn(id,st){const m=MIX[id];return !!(WORK0[id]&&m&&!m.gear&&areaLv(id,st)>=EFFORT_MIN);}""","""const STEP_GRP={declineslow:'push',pikeslow:'shoulder',bulgslow:'lunge'};   /* the steps above the mix: reached by stepping up, never dealt at random */
function grpOf(id){const m=MIX[id];return m||(STEP_GRP[id]?{grp:STEP_GRP[id]}:null);}
function areaLv(id,st){const m=grpOf(id);return m?lvOf(st,AREA_OF[m.grp]):0;}
function effortOn(id,st){const m=grpOf(id);return !!(WORK0[id]&&m&&!m.gear&&areaLv(id,st)>=EFFORT_MIN);}""")
s.rep("""function variantOf(id,st){
  const v=VARIANTS[id],l=v?lvOf(st,v[0]):0;let out=l?v[l]:[id,1];""","""/* ---- step-ups (0.24.0) ----
   Each move's next step. A person is moved up a step when their working amount on a move reaches the top of its range: by then the move is
   too light to count as hard work however many reps are added. The step holds only while that area is at Intermediate or above, and a
   session never climbs more than two steps past the written move. */
const LADDER={incline:'kneepush',kneepush:'pushup',pushup:'closepush',closepush:'decline',decline:'declineslow',closeinc:'closeknee',closeknee:'closepush',pike:'pikeslow',
  squat:'lunge',lunge:'bulgarian',bulgarian:'bulgslow',bridge:'sgbridge',plank:'hollow'};
function variantOf(id,st){
  const v=VARIANTS[id],l=v?lvOf(st,v[0]):0;let out=l?v[l]:[id,1];
  for(let k=0;k<2&&st&&st.up&&st.up[out[0]]&&areaLv(out[0],st)>=EFFORT_MIN;k++){out=[st.up[out[0]],out[1]];}""")
s.rep("""    S.work[id]=workClamp(id,to);
    track('working_amount_changed',{move:id,from:was,to:S.work[id],by:st.max?'max_set':'stopped_early',got:st.got});""","""    S.work[id]=workClamp(id,to);
    track('working_amount_changed',{move:id,from:was,to:S.work[id],by:st.max?'max_set':'stopped_early',got:st.got});
    /* the top of the range: the next step of the ladder takes this move's place from the next workout on */
    if(st.max&&LADDER[id]&&!S.up[id]&&S.work[id]>=(reps?WORK_TOP:HOLD_TOP)){S.up[id]=LADDER[id];out[out.length-1].up=LADDER[id];track('move_stepped_up',{from:id,to:LADDER[id],working_amount:S.work[id]});}""")
s.rep("""    return '<span role="listitem"><b>'+v+'</b>'+MOVES[x.id].name+(up?'<i aria-label="up '+(x.hold?up+' seconds':up)+'">+'+(x.hold?up+' s':up)+'</i>':'')+'</span>';}).join('')+'</div>';""","""    return '<span role="listitem"><b>'+v+'</b>'+MOVES[x.id].name+(up?'<i aria-label="up '+(x.hold?up+' seconds':up)+'">+'+(x.hold?up+' s':up)+'</i>':'')+'</span>';}).join('')+'</div>'+
    m.filter(function(x){return x.up;}).map(function(x){return '<p class="rnext">Next step: <b>'+MOVES[x.up].name+'</b></p>';}).join('');""")
s.rep("hue:'yellow',fit:'own',favs:{},work:{},top:{},days:0,rest:[],pause:null};}","hue:'yellow',fit:'own',favs:{},work:{},top:{},days:0,rest:[],pause:null,up:{}};}")
s.rep("""  b.pause=(o.pause&&isFinite(+o.pause.from)&&isFinite(+o.pause.until))?{from:+o.pause.from,until:+o.pause.until}:null;""","""  b.pause=(o.pause&&isFinite(+o.pause.from)&&isFinite(+o.pause.until))?{from:+o.pause.from,until:+o.pause.until}:null;
  b.up={};if(o.up&&typeof o.up==='object'){Object.keys(o.up).forEach(function(k){if(LADDER[k]&&LADDER[k]===o.up[k]){b.up[k]=o.up[k];}});}   /* moves stepped up */""")
s.rep("const APP_VERSION='0.23.0';","const APP_VERSION='0.24.0';")
last=s.s.rfind('</style>')
s.s=s.s[:last]+'''/* ---- step-ups (0.24.0) ---- */
.rnext{margin-top:10px;font:500 15px/1.3 var(--body);color:var(--mute)}
.rnext b{color:var(--ink)}
'''+s.s[last:]
s.save()
