# DeCal 

### React Native: https://decal-react-native.vercel.app/
### Flutter/Dart: https://decal-fitness-app.vercel.app/

**DeCal** is a dark-only high-contrast fitness tracking app built with Flutter and React Native, targeting **mobile, web, and Windows desktop**. It tracks:

- **Streaks** (current & longest, with rest-day support)
- **Daily nutrition** (calories, protein, carbs, fat vs. goals)
- **Workouts** (a 7-day Push/Legs/Pull/Rest cycle)
- **Food logs** (searchable library, batch logging)
- **Recipes**
- **Profile** (weight history, unit preferences, reduced motion)

The visual identity is an **"athletic training log"** — near-black canvas (`#080B0F`), signal-lime primary (`#B8F24C`), and a flat, high-contrast card system designed for gym/outdoor use.

---

## Project Structure

```
lib/
├── app/            → Router + AppShell (navigation)
├── core/           → Cross-cutting concerns (constants, storage, utils)
├── data/           → API client, models, repositories
├── presentation/   → Providers, screens, widgets
└── main.dart       → Bootstrap
```

**Data flow:** `Screen → Provider → Repository → ApiClient → Dio → REST API`
Persistent fallback: `Repository → StorageService → SharedPreferences`



# Design

### 4.1 Design Tokens (`core/constants/design_tokens.dart`)

Every color, radius, spacing, and text style is centralized:

```dart
static const Color canvas    = Color(0xFF080B0F); // near-black ground
static const Color primary   = Color(0xFFB8F24C); // signal lime
static const Color workoutDone = Color(0xFF57E08A);
static const Color restDay     = Color(0xFF6BA8FF);
```

**Text styles** are semantic:

```dart
static const TextStyle hero = TextStyle(
  fontSize: 72, fontWeight: FontWeight.w800,
  height: 0.95, letterSpacing: -2, fontFeatures: _figures,
);
```

The `fontFeatures: [FontFeature.tabularFigures()]` makes **digits monospace** so numbers like `1,234 kcal` don't jump around when they update.

`AppDecor.card()` and `AppDecor.flat()` are reusable `BoxDecoration` factories used everywhere.

### 4.2 Storage Service (`core/storage/storage_service.dart`)

A **two-tier fallback** wrapper:

1. **Primary:** `SharedPreferences` (persistent)
2. **Fallback:** `_memoryCache` (in-memory `Map`)

```dart
Future<String?> getString(String key) async {
  if (_prefsAvailable && _prefs != null) {
    try { return _prefs!.getString(key); }
    on Object catch (e) { _prefsAvailable = false; ... }
  }
  return _memoryCache[key];
}
```

### Workouts Structure

The app ships with a **seeded exercise catalog** (34 exercises) and **premade 7-day schedule**:

- Day 1: Push (Dumbbell Floor Press, OHP, Lateral Raises, Triceps)
- Day 2: Rest
- Day 3: Legs (Goblet Squats, Bulgarian Split Squats, RDLs, Calf Raises)
- Day 4: Rest
- Day 5: Pull (Pull-Ups, DB Rows, Rear Delt Raises, Curls)
- Day 6: Rest
- Day 7: Rest

### Deployment
```
Database: MySQL in TiDB cloud serverless. Used Railway to enable hosting.
Website: Deployed in Vercel.
```




