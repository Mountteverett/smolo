import { APP_URL } from './where.mjs';
// 0.31.0: the four standing moves (claude/smolo-031-drawings.md). The checkpoints the drawings promise, recomputed from the app's own poses.
// The floor, jump and flip checks every figure must pass are in mover.mjs.
import { browser, open, check, errors, finish } from './lib6.mjs';
const URL = APP_URL;
const L = n => ({ push: n, legs: n, core: n, cardio: n });
const base = { v: 2, placed: true, based: true, pebbles: 8, sessions: 8, seenDials: true, goal: 'strong', lv: L(1) };
try {
  const { ctx, page } = await open(URL, { kept: true, state: base });
  const m = await page.evaluate(() => {
    const C = window.SmoloCore, F = C.FIGS, M = C.MOVES, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const offLine = (p, a, b) => Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / d(a, b);
    const ang = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI;   // degrees from upright, toward screen right
    const r = {};
    const ss = F.sitstand.kf, [seat, rise, stand] = ss;
    r.sit = { have: ss.length, rpl: F.sitstand.rpl, steps: (F.sitstand.steps || []).join(), thigh: Math.abs(seat.h[1] - seat.k1[1]), feet: seat.k1[0] - seat.f1[0],
      riseKnee: rise.s[0] - rise.k1[0], riseAnkle: rise.s[0] - rise.f1[0], hipOver: Math.abs(stand.h[0] - stand.f1[0]), shOver: Math.abs(stand.s[0] - stand.f1[0]),
      planted: ss.every(p => d(p.f1, ss[0].f1) < .01), chair: /prop/.test(F.sitstand.props || '') };
    r.wall = ['wallplankNear', 'wallplank', 'wallplankFar'].map(id => { const p = F[id].kf[0];
      return { id, elbow: Math.abs(p.e1[1] - p.s[1]), wrist: Math.abs(p.w1[0] - p.e1[0]), line: Math.max(offLine(p.k1, p.f1, p.s), offLine(p.h, p.f1, p.s), offLine(p.hd, p.f1, p.s)), lean: ang(p.f1, p.s) }; });
    const cc = F.xcrunch.kf, a = cc[1], b = cc[3];
    r.cross = { meet: d(a.e1, a.k2), meetB: d(b.e2, b.k1), kneeUp: a.k2[1] < a.h[1], kneeUpB: b.k1[1] < b.h[1], foot: d(a.f1, cc[0].f1), footB: d(b.f2, cc[0].f2), sides: Math.abs(a.k2[0] + b.k1[0] - 100) < .01, front: !!F.xcrunch.front };
    const [W, Y] = F.wallangel.kf;
    r.angel = { wBelow: W.e1[1] > W.s[1] && W.e2[1] > W.s[1], wHigh: W.s[1] - W.e1[1] > -3, yAbove: W.s[1] - Y.e1[1], yHands: Y.w1[1] < Y.hd[1] && Y.w2[1] < Y.hd[1], apart: Y.w2[0] - Y.w1[0], field: /wallfield/.test(F.wallangel.props || ''),
      fill: (() => { const s = document.createElement('div'); s.innerHTML = C.figMarkup('wallangel', W); document.body.appendChild(s); const f = getComputedStyle(s.querySelector('.wallfield')); const o = [f.fill, f.stroke]; s.remove(); return o; })() };
    r.moves = ['sitstand', 'wallplank', 'xcrunch', 'wallangel'].map(id => [id, M[id].name, M[id].kind, !!M[id].tip, !!M[id].cue, !!F[M[id].fig]]);
    return r;
  });
  check('sit-to-stand: seated with the thighs level and the feet a little behind the knees; the rise puts the shoulders ahead of the knees and the ankle; standing, hips and shoulders over the ankle; the feet stay planted; one rep a loop',
    m.sit.have === 4 && m.sit.rpl === 1 && m.sit.steps === '0.22,0.26,0.26,0.26' && m.sit.thigh < .1 && m.sit.feet > 1 && m.sit.riseKnee > .3 && m.sit.riseAnkle > 4 && m.sit.hipOver < .1 && m.sit.shOver < .5 && m.sit.planted && m.sit.chair, m.sit);
  check('wall plank: elbows at shoulder height, forearms flat up the wall, knee, hip and head on the heel-to-shoulder line; 16, 24 and 32 degrees from upright',
    m.wall.every(w => w.elbow < .05 && w.wrist < .05 && w.line < .1) && [16, 24, 32].every((a, k) => Math.abs(m.wall[k].lean - a) < .5), m.wall);
  check('standing cross crunch: elbow meets the opposite knee (stones touch, under 5 units), the knee lifts above the hip, the standing foot does not move; both sides, mirrored',
    m.cross.meet < 5 && m.cross.meetB < 5 && m.cross.kneeUp && m.cross.kneeUpB && m.cross.foot < .01 && m.cross.footB < .01 && m.cross.sides && m.cross.front, m.cross);
  check('wall angel: the W has the elbows just under the shoulders; the Y lifts them well above, hands over the head and still apart; the wall is a filled field, no line',
    m.angel.wBelow && m.angel.wHigh && m.angel.yAbove > 5 && m.angel.yHands && m.angel.apart > 10 && m.angel.field && m.angel.fill[1] === 'none' && m.angel.fill[0] !== 'none', m.angel);
  check('the four moves have names, a tip, a how-to and a drawn figure', m.moves.every(x => x[1] && x[3] && x[4] && x[5]) && m.moves.map(x => x[2]).join() === 'reps,time,reps,reps', m.moves);
  await ctx.close();
  // the wall plank's figure follows the Core level
  const figs = [];
  for (const lv of [0, 1, 2, 3]) {
    const { ctx: c2, page: p2 } = await open(URL, { kept: true, state: Object.assign({}, base, { lv: Object.assign(L(1), { core: lv }) }) });
    figs.push(await p2.evaluate(() => window.SmoloCore.MOVES.wallplank.fig)); await c2.close();
  }
  check('the Core level picks the wall plank: near the wall at 0, the usual distance at 1, further back at 2 and 3', figs.join() === 'wallplankNear,wallplank,wallplankFar,wallplankFar', figs);
  check('no page errors', errors.length === 0, errors.slice(0, 5));
} catch (e) { check('the standing-moves suite ran to the end', false, e.message.split('\n').slice(0, 3)); }
finish();
await browser.close();
