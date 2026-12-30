# TwoPlates: the road to launch (order agreed 29 Dec 2026)

One list, in the order that works best. Detailed prompts live in `PROMPT-QUEUE.md`. One agent item per round; Hein's tasks run alongside.

## Phase 1 · This week: test on the phones, and two reports that need no build
Agent (no build needed; it can run while Hein tests):
1. [x] **A1 · Spec coverage check** — f04388aa, docs/SPEC-COVERAGE.md: 82 built, 9 partly built, 12 not built (all Spec 38 = item 16), 5 superseded. Home, the set screen and Meals have nothing open.
2. [x] **T1 · Session time report**, 30 Dec. Fitting and display use the same estimate. The generator adds a 5 min grace, keeps days over to hold patterns, and adds rows after fitting. → T1b decided.

Hein:
- [ ] Upload 20261229.1 (from ee100228). Untick "Manage Version and Build Number".
- [ ] Install it on both phones.
- [ ] Two-phone test with Landi:
  - [ ] Session invite.
  - [ ] Program together.
  - [ ] Invite by Messages and by WhatsApp.
  - [ ] Set page stays still at the gym.
- [ ] VoiceOver: My stats tabs read "Tab, 2 of 5".
- [ ] Delete the 18 Dec "Workout" test session.
- [ ] **Start the slow paperwork now**, because Apple takes days:
  - [ ] Paid apps agreement, tax, banking.
  - [ ] Subscription products.
  - [ ] Rename the "Household" display names.
- [ ] **Send the review panel the teen questions now** (section 7), because their sign-off takes time.
- [ ] Check that support@guardian-apps.com reaches you.
- [ ] Turn on WeatherKit for the app ID (for the run weather line).

## Phase 2 · Fix what the phones and reports find
3. [ ] **Fixes from the two-phone test:**
   - [x] H7b — 3d76fb09. The link now carries the session, a 5 s look-up covers old links, and a Join card shows on Home and Train.
   - [ ] Tests 2 and 3 results still to come; the C2 decision if WhatsApp fails.
   - [ ] Quick build (Core, app unit, affected UI classes), then retest on both phones.
4. [x] **T1b** — 02d0e684, 0 days over. [x] **T1c** — c920e641, a ±5 band. Lower volume at 30/45 min accepted. Was: use the time back on days more than 5 min under, check that weekly volume isn't lost, and see the ask on screen. Was: the minutes chosen are a ceiling. +2 at most. Give way in this order: accessories, supersets, 2-set floor, move the pattern to another day of the week, then ask. From each person's next block.
5. [x] **Set re-stamp** — dc757fae. editing a set keeps its first done time (SessionLogView:371). Must come before 16.
6. [x] **Two phones** — 83a0d05c: a late first set from the partner flips Hein's session to together.
   - Includes the time-zone test fix and the UTC+14 / 22:13 date handling.

## Phase 3 · The look: Progress and stats (what the App Store screenshots show)
7. [ ] **16 · Progress, visible and easy** (Spec 38), in sections, one commit each:
   - Progress tab: aligned tiles, less busy, Edit.
   - All sessions: grouped same-day sessions.
   - A session's page: muscle map, panels per exercise.
   - Timer left running: trim.
   - Copy: "5 lb to go"; the streak counts the current week.
8. [ ] **From A1, outside Spec 38:**
   - **Pick a goal** (32 §1): an equipment picture on each program row.
   - **Weather on runs** (24 §3) fails until WeatherKit works:
     - Hein turns on WeatherKit for com.guardianapps.twoplates (developer site › Identifiers › Capabilities and App Services).
     - The agent hides the weather line whenever weather isn't available, so a broken state is never shown.
   - Decided 30 Dec, not for launch:
     - Running power, oscillation and ground contact (running form left out, 5 Dec).
     - Separate rows for Polar, WHOOP, Oura and Withings (one Apple Health line, W5).
     - FIT/GPX import (after launch).
9. [ ] **Small look items**, one round each:
   - 9a: dark-mode exercise pictures, plus the Pick a goal equipment pictures (both are pictures).
   - 9b: Show / Hide logged sets per exercise.
   - 9c: stats seed rises realistically (needed for screenshots), plus the weather line hidden when unavailable.
10. [ ] **B7 · Build**, then a week of real use at the gym on both phones.
   - Hein trims the three October sessions with the new Trim.
   - Hein reviews the panel captures (L1, L3, L6) on the phone.

## Phase 4 · Clean up and harden
11. [ ] **Fixes from the week of use.**
12. [ ] **14 · Dead-code scan.** Covers:
    - The old email/phone invite and InviteSheet.swift.
    - The one-time repairs.
    - The SetScreenRound2 chips test.
    - The names guard: the Release build has no "Hein", "Lenaigh", "Landi" or "62b2cb27".
13. [ ] **Missing tests and test runs:**
    - Missing UI tests: the guardian approval round trip, the one-bar shared list, and change naming on the buddy's side.
    - List the 64 self-skipping tests.
    - Capture tests never overwrite.
    - Simulator setup for long runs: grant Reminders access, erase and reboot between chunks, and fix the Fix B keypad stall.

## Phase 5 · Release
14. [ ] Full round: Core, app unit, all UI classes. Mac plugged in, lid open, "Prevent automatic sleeping" on.
15. [ ] Archive with the **Release** scheme.
    - Run the release check on that archive.
    - Schema check OK, and any deploy done before upload. Never to the Vault-Ai container.
16. [ ] App Store assets:
    - Screenshots with made-up names, no faces.
    - Description, keywords, privacy labels, age rating, support URL.
17. [ ] Website agent: FAQ text to `main` twoplates.html:371; legal text "household" → buddies.
18. [ ] Submit for review.

Hein, any time before Phase 5: Time Machine backup; delete the old iCloud folders; CleanMyMac excludes DerivedData, Archives, CoreSimulator and ~/Developer/TwoPlates.

## 7. Review panel questions (teens; send in Phase 1)
- [ ] Teen rules in Spec 31 and later notes: sign-off.
- [ ] Add a Dumbbell Romanian Deadlift to the teen list?
- [ ] For teen squat swaps, prefer a goblet squat over a hack squat?
- [ ] Should upright rows leave the teen list?
- [ ] Teen goals: Get fitter and Train for a sport (held off).
- [ ] Box jumps as a teen power move.
- [ ] Teens and Apple Health: own phone only; time, effort and heart rate only; no nutrition; the watch doesn't start its own workout.
- [ ] "vs last time: +2 reps" for teens (reps only).

## 8. After launch
- [ ] Partner connections that need approval: Strava (relay built), Garmin Connect, Polar, WHOOP, Oura, Withings, Coros, Suunto. Mind Garmin double-counting in Health.
- [ ] Running form section, read from Health when a Watch recorded it.
- [ ] Record the program id on each logged session (next time the store schema changes anyway).
