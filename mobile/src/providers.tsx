import { ReactNode } from 'react';

/**
 * Providers wrapper for the app.
 * Currently minimal - can add React Query, Auth context, Theme context later.
 */
export function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>;
}