# TwoPlates: everything still to do (29 Dec 2026)

One list. Detailed prompts live in `PROMPT-QUEUE.md`. Tick here when the queue ticks.

## 1. Now (Hein)
- [ ] Upload 20261229.1 (from ee100228). Untick "Manage Version and Build Number".
- [ ] Install it on both phones (Hein and Landi).
- [ ] Two-phone test, and send the results:
  - [ ] **Session invite.** Does her phone open the session, or only the buddies invite? (If it opens only the buddies invite → H7b.)
  - [ ] **Program together.** Her phone asks Join / Not now. After Join, both Train pages say "You and Landi: … today".
  - [ ] **Buddy invite by Messages and by WhatsApp.** Does the link open and join? Does "Join Hein's buddies on TwoPlates" come with it? (If WhatsApp fails → C2 decision.)
  - [ ] **At the gym.** Nothing on the set page moves after logging a set.
- [ ] VoiceOver check: My stats tabs read "Tab, 2 of 5".
- [ ] Delete the 18 Dec "Workout" test session.

## 2. Agent: fixes and features before launch (in this order)
1. [ ] Anything the two-phone test finds. H7b if the session invite fails; C2 follow-up if WhatsApp fails.
2. [ ] **T1:** the shown session time matches the minutes chosen. Fresh days run 46/61/68 min against 45/60. Report first.
3. [ ] **Set re-stamp:** editing a set later changes its done time (SessionLogView:371). Keep the first done time. Must come before 16.
4. [ ] **Two phones:** if the partner logs their first set after Hein finished, flip Hein's session to together.
5. [ ] **A1 (new): spec coverage check, report only.** Specs 21–38 were partly built before this list existed: which parts are built, partly built, or not built? See section 3.
6. [ ] **16 · Progress, visible and easy** (Spec 38). See section 3.
7. [ ] **14 · Dead-code scan.** Includes the old email/phone invite, InviteSheet.swift, and the one-time repairs tied to 62b2cb27. The Release build must not contain "Hein", "Lenaigh", "Landi" or "62b2cb27".

## 3. Look, stats and pages (aesthetics)
- [ ] **16 · Progress tab** (Spec 38, mockup 42):
  - Week panel.
  - At a glance grid: equal tiles, top-aligned, Edit to choose and reorder.
  - Fixes the Volume this month / Muscle freshness rows that weren't aligned (5 Dec).
  - Fixes the "too busy" All stats page (5 Dec).
- [ ] **16 · All sessions:**
  - Month panels, search, filter chips.
  - One headline number per row.
  - Same-day sessions of one plan day grouped; "N of M exercises" moves to the subtitle (the three "Leg day" rows from 5 Dec).
- [ ] **16 · A session's page:**
  - Muscle map: primary in strength green, secondary in light green.
  - Time, average bpm, hard sets, Main benefit, Felt.
  - One panel per exercise, with the PR chip and "vs last time" (teens: reps only, pending the panel).
  - Zones from Health.
  - ⋯ menu: Edit, Trim time, Delete.
- [ ] **16 · Timer left running:** "This ran 5 h 16 min. Trim to the last set?". Hein then trims the three October sessions (Oct 6, Oct 18, Oct 25).
- [ ] **16 · Copy fixes:**
  - "5 lb to go" instead of "within 10 %".
  - The streak counts the current week once its target is met (no more "0 wk" after 3 sessions).
- [ ] **Show / Hide logged sets per exercise** (remembered per entry), not one switch for the whole workout.
- [ ] **Dark-mode exercise pictures** (no pale squares in Dark).
- [ ] **Stats seed data rises realistically** (a few % a week), so captures and App Store shots don't show +390 %.
- [ ] **A1 spec check** (Specs 21–36) for anything not yet built:
  - 21 My stats as analysis and the run detail page.
  - 24 Edit a run, auto-stop, run statistics.
  - 25 Readiness, scores, real chart axes.
  - 26 Accent themes.
  - 27 Set screen polish.
  - 28 Train › Log "Your week".
  - 34 My stats tabs and the session overview.
  - 36 Visual-first.
- [ ] Panel captures for Hein's review: panels/L1, L3, L6 (Spec 37). Look at them once on the phone build.
- [ ] Website: legal text still says "household" (website agent); FAQ text to `main` twoplates.html:371.

## 4. Tests and tooling (fold into the next items that touch them)
- [ ] HabitSharingFU4Tests: pin the time zone (fails on Pacific time).
- [ ] Core date handling that fails in UTC+14 and at 22:13 local: fix the code, not the tests.
- [ ] SetScreenRound2 together-chips test never seeds a session: seed it or remove it (item 14).
- [ ] List the 64 self-skipping app tests with reasons.
- [ ] UI tests still missing:
  - The guardian approval round trip (19b-fix).
  - The one-bar shared list (W7).
  - Change naming on the buddy's side (19b).
- [ ] UI runs:
  - Grant Reminders access after erasing the simulator.
  - Erase and reboot between long chunks.
  - Fix B keypad stall.
- [ ] Capture tests never overwrite (date suffix).
- [ ] Mac sleeps during long runs even with caffeinate. Hein: plugged in, lid open, "Prevent automatic sleeping when the display is off".

## 5. Release (after sections 2–4)
- [ ] Full round: Core, app unit, all UI classes.
- [ ] Archive with the **Release** scheme. Run the release check on that archive (no review tools, no debug seed, no names).
- [ ] CloudKit: schema check OK. Deploy anything new before upload, and never to the Vault-Ai container.
- [ ] App Store assets:
  - Screenshots with made-up names, no faces.
  - Description, keywords, privacy labels, age rating, support URL.
- [ ] Submit for review.

## 6. Hein's own tasks
- [ ] App Store Connect:
  - Paid apps agreement, tax, banking.
  - Subscription products.
  - Rename the "Household Monthly/Yearly" display names to the buddies wording (product IDs stay).
- [ ] Does support@guardian-apps.com reach you?
- [ ] Review panel sign-off on the teen rules (section 7).
- [ ] Time Machine backup; delete the old iCloud folders "(moved to Developer 12 Dec)".
- [ ] CleanMyMac excludes DerivedData, Archives, CoreSimulator and ~/Developer/TwoPlates.

## 7. Review panel questions (teens)
- [ ] Teen rules in Spec 31 and later notes: sign-off.
- [ ] Add a Dumbbell Romanian Deadlift to the teen list?
- [ ] For teen squat swaps, prefer a goblet squat over a hack squat?
- [ ] Should upright rows leave the teen list?
- [ ] Teen goals: Get fitter and Train for a sport (held off).
- [ ] Box jumps as a teen power move.
- [ ] Teens and Apple Health: own phone only; time, effort and heart rate only; no nutrition; the watch doesn't start its own workout.
- [ ] "vs last time: +2 reps" for teens (reps only).

## 8. After launch
- [ ] Partner connections that need approval: Strava (relay built, waits on Strava), Garmin Connect, Polar, WHOOP, Oura, Withings, Coros, Suunto. Mind Garmin double-counting in Health.
- [ ] Running form section, read from Health when a Watch recorded it.
- [ ] Record the program id on each logged session (next time the store schema changes anyway).
