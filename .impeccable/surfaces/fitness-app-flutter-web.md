---
version: 1
slug: "fitness-app-flutter-web"
primary_target: "fitness_app_flutter/web"
related_targets: []
---

## Direction contract

THESIS: A training log that reads like a departures board. It refuses the generic dark dashboard of same-size cards and progress rings: the app's schedule-first truth becomes a legible board of status rows, where rest is an on-schedule event, not a blank.

OWN-WORLD: Near-black ground (#080B0F), raised panels (#111720), hairline borders (#26313D), off-white type (#F2F6F7). One accent (signal lime #B8F24C) plus flat semantic statuses: done green, rest blue, upcoming amber, missed red. Condensed tabular numerals, uppercase status labels, hard horizontal rules, dense but calm. No gradients, no neon glow, no glass.

STORY: The user sees today's session status first, then macro totals, then the week board and the 30-day consistency strip. On desktop the work divides into a left rail, a primary board, and a supporting detail panel; on mobile the same order stacks into one column with bottom navigation.

FIRST VIEWPORT: Desktop 1440x900: persistent left rail (Dashboard, Food, Recipes, Workouts, Profile); a header row with date and streak; a large "TODAY" departure row with its status chip and primary Log action; four macro status rows with right-aligned values; the seven-day board beneath. Mobile 390x844: same hierarchy, bottom nav, one column, oversized key numbers.

FORM: Departure board / timetable board, position 7 of 7 (top-ranked grounded direction). seed:0a50428df08bbfc7. Raises kept from declined hands: focus reveals row detail without navigation; fixed-scale daily cells; one flat color field per status; an explicit status legend; tabular readouts.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
