# Training Log UI — Design Record

## Direction
High-contrast athletic training log across all five tabs in both the Expo and Flutter apps. Consistency leads: the current streak is the hero; today's training, nutrition, and 30-day activity follow. Flat fills, crisp 1px borders, restrained radii, no gradients.

## Palette (unchanged)
- Ground `#080B0F`, surface `#111720`, elevated `#161F2B`, border `#2A3948`, grid `#22303E`
- Lime `#B8F24C` (actions), amber `#FFB020` (current streak / upcoming), green `#57E08A` (workouts), blue `#6BA8FF` (rest)
- Text `#F2F6F7` / `#C2D0D8` / `#A9BAC4`

## Type and shape
- Hero 800, page titles 700, section headings 600, controls 500–600, body 400
- Tabular figures on all metrics and counters
- 12px cards, 8–10px controls, 48dp minimum touch targets
- Hover/focus/press states on interactive surfaces; long-press reveals secondary actions on mobile

## Key screens
- **Dashboard:** quiet date/route header; fire-led unboxed current streak with best-ever beside it; last-7-days strip; nutrition and workout share a balanced desktop row; 30-day heatmap reflows 5/6/10 columns and supports long-press details. No top-right completion badge.
- **Food / Recipes:** searchable catalog with aligned macro figures, desktop multi-column grids, sentence-case headings, responsive sheets, multi-select preserved.
- **Workouts:** schedule-first day cards with current-day accent, expandable exercises, hover/press affordances, existing logging and swap logic intact.
- **Profile:** weight/settings/about/schedule sections with bounded layouts and full-border controls.
- **Navigation:** desktop rail and mobile tab bar share weight/size system; active destination uses a full border.

## Verification
- `mobile`: `npx tsc --noEmit` clean.
- `fitness_app_flutter`: `flutter analyze` clean; `flutter test` — all 11 tests pass.
- No server, schema, seed, or API behavior changed.

Documentation source: `.impeccable/surfaces/mobile-app-tabs.md`.
