# Flutter Database Connection Setup Guide

This document explains how to connect your Flutter app (`fitness_app_flutter`) to the same **Express + MySQL (TiDB Cloud)** backend that your React Native app uses.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        YOUR BACKEND                              │
│  ┌──────────────┐     ┌─────────────────────────────────────┐  │
│  │ Express API  │────▶│  MySQL (TiDB Cloud Serverless)      │  │
│  │  Port 3000   │     │  SSL/TLS Required                   │  │
│  └──────────────┘     └─────────────────────────────────────┘  │
│         ▲                                                   │
│         │ REST API                                           │
│         ▼                                                   │
│  ┌──────────────────┐    ┌──────────────────────────────┐   │
│  │ React Native App │    │      Flutter App             │   │
│  │  (mobile/)       │    │  (fitness_app_flutter/)      │   │
│  └──────────────────┘    └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

**Key Point**: Both apps talk to the **same Express API**. The database connection lives **only in the server** (via `server/.env`). The Flutter app never connects directly to MySQL — it calls the REST API.

---

## React Native Setup (Reference)

### Server `.env` (Already Configured)
```bash
# server/.env
DB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
DB_PORT=4000
DB_USER=2W4vmDH6wcV4ZpE.root
DB_PASSWORD=oaR4MysEPvnxeYZt
DB_NAME=fitness_app
DB_SSL=true
PORT=3000
CORS_ORIGIN=http://192.168.0.105:8081
```

### Mobile `.env` (Already Configured)
```bash
# mobile/.env
EXPO_PUBLIC_API_URL=http://192.168.0.105:3000/api
```

**How it works**: Expo inlines `EXPO_PUBLIC_*` variables at build time. The API client (`mobile/src/services/api.ts`) reads `process.env.EXPO_PUBLIC_API_URL`.

---

## Flutter Setup Options

You have **two approaches** to configure the API base URL in Flutter:

| Approach | Pros | Cons | Recommendation |
|----------|------|------|----------------|
| **A. `--dart-define` (Current)** | No extra deps, compile-time constant, secure | Must rebuild to change URL | ✅ **Use this** for simplicity |
| **B. `flutter_dotenv` package** | Runtime config, matches React Native `.env` pattern | Extra dependency, slightly more setup | Use if you prefer `.env` files |

---

## Option A: `--dart-define` (Recommended — Already Built In)

Your `lib/core/constants/api_constants.dart` already supports this:

```dart
static const String baseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:3000/api',
);
```

### Run Commands by Platform

#### 1. Windows / Web (Default — No Flag Needed)
```bash
flutter run
# Uses: http://localhost:3000/api
```

#### 2. Android Emulator
```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api
```
> **Why `10.0.2.2`?** This is a special IP that maps to `localhost` on your host machine from inside the Android emulator.

#### 3. Physical Android/iOS Device (Phone)
```bash
# Step 1: Find your laptop's LAN IP (run in PowerShell)
ipconfig | findstr "IPv4"
# Example output: IPv4 Address. . . . . . . . . . . : 192.168.1.47

# Step 2: Run with your LAN IP
flutter run --dart-define=API_BASE_URL=http://192.168.1.47:3000/api
```
> **Important**: Your laptop and phone must be on the **same Wi-Fi/hotspot**. Update `CORS_ORIGIN` in `server/.env` to match your phone's Expo URL if needed.

#### 4. iOS Simulator
```bash
flutter run --dart-define=API_BASE_URL=http://localhost:3000/api
```
> iOS Simulator can access host `localhost` directly.

---

## Option B: `flutter_dotenv` (If You Prefer `.env` Files)

If you want the exact same `.env` workflow as React Native:

### 1. Add Dependency
```bash
cd fitness_app_flutter
flutter pub add flutter_dotenv
flutter pub get
```

### 2. Create `.env` File
```bash
# fitness_app_flutter/.env (gitignored)
API_BASE_URL=http://192.168.1.47:3000/api
```

### 3. Add to `.gitignore`
```gitignore
# fitness_app_flutter/.gitignore
.env
.env.local
```

### 4. Load in `main.dart`
```dart
// lib/main.dart
import 'package:flutter_dotenv/flutter_dotenv.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await dotenv.load(fileName: '.env');  // Add this line
  runApp(const ProviderScope(child: FitnessApp()));
}
```

### 5. Update `api_constants.dart`
```dart
// lib/core/constants/api_constants.dart
import 'package:flutter_dotenv/flutter_dotenv.dart';

class ApiConstants {
  static String get baseUrl => dotenv.env['API_BASE_URL'] ?? 'http://localhost:3000/api';
  // ... rest unchanged
}
```

### 6. Run
```bash
flutter run
# No --dart-define needed; reads from .env at runtime
```

---

## Verification Checklist

Before running Flutter, ensure the **backend is running**:

```bash
# Terminal 1: Start the server (from fitness-app/server)
cd server
npm run dev
# Should show: "MySQL connected successfully" and "Server running on port 3000"
```

```bash
# Terminal 2: Test the API (PowerShell)
Invoke-RestMethod -Uri "http://localhost:3000/api/foods" -Method Get
# Should return JSON array of foods
```

```bash
# Terminal 3: Run Flutter
cd fitness_app_flutter
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api  # For Android emulator
```

---

## Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| `Connection refused` | Server not running | Run `npm run dev` in `server/` |
| `CORS error` | `CORS_ORIGIN` in `server/.env` doesn't match Flutter origin | Update `CORS_ORIGIN=http://<your-lan-ip>:<port>` |
| `SSL/TLS error` on server | TiDB requires SSL; `DB_SSL=true` | Ensure `DB_SSL=true` and port `4000` in `server/.env` |
| `Network error` on phone | Phone can't reach laptop IP | Use phone hotspot; both on same network; check firewall |
| `404 Not Found` | Wrong API path | Ensure `API_BASE_URL` ends with `/api` (e.g., `http://10.0.2.2:3000/api`) |

---

## File Summary

| File | Purpose |
|------|---------|
| `server/.env` | **Database credentials** (MySQL/TiDB) — **Only place DB password lives** |
| `server/src/config/db.ts` | Creates MySQL pool with SSL for TiDB |
| `mobile/.env` | React Native: `EXPO_PUBLIC_API_URL` for API endpoint |
| `fitness_app_flutter/lib/core/constants/api_constants.dart` | Flutter: `API_BASE_URL` via `--dart-define` |
| `fitness_app_flutter/lib/data/api/api_client.dart` | Flutter: Dio HTTP client with interceptors |

---

## Quick Start (Copy-Paste)

### For Android Emulator:
```powershell
# Terminal 1 (Server)
cd C:\Users\USER\Documents\VSC\Web Dev\fitness-app\server
npm run dev

# Terminal 2 (Flutter)
cd C:\Users\USER\Documents\VSC\Web Dev\fitness-app\fitness_app_flutter
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api
```

### For Physical Device:
```powershell
# 1. Get your LAN IP
ipconfig | findstr "IPv4"

# 2. Update server CORS if needed (server/.env)
# CORS_ORIGIN=http://192.168.1.47:8081

# 3. Run Flutter with your IP
flutter run --dart-define=API_BASE_URL=http://192.168.1.47:3000/api
```

---

## Security Note

- **Never commit `.env` files** — Both projects have them in `.gitignore`
- **Database password only lives in `server/.env`** — Flutter/React Native never see it
- **API keys/passwords** — Use `--dart-define` or `flutter_dotenv`; never hardcode

---

## Next Steps

1. ✅ Backend is already configured with TiDB Cloud
2. ✅ Flutter API layer is complete (Dio + interceptors + repositories)
3. 🔄 **Run the verification checklist above**
4. 🔄 **Connect repository methods to real API** (see `PROGRESS.md` — "Connect all repository methods to actual API calls")
5. 🔄 Implement missing modal screens (food search, log food, etc.)

The database connection is **already working** in the server. Flutter just needs to point to the correct API URL!