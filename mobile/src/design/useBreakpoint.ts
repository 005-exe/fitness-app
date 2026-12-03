/**
 * useBreakpoint — width-driven layout mode for the same screens on phone and web.
 *
 * compact  < 768   phone: single column, bottom tabs
 * medium   >= 768  tablet: wider gutters, bottom tabs
 * expanded >= 1024 desktop: persistent rail, multi-panel workspace
 *
 * Uses useWindowDimensions so it works in Expo Go and in react-native-web.
 */
import { useWindowDimensions } from 'react-native';
import { breakpoints, grid } from './tokens';

export type Breakpoint = 'compact' | 'medium' | 'expanded';

export interface ResponsiveInfo {
  width: number;
  breakpoint: Breakpoint;
  isCompact: boolean;
  isMedium: boolean;
  isDesktop: boolean;
  /** Content is capped so lines stay readable on wide monitors. */
  contentWidth: number;
  /** Page gutter: smaller on phones, roomier on desktop. */
  pageGutter: number;
}

export function useBreakpoint(): ResponsiveInfo {
  const { width } = useWindowDimensions();
  const breakpoint: Breakpoint =
    width >= breakpoints.expanded
      ? 'expanded'
      : width >= breakpoints.medium
      ? 'medium'
      : 'compact';

  const pageGutter = breakpoint === 'expanded' ? 32 : breakpoint === 'medium' ? 24 : grid.margin;

  return {
    width,
    breakpoint,
    isCompact: breakpoint === 'compact',
    isMedium: breakpoint === 'medium',
    isDesktop: breakpoint === 'expanded',
    // Outer frame width only; gutters are applied separately as padding so
    // phones are not double-inset.
    contentWidth: Math.min(width, grid.maxContentWidth),
    pageGutter,
  };
}
