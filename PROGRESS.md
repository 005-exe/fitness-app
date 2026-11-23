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

### Mobile App - `mobile/` (24 files)
| File | Purpose |
|------|---------|
| `mobile/app/_layout.tsx` | Root layout with Stack navigator + Providers wrapper |
| `mobile/app/(tabs)/_layout.tsx` | Bottom tab navigator (5 tabs with Ionicons: Dashboard, Food, Recipes, Workouts, Profile) |
| `mobile/app/(tabs)/index.tsx` | Dashboard screen (placeholder) |
| `mobile/app/(tabs)/food.tsx` | Food tracking screen (placeholder) |
| `mobile/app/(tabs)/recipes.tsx` | Recipes screen (placeholder) |
| `mobile/app/(tabs)/workouts.tsx` | Workouts screen (placeholder) |
| `mobile/app/(tabs)/profile.tsx` | Profile screen (placeholder) |
| `mobile/src/providers.tsx` | Providers wrapper (React Query, Auth, Theme - ready for future) |
| `mobile/src/services/api.ts` | Thin fetch wrapper reading `EXPO_PUBLIC_API_URL` from `.env` |
| `mobile/src/types/index.ts` | All TypeScript interfaces (Food, Recipe, Workout, Streak, etc.) |
| `mobile/src/utils/date.ts` | Dayjs-based date helpers (format, add/sub days, validation) |
| `mobile/src/utils/macros.ts` | Macro calculation utilities (per 100g, sum, per serving) |
| `mobile/src/constants/foods.ts` | 50 seeded foods (matches seed.sql) |
| `mobile/src/constants/exercises.ts` | 21 seeded exercises (matches seed.sql) |
| `mobile/src/constants/index.ts` | Barrel export for constants |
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

⚠️ **Remaining untested / pending:**
- [x] Windows Firewall rule for port 3000 (run as Administrator) — needed for phone access
- [x] `mobile/.env` configured with actual LAN IP (from `ipconfig | findstr "IPv4"`)
- [x] Phone access to API: `http://<LAN_IP>:3000/api/health` and `/api/foods` from Expo Go
- [ ] `cd mobile && npm start` — Expo dev server, scan QR with Expo Go on phone
- [ ] Food tracking screen (Phase 2) — placeholder only
- [ ] TypeScript errors in server (34 pre-existing errors from `npx tsc --noEmit`)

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
| **Phase 2** | ⬜ **PENDING** | Food list with search (43 seeded foods), log food to meal, daily summary vs goals, set goals screen. **Note:** API returns DECIMAL as strings — mobile must convert. |
| **Phase 3** | ⬜ **PENDING** | Browse seeded recipes, create custom recipe, auto-calc macros, save/unsave, log recipe |
| **Phase 4** | ⬜ **PENDING** | Exercise list, log workout (exercises/sets/reps/weight), workout history |
| **Phase 5** | ⬜ **PENDING** | Streak display (current/longest), rest day marking, algorithm already on server |
| **Phase 6** | ⬜ **PENDING** | Bug fixes, README.md, demo prep, screen recording |

---

## Resolved Issues

### ✅ RESOLVED: App Crashes in Expo Go ("Something went wrong") — 2026-11-23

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

---

## Current Status: Server Running, Phone Access Verified ✅

**Server:** ✅ Running on laptop — `GET /api/health` and `GET /api/foods` (43 items) return data
**Mobile app:** ✅ Loads in Expo Go with 5 tabs (placeholders)
**Phone → API:** ✅ Verified — phone can reach `http://<LAN_IP>:3000/api/foods` and returns 43 foods

**Next immediate steps:** Start mobile dev server (`cd mobile && npm start`) and scan QR with Expo Go.

---

## Session Handoff Notes

**Next session should:**
1. Read this `PROGRESS.md` first
2. Read `CLAUDE.md` for standing rules
3. Start mobile app: `cd mobile && npm start` → scan QR with Expo Go on phone
4. Begin Phase 2: Food tracking UI (list with search, log to meal, daily summary vs goals)

**Known issues to address:**
- Server has 34 pre-existing TypeScript errors (`npx tsc --noEmit` in server/) — not blocking runtime but should fix
- API returns DECIMAL as strings — mobile `api.ts` or food screen must parse to numbers

**Note:** Original food target was 50–100; currently at 43. Can expand in Phase 2+ if needed.

**Current git state**: All files committed except `.env` files (gitignored). Run `git status` to confirm.