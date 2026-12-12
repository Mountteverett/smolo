# Rung 0.6 plan: levels, the check-in, characters (started 2026-12-08, Everett's request)

Everett (iPhone): "stickman needs to be upgraded, a character you could choose"; "workouts lame at intensity 11: high-knee march,
incline push-up x10"; wants beginner / intermediate / advanced variations of the same workout and a quick discovery
(how many push-ups, sit-ups...) with researched baselines.

## Research (web, 2026-12-08). Paraphrase only; cite in the reply.
- Push-ups to fatigue. ACE/CSEP health-benefit table, men 20-29: needs improvement <=16, fair 17-21, good 22-28, very good 29-35,
  excellent >=36; women 20-29 (knee): <=9, 10-14, 15-20, 21-29, >=30. Mayo "good": age 25 women 20 / men 28; 45: 14 / 16; 65: 10 / 10.
  Trainer benchmark: under 10 needs work, 10-20 average, 20-30 strong, 30+ excellent.
- Plank. College-age study (Linfield): women median 95 s (quartiles 73.5 / 122.5), men 110 s (84 / 135). Adult benchmarks:
  beginner 15-30 s, average 30-90 s, good 90-120 s, excellent 2-4 min. Ages 18-39: 45-90+ s general, 60-120 s fit.
- Squats to fatigue (ACE): men 18-25 good 44-49, excellent >49. Wall sit: <30 s poor, 30-60 average, 60-90 good, 90+ excellent.
- Sit-ups: US Navy dropped them for the forearm plank (CNO: more harm than good, not a good test of core strength). So ask plank, not sit-ups.

## Model
- Four areas, each with a level 0-3: Starter, Beginner, Intermediate, Advanced. S.lv={push,legs,core,cardio}. S.soft = low impact (no jumping). S.based = check-in done.
- Level 0 = the ladder exactly as written (old saves and old tests unchanged).
- Every written move has four variants [L0..L3] with a dose factor (VARIANTS table). Same ladder, same slots, harder moves.
- Check-in answers -> level: push-ups in a row none / 1-9 / 10-24 / 25+; squats <10 / 10-24 / 25-49 / 50+; plank <30 s / 30-59 s / 1-2 min / 2 min+;
  activity: not much (cardio 0, I .8) / some (cardio 0, I 1.0) / regular (cardio 2, I 1.1) / a lot (cardio 3, I 1.2); jumping ok? -> soft.
- Checks raise levels (never lower): push-up PB >=10 -> L2, >=25 -> L3, >=1 -> L1; knee push-up PB >=15 -> L1; wall sit >=45 / 75 / 120 s; plank >=45 / 90 / 150 s.
- "Too easy" at intensity level >=10 steps the trained area up one level and puts intensity back to level 6.
- New moves + figures: decline push-up, pike push-up, high knees, burpee, jump squat, Bulgarian split squat.
- Low impact swaps: highknees->march x1.3, burpee->climbers, jumpsquat->squat x1.5, jacks stays (cue has the step option).
- UI: check-in replaces the one starting question; "Level" chip on Today opens the levels sheet; You tab rows; top-intensity hint.
- Characters: same skeleton animation, drawn as a character (outfit, hair, shoes); six to choose from; S.char.

## Status (update as work lands)
- [x] content engine  - [x] check-in + levels UI  - [x] move card  - [x] body parts  - [x] publish A (0.6.0, version 1796772080-8af0)
- [x] characters: six climbers, chooser (top bar face, You tab), first step of the first-open check-in, climber on the ladder, climber shows each check-in question's move
- [x] moods: tiring through a workout, glad on the reward, top bar face follows the streak, face answers the feel dial
- [x] counting (idea 6): app counts reps with a note per rep, figure keeps time, Slower/Faster kept, moves after the first start by themselves, Pause, "Count it myself"
- [x] publish B (0.7.0, version 1796774535-59b0)
- [x] sounds redone after "The sounds are cheap and they sound that way" (0.7.1, version 1796776915-6092): three sets of struck notes in one key, a Sounds sheet, no compressor (it flattened the strike), every sound measured
- [x] circuits (0.8.0): Time dial alone = the rung's own moves in whole rounds; mixes are circuits too; checkpoint between rounds; Finish here keeps finished rounds
- [x] the exercise standard (0.9.0), after Everett's "Follow exercise standard. I'm not sure.": coach's pick goes round 1/1/2/3 times by level, capped near 20 minutes, with a light day after a hard one on the same muscles; share text gives the climber's own minutes
- [x] music (0.9.0), his request: a mood matched to the workout and plain links to a playlist in Spotify or Apple Music. Correction to what I told him earlier: it did not need hosting off Claude, the viewer opens plain links outside the page.
- Wave-2 emails must not promise "about four minutes a day" to everyone: true for Starter and Beginner, about 6 to 10 for Intermediate, 10 to 20 for Advanced.
- [x] 0.10.0, Everett's list of 2026-12-08: goal at setup, one-sided moves shown, pace on the preview, warm-up and cool-down lengths (with a default 30-second cool-down), encouragement and the goal when leaving, highlighted personal bests, climbers redrawn as bodies
- [x] 0.10.0, added the same evening: the round and move line drawn as a progress trail; plank and push-up feet on their toes with the leg on top; the ladder climber climbs in from behind, vaults onto its rung, dusts off, idles and answers a tap
- Everett's standing brief for the look and feel (2026-12-08): every element has a purpose (type, colour, shape, timing, words, spacing, dialogue, menus, the first welcome); psychology and UX are used so a workout feels easy, like a game, and driven by results; the app holds the climber to account and supports the grind; progress toward real checkpoints is shown beautifully; people come back day after day, to day 400.
- [x] 0.11.0, UX pass 1: welcome line on the first screen, first workout as the way in, reward with work done, a streak to go for and tomorrow's rung
- [x] 0.12.0, UX pass 2: Today for a newcomer: dials folded behind Adjust, a card with the climber, the next check, the week and the streak
- [x] 0.13.0: plain words at setup with a thank-you, reward led by the day count and the streak goal, landing on Today, done said once, stage-goal progress, gravity sweat, centre Today tab, all-time stats
- [x] 0.14.0: the logo drawn as a ladder and four letters, one colour each and one stroke width; a colour the user picks for the app (six to choose from)
- [x] 0.15.0: word sweep (980 to 632 words on 18 screens; pictures and motion in place of explanations); the ladder mark as the logo everywhere (top bar lying down with touching letters, an opening that goes box, standing ladder, box, lying; the Ladder tab's left bar made of the mark, bright as far as climbed); N in green
- [x] 0.16.0: change of direction (consistency and in-app progress, not real-world targets): endless ladder, floors of ten, bonus rungs, colours and outfits unlocked by climbing, tests moved to Stats as challenges, XP by the minute, setup that fills the screen with pictured answers and the partner running between questions
- Not built, his call: a personal target (say 20 push-ups) measured by the tests.
- UX pass, still to do against the brief: the rung sheet, the You page as a results page (checks over time), coming back after a missed day, reminders (needs the phone app or email), sound and voice.
- Workshop only, nothing built: competitive versus casual (options given to Everett in chat). Asked for after the list: a search for an app-UX connector or skill.
- Ideas not built: spoken encouragement (a voice), a cool-down by default longer than 30 seconds, reordering the ladder so one area is not trained four rungs running, Apple's affiliate tag on the Apple Music links.

Notes from stage B:
- The head's shape was first given the class `hd`, which is also the iPhone tick switch. With "Vibration on the dials" off, `.nohx .hd{display:none}` hid every head. Renamed to `c-hd` (tools/fix21.py); `buddy.mjs` checks it.
- A rep's length comes from the figure's loop (ms, halved for four-frame figures that show one rep a side) times `pace`. `stepSeconds` still assumes 2.6 s a rep, which matches pace 1 to within a few seconds a move; it does not follow `pace`.
- To check on a real iPhone: that the screen stays on through a whole rung (the wake lock may not be granted inside the Claude viewer), and that the notes are heard (they follow the ring/silent switch).

## Six more ideas from Everett (15:11) and my verdicts (told him)
1. Tap a move in "See the moves" to preview it: build now.
2. More body parts (a user asked): add Chest, Shoulders, Arms, Glutes, Abs to the Body part dial. Thin without dumbbells for Arms/Back.
3. Companion that tires and reacts: it is the chosen character. Now: sweat and tiring during the workout. Later: moods (streak at risk, celebrating).
4. Music playlists: weakest. No bundled songs (licensing), cannot control music apps. Later: a button opening a playlist search in the user's music app, once hosted off Claude.
5. Circuits/checkpoints (a user asked): good. Time dial above rest should repeat the coach's workout as rounds with a checkpoint between rounds. NEXT STEP after this build (changes Time dial meaning). Not in this build.
6. Auto-paced reps with dings: build now, with Slower/Faster and "count it myself".
Publish in two stages: A = levels + check-in + move preview + body parts; B = characters (+tiring) + paced reps.

## After 0.17.0 (2026-12-09)

Open with Everett: auto and manual workouts (his 09:00 note). Proposal on the table: "Auto" builds the workout from the goal, the levels, the equipment and what was done lately, and asks only how much time there is; "Manual" is today's dials. Intensity stops being a dial in Auto and is steered by "Want more?", "How did that feel?" and the tests. The goal would set the mix (stronger: strength rounds, longer rests; in shape: circuits with cardio; feel better: gentler, with a stretch; habit: short and steady). Not built yet.

## Program, auto and manual (Everett, 10:57 and 10:59, 2026-12-09) — not built yet

His framing: the ladder is a program you enroll in through the setup questions; most people want to press play (a three-minute day is the on-ramp); some want full control; and someone on a 20-minute program must be able to do three minutes on a busy day without leaving the program.
Proposed shape: one app, not two versions. (1) Setup ends on "Your program": goal, days, usual length, built from the answers. (2) Today in program mode shows the tile, "Start workout" and one control, today's length (3 to 30 minutes), which changes today only. (3) "Customize" opens Adjust, Moves and Playlist; changes there stick until "Back to my program". (4) The program adapts from "Want more?", "How did that feel?" and the tests, and suggests a longer usual length after repeated "too easy". (5) The goal sets the mix.
