# Deploying to Vercel

Both apps are dark-only, responsive, and build to static web bundles. They call a **same-origin `/api`** path on the web, which `vercel.json` proxies to your backend.

## The one thing you still need: a public API URL

`localhost:3000` only exists on your laptop, so a browser on Vercel cannot reach it.
Host the existing Express API somewhere with a public HTTPS address (Railway, Render, Fly.io, a VPS, etc.). No server code changes are required.

Then, in **both** `mobile/vercel.json` and `fitness_app_flutter/vercel.json`, replace:

```
https://REPLACE-WITH-YOUR-PUBLIC-API/api/:path*
```

with your real backend, for example:

```
https://my-fitness-api.up.railway.app/api/:path*
```

Until you do that, the UI still deploys and renders, but data requests will fail.

## React Native (Expo web) — `mobile/`

`vercel.json` already sets the build command and output folder.

1. Create a Vercel project with **Root Directory = `mobile`**.
2. Add an environment variable: `EXPO_PUBLIC_API_URL=/api`
   (Expo inlines this at build time; your native app keeps using `mobile/.env`.)
3. Deploy. Build command: `npx expo export --platform web`, output: `dist`.

Local web preview:

```powershell
cd mobile
npx expo start --web
```

## Flutter web — `fitness_app_flutter/`

Vercel's default image does not include the Flutter SDK, so build locally and deploy the static bundle.

```powershell
cd fitness_app_flutter
flutter build web --release --dart-define=API_BASE_URL=/api
vercel --prod
```

`vercel.json` serves `build/web`, and `.vercelignore` uploads only that bundle.

If you connect Git instead, use a build image that provides Flutter and set the build command to the same `flutter build web ...` line with output directory `build/web`.

## Deep links

The second rewrite in each `vercel.json` sends unknown paths to `index.html`, so `/food`, `/recipes`, `/workouts` and `/profile` work on refresh.
