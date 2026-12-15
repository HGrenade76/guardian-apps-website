# Session audit, Hein's phone (build 20261205.2, 6 Dec 2026)

Source: "Copy session audit" (read only). 62 sessions, all in the real household 62b2cb27; 536 real sets, 738 empty sets. The build a session was logged on isn't recorded. Garmin strength/run days (from Hein's screenshots) used as a cross-check.

| Group | Sessions (# from the audit) | Why | Proposal |
|---|---|---|---|
| 1 Real training | 1, 6, 31, 33, 42, 43, 44, 45, 54, 55, 56, 60, 62 (13; 61 is in group 3) | Plausible minutes with real sets or a real run; 31, 33, 42, 44, 45, 54 and runs 43, 55 match Garmin days (27 and 30 Oct, 4, 7, 10, 11, 20, 21 Nov) | Keep |
| 2 Real, timer left running | 3 (557 min), 7 (3708), 11 (1187), 16 (1945), 20 (293) | Real sets, impossible length | Keep, trim end to last set + 5 min |
| 3 False start, same day (3 Dec) | 58 → 60 (Hein); 59 (Landi, 17:04) and 61 (shown as Lenaigh, 17:15) | Started 17:04, restarted 17:15 (H1 era); 58 and 59 have 1–2 real sets. Hein said Lenaigh did not train with him on 3 Dec, so 61 (62 min, 16 real sets) is most likely Landi's workout under the wrong profile | Move 58's sets into 60; move 61 to Landi and 59's sets into it; remove 58 and 59 (Hein confirms 61 is Landi's) |
| 4 Logged in under 5 min with real sets | 2, 4, 5, 12, 18, 19, 21, 22, 23, 26, 27, 28, 30, 32, 34, 35, 38 (17) | Either back-filled after a real workout or test taps. Clusters are clearly testing: 25 Oct (18–23), 27 Oct 07:12–07:31 (26–30), 31 Oct 08:48–08:56 (34–38) | Hein decides; default remove the three clusters |
| 5 Empty | 8, 9, 10, 13, 14, 15, 24, 25, 29, 36, 37, 39, 40, 41, 46, 47, 48, 50, 51, 52, 53, 57 (22) | 0–2 real sets, or a run/conditioning of 0–1 min | Remove |
| 6 Unsure | 17 (Conditioning 19 Oct, 76 min, no sets), 49 (Pull 15 Nov, 81 min, 0 real of 20) | Real-looking length, nothing logged | Hein decides |

Rules for the cleanup tool: backup copy first, nothing waiting to upload, confirm per group with counts, removes the session's sets and its household share summary, recalculates PRs, streaks and stats, never touches group 1, never automatic. Stats and PRs count only real sets (load and reps entered), never empty planned sets.

## Hein's decisions (6 Dec)
- 3 Dec: Hein trained with **Lenaigh** (switching between the two). 61 stays Lenaigh's and is real; 60 and 61 should be marked together. 58's real sets move into 60; 58 and 59 (Landi, a false start) are removed.
- Group 4: all test workouts, remove.
- Group 6: remove.
- Result: keep 19 (group 1 + 61; group 2 trimmed), remove 43 (group 4: 17, group 5: 22, group 6: 2, plus 58 and 59).
- Bug found: in a together session he couldn't finish his own and then Lenaigh's; finishing his ended the whole session (61 "ended early"), and it showed as not together. Queued as item 18.

## Copy check on 20261214.1 (15 Dec), before the clean-up
- 60 sessions, 1222 sets (62 − 3 empty removed by the 8 Dec session check + 10 Dec Upper). 616 done (420 typed, 196 at the suggestion), 606 not done. Apple Health: nothing of anyone else's. Server not counted yet; clean-up and earlier household not run yet.
- Expected after the one-time rule: 20 kept (rows 1, 3, 6, 7, 9, 13, 17, 28, 30, 39, 40, 41, 42, 46, 52, 53, 57, 58, 59, 60), 40 removed. Five timer-left-running rows to trim: 3 (557 min), 7 (3708), 9 (1187), 13 (1945), 17 (293).
- Changed by the done-set fix: row 46, Pull 15 Nov, 81 min, now shows 17 sets ticked at the suggestion (it was "0 real of 20" on 6 Dec and Hein removed it then). Ask Hein again on the confirm screen. Row 14, Conditioning 19 Oct, 76 min, no sets: still remove.
