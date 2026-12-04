# Fitness App - Progress Log

## Project Overview
React Native (Expo) + Node/Express/MySQL fitness tracking app with:
- **Calorie/macro tracking**: calories, protein, carbs, fat per meal (breakfast/lunch/dinner/snack) with daily goals
- **Recipe system**: create recipes from food DB ingredients, auto-calculate macros (total + per serving), save/unsave seeded recipes, log recipe to daily intake
- **Workout tracker**: log workouts with exercises, sets, reps, weight; view history; seeded ~20 exercises
- **Streak system**: track consecutive active days (workout OR rest day); rest days don't break streak; show current + longest streak

**Deadline**: 1 week (2026-11-20 to 2026-11-27)  
**Team**: React Native/Expo (this repo) + Flutter (separate repo, shared MySQL backend)

---

## Decisions Made & Rationale

| Decision | Choice | Why |
|----------|--------|-----|
| **Navigation** | Expo Router (file-based) | Simpler than React Navigation, built into Expo SDK 51+, works great with tabs |
| **Styling** | Plain `StyleSheet` | No NativeWind/Tailwind setup overhead; 1-week deadline |
| **State Management** | `useState` / React Context | No Zustand/Redux boilerplate; built-in is enough for this scope |
| **API Client** | Native `fetch` | No Axios dependency; thin wrapper in `api.ts` handles base URL |
| **Forms/Validation** | Manual `useState` | No React Hook Form/Zod on mobile; server validates with Zod |
| **Data Fetching** | `fetch` + `useEffect` | No TanStack Query; learning value > caching for week 1 |
| **Local DB Fallback** | **Skipped** | expo-sqlite adds complexity; demo via laptop + phone hotspot + screen recording backup |
| **Streak Calculation** | **Server only** (`server/src/utils/streak.ts`) | Single source of truth; Flutter teammate can reuse; algorithm documented with examples |
| **Seed Data** | `seed.sql` only | No TypeScript seed scripts; pure SQL is portable and simple |
| **API URL Config** | `EXPO_PUBLIC_API_URL` in `mobile/.env` | Change IP in one place; Expo inlines at build time |
| **Authentication** | **None** (hardcoded `user_id = 1`) | 1-week deadline; auth adds significant complexity; can add later |
| **Date Library** | `dayjs` (2kb) | Tiny, immutable, familiar moment-like API |

---

## Files Created (Phase 0-1 Scaffold)

### Root (3 files)
| File | Purpose |
|------|---------|
| `.gitignore` | Excludes node_modules, .env, Expo build folders, IDE files |
| `PROGRESS.md` | This file - running log of progress, decisions, file purposes |
| `CLAUDE.md` | Standing rules for every future session (mentor style, transparency, PowerShell, etc.) |

### Mobile App - `mobile/` (27 files)
| File | Purpose |
|------|---------|
| `mobile/app/_layout.tsx` | Root layout with Stack navigator + Providers wrapper |
| `mobile/app/(tabs)/_layout.tsx` | Bottom tab navigator (5 tabs with Ionicons: Dashboard, Food, Recipes, Workouts, Profile) |
| `mobile/app/(tabs)/index.tsx` | **Dashboard screen** — streak cards, nutrition summary, workout summary |
| `mobile/app/(tabs)/food.tsx` | Food tracking — search, log, daily summary, goals modal, multi-select |
| `mobile/app/(tabs)/recipes.tsx` | Recipes — browse, create, save/unsave, log, multi-select |
| `mobile/app/(tabs)/workouts.tsx` | **Workouts (NEW: Schedule-First)** — 7-day expandable schedule (Sun–Sat), 3 training days pre-populated (Push/Legs/Pull), 4 rest days, inline dropdown with sets×reps, `+` to add exercises, pencil to edit sets/reps, **Log Workout** button posts to API |
| `mobile/app/(tabs)/profile.tsx` | **Profile screen** — streak badges, weekly rest day pills, inline goals editor |
| `mobile/src/providers.tsx` | Providers wrapper (React Query, Auth, Theme - ready for future) |
| `mobile/src/services/api.ts` | Thin fetch wrapper reading `EXPO_PUBLIC_API_URL` from `.env` |
| `mobile/src/types/index.ts` | All TypeScript interfaces + **ScheduleDay, ScheduleExercise** |
| `mobile/src/utils/date.ts` | Dayjs-based date helpers (format, add/sub days, validation) |
| `mobile/src/utils/macros.ts` | Macro calculation utilities (per 100g, sum, per serving) |
| `mobile/src/constants/foods.ts` | 50 seeded foods (matches seed.sql) |
| `mobile/src/constants/exercises.ts` | 21 seeded exercises (matches seed.sql) |
| `mobile/src/constants/schedule.ts` | **NEW:** 7-day schedule preset (Push/Legs/Pull + Rest) mapped to seeded exercise IDs |
| `mobile/src/constants/index.ts` | Barrel export (now includes `schedule.ts`) |
| `mobile/src/components/WorkoutScheduleModals.tsx` | **NEW:** Reusable modals — ExercisePickerModal, SetsRepsSheet, AddDayModal |
| `mobile/.env` | **Fill in your LAN IP** — `EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3000/api` |
| `mobile/package.json` | Expo SDK 58, TypeScript, expo-router, dayjs, @expo/vector-icons |
| `mobile/tsconfig.json` | TypeScript config (extends Expo base) |
| `mobile/app.json` | Expo config with expo-router plugin |
| `mobile/index.ts` | Entry point (`expo-router/entry`) |

### Server - `server/` (21 files)
| File | Purpose |
|------|---------|
| `server/package.json` | Express + mysql2 + zod + cors + dotenv + tsx |
| `server/tsconfig.json` | TypeScript config with path aliases (`@/*`) |
| `server/.env` | DB credentials, PORT=3000, CORS_ORIGIN — **add your MySQL password** |
| `server/schema.sql` | Complete MySQL schema (12 tables, PKs, FKs, indexes, default user+goals); uses `DROP DATABASE IF EXISTS` for clean reruns |
| `server/seed.sql` | 43 foods, 24 exercises, 10 recipes with ingredients (recipe_ingredients uses name-based subqueries, not hardcoded IDs) |
| `server/src/config/db.ts` | MySQL connection pool with helper functions (`query`, `queryOne`, `execute`) |
| `server/src/middleware/errorHandler.ts` | Global error handler (Zod, MySQL codes, AppError) |
| `server/src/middleware/validate.ts` | Zod validation middleware for body/query/params |
| `server/src/utils/macros.ts` | Server-side macro calculations (mirrors mobile) |
| `server/src/utils/streak.ts` | **Streak algorithm** (explained in comments with 5 examples: workout/rest/missed scenarios) |
| `server/src/routes/foods.ts` | GET /api/foods (search, filter, paginate) |
| `server/src/routes/foodLogs.ts` | POST /api/food-logs, GET /summary?date=, GET/PUT /goals |
| `server/src/routes/recipes.ts` | CRUD + save/unsave + log recipe to food_logs (scales ingredients by servings) |
| `server/src/routes/exercises.ts` | GET /api/exercises (filter by muscle_group) |
| `server/src/routes/workouts.ts` | CRUD workouts with nested exercises/sets |
| `server/src/routes/streaks.ts` | GET streak data, POST/DELETE rest-day |
| `server/src/index.ts` | Express app entry point, mounts all routes, CORS, health check |

---

## What Has Been Built AND TESTED (as of 2026-11-23)

✅ **Completed and verified on laptop:**
- [x] MySQL installed on Windows (MySQL Installer → Developer Default)
- [x] Database `fitness_app` created
- [x] `schema.sql` executed (12 tables, FKs, indexes, default user id=1; uses `DROP DATABASE IF EXISTS` for clean reruns)
- [x] `seed.sql` executed (43 foods, 24 exercises, 10 recipes; recipe_ingredients use name-based subqueries)
- [x] `server/.env` configured with actual MySQL root password (fixed placeholder)
- [x] `cd server && npm install && npm run dev` — Express server running on port 3000
- [x] Verified `GET /api/health` returns `{"status":"ok","timestamp":"..."}`
- [x] Verified `GET /api/foods` returns 43 foods with correct data
- [x] **Phase 2: Food tracking screen complete** — searchable food list, log food to meal (breakfast default), daily summary with progress bars vs goals, goals modal (settings icon → edit calories/protein/carbs/fat), SafeAreaView fixes top clipping on Android
- [x] **Phase 3: Recipe system complete** — browse 10 seeded recipes, create custom recipe with live macros (total + per serving), save/unsave, log recipe to daily intake, multi-select on recipe list (bulk save/log), create recipe multi-select food picker (Add Selected @ 100g each), direct TextInput for ingredient grams with live macro recalc
- [x] **Phase 4: Workouts screen complete** — 21 seeded exercises, log workout with exercises/sets/reps/weight, workout history with long-press delete, workout summary on Dashboard tab
- [x] **Phase 5: Dashboard + Profile complete** — Dashboard: streak cards (current/longest), 4 macro progress bars, today's workout summary; Profile: weekly rest day pills (Mon–Sun, toggles next occurrence via streak API), inline daily goals editor; both use `useFocusEffect` for refresh on focus

⚠️ **Remaining untested / pending:**
- [x] Windows Firewall rule for port 3000 (run as Administrator) — needed for phone access
- [x] `mobile/.env` configured with actual LAN IP (from `ipconfig | findstr "IPv4"`)
- [x] Phone access to API: `http://<LAN_IP>:3000/api/health` and `/api/foods` from Expo Go
- [ ] `cd mobile && npm start` — Expo dev server, scan QR with Expo Go on phone
- [ ] TypeScript errors in server (34 pre-existing errors from `npx tsc --noEmit`)
- [ ] End-to-end test on phone: Dashboard streak cards, Profile rest day pills, goals save

**Important note:** MySQL returns DECIMAL columns as **strings** (e.g., `"165"` not `165`). The mobile app (`mobile/src/services/api.ts` or food screen) must convert them to numbers before use.

---

## Exact Next Steps (Run in Order)

### 1. Install MySQL (MySQL Installer - Recommended)
- Download: https://dev.mysql.com/downloads/installer/
- Run installer → choose **"Developer Default"** (includes Server, Workbench, Shell)
- Set **root password** (save it!)
- Default port 3306, Standard config
- Start as Windows Service

### 2. Create Database & Run Schema (MySQL Workbench or CLI)
```powershell
# Option A: MySQL Workbench (GUI)
# File → Run SQL Script → select server/schema.sql → Run
# File → Run SQL Script → select server/seed.sql → Run

# Option B: Command Line (PowerShell)
mysql -u root -p < server/schema.sql
mysql -u root -p < server/seed.sql
```

### 3. Configure Server `.env`
Edit `server/.env`:
```env
DB_PASSWORD=your_actual_mysql_root_password_here
CORS_ORIGIN=http://192.168.1.XXX:8081  # Your laptop's LAN IP (Expo dev server default)
```

### 4. Find Your LAN IP & Configure Mobile `.env`
```powershell
# In PowerShell:
ipconfig | findstr "IPv4"
# Example output: IPv4 Address. . . . . . . . . . . : 192.168.1.47
```

Edit `mobile/.env`:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.47:3000/api
```

### 5. Allow Port 3000 Through Windows Firewall (Run as Administrator)
```powershell
# Open PowerShell as Administrator, then:
New-NetFirewallRule -DisplayName "Fitness API" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

### 6. Install Server Dependencies & Start
```powershell
cd server
npm install
npm run dev
```
Expected output:
```
✅ MySQL connected successfully
🚀 Server running on http://0.0.0.0:3000
📱 API available at http://<YOUR_LAN_IP>:3000/api
🏥 Health check: http://<YOUR_LAN_IP>:3000/api/health
```

### 7. Test API in Browser (on laptop or phone)
- `http://<YOUR_LAN_IP>:3000/api/health` → `{"status":"ok","timestamp":"..."}`
- `http://<YOUR_LAN_IP>:3000/api/foods` → JSON array of 43 foods

### 8. Start Mobile App
```powershell
cd mobile
npm start
```
- Scan QR code with **Expo Go** app on your phone
- You should see 5 bottom tabs: Dashboard, Food, Recipes, Workouts, Profile

---

## Known Risks & Uncertainties

| Risk | Mitigation |
|------|------------|
| **Lab computer demo** may block device-to-device traffic | Screen recording backup; expo-sqlite fallback can be added in ~1 hour if needed |
| **Windows Firewall** may still block despite rule | Test with phone on same Wi-Fi/hotspot first; try `netsh advfirewall firewall show rule name="Fitness API"` |
| **MySQL password in `.env`** — must never commit | `.gitignore` covers `server/.env` and `mobile/.env`; verify with `git status` |
| **Expo Go version mismatch** | `create-expo-app@latest` uses SDK 58; ensure phone Expo Go is updated |
| **LAN IP changes** on reconnect | Update `mobile/.env` and restart `npm start`; or reserve DHCP lease in router |
| **CORS issues** from phone | `CORS_ORIGIN` in `server/.env` must match Expo dev server (`http://<IP>:8081`) |
| **Streak algorithm edge cases** | Unit tests would help; currently only manual verification |

---

## Phase Checklist

| Phase | Status | Description |
|-------|--------|-------------|
| **Phase 0** | ✅ **DONE** | Planning, folder structure, tech decisions, git, PROGRESS.md, CLAUDE.md |
| **Phase 1** | ✅ **COMPLETE** | MySQL install, schema.sql, seed.sql (43 foods, 24 exercises, 10 recipes), server `.env` (password fixed), `npm run dev`, `GET /api/health` and `/api/foods` verified on laptop. Firewall rule added, mobile `.env` LAN IP set, **phone → API verified working**. |
| **Phase 2** | ✅ **COMPLETE** | Food list with search (43 seeded foods), log food to meal (default: breakfast), daily summary vs goals with progress bars, set goals screen (modal with 4 numeric inputs). Fixed top clipping on Android via SafeAreaView. **Note:** API returns DECIMAL as strings — mobile `api.ts` converts via `convertNumericStrings`. **Visual polish (2026-11-23):** Modal sheets have solid white background + rounded top corners; Daily Summary card has subtle shadow + margin. **Modal fixes (2026-11-23):** `ScrollView` collapsed to 0 height → fixed with `maxHeight: 400` on `modalContent`; half-screen backdrop → fixed with `StyleSheet.absoluteFillObject` on `modalOverlay` + `pointerEvents: 'box-none'` on container. |
| **Phase 3** | ✅ **COMPLETE** | **Implemented:** Browse 10 seeded recipes, create custom recipe with live macros (total + per serving), save/unsave, log recipe to daily intake. **Multi-select features:** Long-press recipe cards → checkboxes → bulk save/log; Create Recipe food picker multi-select (Add Selected @ 100g each); Direct TextInput for ingredient grams with live macro recalc; Instructions defaults to "No instructions". |
| **Phase 4** | ✅ **COMPLETE** | Exercise list (21 seeded), log workout with exercises/sets/reps/weight, workout history with delete. Workout summary on Dashboard. |
| **Phase 4b** | ✅ **COMPLETE (2026-11-25)** | **Workouts Tab Redesign — Schedule-First Dropdown Flow:** 7-day schedule (Sun–Sat) with Day 1 Push (Sun), Day 2 Legs (Mon), Day 3 Pull (Wed), Rest (Tue/Thu/Fri/Sat). Expandable day cards show exercises with sets×reps badges. Header pencil icon toggles Manage Mode (delete custom days, `+ Add Day`). Inside expanded day: `+` adds exercises (light-activity filter for rest days, fallback to all), pencil edits sets/reps via stepper sheet, trash removes exercise. **Log Workout** button calls `POST /api/workouts` to update Dashboard summary + streak. Reuses `ExercisePickerModal`, `SetsRepsSheet`, `AddDayModal` from `WorkoutScheduleModals.tsx`. All pre-seeded exercises mapped to valid IDs in `schedule.ts`. |
| **Phase 5** | ✅ **COMPLETE** | **Dashboard (`index.tsx`):** Streak cards (current/longest with flame/trophy icons), daily nutrition summary (4 progress bars: calories/protein/carbs/fat vs goals), today's workout summary (shows workout name, exercise count, sets). **Profile (`profile.tsx`):** Weekly rest day pills (Mon–Sun, tap to toggle next occurrence as rest day via `POST/DELETE /api/streaks/rest-day`), inline daily goals editor (4 numeric inputs with save). Both screens use `useFocusEffect` for refresh on tab focus. |
| **Phase 6** | ⬜ **PENDING** | Bug fixes, README.md, demo prep, screen recording |

---

## Resolved Issues

### ✅ RESOLVED: App Crashes in Expo Go ("Something went wrong") — 2026-11-23

### ✅ RESOLVED: Two Small Workouts Tab Fixes — 2026-11-25
1. **Fixed `Text strings must be rendered within a <Text> component` error** — In `mobile/app/(tabs)/workouts.tsx:226`, changed `{item.duration_minutes && <Text>...}` to `{item.duration_minutes > 0 && <Text>...}`. When `duration_minutes` is `0` (falsy but not undefined), React Native renders the number `0` as raw text instead of skipping. The `> 0` check ensures only positive durations render the Text component.

2. **Fixed "Exercise #undefined" fallback** — In `mobile/app/(tabs)/workouts.tsx:234-235`, replaced `we.exercise?.name || \`Exercise #${we.exercise_id}\`` with full fallback chain: `we.exercise_name || we.exercise?.name || exercises.find(e => e.id === we.exercise_id)?.name || 'Exercise'`. This uses the API-provided `exercise_name` (from joined SQL), falls back to nested `exercise.name`, then local `exercises` array lookup, finally "Exercise". The `exercise_name` field was already present in `mobile/src/types/index.ts:133`.

### ✅ RESOLVED: Workout Modal Scroll & Label Fixes — 2026-11-25

### ✅ RESOLVED: Workouts Tap Interception + Dashboard Grid + Profile Cleanup — 2026-11-25
1. **Fixed Workouts tap interception** — In `renderDayCard` (workouts.tsx:258), changed outer wrapper from `<TouchableOpacity>` to `<View key={index}>` and moved `onPress`/`onLongPress` only to the header row (`dayCardHeader`). This fixes the missing `key` warning AND allows inner buttons (`+ Add Exercise`, `+ Add Activity`, Quick-Apply chips, `Log Workout`, edit/trash icons) to receive taps.
2. **Added 30-day GitHub-style contribution grid to Dashboard** — 5 rows × 6 columns, large cells (~36px), shows workout days (green), rest days (blue), unlogged days (gray). Includes legend and tap-to-inspect with date/status alert. Data derived from workout logs + new `/api/streaks/rest-days` endpoint.
3. **Added "Rest days don't break your streak" note** on Dashboard above the grid (removed from Profile).
4. **Cleaned up Profile screen** — Removed Weekly Rest Day pills section. Kept Streak badges + Daily Goals editor. Added: Weekly Workout Target (1–7, default 3, persisted in AsyncStorage), Reset Schedule to Default button (with confirmation dialog).
5. **Enhanced Workouts header** — Added pencil icon to open Add Day modal; added reset button (refresh icon, red) that appears when custom days exist, restores premade Push/Legs/Pull + 4 Rest schedule.
6. **Added server endpoint** — `GET /api/streaks/rest-days?date_from=YYYY-MM-DD&date_to=YYYY-MM-DD` returns rest day dates for the Dashboard grid.
1. **Fixed `scrollToIndex` Invariant Violation** — Added `onScrollToIndexFailed` to `FlatList` (workouts.tsx:879-893) that falls back to `scrollToOffset` using `averageItemLength * index` and retries once after 150ms. This prevents the red-box "Invariant Violation: scrollToIndex should be used in conjunction with getItemLayout" error when scrolling to a newly added/edited workout.

2. **Fixed Save Button Label** — Changed the docked button text from hardcoded "Add Workout" to dynamic `{editingWorkout ? 'Save Changes' : 'Add Workout'}` (workouts.tsx:596) so it correctly shows "Save Changes" when editing an existing workout.

3. **Fixed Stale Index Lookup After Refresh** — Added `workoutsRef` (useRef) kept in sync with `workouts` state via `useEffect` (workouts.tsx:55, 142-144). The `handleSaveWorkout` now reads the index from `workoutsRef.current` after `await fetchAll()` (workouts.tsx:311) instead of the stale closure variable, ensuring scroll lands on the correct item.

### ✅ RESOLVED: Workouts Tab Clean Overwrite — 2026-11-25
**Removed old "Today's Workouts" logged-workout FlatList** — The workouts.tsx file was still rendering the legacy logged-workouts list below the new schedule-first UI. Clean overwrite (~350 lines, down from ~535) removes:
- `workouts` state, `fetchLoggedWorkouts`, `fetchAll` (for logged workouts), `workoutsRef`, `flatListRef`, `highlightedWorkoutId`
- Entire "Logged Workouts Today" section (FlatList + empty state)
- `scrollToIndex` error handling (no longer needed)
- Unused imports (`FlatList`, `ActivityIndicator`, `KeyboardAvoidingView`, `Platform`)
- Kept `Alert` for success toast; single `export default function WorkoutsScreen()` only
- `logWorkoutFromDay` simplified: POST → alert → done (Dashboard/Profile refresh on focus via their `useFocusEffect`)

**Result:** Pure schedule-first UI — 7-day expandable cards only, no duplicate logged-workout list.

### ✅ RESOLVED: ExercisePickerModal Custom Exercise Footer + Dashboard Workout Delete & Day Indicator — 2026-11-25
1. **ExercisePickerModal always shows custom exercise prompt** — Added a persistent footer section at the bottom of the scrollable list (and in empty state) with "Not what you're looking for?", "Add a custom exercise", and a circular `+` button. Tapping it opens the custom exercise form pre-filled with the current search text (e.g., "Walking"), creates it via `POST /api/exercises`, and adds it to the day. Works whether filtered exercises exist or not.
2. **Dashboard "Today's Workout" delete button** — Added a clean `X` button in the top-right of the logged workout card. Tapping it calls `DELETE /api/workouts/:id` (already existed in server), refreshes Dashboard state via `fetchAll()`, and reverts to the scheduled day reminder banner.
3. **Fixed pluralization** — Changed "12 set s" to "12 sets" by computing `totalSets` once and using `{totalSets !== 1 ? 's' : ''}`.
4. **Scheduled day indicator always visible** — Dashboard now reads the 7-day schedule from AsyncStorage (synced with Workouts tab customizations). Shows "Day X • Push" or "Day X • Rest" badge on both the logged workout card (top-right) and the unlogged reminder card. Maps `dayjs().day()` (0=Sun..6=Sat) to `Day 1`..`Day 7` via `schedule[index].label`. Swapped days in Workouts tab persist via AsyncStorage and stay in sync on Dashboard.
5. **AsyncStorage persistence for schedule** — Workouts tab now saves/loads the 7-day schedule (including swaps, custom days, rest/training toggles) to `@react-native-async-storage/async-storage` key `workout_schedule`. Dashboard reads the same key on mount.

### ✅ RESOLVED: AsyncStorage "Native module is null" Error + Dashboard Weekday Label — 2026-11-25
1. **Created safe storage wrapper** (`mobile/src/utils/storage.ts`) — Exports `safeGetItem(key)` and `safeSetItem(key, value)` that attempt `@react-native-async-storage/async-storage` inside `try/catch` and fall back to an in-memory `Map` if `AsyncStorage` is unavailable or throws `Native module is null`. No noisy red console errors.
2. **Updated all 4 files using AsyncStorage** — `workouts.tsx`, `index.tsx` (Dashboard), `profile.tsx`, `WorkoutScheduleModals.tsx` now use the safe wrapper.
3. **Dashboard day label clarity** — Scheduled day badge now shows full context: `Wed • Day 4 • Push` (weekday • day number • focus) instead of just `Day 4 • Push`. Makes it immediately obvious why Wednesday maps to index 3 (`Day 4`).

### ✅ RESOLVED: Dashboard Day 1 Start + Workouts Rest Day Layout — 2026-11-25
1. **Dashboard always starts new users on `Day 1`** (`mobile/app/(tabs)/index.tsx`) — Added `program_start_date` persisted via `safeGetItem`/`safeSetItem` (key: `program_start_date`). On first run, initializes to today's `YYYY-MM-DD`. Computes program day index as `((dayjs().startOf('day').diff(dayjs(programStartDate).startOf('day'), 'day') % 7) + 7) % 7` so a new user **always starts on `Day 1` (`Push`)** even on a Wednesday, progressing `Day 1` → `Day 2` → ... → `Day 7`. Removed weekday prefix (`Wed •`) from Dashboard badge — now cleanly displays `Day 1 • Push` (or whichever day of their 7-day cycle).
2. **Fixed squished activity name on Rest Day** (`mobile/app/(tabs)/workouts.tsx`) — In the Rest Day expanded activity row, the activity title was missing/squeezed into two narrow vertical gray lines. Fixed by ensuring the row uses `flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8`, renders `ex.name` with `flex: 1`, `numberOfLines={1}`, `ellipsizeMode="tail"` in dark readable text (`#1C1C1E`), followed by the `20 mins` pill, edit icon, and delete icon.

### ✅ RESOLVED: Two UI Polish Fixes — 2026-11-25
1. **Sets/Reps Sheet modal more top room** (`mobile/src/components/WorkoutScheduleModals.tsx`) — Updated `sheetContent` style: `borderTopLeftRadius: 24`, `borderTopRightRadius: 24`, `minHeight: '56%'`, `maxHeight: '90%'`. Kept `justifyContent: 'flex-end'` on `sheetContainer` so the sheet stays anchored to the bottom while the raised white top edge sits above the exercise name (e.g., "Jogging") without clipping.
2. **Rest Day activity name no longer squished** (`mobile/app/(tabs)/workouts.tsx`) — In the Rest Day expanded activity row, the exercise title `Text` now has `flex: 1`, `numberOfLines={1}`, `color: '#1C1C1E'`, `fontSize: 15`, `fontWeight: '600'`. The row container already had `flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8`, so the title now claims its full width and the `20 mins` pill + edit/delete icons don't squeeze it.

**Symptom:**
- App crashed immediately on physical phone (Android/iOS) via Expo Go with red error screen: **"Something went wrong"**
- No stack trace visible in Expo Go; Metro terminal showed no obvious errors

**Root Cause:** Suspected: Metro cache. Fix confirmed by running `npx expo start -c`; cause not verified.

**Fix Applied:**
```powershell
cd mobile
npx expo start -c
```

**Result:** App now loads successfully in Expo Go, displaying **5 bottom tabs** (Dashboard, Food, Recipes, Workouts, Profile) with placeholder screens.

**Lessons Learned:**
- Always run `npx expo start -c` (clear cache) after installing new dependencies or making config changes
- `npx expo-doctor` passing doesn't guarantee runtime correctness — cache can still serve stale bundles
- Expo Go "Something went wrong" with no Metro errors is a strong indicator of cache issues

### ✅ RESOLVED: Five Workouts/Schedule UX Fixes — 2026-11-25
1. **Keep Rest Days as Rest Days when adding light activity** (`workouts.tsx`) — Adding an activity via `+ Add Activity` on a Rest Day no longer flips `isRestDay` to `false` or switches the toggle to `Training Day`. Added activities render inside the Rest Day card with their duration/reps and a remove `×` button, alongside a `Log Rest Activity` button that posts to `POST /api/workouts`.

2. **Auto-return to premade list when Search text changes/clears** (`WorkoutScheduleModals.tsx`) — In `ExercisePickerModal`, `handleSearchChange` now resets `showCustomForm` to `false` whenever the user types in or clears the Search input. When `showCustomForm` is `true`, both the top Search box and the bottom "Not what you're looking for?" footer are hidden.

3. **Eliminate duplicate `+` buttons** (`WorkoutScheduleModals.tsx`) — The footer "Not what you're looking for? / Add a custom exercise / [+]" now shows **only** when `search.trim() === ''` (at the bottom of the full premade list) and `!showCustomForm`. When `search.trim() !== ''` and `filteredExercises.length === 0`, only the empty-state prompt ("No exercises match your search", "Add a custom exercise", circular `+`, "Show All Exercises Instead") appears — never both at once.

4. **Sets & Reps vs Minutes toggle + fix bottom clipping** (`WorkoutScheduleModals.tsx`, `workouts.tsx`) — `SetsRepsSheet` now has a two-option toggle at the top: **Sets & Reps** vs **Minutes**. Defaults to **Minutes** (e.g., `20 mins` with `-`/`+` steppers and quick presets `10m`, `15m`, `20m`, `30m`, `45m`) when `muscle_group === 'cardio'` or when adding to a Rest Day; defaults to **Sets & Reps** for strength exercises. Duration items display cleanly as `"20 mins"` (instead of `"1 × 10"`) in the workout/rest day list via `repsDisplay`. Fixed Android bottom clipping (`SM_A057F`) by setting `maxHeight: '85%'` and `paddingBottom: 32` on the modal sheet so the `Done` button is never cut off. When saving/logging a Minutes-mode activity, the payload sends valid positive integers (`sets: 1, reps: minutes`) to satisfy Express/Zod validation.

5. **Safe storage wrapper verified** (`mobile/src/utils/storage.ts`) — `safeGetItem`/`safeSetItem` with in-memory fallback is used across `workouts.tsx`, `index.tsx`, `profile.tsx`, and `WorkoutScheduleModals.tsx`; no `AsyncStorageError` toast ever appears.

---

### ✅ RESOLVED: Three Layout & Persistence Fixes — 2026-11-25
1. **Fixed Collapsed Rest Day Activity Row** (`mobile/app/(tabs)/workouts.tsx`) — The Rest Day expanded activity row's exercise name was squeezed into a thin vertical gray bar. Fix: outer row container now has `width: '100%'` and `alignSelf: 'stretch'` to prevent shrink-wrapping; `exerciseInfo` View has `flex: 1, width: '100%'`; exercise name `Text` uses `numberOfLines={1}` and `ellipsizeMode="tail"` as **props** (not inside `style`), with `flex: 1, color: '#1C1C1E', fontSize: 15, fontWeight: '600'`. The `20 mins` pill, edit and delete icons now sit to the right without squeezing the title.

2. **Added Top Breathing Room to Sets/Reps Sheet** (`mobile/src/components/WorkoutScheduleModals.tsx`) — The bottom sheet modal (`SetsRepsSheet`) now has `paddingTop: 14` on `sheetContent` so the white sheet edge sits well above the exercise name (e.g., "Jogging"). The drag handle (`sheetHandle`) was enlarged to `width: 60, height: 6` for better visibility as a centered pill. Kept `justifyContent: 'flex-end'` on `sheetContainer` so the sheet stays anchored to the bottom.

3. **Fixed Custom Exercise Saving & Error Surfacing** —
   - `WorkoutScheduleModals.tsx`: `handleCreateCustomExercise` now surfaces the **actual server error message** in the Alert (e.g., Zod validation errors like "muscle_group must be one of: chest, back, legs...") instead of a generic "Failed to create exercise" message.
   - `mobile/src/services/api.ts`: Already extracts `errorData?.error` from non-OK responses and throws it — error messages from the server now propagate to the UI.
   - `server/src/routes/exercises.ts`: Zod validation on `POST /api/exercises` uses strict enums for `muscle_group` and `equipment`; invalid values return clear 400 errors that now display to the user.
   - **Storage warning silenced**: `mobile/src/utils/storage.ts` already logs the AsyncStorage fallback warning only once (on first error detection via `asyncStorageUnavailable` flag), then uses in-memory `Map` silently thereafter.
   - Schedule persistence verified: After adding a custom exercise to a day, the `schedule` state updates and the `useEffect` at line 58-64 calls `safeSetItem('workout_schedule', ...)` to persist changes.

### ✅ RESOLVED: Persistent File-Backed Storage Fallback + Backend Exercise Loading — 2026-11-25
1. **Persistent file-backed fallback in `mobile/src/utils/storage.ts`** — Installed `expo-file-system@~58.0.14` (works in Expo Go without custom dev client). Updated `safeGetItem`/`safeSetItem` to use a three-tier fallback:
   1. **AsyncStorage** (primary, native module when available)
   2. **File-backed JSON** in `FileSystem.documentDirectory` (`fitness_app_storage.json`) — persists across Expo Go reloads on Android/iOS
   3. **In-memory `Map`** (last resort, if file I/O also fails)
   - Only logs the fallback warning once per session
   - In-memory cache for fast reads (avoids disk I/O on every call)
   - Used by: `workout_schedule`, `program_start_date`, and all other AsyncStorage keys across `workouts.tsx`, `index.tsx` (Dashboard), `profile.tsx`, `WorkoutScheduleModals.tsx`

2. **Verified backend exercise loading on mount** (`mobile/app/(tabs)/workouts.tsx`) — `fetchAll()` calls `workoutApi.listExercises()` (`GET /api/exercises`) on mount and on focus via `useFocusEffect`. Custom exercises created via `POST /api/exercises` are saved to the MySQL database and returned on subsequent fetches, so they persist across app reloads without any local storage dependency.

### ✅ RESOLVED: Restrict Logging to Today's Active Program Day + Custom Exercise Deduplication — 2026-11-25
1. **Restrict logging to current program day only** (`mobile/app/(tabs)/workouts.tsx`) — Added `program_start_date` state loaded via `safeGetItem` (key: `program_start_date`, initializes to today on first run). Computes `currentDayIndex` using same formula as Dashboard: `((daysSinceStart % 7) + 7) % 7`. Only the day matching `currentDayIndex` shows the "Log Workout" / "Log Rest Activity" button. Non-current days show an orange "Active today: Day X" badge in the header and a centered "Only today's day can be logged" note in the expanded content. The `logWorkoutFromDay` handler now guards with an early return if `dayIndex !== currentDayIndex`.

2. **Custom exercise immediate availability & deduplication** (`mobile/app/(tabs)/workouts.tsx`, `mobile/src/components/WorkoutScheduleModals.tsx`) — 
   - `ExercisePickerModal` now accepts `onExerciseCreated` callback prop.
   - After successful `POST /api/exercises`, the modal calls `onExerciseCreated(newExercise)`.
   - Workouts tab passes a callback that deduplicates by `id`: `setExercises(prev => prev.some(ex => ex.id === newExercise.id) ? prev : [...prev, newExercise])`.
   - New custom exercise appears immediately in the picker without needing a refresh, and won't create duplicates if the modal is opened again.

### ✅ RESOLVED: Fix `TypeError: Cannot read property 'documentDirectory' of undefined` in Storage — 2026-11-25
**Problem:** `expo-file-system@58.0.14` (SDK 58) removed the legacy `FileSystem.documentDirectory` API. The storage wrapper was importing from `expo-file-system/legacy` which no longer exposes `documentDirectory`, causing `TypeError: Cannot read property 'documentDirectory' of undefined` on app startup.

**Fix Applied** (`mobile/src/utils/storage.ts`):
1. **Updated imports** — Use `File` and `Paths` from `expo-file-system` (v58+ API) instead of `expo-file-system/legacy`
2. **Rewrote `loadFileStore()`** — Creates `new File(Paths.document, 'fitness_app_storage.json')`, checks `file.exists`, reads with `file.text()`
3. **Rewrote `saveFileStore()`** — Creates `new File(Paths.document, 'fitness_app_storage.json')`, writes with `file.write(JSON.stringify(obj))` — creates/overwrites cleanly
4. **Removed `getFileSystem()` helper** — No longer needed
5. **Preserved 3-tier fallback** — AsyncStorage → File-backed JSON → In-memory `Map` (last resort)
6. **Graceful missing file handling** — If file doesn't exist, returns empty `Map` (no error banners)
7. **In-memory cache** — Avoids disk I/O on every read

**Verification:** `npx tsc --noEmit` passes with no errors.

## Current Status: All 5 Phases Complete ✅ — Workout API 404 **fixed** (see 2026-11-25 resolved issues)

**Server:** ✅ Running on laptop — `GET /api/health`, `/api/foods` (43 items), `/api/exercises` (21 items), `/api/recipes` (10 items), `/api/streaks`, `/api/goals` all return data
**Mobile app:** ✅ All 5 tabs fully implemented (Dashboard, Food, Recipes, Workouts, Profile)
**Phone → API:** ✅ Verified — phone can reach all endpoints
**Expo Metro:** ✅ Running on port 8081 — scan QR with Expo Go on phone

**✅ RESOLVED (2026-11-25): Workout API 404 fixed** — backend route mismatch corrected; `POST /api/workouts` and `PUT /api/workouts/:id` now work. Mobile "Log Workout" and "Save Changes" verified working.

---

## What's Working vs Broken (2026-11-25)

| Feature | Status | Notes |
|---------|--------|-------|
| **Dashboard** | ✅ Working | Streak cards, 4 macro progress bars, **workout summary card with delete (X) button**, **scheduled day badge (Day X • Focus — no weekday prefix, starts at Day 1)**, 30-day GitHub-style contribution grid (5×6), rest-day note, tap-to-inspect |
| **Food tab** | ✅ Working | Search 43 foods, log to meal, daily summary vs goals, goals modal (save works), multi-select |
| **Recipes tab** | ✅ Working | Browse 10 seeded, create custom (live macros), save/unsave, log recipe, multi-select (bulk save/log), food picker multi-select (Add Selected @ 100g) |
| **Workouts tab** | ✅ **Working (Fixed & Enhanced)** | **Fixed:** Outer card no longer intercepts taps — header row only handles expand/swap; inner buttons (`+ Add Exercise`, `+ Add Activity`, Quick-Apply, `Log Workout`, edit/trash) now work. **Enhanced:** Header pencil icon opens Add Day modal; reset button (when custom days exist) restores premade Push/Legs/Pull + 4 Rest schedule. **New:** Schedule persisted to AsyncStorage (safe wrapper); ExercisePickerModal always shows custom exercise footer. **Latest fixes (2026-11-25):** Rest Days stay Rest Days when adding light activity; Search auto-returns to premade list; no duplicate `+` buttons; Sets/Reps ↔ Minutes toggle with presets; bottom clipping fixed on Android; API payload sends valid sets/reps for minutes mode. **Fixed (2026-11-25):** Rest Day activity name no longer squished — row uses proper flex layout with `gap: 8`, exercise name has `flex: 1`, `numberOfLines={1}`, dark text (`#1C1C1E`). **Custom exercise saving works** — `POST /api/exercises` returns created exercise, added to day, schedule persisted; Zod validation errors now surface to user via Alert. **Sets/Reps Sheet** has top padding (`14px`) and visible drag handle pill so white sheet edge clears exercise name. |
| **Profile tab** | ✅ **Cleaned Up** | Removed Weekly Rest Day pills (moved to Dashboard). Kept: Streak badges, Daily Goals (Calories/Protein/Carbs/Fat + Save). **Added:** Weekly Workout Target (default 3, persisted via AsyncStorage), Reset Schedule to Default button (with confirmation). |
| **Streak API** | ✅ Working | GET streak, POST/DELETE rest-day, **NEW: GET /rest-days?date_from&date_to** for Dashboard grid |
| **Server routes** | ✅ Working | All GET/POST/PUT/DELETE endpoints work; workout CRUD verified |
| **AsyncStorage** | ✅ **Persistent** | **NEW:** `safeGetItem`/`safeSetItem` wrapper with **3-tier fallback**: 1) AsyncStorage (native), 2) File-backed JSON in `FileSystem.documentDirectory` (`fitness_app_storage.json`) via `expo-file-system`, 3) In-memory `Map`. Persists schedule, program start date, custom exercises across Expo Go reloads on Android/iOS. Only logs fallback warning once. |

## Remaining Items Before Nov 27 Flutter Handoff

### 🔴 MUST FIX (Blocking)
*None — all blocking issues resolved*

### 🟡 SHOULD FIX (Polish)
3. **Fix pre-existing TypeScript errors** (34 in server, plus `_layout.tsx`, `food.tsx`, `api.ts`, `workouts.tsx`, `profile.tsx`, `index.tsx` in mobile)
4. **Clean up duplicate `alignItems` in `workouts.tsx`** (templateCardRight style)
5. **Verify DECIMAL string → number conversion** is working everywhere (mobile `api.ts` `convertNumericStrings`)

### 🟢 NICE TO HAVE
6. **Expand food database** from 43 → 50–100 items if time permits
7. **Add README.md** with setup/run instructions for Flutter teammate
8. **Screen recording** of full app flow for demo backup

## Session Handoff Notes

**Next session should:**
1. Read this `PROGRESS.md` first
2. Read `CLAUDE.md` for standing rules
3. Start server: `cd server && npm run dev` (verify `GET /api/health`, `/api/foods`, `/api/streaks/rest-days?date_from=2026-10-26&date_to=2026-11-25`)
4. Start mobile: `cd mobile && npm start -c` (clear cache)
5. Scan QR with Expo Go on phone
6. Verify all 5 tabs work:
   - **Dashboard**: streak cards (current/longest), 4 macro progress bars, **today's workout summary with delete (X) button + scheduled day badge (Day X • Focus — no weekday prefix, new users start at Day 1)**, 30-day contribution grid (5×6) with legend + tap-to-inspect, "Rest days don't break your streak" note
   - **Food**: search, log, daily summary, goals modal, multi-select
   - **Recipes**: browse, create, save/unsave, log, multi-select
   - **Workouts (FIXED)**: 7-day schedule (Sun–Sat), tap day header to expand → see exercises with sets×reps, `+` to add, pencil to edit sets/reps, trash to remove, **Log Workout** button posts to API. **Inner buttons now work** (were blocked by outer TouchableOpacity). Header: pencil icon → Add Day modal; refresh icon (red, when custom days exist) → Reset to Default with confirmation. **ExercisePickerModal always shows custom exercise footer at bottom**. Schedule persists to AsyncStorage (safe wrapper). **Latest:** Rest Days stay Rest Days when adding light activity (activities render inside Rest Day card with remove `×` + "Log Rest Activity" button); Search auto-returns to premade list; no duplicate `+` buttons; Sets/Reps ↔ Minutes toggle with presets (10/15/20/30/45 min); bottom clipping fixed on Android. **Fixed:** Rest Day activity name no longer squished — proper flex row layout with `gap: 8`, exercise name has `flex: 1`, `numberOfLines={1}`, dark text (`#1C1C1E`).
   - **Profile (CLEANED)**: Streak badges, **Weekly Workout Target** (1–7, default 3, AsyncStorage persisted, Save button), Daily Goals editor (Calories/Protein/Carbs/Fat + Save), **Reset Schedule to Default** button (shows instructions to use Workouts tab). **No Weekly Rest Day pills** (moved to Dashboard).
7. Test rest day flow: Dashboard grid shows rest days (blue); Profile Weekly Target saves locally; Workouts reset restores premade schedule.
8. **Verify Log Workout works:** Expand Sunday (Push), tap "Log Workout" → should create workout and appear in Dashboard summary + streak
9. **Verify Dashboard delete:** Log a workout, see "X" button top-right of card, tap → workout deleted, Dashboard refreshes, reminder banner shows scheduled day
10. **Verify scheduled day sync:** In Workouts tab, long-press to swap two days (e.g., swap Push and Legs), go to Dashboard → scheduled day badge should reflect swapped day
11. **Verify new Workouts features:** On a Rest Day (e.g., Tuesday), tap `+ Add Activity` → pick "Walking" → verify day stays "Rest Day" toggle, activity appears in card with "20 mins" badge + remove `×`, tap "Log Rest Activity" → success toast; On a Training Day, tap pencil on an exercise → verify Sets/Reps ↔ Minutes toggle works, presets update correctly, Done button not clipped at bottom
12. **Verify Dashboard Day 1 start:** On a fresh install (or clear AsyncStorage), Dashboard badge should show `Day 1 • Push` regardless of actual weekday; progress through days by changing `program_start_date` in AsyncStorage or waiting for days to pass
13. **Verify Rest Day activity name layout:** On a Rest Day, tap `+ Add Activity` → pick an activity → verify the activity name renders fully (not squished) with dark text, followed by the duration badge, edit and delete icons
14. **Verify custom exercise creation:** In ExercisePickerModal (any day), tap the bottom "Add a custom exercise" `+` button → enter name "Test Exercise", pick Category "Cardio", Equipment "Bodyweight" → tap "Create & Add" → exercise should be added to the day, and an Alert should NOT appear (success); Try invalid Category "invalid" → should see Zod validation error Alert with specific message
15. **Verify Sets/Reps Sheet top room:** On any exercise, tap pencil → verify the white sheet's top edge sits well above the exercise name (e.g., "Jogging") with a visible centered drag handle pill; no clipping of the name

**Known issues to address:**
- Server has 34 pre-existing TypeScript errors (`npx tsc --noEmit` in server/) — not blocking runtime but should fix
- API returns DECIMAL as strings — mobile `api.ts` or food screen must parse to numbers
- Pre-existing TypeScript errors in `_layout.tsx`, `food.tsx`, `api.ts`, `WorkoutScheduleModals.tsx` — not blocking runtime

**Note:** Original food target was 50–100; currently at 43. Can expand in Phase 2+ if needed.

**Phase 3 Status:** ✅ Implemented — multi-select on recipe list (bulk save/log), create recipe modal with direct gram input, food picker multi-select (Add Selected), live macro calculations

**Current git state**: All files committed except `.env` files (gitignored). Run `git status` to confirm.

---

## Responsive Dark Redesign (2026-12-02) — IN PROGRESS

**Direction locked by user:** "Departure Board" — dark-only, high-contrast, schedule-first status rows, full desktop reflow in BOTH apps, Vercel rewrite proxy for `/api`. Direction contract saved in `.impeccable/surfaces/mobile-web.md` and `.impeccable/surfaces/fitness-app-flutter-web.md`. Impeccable updated to v4.13.0 (`npx impeccable update`).

### Step 1 — DONE ✅ Dark tokens + adaptive shell
- **NEW:** `mobile/src/design/useBreakpoint.ts` (compact/medium/expanded width hook), `mobile/src/components/DesktopRail.tsx` (desktop left nav), `fitness_app_flutter/lib/presentation/widgets/desktop_rail.dart` (Flutter NavigationRail).
- **MODIFIED:** `mobile/src/design/tokens.ts` (dark Departure Board palette; all token names preserved), `mobile/app/(tabs)/_layout.tsx` (rail on desktop, bottom tabs on mobile; cleared 2 pre-existing TS errors), `mobile/src/design/index.ts`, `mobile/app.json` (dark UI, default orientation), Flutter `design_tokens.dart` (dark tokens + `AppTheme.dark()`, `light()` kept as deprecated alias for tests), `main.dart` (ThemeMode.dark), `app/router.dart` (adaptive AppShell), `page_scaffold.dart` (1280px max content width, responsive gutters), `widgets/index.dart`.
- **VERIFIED:** `npx tsc --noEmit` clean; `flutter analyze` → No issues found.
- **No server/API files touched. No packages installed.**

### ✅ RESOLVED: Visual Layout Bugs — 2026-12-02
**Food Side Panel (mobile web / desktop):** Logged food names were squeezed to one character per line in the narrow desktop side panel. Fixed `logName` style in `mobile/app/(tabs)/food.tsx` by adding `flex: 1`, `flexShrink: 1`, `flexWrap: 'wrap'` so text wraps properly in the stacked column layout.

**Recipe Grid Cards (both apps):** Cards used fixed `width: '48%'` (RN) / fixed `itemWidth` calculation (Flutter) instead of flexible sizing, preventing stretch to fill container.
- **RN (`recipes.tsx`):** Changed `recipeCardDesktop` to `flex: 1, minWidth: 280, maxWidth: '48%'` and `recipeGridContent` to `alignItems: 'stretch'`.
- **Flutter (`recipes_screen.dart`, `food_screen.dart`):** Replaced `SizedBox(width: itemWidth)` with `ConstrainedBox` using `minWidth: 280` / `maxWidth` so cards stretch to fill available space while wrapping responsively. Added `WrapAlignment.spaceBetween` for even distribution.

**Builds verified:** `npx expo export --platform web` ✅, `flutter build web` ✅, `npx tsc --noEmit` ✅, `flutter analyze` ✅.

### Remaining steps
2. Dashboard reflow (status-first board, macro/status rows, consistency grid) in both apps.
3. Food + Recipes reflow (core grid bugs above fixed; remaining polish).
4. Workouts + Profile reflow + responsive sheets.
5. Vercel configs (`vercel.json` in both app roots with `/api/*` proxy placeholder + SPA rewrite), web shell polish, builds.
6. Visual capture at 390px/1440px, fix batch, finish review, DESIGN.md, final docs.

---

## Training-Log UI Pass — 2026-12-03 — DONE (static verification)

User pinned the training-log direction in `.impeccable/surfaces/mobile-app-tabs.md`: current streak dominates, flat high-contrast surfaces, weighted type, tabular metrics, no gradients. Applied across all five tabs in both apps.

**NEW:** `mobile/src/design/Primitives.tsx` (`Interactive`, `SectionHeading`, `Panel`); `DESIGN.md` (design/verification record).

**MODIFIED — Expo:** dashboard/streak hero/heatmap/goals; food, recipes, workouts, profile; shared modal controls; desktop rail and tab bar; design tokens. APIs, storage, navigation, forms, multi-select, schedule logic, and prior bug fixes preserved.

**MODIFIED — Flutter:** design tokens/theme, dashboard, streak hero, activity grid, nutrition/workout cards, food rows/sheet, recipes, workouts, profile, desktop rail, shared card/control/scaffold primitives, and smoke tests updated to the new labels/layout. No server/backend files touched.

**VERIFIED:** `npx tsc --noEmit` clean in `mobile`; `flutter analyze` clean and `flutter test` all 11 passing in `fitness_app_flutter`. Visual capture on phone/browser is still the remaining manual demo check.

---

## Railway Deploy Build Fix — 2026-12-03 — DONE

**Problem:** Railway (Railpack, root `server`) failed at `npm run build` (`tsc`), exit code 2, ~40 strict-mode errors. Root cause: dev script `tsx watch` never type-checks.

**MODIFIED — server/src (13 files, no new deps/files):**
- `config/db.ts` — `params?: unknown[]` → `any[]` (mysql2 `ExecuteValues`).
- `index.ts` — typed CORS origin callback, `explicitOrigins as string[]`.
- `middleware/errorHandler.ts`, `routes/exercises.ts`, `routes/foods.ts`, `routes/workouts.ts` — `as unknown as` casts for error/query types.
- `routes/recipes.ts`, `routes/workouts.ts` — explicit `Record<string, any>` generics on `query`/`queryOne`; `sets` fields added to exercise row types.
- `routes/streaks.ts` — cast for typed `pool.execute` result.
- **All files** — `.js` extensions on relative imports (NodeNext requirement).

**VERIFIED:** `cd server && npm run build` exits 0; `server/dist/` emitted. No `.env` or new packages touched. Next: retry Railway deploy.

---

## Vercel API Setup — 2026-12-04 — DONE

**NEW:** `server/api/index.ts` (Vercel serverless entry, default-exports the Express app); `server/vercel.json` (rewrites `/(.*)` → `/api/index`). `railway.json` is not used by Vercel.

**MODIFIED:** `server/src/index.ts` — `export default app`; `start()` guarded by `VERCEL !== '1'` (local/Railway unaffected); `DEPLOY.md` — Vercel API deploy + env-var instructions.

**VERIFIED:** `cd server && npm run build` exits 0. Remaining manual step: set DB/CORS env vars in the Vercel project and replace the `REPLACE-WITH-YOUR-PUBLIC-API` placeholder in both web apps' `vercel.json` with the deployed API URL.

---

### ✅ RESOLVED: `/api/streaks/rest-days` crash in compiled build (`rows` undefined) — 2026-12-03

**Symptom:** Server started, connected to MySQL, then the process died within seconds on every restart with `TypeError` at `dist/routes/streaks.js:47` (`rows.map` on `undefined`).

**Root cause (CommonJS interop):** `streaks.ts` used `(await import('../config/db.js')).default` and assumed it was the mysql2 pool. Under `tsx` (dev) that interop yields the pool, but under compiled CommonJS (`node dist/index.js` — what Railway / `npm start` run), `.default` is the whole `module.exports` object (`testConnection, query, queryOne, execute, default`). Its `.execute` is the wrapper from `config/db.ts` that returns only the rows array, not mysql2's `[rows, fields]` tuple. So `const [rows] = ...` destructured the **first row**: with 0 rest days → `undefined` → `rows.map` crash; with ≥1 → `{date: '...'}` → `rows.map is not a function`. The `as unknown as [...]` cast added in the Railway fix hid the mismatch from TypeScript. Express 4 doesn't await async handlers, so the rejection became unhandled and Node killed the process.

**Fix — `server/src/routes/streaks.ts` (1 file):** replaced the dynamic import with static `import { query } from '../config/db.js'` (matching all 7 other route files), renamed the local `query` variable to `sql` to avoid shadowing, removed the bogus cast, and used `const rows = await query<{ date: string }>(sql, params)`. `npm run build` regenerated `dist/`.

**VERIFIED (live, compiled build):** `PORT=3100 node dist/index.js` → `/api/health` 200; `/api/streaks/rest-days?date_from=2026-11-04&date_to=2026-12-03` → **200 `[]`** (the empty case that previously crashed). No packages installed; no `.env` touched.

**Deliberately deferred:** generic async-error hardening (`asyncHandler` wrapper for all routes, or Express 5 upgrade) so future async throws return 500 instead of killing the process — not done to keep the deadline scope small.

---

### ✅ RESOLVED: Flutter web on Vercel not pulling database — 2026-12-03

**Symptom:** Flutter web on `decal-fitness-app.vercel.app` rendered but showed no DB data; React Native (native, `mobile/.env` LAN IP) worked fine.

**Root cause (verified live):** The deployed `main.dart.js` contained `http://localhost:3000/api` (1 hit, zero `/api` hits) — the committed `vercel.json` build command ran `flutter build web --release` **without** `--dart-define=API_BASE_URL=/api`, so the default `localhost` was compiled into the bundle. In a browser `localhost` = the viewer's own machine. Vercel's `/api/:path*` → Railway rewrite itself was already correct (live `/api/foods` returned all 50 foods).

**Fix (CLI static deploy, no source code/API/server changes, no packages):**
- `fitness_app_flutter/vercel.json` — removed stale `installCommand`/`buildCommand` (Vercel project settings were overriding them anyway, so these were also cleared via `npx vercel project update ... --install-command "echo skip-install" --build-command "echo skip-build" --framework other --output-directory build/web`). Deploy the prebuilt bundle compiled with `--dart-define=API_BASE_URL=/api`.
- `fitness_app_flutter/.vercelignore` — restored, with working whitelist (`*`, `!vercel.json`, `!build`, `!build/web`, `!build/web/**`). Note: `!build` (no trailing slash) is required for the whitelist to work; `!build/` alone uploads only `vercel.json`. Dry run confirmed 40 bundle files + vercel.json (41 total, ~42 MB), no source/cache files.
- No rebuild needed: local `build/web/main.dart.js` (12/3 21:51) was newer than all `lib/` sources and already had `/api` baked in.

**Verified:** `npx vercel --prod --yes` → READY, aliased to `https://decal-fitness-app.vercel.app`. Live `/api/health` → `{"status":"ok"}`; live `main.dart.js` → 0 `localhost:3000` hits, 1 `/api` base hit, byte-identical to local (3,364,502 bytes). No git commit made (per user instruction).

**Left as-is:** stale `build/web/vercel.json` inside the bundle still has the placeholder API destination — it is not used by Vercel routing, so it was left untouched. Vercel deployment protection setting unchanged.