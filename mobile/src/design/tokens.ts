/**
 * Crouwel Grid Specimen — Design Tokens
 * Visible 12-column construction grid as permanent substrate.
 * Grid-snapped components. Grid-constructed display letterforms.
 * Training days = 3-col green cells, Rest days = 1-col neutral + terracotta dot.
 * Material 3 components with grid substrate.
 * Split-flap donation: per-character flip on set log confirmation.
 * Terracotta accent plane earned by streak counter.
 * Tabular figures for all numbers.
 */

// ============================================
// COLOR PALETTE (from PRODUCT.md brand commitments + Crouwel additions)
// ============================================

export const colors = {
  // Ground & Surface
  ground: '#F6F6F3',           // Warm Stone Canvas — app background
  surface: '#FFFFFF',           // Card Surface — elevated cards
  surfaceElevated: '#FFFFFF',   // Modal/sheet background
  gridLine: '#E5E5DF',          // Visible construction grid hairline (12-col substrate)
  border: '#E5E5DF',            // Card borders

  // Primary — Forest Green (training cells, primary actions)
  primary: '#2D5A3D',           // Forest Green — primary brand, training day cells
  primaryLight: '#4A7C59',      // Sage — secondary, hover states
  primaryTint: '#EBF2ED',       // Soft Sage Tint — active cell background
  primaryCompleted: '#2E7D4F',  // Completed/Logged Green — done state

  // Accent — Terracotta (earned by streak counter, rest-day dots)
  accent: '#C87D32',            // Warm Terracotta — streak hero, rest-day dots
  accentTint: '#FFF7ED',        // Flame tint — streak hero background

  // State
  restDay: '#3B82F6',           // Rest day blue — rest cells, rest indicators
  restDayTint: '#EFF6FF',       // Rest day tint
  destructive: '#C44536',       // Destructive red — delete, errors
  destructiveTint: '#FEF2F2',

  // Text
  textPrimary: '#1C1F1D',       // Primary Text
  textSecondary: '#5C635E',     // Muted Text
  textInverse: '#FFFFFF',       // On primary/accent
  textOnRest: '#FFFFFF',        // On rest day blue

  // Legacy aliases for gradual migration
  canvas: '#F6F6F3',
  cardSurface: '#FFFFFF',
  cardBorder: '#E5E5DF',
  forestGreen: '#2D5A3D',
  sage: '#4A7C59',
  softSageTint: '#EBF2ED',
  warmStone: '#F6F6F3',
  terracotta: '#C87D32',
  completedGreen: '#2E7D4F',
  restBlue: '#3B82F6',
  destructiveRed: '#C44536',
  textPrimaryLegacy: '#1C1F1D',
  textMuted: '#5C635E',
} as const;

// ============================================
// SPACING — 16dp base unit, 12-column grid
// ============================================

export const spacing = {
  base: 16,        // 16dp = 1 grid unit
  xs: 4,           // 0.25 unit
  sm: 8,           // 0.5 unit
  md: 16,          // 1 unit
  lg: 24,          // 1.5 units
  xl: 32,          // 2 units
  xxl: 48,         // 3 units
  gutter: 16,      // Grid gutter = 1 unit
  columnWidth: 'auto', // Calculated at runtime: (width - 13*gutter) / 12
} as const;

// ============================================
// TYPOGRAPHY — Material Type Scale + Grid-Constructed Display
// ============================================

export const typography = {
  // Display — Grid-constructed letterforms (monospace, tabular)
  displayLarge: {
    fontSize: 56,
    fontWeight: '700' as const,
    fontFamily: 'monospace',
    lineHeight: 64,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'] as const,
  },
  displayMedium: {
    fontSize: 40,
    fontWeight: '700' as const,
    fontFamily: 'monospace',
    lineHeight: 48,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'] as const,
  },
  displaySmall: {
    fontSize: 32,
    fontWeight: '700' as const,
    fontFamily: 'monospace',
    lineHeight: 40,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'] as const,
  },

  // Headline
  headlineLarge: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    letterSpacing: 0,
  },
  headlineMedium: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
    letterSpacing: 0,
  },
  headlineSmall: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
    letterSpacing: 0,
  },

  // Title
  titleLarge: {
    fontSize: 22,
    fontWeight: '600' as const,
    lineHeight: 28,
    letterSpacing: 0,
  },
  titleMedium: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  titleSmall: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
    letterSpacing: 0.1,
  },

  // Body
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    letterSpacing: 0.5,
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    letterSpacing: 0.25,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
    letterSpacing: 0.4,
  },

  // Label
  labelLarge: {
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
    letterSpacing: 0.1,
    fontVariant: ['tabular-nums'] as const,
  },
  labelMedium: {
    fontSize: 12,
    fontWeight: '600' as const,
    lineHeight: 16,
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'] as const,
  },
  labelSmall: {
    fontSize: 10,
    fontWeight: '600' as const,
    lineHeight: 14,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
    fontVariant: ['tabular-nums'] as const,
  },

  // Grid-constructed day labels (for schedule grid)
  gridDayLabel: {
    fontSize: 11,
    fontWeight: '700' as const,
    fontFamily: 'monospace',
    lineHeight: 14,
    letterSpacing: 0,
    textTransform: 'uppercase' as const,
    fontVariant: ['tabular-nums'] as const,
  },
} as const;

// ============================================
// GRID SYSTEM — 12-column construction grid
// ============================================

export const grid = {
  columns: 12,
  gutter: 16,           // 16dp gutter between columns
  margin: 16,           // 16dp outer margin (left/right)
  rowGap: 16,           // 16dp vertical rhythm

  // Column spans for common patterns
  span: {
    full: 12,
    half: 6,
    third: 4,
    quarter: 3,
    training: 3,        // Training days = 3 cols (Push/Legs/Pull)
    rest: 1,            // Rest days = 1 col
  },

  // Calculate column width at runtime
  // colWidth = (containerWidth - margin*2 - gutter*11) / 12
} as const;

// ============================================
// SHAPE & ELEVATION
// ============================================

export const shape = {
  radius: {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 20,
    pill: 9999,
    badge: 10,
    card: 16,
  },
  elevation: {
    level0: { shadowOpacity: 0, elevation: 0 },
    level1: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
    level2: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
    level3: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  },
} as const;

// ============================================
// MOTION — Material Motion + Split-Flap Donation
// ============================================

export const motion = {
  duration: {
    short: 150,
    medium: 250,
    long: 350,
    splitFlap: 120,    // Per-character flip duration
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
    decelerated: 'cubic-bezier(0, 0, 0.2, 1)',
  },
} as const;

// ============================================
// TOUCH TARGETS — 48×48dp minimum
// ============================================

export const touchTarget = {
  minSize: 48,
  minSpacing: 8,
} as const;

// ============================================
// COMPONENT TOKENS — Pre-composed for common patterns
// ============================================

export const components = {
  // Card — sits on grid substrate
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
    padding: spacing.md,
    ...shape.elevation.level2,
  },

  // Grid cell — visible construction grid unit
  gridCell: {
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: shape.radius.md,
  },

  // Training day cell (3-col span, green)
  trainingCell: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: shape.radius.md,
  },

  // Rest day cell (1-col span, neutral + terracotta dot)
  restCell: {
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: shape.radius.md,
  },

  // Active/completed cell
  activeCell: {
    backgroundColor: colors.primaryTint,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: shape.radius.md,
  },

  // Streak hero — terracotta accent plane
  streakHero: {
    backgroundColor: colors.accentTint,
    borderRadius: shape.radius.xl,
    padding: spacing.lg,
  },

  // Buttons
  button: {
    primary: {
      backgroundColor: colors.primary,
      borderRadius: shape.radius.lg,
      paddingVertical: 14,
      paddingHorizontal: 24,
    },
    secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.primary,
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

  // Inputs
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.md,
    paddingHorizontal: 16,
    fontSize: typography.bodyLarge.fontSize,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },

  // Tab bar
  tabBar: {
    height: 54,  // Base, + safe area bottom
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

// ============================================
// EXPORT ALL TOKENS
// ============================================

export const tokens = {
  colors,
  spacing,
  typography,
  grid,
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