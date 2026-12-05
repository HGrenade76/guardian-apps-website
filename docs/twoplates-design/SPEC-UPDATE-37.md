# Spec update 37: solid panels (option B), 5 Dec 2026

Hein's decision: pages went too flat after Spec 30. Group content on solid white panels; keep glass only on the floating layer. Mockups: `mockups/40-compare.png` (A glass vs B solid), `mockups/41-b-set-and-meals.png` (Progress, Train, set screen, Meals › Plan in B).

## 1. Panels
- Page stays #ECEEE9 (Dark: as today). Content sections sit on a **panel**: solid white (Dark: the elevated surface colour), 16 pt corner radius, 16 pt side margin, 14 × 16 pt padding, 12 pt between panels, shadow 0 1 2 at 6 % ink. No blur, no border, no tinted wash.
- One panel per section. Panels never nest: inside a panel, items are plain rows with hairline dividers (ink 8 %) or numbers side by side with hairline vertical dividers. Stat tiles inside a panel lose their own background.
- The first panel under a 240 pt photo header overlaps it by 18 pt.
- Panel heading: 15 pt semibold sentence case ("All stats", "This week"), with its action on the right in the accent colour (14 pt). Small grey capitals stay only for row labels inside a panel (BREAKFAST, MON · DONE).

## 2. What stays outside panels
- Page titles, step labels and progress bars, the day chips row, and "Serves 2 · …" style meta lines.
- Photo headers (Spec 32) unchanged.

## 3. Glass only on the floating layer
- iOS 26 Liquid Glass on: the tab bar, the workout bar, the rest bar on the set screen, and sheets. Never on content panels.
- The primary button stays ink with the 1.5 pt accent outline (Spec 33, option A). Chips stay OptionChip (8 pt, 1 pt outline ≥ 3:1).

## 4. Set screen
- Panels: exercise (picture, name, muscles, role), Sets, Last time (with sparkline).
- Current set: accent outline 1.5 pt, accent tint 12 %, larger numbers (22 pt). Done sets: green tick. Later sets: muted.
- Rest: a glass bar above the Log button with ring, time, "+30 s" and "Skip". It belongs to the exercise that started it (H1).
- Log button names the set: "Log set 3 · 135 lb × 8".

## 5. Meals › Plan
- Panels: the selected day's meals, then "Hein's day" (one panel per adult). Rings are kcal (gold), protein (strength green), carbs (light green), fat (ink 75 %), each with its label and "of target" under it. Never shown to a teen or in a view a teen can see.

## 6. Accessibility and Dark
- Panel vs page contrast is decoration only; every panel heading and row stays ≥ 4.5:1. Dynamic Type: panels grow, never clip. Dark mode uses the elevated surface for panels, same radii, no shadow.

## 7. Where it applies
Home, Train, Progress, My stats, Programs, Meals (all steps), Buddies, Me, the session overview and the set screen. Onboarding (dark brand, option A) is unchanged.
