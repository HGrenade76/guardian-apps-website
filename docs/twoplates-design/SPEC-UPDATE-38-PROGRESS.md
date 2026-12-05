# Spec update 38: Progress, visible and easy (5 Dec 2026)

Pictures: `mockups/42-progress-rethink.png` (Progress, All sessions, a lifting session). Built on Spec 37 panels. Pictures win. References were a fitness-watch app's screens (lessons only, not its look; notes in PROMPT-QUEUE "Progress rethink").

Progress answers three questions in one glance: **Am I on track this week? Am I getting better? What did I do?** Everything deeper lives one tap away in My stats (Spec 21/25, unchanged).

## 1. Progress tab (42-progress)
- Photo header with the data-written headline from Spec 21 §1 ("You're building", "Holding steady", "Time to back off", "Coming back").
- **Week panel** (overlaps the header by 18 pt): ring sessions done / planned, what's left ("Legs Sat to finish"), streak, PRs this block, and the one-line why in strength green.
- **At a glance**: heading with Edit. A two-column grid of equal tiles. Each tile is its own panel (panels never nest), fixed height 122 pt, top-aligned: label, big number, a state word coloured by meaning (green good, orange needs attention, grey neutral), and a small trend (8 weeks, or 7 days for Health readings). This replaces the uneven All stats tiles (workout issue 5).
  - Default adult tiles: Strength (% change of the main lifts this block; teens: best-set score, never e1RM), Muscles on target (n of 10 groups, names the lowest), Cardio (minutes this week, easy minutes, on track or not), Resting heart rate (Health).
  - More to choose in Edit: Sessions this week, Training load ("Building", "Spike"), Sleep (Health), Steps (Health), Personal records, Bodyweight trend (adults only, off by default, never a goal weight).
  - A tile with no data is never shown ("wear your device" tiles are banned). Edit lists only tiles that have data. Tile choice and order are stored on the device (no schema change).
  - Tap a tile → its chart in My stats.
- **Recent**: the last two sessions (as §2 rows) and "All sessions ›".
- Teens: never calories, deficits, goal weight, BMI, body-fat %, bodyweight or e1RM in any tile or in Edit.

## 2. All sessions (42-sessions)
- One list of every session, newest first, in a panel per month with the month's total ("14 sessions · 13 h 05").
- Search (exercise or day name) and filter chips: All, Strength, Run, Walk, Other.
- Row: type icon tile (strength green / run orange / light green tints), the **day name** ("Push day", "Leg day", "Easy run"; never "Strength"), date and start time, "with Landi" when shared, "from Health" when imported; right side one headline number (time and hard sets for lifting, distance and time for cardio). PRs as a gold chip.
- Sessions of the same plan day on the same date are one row (the three "Leg day" rows from issue 5c).
- Train › Log opens this same list.

## 3. A session's page (42-session-lift)
One scrolling page, no tabs.
- Title is the day name, then date, start time, program week.
- **Muscle map**: front and back figure; main muscles strength green, helping muscles light green, rested grey. Main = each exercise's primary group (item 1 alignment); helping = its secondary groups only where stored; never guessed. Report coverage.
- Numbers row: time, average heart rate (Health, hidden when none), hard sets. Adults may add volume in My stats, not here.
- "Main benefit" in plain words from the groups trained ("strength · chest, shoulders, triceps"; "easy aerobic"; "speed"). "Felt" from the effort score.
- **One panel per exercise**: sets as load × reps, the best set bold, PR chip in gold, "vs last time" in the heading (teens: reps only, pending panel). Show the first exercise open and the rest as a "+N more" line that expands. Never "Unknown" or "--".
- **Time in heart-rate zones** (Health samples during the session): horizontal bars, plain names Easy, Steady, Tempo, Hard, Max, minutes and % right-aligned; zones from max heart rate 208 − 0.7 × age unless the person set their own. Hidden when Health has no samples.
- ⋯ menu: Edit, Trim time, Delete (with confirm).
- Runs keep Spec 21 §2 (route map coloured by pace, splits) and gain the same zones panel. Running form charts are out of launch.

## 4. Timer left running
- At finish: if the last set was logged more than 20 minutes before Finish, ask "Finish at your last set (17:35)?" with Keep as is.
- In the list: a lifting session longer than 2.5 h or twice its planned time shows "Trim?" in orange; tapping offers "End at the last set plus 5 min (1 h 12)". Trim changes only the end time (existing field). Never automatic.

## 5. What leaves Progress
- Text-only lists of stats, the old All stats grid, "0 wk 🔥" while the week isn't done (the streak counts the current week once it meets its target), "within 10 %" (say "5 lb to go").

## 6. Tests
Core: tile state words and trends, tile hidden without data, teen tile filter, same-day session grouping, main benefit, zone split, trim rule. UI: tile heights equal at the largest Dynamic Type, Edit reorder persists, filter chips, session page from all four entry points. Captures Light and Dark into Tools/agent-shots/progress/.
