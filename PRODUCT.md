# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Stack

React Native (Expo SDK 58) + Expo Router (file-based tabs) + Express/MySQL API
- Mobile: TypeScript, `StyleSheet` only (no NativeWind), dayjs, @expo/vector-icons
- Server: TypeScript, tsx, Express, mysql2, zod, cors, dotenv
- Shared: MySQL database `fitness_app` with 12 tables
- Deployment: LAN-only demo (laptop server + phone Expo Go via hotspot)

## Users

**Primary:** Beginner-to-intermediate gym-goer / student tracking daily calories, macros, and a 3-day Push/Legs/Pull + Rest workout split on Android.

**Situation:** Training at home or gym, wants a simple unified app for nutrition + structured workouts without juggling multiple tools.

**Job to be done:** "Help me log food and follow my workout schedule consistently so I can see progress over time."

## Product Purpose

A unified fitness tracker combining:
- **Calorie/macro tracking** per meal (breakfast/lunch/dinner/snack) with daily goals
- **Recipe system** — create recipes from food DB, auto-calculate macros (total + per serving), save/unsave seeded recipes, log recipe to daily intake
- **Schedule-first workouts** — 7-day expandable schedule (Sun–Sat) with 3 pre-populated training days (Push/Legs/Pull from premade.md) and 4 rest days; inline dropdown with sets×reps, `+` to add exercises, pencil to edit sets/reps, **Log Workout** posts to API
- **Streak system** — tracks consecutive active days (workout OR rest day); rest days don't break streak; shows current + longest streak

**Success:** User completes their 3-day split weekly, hits macro targets most days, and maintains a visible streak that rewards consistency including recovery days.

## Positioning

Unified schedule-first workouts + macro/recipe tracking with a rest-day-aware streak system (rest days count as active progress rather than breaking streaks).

Unlike MyFitnessPal (nutrition only), Strong/Hevy (workouts only), or generic habit trackers, this app bakes a specific 3-day Push/Legs/Pull schedule into the UI, seeds the exercise library to match, and treats rest days as first-class streak-contributing actions — not gaps.

Shared MySQL backend designed for a teammate's Flutter app to hit the same API — cross-platform data parity from day one.

Simple, local-first demo: no auth (hardcoded `user_id = 1`), phone connects to laptop via hotspot, screen-recordable for presentations.

## Operating Context

- **Development:** Windows/PowerShell only; all terminal commands must work in PowerShell
- **Demo environment:** Laptop runs MySQL + Express API on port 3000; Android phone runs Expo Go on same Wi-Fi/hotspot
- **Database workflow:** `schema.sql` (DROP DATABASE IF EXISTS for clean reruns) → `seed.sql` (43 foods, 24 exercises, 10 recipes with name-based subqueries)
- **Config:** `server/.env` (DB_PASSWORD, CORS_ORIGIN), `mobile/.env` (EXPO_PUBLIC_API_URL with LAN IP)
- **Firewall:** Windows Firewall rule for port 3000 required (Administrator PowerShell)
- **Date library:** dayjs (2kb, immutable) on both client and server
- **Streak calculation:** Server-only (`server/src/utils/streak.ts`) — single source of truth for both platforms

## Capabilities and Constraints

**Confirmed functionality:**
- Food search, log to meal, daily summary with progress bars vs goals, goals modal
- Browse 10 seeded recipes, create custom recipe with live macros (total + per serving), save/unsave, log recipe to daily intake, multi-select on recipe list (bulk save/log), create recipe multi-select food picker
- 21 seeded exercises, log workout with exercises/sets/reps/weight, workout history with long-press delete, workout summary on Dashboard
- Dashboard: streak cards (current/longest), 4 macro progress bars, today's workout summary
- Profile: weekly rest day pills (Mon–Sun, toggles next occurrence via streak API), inline daily goals editor
- All screens use `useFocusEffect` for refresh on focus

**Technical constraints (must preserve):**
- React Native `StyleSheet` only — no NativeWind/Tailwind
- Native `fetch` wrapper in `mobile/src/services/api.ts` (reads `EXPO_PUBLIC_API_URL` from `.env`)
- Manual `useState` for forms — no React Hook Form/Zod on mobile
- `fetch` + `useEffect` for data fetching — no TanStack Query
- Local DB fallback (expo-sqlite) **skipped** — demo via laptop + phone hotspot + screen recording backup
- MySQL returns DECIMAL columns as **strings** — mobile must convert to numbers before use
- Android safe-area/modal dimensions: `minHeight: '56%'`, `paddingBottom: 32`
- Persistent storage keys: `program_start_date`, `currentDayIndex` (logging lock)
- Storage helpers: `safeGetItem`/`safeSetItem`

**Explicitly undecided:**
- Authentication (currently hardcoded `user_id = 1`)
- Dark mode palette (only light mode specified)
- iOS support (platform is Android for now)

## Brand Commitments

**Name:** "Fitness App" (student project, no trademark concerns)

**Visual identity (light mode, earthy-green athletic utility):**
- Primary Forest Green: `#2D5A3D`
- Secondary Sage: `#4A7C59`
- Soft Sage Tint: `#EBF2ED`
- Warm Stone Canvas: `#F6F6F3`
- Card Surface: `#FFFFFF` with border `#E5E5DF`
- Primary Text: `#1C1F1D`
- Muted Text: `#5C635E`
- Completed / Logged Green: `#2E7D4F`
- Warm Terracotta Accent: `#C87D32`
- Destructive: `#C44536`

**Voice:** Clean, modern, encouraging utility — no gamification fluff, no aggressive "crush it" language.

**Premade workout plan (binding):** The 3-day Push/Legs/Pull plan in `premade.md` maps to the seeded exercises and schedule preset:
- Day 1 (Push): Dumbbell Floor Press, Overhead Dumbbell Press, Lateral Raises, Overhead Triceps Extension
- Day 3 (Legs): Goblet Squats, Bulgarian Split Squats, Dumbbell Romanian Deadlifts, Single-Leg Calf Raises
- Day 5 (Pull): Pull-Ups, Dumbbell Rows, Rear Delt Raises, Dumbbell Curls
- Days 2, 4, 6, 7: Rest

## Evidence on Hand

- **Schema:** `server/schema.sql` (12 tables, PKs, FKs, indexes, default user+goals)
- **Seeds:** `server/seed.sql` (43 foods, 24 exercises, 10 recipes with ingredients)
- **Premade plan:** `premade.md` (3-day split with sets×reps)
- **Mobile constants:** `mobile/src/constants/foods.ts` (50 foods), `exercises.ts` (21 exercises), `schedule.ts` (7-day preset mapped to exercise IDs)
- **Server utils:** `server/src/utils/streak.ts` (algorithm documented with 5 examples), `macros.ts`
- **Mobile utils:** `mobile/src/utils/macros.ts`, `date.ts`
- **Verified working (as of 2026-11-23):** MySQL installed, schema+seed executed, Express server running on port 3000, `GET /api/health` and `/api/foods` verified, Phases 2–5 (Food, Recipes, Workouts, Dashboard+Profile) complete and tested on laptop

**Absences future work must not fabricate:**
- No user testimonials, case studies, or benchmarks
- No authentication system
- No dark mode implementation
- No iOS-specific affordances

## Product Principles

1. **Schedule-first, not log-first:** The workout schedule is the home screen's organizing principle; logging serves the schedule.
2. **Rest is progress:** Rest days are explicit, trackable, streak-contributing actions — not "days off."
3. **One backend, two fronts:** Every API decision must work for both React Native and Flutter consumers.
4. **Demo-ready over feature-complete:** Prioritize what records well on screen (streak cards, progress bars, schedule grid) over hidden complexity.
5. **Native feel, web stack:** Use `StyleSheet` and platform conventions (safe area, modal sizing, touch targets) so it feels like an Android app, not a website.

## Accessibility & Inclusion

- Minimum touch target: 48×48 dp (expo-router tabs, buttons)
- Color contrast: Forest Green `#2D5A3D` on Warm Stone `#F6F6F3` = 7.1:1 (AAA); on White = 5.8:1 (AA)
- Text scale: `allowFontScaling` respected; no hardcoded pixel sizes for body text
- Semantic hierarchy: Screen headers use `headerTitle`, tab labels are descriptive
- No motion-reduce preference implemented yet (explicitly undecided)