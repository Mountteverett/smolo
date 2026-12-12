# 0.26.0: the rebrand and the corrected flows (build order 1, step 2)

Builder's working plan, started 2026-12-11 14:45. The record is `claude/rung-build-order.md` plus "Changes to build order 1" in
`claude/rung-memory.md`. This file is the order of work and where it stands, so a chat that picks this up after a break can go on.
Base: the parked 0.25.4 (`backup/index.v27-0.25.4-2026-12-11.html`). Nothing is published until Everett says "Publish".

## Decisions that shape the code (short form)

- BRAND = 'Smolo' (cleared by Everett, Dec 11 14:16). One constant; a swap to Pocopo is one line plus the wordmark.
- rung -> pebble, floor -> stack, Ladder tab -> Trail, Rung's pick -> Smolo's pick, climb -> drop. Internal names stay (S.rung, rungAt,
  storage keys, event names). New backup codes start SMOLO1; RUNG1 codes still load.
- Pebble 2 as drawn. Path in a 24 cell, stroke 3:
  `M1.50 13.27A4.00 4.00 0 0 1 4.82 9.33L17.82 7.10A4.00 4.00 0 0 1 22.50 11.04L22.50 20.00A2.50 2.50 0 0 1 20.00 22.50L4.00 22.50A2.50 2.50 0 0 1 1.50 20.00Z`
  eyes r 1.5 at (11.6,14.0) and (17.6,13.0). Outer height 19.2.
- Smolo is always filled solid: yellow fill with ink line when it is today's pebble (tappable, starts the workout); solid ink with the
  eyes knocked out everywhere else (speaker of bubbles, the mark in an all-out set, the promise screen). Never white inside an outline.
- A dropped pebble is stone: surface fill, ink line, no eyes. Pile: ten slots in rows of 4, 3, 2, 1, from the bottom row, left to right.
- One line (3 on 24) for lettering, pebble and figure. Figure: one person (not Bolt), ink line, white (surface) fill, no face, hair solid ink.
  Each depth layer is painted twice (ink with a wide round stroke, then surface on top) so the front limb covers the one behind.
- Drawn words: one color (ink), one stroke (3 units) between cells, no rungs inside letters.
- Yellow (--accent) only on a screen's main action and on today's pebble.
- Type: one huge element per screen, everything else 16 or 13 px. Floors: nothing under 13, tap targets 44.
- Three planes: back = huge quiet numeral or word in --rail; middle = the subject; front = what is tapped.
- All-out set: the back plane is ALL OUT in the drawn lettering and the move's name goes small. Marks: three pebbles on a ground line
  (your set, your best, Smolo's mark), solid ink when passed. Only the button is yellow. ALL OUT card plays three clacks, rising.
- A move: back plane = the move's name; a long name shrinks and wraps to three lines, and falls back to the move's number if it still
  does not fit. The count stays clear in front.
- Setup: promise (one line, one button), questions with the "Your program" strip (chips only for what the program uses today), the big
  numeral is the step number on every question, the tests move to the reward after the first workout (offered again on day 2), then the
  program screen with no empty band. Report taps and seconds from first open to the first move; target under 60 s.
- League tab hidden behind one flag, code kept, its suites skipped by name.
- First open is light. Settings has Light, Dark, Match phone. Returning people keep what they had.
- Violet leaves the lettering and default screens. Earned colors untouched.
- The clack: Web Audio, two hits 70 ms apart, each 12 ms of noise through a band-pass (1,900 then 2,500 Hz) plus one sine partial dying
  in 60 ms. Fixed, not part of KITS, obeys the sound switch. Visual twin: the landing squash.
- Icon: lead with the yellow field (chalk or solid ink not chosen yet; Builder recommends solid ink). Icons are cut in step 3.
- Motion skill `charles-ux-animation` is not in this session: use Rung's own motion rules (one curve --ease, existing durations,
  transform and opacity only, everything skippable, still frame under reduced motion).
- Every new or changed line goes in `claude/rung-copy-queue.md` as working words. The copy chat rules on words.

## Slices (each ends with its suites green)

- [ ] A. Name and words: BRAND, version 0.26.0, the five noun swaps in every visible string, backup code prefix, page title.
        Drawn words in one color with one stroke of space. SMOLO wordmark in the top bar and the opening. Violet out.
        League hidden. Light first, three-way theme setting. copy.mjs rejects Rung, rung, ladder, floor, climb.
- [ ] B. Smolo and the figure: the pebble as a drawing function; six partners and the partner sheet retire (saved progress loads);
        the figure as an ink line with white fill; Smolo speaks the bubbles and owns the mark.
- [ ] C. The pile, Today, the reward, Trail, the clack.
- [ ] D. Setup: promise, questions with the strip, tests after the first workout, program. Measure taps and seconds.
- [ ] E. A move in progress and the all-out set in three planes. Yellow rule and type rule on every screen the design suite walks.
- [ ] F. Tests in the build order's list, every suite updated (`.pre66` copies), full run, pubcheck, README, docs, copy queue, pack.

## Where it stands

(see the end of outreach/STATE.md; update this list's boxes as slices close)
