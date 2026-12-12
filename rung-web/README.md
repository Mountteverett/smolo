# Rung, web test build

Rung is a single-page workout app: a ladder of short daily workouts with a streak, XP, a practice league and five dials that tune each workout. The whole app is `src/index.html`.

## Screens (version 0.5, the v2 layout)

Four tabs: Today, Ladder, League, You.

- **Today** is the first screen. It shows the next rung, the Time and Intensity knobs (twist, tap either side, or use the minus and plus buttons), three Plus dials as buttons (Body part, Equipment, Style) that each open a sheet with a knob and every option as a chip, the plan line with "See the moves", and Start.
- **Ladder** is the map: two rails, one bar per rung. Finishing a workout lands here.
- The v1 source is kept in `backup/index.v1-2026-12-08.html`.

Levels and the check-in (version 0.6.0): every climber has a level from 0 (Starter) to 3 (Advanced) in four areas: push, legs, core and cardio (`lv` in saved progress). Level 0 is the ladder exactly as written. At level 1 and up each written move is swapped for a harder one of the same kind (`VARIANTS`), and a mix prefers the hardest move that fits. The levels come from five tap questions on first open (push-ups in a row, squats in a row, plank hold, how active, is jumping OK), move up when a check on the ladder beats a bar (`BARS`) or when "Too easy" is answered near the top of the intensity dial, and can be changed by hand from the level chip on Today. "Keep it low impact" (`soft`) swaps moves that leave the floor. "See the moves" lists a workout; a tap on a move shows it. The Body part dial has eleven stops.

Climbers (version 0.7.0): six characters (`CHARS`: Ace, Juno, Rio, Kit, Sol, Bolt). The one picked (`char` in saved progress) does every move in the app. It is picked on the first step of the first-open check-in, and changed later from the face in the top bar or "Your climber" on the You tab. Every figure is drawn from the same joints as before, so each keyframe serves every climber (`DRAW`, `poseMarkup`, `headMarkup`). A figure has a mood (`data-mood` on its svg): 0 fresh, 1 working (one bead of sweat), 2 worn out (three beads, eyes shut), `glad` (smiling eyes). In a workout the mood follows how far through it the climber is; the reward screen is glad; the face in the top bar is glad once today is done and sweats while a streak still waits on today; on the last question the face answers the feel dial. The climber also stands on the current rung of the ladder, and shows the move each check-in question asks about.

Counting (version 0.7.0): on a reps move the app counts with the climber. Three beeps to get set, then the figure does each rep at a steady pace: a low tick at the turn of the rep, a soft note as it ends, a higher note for the last rep, and the move ends by itself. The figure keeps time with the count (`runFig` takes a clock), so it is the metronome. A rep lasts as long as the figure's loop (2.4 to 3.4 s) times `pace` (0.6 to 1.6 in saved progress; the Slower and Faster buttons move it by a tenth and it is kept). A move done one leg at a time counts the first side, holds four seconds for the switch, then counts the other. Every move after the first starts by itself when the rest runs out, timed moves too, so a rung needs one tap. Checks always wait for a tap. Pause holds a rest, the three beeps, a timed move or a count; the Leave sheet and leaving the app hold the session too, and Resume also asks again for sound and the screen lock. "Count it myself" (`follow: false`) brings back the Done button and moves that wait for a tap; "Count for me" on a reps move, or "Count my reps for me" on the You tab, turns the count back on.

Circuits (version 0.8.0): a plan has a `kind`. `coach` is the rung as written, done once (every dial at rest). `rounds` is what the Time dial alone makes: the rung's own warm-up once, then its moves in order for a whole number of rounds (`coachRounds`); a longer workout adds moves of the same kind to the round. `mix` is drawn to fit the other dials and is a circuit too (`mixRounds`); a stretch stays one pass and a check is never changed. `fitRounds` picks how many moves a round holds (about 3, 4, 5, 6, 7, 8 for 3 to 30 minutes), how many rounds, and how far the written amounts are stretched (0.7 to 1.35); then single moves gain or lose a rep or 5 seconds until the whole thing lands on the minute. Across every rung, level, intensity and notch the miss is under 15 seconds, so a circuit's plan line reads the dial's own minutes ("3 rounds of 5 moves, 10 min"). A plan carries `rounds`, `per`, `warm` and `roundRest`, and each step its `round` (0 for the warm-up). In a workout the eyebrow reads "Round 2 of 3, move 1 of 5", the progress bar is split by round, and the rest after a round's last move is a checkpoint: 30 seconds (`ROUND_REST`), the rounds as pips, Skip rest, Pause and "Finish here". Finish here, there or on the Leave sheet once a round is done, ends the workout and keeps it (`finishEarly`). A circuit counts once half of one round is done; a workout with too little done now closes with a note instead of asking how it felt. `rounds.mjs` and `rounds0.mjs` test and list them.

Version 0.16.0 (2026-12-09, the change of direction; Everett 01:48 and 01:56). A rung is one workout, and the point of the ladder is to keep people coming back and building something in the app. Real-world targets are a side feature, not the structure.

- The ladder has no top. `rungAt(n)` gives a workout for any rung: the first twenty are written out, after them each floor of ten takes the harder ones in turn (`LAP`). `S.rung` is workouts climbed for life. A floor is ten rungs (`floorOf`, `floorName`: Ground floor, First floor, ...). Every fifth rung is a bonus rung (double XP).
- Climbing unlocks things (`GIFTS`, `giftAt`): Red at rung 5, then at the top of each floor a colour or an outfit in turn (Ember outfit at 10, Pink at 20, Team at 30, Violet 40, Mint 50, Blue 60, Royal 70, Green 80, Gold 90); after that each floor gives a streak save (100 XP if two are held). Nothing is stored for an unlock: it is open if `S.rung` has reached its rung (`hueOpen`, `fitOpen`), and a colour already in use stays open. Outfits (`FITS`, `S.fit`, `wear`) are a kit every partner can wear; they are picked in the partner sheet. The colour sheet and the outfit row show locked ones with their rung.
- The reward screen shows what a rung gave as the thing itself with one button ("Use it", "Wear it"), says when a floor is reached, and the note says how many rungs remain to the next unlock.
- The tests left the ladder. The four (`CHECKS`) are challenges in Stats ("Beat your best": Try or Beat it), started with `startSession(0,true,'stats',key)`. A challenge sets a best, can raise a level, counts for the day's streak and pays 20 XP (40 with a new best); it does not climb a rung. The bests list moved from You to Stats; starred ones still stand at the top of You.
- XP follows the clock: ten for every planned minute (`xpFull`), shared over the moves done, half for practice, double on a bonus rung. The amount rides on the Start button (`data-xp`) and follows the Time dial.
- Today: "Rung 7" and the floor's name; the bar above is this floor's ten rungs; the card says how many rungs to the next unlock, with a bar of ten that carries the gifts. Ladder tab: a window of two floors below, yours and the next, with "N rungs below" under it and three dots above; each floor header says what waits at its top.
- Setup fills the screen (no dimmed page above it). A track across the top carries the chosen partner, who runs to the next mark on each answer while the old question slides away (a copy outside the sheet, inert) and the next slides in. Answers are tiles that take all the room, each with a picture: dots for a count, a ring for a time, a week for activity, the partner jumping or not. The result shows the partner doing each area's move at the chosen level. Tabs slide in from the side you moved toward.
- Words reworded for the direction and less clipped: "Every workout is a rung. Climb one a day and see how high you get.", "You start on Beginner moves", "Climb rung 1, 4 min", "5 rungs to Red".
- Not built: new partners and new move packs as unlocks (need new art and figures). The goal question still asks for a personal reason; it feeds the encouragement lines only.

Tests at 0.16.0: 720 checks passing across 17 files (stage10 144).

Version 0.15.0 (2026-12-09, fewer words and the logo everywhere; asked for between 23:56 and 00:26).

The word sweep. Rule: names, numbers, actions, form cues, settings labels and the notices that keep people safe or informed stay (the "others are simulated" line, the doctor line, what a reset destroys, prices, the tracking notice). Explanations go, and a picture or a motion stands in where one helps. Words on screen across 18 screens, counted by `rungtest/words18.mjs` (screen-reader-only text left out): 980 before, 632 after.

- Welcome: the three-sentence lede is seven words under a strip of 20 pips that light one at a time (`#ciStrip`, lit by `runChars`). Goal: the question and four answers, each with a drawn sign (`GOAL_ICON`); no eyebrow, no sub-lines. Questions: the bars above already count them, so "Question 2 of 5" is kept for screen readers only (`.vh`); a line under the question only where the move needs defining. Result: each area's level as four pips (`.lvp`, the level name is its label), the first test as a diamond at the end of a short road (`.ci-road`), buttons "Start, N min" and "Look around".
- Today: the section goal's bar is cut into its rungs (`.segbar`); the streak line only when there is a streak goal ("2 of 7 days"); the dials row is an icon and "Adjust"; no note when the plan is the coach's; "Moves" for "See the moves". Top bar: the streak chip is a flame and a number (`.chip.flame`, lit when the streak is alive), so "Lose weight" takes a scale for its sign.
- Workout: "Start", "Skip"; the feel step loses its eyebrow and its instruction; the leave sheet says the goal, the minutes left and what leaving loses. Reward: "Share", "Next rung".
- Ladder: a climbed rung is a name and a tick; the others say what and how long ("Push, 8 min"); each section goal wears a flag; the summit is one line and "Vote for the next ladder". League: arrows for the two zones, a shorter notice.
- You: locked bests show a padlock and the rung that tests them; streak saves are two shields; On and Off are switches (`.sw`); shorter labels; the Plus card loses its paragraph. The colour, sounds, warm-up, partner and levels sheets lose or shorten their sub-lines. Stats' empty state is one sentence.
- Not cut: the form cue under each move (the partner shows the move, the cue is what keeps it safe), the encouragement line, the plans sheet, the tracking notice.

The logo. The ladder mark is now the logo everywhere, drawn from one set of letters (`LG` paths: R, U, N, G in 24-unit cells, stroke 3, all right angles, the N green with its stepped crossbar).

- Top bar (`#brand`): the four cells side by side, touching. The separate red ladder glyph is gone: the word is the ladder.
- Opening (`#intro`, `introRun`): the first thing on screen is all four letters in one box with their colours dashed through each other; the box lengthens into the standing ladder; then it goes to its place. For someone coming back that is the top bar, and standing-to-lying always passes back through the box (it closes up as it travels, then opens to the right). For a newcomer it lands, still standing, on the mark at the head of the welcome sheet (inside Claude the sheet opens about 2.5 s in, so the ladder waits for it). The screen comes in behind it by opacity only, so nothing shifts. A tap skips it; reduced motion has none; if the script never runs the overlay clears itself after 7 s. About 2.5 s for someone coming back.
- Ladder tab: the whole left bar is the mark, repeated from the ground up (`--lmtile`, one tile per theme, 36 by 144). It is faint above you and bright as far as you have climbed (`ladderFill` sets `--climbed`; on opening the tab it rises with the climber). Rows no longer draw bars of their own; the rung you stand on keeps its ledge and test rungs keep a diamond.
- Tests: the suites open the app without the opening (`window.__rungNoIntro`, set by `lib6.open` unless `{ intro: true }`); `stage10` and `wk9` test the opening itself on both engines.

Tests at 0.15.0: 698 checks passing across 17 files (stage10 122, wk9 12). `sizes.mjs` and `words.mjs` unchanged.

Version 0.14.1 (2026-12-08, the ladder mark). Everett's idea: the word itself as a ladder, letters stacked, every angle a right angle. The first study had thick rails and uneven rungs and read as a totem; the refined mark (`LMARK`) is the letters R, U, N, G stacked on a 24-wide grid with a rung every 12, in the letters' own colours, so their strokes make the ladder. The only grey is the rungs that sit inside a letter (two in the U's opening, one inside the G); an earlier pass had grey rails running past the top and bottom and beside the R, which Everett had removed. The N is a step. It stands beside the welcome line on the first screen (hidden on short phones); the sideways logo stays in the top bar, where a mark this tall would be a stripe. A standalone copy is `Rung ladder mark.svg`. The six partner cards each show a different move (`CHAR_SHOW`: jumping jacks, squat, high knees, lunge, jump squat, side reach) instead of six sets of jumping jacks.

Version 0.14.0 (2026-12-08, the logo and the app's colour, asked for at 23:11).

- The logo is drawn, not typed (`#brand`): a ladder with three rungs and the letters R, U, N, G as five stroked paths in one SVG. Every stroke is 4 of a 24-unit height and every gap between neighbours is 4, the ladder's included, so the ladder is as heavy as the letters and as close to the R as the letters are to each other. Each of the five is one flat colour (`--lg1` to `--lg5`: red, pink, violet, blue, yellow; a deeper set on the light theme so the yellow still reads). The U and the G have square corners, like the ladder and the N (Everett, 23:33); the R keeps its round bowl. It no longer depends on the display font loading.
- The app's colour is the user's choice (`hue` in saved progress, one of `HUES`: yellow, red, pink, violet, blue, green; `applyHue` sets `--accent` on the page). Dark text reads on all six, so `--on-accent` stays. In the dark theme the knob's lit mark follows the accent. A tap on the logo opens the sheet, and so does You, Settings, "App colour" (`openHue`); the app recolours as a swatch is tapped. It survives a progress reset, as the other settings do. Events `color_opened`, `color_set`; person property `app_color`.

Tests: `stage10.mjs` is at 99 checks; 673 across the 17 files. The first build of the colour sheet could not be closed with Done (the page itself carries `data-hue`, and the sheet's handler matched it); caught on the public check, fixed, and covered by a check.

Version 0.13.0 (2026-12-08, from Everett's notes after his own first run and what users told him; he asked for a critique first and these are the points as agreed).

- Setup says what things mean. The first screen thanks the visitor and explains the name: "Rung is a ladder of 20 workouts. Each workout is one rung, a little harder than the last." The character is a "workout partner" on every screen a person reads (the code still says climber). The goal step asks "What's your goal?". The result names the first test for what it is ("Workout 5 is a short test: how many knee push-ups you can do"), and "check" reads "a short test" on Today and the ladder rows.
- The reward is led by the day count, not XP. XP means nothing on day one, so it moved into one quiet line of numbers that comes in last (`workLine`, `#rstats`: XP, reps, seconds, minutes, rounds). The streak goal is the centre of the screen: a ringed panel, "Pick your streak goal", with 7 days marked (`aimBlock`, `.aims`, `.rec`). The note is one line: tomorrow's workout and its minutes, with "Thanks for starting." on the very first one. The button says "Done".
- After a workout the app opens Today, not the ladder (`closeSession`). With today done, Today is about tomorrow: the title reads "Tomorrow: Hips and balance", the line under it is empty, and "done" is said once, as a green tick on today in the week row that stamps in (`.week i.done`). With the dials in view the old line is kept.
- The Today card shows how close the stage's goal is ("Learn the five basic shapes. 1 of 5 done." with a bar) in place of "Rung 5 is your next check". A target the climber sets (say 20 push-ups), measured by the tests, is the fuller answer and is not built.
- Sweat is its own part of a figure (`W`, last in the drawing order; `sweatMarkup`, `SWEAT_AT`, `headDeg`, `dropAt`). Each drop starts at a place on the skin, which turns with the head, and is turned back upright, so it falls toward the floor in a plank as in a squat. The small face in the top bar keeps its own drops, moved from the hair to the temples.
- Five tabs, Today in the middle as a diamond (the shape of the test marks on the ladder): Ladder, League, Today, Stats, You.
- All-time stats (`totals` in saved progress: move id to [reps, seconds, sets]; `since` is the first day counted). Every move done adds to its tally when a workout is logged, tests included. The Stats page shows workouts, reps counted, minutes and best streak, then every move, biggest first; a box to find a move shows once there are more than eight (`renderStats`, `statsList`, `STQ`). Workouts from before this version are in the totals on top but not in the list, and the page says from which day moves are counted.

Tests: `stage10.mjs` is at 92 checks; 666 across the 17 files. `sounds.mjs` has one check sitting on its threshold (a chime peak of 0.25 against a floor of 0.25) that failed once and passed on the rerun; nothing in the sounds changed.

Version 0.12.0 (2026-12-08, UX pass 2: Today for a newcomer). The Today page used to open on five controls (two knobs and three tiles) with the Start button under them. Now the dials fold away until a climber has used them (`dialsOpen`: shown when `dials` is true, or when it is not yet set and the climber has turned a dial or has a setting off its rest; `dials` in saved progress is true, false or null). In their place is a card (`paintTodayCard`, `#todayCard`): the climber, alive (the `idle` figure); the goal; the next check and how many rungs away it is, with a bar from the last check to the next; the week, with today ringed until it is done; and the streak against the length being gone for, with what today does to it. One row under it, "Time, intensity, equipment, Adjust" (`#tuneRow`, `setDials`), brings the dials back; "Hide the dials" sits in the caption line under them, so the page with the dials in view is no taller than before. With the card in view the line under the title names the session (the streak is said on the card) and the note under the plan says "Adjust changes it" instead of pointing at a dial. Event `dials_toggled` (`open`, `source`, `sessions`), person property `dials_shown`. The older test suites seed `dials: true` through `lib6.mjs`; `{ dials: false }` asks for the newcomer's page.

Tests: `stage10.mjs` is at 83 checks, `wk6.mjs` at 24; 656 across the 17 files.

Version 0.11.0 (2026-12-08, UX pass 1: the first welcome and the end-of-workout reward). Everett's brief: every element has a purpose, and the app holds the climber to account, shows results and what is coming, and brings them back. Mobbin was asked for as the reference library and is connected, but its searches need a paid plan, so this pass leans on public write-ups instead: Duolingo's own posts on the streak (a number that holds you to account; a 7-day streak is the turning point), the published teardown of its onboarding (a streak target is committed to before sign-up), and fitness-app onboarding guides (say what the user gains on the first screen; the first workout is the onboarding; one clear button).

- The first screen says what Rung gives before it asks for anything: "Welcome to Rung", "Climb one rung a day", one line of proof, then the six climbers (same step as before, no extra screen). On a short phone the line of proof is dropped so the climbers still fit.
- The result of the questions says the goal back, names the first check ("Rung 5 is your first check") and makes the first workout the way in: "Start my first workout, 3 min" (the minutes are the climber's own first plan; the shortest is 3, which is what the welcome line promises) places the climber and starts rung 1 at once (`data-a="first"`, `placement_chosen.straight_to_workout`). "Look around first" does what "Start climbing" did.
- The reward shows results and the future. The rung and the XP sit beside the climber (`.rewtop`), which frees the room for: what the workout came to ("You did 25 reps and 90 seconds on the clock in 2 min.", `workLine`); a streak to go for (`aim` in saved progress, one of `AIMS` 3, 7, 14, 30, 50, 100, 200, 300, 400; with none set, or the last one reached, the next three lengths are offered, and with one set the streak reads "3 day streak of 7" over a bar: `aimBlock`, `aimOf`, `setAim`); and tomorrow's rung in place of "See you tomorrow" ("Tomorrow: rung 4, Legs awake, about 5 min.").
- New event `streak_aim_set` (`days`, `was`, `streak`, `source`), person property `streak_aim`.

Tests: `stage10.mjs` is at 74 checks; 646 across the 17 files.

Version 0.10.0 (Everett's list of 2026-12-08): seven changes.

- The goal: first open asks "What are you climbing toward?" after the climber and before the five questions (`GOALS`: get stronger, lose weight, feel better, build the habit; `goal` in saved progress). It is changed from You, Settings, "Your goal". It is said back when a workout starts and on the "Leave this rung?" sheet, with how many moves and minutes are left (`leftText`).
- One-sided moves: every such move carries `side` (leg, arm or side) with `each` (all reps one side, then the other), `alt` (sides switch each rep) or `sides` (a hold per side). Amounts read "5 reps each leg", "10 reps, alternating", "15 sec a side" everywhere (`amtText`). On the move's screen two pills show "Left leg" and "Right leg" with the side in hand filled (`sidesMarkup`, `sidesAt`), the count says "of 5, left leg", the switch is called by name, and the figure turns over for the second side (`flipPose`: near and far limbs trade places; front-view figures mirror). A move that alternates shows one pill, "Alternate legs". The single-leg glute bridge was listed as alternating; it is now each leg, with its amounts halved so the work is the same.
- Pace on the preview: Slower and Faster with the seconds a rep now sit on the screen before a count starts and on a move's card in "See the moves", and the figure there moves at that pace (`paceClock`, `paceRow`, `setPace`).
- Warm-up and cool-down lengths: `prep: {warm, cool}` in seconds, each one of 0, 30, 60, 120, 180, 300 (`ENDS`, `END_BLOCKS`). A 30-second warm-up is the rung's own first move, exactly as before; longer ones add easy moves after it (`warmBlock`); none removes it. A cool-down is stretches for the muscles just worked (`coolBlock`, seeded by the rung so it is the same each time). Added steps are marked `part: 'warm'` or `'cool'`, sit outside the rounds, do not count as moves in the plan line or toward "enough done", and count toward the minutes on the Time dial. Checks and stretch sessions have neither. A save that says nothing has no cool-down, so every older plan is unchanged; a new climber, and anyone who was already climbing when this shipped, is given the 30-second cool-down once (`prepKnown`). Set from the list of moves or from You, Settings (`openEnds`).
- Encouragement: the climber says short lines in a bubble by the figure (`say`, `CHEER`): at the start, at halfway and near the end of a counted or timed move, in rests, at checkpoints and before the cool-down, with a line about the goal now and then. You, Settings, "Encouragement in a workout" turns it off (`cheer`).
- Highlighted personal bests: a tap on a best in You stars it (`pins`). Starred bests lead the list and get a tile at the top of the page; an untested one says which rung tests it.
- The climbers are redrawn as bodies (`bodyParts`, `cap`, `headMarkup`): limbs that taper from joint to joint, a trunk with chest, waist and hips, shoes that lie flat under a standing leg or stand on their toes, hands that lie flat on the floor, heads about an eighth of the body with a profile, an ear, hair and a face that still shows the moods. The same joints and keyframes drive it, so all 54 figures work unchanged; far-side limbs are a darker shade instead of see-through. Bolt, who was a robot, is now a silver-haired man. Tests that looked inside the old line drawing were repointed.

Added the same evening, from Everett's notes while he watched the build:

- The place in the workout is drawn, not written. The line above a move's name ("Round 1 of 3, move 2 of 4") is now a trail in the same space (`trailMarkup`, `trailKey`, `trailFill`): the parts of the workout in a row (warm-up, each round or the moves, cool-down). A part that is done is a tick, one to come is its round number or a dot, and the part in hand opens into a capsule with its name and a pip a step. Pips done are solid, the pip in hand is wider and fills with the count or the clock, and in a rest the next pip waits with "Next up" at the end of the row. A pip pops once when its move is finished. The words are kept in a hidden line (`.eyebrow.vh`) for screen readers, and the drawing is hidden from them. The checkpoint screen keeps its own row of round pips.
- Feet that point at the floor (`bodyParts`, side view). A foot carrying the body on its toes (plank, push-up, incline, mountain climbers, shoulder taps) keeps its shape and the leg rests on top of it: the ankle rises with the shoe, and the knee by its share, so the leg stays straight. Before, the shoe was pushed up and the leg stayed on the floor under it, which read as lying on the back. A foot that carries nothing (kneeling, lying face down) turns at the ankle toward pointing until it clears the floor.
- The climber on the Ladder page is alive (`buddyStart`, `buddyIdle`, `buddyTap`, `LB`). When the page opens it climbs to the rung in hand from the foot of the ladder, or from the bottom of the page when that is nearer: seen from behind with its hands on the rails (`climb`), then a vault onto the rung (`vault`, played once), then it turns round and dusts its hands off (`dust`). After that it stands easy (`idle`) and every few seconds looks up the ladder, marches a step, waves or stretches. A tap on it (`.lhit`) gets a wave and a line: the next rung and its minutes, the goal, the streak, or that today is done. A figure can be drawn from behind: `back: true` on a front-view figure gives the head its back (`headMarkup(ch, front, rear)`). It stops while a workout is open and on other pages; with reduced motion it stands still as before.

Tests added: `stage10.mjs` (66 checks: the list above, the trail, the feet and the ladder climber). `wk6.mjs` waits longer before it measures the dial readout, which it was reading before the readout had settled.

Earlier that day: `stage10.mjs` first covered 46 checks for the list at the top of this section. The older suites seed `prep: {warm: 30, cool: 0}` through `lib6.mjs` so their plans stay as written; `{ prep: true }` opts a test into the new default.

The exercise standard (version 0.9.0): the coach's pick (every dial at rest) follows the American College of Sports Medicine's guidance for resistance exercise. One set is enough for someone new to it, two to four suit most adults (2 to 3 in the 2026 position stand), and a muscle group wants about 48 hours between sessions. So the rung's moves go round once for Starter and Beginner, twice for Intermediate and three times for Advanced (`COACH_ROUNDS=[1,1,2,3]` by `overallLv`), as a circuit: the written warm-up once, then the written moves at the written amounts each round, with the usual 30-second checkpoint between rounds (`coachTimes`, `coachPass`). Three rounds that would run past 20 minutes are cut to two (`COACH_CAP`), so the longest default is about 21 minutes (top intensity, Advanced, low impact, a legs rung). A workout with two or more rounds done marks the day hard (`hard: {d, f}` in saved progress: the day number and the focus). On that day and the next, the coach's pick for the same muscles is a light day of one round (`lightDay`; full-body counts as every muscle group; a custom focus maps to its area through `FOCUS_AREA`). A time of the climber's own on the Time dial overrides all of it, and checks and stretches are untouched. The Time dial's rest notch, the plan line ("2 rounds of 4 moves, 8 min"), the note under it ("Coach’s pick for Intermediate. Turn Time to change it." or "Light day: one round, to recover from yesterday."), the ladder rows, the check-in result and the level sheet all follow. The post offered on streak days now gives the climber's own average minutes instead of "about four minutes". Not covered yet: the ladder trains one area for four rungs in a row, so light days soften that rather than remove it, and there is no cool-down.

Music (version 0.9.0): Rung plays no music. A button beside Start opens "Music for this workout": a mood matched to the plan (`moodFor`: a stretch is Calm; a check is All out; a light day, intensity 1 to 3 or a core day is Steady; intensity 9 to 11 or 15 minutes and up is All out; anything else is Upbeat), four mood chips to overrule it, and two plain links that open a playlist in that mood in the climber's own Spotify or Apple Music (`MUSIC`). The eight playlists are the services' own editorial lists; each id was opened and checked against its name on 2026-12-08 (Spotify: Yoga & Meditation, Mood Booster, Workout, Beast Mode; Apple Music: Pure Yoga, Vinyasa Chill, Pure Workout, Latest HIITs). Names can change while ids stay (one id remembered as "Motivation Mix" turned out to be "Gym Hits"), so check the table again before relying on a name. The app last used is remembered (`music` in saved progress, kept through a reset) and listed first. Framed, as inside Claude, the links carry no `target` and the viewer opens them outside the page; on its own page they open a new tab. Rung's own notes are Web Audio, which iPhones treat as ambient sound that mixes with a music app instead of stopping it; `primeAudio` also sets `navigator.audioSession.type='ambient'` where that exists. Ambient sound follows the ring/silent switch. Not checked on a phone from here: that a tap opens the music app itself, and that the notes are heard over music on an iPhone and on Android. An idea for later: Apple's Performance Partners programme pays a one-time commission on new Apple Music memberships from tagged links (`at=` token plus `app=music`); it accepts a limited number of partners.

Sounds (version 0.7.1): every sound is a struck note or a tick from one of three sets (`KITS`: Marimba, Chime, Blocks; `kit` in saved progress, with `sound` for on and off). Nothing is a recording: a note is a few sine partials that die away at their own rates plus a few milliseconds of filtered noise for the strike, sent through a short room. All notes come from the key of A, so a count-in (C#, C#, C#, A), a run of reps (E) and a finish (E, A, C#) make a small tune, and a dial plays a scale as it turns (`noteAt`). The app's sounds are named (`sfx`: count, go, rep, turn, switch, done, reward, tick, stop). There is no compressor on the output: measured, a browser's compressor cuts the first 30 ms of a struck note to a third, so levels are set to stay under 0.8 of full scale and a soft clip catches anything beyond. `RungCore.renderSfx` draws a sound into a buffer so a test can measure it (`sounds.mjs`, `soundlab.mjs`, `wetdry.mjs`, `wksound.mjs`), and `RungCore.sfxLog()` lists what was played. "Sounds" on the You tab opens the sheet that picks a set and plays its sample.

The readout above the finger (version 0.5.2): a finger on a knob hides the number in its middle, so from the moment a knob is touched until about a second after it is let go, a capsule above it (`#hud`) carries the dial's stops on a tape, with the stop it is on under a lens straight above the knob. It follows every notch, marks the coach's stop on the Time dial, serves the Plus dials in their sheets and the feel dial too, never takes a touch and is hidden from screen readers (the knob already speaks its value). The minus and plus buttons do not call it up, since the number is in plain sight then.

The Time dial (version 0.5.1): it rests on the notch nearest the rung as written (3 min for a workout of up to 4 minutes, 5 min for one of 5 to 7) and on that notch it reads the workout's real minutes, so the dial and the plan line under it always agree. While it rests there the workout is the coach's pick; any other notch builds a mix of that length. In saved progress `tune.mins` is `0` while the dial follows the coach and the chosen minutes otherwise. Saves from before 0.5.1 (state `v: 1`) rested on 5, so a saved 5 is read as `0`. The same `0` is what `minutes_setting` and the time dial's `dial_set` values report.

Vibration on the dials: Android browsers are asked through `navigator.vibrate`. iPhone browsers have no vibration call, so each tap target on a dial has an unseen `<input type="checkbox" switch>` under a `<label>`; iOS gives its own small tick when a finger taps that label. Twisting cannot tick on an iPhone. The setting is "Vibration on the dials" in the You tab (`haptics` in saved progress).

Tests added with 0.9.0: `standard.mjs` (rounds by level, the 20-minute cap, light days, the truthful post), `music.mjs` (moods, the playlist table, the sheet, the links, framed and unframed), `wk9.mjs` (both in WebKit), and a 0.9.0 section in `track7.mjs` (the new events). Tests live in `/home/claude/rungtest`: `test6a.mjs` (behaviour, artifact build), `timefix.mjs` (the Time dial's rest notch and old saves), `hud.mjs` (the readout above a held knob), `levels.mjs`, `levels2.mjs` and `extras.mjs` (levels, the check-in, the move card, body parts), `buddy.mjs` (climbers), `follow.mjs` (counting, pause, pace), `test6b.mjs` and `track7.mjs` (analytics, web build, need `RUNG_PROXY=1`), `wk6.mjs` (WebKit at iPhone size, a whole rung with the app counting), `sizes.mjs` and `words.mjs` (screen fit) and `audit6.mjs` (screenshots of every screen). The suites written before 0.7.0 run with counting set to "Count it myself" (the helper `open()` seeds `follow: false` unless asked for `{ follow: true }`); `follow.mjs`, `track7.mjs` and `wk6.mjs` run the default.

## Build

```
npm run build            # dist/index.html: the web test build, with usage analytics when PostHog is configured
npm run build:artifact   # dist-artifact/index.html: the Claude artifact build, usage analytics always off
```

There are no dependencies. The build only fills three settings into the page.

## Settings

Copy `.env.example` to `.env`. Both keys are optional: without them the build succeeds and the app runs with analytics off.

| Key | What it is |
| --- | --- |
| `POSTHOG_PROJECT_TOKEN` | The PostHog project token (starts with `phc_`). It is a public client token. |
| `POSTHOG_HOST` | The PostHog ingestion host, for example `https://us.i.posthog.com`. |

## Usage analytics

PostHog loads only after a tester taps Start on the welcome sheet, which says what is recorded. A tester who declines is never sent to PostHog, and "Share my activity" in the You tab turns it on or off later. Each tester gets a random id kept on their device; a first name, if they give one, is stored as a person property only. Opening the link once with `?internal=1` marks that device as the team's own, and visits from localhost are marked the same way by PostHog.

Events (all snake_case, object then past-tense verb):

| Event | When |
| --- | --- |
| `tester_joined` | A tester agrees to share activity |
| `app_opened` | The app loads, or is returned to after 30 minutes away |
| `checkin_opened`, `placement_chosen` | The check-in is opened; it is finished or skipped (`level`, the five answers, the four levels, `character`) |
| `levels_opened`, `level_changed`, `low_impact_set` | The level sheet is opened; an area's level changes (`source` is `checkin`, `manual`, `check` or `too_easy`); low impact is switched |
| `characters_opened`, `character_chosen` | The climbers sheet is opened (`source` is `top_bar` or `you`); a climber is picked (`character`, `was`, `source`, `first_time`) |
| `counting_set`, `pace_changed`, `workout_paused` | Who counts reps changes (`mode` is `app` or `self`); Slower or Faster is tapped (`pace`, `seconds_per_rep`); a session is held (`reason` is `button`, `leave_sheet` or `app_hidden`) |
| `move_previewed` | A move in "See the moves" is tapped |
| `round_completed` | A round of a circuit ends (`round`, `rounds`, `moves_done_in_round`, `seconds`). `workout_started` and the other workout events carry `rounds`, `moves_per_round` and `mix` (`coach`, `coach_rounds`, `custom`); `workout_completed` carries `rounds_done`, `ended_early` and `ended_from` (`checkpoint` or `leave_sheet`) |
| `music_opened`, `music_mood_picked`, `music_link_opened` | The music sheet is opened (`mood`, `reason`, `rounds`, `planned_minutes`, `light_day`, `saved_service`); another mood is chosen (`mood`, `coach_mood`); a playlist link is tapped (`service` is `spotify` or `apple`, `mood`, `coach_mood`, `matched`, `playlist`). Workout events also carry `light_day` |
| `climber_tapped` | A tap on the climber on the Ladder page (`rung`, `line`: what it said) |
| `goal_opened`, `goal_chosen`, `ends_opened`, `ends_set`, `encouragement_set`, `best_highlighted` | The goal sheet and a goal picked (`goal`, `was`, `source`); the warm-up and cool-down sheet and a length set (`part`, `seconds`, `was`); encouragement switched; a personal best starred or unstarred (`best`, `on`, `tested`). Workout events also carry `goal`, `warmup_seconds`, `cooldown_seconds`; `pace_changed` carries `where` (`count`, `before_count`, `move_card`) |
| `sounds_opened`, `sound_set_chosen` | The Sounds sheet is opened; a set or Off is picked (`sound_set`, `was`) |
| `tune_opened`, `dial_set` | A Plus dial's sheet is opened (`source` is `tile_focus`, `tile_gear` or `tile_style`), a dial settles on a new value |
| `moves_viewed`, `mix_shuffled`, `mix_reset` | The list of moves is opened, the moves are shuffled, the dials are put back to the coach's pick |
| `workout_started`, `move_finished`, `workout_completed` | A workout starts (`source` is `start_button`, `moves`, `ladder` or `repeat`), each move is done or skipped, the workout is logged |
| `workout_abandoned` | A workout is left early (`left_early`), cut off by closing the app (`app_closed`), or not logged because too few moves were done (`too_few_moves`) |
| `streak_saved`, `streak_lost`, `streak_repair_offered`, `streak_repaired`, `streak_repair_declined` | Streak changes and the repair offer |
| `plans_viewed`, `plus_interest_answered`, `coach_interest_changed`, `ladder_voted` | The plans sheet and its three questions |
| `tab_viewed`, `share_copied`, `progress_reset` | Navigation, copied posts or numbers, a reset |

Person properties follow progress: `rungs_climbed`, `current_streak`, `best_streak`, `workouts_total`, `xp_total`, `intensity_level`, `minutes_setting`, `focus_setting`, `equipment`, `style_setting`, `plus_interest`, `wants_coach`, `ladder_vote`, `starting_level`, `level`, `level_push`, `level_legs`, `level_core`, `level_cardio`, `low_impact`, `checkin_done`, `character`, `counting`, `pace`, `sound_set`, `music_service`, `goal`, `encouragement`, `warmup_seconds`, `cooldown_seconds`, `highlighted_bests`. `workout_started` and the other workout events carry `counting`, and `move_finished` carries `counted_by` (`app`, `self`, or null for a timed move).

Unhandled errors are captured by PostHog's exception autocapture, and storage failures are reported from their catch blocks.

## 0.17.0 (2026-12-09)

Everett's feedback of 08:39 to 09:32, built as one release.

- **Setup.** The welcome is an introduction only ("Welcome, and thanks for using Rung", "Your streak starts today", the partners). Answer tiles are centered and move: counts tick up dot by dot, a stopwatch fills, a week lights, the goal signs animate (a weight lifts, a jumping jack, a heart that beats, a calendar that checks off days). Goals are "Get stronger", "Get in shape", "Feel better", "Build a habit". The result page is "Here's where you are right now" with a "Test it" chip for push, legs and core: a test runs at once, comes back to the page, and its first result is kept as the baseline (`S.base`). Then "How long do you want to work out?" with 3, 5, 10, 15, 20 and 30 minutes (each showing its XP), what is coming from today, "Later" and "I have my own plan". `S.setup===1` marks a setup that still has to finish; it resumes on the result page.
- **Rest.** Between moves the screen shows REST drawn by the logo's rules (boxy line letters in touching cells, one logo color each) opening out of a quick box, the seconds, a bar and one "Skip" button. No figure, no next-move name (kept for screen readers), no Pause. A stretch session keeps its change-over screen. "Finish here" stays at round checkpoints.
- **Want more?** On the rest before the cool-down (or with the last question when there is no cool-down). It asks the body part and 5, 10 or 15 minutes, adds that block before the cool-down, logs it as "too easy" (`want_more_chosen`; the intensity goes up two notches at the end and the last question is skipped) and the extra minutes earn XP.
- **Body parts.** Legs come three ways: All legs (`legs`), Front legs (`quads`, new) and Back legs (`glutes`, renamed). The Body part dial has twelve stops.
- **Top bar.** Every chip opens something: the streak chip opens the streak world (a flame in the logo's four colors, the week, the next mark, what is at stake today, streak saves), the XP chip says what XP is (ten a minute, double on a bonus rung, half for practice, it ranks the league), the head goes to the You page.
- **Today.** The tile is a gym: the partner does one exercise picked by chance from all 67 each time Today opens (a tap picks another), standing on the tile's bottom border or hanging from its top border. The rung words and the second rung bar are gone from the tile; gift colors are outlines on the top rung bar. Adjust, Moves and Playlist sit in one row above "Start workout" under "Next workout". Start workout gives a rapid run of pulses (Android vibration; on iPhone a hidden switch is flipped, which only recent iOS answers).
- **Also.** Bolt is a robot again. American spelling throughout. Stats shows the baseline beside each best.
- Tests: 738 checks across the 17 suites. With Adjust open, small phones scroll the dials a little (46 points at 393x659, 62 at 375x548).

## 0.18.0 (2026-12-09)

Everett's feedback of 10:20.

- **Today's tile is the next workout.** The partner goes through that workout's own moves in turn, each named with its amount (pips show which). A tap no longer changes anything: it hurries the partner for a few seconds. `window.__rungGym(id)` shows one move for tests; `null` clears it.
- **Adjust, Moves and Playlist are tabs.** Moves and Playlist open in the tile's place (the sheet sits over the tile and the week, or over the dials when those are open; the page under it stays live) and the same tab closes it. Opened from anywhere else they are ordinary sheets. `tabPanel`, `panelOpen`, `.scrim.panel`.
- **Headline.** The written rung names ("First shapes") are gone: the title is the work ("Full body day", "Bonus rung") and the line under it is about the streak.
- **Rest.** A couple of seconds in, the next move eases into view under the count (figure, name, amount). On the rest before the cool-down a line of praise leads, picked from six.
- **Logo.** The horizontal mark keeps its gray rungs (R, U, G); REST's R has one too.
- **Summit looks.** A second page in the color sheet: Chrome at rung 100, Rung at 150, Platinum at 200, Aurora at 300. A look sets `--accent` to a solid and `--accent-bg` to a gradient that main buttons wear.
- Tests: 746 checks across the 17 suites.

## 0.18.1 (2026-12-09)

Everett's feedback of 10:51 to 11:06.

- **Tabs v2.** The page no longer moves when a tab opens. The tile keeps its box (class `under` instead of `hidden`, because the app hides `[hidden]` with `!important`); the dials are positioned over the tile and the week (`fitConsole`), exactly where Moves and Playlist open; the note under the plan line keeps its line; panels fade in and close without the sheet's slide.
- **No line under the headline.**
- **Push and pull.** `push` and `pull` are body parts (dial has fourteen stops; "Want more?" offers them) and rung 8 is the ladder's pull day (superman, bird dog, bridge), which also puts one pull day in every later lap of ten.
- **Day names are singular.** `dayName`: Leg day, Arm day, Shoulder day, Ab day, Hip and core day.
- **Start workout tick.** The button carries the same switch label the dials use (`hx()`), which an iPhone answers with its own tick when tapped. Android still gets the vibration pattern. Not confirmed on a device.
- Tests: 746 checks across the 17 suites.

## 0.19.0 (2026-12-09)

Everett's feedback of 11:48.

- **Branded cards.** `showCards` puts a word in the logo's lettering (`GLYPH`, `brandWord`) over the workout for about 1.3 s: "LET'S BEGIN" at the start, "WARM UP" when there is a warm-up, "COOL DOWN" at the first cool-down step, "DONE" at the end. A card never blocks: `pointer-events:none`, and the clocks under it are not held.
- **The program.** `S.mode` is `program` (default) or `custom`; a save from before that has used the dials is custom. Setup: the length question is the program's usual length (`S.program.mins`), and the last page is "Your program" (goal, level, usual length, first days) with "Start day 1". Today on the program shows one control, today's length (`S.today={d,mins}`, that day only, read in `tuneOf`), and "Customize", which shows Adjust, Moves and Playlist; "Back to my program" restores the program's settings.
- **Goal.** It now sets the rests (`restFor`: 8 s to get in shape, 15 s to feel better, 10 s otherwise). It does not yet choose the moves.
- Tests: 754 checks across the 17 suites. Seeded test saves are custom unless a test asks for `{ program: true }`.

## 0.20.0 (2026-12-09)

Built from Everett's 20:06 request: his wife's leg workout, in the app, as "Addy's favorite". Source: Caroline Girvan, "QUIVERING QUADS & CALVES Workout - Leg Day | EPIC III Day 11" (youtu.be/pNqJ3ZAU178). Timings come from the video's own description: 50 seconds, straight into 50 more, 20 seconds of rest, every pair twice, then a 30/30/30 finisher.

- **Favorites.** A new section on the You page (first screen, under the four stats). One card for now: Addy's favorite, "Leg day, 40 min", with a figure doing its first move and a count of finishes. `ROUTINES` holds the data; `routinePlan(rt, state)` builds the steps.
- **Its sheet.** The figure goes through the workout a move at a time and the list marks the pair it is on. What to have at hand (2 dumbbells, a chair, a wall, a block or thick book), then Start (visible without scrolling, also on a 320 x 568 phone), then how it runs (50 / 50 / 20, x2), the nine pairs and the finisher, and the credit: "By Caroline Girvan. EPIC III, Day 11. Watch her video", linked.
- **The session.** One tap starts it, whatever the counting setting. The first move of a pair shows "Then, no rest" and the move that follows; when it ends the second starts after the three-second count, with no rest screen. A rest of 17 seconds follows the pair, so with the count-in it is 20. One-leg pairs take the left leg in set one and the right in set two; the pills under the name say what is held and which leg is in front, and the figure turns over. The trail shows Pair 1 to 9 and Finisher as parts.
- **What it counts for.** The day, the streak and XP in full (ten a planned minute: 400). It never moves a rung. Past halfway it can be finished early from the leave sheet for part of the XP. It sets the hard-day mark for legs, so the next program leg day is light.
- **New moves and figures** (20 moves, 19 figures, not in any mix): heel-elevated squat with two dumbbells, with one, a rep and a half, half reps, pulses, paused, paused half reps; static lunge with and without dumbbells; forward lunge; calf raise and pulses; wall sit with calf raises and with heels held up; staggered squat to squat and staggered squat; Bulgarian lunge with one dumbbell, paused, and pulsed. Poses are worked out in `tools/figs54.py` so limb lengths stay true.
- **Figure engine.** A pose can carry `tp`: heels free to rise, the ball of the foot staying on the floor (calf raises, heels on a block). Gear `db1` draws one dumbbell.
- **Read into her list where it does not say.** "Bodyweight w/ pause at bottom, then pulses" (pair 9) is built as a Bulgarian lunge, because it follows the Bulgarian pair. Moves whose weight the list does not give (calf raises, wall sit, paused squat, the static lunge after the Bulgarian) show no weight. Half reps are the bottom half. Left goes first.
- **Not tested on a real phone:** the sounds and vibration at the switch between the two moves of a pair, and how the video link opens from inside Claude's frame (it uses the same plain link as the playlist links).
- Tests: 776 checks across 17 suites (22 new in stage10). One real bug found by the suite and fixed before release: leaving a favorite with too little done read the session after it had closed.

## 0.21.0 (2026-12-09, late)

Built from Everett's 21:28 report ("I put it on advanced and the workout wasn't advanced") and the workout-builder research that followed, plus his 23:30 ask that people not lose progress.

- **Level sets effort (Intermediate and Advanced).** Every bodyweight strength move has a working amount for the person (`S.work`): reps or seconds per set, leaving a rep or two. It starts from tested bests (`WORK_REL`: push-ups in a row, longest plank or wall sit) or from the level (`WORK0`), and is replaced by what the person does. `effortAmt()` gives today's amount (intensity dial turns it; "feel better" and "build a habit" ease it by 15 percent). Starter and Beginner are unchanged. Weighted moves are unchanged.
- **Max sets.** `markMax()` makes the last set of up to three moves a max set ("All you have": the count runs up until Done; a hold runs until Stop). Moves never measured go first; after that Advanced keeps up to three a workout and Intermediate one. None on a light day, for the two gentle goals, or on one-side-at-a-time moves; one when the workout is under six minutes. A max set cannot be paused. Left alone it ends at a far cap and teaches nothing.
- **Learning** (`learnWork()`): first max set on a move sets the working amount at three quarters of the result; later, two or more past it adds one (5 seconds for holds), short of it takes one off, half as much again resets it. "Stop here" during a count keeps the reps done and takes one off next time. Best max sets are kept in `S.top`; the reward shows them as chips with the gain.
- **On screen:** "Leave 2 in the tank" (Intermediate) or "Leave 1 in the tank" (Advanced) under the move's name; rest says "Max set" for what is next.
- **Fit to the minute:** working amounts may move 10 percent to land the minutes, then 20, and only give way further when a short workout has long ends. 2,672 timed plans at Intermediate and Advanced all land within a minute.
- **Backup code.** You, Settings, "Back up or move my progress": copy a code that holds everything; paste one to restore (asks twice). The page also asks the browser to keep its storage (`navigator.storage.persist()`).
- **Not done yet:** harder moves above feet-up and pike push-ups, Bulgarian split squats and hollow holds; a step up the ladder when working reps reach 20; weekly hard-set budgets; effort for weighted moves. Not tested on a real phone: the feel of a max set counted aloud by the app, and copying the backup code on iPhone.
- Tests: 799 checks across 17 suites (23 new). Test helpers learned to end max sets; the "rung as written" rule test now expects working amounts from Intermediate up.

## 0.22.0 (2026-12-10): design rules, pass 1

Everett saved the `rung-design-rules` skill and asked for it to guard every build. This release audits every screen against it and fixes what a
visitor would notice, without changing the look.

- **The rules are tests now.** `rungtest/design.mjs` (suite 18, 27 checks) walks 182 stops in light and dark and fails a build that breaks a rule:
  tap targets under 44, a tappable thing with no pressed state, weak contrast, text under 13px, a third typeface, emoji, ease-in, animated
  width/height/left, gradients on ordinary screens, a timer that changes width, reduced motion, old saves (0.20.0 and 0.21.0 fixtures), a clock jump.
  Four counts are ratchets (colors, corner sizes, durations and curves typed in by hand): they may only go down. `daudit.mjs` is the tour.
- **Fonts live in the file.** `fonts/` holds Barlow 500/600/700 and Big Shoulders Display 700/900 cut down to the characters in use
  (`tools/fonts56.py`); `build.mjs` puts them in the page at `/*%FONTS%*/`. Barlow 400 is gone (500 does its job). No request leaves the page.
- **Digits hold their width.** Big Shoulders Display has no fixed-width figures (its 1 is half as wide as the rest), so the timer shifted every
  time a 1 came or went. The numerals file now carries a real `tnum` feature. Only the timer/counter and the self-count stepper ask for it;
  numbers that sit still keep the font's own spacing.
- **Tap targets** reach 44 by growing the hit area (`--hit`), not the shape. The chip row clips with `clip-path:inset(-6px)` so the growth survives.
- **Pressed states** everywhere: a zero-specificity rule scales any button with `scale` (never fights `transform`); rows, links and the nav have their own.
- **Text** is never under 13px. League zone labels are quiet text with a line-drawn chevron (no ▲▼ glyphs, no red for dropping).
- **Color:** the XP number, the rest meter and the streak bar lost their logo gradients (logo colors are for the logo, brand words and earned looks).
- **Motion:** no ease-in on interface; the setup runner moves with `translate`, the ladder's bright part is revealed with `clip-path`, bars grow with `scaleX`.
- Still breaking a rule (ratchets): 50 colors typed into rules, 28 corner sizes, 40 durations, 10 curves. Reduced motion still switches motion
  off entirely instead of keeping short fades. Safe-area padding and `viewport-fit=cover` wait for the own-address build.
- 18 suites, 826 checks. Source backup: `backup/index.v20-0.22.0-2026-12-10.html`. Live version `1796893210-9f9b`.

## 0.23.0 (2026-12-10): the kept-plan streak

From the psychology research (recommendation 1, plus the XP cap from 9). The streak now counts days the plan was kept.

- **The plan** is workout days a week (`S.days`, 2 to 7; unset follows the goal: 4 for stronger or in shape, 3 for feel better or habit). The
  streak sheet has the stepper.
- **Rest days keep the streak**: up to 7 minus the plan in a Monday-to-Sunday week are kept by themselves and add to the streak (`S.rest`,
  `restLeft`). The week row shows them in gray. The streak chip is "at risk" (yellow) only when no rest day is left.
- **Streak saves**: two to start, one more for each perfect week (every planned day done), three at most. A streak that cannot be held ends
  without spending them.
- **The comeback** replaces paid repair: a streak that ended comes back whole when a workout of 5 minutes or more is finished that day or the
  next. `openRepair` is the comeback sheet; `forceMins` makes the comeback 5 minutes in every mode. No "Plus" wording is left on it.
- **Pause** for sickness, injury or travel (3, 7, 14 or 30 days): the streak neither grows nor breaks; a workout or "Resume" ends it.
- **XP** from one day stops at 600 (`XP_DAY_CAP`).
- The toast no longer takes taps meant for the top bar.
- Rules in `settle`, `complete`, `planDays`, `restLeft`, `paused`, `pauseStreak` (all on RungCore). Suite 19: `rungtest/kept.mjs`, 23 checks.
  The older suites seed `days:7` (a workout every day is still a plan a person can choose).
- Not done from the research: a 2-minute recovery rung, the weeks-in-a-row headline for advanced people, XP for kept plans and bests instead
  of minutes, real leagues. 19 suites, 849 checks. Live version `1796895193-8bf1`.

## 0.24.0 (2026-12-10): step-ups

From the workout research (`rung-workout-builder`, sections 5 and 7).

- **Step-ups.** When a max set takes a move's working amount to the top of its range (20 reps, 90 seconds), the next step of its ladder
  takes its place for that person (`LADDER`, `S.up`, applied in `variantOf`, at most two steps past the written move, only while the area is
  Intermediate or above). The reward says "Next step: <move>".
- **Three steps above the old ceiling**, each its base move lowered over three seconds: `declineslow`, `pikeslow`, `bulgslow`. They reuse the
  base figure at a slower pace, so the app's count slows too. They are not in the mix (`STEP_GRP`): reached by stepping up, never dealt at random.
- Suite 20: `rungtest/steps.mjs`, 12 checks. 20 suites, 861 checks. Live version `1796896498-1271`, checked with `pubcheck24.mjs` (10 of 10).
- Not done from the research: moves that need new drawings (archer and pseudo-planche push-ups, shrimp and pistol squats, long-lever plank,
  side plank), weekly hard-set budgets, the one-tap setup with a push-up count, "anything to avoid?", the 30-day program and check-in.

## 0.25.0 (2026-12-10): what an advanced user asked for

Feedback Everett passed on from an advanced user on the morning of Dec 10, in three messages.

- **Back in a workout.** `goBack()`, `canBack()`, `skipRow()`. A "Back" link sits beside Skip on a move that is going and on every rest.
  In a move that has run five seconds or more (`BACK_RESTART_MS`) it starts that move again; in its first seconds, or from rest, it goes to
  the move before. A move done twice is counted once: the steps gone back over are un-marked and their XP taken back first.
- **Rest hands the screen over.** Rest opens on REST and the seconds, large. After `REST_WORD_MS` (2.2 s; at once on a rest of five seconds
  or less) the word leaves and the next move takes the screen: its figure at full size, its name, its amount, the seconds still counting
  (`restNext`, `.resttake.nx`).
- **Music is its own screen.** `#musicBtn` opens it full screen, not as a tab over the tile. The instruction line is gone. The partner
  moves to the mood in the middle (`MOOD_FIG`), so the screen has no dead space.
- **The push.** In `pcPaint`: the last three reps of a set of six or more read "3 to go", "2 to go", "last one", and the bar turns hi-vis
  (`#sBody.last`); a timed move turns its bar hi-vis for its last five seconds. In a max set the label names the mark to beat once the working
  amount is behind: "past your set. Best is B", then "new best. Rio goes to T" (T is the best plus a fifth, at least two; holds use seconds),
  then "past Rio". The number sits on a yellow block from the moment the best falls, and the partner says so once.
  Why these: people work harder close to a goal (goal gradient; shown in reward programs, not in sets of push-ups); a partner who is a
  little more capable lengthens a hold (Köhler effect, Feltz and others, plank studies with virtual partners); frequent encouragement
  raised effort in a treadmill test (Andreacci 2002). The partner's mark is feedback, not cheering: in those partner studies encouragement
  did not add to the effect.
- **Pause everywhere.** Every rest has a "Pause" link. A tap anywhere on the workout that lands on no control holds it, and the next tap
  lets it go (`sessionTap`, guard `TAP_GUARD_MS` 350 ms against a double tap). A held screen shows a pill, "Tap anywhere to resume"
  (`#sPz`, never takes a tap). A held rest dims the word and the figure, never the seconds. A max set and a check are still never held.
- Not built: "lateral moves need to be forward facing". Everett's note is that the characters need a brand-aligned facelift first. That
  changes the look of every screen, so it goes to him as a mock beside the current figure before any build.
- Tests: `rungtest/feedback.mjs` (27 checks). Older suites updated where the user asked for the old behavior to change: action lists now
  carry Back, rests carry Pause, "7 of 8" reads "2 to go", music is a screen and not a tab, a max set is known by its Done button.
  21 suites. Not checked on a real iPhone: Back, tap to pause (a sweaty or resting hand may set it off), the rest hand-off timing, the
  push labels at a glance mid-set.
- Live version `1796925317-eb35` (sha256 9590a7bc…), published 2026-12-10 about 9:55 AM Pacific. 21 suites, 889 checks, all passing on that
  file (`sounds.mjs` failed one level check once inside the parallel run and passed alone three times: `chime.count` sits on its 0.25 floor,
  untouched by this release). Public link checked signed out with `pubcheck25.mjs`, 9 of 9.

## 0.25.1 (2026-12-10): Everett's second round on the same feedback

Everett tried 0.25.0 and sent four changes at 10:27.

- **Music in front of every workout.** On the program, Today keeps the options row with the playlist alone in it, as one line above Start
  workout (`.nw-opts.solo`; Adjust and Moves stay under Customize). The first screen of any workout, a favorite included, has a "Music"
  link beside Skip (`musicFirst()`, `skipRow`, `openMusic('workout')`), which opens the music screen over the workout and fits its mood to
  that workout. Once a move is going the link is gone.
- **Rest shows REST for five seconds.** `REST_WORD_MS=5000`. On a short rest the next move always gets the last three seconds
  (`REST_NEXT_MIN_MS=3000`, `restWordMs`). The hand-over now runs on the rest's own clock (in `countdown`'s progress), so a held rest holds
  the word too.
- **No Pause or Resume button.** `paintActions` paints the same controls held or running. A tap on the screen holds and resumes
  (`sessionTap`, reason `tap` on `workout_paused`). Held, the screen shows one hi-vis pill with a play mark, "Tap anywhere to resume".
  Because nothing on screen says a tap pauses, the first move of a workout shows "Tap the screen to pause" for 3.2 s (`tapHint`,
  `TAP_HINT_MS`), for the first five workouts or until the person has held a workout by tap once (`S.taps`, `S.tapHints`).
  A max set and a check are still never held. Leaving the app still holds the workout.
- **"Staggered squat to squat" from the front.** The move the user meant: one leg back, then out to the side. From the side the step out
  could not be seen. `FIGS.stagsq` is `front:true` now, with poses worked out from the old side-view joints seen from the front and a little
  above (a joint nearer the viewer sits lower, 0.3 of its depth). `mid:50` gives `flipPose` a fixed line to mirror on, so the planted foot
  stays put for the other leg. The cue says "step that foot out level". No other lateral move in the library was drawn from the side.
- Tests: `feedback.mjs` is 39 checks. `lib6.mjs` has `tapScreen`. Suites updated where the old behavior was asked to change: follow, rounds,
  stage10 (also its limb-length rule: a front view may draw a limb short, never long), track7, test6b, wk6, and the design tour, which now
  collects a held move and a held rest. Copies of the old suites are `*.pre61.mjs`.
- Not checked on a real iPhone: tap to pause with a resting or sweaty hand, whether five seconds of REST feels right, the Music link
  opening Spotify or Apple Music from inside a workout and coming back.
- Live version `1796930063-1586` (sha256 3c5cdc7f…), published 2026-12-10 about 11:15 AM Pacific. 21 suites, 901 checks, all passing on
  that file in one run. Public link checked signed out with `pubcheck251.mjs`, 11 of 11.

## 0.25.2 (2026-12-10, evening): pop-ups pull away, more goals, timekeepers

Everett at 17:36, with the XP sheet's grab bar circled: "I should be able to slide this down. Any pop up should slide down and away."
At 17:43, on the setup's length screen: more than one goal, a few more goals; no XP there ("They don't know what it is"); the times in a
timekeeper shape; "Everything must be intentional."

- **Pull down and away.** `wirePull`, `pullStart`, `pullMove`, `pullEnd`. A pull starts anywhere on a sheet while nothing under the finger
  has scrolled (and the finger is not on a control that takes its own drags: `touch-action:none`, inputs). The sheet follows the finger.
  Let go past 90 px (or 30% of a small sheet), or with a flick (0.5 px/ms after 24 px), and it closes from where it is; short of that it
  settles back. Touch uses a non-passive `touchmove` so an iPhone lets the page take the drag; a mouse works too, and the click a mouse
  leaves behind is swallowed. Panels on Today are tabs, not sheets, and are left alone.
- **Every pop-up leaves the same way.** `closeSheet`'s leaving copy now slides off the bottom at full strength (`sheetout`, 0.3 s, to 115%
  so the quick part of the curve is the part on screen) while only the backdrop fades (`.scrim.out::before`). It keeps the sheet's kind, so
  a full-screen pop-up leaves as a full screen, and starts from where a pull left it (`--pull`). Before, a sheet faded out in place.
- **Setup and the first-open question are not pulled** (`NO_PULL`): losing setup to a stray drag costs a first workout. So their grab bars
  are gone: nothing is shown that does nothing. They still leave by sliding down when Later, Skip or the last step closes them.
- **More reasons, any number of them.** `GOALS` has eight: the first four plus Lose weight, Stress less, Stay healthy, Get back into it.
  Each names the kind of workout it makes (its fifth entry, one of the first four). `S.goals` is the picks in order; `S.goal` stays what
  the engine reads, the kind of the first pick. What more than one changes today, and nothing else: the usual days a week follow the
  gentlest reason picked (`planDays`), and the partner names the reasons in turn, one a workout (`goalNow`: the start bubble, the Leave
  sheet, the You lines). Setup's step is "What brings you here?" with eight tiles, a "Main" tag on the first pick and Next (a quiet line,
  "Pick one to go on", until there is a pick). The same list is the sheet on You; a pick there no longer closes it, Done does.
  A save from before has its one goal as the only pick.
- **The length step.** Six stopwatches (`ringPic(f,true,m,'min')`): crown, minutes inside, sweep as a share of a 30-minute face. No caption,
  no XP in sight or in a label.
- Tests: new suites `pull.mjs` (20) and `goals.mjs` (26). `lib6.mjs` `checkin` taps Next after the goal. 23 suites.
- Not checked on a real iPhone: the pull itself (whether Safari hands the drag to the page inside Claude's frame, and how it feels), and a
  pull on a sheet that scrolls.
- Live version `1796956797-38f4` (sha256 f03e209d…), published 2026-12-10 about 6:40 PM Pacific. 23 suites, 947 checks, all passing on that
  file in one run. Public link checked signed out with `pubcheck252.mjs`, 8 of 8 (its pull uses touch events made inside the page).

## 0.25.3 (2026-12-10, night): the all-out set says what it is, the button that ends it beats, the jumping jack swings

Feedback from a user that Everett passed on at 20:30, with a screenshot of a squat max set ("8 all you have") and a recording of the
jumping jack. "It counts up and doesn't tell me what amt of reps i have." The user did not understand that this was a burnout set, or that
Done had to be pressed. Everett: burnout sets are uncommon and need extra flair; discover what to put there instead of the normal bit; the
button needs to animate or flash. On the jumping jack: "the arms aren't scissors like the feet they are swinging up and down vs sideways to
above head", and Everett: "It's like the head is reversed."

- **Its name.** The max set is "All out" on screen everywhere (`amtText`, the pill in `effortMarkup`, the "How many?" eyebrow, the reward's
  list label). "Burnout" is gym talk and this app is for people before the gym; ALL OUT says what to do. The lettering has every letter of
  BURNOUT too, so the card is a one-line change if Everett wants his word.
- **The card.** `beginMove` shows `[['ALL','OUT']]` as an all-out set begins (reps or hold, counted by the app or by the person), the same
  way COOL DOWN is shown. It holds 1.35 s over the three-beep count-in and never takes a tap.
- **A number to beat, always.** `maxUnit(st)`: "beat your best, 12" when there is a best above the working amount, else "beat your 10"
  (holds: "beat your 45 sec"). It is the label from the first rep (it was "all you have"), the idle label, and the rest before says
  "All out. Beat your best, 12". Then "new best. Rio goes to 14" (or "past your 10. Rio goes to 12" with no best) and "past Rio".
  Why a number: a "do your best" goal with nothing to aim at is the weakest kind; people told to beat a specific, hard number do more
  (goal setting, Locke and Latham; checked again on Dec 10). The partner's mark is still the best plus a fifth.
- **The marks.** `barMarkup`, `maxMarks`, `marksAt`, `marksFit`. On an all-out set the bar is a ladder on its side (`.marks`): hi-vis fill
  from the first rep, and a rung (`.mrk`) with its number at your set, your best (when it is above the set) and the partner's mark, which
  sits at nine tenths of the bar. A rung lights when that many reps are done. Two numbers too close to read: the lower gives up its number
  and keeps its rung (`.hid`). On a phone 600 px tall or less the numbers are dropped and the count is set smaller, so nothing scrolls
  (it overflowed by 4 px at 548 before this release). Holds use the same marks in seconds.
- **The button.** `maxBtn`, `beat`. "Tap when you’re done" in place of "Done" (reps) and "Stop" (all-out holds). A counted set ends by
  itself, so nothing on a plain Done said this one would not. A ring leaves the button (`ping`, 0.9 s) and it swells a little (`swell`)
  with each beep of the count-in and each rep after; every two seconds on a hold. Nothing beats with reduced motion.
- **A nudge.** Two reps past the partner's mark (ten seconds on a hold) the partner says "Tap the button when you stop.", for someone who
  has stopped and is watching the count run on.
- **One rep later for "past Rio".** The words changed to "past Rio" when the rep equal to the partner's mark began. Now they change when
  the rep after it begins, the same rule as a new best, so the rung and the words change together (`c<=T`, "You outlasted me." at `T+1`).
- **The partner at full effort.** The figure's mood is 2 on an all-out set, whatever the point in the workout.
- **Jumping jacks.** `FIGS.jacks` is `arc:true`. `blendPose` → `arcPose`: each arm is turned about its shoulder between the two poses
  (upper arm, then forearm, lengths kept, sweeping through the outside) instead of each joint moving in a straight line, which took the
  hands straight up the body and folded the arm to a stub halfway (forearm 1.3 units long at the midpoint, hands 9 apart; now 8.4 and 38).
  The top pose brings the hands together over the head, as the cue has always said; the bottom pose hangs the arms a little clear of the
  trunk. Every other figure blends as before.
- **Head over arms, from the front.** `FRONT_ORDER` draws the head after the arms. Raised arms were drawn over the face, which made the
  figure read as seen from behind ("the head is reversed"). All ten front-view figures were looked at with the new order; side views are
  untouched.
- Tests: new suite `allout.mjs` (28 checks). Old checks updated where the wording was asked to change, each saying so in its name
  (`stage10.mjs` four checks, `feedback.mjs` one; copies `*.pre64.mjs`); `test6b.mjs` expects the new version. `runall.sh` runs allout.
  24 suites, 975 checks, all passing on dist-artifact sha256 5a2c5ff5… in one run (test6b after its version line was updated).
  This machine needed WebKit installed for wk6 and wk9 (`npx playwright-core install webkit` into /opt/pw-browsers; it worked).
- Pictures: `rungtest/look65.mjs`, `lookjack.mjs`, `figframes.mjs` (a figure through its loop, as the app blends it), `sheet65.py`.
  Public check ready: `pubcheck253.mjs` (9 of 9 against the local file).
- Not checked on a real iPhone: how the ring and the swell read mid-set, whether the mark numbers can be read from the floor, the card's
  timing against the count-in beeps, and the jumping jack in motion on the device.
- Live version `1796969372-2a69` (sha256 5a2c5ff5…), published 2026-12-10 about 10:10 PM Pacific, on Everett's "Publish". The first try
  at 9:20 PM was stopped by the chat's own safety check (a public page, no explicit OK yet); it was not retried another way. Public link
  checked signed out with `pubcheck253.mjs`, 9 of 9.
- **The words are placeholders.** At 10:05 PM Everett said the copy chat ("Copyright") writes all word choice from now on. The 14 lines
  this release adds or changes are listed in the project doc `claude/rung-copy-queue.md`, with where each shows and its room. A later
  release swaps in the copy chat's words. The build chat does not pick on-screen words any more.

## 0.25.4 (2026-12-11, morning): the copy chat's words, one cue per move, How

Everett at 08:25: "apply the copy queue". Since Dec 10 the copy chat writes every on-screen word (`claude/rung-copy-queue.md`, rules in
`claude/rung-writing-rules.md` and the skill `rung-writing-rules`). The copy chat told him that message is also his yes to the How link.
The build chat picked no words in this release.

- **Where the words came from.** The copy chat built its pass on 0.25.2 and handed over three patch scripts, two suite scripts, a picture
  script and `cues.json` in a private artifact ("Rung copy pass 1, hand-over files", slug `d21f7750-7c44-41ef-8885-16fb49746927`). They
  were read in full, dry-run on the 0.25.3 source (91 replacements applied, 6 named themselves because 0.25.3 had changed that text) and
  folded into one script, `tools/fix65.py` (its part 4 redoes the six and puts in the answers for the all-out set). `backup/index.pre-fix65.html`
  is the 0.25.3 source.
- **One cue per move.** `TIPS` holds one cue of six words or fewer for each of the 90 moves and lands on `MOVES[k].tip`; `MOVES[k].cue` is
  still the full words. Before a move starts the `.cue` paragraph shows the tip. In the rest, `restTake` shows it under the next move's
  name and amount (`.rt-tip`). `.s-body.running .cue` and `.s-body.counting .cue` are hidden at every height, so a move that is going shows
  no paragraph (before, only short phones hid it).
- **How.** `howLink()` puts a small "How" link in the row with Back and Skip and in the rest's row. `openHow()` opens a sheet (kind `how`)
  with the figure, the move's name, the full words and one button, "Keep going"; it holds the workout with `pauseSession('how')` and the
  button resumes it. Not offered while an all-out set, an all-out hold or a test is running, because those are never held. Event:
  `how_opened` (move, phase, move_index, held).
- **The all-out set's words.** `maxUnit`: "your best: 12" / "aim past 10" (holds: "your best: 45 sec"). Then "Rio does 14" ("Rio holds 55")
  and "past Rio". The rest before: "All out. Your best: 12" / "All out. Aim past 10". `maxBtn`: "Stop the count" / "Stop the clock". Bubbles:
  "10 done. Extra from here.", "New best.", "You outlasted me.", "Stopped? Stop the count." The line while it waits on Start: "As many clean
  reps as you can. Then stop the count." / "Hold until your form goes. Then stop the clock."
- **One name per thing.** workout (not session), Music (the tile said Playlist), the You tab, test (not check: "Test day", "Skip the test"),
  Rung's pick and Rung's moves (not the coach's), "5-day streak" (not days in a row), "on this phone", intensity as a bare number
  ("Intensity stays at 6."). The Music mood "All out" is "Intense" (`MOODS`), so "All out" names only the set. The "Want more?" sheet's
  button is "Add it"; "Keep going" only resumes a held workout.
- **Lines.** Contractions a person would say. "That rung didn't count. Finish at least half the moves next time." "That code didn't work.
  Paste all of it, starting with RUNG1." The welcome's title is "One short workout a day". "Never miss twice" is gone from both streak
  screens. The plans sheet lists "The streak, with streak saves and a comeback after a missed day" under Basic and no streak repair under Plus.
- **The partner.** `CHEER` has one wording per mark ("Halfway.", "10 seconds.", "Last move.", "Same moves again.", "Last round.", "Now slow
  down.", "All you have."); a rest picks from three recovery cues. `startLine()` gives the workout's own numbers when there is no reason to
  say back ("5 min, 5 moves."). `workDone()` puts a count over REST before the cool-down ("All 5 moves done", "6 of 8 moves done") where
  praise was picked from six. The eight goal lines at every third rest are gone.
- **Fitted by the build chat, flagged in the queue.** The nudge on an all-out hold ("Stopped? Stop the clock."); the line on an all-out set
  the person counts themselves ("As many clean reps as you can.", with no count to stop) and its "Done" button; that the "then stop the
  count" line is only seen when the set waits on Start; "a test: one all-out effort".
- **Tests.** New suite `copy.mjs` (17 checks): the writing rules' "Checks, A". It rides the design walk (`daudit.mjs` now calls `acc.also`
  at every stop) to read every word on every screen and sheet, plays three workouts for the words that only show mid-move, and reads
  `RungCore.MOVES` and `RungCore.CHEER`. Run on the 0.25.3 build it fails 7 checks. `upd65.py` moved the older suites to the new words
  (copies kept as `*.pre65.mjs`). `pubcheck254.mjs` is the public check; `meas66.mjs` measures the cue and How at four phone heights
  (no overflow at 844, 667, 600, 548); `look66.mjs` and `sheet66.py` make the pictures.
- **Not built from the "less reading" idea:** the figure does not fill the move screen yet, and nothing points at Start.
