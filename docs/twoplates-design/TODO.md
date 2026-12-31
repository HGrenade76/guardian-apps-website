# TwoPlates: the road to launch (updated 30 Dec 2026)

One list, in order. Detailed prompts live in `PROMPT-QUEUE.md`. One agent item per round; Hein's tasks run alongside.

## Done since 29 Dec
- A1 spec check (f04388aa).
- Session time: T1 report, T1b (02d0e684), T1c ±5 band (c920e641).
- H7b session invite and the Join card (3d76fb09).
- Set re-stamp (dc757fae).
- Late together flip and the time-zone fixes (83a0d05c).
- P3 Stop and Delete a program (9b54ebb1).
- The missing SwiftData import fix.
- B7 build 20261230.1 (896da778), on both phones.
- Two-phone test: Landi's Join works ✅.

## Now: agent (one at a time)
1. [x] **V2 · Taking turns on two phones** (8e4da1c3). Each phone shows its owner's set; "Your turn" comes with a banner, a vibration, a sound and a notification; the top line shows the other person.
2. [x] **V2b · Ask a buddy in the app, not by text** (41c5df65). Text only the first time; after that the buddy gets a Join card and a notification, with "Send a link instead" as fallback.
2b. [x] **V1 · Set screen look** (10f8d0a6):
   - The grey box around the picture.
   - The set to do now cut off under "Up next".
   - The empty "Muscles worked" label.
3. [x] **V3 · Join sheet** (f15e6f03): short, and shows her exercises and the mode.
4. [ ] **B8 · Quick build**, then retest on both phones.

## Now: Hein
- [ ] On 20261230.1:
  - [ ] **Test 2: program together.** Join program / Not now; "You and Landi: … today".
  - [ ] **Test 3: invite by WhatsApp and Messages.** Does the link open and join?
- [ ] VoiceOver: My stats tabs read "Tab, 2 of 5".
- [ ] Delete the 18 Dec "Workout" test session.
- [ ] **Slow paperwork (Apple takes days):**
  - [ ] Paid apps agreement, tax, banking.
  - [ ] Subscription products.
  - [ ] Rename the "Household" display names.
- [ ] **Send the review panel the teen questions** (section 7).
- [ ] Check that support@guardian-apps.com reaches you.
- [ ] Turn on WeatherKit for the app ID.

## Next: the look (what the App Store screenshots show)
5. [x] **16 · Progress, visible and easy** (Spec 38, fdcacf3e + 8ca1c53a; follow-ups 16b moved part-day in Train, 16c muscle-map exception, Finish test, Health trim), in sections:
   - Progress tab: aligned tiles, less busy, Edit.
   - All sessions: grouped same-day sessions.
   - A session's page: muscle map, panels per exercise.
   - Timer left running: Trim. Hein then trims the three October sessions.
   - Copy: "5 lb to go"; the streak counts the current week.
6. [ ] **Small look items**, one round each:
   - 9a: dark-mode exercise pictures, plus the Pick a goal equipment pictures.
   - 9b: Show / Hide logged sets per exercise.
   - 9c: realistic stats seed for screenshots, plus the weather line hidden when unavailable.
7. [ ] **Build**, then a week of real use at the gym on both phones. Hein reviews the panel captures.

## Then: clean up and harden
8. [ ] Fixes from the week of use.
9. [ ] **P3b:** a stopped program and the paused list sync to the person's other devices (iPad).
10. [ ] **14 · Dead-code scan.** Covers:
    - The old email/phone invite.
    - The one-time repairs.
    - The SetScreenRound2 chips test.
    - Names guard: no "Hein", "Lenaigh", "Landi" or "62b2cb27" in the Release build.
11. [ ] **Missing tests and test runs:**
    - Missing UI tests: the guardian approval round trip, the one-bar shared list, and change naming on the buddy's side.
    - List the self-skipping tests.
    - Capture tests never overwrite.
    - Simulator setup for long runs.
    - If the 30 s launch stall in B7 repeats, profile the launch.

## Release
12. [ ] Full round: Core, app unit, all UI classes. Mac plugged in, "Prevent automatic sleeping" on.
13. [ ] Archive with the **Release** scheme.
    - Run the release check on that archive.
    - Schema check OK, and any deploy done first. Never to the Vault-Ai container.
14. [ ] App Store assets:
    - Screenshots with made-up names, no faces.
    - Description, keywords, privacy labels, age rating, support URL.
15. [ ] Website agent: FAQ text to `main` twoplates.html:371; legal text "household" → buddies.
16. [ ] Submit for review.

Hein, any time before release: Time Machine backup; delete the old iCloud folders; CleanMyMac excludes DerivedData, Archives, CoreSimulator and ~/Developer/TwoPlates.

## 7. Review panel questions (teens)
- [ ] Teen rules in Spec 31 and later notes: sign-off.
- [ ] Guardian-only stop of a program the guardian started (P3; tightens the rules).
- [ ] Add a Dumbbell Romanian Deadlift to the teen list?
- [ ] For teen squat swaps, prefer a goblet squat over a hack squat?
- [ ] Should upright rows leave the teen list?
- [ ] Teen goals: Get fitter and Train for a sport (held off).
- [ ] Box jumps as a teen power move.
- [ ] Teens and Apple Health: own phone only; time, effort and heart rate only; no nutrition; the watch doesn't start its own workout.
- [ ] "vs last time: +2 reps" for teens (reps only).

## 8. After launch
- [ ] Partner connections that need approval: Strava (relay built), Garmin Connect, Polar, WHOOP, Oura, Withings, Coros, Suunto. Mind Garmin double-counting in Health.
- [ ] Running form section, read from Health.
- [ ] Spare time on long days offered as an optional cardio or mobility finisher.
- [ ] FIT/GPX import.
- [ ] Record the program id on each logged session (next time the store schema changes).
