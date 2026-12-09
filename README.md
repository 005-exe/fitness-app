# DeCal 

## MySQL Reverse Engineer ERD
<img width="528" height="687" alt="Picture1" src="https://github.com/user-attachments/assets/be896740-ab15-489c-954d-6d017f2e7c01" />


### FULL ERD
![Full ERD](Full%20ERD.svg)

### Compact ERD
![Compact ERD](Compact%20ERD.svg)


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

### Design Tokens

Every color, radius, spacing, and text style is centralized:

```
Color(0xFF080B0F); // near-black ground
Color(0xFFB8F24C); // signal lime
Color(0xFF57E08A);
Color(0xFF6BA8FF);
```

### Storage Service
A **two-tier fallback** wrapper:

1. **Primary:** `SharedPreferences` (persistent)
2. **Fallback:** `_memoryCache` (in-memory `Map`)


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





