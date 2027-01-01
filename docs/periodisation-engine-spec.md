# Periodisation Engine — Rules Specification v0.1 (for S&C review)

**Purpose.** The deterministic engine owns every number the app prescribes: sets, reps, load, progression, deloads, weekly volume, and the hard limits for teens. The AI layer may choose exercises within a slot, write cues and reorder accessories; it may never change a number outside these bounds. A certified strength and conditioning reviewer signs this document before the founder trial.

**Conventions.** RIR = reps in reserve. RPE = rate of perceived exertion (10 − RIR). "Hard set" = a working set at RIR ≤ 3. Volume counted as hard sets per muscle group per week. Load steps are the smallest practical increment for the implement (machine pin, 2.5 lb/1.25 kg dumbbell, 5 lb/2.5 kg barbell).

---

## 1. Inputs

| Input | Values | Source |
|---|---|---|
| Role | adult (18+), teen (13–17) | Birth date, locked by household owner |
| Goal | `recomp` (Lose fat, keep muscle), `lean` (older tone / lean out, shown as Lose fat, keep muscle), `gain` (Build muscle), `strength` (Get stronger), `fitter` (Get fitter), `sport` (Train for a sport), `general` (Move better, stay healthy). Teens: Get stronger, Build muscle, Get fitter, Train for a sport, Move better; never a fat-loss goal. Stored as the goalRaw string | Onboarding, Plan settings, Profile |
| Training age | `novice` (< 6 months consistent), `intermediate` (6–36 months), `advanced` (> 36 months, plateaued on linear progress) | Onboarding + first 2 weeks of logs |
| Equipment profile | `commercial` (machines + free weights + cables), `dumbbell` (dumbbells + bench), `barbell` (rack + bar), `bodyweight`, `home-mixed` | Onboarding, editable per session |
| Days available | 2, 3, 4, 5 | Onboarding; joint-session days pinned |
| Session length | 30, 45, 60, 75 min | Onboarding |
| Limits | injury flags by joint/region, exercise exclusions | Onboarding; always honoured |
| Recovery signal | sleep hours, self-report 1–5, optional Garmin HRV status / body battery, Apple Health resting HR | Daily, optional |

---

## 2. Template selection

| Days | Template | Slot structure per session |
|---|---|---|
| 2 | Full body A/B | Squat · Hinge · H-push · H-pull · V-push or V-pull (alternate) · Core/carry |
| 3 | Full body A/B/C | As above, rotating emphasis (A lower-bias, B upper-bias, C balanced) |
| 4 | Upper/Lower × 2 | Upper: H-push · H-pull · V-push · V-pull · Arms pair · Delts. Lower: Squat · Hinge · Unilateral · Hip/ham · Calves · Core |
| 5 | Upper/Lower/Push/Pull/Legs | 4-day structure plus a dedicated accessory/hypertrophy day on the lagging region |

**Joint sessions.** Both buddies receive the same template skeleton on shared days. Each slot resolves independently per member (exercise, load, reps). Rest periods are synchronised to the longer of the two prescriptions.

**Proposed (under consideration, not yet built): split choice and muscle-named sessions.** Today the template is chosen only from days per week and sessions are labelled "Full body A/B/C". Hein wants people to choose how they pair muscles, and sessions named for what they hit. Proposal for the review panel:
- `SplitPreference` on the member: *Coach picks* (default, current table) · *Full body* · *Upper / Lower* · *Push / Pull / Legs* · *Muscle pairs* · *One muscle a day*. Muscle pairs offers the classic pairings as chips, two per session: Chest + Triceps, Back + Biceps, Shoulders + Abs, Legs + Calves, Chest + Back, Legs + Biceps, Back + Triceps, Arms, Shoulders + Chest. One muscle a day offers Chest, Back, Shoulders, Arms, Legs, Core.
- The engine keeps the weekly volume table as the invariant: whatever the split, each muscle group lands inside its weekly set range and gets at least one exposure every 3–4 days where the split allows; if the chosen split cannot meet the minimum at the chosen days per week (e.g. one muscle a day at 3 days), the app says so plainly and offers the nearest split that can.
- Session names come from the content, never the template: "Chest + Triceps", "Legs", "Upper body", "Full body · lower focus". The friendly pass already needs this for the plain-words rule.
- Teen rules unchanged: splits that isolate small muscles for a whole session (Arms, Shoulders + Abs) are not offered to teens; teens get Full body, Upper/Lower or Push/Pull/Legs only, same volume caps.
- Coach suggestion: after four weeks the app may suggest a split change from evidence (a lagging group by set count or stalled progression, poor check-ins after long sessions, frequently skipped days) and from stated preference ("I want bigger arms"). Suggestions are shown with the reason and one tap to accept; never applied silently.
- Buddies on different splits still share a day when both sessions share a slot (e.g. one on Upper, one on Chest + Triceps both have H-push), otherwise the live session runs as two independent sessions side by side.

---

## 3. Weekly volume, intensity and rep ranges (adults)

| Goal | Training age | Hard sets / muscle / week | Main lifts | Accessories | Target RIR | Cardio |
|---|---|---|---|---|---|---|
| `recomp` | novice | 8–10 | 3×8–10 | 2×10–15 | 2–3 | 2× 20–30 min Z2 + 7–8k steps |
| `recomp` | intermediate | 10–16 | 3–4×6–10 | 2–3×10–15 | 1–3 | 2–3× 20–30 min Z2 + 8–10k steps |
| `recomp` | advanced | 12–18 | 4×5–8 | 3×10–15 | 1–2 | as intermediate, optional 1 interval session |
| `lean` | novice | 8–10 | 3×10–12 | 2×12–15 | 2–3 | 2× 20–30 min Z2 + 8k steps |
| `lean` | intermediate | 10–16 | 3×8–12 | 3×12–20 | 1–3 | 2–3× 25–35 min Z2 or 1× intervals |
| `gain` | novice | 10–12 | 3×6–10 | 2×10–12 | 2–3 | 1–2× 20 min Z2 |
| `gain` | intermediate | 12–18 | 3–4×6–10 | 3×10–15 | 1–2 | 1–2× 20 min Z2 |
| `strength` | intermediate+ | 8–12 (main lifts weighted) | 4–5×3–6 | 2×8–12 | 1–3 | 1–2× 20 min Z2 |
| `general` | any | 8–12 | 3×8–12 | 2×12–15 | 2–3 | 150 min/week moderate |
| `fitter` (Get fitter) | any | 8–12 | full body 3×8–15 on 1–3 days (2 days/week: 1, 3–4: 2, 5+: 3) | 2×10–15 | 2–3 | the other days: 1 interval session, the rest steady; the person's own cardio days win |
| `sport` (Train for a sport) | any | 8–12, lower in season | 3–4×3–6, opened by a power move (jump, throw or carry, 3×3–5 fast) | 2–3×8–10 (never below 8) | 2–3 | 1 conditioning day from 4 days/week; in season: 2 lighter lifting days |

Rules:
- Start every new block at the **bottom** of the set range and add one set per lagging muscle per week until the top of the range or a fatigue flag (§6).
- First week of any block for a new user: RIR 3–4 on all sets to establish loads; no set to failure.
- Each muscle trained ≥ 2×/week when days ≥ 3.
- `lean` differs from `recomp` in exercise selection bias (glute, hamstring, delt, back accessories at higher reps), not in intensity principle. Both are hypertrophy programmes run in a mild deficit or at maintenance (nutrition spec §8).

---

## 4. Teen overrides (13–17) — non-negotiable

| Parameter | Rule |
|---|---|
| Sets × reps | 1–3 sets × 6–15 reps on every exercise; no set below 6 reps |
| Intensity | RIR ≥ 2 on all sets (RPE ≤ 8); no AMRAP, no failure sets, no 1RM or 3RM testing, no estimated 1RM displayed |
| Frequency | 2–3 non-consecutive days/week; joint sessions count |
| Load progression | Master the top of the rep range with clean technique for 2 consecutive sessions before a 5–10% load increase |
| Exercise pool | Machines, dumbbells, cables, bodyweight, light barbell technique work. Excluded: max-effort barbell lifts, Olympic lift derivatives beyond technique with empty bar/dowel, weighted plyometrics, bodybuilding peaking or "shred" blocks |
| Warm-up | 5–10 min dynamic warm-up prescribed every session |
| Supervision | App states the parent/adult buddy supervises technique; cues shown on every exercise |
| Blocks | 4-week blocks, week 4 reduced to 1–2 sets |
| UI | No body-fat, BMI, calories, goal weight or deficit anywhere in the teen profile |
| Goals | Get stronger, Build muscle, Move better; **Get fitter and Train for a sport pending review panel sign-off** (29 Nov 2026), held off for teens until then. Sets and reps still come from this table. A teen's power move is only a bodyweight jump or bound, a carry or a swing: never a box jump (pending) or a weighted throw. Never a fat-loss goal |

Rationale: NSCA 2009 youth position statement; AAP 2020 clinical report (Stricker et al.); WHO/UK CMO strength on ≥ 3 days/week within 60 min/day activity.

---

## 5. Progression rules

**Adults, double progression (default).**
1. Prescribe a rep range (e.g. 8–10) and a load.
2. If all sets hit the top of the range at target RIR → increase load one step next session.
3. If any set falls below the bottom of the range → hold load; if it happens two sessions running → reduce load 5% and rebuild.
4. Main lifts step 2.5–5%; accessories step one increment.

**Novices, linear phase.** First 8–12 weeks: attempt a load step on main lifts every session while reps stay in range at RIR ≥ 2. Switch to double progression at the first two consecutive misses.

**Advanced.** Wave loading within the block (e.g. 4×8 → 4×6 → 4×5 across weeks 1–3 with load rising) then deload. Optional top set + back-off sets.

**Teens.** Rep-range mastery before load (see §4). No linear load-every-session phase.

**Auto-regulation.** Logged RPE two points above target on the first main lift → engine reduces remaining main-lift loads 5% for that session and marks a fatigue flag.

**Failure sets for adults (built 13 Oct 2026).** Evidence (Refalo et al. 2023 meta-analysis; Robinson et al. 2024) shows hypertrophy is similar at 0–2 reps in reserve and that going to failure costs more fatigue and recovery than it returns, so failure is a tool, not the default. Proposal:
- Adults only. Teen rule RIR ≥ 2 (§4) is untouched.
- *Last set to failure* on at most 1–3 sets per session, only on isolation and machine or cable movements (curls, extensions, raises, pec deck, leg extension, leg curl, lat pulldown, rows on a machine), never on free-bar squat, deadlift, bench or overhead press. Optional *AMRAP* on the last working set of a compound is allowed as a progression test at RIR 0–1 with a spotter or safeties, once per exercise per block.
- Cadence (Hein's decision): a block event, not a weekly habit. One *failure week* per block, the last loading week before the deload (week 4 of a 5-week block), and never two blocks in a row for the same muscle group. Off in every other week; the deload monitor counts failure sets as 1.5 hard sets. The calendar marks it "Push week" so the person sees it coming.
- Endurance variant: rest-pause or myo-reps (one activation set, then 3–4 mini-sets of 3–5 reps with 15 s rest) on one isolation movement, for members whose goal is lean-out or endurance.
- UI: a per-exercise toggle in the ⋯ menu, "Push the last set to failure", with a one-line why; the set row shows "to failure" instead of a rep target and the tick records reps achieved. Off by default; the coach offers it at the start of each block for the groups that stalled on double progression in the previous block, and the person accepts per block.

*Built 13 Oct 2026 (`TwoPlatesCore/Engine/FailureSets.swift`, `FailureSetsService` in the app). Rules as proposed, in code: `canTakeToFailure` (isolation, machine or cable; never a barbell squat, hinge, bench or press), `canTestAMRAP` (compounds, once per exercise per block, optional, spotter note), `isPushWeek` (the week before the scheduled deload, never for teens), at most three failure sets a session, no muscle group pushed in two blocks running (`Record.pushedGroups`, `previousBlockKey` crosses programs), rest-pause on one isolation movement for `lean` goals, `hardSets` counts a failure set as 1.5 (the weekly muscle tally uses it), the offer at the first week of a block for exercises that did not beat their earlier best in three sessions (`stalled`). A switch is per exercise and per block, so it lapses with the block. The set row reads "to failure", the tick records the reps achieved, the calendar event title gains "· Push week". Teens: no directive, no switch, nothing in the UI.*

---

## 6. Deloads and fatigue flags

Deload = 50–60% of the week's sets at the same loads, RIR ≥ 4, or a full week of technique work for teens.

*Rounding (19 Dec 2026, mirrors the twoplates-ios copy):* adults: main lifts halve rounded down, accessories and isolation halve rounded up, never below 2 sets (3 → 2, 4 → 2, 5 → 3); saved programs' Lighter week follows the same rule. A move already at 2 sets stays at 2, so a week with several of them lands up to about 71 % (accepted 19 Dec; RIR ≥ 4 carries the deload). Moves above 2 sets land at 50–67 %. Teens unchanged: halve rounded down, minimum 1. Stored weeks keep what they had.

*Deload effort (19 Dec 2026, mirrors the twoplates-ios copy):* every set in a deload week, the taper week before a target date and a saved program's Lighter week has RIR 4 or more: both ends of a range rise to at least 4, a higher range is kept (1–3 → 4, 2–4 → 4, 3–5 → 4–5, 5–6 stays). Applied last, so pinned rows and a sport day's power move are covered. Ranges only get easier, so a teen's effort never rises. A sport day's power move keeps its sets on a deload (low fatigue, speed is kept; accepted 19 Dec). This is what lets a deload carry up to about 71 % of the week before's sets.

Scheduled: every 4th week (teens, novices), every 5th–6th week (intermediate, advanced).

Triggered early when **two** of the following occur in one week:
- Fatigue flag on two sessions (§5)
- Self-reported recovery ≤ 2/5 on three days
- Sleep < 6 h on three nights
- Garmin HRV status "low"/"unbalanced" or body battery < 25 at session start on two days (when connected)
- Resting HR ≥ 7 bpm above 30-day average for three days
- Missed sessions ≥ 2 in the week

---

## 7. Exercise slots and swap groups

| Slot | Pattern | Commercial gym defaults | Dumbbell-only defaults | Bodyweight defaults | Teen-permitted |
|---|---|---|---|---|---|
| Squat | knee-dominant | Hack squat, leg press, Smith squat, goblet squat, barbell back/front squat | Goblet squat, DB front squat, split squat | Box squat, split squat, step-up | All except max-effort barbell |
| Hinge | hip-dominant | Romanian deadlift, hip thrust, 45° back extension, trap-bar deadlift | DB RDL, DB hip thrust, single-leg RDL | Glute bridge, Nordic curl regression | All except conventional/trap-bar deadlift above RIR 2 |
| Unilateral lower | single-leg | Walking lunge, Bulgarian split squat, leg press single | DB lunge, DB step-up | Reverse lunge, step-up | All |
| H-push | horizontal press | Chest press machine, barbell/DB bench, incline DB press, push-up | DB bench/floor press, push-up | Push-up variants | All; barbell bench with spotter and RIR ≥ 2 |
| V-push | vertical press | Shoulder press machine, DB shoulder press, landmine press | DB shoulder press | Pike push-up | All |
| H-pull | row | Seated row, chest-supported row, single-arm DB row | Single-arm DB row, bent-over row | Inverted row, band row | All |
| V-pull | pull-down/up | Lat pull-down, assisted pull-up, pull-up | Pull-up (if bar), DB pullover | Pull-up, band pull-down | All |
| Hip/ham | isolation | Leg curl, hip abduction, cable kickback | DB leg curl (hamstring on bench), band kickback | Nordic, slider curl | All |
| Quad isolation | isolation | Leg extension, sissy squat | DB-held sissy | Wall sit, sissy | All |
| Delts | isolation | Lateral raise, rear-delt fly, face pull | Lateral raise, rear-delt fly | Band pull-apart | All |
| Arms pair | superset | Cable curl + triceps pushdown, DB curl + overhead extension | DB curl + DB skull-crusher | Chin-up + diamond push-up | All |
| Calves | isolation | Standing/seated calf raise | DB calf raise | Single-leg calf raise | All |
| Core/carry | anti-extension/rotation | Cable crunch, Pallof press, farmer carry | Dead bug, DB carry | Plank, dead bug, side plank | All |
| Finisher | conditioning | Incline walk, bike intervals, rower | Skipping, shadow boxing | Bodyweight circuit | Z2 or short intervals only |

Swap rule: a swap must stay inside the slot and the member's equipment profile, respect injury flags, and keep the rep range. The AI picks the exercise; the engine validates it against this table and the exercise library tags (`slot`, `equipment`, `teenPermitted`, `jointLoad`).

---

## 8. Nutrition bounds the engine enforces (adults only)

| Parameter | Bound |
|---|---|
| Maintenance estimate | Mifflin-St Jeor × activity factor, then corrected weekly from the 7-day weight trend (±100 kcal steps, max ±300/week) |
| `recomp` / `lean` deficit | 10–20% below maintenance; never below 1,500 kcal/day men or 1,200 kcal/day women; never below estimated BMR |
| Rate-of-loss target | 0.5–1.0% body weight/week; if > 1.2% for two weeks, raise calories 150 |
| `gain` surplus | 5–10% above maintenance; rate 0.25–0.5% body weight/week |
| Protein | 1.6–2.2 g/kg body weight (cap at 2.2 g/kg for very high body mass; floor 1.6) |
| Fat | ≥ 0.6 g/kg |
| Carbohydrate | remainder; minimum 2 g/kg on training days |
| Fibre | 14 g per 1,000 kcal |
| Water | EFSA adequate intake baseline (2.5 L men, 2.0 L women total water) + 0.5 L per training hour |
| Teens | No calorie or macro targets. Behaviour goals only: protein source at 3 meals, 5 fruit/veg servings, breakfast, water ≥ 1.6–1.9 L, no energy drinks |

---

## 9. Safety and messaging rules

- Never prescribe a set to failure for anyone in week 1 of a block or for teens ever.
- Never display an estimated 1RM to a teen; adults see e1RM as "estimate".
- Injury flag on a joint removes all exercises tagged high load for that joint and offers the swap group alternative.
- Pain report (not soreness) during a session: stop the slot, substitute or skip, surface the "see a professional if it persists" copy. No medical advice.
- Rapid weight change (> 1.5%/week loss for adults over two weeks, or any loss trend in a `gain` goal) triggers a calorie recheck prompt.
- All copy stays in FDA General Wellness territory: fitness, healthy weight, healthy eating. No disease terms.

---

## 10. Reviewer checklist

- [ ] Volume ranges per goal and training age acceptable
- [ ] Teen overrides complete and conservative enough
- [ ] Progression and auto-regulation rules sensible
- [ ] Deload triggers neither too sensitive nor too lax
- [ ] Slot table covers the founder's gym (machines + dumbbells) and the teen pool
- [ ] Nutrition bounds acceptable for adult recomposition and lean goals
- [ ] Reviewer name, credential, date, signature

Review panel (6 Oct 2026): the founder (fitness diploma) plus the founder's reviewers. Recommendation: at least one reviewer with a youth strength and conditioning credential (e.g. NSCA CSCS or equivalent) signs §4 specifically, and one with a nutrition credential signs §8.

## 2.4 Session types beyond lifting (proposal, 10 Oct 2026)
A member may add cardio days (running, cycling, rowing, swimming) and conditioning days (functional-fitness mixed work) to the lifting week. Cardio: Easy (20–60 min, talk pace), Intervals (4–10 rounds), Long (one a week, +10 % a week for three weeks, held on the deload week). Conditioning: warm-up, one skill or strength piece, one workout as AMRAP 12–20 min, For time ≤ 20 min, or EMOM 10–16 min, with two scaling steps per movement. Placement: non-lift days first; easy cardio may follow a lift; a conditioning day never precedes a lower-body day; the deload week halves interval and conditioning work.

*Implemented 10 Oct 2026 in `TwoPlatesCore/Engine/ExtraTraining.swift` (`CardioPlanner`, `ConditioningPlanner`, `WeekPlacement`) with tests; the teen lines below are enforced behind the same age-class gate as every other teen rule and remain proposed until the panel signs them off.*

**Teen additions to §4 (require the panel's sign-off before they ship):** no Olympic lifts or box jumps; no For time; AMRAP and EMOM capped at 12 minutes with the effort capped at "could talk in short sentences"; loads at the technique-block level; a conditioning day counts as a hard day under the unchanged weekly hard-set cap; intervals at most 8 rounds, never sprint-to-failure; effort words only, no heart-rate zones.

## Programs: exercises stay fixed for the whole program (12 Oct, Hein)
A **program** is 8 weeks (novice and teen programs may be 6; default 8, teens as two 4-week blocks). Within a program the exercise list for each training day is fixed. Load, reps and sets progress by the rules above, deload weeks keep the same exercises at reduced sets, and the exercise selection is seeded from the program index only, never the week index. Exercises change only by the person's swap (kept for the rest of the program), an equipment or injury change, or the start of the next program, which keeps lifts that are still progressing and rotates stalled lifts and accessories. Teen safety caps are unchanged. Review panel sign-off is not required because nothing in this loosens a teen rule.

*Implemented 12 Oct 2026 (`TwoPlatesCore/Engine/Programs.swift`, `ProgramGenerator.weekPlan`). The generator seeds exercise picks from the program index only; the week index decides deloads (the §6 cycle: week 4 and 8 for novices and teens, 5 for intermediate, 6 for advanced) and the first-week set trim. Rows are held by **pins** keyed to day and row: a swap made during the program (`ProgramPins.adding`), a main lift carried into the next program (`ProgramPins.nextProgram`: carried when its best set at the end beats its best set at the start, in load or in reps at the same load; accessories and stalled lifts always rotate), or the rows locked when an existing plan was migrated (`ProgramPins.lock`). A pin is dropped when the exercise leaves the library, the person excludes it, the row's slot changes with a new split, or the person's equipment or injuries no longer allow it. The program-end review (`ProgramReview`) lists each lift's first and last best set, sessions done against planned, and working sets and volume per week; the app never shows a teen the volume total. The app seeds from the member's identifier bytes (stable across launches) and rolls a program over when eight weeks have passed since its start, or earlier from the last week's "Start next program".*

## Rules added 12 Nov 2026 (mirrors the twoplates-ios copy)

Five rules and one data change. Nothing in §4, §8 or §9 changes, and no teen limit is loosened.

1. **Prescription by role.** Isolation moves (flies, raises, curls, extensions, kickbacks and the like) always get the accessory sets, reps and rest, even when filed in a main slot. The goal-based §3 table stays as it is.
2. **Generated-day cap.** At most 7 exercises a day (6 at the New level). Exercises the person adds are never capped.
3. **Warm-up sets.** Auto (the default) warms up the first main lift for each muscle; Every main lift; Off. Never on an isolation move.
4. **Equipment follows where the person trains.** At home, only their ticked home kit; gym equipment only under Show all equipment, marked Gym. The generator, Surprise me and swaps follow the same rule.
5. **"Make it longer" on the person's own program** may take a day past 7 exercises (up to 10, 8 for a teen, as before), because it is their choice. The preview shows each changed day's new length ("Upper: 9 exercises, about 85 min") before Apply. The 7 cap stays for generated days.
6. **Teen exclusion list** (data, under the existing §4 exercise-pool rule). Machine Goblet Sissy Squat is not teen-permitted (high knee load), so a teen never gets it in a generated day, Surprise me, Quick start, a picker or a swap, and the library hides it from a teen.

## Apple Health writes (15 Nov 2026, mirrors the twoplates-ios copy, §9)
- Lifts: one workout with the exercise segments, no rest pauses (workout time = elapsed). Effort from reps in reserve (10 − average RIR). Runs: auto-pause stops only.
- **Teens:** a teen's workout is written with time, effort and heart rate only; never energy, distance or route. Heart rate is the teen's own data on their own phone and is not shown in TwoPlates; Fitness may chart it. *Pending review panel sign-off.*
- **Only this phone's person (13 Dec 2026):** a session, and any other Health or Strava write (water, nutrition, body measurements), leaves TwoPlates only when it belongs to this phone's own person. Someone else training on this phone (a together session, Finish mine, Finish for both, the 30-minute auto-save, edits) is saved in TwoPlates and synced to the household, never written to this phone's Health or Strava. No person set on the phone: nothing is written. A teen's own session on the teen's own phone follows the 15 Nov teen rule above, unchanged.

## Rules added 16 Nov 2026 (mirrors the twoplates-ios copy)
1. **Load source.** A planned load comes from the last logged *working* sets for that exercise (warm-ups and early sets under 90 % of the session's heaviest never count), then a grip or width variant's history, then an adult's reference lift, and only then the empty bar. The set screen names the source ("From Wide-Grip Barbell Bench Press last week", "From your reference lift"); "First time · start light" only with no history at all. Teens never get the reference-lift line.
2. **Saved-program sets.** An adult's accessory or isolation row in a saved program reads as 3 working sets unless the person set the count themselves (that choice is now recorded). Nothing stored is rewritten; teens keep their own table.
3. **Staple main lifts at a gym.** Main slots use staples (bench or incline press, overhead press with barbell or dumbbells, rows, pulldown, squat, deadlift). Niche variants (kettlebell military press, floor press and similar) appear only as swaps or for matching home kit. Applies to Quick start, Surprise me and generated weeks.

## 75+ sessions (17 Nov 2026, mirrors the twoplates-ios copy)
75+ = "up to 90 if the day allows". Exercise and set caps are unchanged (no filler). Adult main lifts rest 2:30, or 3:00 on a strength goal; a shared-bar session counts taking turns in the estimate. The preview shows the honest estimate rounded to 5 minutes.

## One time estimate (19 Nov 2026, mirrors the twoplates-ios copy)
Every session length the app shows (program day, Quick start, Surprise me, Make it longer, 75+) comes from one estimator: working sets × (set time + rest for that exercise's role), warm-ups, changeovers, and taking turns on a shared bar. Plans generated before this change keep their stored budget; newly generated plans use the estimator.

## Rules added 20 Nov 2026 (mirrors the twoplates-ios copy)
1. **Strength days in new programs:** at least 3 exercises (main lift 3–5 sets at 3:00 rest, a second lift 3 sets, two accessories as a superset at 60–90 s). Default 60 min; at 45 min the main lift drops to 3 sets so the accessories fit. Running programs keep their budget.
2. **75+ fill:** only Push, Pull, Legs, Upper and Full body fill toward 75–90 min. Core and Arms cap near 45 min and show the honest estimate with a short note.
3. **Training together:** One bar = same exercises in the same order, each lifter with own sets, reps, loads and rest (teen sets follow §4; swap anything not teen-permitted). Two stations = own plans ordered by slot so both work the same muscle group at the same time, on different equipment where the kit allows.

## Rules added 21 Nov 2026 (mirrors the twoplates-ios copy)
1. **Logged sets are never deleted by a flow action.** Restart keeps every logged set and the start time; Remove buddy keeps that person's sessions on the phone ("with <name> (removed)"); Move or Skip on a day with logged sets finishes and saves what was logged; only a session with no logged sets may be discarded.
2. **§4 teen permissions default:** after a move to a new container or any loss of the guardian's approval record, every teen permission is off until the guardian approves again; old values on the phone never switch anything on. The guardian sees "Review <teen>'s permissions" until saved. *Pending review panel sign-off.*

## Rules added 26 Nov 2026 (mirrors the twoplates-ios copy, §7): Full body moves and the area order
- Olympic lifts and their variants (cleans, snatches, jerks, high pulls, clean & press), thrusters, Wall Ball, Man Maker and the Turkish get-up are **Full body** moves. The generator places them only in a finisher/power slot, never as a main lift, even when one is a favourite. Snatch-Grip Deadlift stays a hinge (Legs/hamstrings).
- Teens see only the teen-permitted ones (§4 unchanged).
- Sled push and pull are cardio, timed in minutes. Adductors are a muscle within Legs.
- Every exercise has exactly one primary area; secondary areas count half toward weekly volume.
- Area order everywhere: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Full body, Cardio.
- Nothing in §4, §8 or §9 changes.

## Rules added 27 Nov 2026 (mirrors the twoplates-ios copy, §7): arms and core on upper/lower weeks
- Every generated upper day includes a biceps and a triceps move, paired as one superset; every lower day ends with core work.
- To stay inside the day's minutes and the 7-exercise cap, accessories are dropped in this order: delts, calves, a quad isolation, a hamstring curl, the single-leg move, a second pull, then the shoulder press. Never dropped: the day's first lift, its only press, pull or leg exercise, and the arm pair and core move.
- Strength days keep their shape: their accessory superset becomes the arms pair or takes the core.
- 30-minute days are too short for the lead lift plus the arm pair and keep their previous shape.
- The day line names its areas in the standard order, then core and cardio ("Chest, back, shoulders, arms"; "Legs · core").
- Lifting-only plans show an optional "Add a cardio day" link (Plan settings › Lifting + cardio); nothing changes unless the person saves.
- Generated weeks are fitted with the single time estimate, within 5 minutes of the chosen session length, using the drop order above.
- Teen limits unchanged.

## Rules added 29 Nov 2026 (mirrors the twoplates-ios copy, §7): day names
- Guided and generated day names say what is trained, from the day's primary muscle groups ("Legs & chest", "Upper & hamstrings"). Never a bare letter or number ("Easy A", "Day 1").
- Two days with the same focus get a second word after " · " saying how they differ ("Upper · press" / "Upper · pull", "Lower · squat" / "Lower · deadlift"). No name repeats within a program; 22 characters or fewer; no invented jargon.
- Screens drop only a trailing repeat number from a day name, never the second word.
- Each day on a goal's sheet shows "N exercises · about M min" from the single time estimate; run and interval days show minutes.
- "What you need" lists the real kit from the program's exercises, never "Whatever you train with".
- Stored generated names stay as they were (plans and history hold them); weeks already built keep old names until rebuilt. A person's own day names are never changed.

## Rules added 29 Nov 2026 (mirrors the twoplates-ios copy, §3 and §4): goals, focus areas, target date
- Two new goals, Get fitter and Train for a sport (table in §3; teen row in §4, pending review panel sign-off). An old "Build muscle, lose fat" shows as Lose fat, keep muscle.
- The in-season switch also applies to adults training for a sport (still behind the review-only idea switch).
- Focus areas ("Anything to bring up?"): arms, glutes, shoulders, back, core or legs, at most two, via the existing focus groups (small extra volume).
- Target date ("Training for something?"): a race, holiday or event; the week before the date is a taper, run as the usual deload week. Stored in the existing training-times JSON, so no CloudKit change. Saving Plan settings keeps the date.
- Suggestions lean to the goal: a focus area picks its program first (arms → Bigger arms); otherwise Get fitter → Short and sharp, Train for a sport → Service ready. Quick start opens on the focus area, or full body for Get fitter and Train for a sport. Surprise me treats a focus area as three days more rested. Builder: the person's own logged exercises first, then focus-area staples lead within each tier.

## Change on a day: swap, easier, shorter, skip (14 Dec 2026, Hein; mirrors the twoplates-ios copy)
Home's "Next in your program" card and every day on Train have Change, with four choices. Each changes only this week's planned week (kept in the week's existing plan data; no new stored field).
1. **Swap with another day this week.** Lists the other days still to do this week (today or later, not finished, not skipped) with their minutes. The two days trade dates; the week keeps the same days. A swap is never offered if it would put two hard leg days (lifting days built on the legs, not made easier) or two long runs on consecutive days.
2. **Something easier instead.** Cardio: the same minutes and zone on another machine (run, bike, row), or a walk of the same minutes at an easy effort. Conditioning: a walk of the same minutes. Lifting: the same exercises (the same muscles) with every working set opening at 0.9× the load (the easier-week factor); a teen also keeps at least 2 reps in reserve on every set. An easier leg day or easier long run no longer counts as hard for the spacing rule.
3. **Shorter version.** 20, 30 or 45 minutes, only lengths shorter than the day. A lifting day is fitted with the single session time estimate: exercises come off the end, the first always stays, sets and reps are unchanged. Cardio and conditioning simply run those minutes.
4. **Skip today.** The day is marked skipped, not missed: it stays in the week marked "Skipped", is never counted as a missed session (deload signals), and is never carried into next week (no doubling up). No guilt copy.

After two skips in one week the app offers **Repeat this week next week** ("Your program ends one week later, on <date>."); it is never applied automatically. If tapped, the days still to do this week are set aside (not missed) and the program's start moves one week later, so next week repeats this week of the program and the program ends one week later. If a target date is set and the extra week would end the program after it, or make the added week its taper week, the repeat is not offered: the sheet says why and offers only "Keep the week as it is", swapping a day still to do, or making one shorter. A target date already past changes nothing.

Teens get the same four choices; teen caps and sets are unchanged (an easier day is lighter and keeps at least 2 reps in reserve, a shorter day only has fewer exercises, and teen cardio keeps no zone). Review panel sign-off is not required because nothing in this loosens a teen rule.

## Built and Quick start sessions count toward the week (14 Dec 2026, Hein; mirrors the twoplates-ios copy)
Every built or Quick start session that is finished and trained (lifting: at least one done set) always counts toward the week: sessions this week, streak, week balance and muscle sets. "Sessions this week" is the program days done plus these sessions when they cover no day (the program's days stay the total; stats cap a week at its planned days).

It also counts as a program day when it covers that day:
- **Lifting:** at least about 70 % of the planned day's hard sets land on the same muscle groups. Each exercise's sets count on each of its primary muscle groups; per group the done sets count up to the sets planned there, so extra sets on one group never make up for another.
- **Cardio:** at least about 70 % of the planned minutes in the same zone (steady for easy and long runs, hard for intervals).
- Lifting never covers a cardio day and cardio never covers a lifting day. Conditioning covers nothing. Done, skipped and already-covered days are never covered again.

Then:
1. It covers today's day: that day is marked "Done your way".
2. It covers another day still to come this week: asked once, at the end, "Count it as Thursday's Legs?". Yes moves that day onto today with Change's swap (today's day takes its date) and marks it done your way; a move that would put two hard leg days or two long runs back to back is never offered. No keeps it as an extra.
3. It covers nothing: an extra; the next program day stays next. If it did at least 3 hard sets on a muscle group that a lifting day in the next 48 hours trains, the finish summary suggests that day's lighter version (Change's Something easier); it is never applied unasked.

A covered day is only marked done: a program lift progresses only from its own done sets (the done-set rule), so a lift that was not done does not move. The finish summary says what the session counted as, with Undo; Undo un-marks the day and puts a moved day back on its date. The link is kept on the covered day in the week's existing plan data (no new stored field); "asked once" is remembered on the phone. The start screen reads "It counts toward your week, and as a program day if it covers one." Teens: the same rules; nothing here changes a teen load, set or limit.

## Quick start lineups (15 Dec 2026, Hein; mirrors the twoplates-ios copy)
- Every Quick start day: never two exercises from one swap group; main lifts first, then other compounds, then isolation. Only moves the person's kit allows. Teens: teen-permitted moves, the teen table, at least 2 reps in reserve.
- Pull: a vertical pull (never a pullover), a compound row, a rear-delt move (face pull, reverse fly, rear-delt row), then one biceps move per 45 min. Never an upright row, high pull or shrug.
- Push: a horizontal press, an overhead press, a lateral raise (a fly shares the bench press's swap group), then one triceps move per 45 min.
- Legs: a two-leg squat or leg press, a deadlift or good morning, a single-leg move, then a hamstring curl or calf raise. No leg extension.
- Short days use the longest start of the lineup that fits, so the overhead press comes before the lateral raise and the hinge before the lunge. A short day may end up to 5 min past the chosen time.
- Teen at home: the hinge is the Hip Hinge Drill (no teen-safe deadlift at home).
- Partners: a partner's move on other kit stays the same move; if pairing would break a rule, the partner keeps their own plan. A teen beside an adult may finish up to about 12 min earlier at 60 min (less volume, by design).
- 75+ min, adults only: one more set on each accessory and isolation move (never the main lifts), 3 min rest on the first main lift, no extra exercise. Teens get the 60-min day.
- Per-muscle session cap: at most 10 hard sets per muscle group in one session, counting each exercise's sets on each of its main muscles. An extra set that would pass 10 is skipped. A teen cap is a panel question, not set here.
- Program days don't follow these lineups yet (W6: required patterns from each person's next block).

## Program day patterns (18 Dec 2026, Hein; mirrors the twoplates-ios copy)
- Applies to every program built from 18 Dec on (first program, next program, goal or program change). A program already running, run again or resumed keeps its days and progressions. Pick a goal programs are hand-designed and keep their shape.
- Required patterns per day: Push = a horizontal press and an overhead press. Pull = a vertical pull, a row and a rear-delt move. Legs = a squat or leg press, a hinge and a single-leg move. Upper = a horizontal press, a vertical pull, a row and an overhead press. Lower = a squat or leg press, a hinge and a single-leg move.
- Full body: every day has a squat or leg press, a hinge, a horizontal press and a row; the overhead press, single-leg move and vertical pull take turns (two days: A gets the overhead press and single-leg move, B the vertical pull; three days: one each). The week covers all seven.
- A pullover never counts as the vertical pull or the row; it may sit beside a real one. A hip thrust or glute bridge never counts as the hinge.
- Programs may repeat a pattern (bench plus fly, a second row) once the required ones are there. Never the same exercise twice in a day.
- A missing pattern is added from the person's kit and age; when Legs and Lower share a week, the added move avoids the other day's exercises if the kit allows.
- Short days: the patterns stay, other accessories go first, then main lifts drop to 3 sets (2 at 30 min or less). The day is sized on its usual sets, so every week of a block has the same exercises.
- Order: main lifts, other compounds, isolation, then core and a finisher; a sport day's power move stays first. A superset counts as one block, placed by its later half.
- At most 10 hard sets per muscle group per session. Teens: teen table, teen-safe moves, at least 2 reps in reserve.
- Cap drop (19 Dec, W6b): when the 10-set cap would leave a move under 2 sets, the move goes; if it was half of a superset, the other half becomes a straight set with its own rest. A required move keeps at least 2 sets. Decided on the day's usual sets, so every week of a block keeps the same exercises. Quick start never cuts sets for the cap.
- Deload rounding (19 Dec, W6c): see §6.
- Teens: a 2-set accessory in a teen's first (intro) week stays at 1 set. It's technique practice, and raising teen volume needs the review panel, so this is the one allowed 1-set move.

## Pick a goal weeks are balanced (19 Dec 2026, Hein; mirrors the twoplates-ios copy §3)
- Applies to each person's next block on a Pick a goal program; a running, paused, resumed or repeated program keeps its days. Day names, order, main lifts and lengths stay; a day lists the patterns it must hold and missing ones are added on the day that trains that area, from the person's teen-safe and kit-allowed list. Over length: the lowest accessory goes first. 10-set cap, 2-set floor and deload rules apply.
- General goals (back-to-it, full-body-45, lean-and-strong, move-together, bodyweight-strength, service-ready): the week covers all 8 patterns.
- Focus goals (bigger-arms, strong-shoulders, glutes-and-hinge, core-that-holds, first-pull-up): keep their focus, plus a squat and a hinge each week, and a row or vertical pull and a rear-delt move in any week that presses. A low accessory slot makes room; Strong shoulders keeps its 5 delt rows, Bigger arms its 6 arm rows. Glutes and hinge never presses, so it gets no upper-body work.
- Exempt: move-freely (mobility) and short-and-sharp (interval timers, no exercises).
- On goal days a frog pump is glute work, not a hinge; a farmer carry is core work, not a power move, outside sport days.
- A goal rolling into its next block keeps main lifts that were still progressing.
- An upright row or high pull never fills a pull slot or the shoulder slot of a day that pulls, on any day (programs, goals, Quick start); the pick is redone with a face pull, reverse fly or rear-delt row. This also changes running programs where they held one. Shrugs are not upright rows (W8b, 19 Dec).
- Hinge slot, new programs and balanced goals only: a back extension or single-leg Romanian deadlift first when the kit has one, then another hinge, the Hip Hinge Drill only when nothing else fits. A glute slot keeps its glute move (W8b, 19 Dec).

## A block keeps its exercises (24 Dec 2026, Hein; mirrors the twoplates-ios copy, L1 e8d48f7e)

- A week not yet built takes its exercises from the latest stored non-deload week of the same block: same moves, same order. Library and risk-list changes apply from the person's next block.
- Only the exercise is held. Sets and effort stay that week's own (deloads, the New lifter first-week trim and the 10-hard-set cap still apply).
- These win over the hold: the person's own swap; a one-off change to a day; a move that has left the library or that the person excluded; a kit change; a rebuild the person asks for (the rest of the block then keeps what that rebuild picked).
- A move that becomes unsafe for the person is swapped at once by the swap rules (same movement and main muscle, plainest variant first for a teen or novice), in held and already-built weeks. The row's note reads "Changed for safety".
- A buddy's copy of a shared program follows the starter's block, so it inherits the hold; the buddy's own reads still get the safety swaps.
- Teens: rules unchanged.

## The minutes are a guide (30 Dec 2026, Hein; mirrors the twoplates-ios copy, T1b 02d0e684 and T1c c920e641)

- The minutes a person picks (30, 45, 60, 75, 90) are a guide: aim for a band of the minutes ±5 (45 → 40 to 50). A planned day in the band shows as the person's minutes; outside it, the nearest 5.
- Over: a day may run up to +5 before anything gives way. Above that, give way in this order: (a) trim accessories; (b) pair non-competing moves as supersets (never two moves on the same muscle, never at New, rest the longer of the two; teen rests unchanged); (c) required rows down to the 2-set floor; (d) move a pattern to another day of the same week, so the week covers every required pattern. A day still more than 10 over covers what fits, and the person is asked once per program: "Your 30-minute days need about N", with Keep / Make them N, or "Add a day" for an adult 30-minute week that would need 45+ and has room (not for teens, goal programs or buddy-shared weeks).
- Under: a day more than 5 under gets time back in reverse order until it is inside the band, within the 10-hard-set muscle cap, the level's weekly sets and the teen table. Long days (75, 90) may still finish short because those caps stop them; extra volume is never added just to fill time.
- Short weeks carry less volume: at 30 and 45 minutes adults train fewer weekly sets than before T1b, because those days used to run 8–11 minutes over (accepted 30 Dec).
- Rows added after fitting (power first, muscle focus) go through the same fit. Deloads and first weeks reuse the fitted normal week with lighter sets. Teens: teen table, floors and rests unchanged.
- Starts from each person's next block; the block running now keeps its days.

## Stopping and deleting a program (30 Dec 2026, Hein; mirrors the twoplates-ios copy, P3 9b54ebb1)

- Programs a person built can be deleted (⋯ or long press › Delete…, with a confirm). Deleting the program in use first stops it.
- The program in use can be stopped (⋯ › Stop this program). Afterwards nothing is planned: this week's and later planned weeks for it are removed, and Home and Train offer Pick a goal, Build a program, Quick start and Pick a day. A stopped program waits at the week it stopped; Resume brings it back there.
- Guided programs (goals and the TwoPlates plan) can be stopped or finished early, never deleted.
- A buddy's copy has no Delete or Stop, only Back to my program. When the starter stops or deletes it, the copy says so and switches off at the buddy's next session, never mid-session.
- Logged sessions, sets, PRs and streaks are never removed by a stop or a delete.
- Teens: a program a guardian started with the teen can only be stopped by the guardian. This tightens the teen rules. Review panel sign-off: pending.

## Taking turns on two phones (31 Dec 2026, Hein; mirrors the twoplates-ios copy, V2 8e4da1c3)

- On two phones each phone is its owner's: it shows and logs only its own person's sets, with their own loads; it refuses to log the other person's set. Whoever started goes first.
- Not your turn: "<Name> is lifting · you're next" with your next set; rest timer stays; no Log set.
- Your turn: the screen switches with a "Your turn" banner, a haptic and the system sound (quiet in silent mode); in the background or locked, a time-sensitive notification "Your turn · <exercise> <load> × <reps>" and the Live Activity updates. Teens: no load on the lock screen or Live Activity ("Your turn · Kickback × 12").
- The top line names the other person and their progress, never yourself. One phone: unchanged.

## Asking a buddy in the app (31 Dec 2026, Hein; mirrors the twoplates-ios copy, V2b 41c5df65)

- A text invite is only for becoming a buddy. Starting a session or a program with a buddy who joined on their own phone sends no text: their Home and Train show a Join card and a notification "<Name> started <session> with you · Join"; the starter sees "Asked <Name> · waiting", then "<Name> joined".
- "Send a link instead" appears after about 30 s and is offered automatically after 2 minutes with no answer.
- A session planned for the buddy on the starter's phone is never offered as the buddy's own "Carry on" while it waits for them; they see the Join card.
- Teens: only someone their guardian approved can ask them; the ask also shows on the guardian's phone.

## Arms lineups (31 Dec 2026, Hein; mirrors the twoplates-ios copy, Q1 70d736ed)

- An Arms day (Quick start or a program's Arms day): triceps moves never fewer than biceps moves; forearms at most 1 up to 60 minutes, 2 from 75+; one overhead triceps move from 45 minutes when the kit has one.
- Counts: 30 min 1 biceps, 1 triceps (+1 forearm if it fits); 45 min 2/2/1; 60 min 2/3/1; 75+ 3/3/2 (eight moves, the one exception to the seven-exercise cap). New lifters and teens: 2/3/1 at most.
- Order: triceps first, then biceps and triceps take turns; a forearm move sits between two triceps moves or at the end; never two moves of one family back to back.
- Body-only kit: a triceps-led press (diamond push-ups, bench dips) counts as a triceps move.
- Arms days may come in under their minutes (60 ≈ 45, 75+ ≈ 60); the honest estimate is shown and nothing is padded. The person can always add or remove sets and exercises during the session.

## Holds and carries in seconds; block hold for Arms (31 Dec 2026, Hein; mirrors the twoplates-ios copy, Q1b ba71a11a)

- Holds (planks, Dead Hang, Plate Pinch, Towel hang, wall sit, isometric squat holds) and carries (farmer and suitcase carries, Trap Bar Carry) are planned and logged in seconds, for example "3 × 20–40 s", with a timer on the set. Carries are timed only at launch; distance is for later.
- Teens: adult hold seconds with teen sets (at most 3) and 2+ reps in reserve; a hold in seconds is not counted against the teen 6–15 rep band.
- The Arms rule applies from each person's next block (a per-program mark, no stored field change); a running block keeps its Arms days, apart from safety swaps.
- During a session nothing is blocked: a person can add or remove sets and exercises whatever the planned minutes.

## Holds everywhere, and the session clock (31 Dec 2026, Hein; mirrors the twoplates-ios copy, Q1c af80f7d9)

- A logged hold or carry reads in seconds everywhere ("24 kg · 40 s", "BW · 45 s"), on the phone, Watch, Live Activity, history, charts, PRs, reviews and the buddy feed; never "× 40". Teens: seconds only, never a load, on the Live Activity.
- Records: a hold's record is the longest hold at the same load (or bodyweight); a carry's is the longest carry at the same load. A longer set at a lighter load is not a record; the first set at a new load has nothing to beat; one record per exercise per session. Holds and carries chart their longest set in seconds, with no estimated 1RM.
- Session clock: it turns amber past the planned estimate, and that point moves by the estimated time of every set or exercise added or removed, so changing the session never makes it look late. A session with no planned day uses its exercises as they stand, never earlier than the usual session length.

## A superset's halves have the same sets (31 Dec 2026, Hein; mirrors the twoplates-ios copy, Q2b 3f0e0d66)

- In a pair the app makes, both halves have the same number of sets: the pair takes the main half's sets (the main lift's half, else A1), and the partner matches up or down only within the level's most sets for that exercise (adult main lift 5, adult accessory 4, teen 3), 10 sets per muscle in the session and the level's weekly sets; otherwise the pair splits back into two straight rows. No pairs for New teens.
- A pair a person makes by hand ("Superset with next") keeps each exercise's own sets (decided 31 Dec).
- The Arms rule is applied only to Arms days, after the week is built, so it never changes other days' sets.

## Loads someone can load (1 Jan 2027, Hein; mirrors the twoplates-ios copy, 16d 027a9493)

- Loads are stored in kg and planned and shown in steps a person can actually load in their unit. Pounds: barbell 5 lb steps (2.5 lb when the household's plates include 1.25 lb plates), dumbbells 5 lb steps at every weight, kettlebells real sizes. Kilograms: unchanged, apart from kettlebells snapping to real sizes.
- Working sets are numbered from 1; warm-ups show "W".
- Farmer carries show the load per hand ("2 × 70 lb · 45 s"); suitcase carries say "each hand".
