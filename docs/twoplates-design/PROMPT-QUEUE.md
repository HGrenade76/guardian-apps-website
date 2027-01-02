# TwoPlates — prompt queue (in order)

Kept by the designer. Send one prompt at a time, only when the agent has stopped. Tick it off when the agent reports it done. Updated 27 Nov 2026 — build 20261127.1 archived (items 1–5 included) (items 1b, 6–8b added).

**Footer used on every item** (already included below):
> One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.

---

## ☑ 0 · Archive — superseded by 20261127.1
```
Archive the next build from the latest commit (Review scheme, both containers). Before archiving: full Core and app unit suites, and the full UI suite once on the simulator; fix real failures and report counts. Release check: no review tools and no Replay onboarding in the App Store build. Open the archive in Organizer and STOP with the build number. Don't install on my iPhone.
```

## ☑ 1 · Muscle-group alignment (all 582 exercises) — done e59ed9d8
```
One item: muscle-group alignment for the exercise library (all 582).
Problem: lists show every exercise that touches a muscle. Example on Glutes: Dumbbell Back Extension, Dumbbell Cross Body Romanian Deadlift, Deficit Deadlift appear as glute exercises.
Rule: every exercise has exactly one primary group (where it's listed) and secondary groups. Each area list shows primary exercises first; secondary ones go in a section at the end, "Also works your <area>". Search, generator, swaps and the muscle-worked colours use primary for slot choice and both for weekly volume (secondary counts half).
Assign by movement pattern:
- Hip thrust, glute bridge, kickback, abduction, frog pump → Glutes (secondary hamstrings)
- RDL, deadlift variants, good morning, leg curl, Nordic → Legs/hamstrings (secondary glutes, lower back)
- Squat, lunge, split squat, leg press, step-up, leg extension, sissy squat → Legs/quads (secondary glutes)
- Back extension, hyperextension, reverse hyper → Back/lower back (secondary glutes, hamstrings)
- Calf raises → Legs/calves
- Horizontal press and fly → Chest (secondary triceps, front delts); incline press → Chest; overhead press, lateral/front/rear raise → Shoulders
- Rows, pulldowns, pull-ups, pullovers → Back (secondary biceps, rear delts)
- Curls → Arms/biceps; pushdowns, skull crushers, extensions, kickbacks (triceps) → Arms/triceps
- Crunch, plank, rotation, anti-rotation, leg raise → Core
1. Apply these rules to all 582, keeping existing teen flags and equipment. Write docs/EXERCISE-GROUPS-AUDIT.md: a summary of moves per area, then a table of every exercise whose primary group changed (name, old → new, secondary), then a short list of exercises the rules don't cover clearly for me to decide.
2. Core tests: the examples above land where listed; no exercise has zero or two primaries; Glutes primary list contains no deadlift, RDL or back extension.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report, and send me the unclear list.
```
*After: send the unclear list to the designer for rulings.*

## ☑ 1a · Rulings on the 61 unclear exercises (+ verify the 20261123.1 archive) — done
```
Two small things.
A. Verify the 20261123.1 archive from the tool outage: check both iCloud containers in the signature and open it in Organizer. Report the build number.
B. One item: apply the designer's rulings on the 61 unclear exercises (update scripts/exercise-groups.py rules and docs/EXERCISE-GROUPS-AUDIT.md):
- New area "Full body" (tab between Core and Cardio): all Olympic lifts and their variants (cleans, snatches, jerks, high pulls, clean & press), thrusters, Wall Ball, Man Maker, Turkish get-up. Secondary: legs, glutes, shoulders, back as they apply. Snatch-Grip Deadlift stays Legs/hamstrings.
- Face pulls → Shoulders (rear delts), secondary upper back. Upright rows → Shoulders (side delts), secondary traps. Prone Y-T Raises → Shoulders (rear delts), secondary upper back.
- Bench Dips and Machine Dips → Arms (triceps), secondary chest. Parallel Bar Dips → Chest, secondary triceps.
- Close-grip bench (barbell, Smith), Diamond and Close-Grip Push-Up → Arms (triceps), secondary chest.
- Sumo Deadlift and Kettlebell Sumo Deadlift → Glutes, secondary hamstrings, quads, adductors. Smith Sumo RDL → Legs (hamstrings), secondary glutes. Dumbbell Sumo Squat → Legs (quads), secondary glutes, adductors.
- Kettlebell Swing, Band and Cable Pull-Through → Glutes, secondary hamstrings.
- Barbell Rack Pull → Back (upper back), secondary glutes, hamstrings.
- Carries (farmer, suitcase, trap-bar) → Core, secondary forearms, traps. Windmills → Core (obliques), secondary shoulders. Renegade Rows → Back, secondary core.
- Machine Hip Adduction → Legs (adductors; add adductors as a muscle within Legs).
- Dead Hang and Plate Pinch → Arms (forearms). Tate Press and Single-Arm Overhead Cable Extension → Arms (triceps).
- Sled Push, Sled Pull, Sled Push/Pull → Cardio (conditioning), secondary legs (consistent with item 1b).
Update the Add exercise tab order everywhere to: All, Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Full body, Cardio. Core tests for each ruling group; the generator places Full body moves only in power/finisher slots, never as a bodybuilding main lift.
Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 1b · Cardio area shows all cardio (about 40, not 5) — done 68c03a11
```
One item: the Cardio tab in Add exercise shows only 5 exercises (Arc Trainer, Incline Treadmill Walk, Long Run, Tempo Run, VersaClimber), but the library has about 40 cardio/conditioning items (treadmill, elliptical, stair climber, rowing ×3, air bike, indoor cycling and the cycling sessions, ski machine, running sessions, jump rope, jumping jacks, burpees, mountain climbers, box jumps, squat thrusts, shadow boxing, bear crawl, battle ropes, sled push/pull, swimming).
- Cardio is an area of its own: every exercise with category cardio, or a conditioning/finisher slot that is a whole-body cardio movement, has primary area Cardio (muscle groups stay as secondary for weekly volume).
- Group the Cardio list: Machines · Running · Cycling · Rowing · No equipment · Conditioning · Swimming. Machines needing a gym show only when the person trains at a gym (or under Show all equipment).
- Find why "Add to Lower" showed only 5 (day filter, equipment filter or area mapping) and make the Cardio tab show all that fit the person's kit, in every place the library appears.
- Cardio items log minutes (plus distance, level, heart rate), never reps × weight (same as item 2).
Core test: the Cardio area at a gym returns at least 35 items; at home with no machines it returns the no-equipment, running and swimming ones.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 2 · Add exercise: all group tabs visible, and cardio mid-workout — done (minutes only; Full body tab comes with 1a)
```
One item: Add exercise during a workout, the group tabs.
1. The tab row is scrolled so "Cardio" is cut off on the left ("…ardio"). Tabs start at the left with All first, in this order: All, Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Full body, Cardio. The selected tab always scrolls into view. Same order everywhere the library shows areas.
2. Adding a cardio item mid-workout (treadmill, bike, rower, stairs, elliptical, jump rope): the row logs minutes, plus distance, level/incline and heart rate where they apply; never reps × weight. A quick start of 5, 10 or 15 min. It counts in the session's time and totals and is written to Health as a segment of the same workout. Teen rules unchanged.
UI tests: Cardio visible without scrolling the tab row back; add a 10 min treadmill to a strength session, log it, and it appears in the done screen and overview.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 2a · Cardio details: distance, level/incline, heart rate (SCHEMA CHANGE) — done cccaca04, deployed
```
One item: store distance, level/incline and average heart rate for cardio entries logged in a strength session (approved by Hein). Optional fields with defaults (CloudKit-compatible, no unique constraints), on the logged entry. The cardio row shows Minutes plus Distance (mi/km by units), Level or Incline (whichever the machine uses) and avg heart rate (filled from Watch/strap when connected, else editable). They show on the done screen and overview; distance and heart rate go to Health with the cardio segment. Teen rules unchanged.
Also (data, no schema): Long Run, Tempo Run and the other running sessions are activities, not treadmill-only: tag them so they show outdoors and at home as well as on a treadmill (they log the same minutes/distance either way).
Run the schema check and list the exact new fields; run the schema seed in Development on the simulator (not my iPhone) and STOP before any upload so Hein can deploy to Production.
Work in this chat, no helper agents. Run only this area's tests, commit, back up. STOP and report.
```

## ☑ 3 · Back button shows "Tr…" — done (system back reads "Back" in VoiceOver: accepted, iOS standard)
```
One item: the back button on the set screen shows "Tr…" squeezed inside the round glass button. On every screen, the back button is the chevron only (no title text) in the round glass button, accessibility label "Back to <previous screen>". Check all pushed screens and the set screen. UI test on the set screen: back button has no truncated text and returns to the previous screen (workout keeps running, workout bar shows).
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 4 · No brand names in exercise names — done
```
One item: remove brand names from the exercise library (all 582), without inventing names.
- Find every exercise name containing a brand or trademark (e.g. Hammer Strength, Life Fitness, Nautilus, Cybex, Technogym, Precor, Matrix, Concept2, SkiErg, Assault, StairMaster, TRX, BOSU, VersaClimber, Peloton, Jacobs Ladder, Smith only if paired with a brand).
- Rename to the established gym name without the brand: keep the rest of the name and add the equipment in brackets where needed (e.g. "Hammer Strength Iso-Lateral Row" → "Iso-Lateral Row (Machine)"). Where a brand became the common word, use the standard generic term: Assault Bike → Air Bike, StairMaster → Stair Climber, TRX → Suspension Trainer, Concept2 rower → Rowing Machine, SkiErg → Ski Machine, BOSU → Balance Ball. "Smith machine" is a generic term and stays.
- Never invent a new name. If no established generic name exists, keep it unchanged and list it for me.
- The old brand name stays as a hidden search alias, so searching "Hammer" or "TRX" still finds the exercise; it's never displayed.
- Logged history, PRs and programs keep pointing at the same exercise (rename only, same ID).
Write docs/EXERCISE-BRAND-NAMES.md: old name → new name, and the undecided list. Core test: no displayed exercise name contains a brand from the list; search by old name finds the renamed exercise.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report, and send me the undecided list.
```

## ☑ 4a · Brand names in descriptions and history — done 64ad8404
```
4a. Brand names, follow-up: remove the brand from the descriptions, instructions and cues of the seven renamed exercises (e.g. "TRX" in the Suspension Trainer Row text), using the same generic terms. Logged history shows the exercise's current name (same id), so old "TRX Row" sessions read "Suspension Trainer Row". Core test: no brand from the list appears in any displayed exercise text.
(Send together with item 5.)
```

## ☑ 5 · Plate-loaded machines say "Add plates" — done 590b6c49
```
One item: the weight hint for machines. Plate-loaded machines (no weight stack) show "Set the stack" today. Use the equipment data: selectorized/stack machines → "Set the stack"; plate-loaded machines → "Add plates" (load = plates added, not counting the sled or arm unless the machine's starting resistance is known); cable stacks → "Set the stack". With no history, the weight field stays empty with that hint. Core test for one of each type.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 6 · Upper/lower days show arms and core — done 22879311
```
One item: on an upper/lower program the week reads as only "Upper body" and "Lower body", and Hein asked where arms, core and fitness went. Check and fix:
1. Every generated upper day includes at least one biceps and one triceps move; every week has core work (a core finisher on two days, or one per lower day); keep within the day's time and the 7-exercise cap.
2. The day line lists what's in it, e.g. "Upper body · chest, back, shoulders, arms · core", so it's visible on Train and Progress.
3. If the person's plan style is Lifting only, Progress/Train offers a small "Add a cardio day" link (opens Plan settings › Lifting + cardio). No change to the program unless they choose it.
Core tests for an upper and a lower day at 45 and 60 min; teen rules unchanged.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 6a · Generated days fit their length — done a9a7a105

## ☑ 7 · Shrunken tab bar covers content at the bottom — done a112df6d
```
One item: when the tab bar minimizes to its pill on scroll, the pill (bottom left) sits on top of content: on Progress it covers the "Find an exercise" field and its hint. Every scrolling screen needs bottom content inset so the last content always scrolls clear of the full tab bar and the minimized pill, including with the workout bar accessory shown. UI test: scroll Progress to the bottom, the exercise search field is fully visible and tappable with the bar minimized.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8 · Programs page: guided vs my programs, easy switching — done 6a59d128 (warnings cleared 8b25cc27)
```
One item: Train › Programs. git pull in ~/TwoPlatesTools/design-drop and follow mockup 38-programs (updated 26 Nov).
1. Layout: photo header (as Pick a goal); sections IN USE, GUIDED PROGRAMS · BY GOAL (See all ›), MY PROGRAMS (+ Build new), each separated by a hairline with 16 pt space above the label.
2. In use: one white tile (12 pt radius): week line in gold, name, "Guided" or "Built by you" · next day, gold progress bar, the day's illustration on the right never overlapping text.
3. Guided programs: plain rows, 64 pt equipment picture, small caps category, name, weeks · days a week, chevron to its detail page (which has "Use this program").
4. My programs: plain rows for every program the person built or imported, with state (Not started / Paused · week N of M), a "Use" or "Resume" outline button.
5. Switching (guided ↔ own, either way): confirm sheet "Switch to <name>? <current> pauses at week N; you can resume it any time." The paused program keeps its week, logged sessions and progression; Resume continues where it stopped. Only one program is in use at a time. Logged history is never touched by switching.
Unit tests for pause/resume keeping week and progression; UI test switching guided → own → back to guided resumes at the same week.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8-fix · Switch confirm everywhere, one back chevron, review counts own sessions — done 43811b7c

## ☑ 8b · Program builder day rows: pictures, grammar, gentle checks — done 287059f8
```
One item: program builder day rows (New program / Your program).
1. The picture strip: always up to 3 pictures of the day's first exercises, plus a "+N" badge when there are more; never skip duplicates or missing pictures silently (use a placeholder). Upper with 7 exercises showed only 2 pictures.
2. Grammar: "1 exercise" (singular), everywhere counts appear.
3. Gentle checks on own programs, shown under the day row, never blocking: a day named Cardio with no cardio-area exercise → "No cardio exercises yet · Add"; a day named Core/Upper/Lower/Legs/Push/Pull whose exercises mostly belong elsewhere → "Most exercises here aren't <area> · Review"; a day with 1–2 exercises → "Only 1 exercise · Add more?".
Snapshot and unit tests.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8c · Program builder: suggestions for an empty day — done ee145935
```
One item: New program › a day with no exercises shows only "Add exercise". Make it helpful, using the person's own data:
1. "Fill this day for me" (secondary button): builds the day from the day's name/focus (Full body, Upper, Lower, Push, Pull, Legs, Core, Cardio) using the person's logged exercises first (most used, then progressing), staples to cover every movement pattern the focus needs, their kit and level, the 7-exercise default cap and the time estimate. Never adds an exercise the person excluded or that isn't teen-permitted for a teen.
2. "Suggested for <focus>": 5–6 rows, each with a picture, name, one reason line ("You do this often · last 135 × 8", "Progressing well · +10 lb this month", "Not trained in 3 weeks", "Covers hamstrings") and a + to add. Updates as exercises are added (no duplicates, fills gaps first).
3. "Copy a past session": pick a logged session from the last 4 weeks to fill the day with its exercises.
4. The day's time estimate updates live. Nothing is added without a tap.
Core tests: Full body fill covers push, pull, squat, hinge and core from history; suggestions never repeat an added exercise; teen rules respected.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8c-fix · No two of one swap group in a filled day — done 58adbf9e

## ☑ 8d · Meals: Eat step and week roll-over — done 31e6c2fb
```
One item: Meals home, the Eat step and the week roll-over.
1. Eat is daily: its circle is a progress ring for the week (days eaten as planned / 7) and ticks only when the week is done; the line reads "Today ✓ · 4 of 7 days" or "Today · 2 of 4 meals". Never "Today done" next to an empty circle. Tapping Eat opens today's meals.
2. Week roll-over: Hein saw "Sun 15 – Sat 21" on a later date. When a new week starts, Meals shows the new week with Plan open ("Plan this week") and last week under "Last week ›". From Saturday, offer "Plan next week" on Meals and a quiet nudge on Home. Shopping, prep and eat ticks belong to their own week. Check why the week didn't roll.
Unit tests for the ring and the roll-over across Sunday midnight; UI test for Meals on a new week.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8d-fix · Next week never replaces this week — done c0dba592

## ☑ 8e · Finished session: overview everywhere, per-exercise stat card — done 07864516
```
One item: finished session detail.
1. Every way into a finished session (Progress list, All sessions, Home, notifications, Health link) opens the session overview from SPEC-UPDATE-34 item 12 / mockup 36-session-overview, never the old set-by-set page. Find any entry point still using the old page.
2. In the overview, tapping an exercise row expands a stat card: this session's best set, sets and volume, PR badge if set; a mini line chart of best set (or estimated load for adults, reps for teens) over the last 12 weeks with today highlighted; "vs last time: +10 lb / +2 reps" (last time = the previous session with that exercise, never the same day); "All sets ›" opens the editable set table.
3. Fix "Last time" on the set table to the previous session (it showed Nov 20 sets on the Nov 20 session).
Teen rules: no estimated 1RM, reps instead of load where required.
UI test from each entry point; unit test for last time.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8j · Meals loop on the last day of the week — done 65bbc0b4
```
One item: Meals loop on the last day of the week (Hein, Sat Nov 28, week Sun 22–Sat 28): Plan ✓, Shop ✓ ("Done · 17 items not bought"), Prep "Friday · 1 dish · 2 h 18 min" not done, Eat greyed "Today · 0 of 4 meals"; the button stays "Start prep". Ticking meals (today's, and tomorrow's) leaves Eat at 0.
1. Prep never blocks Eat. Eat is always available once Plan is done. If the prep day has passed without prep, the Prep row offers "Prep done" and "Skip prep this week"; the main button moves on to the next useful step (today's meals, or "Plan next week" from Saturday).
2. Ticking a meal as eaten counts on the week it belongs to: today's ticks update "Today · N of 4 meals" and the ring immediately. Tomorrow (Sunday) belongs to next week's plan; if next week isn't planned yet, opening tomorrow says "Plan next week first" instead of showing this week's meals.
3. On the week's last day, "Plan next week" shows (item 8d); check it does on this data.
Find why ticks didn't count (per-week storage from 8d-fix, or the Eat step reading another week). Unit tests for the Saturday case; UI test: tick today's 4 meals on the last day, Eat shows 4 of 4 and the ring moves.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ A · Archive (after 8j) — 20261128.1 built
```
Archive the next build from the latest commit (Review scheme, both containers): full Core and app unit suites and the full UI suite once on the simulator; fix real failures and report counts. Schema check must say OK to upload. Release check: no review tools and no Replay onboarding in the App Store build. Open the archive in Organizer and STOP with the build number. Don't install on my iPhone.
```

## ☑ 8i · Home header photos should be the gym, not a forest path — done f0ce5a96 (new photos approved 28 Nov, swap in 8i-fix)
```
One item: Home's time-of-day header uses the "morning" Moments photo (a forest path), which has nothing to do with training. Home's header must show gym/training scenes, still people-free:
1. Now, from the approved set: morning → run-indoor (treadmills by sunlit windows), midday → lift (barbell rack and dumbbells), evening → summary (power racks, black and white). Keep each distinct from the Train and Progress headers' crops where possible (different crop or the full photo).
2. Propose three new licensed Unsplash photos for Home (empty gym in morning light; a bright gym floor at midday; a dim gym with lights on in the evening), no people, faces, reflections, logos or readable brand names, as one contact sheet with credits ready, for Hein's approval before replacing anything.
3. The forest, sunrise-trail and other outdoor photos stay only for runs and outdoor cardio.
Snapshot test of Home at 08:00, 13:00 and 19:00.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report with the contact sheet.
```

## ☑ 8i-fix · Swap in the approved Home photos; outdoor photos only for outdoor activity — done 763091a9
```
Approved by Hein (contact sheet 28 Nov): use the three proposed photos for Home's header:
- Morning: lvMR5ebekPM (Hera Reyes), crop to keep the low sun and the treadmills.
- Midday: 0Wdb7wzLMxo (Abdul Raheem Kannath).
- Evening: 1RNQ11ZODJM (Ambitious Studio* | Rick Barrett).
Add credits to docs/LICENCES/moments/CREDITS.md and Licences and credits; keep the 240 pt header and white text readable (darken as on other headers).
Extend the rule "outdoor photos only for outdoor activity": Week done and Program done use gym or achievement photos (trophy, kettlebells, barbell rack), never the forest or trail; a cardio summary with an unknown machine uses an indoor cardio photo; any onboarding screen still using a photo uses the empty-gym photo. Runs and outdoor cardio keep the outdoor photos. Extend the photo rule test to these places.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8f · Visual-first data, app-wide (SPEC-UPDATE-36) — done, reviewed 29 Nov (fixes in 8f-fix)
```
One item: apply SPEC-UPDATE-36 "Show, don't list". git pull in ~/TwoPlatesTools/design-drop first.
1. Build shared chart components once (line with range picker, bars, ring/progress bar, heat map, muscle bars with green/amber/red, bars with target band, sparkline), each with a takeaway line, VoiceOver summary and a teaching empty state, using the fixed data colours.
2. Go through the audit list in the spec screen by screen. Where a screen leads with a list or table, add its one leading visual and move raw tables one tap away. List every screen changed and every screen left as is with the reason.
3. Teen rules: no body or calorie charts, no estimated-1RM lines.
Snapshot tests for each component in Light and Dark; captures of every changed screen in Tools/agent-shots/visual-first/.
This is a larger item: commit after the components, then after each group of screens, and back up each time.
Work in this chat, no helper agents. Run only these areas' tests. Don't install on my iPhone. STOP and report with the captures.
```

## ☑ 8g · Guided program day names and kit — 69115bfb
```
One item: guided program day names and kit, all 13 programs.
1. Replace letter/number day names (Easy A/B/C, Day 1, Upper 1/2, Lower 1/2…) with names that say what is trained, from the day's primary muscle groups: e.g. Back to it: Easy A → "Legs & chest", Easy B → "Upper & hamstrings", Easy C → "Legs & back". Two days with the same focus get a second word saying how they differ ("Upper · heavy" / "Upper · volume", "Lower · squat" / "Lower · deadlift"). Max about 22 characters. No invented jargon.
2. Each day row adds "N exercises · about M min" (from the single estimator).
3. "What you need" lists the real kit from the program's exercises ("Dumbbells and a bench, or a gym"), never "Whatever you train with".
4. Same naming rule for generated programs and Quick start titles. A person's own day names are never changed.
Write the old → new day names per program in docs/PROGRAM-DAY-NAMES.md. Unit test: no guided day name is a bare letter or number.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8h · Goals: two more, focus areas, target date, and goal drives suggestions — f848da64, 3d4c7e16
```
One item: goals.
1. Goal list (onboarding screen 6, Plan settings, Profile): Build muscle · Get stronger · Lose fat, keep muscle · Get fitter (new: stamina and conditioning) · Train for a sport (new: power, speed, agility; uses the existing in-season switch) · Move better, stay healthy. Teens: Get stronger, Build muscle, Get fitter, Train for a sport, Move better (never Lose fat). Stored as goalRaw strings; confirm no schema change.
2. Engine: Get fitter = full-body strength 2–3×/week at 8–15 reps plus 2–3 cardio/conditioning sessions (intervals and steady); Train for a sport = strength 3–6 reps, power moves (jumps, throws, carries) first, conditioning blocks, lower volume in-season. Add both to the periodisation spec §3 table and the website copy. Teen limits unchanged.
3. Optional follow-ups on the goal screen: "Anything to bring up?" focus areas (arms, glutes, shoulders, back, core, legs; max 2; small extra volume using the existing focusGroups) and "Training for something?" with a target date (race, holiday, event); programs taper the last week before the date.
4. Goal drives suggestions: "Recommended for you" on Programs, Quick start focus default, Surprise me weighting and builder suggestions (item 8c) all lean to the goal and focus areas.
Core tests for each goal's week shape; teen goal list test. In the spec, mark the two new teen goals (Get fitter, Train for a sport) "pending review panel sign-off".
Core tests for each goal's week shape; teen goal list test.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8h-fix · Hold the two new teen goals until the review panel signs off — done
```
One item: teen goals gate.
Until the review panel signs off, teens see only Get stronger, Build muscle and Move better on every goal screen (first run, older onboarding, Plan settings, Profile). Keep Get fitter and Train for a sport for teens behind one switch, off by default, named for the pending sign-off, and not in the review-only idea switches. A teen already on one of them keeps their program and sees it as "Move better" in the picker; no data changes.
Tests: the teen goal list test expects the three goals with the switch off and five with it on; a teen week for each of the two goals still passes the teen table with the switch on.
Also capture Plan settings with the goal list and target date into Tools/agent-shots/onboarding/.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8h-chips · "Training for something?" choices as chips — dbdd6ba8
```
One item: in Plan settings (and the first-run goal screen if the same), "A race", "A holiday" and "An event" draw as plain words. Make them the standard chip: 8 pt radius, hairline outline, selected = ink fill with white text, same height and spacing as the focus-area chips above them, 44 pt tap target, VoiceOver "selected" trait. Check every other chip row in Plan settings and onboarding uses the same chip component; list any that didn't.
Capture before and after into Tools/agent-shots/onboarding/, Light and Dark.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8h-chips2 · Weekday chips on the shared chip, outline contrast — 033c5cbb (outline #7F838A Light, #6B6F77 Dark, ≥ 3:1)
```
One item: chips.
1. Move the weekday chips (Plan settings and onboarding) onto OptionChip so they get the 44 pt tap target and the selected trait.
2. Unselected chip outline: raise it so it reaches 3:1 against the sheet and page in Light (WCAG non-text contrast), and check Dark too. Keep it thin (1 pt); it applies to every OptionChip.
3. Leave the first-run chip() as it is (dark brand onboarding style, option A), and leave the choice rows and answer pills as rows.
Capture Plan settings and the onboarding weekday step, before and after, Light and Dark, into Tools/agent-shots/onboarding/.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 8f-fix · Visual-first review fixes — 26977f85 (220.5 lb was debug seed data, now 62.5 kg)
```
One item: fixes from the review of Tools/agent-shots/visual-first/.
1. Front Squat shows 132.5 → 220.5 lb × 8 in one week (+66 %), and it is the month's PR on Progress. Find where 220.5 comes from (a logged set, unit conversion, load source, the repair merge, or the PR rule). Fix the cause if it's code; if it's a real logged set, tell me which session and date. Don't edit logged data.
2. Muscle bars (component): the target band is heavier than the bars. Make it a light tint of strength green so the bars lead, in Light and Dark. The headline names what's missing when something is, e.g. "Upper body not trained yet this week"; otherwise "N of 11 muscles in the band".
3. Program so far: each lift row gets its sparkline (spec 36).
4. My stats › Strength: lead with the 4-week muscle bars (green/amber/red, same component) and a takeaway such as "Only legs and core in the last 4 weeks"; the group list moves below. The empty grey stubs on the left of each row go, or show that group's colour state.
5. Meals › Plan: the four rings are cut in half by the sticky button and have no labels. Give them room above the button, label each (kcal, protein, carbs, fat), and say whose day it is ("Hein's day"; one row per adult if several). Never shown to a teen, and never in a household view a teen can see.
6. Habits: the title "Habits · water" becomes "Today"; the water ring shows the target ("0 of 2.0 L") with a tap to add a glass; the dot row under it gets day letters (M T W …) or goes. Each switched-on habit shows its 7-day dot strip.
Captures of each changed screen, Light and Dark, into Tools/agent-shots/visual-first/ with -after names.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 9 · Archive — 20261130.1 built (52ffd781); Core 1493, app unit 614, UI 384 pass
```
Archive the next build from the latest commit (Review scheme, both containers). Before archiving: full Core and app unit suites, and the full UI suite once on the simulator; fix real failures and report counts. Schema check must say OK to upload. Release check: no review tools, no Replay onboarding, no debug seed data and no TP_ONBOARDING_STEP in the App Store build; the teen pending-goals switch is off. Open the archive in Organizer and STOP with the build number. Don't install on my iPhone.
```

---

## ☑ 10 · Streak missing from the share container's Production schema — Streak in Production 2 Dec; recordName Queryable not seen on the 5 subscribed types (Hein adding via Development, then deploy); agent to update its schema files after H1
```
One item: build 20261130.1 from TestFlight shows "Household error 12 invalidArguments: Error saving record streak-… zoneID=BuddyFeed:__defaultOwner__ … Cannot create new type Streak in production schema". 2 household records wait to send. Your schema check said both containers were unchanged and OK to upload, so it missed this.
1. Find which container and zone this write goes to, and list every record type and field the share code writes (household, circles, live, handover, streak, progress, nudge…). Compare with docs/cloudkit-schema-deployed.txt and the Production schema of iCloud.com.guardianapps.twoplates.share.
2. Fix the schema check so it compares against that full list and fails on any type or field missing in Production. Show it failing now on Streak.
3. If Streak (or anything else) is missing in Development too, seed it into the share container's Development with the existing schema seed (Debug, TP_DEV_SYNC=1, samples deleted), on the simulator, not my iPhone.
4. Tell me exactly what to deploy in CloudKit Console (container, types, fields, indexes), and update docs/cloudkit-schema-deployed.txt after I confirm.
No new archive needed if the app code doesn't change. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H1 · HOTFIX: one exercise's state is applied to every exercise — fixed fd2a6f9c (current exercise by entry id, rest per exercise, redraws 41 → 3); archive in H1b
```
Hotfix, highest priority. On build 20261130.1 from TestFlight, during a real workout on my iPhone today:
• All exercises start at the same time and rest at the same time.
• Updating a set on one exercise changes it on every exercise.
• After the screen locks, the app doesn't come back to the exercise I was on; it jumps to the first one in the list.
• Because of this, the app has become sluggish during the workout (every exercise reacts to every change).
• It was a program day (guided program, after the 8g day names), training alone, no buddy in the session.
1. Reproduce it on the simulator with a seeded solo program-day session of 4+ exercises first, then Quick start and own day. Find the cause: per-exercise state (start, rest timer, set edits, current exercise) keyed by something not unique to the entry, e.g. a shared id, day name, exercise name, index or a value-type copy. Check what changed since 20261128.1 (8f, 8g day names, 8h, OptionChip, visual-first session screens) and say which commit broke it.
2. Fix it so each exercise entry keeps its own start, rest and set edits, and the current exercise is restored by the entry's own id after lock, background and relaunch (Live Activity and lock-screen timer included).
3. Sluggishness comes from the same bug. After the fix, check in Instruments (Time Profiler, SwiftUI) that a set edit or timer tick only redraws the current exercise, with my real data size (1,084 sets, 55 sessions). Give before/after numbers.
4. Today's session on my phone: don't change logged data. Tell me how to see whether sets were written to the wrong exercises, and propose a one-time, confirm-first repair only if they were.
5. UI tests: two exercises, log a set on the second, check the first is untouched; rest on one doesn't start rest on another; lock/background and relaunch returns to the same exercise. They must fail on the current build first. Add a performance test for the set screen (log a set and move to the next exercise) with a baseline.
Then archive the next build (Review scheme, both containers) with the full Core, app unit and UI suites, schema check and release check, and STOP in Organizer with the build number.
Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H1b · Finish the hotfix build — archive 20261201.1 (26be1ee1); release check passes, schema check 2 (five indexes unconfirmed)
```
One item: finish the hotfix build.
1. Correction first: I did NOT confirm recordName Queryable on BuddyMember, SessionSummary, Nudge, LiveSession or Progress. The Console's Add Index dialog doesn't offer recordName, so nothing was added or checked. Only Streak (memberID String, current Int64, best Int64, no indexes) is confirmed in Production. Fix docs/cloudkit-share-production.txt and docs/cloudkit-schema-deployed.txt to say exactly that, mark the five indexes "unconfirmed (item 10b checks with cktool)", and make the schema check report them as unconfirmed rather than OK.
2. Find the Core test that looped at 100 % CPU (last logged in LongDayAndPushTests). Say whether it predates fd2a6f9c, fix the cause (not the test's timeout), and give every Core test a time limit so a loop fails instead of hanging.
3. Full Core, app unit and UI suites (UI once, on Fix A), release check, bump to 20261201.1, archive (Review scheme, both containers), open in Organizer, back up.
4. My report said editing a set on one exercise changed it on every exercise, and your set-isolation test passed on the old code. Tell me what on screen could have looked like that (the shared rest/Go chip, the lock-screen Log set, a shared planned value), so I know what to retest.
Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP in Organizer with the build number.
```

## ☑ 10b · Confirm the share schema with cktool — five recordName indexes deployed 2 Dec; schema check reads Production live, OK to upload (364a90f2)
```
Share container follow-up. Streak (memberID String, current Int64, best Int64) is in Production. The Console's Add Index dialog doesn't offer recordName as a field, so I couldn't add or confirm the recordName QUERYABLE indexes. I've saved a management token with xcrun cktool save-token (it's in the keychain, not in the repo).
1. Export the Development and Production schemas of iCloud.com.guardianapps.twoplates.share with cktool. Report whether BuddyMember, SessionSummary, Nudge, LiveSession and Progress already have ___recordID QUERYABLE in each, and whether all 22 types and their fields are in Production.
2. If any are missing in Development, add them with cktool import-schema to Development only (never Production), and tell me exactly what Deploy Schema Changes should then list.
3. Update docs/cloudkit-share-production.txt from the real export (drop "unconfirmed"), update docs/cloudkit-schema-deployed.txt, and make the schema check read Production through the token. It must say OK once I've deployed.
One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 11 · Merge the earlier profiles — done with 11b's finish on 14 Dec. (SYNC-REPAIR-PLAN §9), approved 1 Dec — Hein merge built 65a65769 (runs on the phone from the next build); Lenaigh reason line added; Household 2 removal waits on Hein's answer
```
One item: the earlier-profile merge, approved from the 1 Dec Copy check (build 20261130.1, Production, backlog 0). Make a fresh backup copy first, as on 21 Nov.
1. Earlier Hein (Household 2) → current Hein: move 2 weight readings, 2 habits, 6 meal logs, 4 water entries, 1 fitness day, 1 program draft and 1 own day. Skip anything that already exists for the same date (and same value) on current Hein. Don't move his 4 old planned weeks; they're stale.
2. Earlier Lenaigh has only 3 planned weeks and a buddy pair. First tell me why "same name and role in the current household" reads "no" (spelling, role, or she isn't in the current household). Do not remove her until I've answered.
3. Household 2 (3 meal plans, 68 shopping items, 1 buddy pair, gyms) is not used. After step 1, and only if step 2 shows Lenaigh is in the current household, remove Household 2 with its old planned weeks, meal plans, shopping items and buddy pair.
4. Never touch logged sets or sessions. Leave the 76 nameless BuddyFeed rows as they are.
5. Before/after counts in the Copy check, and a Release-safe path (it runs once, on my phone, from Me › Settings › iCloud sync, behind a confirm).
Unit tests on a copy of the store. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H2 · Household share lost Lenaigh on 1 Dec — 5710ac93: makeShare read the share with try? and replaced it on any read failure (since eafa0b52); now never replaces, stops with a reason
```
One item, read-only first. My Copy check on 20261201.1 (2 Dec): no sync errors, server counts match (SetLog 1116/1116, sessions 56/56), but:
• Nov 19 to Nov 21: "household share: 1 joined, 0 pending", "2 people on it".
• Dec 1 at 16:47:24 "Invite: household share ready, 1 people on it", then 16:47:49 "household share: 0 joined, 0 pending".
• "Waiting to send: 1 household".
So Lenaigh is no longer on the household share.
• At 16:47 on 1 Dec I tapped Invite for Lenaigh, because she didn't look connected (probably the missing recordName indexes, deployed 2 Dec). So Invite for someone already joined made a new or emptied share. Invite must check the existing share first: if she's on it, say so and offer "Send the link again"; never start a new share.
1. Find what at Dec 1 16:47 (build 20261130.1 or 20261201.1, around the Streak error and its retry) made the app create or reset the household share instead of reusing the existing one with Lenaigh on it. Say which code path and commit.
2. Fix it so the app never replaces or empties an existing share: it fetches the existing share by its record id, and if that fails it reports why and stops. Tests for: existing share kept on retry, after a save error, after relaunch.
3. Tell me whether Lenaigh's earlier share still exists on the server, and the simplest way to get her back: her opening the app, re-accepting the old link, or a new invite. Don't delete any share or zone.
4. Say what the 1 waiting household record is.
5. Copy check: show the share's participants by name with their status (owner, joined, pending, removed), and log any share create or reset with its reason.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 12 · Meals day numbers and the muscle-group chart — done (shared AdultMacroDays for Plan and Eat; median line in strength green)
```
One item: two screens from the 1 Dec review.
1. Meals › Plan: the capture shows four tiles (Kcal 1914, Protein 150 g, Carbs 191 g, Fat 68 g) with no name and no target, not the "Hein's day" rings with "of target" from 8f-fix. Find which build or path shows the tiles and make every path use the 8f-fix version: a name heading per adult, each number "of" its target, and the same look in Light and Dark. Never for a teen, nor in a household view a teen can see.
2. My stats › Strength › a group (Legs): the "Last 12 weeks" line is drawn in body blue; strength data is strength green #2F7A4C. It shows +220 % from the average of each lift's change against its first week, so one lift that started very light swings the whole group. Instead use the median lift's change, and label the axis "vs first week". With fewer than 4 weeks of data, show the teaching empty state instead of a line. Add week labels along the bottom (at least the first and the last). The caption reads "Typical lift change since its first week" (no "one-rep max" wording). Teens never see this chart.
Captures, Light and Dark, into Tools/agent-shots/visual-first/ with -after2 names.
One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 13 · Archive (merge, item 12, share fix) — 20261204.1 (821e6b96); schema OK live; release check fails on any TP_ name
```
Archive the next build from the latest commit (Review scheme, both containers), with a new build number (20261203.1 or later; 20261201.1 is already in TestFlight). A Debug build showing 20261201.1 is on my iPhone: say whether you installed it (you must not), and don't install anything on it. Before archiving: full Core and app unit suites, and the full UI suite once on a freshly erased simulator; fix real failures and report counts. Schema check must say OK to upload (read live). Release check: no review tools, no Replay onboarding, no debug seed data, no TP_ launch settings; the teen pending-goals switch is off. Open the archive in Organizer and STOP with the build number. Don't install on my iPhone.
```

## ☑ H3 · Invite link "share not found", and no Earlier profile row — ef4bef1c; build 20261204.2 (903e10c6): Core 1512, app unit 631, UI 380 + 16 passed on rerun; schema OK live, release OK. Open: Landi's phone has its own 2-person household and the app refuses the join (H4)
```
One item, two blockers on 20261204.1 from TestFlight. Correction first: the person who was on my household share is Landi (my wife, l••@me.com), not Lenaigh. Lenaigh is a profile in my household. Read H2's notes with that in mind.
1. Invite link: I sent Landi a new invite on 20261204.1. On her phone (20261204.1, Production, her own household with 2 people) every tap of the link fails: "Join error 11 unknownItem … share not found … fetching short token metadata for https://www.icloud.com/share/0feXlaN2…" (Dec 4 at 19:37, three times; the log says "link opened (with a share, with a session)"). My phone's last share log says "Household share: someone (owner); nobody else on it", and on Dec 2 at 21:53 it logged another "household share ready, 1 people on it".
   • Find which share URL the link carried and where it came from (a saved invite link from an older share, the Start together session link, or the current share). The link must always carry the current share's URL, read fresh from iCloud; a saved URL is never reused without checking it still exists.
   • Make sure Landi is added to the current share as a participant before the link is sent, and that the Start together link and the household invite use the same current share.
   • Copy check on both phones: the share's short URL token and when it was made, so we can match the link to the share.
   • Landi's side: "share not found" shows a plain message ("This invite has expired. Ask Hein to send a new one.") instead of the raw error, and is logged once, not three times.
2. Landi's phone has "Waiting to send (household): 1 · Streak streak-838D57B… · save · 0 attempts · queued Dec 4 at 19:38". Say why it has 0 attempts and make sure it sends.
3. No "Earlier profile" row: Copy check says "Earlier profile merge: not run yet (Me › Settings › iCloud sync, after a confirm)", but Me › Settings › iCloud sync shows only Try again now, Copy details and Copy check. Find what hides the row on a TestFlight build (Debug-only, a condition, or a different screen), fix it, and tell me the exact taps. It must show while an earlier household exists and the merge hasn't run.
Tests for each. Then archive the next build (new number, Review scheme, both containers), full suites, schema check (live) and release check; STOP in Organizer with the build number. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone.
```

## ☑ M · Moved to ~/Developer/TwoPlates on 12 Dec (a7476e20, HEAD 725240fb same as before, fsck OK, Core 1528/0, Debug sim build OK). Old iCloud folders renamed "(moved to Developer 12 Dec)", delete after 19 Dec. GitHub: scripts/push-backup.sh (filtered copy, fast-forward only, secret scan, redesign-2026 only; --push when Hein says push). 12 Dec follow-up: codesign valid after xattr -cr (iCloud Finder flags on the archive), app groups match, appex only in Extensions; the four UI classes 19/19 on Fix A (c95fba83); first push from the new folder: redesign-2026 at 987a522d (271 commits, no secrets). Re-archived as 20261206.3 from the new folder: no iCloud attributes, all checks OK; Hein uploads it
```
One item: move all TwoPlates folders out of iCloud Drive so the repo can be backed up to GitHub properly and codesign stops breaking.
1. Before anything: commit or stash nothing new; report git status, the current folder paths of twoplates-ios, Tools and Backups, and their sizes. Quit Xcode and the Simulator.
2. Make sure every file is really on the Mac, not an iCloud placeholder: brctl download on the three folders, then find them for any "*.icloud" files; if any remain, STOP and list them.
3. Copy (don't move) to ~/Developer/TwoPlates/ keeping them side by side so ../Tools paths still work: ~/Developer/TwoPlates/twoplates-ios, ~/Developer/TwoPlates/Tools, ~/Developer/TwoPlates/Backups. Use ditto (keeps permissions, extended attributes and the .git folder). Skip .build, DerivedData and other build output.
4. Verify the copy: git status clean and the same HEAD as the old folder, git fsck passes, file counts match (excluding build output), xcodegen generate, Core tests with the normal .build path, and one Debug simulator build with -derivedDataPath ~/Library/Developer/Xcode/DerivedData/TwoPlates. Archive builds come later; no archive now.
5. Update paths: Tools/backup.sh, any script with an iCloud path, ../Tools/design-drop (still read-only), and CLAUDE.md (remove the iCloud notes and scratch-path workaround, say where the folders live now). Commit.
6. Rename the old iCloud folders to "<name> (moved to Developer 5 Dec)". Don't delete them; I'll delete them myself after a week of working from the new place.
7. GitHub backup: check whether this clone can push to redesign-2026 without force (Screenshots/ is 800 MB in history; the earlier pushes came from a filtered copy). Report which it is. If it can't fast-forward, keep the filtered-copy method and make it one script, scripts/push-backup.sh, that builds the filtered copy from the new folder, checks for secrets (*.p8, *.p12, tokens, the Strava secret, .env) and pushes only to redesign-2026, never main, never force. Don't push yet; I'll say "push".
8. Tell me the exact command to restart you in the new folder.
One item only. Work in this chat, no helper agents. Run only the checks above, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H4 · Let Landi join with her own household on her phone — build 20261205.1 (8456f6c2 last); join tests Core 4, app 6, UI 1 pass; Core 1516, app unit 631→637, UI 375 + 7 on rerun; no schema change. Not yet run on two real phones
```
One item. Ruling: Landi belongs in my household; change the rule safely, reusing the item 11 merge code.
1. When a phone that has its own household opens a valid invite, don't refuse. Show "Join Hein's household? Your sessions, sets and records come with you." with a list of what moves and the counts.
2. Check first and report in the confirm: who the 2 people in her household are (name, role, sessions, sets). A person who matches someone already in my household (same iCloud user, or same full name and role) is merged, as in item 11. Anyone else: ask "Bring <name> too" or "Leave out" per person. Never guess.
3. Only after a fresh backup copy, with nothing waiting to upload, behind the confirm. Her old household stays (hidden, read-only) until Copy check shows "Joined Hein's household: done"; removal comes later as its own step, like 11b.
4. Never change or delete anything in my household except adding her records. Teen rules unchanged.
5. Copy check on both phones: before and after counts, "Household share: Hein (owner), Landi (joined)".
Unit tests on copies of both stores, plus a join test with an existing household. If it needs a new stored field, STOP and say so first (CloudKit deploy). Then archive the next build with the full suites, schema check (live) and release check. One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H5 · STOP-SHIP (closed 15 Dec: right household shown since 20261205.2): 20261205.1 shows the empty household — fixed ace5f7c4, 1502cb75, UI test fixes 584d3adb; build 20261205.2 (TwoPlates-20261205.2-h5.xcarchive, from 584d3adb): UI 392 + 5 fixed, app unit 641/0, schema OK live, release OK, appex only in Extensions, codesign strict OK. Open: Organizer Validate, Hein switches back on the phone, session audit text → docs/SESSION-AUDIT-5DEC.md. A second agent session also archived a 20261205.2 at 21:35: never upload that one
Agent found (5 Dec): no household-picking code changed; the stored "this phone's person" id now points at the earlier Hein (0 sessions). Writers: Use on this phone, end of first-run setup (first household in record order), join from first run, the re-point repair. "Earlier household" repair runs at launch (Copy check: not run yet). Ruling: show the household of the profile the phone was on until 20261205.1 (real Hein, latest session 5 Dec), not "most sessions"; never auto-switch, ask; launch-time Earlier household repair off, only behind a confirm; first-run setup never picks by order; add the read-only "Copy session audit" export. Go given.
```
HOTFIX, one item. Change and delete nothing in my data while you investigate.
Copy check on my phone, 20261205.1, Production, backlog 0:
- "Household 1 (shown) owned here: 2 people, 0 sessions"
- "Household 2 owned here: 3 people, 62 sessions" with Hein, Lenaigh and Landi, sessions from 6 Oct to 5 Dec (1 Dec Push, 3 Dec Legs with Landi and Lenaigh, 5 Dec Long run), meal plans 8, shopping 173.
- "Earlier profile merge: can't run: counts differ (3 weight readings, 2 approved)". That check saved us.
On 20261204.1 it was the other way round: the shown household had the 61 sessions and 1274 sets, and Household 2 had 0 sessions. So Household 2 is now my REAL household, and 11b as written would delete it.
1. Find the commit that changed which household is shown or called "earlier" (H3 or H4 most likely: household picking, join or share code). Report the cause before fixing.
2. Rule: the shown household is the one that holds the owner's logged sessions; store the chosen household id and never switch by creation order, record order or id. If two households both have sessions, ask me; never switch silently. "Earlier" means the other one, worked out the same way.
3. Say which household the 5 Dec Long run was saved to and on which build, and where a session logged on 20261205.1 would be saved now.
4. Guards on every one-time repair (earlier profile merge, Remove earlier household / 11b, Landi's Leave-out removal): refuse if the household or profile to be removed or emptied holds any session or set, or anything newer than 30 days; re-count right before acting, not from a saved count.
5. Copy check: "Shown household: <id short> because <reason>", session and set counts per household on one line each.
6. Hein says he has NOT done 62 sessions with TwoPlates. Copy check says imported 0 and Health workouts 0, yet several dates match his Garmin activities (4, 7, 10, 11, 20, 21 Nov; 27 and 30 Oct), and some days hold 5-6 sessions (18, 25, 27 Oct). Classify every one of the 62 sessions (read only) in a table: date, title, profile, where it came from (logged on the phone and which build if known, Health or Garmin import, debug or stats seed, UI test or simulator data, restored backup, created by a repair or merge), finished or abandoned, duration, sets with real load and reps vs empty sets, and duplicates (same day, same title). Save it to docs/SESSION-AUDIT-5DEC.md. Delete nothing; I'll decide per group.
Unit tests on a copy of my store with both households exactly as above: the household with 62 sessions is shown; every repair refuses to touch it. Then archive the next build with the full suites, schema check (live) and release check. One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H5b (closed 15 Dec) · Phone ran 20261206 = 20261205.1 renumbered by Xcode (15:02, 8456f6c2, no H5); H5 went up as 20261205.2 at 07:41 and sorts below it. Plan gate 50a10d53 (no new weeks/meals/shopping in a session-less household until chosen); Fresh start writes only the shown household. Stray in share: earlier Hein and Lenaigh member + 2 streak + 1 plan record (remove later, behind confirm). Standing rule: untick "Manage Version and Build Number"; every archive report names its commit. Next: Hein installs 20261205.2 from TestFlight Previous Builds; agent archives 20261206.1
(original prompt below)
```
One item. Copy check on my phone, 6 Dec, after installing 20261205.2. Change and delete nothing in my data.
1. Still the wrong household: "Household here: 2 people", the current Hein has 0 sessions, and the 62 sessions (Hein 58, newest 5 Dec) are still in "Household 2". The switch-back question did not do its job. Find out why (did it show, was its condition met: same name and role, newer sessions?), fix it, and also add a plain row in Me › Settings › iCloud sync: "This phone is on: <name>, <household>, N sessions · Switch to Hein (62 sessions, last 5 Dec)" behind a confirm and a backup copy.
2. At 07:45 the Earlier household repair ran: server count, backup copy SyncRepair-20261206-074536, then "skipped: someone else in the other household has sessions; nothing changed". Good that the guard held. Say whether it started from launch or from the button. If from launch, that breaks the H5 ruling: fix it.
3. "Waiting to send (household): 50" all queued at 07:45 with 0 attempts: 47 SessionSummary and 3 Streak. Say what queued them, for which profiles and sessions, and why 0 attempts (H3 fixed a Streak stuck at 0 attempts; is this the same cause?). They must carry the real Hein's ids, not the empty profile's. Hold them until item 1 is fixed, then make sure they send.
4. "Copy session audit": confirm where the button is on 20261205.2 so I can send it.
5. ADDED after the full Copy check: the phone runs "TwoPlates 1.0 (20261206)", not 20261205.2, and its Copy check has no "Shown household … because …" line, so it looks like a build WITHOUT H5 (ace5f7c4). The Earlier household repair also ran by itself at 07:45. Find who archived and uploaded 20261206, from which commit, and whether it contains ace5f7c4, 1502cb75 and 584d3adb. From now on only this session archives, and every archive's report names its commit.
6. Since 07:45 the empty household is growing: planned weeks 27 → 29, meal plans 12 → 13, shopping items 259 → 293. Say what creates them (week roll-over for the shown, empty Hein?) and stop new plan records in a household with no sessions until I've chosen the household.
7. Good: "Fresh start: wrote 5 member, 62 session, 5 streak and 1 plan records to the share container" at 07:45:40, and "Waiting to send" is now 0. Confirm those records carry the real Hein's ids.
Unit tests on a copy of my store as it is now. Then archive the next build with the full suites, schema check (live) and release check. One agent session only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H6 · Clean up the 62 sessions — ran 14 Dec 19:50 on 20261214.1 (60 → 17), fix in H6b by Hein's decisions (SESSION-AUDIT-5DEC.md), on 20261206.1 or later
REPLACED 6 Dec by a rule (Hein): remove lifting sessions under 45 min and runs under 19 min. Lifting length = first to last done set (so runaway timers don't keep junk; kept ones get trimmed). Shared Core "done set" rule (ticked with reps; PRs need load) fixes the prefilled flaw (HomeHousehold.swift:133). Confirm screen lists every session with a per-session Keep switch. 20261206.1 (af583c70) has the clean-up but shows the row on every household and may miss the 5 Dec Keep preset and the 3 Dec match; fixed after it, so run the clean-up only on 20261206.2. ONE-TIME ONLY (Hein, 6 Dec): the 45/19-minute rule is never a product rule; short workouts always count. The button shows only for household 62b2cb27 until done, never runs by itself, and the code goes in item 14's dead-code removal afterwards. Edge cases decided: 54 (20 Nov Legs) and 57 (2 Dec Legs) remove; 62 (5 Dec Long run, 13 min) is real, keep (switch preset to Keep); 17 and 49 remove.
```
One item: a one-time "Clean up sessions" in Me › Settings › iCloud sync, from my decisions in docs/design/SESSION-AUDIT-5DEC.md (copy it from design-drop). Session numbers are the rows of the audit I sent from 20261205.2; match each by start time, profile and title, and if any doesn't match exactly one session, change nothing and report.
1. Keep, untouched: 1, 6, 31, 33, 42, 43, 44, 45, 54, 55, 56, 60, 61, 62.
2. Keep and trim the end time to the last real set + 5 min: 3, 7, 11, 16, 20.
3. 3 Dec: move 58's real sets into 60 (Hein); mark 60 (Hein) and 61 (Lenaigh) as one together session; remove 58 and 59.
4. Remove (with their sets, exercise entries and household share summaries): 2, 4, 5, 12, 18, 19, 21, 22, 23, 26, 27, 28, 30, 32, 34, 35, 38 (test workouts); 8, 9, 10, 13, 14, 15, 24, 25, 29, 36, 37, 39, 40, 41, 46, 47, 48, 50, 51, 52, 53, 57 (empty); 17, 49; 58, 59. That is 43 removed, 19 kept.
5. Order: backup copy, nothing waiting to upload, server count matches, then one confirm screen listing every session by group with counts. Then recalculate PRs, streaks, week history and stats. Stats and PRs count only real sets (load and reps entered), never empty planned sets; check that rule in Core.
6. This is a list I chose, so the 30-day guard doesn't apply to it, but it may only touch the 62b2cb27 household and the sessions listed.
7. Copy check: before and after (sessions 62 → 19, sets, real sets), "Session clean-up: done", and the session audit again.
Unit tests on a copy of my store's shape. Then archive the next build (untick Manage Version and Build Number; name the commit). One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H6b · Restore from the clean-up backup — ran 14 Dec 21:19 (17 → 20, 535 sets; 3 still too long, trim by hand in item 16) — built 20261214.2 (archive from 87fd699d; restore 2efec79f, schema note 1de9d6e8; no schema change; Core 6, app 17 pass). Expected 17 → 20 (my 21 was wrong). Root causes: (a) span first-to-last done set; (b) trim only when end > last set + 30 min; (c) remove decisions never coded, non-lifting used elapsed time; (d) test data made Lenaigh a teen. Next: Hein uploads, runs Restore, sends Copy check (14 Dec clean-up removed 4 real sessions, trimmed none, kept 19 Oct Conditioning, 3 Dec not merged; see SESSION-AUDIT-5DEC.md "Result on 20261214.1"). 11b done the same evening

## ☑ 18 · Together sessions: each person finishes on their own — e9f4a0eb (same phone; tests on Fix A). Follow-ups 18-fix (Health only for the phone's owner) and 18b (two phones)
```
One item. On 3 Dec I trained with Lenaigh, switching between us. When I finished mine, the whole session ended (hers shows "ended early") and the session didn't show as trained together. Fix:
1. In a together session, Finish offers "Finish mine" (the other person carries on, their screen stays) and "Finish for both". The session ends when the last person finishes.
2. Each person's summary shows "Trained together with <name>" whenever both logged at least one set, whoever finished first.
3. Switching between people keeps each person's current exercise, set and rest timer (H1's rule per entry, now per person).
4. If the app is closed or the phone locks, both people's progress is kept and the session resumes for whoever isn't finished.
Tests: two people, finish one then the other; finish for both; lock and resume. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 18-fix · Only the phone's owner goes to this phone's Apple Health and Strava — 2fa52337, add46f96. Done: keep the 15 Nov teen rule (own phone, limited fields); extend the check to water, nutrition and body writes; list and offer to remove other people's workouts already in this Health
```
One item. Ruling: a session goes to this phone's Apple Health and Strava only if it belongs to this phone's own person. When Lenaigh (or anyone else) finishes her own session on my phone, by her Finish or by Finish for both, nothing of hers is written to my Health or Strava: no workout, heart rate, energy or route. Her session still saves in TwoPlates and syncs to the household. Check every Health and Strava write path (finish, Finish mine, Finish for both, the 30-minute auto-save, cardio and runs, edits after saving) and route them through one check. Teens never go to anyone's Health. Tests for each path with two people on one phone. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 18b · Together across two phones — 3d7b9ae1 (finish per person in existing fields, no schema change; older builds show a finish as an exercise called "Finished", so every household phone must update)
```
One item. Across two phones, when the host finishes, the other phone's shared live view closes while their own workout carries on. Make it match one phone: the other phone keeps its live view and shows "Hein finished · 58 min, 18 sets" in the strip; the shared session ends when the last person finishes on either phone; each person's summary says "Trained together with <name>" when both logged a set. If the host's phone goes offline, the other phone carries on and syncs when it's back. Tests with two simulators or the existing two-phone test setup. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 17 · Gym lookup is back — 83d844f7 (lost in 7ce3e8d5's three-card onboarding, 25 Oct; household only, not circles, decided 14 Dec). 17-fix ae2d9741: first-run kit from the found gym, captures in Tools/agent-shots/gym, button outline 5.45:1. First-run outlines 7e0427de: one shared token, lowest 1.13:1 → 4.58:1; OnboardingCheckRenders removed
```
One item: people could look up their gym by name and it's gone. Find in git history where gym lookup lived (search, the commit that removed or hid it, and why), then bring it back:
1. Me › My gym and the set-up screen "Where you train" (Gym) get "Find your gym": a search by name or address with Apple Maps search (MapKit local search, no API key, no partner approval), nearest first when location is allowed (When In Use only, asked at that moment, works without it by typing a town).
2. Picking a gym saves its name and place to the person's gym (existing fields; if it needs a new stored field, STOP and say so first, CloudKit deploy) and keeps the full-gym kit preset with "Change kit".
3. Buddies who pick the same gym see "Also trains here: Landi" only inside the household or circle, never public.
4. No gym names in exercise names. Teens: location never shown to anyone outside their household.
Tests: search with no location, pick and save, same-gym line. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W1 · Set-up: one question per screen, everywhere (workout issue 6) — 68f4dddd. W1b c0f8151c: first run's wear question is its own card (8 questions); Home keeps the saved gym
```
One item. "Your training · Step 2 of 4" (the older set-up, from Me › More settings › Start set-up again, and anywhere else it still shows) asks five things on one screen. Spec 35 decided one question per screen. Make every set-up path use the first-run cards (with the 7e0427de outlines and gym lookup), in this order: Level; Where you train (Gym preselects a full gym, "Find your gym", kit behind "Change kit"; Home and Both show the kit chips); Training days; What you wear (Apple Watch only if the watch app ships, "Heart-rate strap", "Just my phone"). Keep "Fine-tune later in Me › My gym". Answers already given are kept and shown selected; re-running set-up never resets logged data, programs or the household. Remove the old multi-question screen and its code once nothing reaches it. Teens: same cards, teen rules unchanged. Tests: every entry point opens the cards; answers kept; nothing reset. Captures Light and Dark to Tools/agent-shots/setup/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W2 · Skip or change today's day (workout issue 3) — done 14 Dec (Repeat this week next week; target-date guard; teen 2 RIR on easier days; 60 s test wait is the drag lift, not the app); spec mirrored to the website copy
```
One item. Home's "Next in your program" card and each day on Train get "Change" with:
1. Swap with another day this week (lists the remaining days with their minutes).
2. Something easier instead (same minutes and zone on another machine or a walk for cardio; same muscles at lighter load for lifting).
3. Shorter version (20, 30 or 45 min with the single time estimator).
4. Skip today (marked skipped, not missed; no guilt copy).
Rules: a swap reorders within the week and never puts two hard leg days or two long runs back to back; a skipped day is not carried into next week (no doubling up); after 2 skips in one week offer "Move the rest of the week" (the program's extra-weeks setting), never automatically. Store it in the planned week's existing data if possible; if it needs a new stored field, STOP and say so first (CloudKit deploy). Same for teens. Add the rule to docs/periodisation-engine-spec.md (I'll mirror it to the website copy). Tests for each choice and each rule. Captures Light and Dark to Tools/agent-shots/change-day/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W3 · Built and Quick start workouts count (workout issue 4) — 37a61a8a (3-set threshold for the 48 h suggestion accepted); spec mirrored
```
One item. Every built or Quick start session always counts toward the week: sessions this week, streak, week balance and muscle sets. It also counts as a program day when it covers that day: at least about 70 % of the planned day's hard sets land on the same muscle groups (lifting), or the same minutes and zone (cardio).
1. Matches today's day: mark it "Done your way".
2. Matches another day this week: ask once at the end "Count it as Thursday's Legs?" (uses W2's swap).
3. Matches nothing: it's an extra and the next program day stays next; if it hit muscles planned in the next 48 h, suggest the lighter version of that day.
Lifting never counts as a run day and the other way round. Program lifts only progress when that lift was actually done (done-set rule). Copy: replace "Today's program stays untouched" with "It counts toward your week, and as a program day if it covers one." The finish summary says what it counted as, with Undo. No new stored field if possible; else STOP first. Add the rule to docs/periodisation-engine-spec.md. Tests for the 70 % match, each case and Undo. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B · Build 20261214.1 from 8ac27eaa (Review scheme) — Core 1585 (trademark word in gym search fixed, c2d61e77), app unit 699/0, UI 408 + 1 (DeleteEverything share-sheet wait, fixed 20ac63a1); codesign strict OK, app groups match, share 116/116 live, store: only addGym helper removed, no deploy (recorded 8ac27eaa); release check OK; captures in Tools/agent-shots/day-cover; pushed redesign-2026 at cd2ae9ce. Next: Hein uploads (untick Manage Version and Build Number) and runs H6, 18-fix list, 11b on the phone

## ☑ W3b · Finish card polish — 7c756ce6 (no schema change; keep/closed/redo remembered on the phone only; 10 captures in day-cover/). Open: a unit test for the Time tile hiding under 1 min, in the next full round
1. Actions sit left-aligned under their line, one row, 24 pt apart. Count it as a filled accent capsule (the main choice), Keep it as an extra as text. Undo stays text.
2. Easier suggestion: "Make Tuesday lighter" (does what Something easier instead did) and "Keep Tuesday as is" (closes the line). Names the actual day.
3. After Undo: the extra line plus "Count it as today's Upper · press" so it can be redone.
4. Time tile: hidden under 1 min (three tiles become two). Captures seed a real duration (52 min).
5. Re-capture the 8 states plus the after-Undo redo to Tools/agent-shots/day-cover/.

## ☑ W4 · Quick start: per-person panels and a proper lineup (workout issue 1) — ca9f0902 (Core 1592/0; Lineup checker; spec "Quick start lineups"; captures quick-start/). Decided 15 Dec: teen up to ~12 min shorter beside an adult is fine (test allowance 15 min stays)

## ☑ W4b · Quick start 75+ min — 32d0508c (adult 60 → 75+: Push 53 → 60, Pull 51 → 57, Legs 59 → 75; teens unchanged). Per-muscle cap 10 hard sets per session, accepted 15 Dec; spec mirrored
```
W4b · Quick start 75+ min. Push, Pull and Legs top out at about 53, 51 and 68 min, so 75+ builds the same day as 60. For adults only on 75+: one more set on each accessory and isolation move (never the main lifts), and 3 min rest on the first main lift; still one exercise per swap group, still the per-muscle session cap. Show the honest "about N min", never pad with a duplicate pattern. Teens: 75+ builds the 60 day. Tests: 75+ adult longer than 60, teen equal, caps hold. Captures to Tools/agent-shots/quick-start/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W6 · Program days cover the required patterns, from each person's next block — 07df04f1 (1,440 profiles pass; old-code fingerprint identical; hip thrust not a hinge and superset placed by its later half, both accepted 18 Dec; Pick a goal programs excluded, week-level check in the next full round); spec mirrored
```
W6 · Program days cover the required patterns. Generated weeks fail the lineup checker: Pull has two rows or two pullovers, Legs has a leg press plus a second squat and a leg extension with no hinge or single-leg move. Programs are not Quick start, so a second move of one pattern is allowed (bench plus fly, a second row) as long as the required patterns are there. Rule: Pull = a vertical pull (never a pullover as the only one), a row, a rear-delt move; Push = a horizontal press and an overhead press; Legs = a squat or leg press, a hinge, a single-leg move. Never the same exercise twice in a day. Main lifts first, isolation last. Teens: teen table, teen-safe moves, 2 reps in reserve. Apply only when a person's next block is built; current blocks and their progressions stay as they are. Spec section in docs/periodisation-engine-spec.md. Tests: every generated program day for each goal, adult and teen, gym and home, passes; a current block is untouched. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```
```
One item. Quick start's preview (Pull, 45 min, two people) is a plain text list, and the lineup is wrong: my Pull had two curls (Kettlebell Curl and Barbell Curl) and no vertical pull; Lenaigh's had two curls and Dumbbell Upright Row (a shoulder move).
1. Lineup rules in Core, for Quick start and any generated day: Pull = a vertical pull, a row, a rear-delt move, then at most one biceps move per 45 min; Push = a horizontal press, a vertical press, a chest or shoulder accessory, at most one triceps move per 45 min; Legs = a squat or leg-press pattern, a hinge, a single-leg move, then hamstring or calf. Never two from one swap group (8c-fix). Upright rows never in Pull. Teens: teen table and teen-safe moves only.
2. Layout: one panel per person (Spec 37 panel, or the current card until item 15), each with exercise thumbnails, sets × reps right-aligned, and that person's minutes.
Tests: lineups for Pull, Push and Legs at 30, 45 and 60 min for adult and teen, no duplicates, rules hold. Captures to Tools/agent-shots/quick-start/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W5 · Connections: launch only what can ship now (workout issue 2) — f86c8bb4 (BLE strap kept, built; Watch row only when the build has the watch app; Strava behind a new review switch, absent in Release; release check guards the old list). Website FAQ (main twoplates.html:371) reworded in the prototype copy; Hein's website agent copies it to main

## ☑ W5b · Garmin CSV import row: no brand logo — 4519cc02 (moved to Bring your data, file icon, empty-state line fixed)
```
W5b · The "Garmin Connect export" row under Files: keep the working CSV import, but move it into "Bring your data in", name it "Import a Garmin Connect CSV export" (naming the source is fine), and use our generic file icon instead of the blue "G" square. No other change. Capture Light and Dark to Tools/agent-shots/connections/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```
```
One item. Me › Connections lists things that need partner approval. Launch list:
1. Keep Apple Health.
2. Bluetooth heart-rate sensor (the standard BLE Heart Rate profile: Polar, Wahoo, Garmin, Coros and WHOOP broadcast; no API approval).
3. Apple Watch only if the watch app ships in this version; otherwise hide it (Watch heart rate still arrives through Health).
4. Remove the "Soon" list (Strava, Garmin Connect, Polar Flow, WHOOP, Oura, Withings, Coros, Suunto). Replace it with one line: "Use Garmin, Polar, WHOOP, Oura, Withings, Coros or Suunto? Turn on their Apple Health sync and TwoPlates reads it from there."
5. Strava stays behind the review switch until Strava approves the app; never shown in Release builds.
Match NARRATIVE §4: no Garmin, Strava or Watch promises. Check website copy, App Store text drafts and in-app copy for promises and list them. Tests: Release build shows only the launch list. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 11b · Earlier household a45e998b — ran 14 Dec 19:52 on 20261214.1: removed, 15 items moved to Hein, 8 share records deleted; rewritten by id 14 Dec and built in 20261213.2 (676f271e): moves Hein's own entries to real Hein, removes a45e998b and the share strays, behind one confirm on the phone. Waits on Hein running it after the session clean-up
```
One item: the last step of the earlier-profile merge. The 5 Dec Copy check (20261204.1, Production, backlog 0) says the earlier Lenaigh is "no (same first name, different full name (Lenaigh now, role adult))", so she is in the current household under her full name. Approved: run this only after "Earlier profile merge: done" shows in Copy check.
1. Behind a confirm in Me › Settings › iCloud sync › Earlier profile, after a fresh backup copy and only with nothing waiting to upload: remove Household 2 with the earlier Hein and earlier Lenaigh profiles, their 7 old planned weeks, 3 meal plans, 68 shopping items, the buddy pair and its gyms.
2. Check first that Household 2 still has 0 sessions and 0 sets, and that the earlier Hein has nothing left but the records the merge skipped; list those skipped records in the confirm text. If anything else is there, change nothing and report.
3. Never touch the current household, logged sessions or sets, the 76 nameless BuddyFeed rows, or any share or zone.
4. Copy check: before and after counts (households, people, sessions, sets, planned weeks, meal plans, shopping items), and "Earlier household: removed".
5. Small fix: "Shares (last read)" shows the owner as "someone"; show the household owner's own profile name (Hein) when iCloud doesn't give a name.
Unit tests on a copy of the store. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B2 · Build 20261218.1 from 2e400b48 (Review scheme; schema note 41484b4e) — Time tile test a102a102; 75+ capped at 90 min (406054e7); Core 1604/0, app unit 2243 + 5 stale (pass alone), UI 416 + 1 (SupersetUITests: W6's cap cuts Leg day's A1 to 1 set); codesign OK, no deploy; release check FAILs on the Review archive as expected (App Store needs the Release scheme); pushed redesign-2026 at 80555a90. Not uploaded: wait for W7's build. Pick a goal week check: all 52 miss a pattern (Tools/logs/w6-goal-weeks.txt) → W8

## ☑ W6b · A superset half cut to 1 set — 9a64d8f5 (cap drop; required moves keep 2 sets; same moves every week; one-bar UI test with a teen partner passes); spec mirrored 19 Dec. Open: deload 1-set accessories → W6c; teen intro week 1 set kept (decided 19 Dec)

## ☑ W6d · Deload RIR ≥ 4 as §6 says — 93eda6c6 (deload, taper, Lighter week; applied last; power move keeps its sets, accepted 19 Dec); §6 mirrored
```
W6d · Deload weeks give RIR 3–4, but §6 says RIR ≥ 4 for every deload set, and that is what lets a deload week carry up to 71 % of the sets. Make every deload set RIR 4 or more, adults and teens (teens only get easier, never harder), program weeks and saved programs' Lighter week. Newly generated weeks only. Tests: every deload set across the generator grid has RIR ≥ 4; non-deload weeks unchanged. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W6c · Deload: accessories round up — 75d62739 (adults min 2; teens unchanged; up to 71 % accepted 19 Dec); §6 mirrored
```
W6c · Deload rounding. Deload weeks halve sets rounding down, so an adult's 3-set accessory becomes 1. Change for adults only: main lifts keep halving rounded down (at least 2 sets); accessories and isolation round up (3 → 2, 4 → 2). Loads and RIR ≥ 4 as §6. Teens unchanged: a 2-set accessory in their intro week stays 1 (technique practice; raising teen volume needs the panel). Apply to newly generated weeks; stored weeks stay. Update §6 in docs/periodisation-engine-spec.md. Tests: no adult deload day has a 1-set move; deload volume stays 50–67 % of the week before; teen weeks unchanged. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```
```
W6b · When W6's 10-set cap leaves any move with fewer than 2 sets, drop that move. If it was half of a superset, the other half becomes a straight set with its rest. Never show a 1-set accessory. Update SupersetUITests to a day where both halves keep their sets, and add a Core test for the drop. Program days and Quick start alike. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W8b · Goal-day slot fixes — 201bcc0e (upright rows out of pull slots everywhere; teen home hinge 219/240 loaded, 0 drill; hinge rule new programs only, accepted 19 Dec); spec mirrored
```
W8b · Two slot fixes from W8. 1) An upright row (any kit) never fills a pull or rear-delt slot on any day, program, goal or Quick start; on teen gym weeks "Pull and rear delts" picked a Dumbbell Upright Row. Use a face pull, reverse fly or rear-delt row from the person's list. 2) Hinge slot for a teen at home: prefer a back extension or single-leg Romanian deadlift when the kit allows; the Hip Hinge Drill only when nothing else fits. Tests: no upright row in any pull or rear-delt slot across the grid; teen home hinge picks a loaded hinge when the kit has one. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W8 · Pick a goal programs: balanced weeks — 824c7176 (132 weeks pass, 24 exempt; short-and-sharp exempt as timers, accepted 19 Dec; frog pump not a hinge, farmer carry core on goal days); spec mirrored
```
W8 · Pick a goal programs: balanced weeks. Your week check (Tools/logs/w6-goal-weeks.txt) shows every program misses a pattern. Rules, for each person's next block only (a program already running keeps its days):
1) General programs (back-to-it, full-body-45, lean-and-strong, move-together, bodyweight-strength, service-ready): the week covers all 8 patterns. Add the missing ones to the day that already trains that area (lean-and-strong "Upper · press" gets a vertical pull or it moves to "Upper · pull"; bodyweight-strength "Pull" gets a rear-delt move).
2) Focus programs (bigger-arms, strong-shoulders, glutes-and-hinge, core-that-holds, first-pull-up): keep their focus, but every week also holds maintenance for the rest: a squat or leg press and a hinge once each, and a row or vertical pull for any week that presses.
3) Every program that presses has a rear-delt move in the week.
4) move-freely (mobility) is exempt. short-and-sharp: check first whether its moves are untagged (all 8 missing looks like tagging, not design); fix the tags, then apply rule 1.
5) Teen and home rows: fill from the teen-safe and home kit lists; where the library has no teen-safe home hinge, use the Hip Hinge Drill.
Keep day names and lengths; if a day runs over its length, drop the lowest accessory first. 10-set cap stays. Re-run the week check: all pass except move-freely. Spec note in docs/periodisation-engine-spec.md. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W7 · Quick start "add as you go" dead end — a89d4c0e; build 20261218.2 from 143df060 (schema note f1ea9cad, no deploy). Root cause: buddy Quick start kept the plan id, so the set screen treated it as a program day (since 20261114.1, f1ecff34); tests only started empty alone. Open: a UI test for the one-bar shared list, next full round
```
W7 · Quick start "add as you go" is a dead end. On my phone (two stations, Hein "Your turn") the workout page is blank apart from a cut-off "Swap in exercises from… in." line, and the ⋯ menu has Finish early, Add a finisher, Notes, Restart, Move or skip day, but no Add exercise. First find the root cause and say which build it started in and why no test caught it.
Fix: 1) an empty workout shows a clear empty state per person: "Add your first exercise" as the main button, plus "Pick from your program" if there is one; 2) "Add exercise" is always in the ⋯ menu (top of the list, not under More) for every session type; 3) "Move or skip day" is hidden for Quick start and built sessions (they aren't a program day); 4) the cut-off line is replaced by the empty state. Two stations: each person adds their own; one bar: one shared list. Tests: a UI test that starts Quick start with add as you go, alone and two stations, adds an exercise for each person, logs a set and finishes. Captures Light and Dark to Tools/agent-shots/quick-start/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B3 · Build 20261219.1 from 1fdf8854 (on W8b 201bcc0e, Review scheme) — 24 UI classes pass first time (1 h 46 min); codesign OK, app group OK, no deploy; release check FAIL as expected, same strings as 20261218.2. Core 1625/0 (1 skipped), app unit 2271/0 (64 self-skipped, StoreKitPurchaseTests excluded); backup twoplates-20261219.bundle; pushed redesign-2026 80555a90 → 346573e9, no secrets. Next: Hein uploads, then Landi joins

## ☑ Landi joined from her own phone on 20261219.1 (19 Dec) — confirm screen fine, join worked

## ☑ H7 · Session invite spun forever — 4489975c (the "already in the household" branch never closed its request, since 20261114.1, every invite since 20261204.2; confirm "Train with Hein · …", 15 s limits and watchdog, both phones log the steps). HomeSyncLine import 585bb970. Not yet on phones: build after C1
```
H7 · Two-phone session invite is a dead end. Landi has joined my household from her own phone (20261219.1 on both). When I invite her to start a session together on two phones, her phone opens TwoPlates from Messages and shows a sheet "Opening the invite…" with a spinner that never ends; nothing else happens. First find the root cause (which step never answers: link parse, share accept, record fetch, or a missing handler for the session-invite link type, as opposed to the household invite) and say since which build. Fix: the invite opens to a confirm ("Train with Hein · Upper body · Join") and joins the session on her phone per 18b; any failure stops within 15 s with a plain reason and a Try again / Close, never an endless spinner. Add the steps to Copy check's "Invite and join steps" (sent, opened, accepted, joined, or the failure) on both phones. Tests: unit tests for the session-invite link and the 15 s timeout; a UI test that opens a session-invite link on a second simulated member. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ C1 · Say "buddies", not "household" — f5ed93cc (code, model, CloudKit names, product IDs, plan key, grocery aisle "Household", Copy check lines and guardian wording kept); side fix 3ef6b450 (session confirm icon now a dumbbell). InviteSheet.swift unused → item 14. Website legal text still says household (website agent, later)
```
C1 · Not everyone you train with lives with you. Settings already says buddies; make every user-facing word match: "Join Hein's buddies" (not household) on the invite and confirm screens, "Your buddies" for the group, "Invite a buddy". List every user-facing string that says household (in-app, notifications, invite link page text in the app, App Store drafts) with file and line, change them to the Settings wording, and show the before/after list. Code names, model names and CloudKit record types stay exactly as they are (no schema change). Guardian and teen wording keeps "guardian". Captures of the invite, confirm and Settings screens, Light and Dark, to Tools/agent-shots/buddies/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B4 · Build 20261219.2 from 32988ce7 (Review scheme) — 15a, H7, C1; Home tile tap regression from 15a fixed c36eb937; invite links https://gap-apps.com/twoplates/join (AASA and Apple CDN cover it, entitlement applinks:gap-apps.com); codesign OK, no deploy; pushed redesign-2026 346573e9 → f5690631. Next: both phones, session invite test

## ☑ S1 · The set page never moves under your finger — 81139ac4 (Undo and rest in the floating layer above Log set; Go band takes the rest bar's place; Undo gets a fresh 5 s after a hand-over; SetPageStaysPutUITests 8/8; captures panels/40–51 L/D). Accepted 24 Dec: Undo may cover Remove set for up to 5 s after a hand-over. XL rest bar → S2
```
S1 · About 5 s after a set is logged, the Undo line goes and the set page drops about 66 pt, so a field can move under my finger mid-tap. Nothing on the set page may move when the Undo line or the rest bar comes or goes: show the Undo line in the floating layer above Log set, like the rest bar, or keep its space, whichever matches §4 better (say which). Check one person, Same workout, two stations and one bar. UI test: the reps field's frame is identical before, during and after the Undo line and the rest bar, in each mode. Captures Light and Dark to Tools/agent-shots/panels/ (continue the numbering). One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ V2 · Taking turns on two phones — 8e4da1c3 (each phone shows and logs only its owner's sets; not-your-turn bar; Your turn banner, haptic, sound, time-sensitive notification and Live Activity; top line names the other person; in-app delay 0.06 s, real iCloud delay logged in sync details; teen notifications carry no load). Spec mirrored 31 Dec. Open: agent called Landi a teen (she's an adult) → checked first in V2b; her Home may list Hein's synced open session → in V2b
```
V2 · Two-phone test on 20261230.1 (30 Dec, Arms, "one bar · taking turns"): Landi's Join worked ("Train with Hein · Arms" → Join), but then both phones showed exactly the same screen, and when I logged my set the turn swapped with no alert, sound or vibration on her phone, so she didn't know it was her turn. First, report: what each phone shows after Join in taking turns (is her phone mirroring my set and my loads?), which phone may log which person's sets, and how the turn reaches the other phone (path and delay). Then: 1) On two phones each phone is its owner's: Landi's phone shows Landi's set with her loads from her own history; mine shows mine. A phone never logs the other person's set. 2) Not your turn: your phone shows "Hein is lifting · you're next" with your next set (load × reps) and the rest ring, no Log button. 3) Your turn: the screen switches to your set with a clear "Your turn" banner, a haptic and the system sound (respecting silent mode); if the app is in the background or the phone is locked, a notification "Your turn · Kickback 12.5 lb × 12" and the Live Activity updated, posted when the shared session change arrives (no new entitlement or server; if a time-sensitive notification needs a new entitlement, say so and don't add it). 4) The top line on each phone names the other person and their progress ("Landi · Kickback · set 1 of 3"), never yourself. 5) Same on one phone stays as today. Report the measured delay from my Log set to her "Your turn" on two simulators or with the shared record faked. Tests: UI for not-your-turn → your-turn on the second member's phone (banner shown, Log appears, loads are hers); unit test that a phone refuses to log the other person's set; notification content test. Captures Light and Dark to Tools/agent-shots/two-phones/. No schema change; if needed STOP and say so. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ V2b · A buddy is asked in the app, not by text — 41c5df65 ("Landi is a teen" was a made-up P3 test teen, renamed Tom; no real data wrong; buddy's Home no longer offers Hein's planned session as her Carry on; in-app ask with Join card and notification; 30 s / 2 min link fallback, time-based only, accepted; no schema). Spec mirrored 31 Dec
```
V2b · First, before anything else: your V2 report says Landi is a teen. Landi is my wife, an adult. Report where that came from: a test seed, or the real household's profile (birth year) as Copy check or the store shows it. If a real profile in household 62b2cb27 has the wrong age, STOP and tell me; don't change it yourself. Then: also fix that a buddy's Home lists my synced open session as her own resume card; she sees the Join card instead. Then the item: once someone is my buddy (joined, with their own phone), starting a session or a program with them should need no text message. A text invite is only for the first time, to become a buddy. 1) Start session or Quick start › with a buddy who already joined: no share sheet. Their phone gets the Join card on Home and Train (from H7b) and a notification "Hein started Arms with you · Join", using the same path as V2's "Your turn" notification. Tapping it opens the Join sheet. My screen shows "Asked Landi · waiting", then "Landi joined". 2) "Do this program with…" works the same way (19b-fix's card plus the notification). 3) Fallback: on my side, "Send a link instead" (H7b's link with the session) for a buddy who hasn't opened the app on a new build or whose phone hasn't synced after about 30 s; also offered automatically if no answer in 2 minutes. 4) Not a buddy yet, or a profile on my own phone: as today. 5) Teens: a teen is only asked by someone their guardian approved (Spec 31); a session ask to a teen also shows on the guardian's phone as today. Copy check logs "asked in app" / "joined" / "fell back to link". Tests: UI for start with an existing buddy (no share sheet, waiting line, card and notification on the second member, Join), the fallback after the timeout, and a teen ask. Captures Light and Dark to Tools/agent-shots/two-phones/. No schema change; if needed STOP and say so. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ V1 · Set screen look — 10f8d0a6 (pictures in a rounded tile of their own backdrop colour, Light and Dark; every mode opens with the set to do now fully on screen, folding the picture into the short header; pull down brings the big picture back; "Shoulders · also triceps · Main lift ›" replaces the bare label; captures panels/62–65+). Decided 31 Dec: keep the fold and pull-down; Hein judges at the gym whether the picture is missed (if so: the short header's thumbnail opens it). Lists and Pick a goal tiles not checked by eye → B8 captures
```
V1 · From my set screen on 20261230.1 (30 Dec): 1) The exercise picture sits in a grey box with soft edges inside the white panel, so it looks pasted on. Make the pictures sit cleanly on the panel in Light and Dark (a rounded tile in a matching fill, or the background matched to the panel), the same everywhere pictures show (set screen, Up next, lists, Pick a goal). 2) In this mode the picture is very large and pushes the set to do now down, so its box runs under Up next and its bottom edge, suggestion and Remove set are hidden: the set to do now must be fully on screen when it opens (S2's rule applies to every mode, including one person and two phones; use the short header or a smaller picture). 3) "Muscles worked" is a label with nothing after it: show the muscles (primary, secondary) or remove the label. Captures Light, Dark and XL to Tools/agent-shots/panels/ (continue the numbering), one person, two phones and Same workout. Run only this area's tests including SetOpensInView and SetPageStaysPut. One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ Q1c · Holds everywhere, and the clock follows the session — af80f7d9 (seconds on phone, Watch, Live Activity, history, charts, PRs, reviews and feed; hold and carry records by longest at the same load; HoldTimerUITests L/D; amber point moves with each added or removed set; Watch screens compiled, not run on a Watch). Spec mirrored
```
Q1c · Finish Q1b's holds and fix the session clock. 1) A logged hold or carry shows in seconds everywhere, never "× 30": the Watch, the Live Activity, history and its charts, PR lines and the session overview. A hold's PR is the longest hold at that load (or bodyweight); a carry's PR is the longest carry at that load. 2) The hold timer on the set screen: a UI test that Start timer counts up and Stop writes the seconds into the set, and that Log set logs it; captures Light and Dark to Tools/agent-shots/panels/ (continue the numbering). 3) The session clock turns amber past the planned estimate, which is fixed at the start. When a person adds or removes sets or exercises, the amber point follows the session as it now stands (estimate of the current rows), so adding sets never makes the clock look like you're late. Teens: unchanged. Tests for 1 and 3. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ Q1b · Arms follow-ups — ba71a11a (Arms rule from the next block via a per-program mark, 576 pre-Q1 Arms days rebuild identically; holds and carries in seconds with a set timer, stored in the existing reps fields; nothing blocks adding or removing during a session; a teen may add sets past the teen table, no warning). Decided 31 Dec: carries timed only at launch (distance later); the teen extra-set question goes to the panel; Watch, Live Activity, history and PR lines in seconds, the hold timer UI test, and the amber clock → Q1c. Spec mirrored
```
Q1b · Three things after Q1. 1) Programs already running: you said their future Arms weeks will show the new lineup. That breaks L1 (a block keeps the exercises it started with). The new Arms rule applies from each person's next block; the current block keeps its Arms moves unless one is unsafe for the person. Core test: a running block's Arms day is identical before and after Q1; the next block uses the rule. 2) Timed holds: Dead Hang shows "3 × 10–15" reps. A hold is planned and logged in seconds ("3 × 20–40 s", with a timer on the set), and carries by distance or time. List every library move that is a hold or carry and how it shows today; fix all that show reps. Teens: the teen table's hold times if it has them, else the adult rule, no teen rule change. 3) Report only, no change: confirm that during a session a person can always add or remove sets and exercises beyond or below the plan, whatever the planned minutes, and that the time estimate just updates; nothing blocks it. Say exactly what happens for a teen who adds a set past the teen table (blocked, warned or allowed), without changing it. Tests for 1 and 2. Spec: one line each under "A block keeps its exercises" and "Quick start lineups → Arms". One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ Q1 · Arms lineups balanced — 70d736ed (Engine/ArmsLineup.swift: triceps ≥ biceps, forearms 1 up to 60 and 2 from 75+, an overhead triceps move from 45, triceps first then alternate; 75+ is 3/3/2 = 8 moves, New and teens 2/3/1; body-only counts dips and diamond push-ups as triceps; V3 seed now a real 45-min day; spec in the iOS copy). Decided 31 Dec: Arms days may be shorter than the minutes (60 ≈ 45, 75+ ≈ 60), shown honestly, no padding; the person adds sets freely. Open → Q1b: running programs must keep their block (L1); Dead Hang shown as reps
```
Q1 · Arms Quick start (adult, gym) is 2 biceps / 2 triceps / 2 forearms at 45 min and adds a third biceps move at 60. As a coach: triceps are the bigger part of the arm, and two forearm moves in 45 minutes is too much. Rule for an Arms lineup, all lengths, adults and teens, gym and home: triceps moves ≥ biceps moves; at most 1 forearm move up to 60 min (2 from 75); no two moves of the same variant family back to back (alternate biceps and triceps, or pair them as a superset where the level allows); at least one overhead triceps move from 45 min (long head). So 30: 1 biceps, 1 triceps (+1 forearm if it fits); 45: 2 biceps, 2 triceps, 1 forearm; 60: 2 biceps, 3 triceps, 1 forearm; 75+: 3 biceps, 3 triceps, 2 forearms. Same rule for an Arms day in a program. Also fix the V3 test seed (three curls) to a realistic, balanced lineup so captures show what the app really builds. Teens: teen-safe moves and the teen table, no rule change. Core tests: across kit and lengths the counts hold; no two biceps in a row. Spec: add the rule under "Quick start lineups" in docs/periodisation-engine-spec.md. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ Q2b · Superset halves get the same sets — 3f0e0d66 (cause: c920e641's give-time-back added a set to one half; Q1's Arms rule also leaked into muscle-pair splits via the weekly balance, fixed by building the week first and then replacing Arms days, ArmsLeakTests holds it at 0; 5,299 pairs all equal, 23 split; curl never changed, test description fixed). Decided 31 Dec: hand-made pairs keep each exercise's own sets. Spec mirrored
```
Q2b · SupersetUITests.testThePullDayGetsAGeneratedPair now gives A1 Dumbbell Seated Rear Delt Fly 3 × 12–15 and A2 Dumbbell Incline Curl 4 × 12–15; in B8 (839b964c) the pair had equal sets and the curl was a hammer curl. 1) Root cause first: bisect 839b964c → af80f7d9 on that test's seed and name the commit that changed the Pull day. Q1's Arms rule must only touch Arms days, and Q1b's seconds only holds and carries; if either leaked into a Pull day, fix the leak and say how many non-Arms days in T1's 4,500-profile sweep changed because of it (must go back to 0, apart from holds now in seconds). 2) Rule, as a coach: the two halves of a superset always have the same number of sets. The pair takes the main half's sets; the partner matches if the muscle cap and the level allow, else the pair is split back into two straight rows. Same for teens, within the teen table. Core tests: across the sweep every pair has equal sets; the leak test from 1. Then update the UI test only if the curl choice changed for a good reason (say which). Spec: one line under the superset rule in "The minutes are a guide". One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ Q2 · Three UI classes after the folded set page — ad49a11f (tests only: ExerciseTabs, SetMenuAddRemove, Superset pull down first; panel identifiers listed; SetScreenPage fixed). Stopped on a real change: the Pull day pair now has uneven sets (3 vs 4) and a different curl → Q2b
```
Q2 · B8 said SupersetUITests, SetMenuAddRemoveUITests and ExerciseTabsUITests tap All exercises right after opening a session and probably need the same pull-down as the five you fixed in b33fce71. Run the three, fix the tests the way you fixed the others (as a person would), and check no other UI class reaches for something the folded page hides: search the UI tests for the big picture, All exercises and set-1 picture identifiers and list each. Tests only, no app change unless a real break shows; if so, STOP and say so. One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B8 · Build 20261230.2 from 839b964c (Review scheme; pushed filtered 589e1ff0) — schema OK (store unchanged since dc757fae, share 116); Core 1720/1720; app unit 731 (63 skipped; SourceGuard caught a drawn-figure symbol in the Your turn banner, now a dumbbell, b33fce71); UI 18 classes 139/145 first run, all 6 pass on rerun after test fixes for the folded page; picture tiles checked L/D 66–69, no grey box; release check same 14 strings, no TP_ hooks; pushed 1287bc37 → 589e1ff0. Arms lineup 60 min adds a third biceps → Q1. Three UI classes not run → Q2. Next: Hein uploads, both phones
```
B8 · Quick build for both phones (Review scheme). First scripts/schema-check.sh; if it isn't OK to upload, STOP and tell me (if it flags a model file for a method-only change, diff stored properties as in B7 and add the dated note). Then, each step building first: the full Core suite and app unit suite; UI only for the classes touched since B7 (two phones and Your turn, in-app ask, Join sheet, session invite, program share, programs stop/delete and Update19, SetOpensInView, SetPageStaysPut, together sessions, Same workout, StartOptions, set screen rounds); list the classes you ran. Fix only what this round breaks. Also: (a) captures Light and Dark of an exercise list, Up next and Pick a goal rows, to check V1's picture tiles by eye (Tools/agent-shots/panels/, continue the numbering); (b) list Landi's full Arms Quick start lineup from V3's capture, exercise by exercise with its main muscle, so I can check the biceps/triceps balance. Then archive with a new build number, codesign strict, app groups, appex only in Extensions, the share container live check, and the release check (FAIL expected on Review: list the strings; confirm none is new and no TP_ debug hook is in it). Back up, push redesign-2026 with scripts/push-backup.sh --push. Report the commit the archive came from, the build number and every count. Don't install on my iPhone. Work in this chat, no helper agents. STOP and report.
```

## ☑ V3 · The Join sheet shows what you're joining — f15e6f03 (medium sheet: title, mode and time, her own rows with sets × reps and no weights, teen rows and swaps named; full height at accessibility sizes; JoinPreviewTests, SessionJoinSheetUITests 6/6). To check: her Arms example lists three curls → B8 lists the full lineup
```
V3 · Landi's "Train with Hein · Arms" Join sheet (30 Dec) is three-quarters empty. Make it a short sheet (medium height) that shows what she's joining: the session, the mode ("Taking turns on one bar" / "Each our own" / "Same workout"), her own exercises with sets × reps and about how long, and Join / Not now. Teens: their teen-table rows and swaps. Largest text size: scrolls, nothing cut. UI test and captures Light, Dark and XL to Tools/agent-shots/session-invite/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☐ P3b · A stop and the paused list reach the person's other devices (after the gym test)
```
P3b · P3 keeps a stopped program, like the paused list, on this phone only. A second device of the same person (iPad, a new phone) would still think the program is in use and could plan its weeks again, which then sync back. Keep the stop and the paused list in data that already syncs (for example the existing per-program record, as T1b's mark does), so every device of that person agrees; no new stored field. If it needs one, STOP and say so first (CloudKit deploy). Existing phone-only state moves across once, on first launch. Tests: Core or unit test that a stop written on one store is read as stopped on another, and that no planned week is made for a stopped program; the paused list the same. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ P3 · Stop or delete a program — 9b54ebb1 (Delete went with the 1 Nov Programs page, 794ce3c8; Stop never existed; ⋯ and long press › Delete… on My programs; Stop this program on the one in use; guided: Stop and Finish early, no Delete; buddy copy: Back to my program only, told "Hein stopped this program", switches off at their next session; nothing logged touched; teen: guardian-only stop, panel pending; no schema). Decided 30 Dec: Resume from the shelf and Pick a day as one-offs while stopped are fine; phone-only stop → P3b. Spec mirrored
```
P3 · I can't find how to delete or stop a program on 20261230.1; I believe Delete used to be in the program's menu. First, report: where Delete and Stop lived, and since which commit they're gone or hidden (15b panels, 19b's read-only menu?). Then: 1) My programs (ones I built): ⋯ › Delete… with a confirm "Delete <name>? Your logged sessions stay." 2) The program in use: ⋯ › "Stop this program" with a confirm; afterwards Home and Train offer Pick a goal, Build a program, Quick start and Pick a day, and nothing is planned. Deleting the program in use first asks to stop it. 3) Guided and Pick a goal programs can be stopped, not deleted (they're templates). 4) A buddy's copy (19b): no Delete; "Back to my program" as today. If I delete or stop a program a buddy follows, their copy says "Hein stopped this program" with Back to my program, and switches off at their next session. 5) Never delete logged sessions, sets, PRs or streaks; planned weeks not yet done for that program go. Long press on a My programs row offers the same Delete. Teens: a guardian-set program can only be stopped by the guardian. Tests: UI for delete with confirm, stop in use, guided has no Delete, buddy copy has no Delete; Core or unit test that logged sessions and PRs survive a delete. Captures Light and Dark to Tools/agent-shots/programs/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B7 · Build 20261230.1 from 896da778 (Review scheme) — schema OK after the method-only note (b7f01f1c; store line names dc757fae, all 12 @Model files unchanged in stored fields); Core 1703/0; app unit 722 (659 pass, 63 skipped, 0 fail); UI 14 classes 115 run, 114 + 1 (StartOptionsUITests stale-session test: main thread busy 30 s at launch, passed 4/4 on rerun); codesign strict OK, app groups OK, appex only in Extensions, share 116 OK; release check same 14 strings, no TP_MINUTES_ASK; pushed redesign-2026 c31f6ee4 → 1287bc37 (8 commits, no secrets). Next: Hein uploads, both phones, all four tests
```
B7 · Quick build for both phones (Review scheme). First scripts/schema-check.sh; if it isn't OK to upload, STOP and tell me. Then, each step building first: the full Core suite and app unit suite; UI only for the classes touched since B6 (session invite and Join card, program share, SetPageStaysPut, SetOpensInView, StartOptions, MinutesGuideAsk, Update29, MakeItLonger, together sessions, set screen rounds, buddies invite); list the classes you ran. Fix only what this round breaks; anything else goes in the report. Then archive with a new build number, codesign strict, app groups, appex only in Extensions, the share container live check, and the release check (FAIL expected on Review: list the strings and confirm none is new apart from ones you name; TP_MINUTES_ASK must not be in it). Back up, push redesign-2026 with scripts/push-backup.sh --push. Report the commit the archive came from, the build number and every count. Don't install on my iPhone. Work in this chat, no helper agents. STOP and report.
```

## ☑ T1c · The minutes are a guide: aim for a ±5 band — c920e641 (adults in band 96/90/72 % at 30/45/60; over >5 only 5 adult days, worst +10; asked 12 of 4,500; MinutesGuideTests, MinutesGuideAskUITests 4; captures minutes/). Decided 30 Dec: accept lower weekly volume at 30 and 45 min (it came from days running 8–11 over; New lifters don't pair); long 75/90 days may finish short under the caps, shown honestly. TP_MINUTES_ASK is debug-only (release check covers TP_). Spec mirrored
```
T1c · Change of decision after T1b: the minutes a person picks (30, 45, 60, 75, 90) are a guide, not a wall. Aim for a band of the minutes ±5 (45 → 40 to 50). 1) Over: a day may run up to +5 before anything gives way; above that, give way in T1b's order (accessories, supersets, 2-set floor, move a pattern within the week). Ask "Your 30-minute days need about N" only when a day would still be more than 10 over. 2) Under: if a day is more than 5 under, give time back in reverse order and stop inside the band: undo supersets the fit added, restore required rows' normal sets, restore trimmed accessories, then one more set on the day's main accessories; always within the 10-hard-set muscle cap, the level's weekly volume and the teen table. 3) Shown time: "about 45" for anything in the band; outside it, the nearest 5. 4) Report: weekly hard sets per muscle before T1b, after T1b and after this change, by level and minutes (volume must not drop below pre-T1b); sweep table: in band, over by more than 5, under by more than 5, how many get asked. 5) The ask: a UI test that it shows once per program and both choices work; for a 30-minute week that needs 45+, offer "Add a day" instead of "Make them N" where the week has room; captures Light and Dark to Tools/agent-shots/minutes/. Same next-block start; current blocks untouched; teen rules unchanged. Spec: rewrite "The minutes are a promise" as "The minutes are a guide" in docs/periodisation-engine-spec.md. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ T1b · The minutes chosen are a ceiling — 02d0e684 (sweep 0 over, worst +0; 105 of 4,500 profiles asked, 96 at 30 min; supersets never at New, rest the longer; shown time rounds up; next block via a mark in the per-program record, no schema; MinutesPromiseTests 6, engine 163, app unit 27, UI 26). Spec mirrored 30 Dec. Accepted: the existing New-teen arm superset stays (teen rules allow it). Open → T1c: days now often finish >5 min under; the ask alert has no UI test
```
T1b · Decision from your T1 report: the minutes a person chooses are a promise, so the estimate never exceeds them. 1) Grace: drop the 5 minutes; allow at most +2 (estimate noise), and the shown time never rounds down past the estimate (47 shows "about 50", not 45). 2) When the minutes and the required patterns don't both fit, give way in this order and stop as soon as the day fits: (a) trim accessories as today; (b) pair non-competing moves as supersets (antagonist or upper/lower pairs, never two moves for the same muscle; teens only where the teen rules already allow supersets, rest never below the teen minimum); (c) required rows down to the 2-set floor; (d) move a pattern to another day of the same week, so the week covers every required pattern even if one day doesn't (2- and 3-day Full body become A/B days that together cover everything); (e) only if still over: at program build, say so once ("Your 30-minute days need about 35 to cover everything") with Keep 30 (cover what fits) / Make them 35. 3) Rows added after fitting (power first, muscle focus) go through the same fit and take time from accessories, never added on top. 4) Teens: teen table and floors unchanged; a teen day may come out shorter. 5) Applies from each person's next block (L1 hold for the current one); deloads as today. Core tests: across your 4,500-profile sweep, no day over minutes + 2 (or the person chose Make them N); every week still covers every required pattern; teen rules hold; power-first and focus days fit. Report the new table in the same shape as T1. Spec: update "Program day patterns" and the 75+ / one-estimate rules in docs/periodisation-engine-spec.md. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ T1 · Shown session time vs minutes chosen — report 30 Dec (same estimate everywhere; overruns from the +5 grace in lineupDay/fitToEstimate, days kept over when required patterns can't drop, coverDay, and rows added after fitting: withPowerFirst, MuscleFocus.apply; new programs 36 % adult / 41 % teen days over, worst +36, mostly 30–45 min and 2–3-day Full body; goal programs 6 %) → T1b
```
T1 · B6 found the generator's own weeks often run past the person's minutes on the session estimate (46, 61, 68 against 45 and 60), while the 19 Nov rule says there is one time estimate. Step 1, report only: does the day fitting use the same estimate as the time shown on Train and the day cover? If not, where do they differ (rest, warm-ups, transitions, supersets)? Over all generated profiles, how many days run over their minutes, by how much (median, worst), by day length and level? Teens separately. No code change in step 1. One item only. Work in this chat, no helper agents. Don't install on my iPhone. STOP and report.
```

## ☐ HabitSharingFU4Tests time zone (small, with the next item that touches Core)
testOnePostADay fails on Pacific time: its fixed moment falls on local midnight. Pin the test's calendar to a fixed time zone; no app code.

## ☑ B6 · Build 20261229.1 from ee100228 (Review scheme; pushed filtered head c31f6ee4) — schema OK; Core 1690 (1 fail: time-zone test, 1 skipped); app unit 717/0 (64 skipped); UI 111 classes, 472 tests, 3 failed → 2 flakes on rerun, 1 real fixed; Undo area 54/56 + 1 rerun pass; backup twoplates-20261229.bundle; pushed redesign-2026 0c7840d2 → c31f6ee4 (7 commits, no secrets). L1's home rows: 48 min vs 46 for the old block, 45 limit, kept. Next: Hein uploads, both phones, test with Landi. Details 27 Dec: UI fix 82630872 (Undo line goes when the page shows another exercise); LeaveDay and SetupAgain passed on a fresh simulator (Skip timing, Maps search); SetPageStaysPutUITests.testSameWorkoutDark failed in a group, passed alone (root-cause if it repeats); Core HabitSharingFU4Tests.testOnePostADay fails on Pacific time (fixed moment on local midnight; pin the test's time zone); L1's 10 rows max 4 sets per muscle, 2 rows 2–3 min over 45 min, kept as committed (generator's own days also run over → T1); archive 20261229.1: codesign strict OK on all five targets, app group OK, appex only in Extensions, share live OK, release check same 14 strings as B5
```
B6 · Build for both phones (Review scheme). First run scripts/schema-check.sh; if it isn't OK to upload, STOP and tell me. Then the full round on Fix A, each test step building first: Core, app unit, all UI classes. Fix only what this round breaks; anything else goes in the report. Also confirm L1's 10 held rows that gained a set stay within 10 hard sets per muscle and the day's length (list them). Then archive with a new build number, codesign strict, app groups, appex only in Extensions, the share container live check, and the release check (FAIL expected on Review: list the strings and confirm none is new apart from ones you name). Back up, push redesign-2026 with scripts/push-backup.sh --push. Report the commit the archive came from, the build number and every count. Don't install on my iPhone. Work in this chat, no helper agents. STOP and report.
```

## ☑ S2b · Largest text: nothing floats over the set's fields — 658c074e (XL: Undo is an icon in the compact rest bar, "Undo set N"; tighter set spacing, no smaller text; warm-up fits whole; 14/14 UI). Accepted 24 Dec: at XL a working set's suggestion and Remove set lines are reached by scrolling (fields and captions clear); with rest off the Undo line shows as before
```
S2b · At the largest text sizes, two stations, resting: the open set is about 40 pt taller than the room above the rest bar, so "EACH HAND" sits under it, and for 5 s after a log the Undo line covers the weight field, where a tap meant for the field could undo the set. At accessibility sizes: Undo becomes an icon button inside the compact rest bar (VoiceOver "Undo set N"), with no separate line, and the set's own rows fit above the bar (shorter captions or tighter spacing, never cut text). Nothing floating may cover any field or caption of the open set, in any mode. Extend SetPageStaysPutUITests to check at XL that neither Undo nor the rest bar covers the reps field, weight field or their captions, during and after the 5 s. Captures XL L and D to Tools/agent-shots/panels/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ S2 · Two stations: the set to do now opens on screen — 622b9124 (panel folds to the short header, then one scroll; one person still opens on the full panel; XL rest bar one line ~50 pt with "Add 30 seconds", header unpins; accepted 24 Dec: XL turn bar one line per lifter, Reps and Weight stacked full-width; captures panels/52–57). Open at XL → S2b
```
S2 · In two-station mode the set to do now opens below the fold, and the warm-up row sits under "Up next". On opening, and after each logged set or station switch, the set to do now is on screen above the bottom bar without scrolling, and nothing sits under Up next or the rest bar, at default and the largest text size. Largest text sizes (accessibility sizes, any mode): the rest bar becomes one compact line (ring, time, Skip; +30 s as a small icon button with its VoiceOver label), at most about 88 pt, and the exercise panel stops pinning and scrolls with the page, so the open set's reps and weight show while resting. UI test for both, plus captures Light, Dark and XL to Tools/agent-shots/panels/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ L1 · A library change never rewrites a block in progress — e8d48f7e (3,304 of 3,360 New-lifter weeks would have changed, now 0; exercise held, sets and effort the week's own; "Changed for safety" swaps at once; BlockHoldTests; spec mirrored 24 Dec). Accepted: 10 of 26,467 held rows get one set more (B6 confirms they stay within the 10-set cap and the day's length); buddy copy follows the starter's block
```
L1 · 19a-swap took Floor Press, Sumo Deadlift and the hip thrusts off the high-risk list, so a New lifter's next unbuilt week can change in the middle of a block. A block keeps the exercises it started with: library and risk-list changes apply from the person's next block, not to unbuilt weeks of the current one, except a move that becomes unsafe for that person (it is swapped at once by the 19a-swap rules, and named "Changed for safety"). Teens: unchanged rules. Core tests: a New lifter's current block is identical before and after the library change; the next block may use the newly allowed moves; an unsafe move is still swapped at once. Spec: add the rule to docs/periodisation-engine-spec.md. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ B5 · Build 20261223.1 from 5993287b (Review scheme) — schema OK (followData deployed by Hein 23 Dec; store line 4ebb7c9b, 034448cc); fixes 1ef233d3 (Core fingerprints), 520e8186 (photo-header font), 89a4ca04 (only the set page on screen redraws for Undo; UI waits); release check 14 strings, none new ((K3) gone); 5 self-skipping classes as 17 Dec; SetScreenRound2 together-chips test never seeds a session (fix or remove in item 14); Core ~13.5 min, app unit ~9 min, UI 6 h 50 + 3 h reruns; pushed redesign-2026 f5690631 → 0c7840d2 (26 commits, no secrets). Found: S1, S2, L1. Not uploaded: Hein decided 24 Dec to fix S1, S2 and L1 first, then B6 (full round, archive) goes to both phones
```
B5 · Build for both phones (Review scheme). First run scripts/schema-check.sh. If it does not say OK to upload because followData is not yet in Production, STOP and tell me; I deploy it in the CloudKit Console. If it is OK, update docs/cloudkit-schema-deployed.txt (remove the store-pending line, put this commit on the store line). Then the full round on Fix A, each test step building first: Core, app unit, all UI classes. Fix only what this round breaks; anything else goes in the report. Tell me what SetScreenRound2's skipped test is and why it skips. Then archive with a new build number, codesign strict, app groups, appex only in Extensions, the share container live check, and the release check (FAIL expected on Review: list the strings and confirm none is new apart from ones you name). Back up, push redesign-2026 with scripts/push-backup.sh --push. Report the commit the archive came from, the build number and every count. Don't install on my iPhone. Work in this chat, no helper agents. STOP and report.
```

## ☑ H7b · A session invite opens the session on the buddy's phone — 3d76fb09 (cause: since 7a32b7e7 the share sheet sent Apple's bare share link, no session; the session Invite sheet never wrote "Last invite sent here" since 4489975c; fix: always the gap-apps.com link with the session code, in the message text too, or nothing sent with a reason; already-a-buddy with no code looks 5 s for a session started with them; Join card on Home and Train from the shared live session record, no schema). Needs the two-phone check on the next build
```
H7b · Two-phone test on 20261229.1, 29 Dec 17:38: I started a session with Landi (her row on my phone shows "One bar · taking turns") and sent the invite by Messages. Her phone said only "You're already a buddy with Hein": no "Train with Hein" confirm, no session. My Copy check still says "Last invite sent here: 0feXlaN2… at Dec 20 at 15:36, with a session", so today's invite was never recorded. Her Copy check's "Last invite opened here" line is in my next message. Step 1, root cause: which link went out (gap-apps.com with the session code, or the bare iCloud share link), why the send wasn't recorded, and whether the already-a-buddy branch drops the session code. Say since which commit. Fix, both: (1) every session invite carries the session and the already-a-buddy branch goes straight to "Train with Hein · <session>" → Join; if a phone can't build that link, say so on the sender's screen instead of sending a link that can't open the session; (2) a second way in that needs no link: while I have a live session with a buddy who has their own phone, their Home and Train show "Hein is training <session> with you · Join", read from the shared live session record (no schema change; if it needs one, STOP and say so). Copy check on both phones logs invite sent (link kind, with or without session) and opened (what it carried). Tests: the already-a-buddy link with a session opens the confirm; the Home Join card appears and joins; the sender logs each send. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W1c · Two warnings in SetupAgainCards — already fixed in c8376ca7 (19 Dec); clean build 0 warnings in project code (12 App Intents notices only). Hein's Xcode showed stale results
```
W1c · Xcode shows two warnings in SetupAgainCards: (1) "Main actor-isolated static property 'wearKey' can not be referenced from a nonisolated context" — becomes an error under Swift 6; fix the isolation properly (move the key to a nonisolated constant or isolate the caller), no @preconcurrency or nonisolated(unsafe) shortcuts; (2) "Left side of nil coalescing operator '??' has non-optional type 'FirstRunCards.Where'" — remove the dead '??' and check the default it meant to give still holds. Then build the app and list every remaining warning in the project with file and line (report only). Run only Set-up again tests. One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W7d · "Back to workout" on the nothing-logged question — 433edabb
```
W7d · W7c's "Nothing logged" question replaced "Keep going" with "Keep it", so carrying on means swiping the sheet down, which nobody finds and VoiceOver users can't guess. Add a plain "Back to workout" button under Discard and Keep it (and on the both-people version), returning to the set screen with nothing saved or changed. Same wording for teens. UI test: Finish → Back to workout → log a set → Finish saves normally. Captures to Tools/agent-shots/empty-finish/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W7c · Finishing with nothing logged — af2b9aec (EmptyFinish in Core; together mark settled at finish via TogetherHere.settle; warm-ups don't count; nothing saved is touched)
```
W7c · Finishing with nothing logged. Two cases from my phone: Dec 17 Push is marked "together" though only I trained, and an empty finish still saves a session called "Workout". At finish, per person: (1) a person with no done set gets "Nothing logged. Discard this session?" (Discard / Keep it); Discard saves nothing for them, no Health or Strava write, no streak or week count; (2) if only one person in a together session has done sets, the session is saved as solo (no together mark) and the partner's empty session is not kept; (3) Finish for both with nobody logging anything asks once for both. Teens the same. Never delete anything already saved; this is only at finish. Tests in Core for the rules and a UI test for solo, together with one empty partner, and both empty. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ W7b · Name an add-as-you-go session by what was trained — f7db6fa2 (FinishedName in Core; only placeholder titles renamed; 80 % day-type rule; per person). Past sessions keep titles: Hein deletes the Dec 18 test
```
W7b · A Quick start "add as you go" session finished as "Workout" (Dec 18). Name it at finish from what was done, the way built sessions already are: by day type when it matches one ("Push day", "Pull day", "Leg day", "Upper", "Full body"), otherwise by its top muscle groups ("Chest and arms"). Never "Workout" or "Strength". Same for a together session, per person. Tests in Core for the naming; one UI check. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ H8 · Joining on a second phone gives an empty workout — eba0d973 (her lineup lived only in Hein's private store; now carried in the shared session's participants field, no schema change; 10 s sync of adds and swaps; last change wins; both phones must run the new build). Bug since f1ecff34 (12 Nov)
```
H8 · Two phones, the partner's lineup doesn't arrive. On 20261219.2 I started a Quick start (Arms) with Landi; she joined on her own phone, but instead of her exercises she got an empty workout and was asked to build her own, so what I see for her on my phone is not what she sees. First the root cause: is her lineup (W4's per-person plan) saved in the session record the share carries, is it read on her phone at join, or does her phone start a fresh empty session instead of joining mine? Say since which build. Fix: at join her phone shows exactly the lineup my phone planned for her (two stations: her own panel; one bar: the shared list), with the same sets × reps and loads from her own history; the "Add your first exercise" empty state only when the session really started empty. Whatever either phone adds or swaps afterwards shows on the other within a few seconds. Copy check on both phones logs "lineup received: N exercises" at join. No schema change if the plan fits existing fields; if it needs a new field, stop and say so first (CloudKit deploy). Tests: Core test that the shared session carries each person's lineup; UI test that a second simulated member joins and sees her lineup, not the empty state. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 19 · Train the same program with a buddy — 19b built 21 Dec, 22359bd3 (followData in Development only; Hein deploys Development → Production; share container unchanged). 19b-fix: ask before switching
Step 1 reported 21 Dec (264794cc). Decided 21 Dec:
1. Choice 2: CustomProgramRecord.followData: Data? (optional, JSON: from whom, their program id, what to bring back). STORE SCHEMA CHANGE: deploy Development → Production in iCloud.com.guardianapps.twoplates before the upload that carries it (never the Vault-Ai container). Reason: following a program is real data, not nudge settings; pre-launch is the cheapest time to add it.
2. Guided program: share the whole current block (every week, deload included) as fixed weeks, numbers from the buddy's own history, teen table and teen-safe swaps for a teen; send again when the block changes ("Hein's program moved to block 2").
3. "Same workout" replaces "One bar", with "Take turns on one bar" as a toggle inside it; out from behind the feature switch; one partner at launch. The teen swap shows on the teen's row.
Split: 19a session choice (no schema), then 19b program share (followData, deploy).
19a done 21 Dec, 44e3e171 (choice in Start session and Quick start for one partner; Each our own default; take-turns toggle; feature switch gone; teen swap shown; no schema). 19a-fix done 21 Dec, adca445e (one list in the shared record; logged sets never removed; teen-safe swap at the same position instead of dropping). Then 19a-swap, then 19b.

## ☑ 19a-swap · Swaps keep the same muscle — 6aca73cd (one swap function; same movement and main muscle or leave the row out; plainest first for teen/novice; Floor Press and other easier high-risk-marked moves opened to novices)
```
19a-swap · Two swaps from the 19a-fix captures are wrong for a coach: a teen's Barbell Drag Curl became Barbell Wrist Curl (forearms, not biceps), and a novice's Floor Press became Barbell Bench Press, though a floor press is the easier, safer press. Rules for every level or teen swap (Same workout, Quick start, programs): keep the same primary muscle and movement pattern; prefer the plainest allowed variant (dumbbell or machine over barbell for a teen or novice); never a different muscle. Check the level gate on Floor Press and list any other move a novice can't do that is easier than one they can (report the list, fix the obvious ones). Teens: only moves already teen-safe; no teen rule change. Tests: across the library, every swap keeps primary muscle and pattern; drag curl → a curl; novice keeps Floor Press. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```
Decided 20 Dec (coach): same exercises and days, each person's own numbers. Two levels:
- Session: at the start of any together session, "Same workout" or "Each our own". Same workout = one exercise list for both, on one phone or two; each person's own sets × reps, loads and RIR from their own level and history. A teen partner gets the teen table, and a move not allowed for teens is swapped to its teen-safe swap, shown on their row ("Tom: Goblet Squat instead").
- Program: Programs › In use › ⋯ › "Do this program with…" → pick a buddy → they get the same program (days, weekdays, exercises), with their own progression, deloads and PRs. Their own program is paused and comes back if they leave ("Back to my program"). Only the person who started it changes the program; a change reaches both and is named on the buddy's side ("Hein changed Thursday"). A missed day is each person's own; Train shows when you're on the same day ("You and Lenaigh: Upper today").
```
19 · Train the same program with a buddy. Read the decision above (docs/design/PROMPT-QUEUE.md, item 19). Step 1, report only, then STOP: what already exists (one bar shares a list; does any program carry more than one member?), what the session choice and the program share need, and whether either needs a new stored field (CloudKit deploy) — if so, propose the smallest one. Don't build until I answer. One item only. Work in this chat, no helper agents. Don't install on my iPhone. STOP and report.
```

## ☑ 19b-fix · A buddy is asked before their program changes — c90f2033 (card with Join/Not now; same-phone confirm; teens via guardian approval, under-13 guardian only; no schema). Open: UI test for the guardian approval round trip, next full round. 19b's app-unit 25/25 was on a stale build; fixA-run.sh fix folded into C2
```
19b-fix · 19b switches the buddy's program without asking ("Their phone switches to this program"). Nobody's program should change without their yes. 1) Buddy with their own phone: a card "Hein wants to do Upper/Lower with you. Your own program pauses and comes back any time." with Join program / Not now; nothing switches until Join. 2) A profile on my own phone: I confirm on my side ("Switch Lenaigh to this program? Her own program pauses."). 3) Teens: only their guardian can put them on a shared program; from anyone else it needs the guardian's approval through the existing approval flow, and the teen's copy keeps the teen table and teen-safe swaps. The toast on my side says "Sent to Lenaigh" until she joins, then "Lenaigh joined". Copy check logs asked / joined / declined. Tests: Core for the teen rule; UI for Join, Not now, and the same-phone confirm. Captures to Tools/agent-shots/program-share/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ◐ C2 · Invite in one step — 7a32b7e7 (one tap to the share sheet; fixA-run.sh now builds before testing). Share offered as "invited people only"; Copy and QR removed from the session invite. Must be proven on the phone: Messages, WhatsApp and AirDrop each add the person and the join links to the picked profile. If WhatsApp can't, decide link permission vs teen privacy. Old email/phone code → item 14
```
C2 · Inviting a buddy takes two steps: I type a number or email, tap Send, and then the share sheet opens anyway. First check, report only: does the number or email do anything (added to the CKShare as a participant, or stored), or is the household share "anyone with the link"? Then make it one step: "Invite a buddy" → pick who they are (an existing profile such as Landi, or "Someone new") → the iOS share sheet opens with the invite link and a short message ("Join Hein's buddies on TwoPlates"), and they choose Messages, WhatsApp, AirDrop or a contact there. Remove the number/email field. If the share really needs named participants, keep that but do it in the system share step, never as a separate field. Teens: a guardian invite keeps its guardian step. Copy check still logs "invite sent". Tests: UI test for invite → share sheet opens in one tap; unit test that the link carries the chosen profile. Captures Light and Dark to Tools/agent-shots/buddies/. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 15b-fix · Largest text size and one empty panel — 039a48ec (header grows instead of a fixed 240 pt; tab scrolls into view, read as a tab bar; teaching line in Core). Hein to confirm VoiceOver "Tab, 2 of 5" by ear. 15b-fix2 done 0c612d95 (wrap, never cut; Vision-based cut-word check on the main screens at the largest size). Decided 21 Dec: Home's three start buttons stack one per row at accessibility sizes, full-size titles (one row at standard sizes), replacing the never-wrap rule; Progress session lines wrap with no limit (three lines accepted 21 Dec). Done 5467acf9. Then H8
```
15b-fix · Three things from 15b. 1) Large titles on photo headers are cut off at the largest text size: let them wrap to two lines, then shrink no further than 80 %; never truncate. 2) My stats' tab bar scrolls sideways at the largest size: that's fine, but the selected tab always scrolls fully into view, and VoiceOver reads "Tab, 2 of 5". 3) My programs panel for someone with none of their own: a teaching line "Programs you build show here, ready to start any week." above Build new. Captures (L, D, XL) to Tools/agent-shots/panels/. Run only these areas' tests. One item only. Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 15 · Solid panels (SPEC-UPDATE-37, option B) — 15c done 22 Dec: set screen b60bb26e, Meals › Plan 4ebb7c9b (captures panels/30–39 L/D/XL; XL: Plan button reads "Shopping list", Up next leaves the bar; field captions shrink then wrap app-wide; logged sets no longer fold when the toast or rest bar shows). 15a done 19 Dec 15b done 20 Dec (Progress, My stats, Programs, Meals Eat/Shop/week, Buddies, Me, overview; glass off Shop and Eat; Programs section names in Core; captures 8–29 L/D/XL).: component 97a24ba3, Home/Train/Quick start 193ee792 (Train page 427 pt wide fixed in PhotoHeader; debug-only text-size override in TypeScale). 15b adds Train's "1 of 3 done" heading. Captures for Hein's review: panels/L1, L3, L6 — split 19 Dec into 15a (component, Home, Train, Quick start preview), 15b (Progress, My stats, Programs, Meals, Buddies, Me, session overview), 15c (set screen §4 and Meals › Plan §5); review captures after each
```
One item: apply SPEC-UPDATE-37 "Solid panels". git pull in ../Tools/design-drop first (read-only) and copy the spec and mockups 40-compare.png and 41-b-set-and-meals.png into docs/design.
1. Build one Panel component (white / Dark elevated surface, 16 pt radius, 16 pt margin, 14×16 padding, 12 pt gap, 0 1 2 shadow at 6 % ink, no blur) with a heading row (15 pt semibold sentence case + accent action). Panels never nest; stat tiles inside a panel become numbers with hairline dividers.
2. Apply it screen by screen as listed in §7: Home, Train, Progress, My stats, Programs, Meals (all steps), Buddies, Me, session overview, set screen. First panel under a photo header overlaps it by 18 pt. Commit after each group of screens.
3. Glass only on the floating layer: tab bar, workout bar, the set screen's rest bar and sheets. Never on content.
4. Set screen per §4 (current set outlined in accent with larger numbers, rest bar in glass above "Log set N · load × reps"). Meals › Plan per §5 (one "Name's day" panel per adult; fat ring in ink 75 %, never body blue). Teen rules unchanged.
5. Snapshot tests for Panel in Light, Dark and the largest Dynamic Type size; captures of every changed screen in Light and Dark into Tools/agent-shots/panels/.
Larger item: commit after the component, then after each group of screens, back up each time. Work in this chat, no helper agents. Run only these areas' tests. Don't install on my iPhone. STOP and report with the captures.
```

## ☑ A1 · Spec coverage check — f04388aa (docs/SPEC-COVERAGE.md: 82 built, 9 partly, 12 not built all in Spec 38, 5 superseded). Outside 38: Pick a goal equipment pictures (32 §1), weather until WeatherKit (24 §3) → TODO Phase 3 items 8–9; running form, per-brand rows and FIT/GPX not for launch (30 Dec)
```
A1 · Report only, no code changes. For each of docs/design SPEC-UPDATE-21 to 38, list every numbered rule or section as Built, Partly built (say what's missing) or Not built, with the file or commit that shows it. Mark anything later specs replaced as Superseded (name the spec). Flag anything Not built that's in the App Store screenshots' path (Home, Train, set screen, Progress, My stats, Meals). Write docs/SPEC-COVERAGE.md and commit. Work in this chat, no helper agents. Don't install on my iPhone. STOP and report.
```

## ☑ 16b · A moved part-day shows in Train — 673d840c (own row "Rest of Upper body · 5 exercises left · first part Mon, Nov 2", opens with only what's left, counts once, drops off quietly at week end; LeaveDay UI 5/5, Core 9/9; captures R1, R2, D-R1, D-R2). Progress wording → 16d
```
16b · After item 16, a part-finished day that was saved and moved shows nowhere: only the old Progress week list showed it, and LeaveDayUITests/testMoveWithLoggedSetsSavesThenMoves fails. Rule: the rest of a moved day shows in Train on the day it was moved to, as its own row ("Rest of Push · 3 exercises left", with the done part's date), and opens with only the exercises not yet done. It counts once in the week's target, never twice. If it's still not done when the week ends, it drops off quietly (no missed-day mark). Teens: unchanged. Make the leave-day test pass without weakening it; add a UI test for the row and that it opens with only the remaining exercises; captures Light and Dark to Tools/agent-shots/progress/ (continue the numbering). One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ V2c · "Your turn" buzz — 0251fb31 (app open: two heavy taps plus sound, taps stay on silent; away or locked: Time Sensitive notification "Your turn · Barbell Curl, set 2", teen body without load; Join asks once for notifications on a shared bar; Time Sensitive in the archive and profile; Review switch "Send a test Your turn"). Decided 1 Jan: no push server before launch. Away and locked rely on iCloud's silent push; measure it with the test switch on the next build. If it proves unreliable, a minimal push from the existing Cloudflare Worker (no names, no loads, no teen details) goes on the after-launch list

## ☑ P4 · Programs page words follow the state — 97041a86 (the two lines were fixed strings; none in use → "No plan in use. Pick one to start." and no switching line; In use shows its week; Paused panel). Kept 1 Jan: own programs read "WEEK 3 · ONGOING · 3× A WEEK"; paused rows drop the word PAUSED under the Paused heading; grey lines wrap on every program row

## ☑ M2 · MoveKit muscle map ported — 9466764f (source 4313629f, MIT; native Swift paths via ../Tools/gen-muscle-map.py; our Main/Helping/Rested colours; mapping in Core by group; figure-check exception by name with face, hair, fingers, nipples, genitals, skin tone and second-figure guards; licence in notices, About and docs/LICENCES; TP_SEED_MAP_DAYS and TP_MAP_ALL_LIT debug only). To check on the captures: the seeded Lower body lists calves but not glutes as Main

## ☑ M1 · Muscle map source — report (MoveKit pack has no anatomy layers; MoveKit's own muscle-map is MIT, 16 muscles, covers all 15 stored groups). Preview checked 1 Jan: faceless anatomical vector front and back, fits. Decided: option A, our own Main/Helping/Rested colours → M2

## ☐ 9a-fix · Moves that need a bar, the Light box edge, and the Dark filter's cost (after 9a)
```
9a-fix · Three things from 9a. 1) The library says pull-ups need no equipment. As a coach that's a real bug, not just a picture: check whether any generator (programs, Quick start, swaps, Same workout, long-day finisher) ever gives a pull-up, chin-up, hanging leg raise, dead hang, dip or ring move to someone whose kit has no bar, dip station or rings; give the count from T1's 4,500-profile sweep. Fix the library's equipment for every such move (list each with old → new), keep the First pull-up goal's special case, and add a Core sweep test: no move needing kit the person doesn't have. If the data lives in the MoveKit metadata, fix it in our own mapping layer, not the pack. 2) Light: the faint box edge around the picture on the exercise page; remove it so Light matches the other places. 3) The new Dark cut-out: say where it runs (build time, first use, every draw) and its cost. If it runs on the device, do it once per picture, cache it on disk, and show the plain tile until it's ready; scrolling the library in Dark must stay smooth (measure it and give the number). Join sheet and share card stay without pictures (decided 2 Jan). Tests for 1 and 3, captures of 2 Light to Tools/agent-shots/panels/ (continue the numbering). One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 9a · Dark pictures and Pick a goal — bd46ed3a (MoveKit has no dark or transparent versions; new Dark cut-out on one tile #1C1D20, nothing inverted; Pick a goal shows each goal's first exercise the person's kit, place and age allow; bar only at a gym or with a pull-up bar ticked; captures L/D77–90). Open → 9a-fix: pull-ups listed as no equipment, Light box edge, the cut-out's cost. Decided 2 Jan: Join sheet and share card stay without pictures

## ☑ J1 · Join always lands — 2 Jan (commit not in the pasted report). Cause: for someone already in, the confirm replaced "Finding Hein's session…" as a new request with a new id, so the sheet closed and reopened and a tap during the slide was lost (B9 frames j1-b9-failure-frames). Fixed: the confirm replaces Finding on the same sheet; Home waits for the sheet to finish closing; "Getting your session ready…" opens the set screen when ready, or offers Join again after 15 s. Also fixed: the fixed 600 ms wait and Join doing nothing before the plan loaded; ProgressGlanceView "+" warnings, no warnings left. TP_JOIN_NOT_READY and TP_SEED_SESSION_LATE debug only. Only a real phone can prove the late iCloud case

## ☑ B9 · Build 20261231.1 from c9e86695 (Review scheme, pushed) — schema OK (Training.swift method-only, dated note f9c109e6; share 116); Core and app unit pass (StoreKitPurchaseTests left out as before); UI 42 classes, fixes f93652b6 (PR chip 11 pt semibold for the type scale, two Progress tests updated to the new rules); SessionInvite "already in" stayed on Home once, passed on rerun → J1; "Main benefit" warning gone, three new "+" warnings in ProgressGlanceView → J1; release check as before. Next: Hein uploads and tests on both phones
```
B9 · Build for both phones (Review scheme). First scripts/schema-check.sh; if it isn't OK to upload, STOP and tell me (if it flags a model file for a method-only change, diff stored properties as in B7 and add the dated note). Then, each step building first: the full Core suite and the full app unit suite; UI for every class touched since B8 (839b964c), at least: HoldTimer, Superset, SetMenuAddRemove, ExerciseTabs, SetScreenPage, MediaViewer, StartOptions, Update18Group, InventoryCapture, SessionJoinSheet, SessionInvite, LeaveDay, FinishLastSet, the Progress tab, All sessions and session page classes, run detail, buddies and panel pages; list the classes you ran. Fix only what this round breaks. Confirm the Release compile no longer shows the "Main benefit" deprecation warning, and list any other warnings. Then archive with a new build number, codesign strict, app groups, appex only in Extensions, the share container live check, and the release check (FAIL expected on Review: list the strings; confirm none is new and no TP_ debug hook, including the new clock hook, is in any binary). Back up, push redesign-2026 with scripts/push-backup.sh --push. Report the commit the archive came from, the build number and every count. Don't install on my iPhone. Work in this chat, no helper agents. STOP and report.
```

## ☑ 16d · Session page polish — 027a9493 (working sets from 1; loads you can load: barbell 5 lb, 2.5 with small plates from the household's plates, dumbbells 5 lb, real kettlebell sizes in lb and kg, no schema change; the odd loads were the seed; carries "2 × 70 lb · 45 s" and "each hand"; Main matches Main benefit, Dark 3.2:1; page colour under the tab bar; Save to Apple Health; Progress "Rest of Upper body · Sun"; Core 1,774). Loose end → Later: per-hand carry wording on Watch, two-phone line and Dynamic Island
```
16d · Fixes from the session page captures (Lower body, Wed Nov 4). 1) Set numbers: warm-ups stay "W" and the working sets count from 1 (now 4, 5, 6). Same on the set screen, history and share. 2) Loads in lb: 91.5, 51.5 and 66.5 lb look like kg converted and rounded to 0.5. First report how loads are stored, planned and shown, and whether these numbers come from the seed or the engine. Rule: plan and show loads someone can actually load in their unit: barbell 5 lb steps (2.5 lb only if they have small plates), dumbbells 5 lb steps, kettlebells real sizes. If the fix needs a stored-field change, STOP and say so (CloudKit). 3) Farmer and suitcase carries: show the load per hand ("2 × 66.5 lb · 45 s", "66.5 lb each hand"). 4) Muscle map: the front shows abs as Main and the back shows calves as Main, but Main benefit says quads, hamstrings, glutes. Check the map against the session's exercises and make Main agree with Main benefit; in Dark, Helping is hard to tell from Rested, give it at least 3:1 against Rested. 5) Tab bar: content scrolling under it shows through (a red zone bar sits under Train like a badge); make the bar's material hide it. 6) Apple Health panel: when it says "Not saved to Apple Health" and Health is allowed, offer "Save to Apple Health". 8) Progress still says "Upper body Sun to finish" for a moved part-day; make it "Rest of Upper body · Sun", the same words as Train. 7) The Release build's deprecation warning on the "Main benefit:" line (text joined with +): use one interpolated string. Retake S1, S3 and D-S1. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 16c · Muscle map exception, Finish question tested, Health follows a trim — 31 Dec (commit not in the pasted report): explicit anatomy-chart exception and check; debug TP_ clock hook, FinishLastSetUITests both pass, release check clean; trimmed TwoPlates Health workouts are replaced, other apps' left alone; captures F1, F2. Note: a session never linked to a Health workout is treated as not in Health
```
16c · Three item-16 follow-ups. 1) The muscle map: allowed, it's an anatomy chart, not a person. Don't dodge the no-drawn-figures check by naming; add one explicit, commented exception for the muscle map view in the check, and the check fails if the figure gains a face, hair, hands or feet detail, or a skin tone. Keep it neutral (no gender cues). 2) The Finish question: add a debug-only TP_ clock hook (debug builds only, the release check must still find no TP_ in the archive) so a UI test can put the last set 20+ min back; test the question, Finish at your last set, and Keep as is. 3) Trim and Apple Health: when a session TwoPlates saved to Health is trimmed, replace that Health workout with one ending at the new time (the app may delete only its own samples); a workout another app saved is left alone and the page says "Apple Health keeps its own time". Unit test the replace path. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```

## ☑ 16 · Progress, visible and easy (Spec 38) — fdcacf3e (§1 Progress tab, §2 All sessions) and 8ca1c53a (§3 session page, §4 Finish question and "Trim?", §5 copy); 12 Spec 38 rows marked Built; captures Tools/agent-shots/progress/ S1–S10, D-S1, D-S3. Decided 31 Dec: moved part-day goes in Train → 16b; the muscle map is allowed as an anatomy chart via an explicit exception, Finish question UI test and Health trim → 16c; secondary muscles stored for 87% (422 of 494 lifts), main only where missing, nothing guessed; zones use 208 − 0.7 × age until a personal max HR field (after launch); teens get no "vs last time" and no zones until the panel answers. Old prompt:
```
One item: apply SPEC-UPDATE-38. git pull in ../Tools/design-drop first (read-only) and copy the spec and mockups/42-progress-rethink.png into docs/design. Uses the Panel component from item 15. Use docs/SPEC-COVERAGE.md's 12 Spec 38 rows (A1) as the checklist and mark each Built at the end. Holds and carries show in seconds on every new panel (Q1c); Trim relies on the first done time (dc757fae).
1. Progress tab per §1: week panel, At a glance grid of equal tiles (each tile its own panel, 122 pt, top-aligned) with Edit (choose and reorder, stored on the device), no tile without data, teen filter on every tile. Tap a tile opens its chart in My stats. Recent shows two sessions and All sessions ›.
2. All sessions per §2: month panels with totals, search, filter chips, day names, one headline number per row, PR chip, same-day sessions of one plan day grouped. Train › Log opens the same list.
3. A session's page per §3: muscle map (primary from item 1; secondary only where stored, report coverage), time / avg bpm / hard sets, Main benefit, Felt, one panel per exercise with load × reps and PR, zones from Health, ⋯ with Edit, Trim time, Delete. Runs keep their route map and gain zones.
4. Timer left running per §4: the finish question and the "Trim?" flag; trim changes only the end time.
5. §5 copy fixes ("5 lb to go", streak counts the current week once met).
No new stored fields. If any part needs one, STOP and say so first (CloudKit deploy). Teen rules unchanged.
Tests per §6, captures Light and Dark into Tools/agent-shots/progress/. Larger item: commit after each section, back up each time. Work in this chat, no helper agents. Run only these areas' tests. Don't install on my iPhone. STOP and report with the captures.
```

## ☐ 14 · Dead-code scan (after 11b, before the next archive)
- Added 20 Dec (Hein): the release check also fails if the Release app contains "Hein", "Lenaigh", "Landi" or "62b2cb27" anywhere (strings in the binary, assets, plists). The one-time repairs tied to 62b2cb27 go with this item. App Store screenshots use made-up names.
```
One item: find and remove dead code, report first.
1. Scan the app and TwoPlatesCore with Periphery (brew install periphery; periphery scan with the app and test targets, retain public in Core only if the app uses it) plus a check for unused assets, strings, files not in any target, and unused launch settings and feature switches.
2. Write docs/DEAD-CODE-REPORT.md grouped as: safe to remove; Debug/review-only (keep, but confirm they're compiled out of Release); one-time repairs whose job is done (list each with the Copy check line that shows it's done); unsure. Give file, symbol and why for each.
3. Never remove, even if unused: SwiftData model types or stored properties, CloudKit record types or fields, schema seeds, anything in the share manifest, teen safety rules and their tests, migrations, the merge and repair code until 11b is done, licence and credit files.
4. STOP after the report and wait for my go before deleting. Then delete in small groups (one commit per group), building and running Core, app unit and the affected UI tests after each.
Work in this chat, no helper agents. Commit, back up. Don't install on my iPhone. STOP and report.
```

## Waiting on something
- **Workout issues from Hein's latest workout (collecting, 5 Dec):**
  1. Quick start preview (Pull, 45 min, two stations) is a plain text list. Layout: one panel per person (Spec 37) with thumbnails, sets × reps right-aligned, each person's minutes. Coaching: Hein's pull has two curls (Kettlebell Curl and Barbell Curl) and no vertical pull; Lenaigh's has two curls and Dumbbell Upright Row (a shoulder move). Pull lineup must be: a vertical pull, a row, a rear-delt move, then at most one biceps move per 45 min; no two from one swap group (8c-fix rule applies to Quick start too).
  2. Connections: launch only what needs no partner approval. Keep Apple Health; Bluetooth heart-rate sensor (standard BLE Heart Rate profile, works with Polar, Wahoo, Garmin, Coros and WHOOP broadcast; no API approval); Apple Watch only if a working watch app exists, otherwise hide it (Watch heart rate still arrives through Health). Remove the "Soon" list (Strava, Garmin Connect, Polar Flow, WHOOP, Oura, Withings, Coros, Suunto): partner APIs need applications and review. Replace with one line: "Use Garmin, Polar, WHOOP, Oura, Withings, Coros or Suunto? Turn on their Apple Health sync and TwoPlates reads it from there." Strava (relay built, limited to the developer's own account until Strava approves) stays behind the review switch until approval. Matches NARRATIVE §4: no Garmin, Strava or Watch promises.
  3. Skip or change today's day. Home's "Next in your program" card and each day on Train get a "Change" action with: Swap with another day this week (list the remaining days with their minutes); Something easier instead (same minutes and zone on another machine or a walk for cardio; same muscles at lighter load for lifting); Shorter version (fit to 20/30/45 min with the single estimator); Skip today (marked skipped, not missed; no guilt copy). Rules: a swap reorders within the week and never puts two hard leg days or two long runs back to back; a skipped day is not carried into the next week (no doubling up); after 2 skips in one week offer "Move the rest of the week" (the program's extra-weeks setting), never automatically. Store it in the planned week's existing data if possible; if it needs a new field, say so first (CloudKit deploy). Same for teens. Engine spec and website copy get the rule.
  4. Build a workout should count. Every built or Quick start session always counts toward the week: sessions this week, streak, week balance and muscle sets. It also counts as a program day when it covers that day: at least about 70 % of the planned day's hard sets land on the same muscle groups (strength) or the same minutes and zone (cardio). If it matches today's day, mark it "Done your way"; if it matches another day this week, ask once at the end "Count it as Thursday's Legs?" (uses issue 3's swap). If it matches nothing, it's an extra and the next program day stays next; if it hit muscles planned in the next 48 h, suggest the lighter version of that day. Lifting never counts as a run day and the other way round. Program lifts only progress when that lift was actually done. Copy: replace "Today's program stays untouched" with "It counts toward your week, and as a program day if it covers one." The finish summary says what it counted as, with Undo. Engine spec and website copy get the rule.
  5. (Folded into item 16.) Progress › All stats: tiles in a row have different heights (Volume this month vs Muscle freshness). In Spec 37 they become numbers side by side in one panel; until then every row's tiles share the tallest height, top-aligned, and each line is limited to 2 lines. Also on that screen: (a) "Next milestone · Leg Extension 250 lb · Best 245 lb · within 10 %" should say "5 lb to go"; (b) "0 wk 🔥" while 3 sessions are done this week: say what the streak counts or count the current week once it meets its target; (c) This week shows three separate "Leg day" rows on Wed/Thu (6 of 10, 1 of 7 with Landi, 2 of 5 with 6 sets in 3 min): check whether these are split or restarted sessions from the H1 bug, group sessions of the same day and plan, and move "N of M exercises" from the title into the subtitle so titles don't wrap.
  6. "Your training · Step 2 of 4" (the older set-up flow, reached from Me › More settings › Start set-up again, and wherever else it still shows) asks five things on one screen. Spec 35 already decided one question per screen (option A). Make every set-up path use the first-run flow, with these screens: Level; Where you train (Gym preselects a full gym and hides the kit list behind "Change kit"; Home and Both show the kit chips); Training days; What you wear (Apple Watch only if the watch app ships, issue 2; "Heart-rate strap"; "Just my phone"). Keep "Fine-tune later in Me › My gym". Answers already given are kept and shown as selected.
- **Progress rethink (done 5 Dec → SPEC-UPDATE-38, item 16):** Hein sent references in fives. Batch 1, a fitness-watch "At a glance" grid (reference only, don't copy its look): take the even two-column grid of equal tiles, one metric per tile with a big number, a state word ("Detraining", "High") and a small 7-day or 4-week trend; Edit to choose and reorder tiles. Avoid: half the tiles empty ("wear your device"), jargon (acute/chronic load, load focus), rainbow gauges, calories and BMI (never for teens anyway).
  Batch 2, a run's detail screens (reference only): take a route map at the top coloured by pace, one big headline number (distance) with 3–4 key numbers in a grid below, every chart headed by its two numbers (average and best/max) with the chart under it, a "Main benefit" line in plain words, and "How did it feel?" (our effort score). Same pattern for a lifting session: headline is total sets or volume, charts per exercise. Avoid: five tabs (we use one scrolling page with sections), power/stride/cadence (no sensor), sharing toasts, calories for teens.
  Batch 3, running form charts and zones: take "Time in zones" as horizontal bars with plain names (Easy, Steady, Tempo, Hard, Max), minutes and % on the right, using heart rate from Health (we have no power meter). Take a simple run/walk split only if Health gives it. Leave running form (vertical ratio, oscillation, ground contact, stride) out of launch: too specialist for a strength-first app; at most a collapsed "Running form" section later, read from Health when a Watch recorded it.
  Batch 4, activity list and a lifting session's detail: take one list of all sessions (icon, name, date, one headline number: distance for a run, time or sets for lifting) with a type filter (Strength, Run, Walk, Other) and search; a front-and-back muscle map at the top of a lifting session (primary in strength green, secondary in light green, untrained in grey; no red or yellow); the headline time with avg heart rate beside it; a "Main benefit" line; a self-rating; and links at the bottom to Personal records and All lifting sessions. Lessons the other way: name a lifting session by its day ("Push day", "Leg day"), never just "Strength"; never show "Unknown" or "--" for an exercise or load (we always know both); group sets under each exercise (load × reps per set, best set, PR in gold, "vs last time") instead of one flat table with a per-set time column; catch a timer left running (sessions of 2–5 h): "This ran 5 h 16 min. Trim to the last set (1 h 12)?". Edit and Delete from the session's ⋯ menu. Avoid: courses and "send to device", likes and sharing tooltips, steps and floors, calories on the front (never for teens).
- After H3's build: Hein invites Landi (his wife; she was the joined participant, not Lenaigh), she joins; Copy check shows "Household share: Hein (owner), Landi (joined)".
- Item 11 step 1: Hein taps Me › Settings › iCloud sync › Earlier profile › Merge earlier profile on the next build and sends the Repair block.

## Later (not queued yet)
- Guaranteed "Your turn" when the buddy's phone is locked: a minimal APNs push from the existing Cloudflare Worker (key as a Worker secret, payload without names, loads or teen details). Only if the test switch shows iCloud's silent push is unreliable.
- Carries: per-hand wording on the Watch, the two-phone line and the Dynamic Island (16d did the phone screens).
- Helping muscles for the 72 lifting exercises that lack them (data only, no schema).
- A person's own max heart rate (new CloudKit field), used by the zones instead of 208 − 0.7 × age.
- Carries by distance as well as time (needs a distance/time choice on the set; the cardio distance field could serve).
- ☑ 30 Dec: missing `import SwiftData` in InviteShareStep.swift broke Hein's Xcode build (stricter member-import check than the agent's command-line build); fixed, with a sweep for other missing imports. Hein confirmed the build works.
- Launch: in B7's UI run the main thread was busy 30 s at launch once (StartOptionsUITests). If it repeats in a run, or Hein sees a slow first launch on the phone, profile the launch (iOS kills an app that hangs at launch).
- Long days that finish well short (75/90 min under the volume caps): offer the spare time as an optional finisher (cardio or mobility), never extra lifting volume.
- ☑ P2 · Two phones together flip — 83a0d05c, 30 Dec (a finished session waits up to 3 h for the partner's first set; Core suite 1,703 passes in LA, Kiritimati, UTC and Chicago; real fixes: grocery/meal weekday names and export file names used the wrong time zone). Accepted risk: the late mark can't happen if Hein's phone was offline for the partner's whole session. Was:
```
P2 · Two phones: if the partner logs their first set after I've finished, my session stays solo while theirs shows together (W7c limit, 20 Dec). When the partner's first done set for the same session arrives on my phone, even after I finished, mark both sessions together (finished sessions stay finished; only the together mark and "with Landi" change; streaks and the week follow). The other way round too. Copy check logs "together mark set later: <session>". Also, housekeeping in Core tests: HabitSharingFU4Tests.testOnePostADay fails on Pacific time because its fixed moment falls on local midnight; give it a fixed time zone and check the other date tests that failed in UTC+14 and at 22:13 local; fix the code if it is wrong, the test if only the test is. Tests: Core for the late flip both ways; the Core suite passes in America/Los_Angeles, Pacific/Kiritimati and UTC. One item only. Work in this chat, no helper agents. Run only this area's tests, commit, back up. Don't install on my iPhone. STOP and report.
```
- Tools/fixA-run.sh test: build before testing, so a run can never use an old build (found 20 Dec).
- App unit: list the 64 self-skipping tests once with their skip reason, so a new skip stands out (was 63 on 14 Dec).
- Item 16: Hein trims by hand Oct 6 20:51 Extra · catch-up (557 min), Oct 18 20:47 Lower (1875), Oct 25 11:29 Chest and arms (293).
- ☑ Set re-stamp — dc757fae, 30 Dec. The edit paths never re-stamped; the real hole was the watch's done time copied over the phone's. Now one Core rule for every path: first time kept, Not done clears it, done again stamps now.
- UI run setup: grant Reminders access (simctl privacy grant) after erasing the simulator, so the 2 Reminders classes don't fail.
- The agent didn't say whether it installed the Debug build seen on Hein's phone on 3 Dec; ask once.
- Stats seed: make its loads rise realistically (a few % a week) so captures don't show +390 %.
- Show / Hide logged sets: make it per exercise (remembered per entry) instead of one switch for the whole workout.
- Core tests that fail in UTC+14 (3) and at 22:13 local (1): fix the date handling, not the tests.
- UI on Fix A: 5 Train/Progress classes fail from leftover seed state; erase Fix A and reseed before the next full run.
- ☑ Archive warning: TwoPlatesAssets.appex embed fixed 5 Dec (d4a647ef; confirmed on 20261205.2 except Organizer Validate) in project.yml (dependency copy: destination wrapper, subpath Extensions; correct for an ExtensionKit Background Assets extension). Confirm on the next TestFlight archive: appex only in TwoPlates.app/Extensions (not also in PlugIns), codesign --verify --deep --strict passes, Organizer Validate passes.
- Capture tests must never overwrite: with no phase set, save with a date suffix instead of the bare name (the full UI run on 30 Nov overwrote the visual-first "before" images).
- Fix B simulator keypad stall (6 set-screen UI tests); passes on Fix A.
- Launch: TestFlight builds use the "TwoPlates Review" scheme, which includes the review tools on purpose. The App Store submission must be archived with the Release scheme, and the release check must run on that archive itself, not only on a simulator Release build.
- Long UI runs: 5 navigation classes miss taps 3–4 h into the chunked run on Fix A (4–6 Dec), pass alone. Erase/reboot the simulator between chunks so the full suite runs clean, instead of relying on reruns.
- Decided 30 Nov: #4A7FB8 stays as the body data colour, allowed only in ChartKit; banned everywhere else.
- Record the program id on each logged session (next time the store schema changes anyway), replacing the device-only program-stretch log used by the end-of-program review.
- Garmin double-counting in Health (when Garmin is built).
- Dark-mode versions of the exercise pictures (no pale squares).

## Questions for the review panel
- Teens: add a Dumbbell Romanian Deadlift to the teen list? Today a teen's deadlift swaps to the Hip Hinge Drill because the library has only three teen hamstring hinges (19a-swap, 21 Dec).
- Teens: the teen-safe swap for a front squat picked Barbell Hack Squat (19a capture). Should teen swaps for squats prefer a goblet squat when the kit has it?
- Teens: should upright rows (any kit) leave the teen list altogether? They never fill a pull slot after W8b; the panel decides whether teens keep them as a shoulder move.
- Teens: the goals Get fitter and Train for a sport (§4 teen row; sets and reps from the teen table; power moves only bodyweight jump or bound, carry or swing). Held off for teens until signed off.
- Teens: box jumps as a power move (pending).
- Teens and Apple Health (13 Dec): the 15 Nov rule (own phone; time, effort and heart rate only) is still pending. New and stricter, for the panel to note: a teen's meals write no nutrition to Health even on their own phone; a teen's watch doesn't start its own Health workout (it would add energy and distance).
- Teens: show "vs last time: +2 reps" (reps only, never load or 1RM) on the session overview? Currently off for teens.

## Hein's own tasks
- App Store Connect: if the subscriptions show as "Household Monthly" / "Household Yearly", rename only their display names to the buddies wording (product IDs stay ...household.monthly / ...household.yearly).
- Two-phone join test with your wife or Lenaigh.
- Website agent prompts (coming-soon page, icon update, invite links).
- App Store Connect: paid apps agreement, tax, banking, then subscription products.
- Does support@guardian-apps.com reach you?
- Review panel sign-off on the teen rules (Spec 31 and later notes).
- Time Machine backup of the Mac.
