import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Web document shell (used by `expo export --platform web`).
 * Keeps the browser chrome in the same dark system as the app: no white
 * flash on load, visible keyboard focus, themed text selection.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#080B0F" />
        <meta name="color-scheme" content="dark" />
        <meta
          name="description"
          content="Fitness training log: schedule-first workouts, macro tracking and streaks."
        />
        <title>DeCal — Fitness App Tracker</title>
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body { background-color: #080B0F; }
              body { min-height: 100vh; }
              ::selection { background: #B8F24C; color: #080B0F; }
              :focus-visible { outline: 2px solid #B8F24C; outline-offset: 2px; }
              * { -webkit-tap-highlight-color: transparent; }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
