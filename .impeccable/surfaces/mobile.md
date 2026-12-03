---
version: 1
slug: "mobile"
primary_target: "mobile"
related_targets: []
---

# Surface Brief: Mobile App Shell (Expo Router Tabs)

## Scope
The root layout and 5-tab navigation (Dashboard, Food, Recipes, Workouts, Profile) — the persistent shell every screen inherits.

## Visitor Mode
**Operate** — the visitor completes tasks: logs food, follows workouts, tracks streak, checks macros.

## Audience, Job, Action, Proof, Constraints
- **Audience:** Beginner-to-intermediate gym-goer on Android (phone, portrait).
- **Job:** "Help me log food and follow my workout schedule consistently so I can see progress over time."
- **Primary actions:** Log meal → pick food → save; Start workout → log sets/reps → complete; Check streak/progress daily.
- **Proof:** Seeded foods (50), exercises (21), recipes (10), 3-day Push/Legs/Pull schedule, streak algorithm.
- **Constraints:** React Native StyleSheet only; Android safe-area/modal dims (minHeight 56%, paddingBottom 32); 48×48 dp touch targets; Forest Green #2D5A3D primary; dayjs dates; hardcoded user_id=1; LAN demo only.

## Chosen Direction
**Crouwel Grid Specimen** (challenger `crouwel-grid-specimen`, competitive, won on clarity)

### THESIS
The schedule as a construction grid; every cell earned, visible structure. The 7-day Push/Legs/Pull schedule is not a list — it's a grid you inhabit. The visible grid substrate makes the schedule's rigidity honest: training days are green cells, rest days are neutral cells, and the grid never lies about what's next.

### OWN-WORLD
- **Palette:** Warm Stone Canvas `#F6F6F3` (ground), Forest Green `#2D5A3D` (primary, training cells), Sage `#4A7C59` (secondary), Soft Sage Tint `#EBF2ED` (hover/active), Card Surface `#FFFFFF` (cards), Border `#E5E5DF`, Primary Text `#1C1F1D`, Muted `#5C635E`, Completed Green `#2E7D4F`, Terracotta `#C87D32` (accent/warmth), Destructive `#C44536`.
- **Materials:** Visible 12-column construction grid (hairline `#E5E5DF`) as permanent substrate; grid-snapped components; grid-constructed display letterforms for day labels; single accent plane (Terracotta) earned by streak counter.
- **Type:** System stack (Roboto) mapped to Material type scale — Display Large for streak, Headline Medium for day labels, Body Large for exercise names, Label Large for set inputs. Tabular figures for all numbers.
- **Composition:** 12-col grid, 16dp base unit. Tab bar anchored bottom. Content areas snap to grid columns. Training days span 3 cols (Push/Legs/Pull), rest days 1 col — visual weight = training density.
- **Controls/State:** Standard Material 3 components (buttons, chips, text fields, bottom nav). Grid lines persist as substrate — never hidden. Active cell: Forest Green fill + white text. Completed cell: checkmark + Completed Green. Rest day: neutral cell + Terracotta dot (streak-contributing). Empty state: grid outline only.
- **Responsive/Motion:** Grid reflows by whole columns. Container transform for day-cell → workout detail. Shared-axis for tab transitions. Honor system Reduce Motion (crossfade). Split-flap donation: per-character flip on set log confirmation (kept from split-flap challenger).

### STORY
The visitor opens the app and sees the week as a grid — not a list. Monday Push is a green cell spanning 3 columns. Tuesday Rest is a single neutral column with a terracotta dot (it counts). The streak counter sits monumental at top-left, constructed from the grid. They tap today's cell → expands into the workout grid (exercises × sets/reps). They log a set → the cell flips (split-flap). They swipe to Food tab → same grid: meal rows as grid tracks, macro progress as grid-proportional bars. Everything snaps. The grid is the contract: if it's on the grid, it's real.

### FIRST VIEWPORT
**Shell (persistent):**
- Top app bar (64dp): left = streak counter (Display Large, grid-constructed, Terracotta), center = date (Headline Small), right = profile avatar (40dp).
- Visible 12-col grid substrate (hairlines, 16dp gutter) extends full height behind content.
- Bottom nav bar (Material 3): 5 destinations — Dashboard (grid icon), Food (plate grid), Recipes (book grid), Workouts (barbell grid), Profile (user grid).

**Dashboard tab (first screen):**
- **Row 1 (cols 1-12):** Streak card — monumental grid-constructed number (current streak), "days" label, longest streak below (Body Medium). Terracotta accent plane behind number.
- **Row 2 (cols 1-6):** Today's workout cell — expands to 3-col Push/Legs/Pull block showing day type, 4 exercises as grid rows, "Start Workout" CTA (filled button, Forest Green).
- **Row 2 (cols 7-12):** Macro progress — 4 proportional bars (Calories, Protein, Carbs, Fat) as grid tracks, each bar = 3 cols, value + % in Label Large tabular.
- **Row 3 (cols 1-12):** 7-day schedule grid — 7 cells across (Mon-Sun), training days 3-col green, rest days 1-col neutral + terracotta dot. Today highlighted with 2dp Forest Green stroke. Tap any day → navigate to Workouts tab scrolled to that day.

### FORM
Chosen form: **Crouwel Grid Specimen** (challenger `crouwel-grid-specimen`, competitive). 
- Seed reference: `seed:eb917ab2d5db5c18`
- Position in roll: competitive challenger (won on clarity, lost narrowly on identification)
- Donations kept from declined challengers:
  - From split-flap: per-character flip on set log confirmation
  - From star atlas: magnitude-as-size hierarchy for exercise importance (not used — grid cells are equal)
  - From streaming wall: focus-expand for exercise detail (adapted as cell → workout detail container transform)
  - From lexicon: guide words as context anchors (adapted as schedule row headers)

### FINISH
unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
