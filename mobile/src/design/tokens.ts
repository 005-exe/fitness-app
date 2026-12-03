/**
 * Departure Board — Design Tokens
 * Dark-only, high-contrast system for outdoor/gym use.
 *
 * The canvas is near-black, panels are raised slate, type is off-white.
 * One accent (signal lime) carries primary actions; four flat status
 * colors carry meaning: done green, rest blue, upcoming amber, missed red.
 * Every number uses tabular figures so rows align like a timetable.
 *
 * Token NAMES are preserved from the previous system so existing
 * components keep compiling; only their VALUES changed.
 */

// ============================================
// COLOR PALETTE
// ============================================

export const colors = {
  // Ground & Surface
  ground: '#080B0F',           // Near-black canvas
  surface: '#111720',          // Raised panel
  surfaceElevated: '#161F2B',  // Sheet / modal panel
  gridLine: '#22303E',         // Hairline rules
  border: '#2A3948',           // Panel borders
  borderStrong: '#3A4B5C',     // Hover / keyboard focus border
  surfaceHover: '#161F2B',     // Interactive hover surface

  // Primary — signal lime (primary actions, active selection)
  primary: '#B8F24C',
  primaryLight: '#D6FF8A',
  primaryTint: '#18240F',      // Dark tint for active surfaces
  primaryCompleted: '#57E08A', // Done status

  // Accent — amber (upcoming / streak plane)
  accent: '#FFB020',
  accentTint: '#241A0A',

  // State
  restDay: '#6BA8FF',          // Rest status blue
  restDayTint: '#0E1C33',
  destructive: '#FF6B5E',      // Missed / delete
  destructiveTint: '#2A1110',

  // Text
  textPrimary: '#F2F6F7',      // Off-white, high contrast
  textSecondary: '#C2D0D8',
  textInverse: '#080B0F',      // On lime / amber / blue
  textOnRest: '#080B0F',

  // Legacy aliases — kept so existing imports keep working
  canvas: '#080B0F',
  cardSurface: '#111720',
  cardBorder: '#2A3948',
  forestGreen: '#B8F24C',
  sage: '#D6FF8A',
  softSageTint: '#18240F',
  warmStone: '#080B0F',
  terracotta: '#FFB020',
  completedGreen: '#57E08A',
  restBlue: '#6BA8FF',
  destructiveRed: '#FF6B5E',
  textPrimaryLegacy: '#F2F6F7',
  textMuted: '#A9BAC4',
} as const;

// ============================================
// SPACING — 4dp base, 8dp rhythm
// ============================================

export const spacing = {
  base: 16,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  gutter: 16,
  columnWidth: 'auto',
} as const;

// ============================================
// TYPOGRAPHY — one family, tabular figures, tight scale
// ============================================

const tabular = ['tabular-nums'] as const;

export const typography = {
  displayLarge: {
    fontSize: 72,
    fontWeight: '800' as const,
    lineHeight: 76,
    letterSpacing: -2.4,
    fontVariant: tabular,
  },
  displayMedium: {
    fontSize: 48,
    fontWeight: '800' as const,
    lineHeight: 52,
    letterSpacing: -1.4,
    fontVariant: tabular,
  },
  displaySmall: {
    fontSize: 32,
    fontWeight: '800' as const,
    lineHeight: 38,
    letterSpacing: -0.8,
    fontVariant: tabular,
  },
  headlineLarge: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 38,
    letterSpacing: -0.7,
  },
  headlineMedium: {
    fontSize: 26,
    fontWeight: '700' as const,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  headlineSmall: {
    fontSize: 22,
    fontWeight: '600' as const,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  titleLarge: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  titleMedium: {
    fontSize: 17,
    fontWeight: '600' as const,
    lineHeight: 23,
    letterSpacing: -0.1,
  },
  titleSmall: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 21,
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 23,
    letterSpacing: 0,
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 21,
    letterSpacing: 0,
  },
  bodySmall: {
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
    letterSpacing: 0,
  },
  labelLarge: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
    letterSpacing: 0,
    fontVariant: tabular,
  },
  labelMedium: {
    fontSize: 13,
    fontWeight: '600' as const,
    lineHeight: 18,
    letterSpacing: 0.2,
    fontVariant: tabular,
  },
  labelSmall: {
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 15,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
    fontVariant: tabular,
  },
  gridDayLabel: {
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
    fontVariant: tabular,
  },
} as const;

// ============================================
// GRID / RESPONSIVE
// ============================================

export const grid = {
  columns: 12,
  gutter: 16,
  margin: 16,
  rowGap: 16,
  maxContentWidth: 1280,
  span: {
    full: 12,
    half: 6,
    third: 4,
    quarter: 3,
    training: 3,
    rest: 1,
  },
} as const;

export const breakpoints = {
  compact: 0,
  medium: 768,
  expanded: 1024,
  railWidth: 248,
} as const;

// ============================================
// SHAPE & ELEVATION
// ============================================

export const shape = {
  radius: {
    none: 0,
    sm: 4,
    md: 6,
    lg: 8,
    xl: 10,
    xxl: 12,
    pill: 9999,
    badge: 6,
    card: 12,
  },
  elevation: {
    level0: { shadowOpacity: 0, elevation: 0 },
    level1: { shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.24, shadowRadius: 6, elevation: 2 },
    level2: { shadowColor: '#000000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.32, shadowRadius: 14, elevation: 4 },
    level3: { shadowColor: '#000000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.4, shadowRadius: 24, elevation: 8 },
  },
} as const;

// ============================================
// MOTION — state changes only
// ============================================

export const motion = {
  duration: {
    short: 150,
    medium: 250,
    long: 350,
    splitFlap: 120,
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
    decelerated: 'cubic-bezier(0, 0, 0.2, 1)',
  },
} as const;

export const touchTarget = {
  minSize: 48,
  minSpacing: 8,
} as const;

// ============================================
// COMPONENT TOKENS
// ============================================

export const components = {
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
    padding: spacing.md,
    ...shape.elevation.level1,
  },
  gridCell: {
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: shape.radius.md,
  },
  trainingCell: {
    backgroundColor: colors.primaryTint,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: shape.radius.md,
  },
  restCell: {
    backgroundColor: colors.restDayTint,
    borderWidth: 1,
    borderColor: colors.restDay,
    borderRadius: shape.radius.md,
  },
  activeCell: {
    backgroundColor: colors.primaryTint,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: shape.radius.md,
  },
  streakHero: {
    backgroundColor: colors.accentTint,
    borderRadius: shape.radius.xl,
    padding: spacing.lg,
  },
  button: {
    primary: {
      backgroundColor: colors.primary,
      borderRadius: shape.radius.lg,
      paddingVertical: 14,
      paddingHorizontal: 24,
    },
    secondary: {
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: shape.radius.lg,
      paddingVertical: 12,
      paddingHorizontal: 20,
    },
    destructive: {
      backgroundColor: colors.destructive,
      borderRadius: shape.radius.lg,
      paddingVertical: 14,
      paddingHorizontal: 24,
    },
    logWorkout: {
      backgroundColor: colors.primaryCompleted,
      borderRadius: shape.radius.badge,
      paddingVertical: 14,
      paddingHorizontal: 24,
    },
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.md,
    paddingHorizontal: 16,
    fontSize: typography.bodyLarge.fontSize,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceElevated,
  },
  tabBar: {
    height: 54,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    indicator: {
      backgroundColor: colors.primaryTint,
      height: 40,
      borderRadius: shape.radius.pill,
    },
  },
} as const;

export const tokens = {
  colors,
  spacing,
  typography,
  grid,
  breakpoints,
  shape,
  motion,
  touchTarget,
  components,
} as const;

export type Tokens = typeof tokens;
export type Colors = typeof colors;
export type Spacing = typeof spacing;
export type Typography = typeof typography;
export type Grid = typeof grid;
