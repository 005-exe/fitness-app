/// Design tokens ported 1:1 from React Native `mobile/src/design/tokens.ts`.
/// This is the single source of truth for all visual values in the Flutter app.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';

/// ===========================================================================
/// COLOR PALETTE (exact hex values from RN tokens.ts)
/// ===========================================================================

class AppColors {
  // --- Primitive palette (exact hex from tokens.ts) ---
  static const Color ground = Color(0xFFF6F6F3);        // Warm Stone Canvas
  static const Color surface = Color(0xFFFFFFFF);       // Card Surface
  static const Color surfaceElevated = Color(0xFFFFFFFF); // Modal/sheet
  static const Color gridLine = Color(0xFFE5E5DF);      // Visible grid hairline
  static const Color border = Color(0xFFE5E5DF);        // Card borders

  // Primary — Forest Green
  static const Color primary = Color(0xFF2D5A3D);       // Forest Green
  static const Color primaryLight = Color(0xFF4A7C59);  // Sage
  static const Color primaryHover = Color(0xFF4A7C59);  // Sage (alias for primaryLight)
  static const Color primaryTint = Color(0xFFEBF2ED);   // Soft Sage Tint
  static const Color primaryCompleted = Color(0xFF2E7D4F); // Completed Green

  // Accent — Terracotta
  static const Color accent = Color(0xFFC87D32);        // Warm Terracotta
  static const Color accentTint = Color(0xFFFFF7ED);    // Flame tint

  // State
  static const Color restDay = Color(0xFF3B82F6);       // Rest day blue
  static const Color restDayTint = Color(0xFFEFF6FF);   // Rest day tint
  static const Color destructive = Color(0xFFC44536);   // Destructive red
  static const Color destructiveTint = Color(0xFFFEF2F2);

  // Text
  static const Color textPrimary = Color(0xFF1C1F1D);   // Primary Text
  static const Color textSecondary = Color(0xFF5C635E); // Muted Text
  static const Color textInverse = Color(0xFFFFFFFF);   // On primary/accent
  static const Color textOnRest = Color(0xFFFFFFFF);    // On rest day blue

  // Stone scale (for backwards compatibility with existing code)
  static const Color stone50 = Color(0xFFFAFAF9);
  static const Color stone100 = Color(0xFFF5F5F4);
  static const Color stone200 = Color(0xFFE7E5E4);
  static const Color stone300 = Color(0xFFD6D3D1);
  static const Color stone400 = Color(0xFFA8A29E);
  static const Color stone500 = Color(0xFF78716C);
  static const Color stone600 = Color(0xFF57534E);
  static const Color stone700 = Color(0xFF44403C);
  static const Color stone800 = Color(0xFF292524);
  static const Color stone900 = Color(0xFF1C1917);
  static const Color stone950 = Color(0xFF0C0A09);

  // Legacy aliases (for migration)
  static const Color canvas = Color(0xFFF6F6F3);
  static const Color cardSurface = Color(0xFFFFFFFF);
  static const Color cardBorder = Color(0xFFE5E5DF);
  static const Color forestGreen = Color(0xFF2D5A3D);
  static const Color sage = Color(0xFF4A7C59);
  static const Color softSageTint = Color(0xFFEBF2ED);
  static const Color warmStone = Color(0xFFF6F6F3);
  static const Color terracotta = Color(0xFFC87D32);
  static const Color completedGreen = Color(0xFF2E7D4F);
  static const Color restBlue = Color(0xFF3B82F6);
  static const Color destructiveRed = Color(0xFFC44536);
  static const Color textPrimaryLegacy = Color(0xFF1C1F1D);
  static const Color textMuted = Color(0xFF5C635E);

  // Dark mode primitives
  static const Color groundDark = Color(0xFF1C1F1D);
  static const Color surfaceDark = Color(0xFF2A2D2B);
  static const Color surfaceElevatedDark = Color(0xFF2A2D2B);
  static const Color gridLineDark = Color(0xFF3A3D3B);
  static const Color borderDark = Color(0xFF3A3D3B);
  static const Color primaryDark = Color(0xFF4A7C59);
  static const Color primaryLightDark = Color(0xFF5AB36D);
  static const Color primaryTintDark = Color(0xFF1A2E23);
  static const Color accentDark = Color(0xFFD98F4A);
  static const Color accentTintDark = Color(0xFF2E1E10);
  static const Color restDayDark = Color(0xFF60A5FA);
  static const Color restDayTintDark = Color(0xFF1E2A3A);
  static const Color textPrimaryDark = Color(0xFFF6F6F3);
  static const Color textSecondaryDark = Color(0xFF9A9F98);
  static const Color textMutedDark = Color(0xFF7A7F78);

  // --- Semantic colors (exact mappings from tokens.ts) ---
  // Light
  static const Color primaryResolvedLight = primary;
  static const Color surfaceResolvedLight = surface;
  static const Color surfaceElevatedResolvedLight = surfaceElevated;
  static const Color borderResolvedLight = border;
  static const Color gridLineResolvedLight = gridLine;
  static const Color textPrimaryResolvedLight = textPrimary;
  static const Color textSecondaryResolvedLight = textSecondary;
  static const Color textMutedResolvedLight = textSecondary;
  static const Color canvasResolvedLight = canvas;

  // Dark
  static const Color primaryResolvedDark = primaryDark;
  static const Color surfaceResolvedDark = surfaceDark;
  static const Color surfaceElevatedResolvedDark = surfaceElevatedDark;
  static const Color borderResolvedDark = borderDark;
  static const Color gridLineResolvedDark = gridLineDark;
  static const Color textPrimaryResolvedDark = textPrimaryDark;
  static const Color textSecondaryResolvedDark = textSecondaryDark;
  static const Color textMutedResolvedDark = textMutedDark;
  static const Color canvasResolvedDark = groundDark;

  // --- Helpers for light/dark resolution ---
  static Color resolve(Color light, Color dark, BuildContext context) {
    return Theme.of(context).brightness == Brightness.dark ? dark : light;
  }

  static Color primaryResolved(BuildContext context) => resolve(primaryResolvedLight, primaryResolvedDark, context);
  static Color surfaceResolved(BuildContext context) => resolve(surfaceResolvedLight, surfaceResolvedDark, context);
  static Color surfaceElevatedResolved(BuildContext context) => resolve(surfaceElevatedResolvedLight, surfaceElevatedResolvedDark, context);
  static Color borderResolved(BuildContext context) => resolve(borderResolvedLight, borderResolvedDark, context);
  static Color gridLineResolved(BuildContext context) => resolve(gridLineResolvedLight, gridLineResolvedDark, context);
  static Color textPrimaryResolved(BuildContext context) => resolve(textPrimaryResolvedLight, textPrimaryResolvedDark, context);
  static Color textSecondaryResolved(BuildContext context) => resolve(textSecondaryResolvedLight, textSecondaryResolvedDark, context);
  static Color textMutedResolved(BuildContext context) => resolve(textMutedResolvedLight, textMutedResolvedDark, context);
  static Color canvasResolved(BuildContext context) => resolve(canvasResolvedLight, canvasResolvedDark, context);

  // --- Component-specific semantic colors ---
  static const Color streakOrange = Color(0xFFF97316);
  static const Color streakAmber = Color(0xFFF59E0B);
  static const Color workoutGreen = Color(0xFF2E7D4F);
  static const Color caloriesRed = Color(0xFFEF4444);
  static const Color proteinBlue = Color(0xFF3B82F6);
  static const Color carbsGreen = Color(0xFF22C55E);
  static const Color fatAmber = Color(0xFFF59E0B);

  // Macro progress bar colors (matching MacroProgressGrid.tsx)
  static const Color caloriesColor = Color(0xFFC87D32);   // Terracotta
  static const Color proteinColor = Color(0xFF3B82F6);    // Blue
  static const Color carbsColor = Color(0xFF22C55E);      // Green
  static const Color fatColor = Color(0xFFF59E0B);        // Amber

  // Error color
  static const Color error = Color(0xFFC44536);
  static const Color errorLight = Color(0xFFFEF2F2);
}

/// ===========================================================================
/// SPACING SYSTEM (16dp base unit, matches RN tokens.ts exactly)
/// ===========================================================================

class AppSpacing {
  static const double base = 16.0;
  static const double xs = 4.0;      // 0.25 unit
  static const double sm = 8.0;      // 0.5 unit
  static const double md = 16.0;     // 1 unit
  static const double lg = 24.0;     // 1.5 units
  static const double xl = 32.0;     // 2 units
  static const double xxl = 48.0;    // 3 units
  static const double gutter = 16.0; // Grid gutter = 1 unit

  // Semantic spacing aliases
  static const double space0 = 0.0;
  static const double space1 = 4.0;
  static const double space2 = 8.0;
  static const double space3 = 12.0;
  static const double space4 = 16.0;
  static const double space5 = 20.0;
  static const double space6 = 24.0;
  static const double space8 = 32.0;
  static const double space10 = 40.0;
  static const double space12 = 48.0;
  static const double space16 = 64.0;
  static const double space20 = 80.0;
  static const double space24 = 96.0;

  // Layout-specific
  static const double screenPadding = space4;       // 16
  static const double sectionGap = space6;          // 24
  static const double cardPadding = space4;         // 16
  static const double cardGap = space4;             // 16
  static const double inlineGap = space2;           // 8
  static const double inlineGapLg = space3;         // 12
  static const double componentGap = space4;        // 16
}

/// ===========================================================================
/// TYPOGRAPHY SYSTEM (matches RN tokens.ts exactly)
/// Font: 'SpaceMono' (monospace) for display/tabular figures.
/// System font for UI text.
/// ===========================================================================

class AppTypography {
  // Font families
  static const String mono = 'SpaceMono';
  static const String ui = '.SF Pro Text'; // iOS system; falls back to Roboto on Android

  // --- Display styles (monospace, tabular figures) ---
  static const TextStyle displayLarge = TextStyle(
    fontFamily: mono,
    fontSize: 56,
    height: 64 / 56,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  static const TextStyle displayMedium = TextStyle(
    fontFamily: mono,
    fontSize: 40,
    height: 48 / 40,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  static const TextStyle displaySmall = TextStyle(
    fontFamily: mono,
    fontSize: 32,
    height: 40 / 32,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // --- Headline styles ---
  static const TextStyle headlineLarge = TextStyle(
    fontFamily: ui,
    fontSize: 32,
    height: 40 / 32,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
  );

  static const TextStyle headlineMedium = TextStyle(
    fontFamily: ui,
    fontSize: 28,
    height: 36 / 28,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
  );

  static const TextStyle headlineSmall = TextStyle(
    fontFamily: ui,
    fontSize: 24,
    height: 32 / 24,
    fontWeight: FontWeight.w600,
    letterSpacing: 0,
  );

  // --- Title styles ---
  static const TextStyle titleLarge = TextStyle(
    fontFamily: ui,
    fontSize: 22,
    height: 28 / 22,
    fontWeight: FontWeight.w600,
    letterSpacing: 0,
  );

  static const TextStyle titleMedium = TextStyle(
    fontFamily: ui,
    fontSize: 18,
    height: 24 / 18,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.15,
  );

  static const TextStyle titleSmall = TextStyle(
    fontFamily: ui,
    fontSize: 16,
    height: 24 / 16,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.1,
  );

  // --- Body styles ---
  static const TextStyle bodyLarge = TextStyle(
    fontFamily: ui,
    fontSize: 16,
    height: 24 / 16,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.5,
  );

  static const TextStyle bodyMedium = TextStyle(
    fontFamily: ui,
    fontSize: 14,
    height: 20 / 14,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.25,
  );

  static const TextStyle bodySmall = TextStyle(
    fontFamily: ui,
    fontSize: 12,
    height: 16 / 12,
    fontWeight: FontWeight.w400,
    letterSpacing: 0.4,
  );

  // --- Label styles ---
  static const TextStyle labelLarge = TextStyle(
    fontFamily: ui,
    fontSize: 14,
    height: 20 / 14,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.1,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  static const TextStyle labelMedium = TextStyle(
    fontFamily: ui,
    fontSize: 12,
    height: 16 / 12,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.5,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  static const TextStyle labelSmall = TextStyle(
    fontFamily: ui,
    fontSize: 10,
    height: 14 / 10,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.5,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // --- Grid-specific typography ---
  // Grid day label: 11px monospace uppercase (matches RN gridDayLabel)
  static const TextStyle gridDayLabel = TextStyle(
    fontFamily: mono,
    fontSize: 11,
    height: 14 / 11,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // Split-flap digit (monospace, tabular, 56px for StreakHero)
  static const TextStyle splitFlapDigit = TextStyle(
    fontFamily: mono,
    fontSize: 56,
    height: 1.0,
    fontWeight: FontWeight.w700,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // Stat value (monospace, tabular, 40px)
  static const TextStyle statValue = TextStyle(
    fontFamily: mono,
    fontSize: 40,
    height: 1.0,
    fontWeight: FontWeight.w700,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // Macro label (uppercase, monospace, 11px)
  static const TextStyle macroLabel = TextStyle(
    fontFamily: mono,
    fontSize: 11,
    height: 14 / 11,
    fontWeight: FontWeight.w700,
    letterSpacing: 0.1 * 11,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // Macro value (monospace, tabular, 24px)
  static const TextStyle macroValue = TextStyle(
    fontFamily: mono,
    fontSize: 24,
    height: 1.0,
    fontWeight: FontWeight.w700,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  // Macro unit (monospace, 11px)
  static const TextStyle macroUnit = TextStyle(
    fontFamily: mono,
    fontSize: 11,
    height: 14 / 11,
    fontWeight: FontWeight.w400,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );
}

/// ===========================================================================
/// GRID SYSTEM (Crouwel Construction Grid, matches RN tokens.ts exactly)
/// 12-column grid, 16dp base unit, 16dp gutters.
/// ===========================================================================

class AppGrid {
  static const int columns = 12;
  static const double gutter = 16.0;
  static const double margin = 16.0;
  static const double rowGap = 16.0;

  // Column spans for common patterns
  static const int spanFull = 12;
  static const int spanHalf = 6;
  static const int spanThird = 4;
  static const int spanQuarter = 3;
  static const int spanTraining = 3; // Training days = 3 cols
  static const int spanRest = 1;     // Rest days = 1 col

  // Helper: column width for a given container width
  static double columnWidth(double containerWidth) {
    return (containerWidth - gutter * (columns - 1) - margin * 2) / columns;
  }

  static double span(double containerWidth, int colSpan) {
    final double colW = columnWidth(containerWidth);
    return colW * colSpan + gutter * (colSpan - 1);
  }
}

/// ===========================================================================
/// SHAPE SYSTEM (matches RN tokens.ts exactly)
/// Border radius scale, elevation levels.
/// ===========================================================================

class AppShape {
  // Border radius
  static const double radiusNone = 0;
  static const double radius1 = 4;
  static const double radius2 = 8;
  static const double radius3 = 12;
  static const double radius4 = 16;
  static const double radius5 = 20;
  static const double pill = 9999;
  static const double badge = 10;
  static const double card = 16;
  static const double button = 12;
  static const double input = 12;
  static const double modal = 20;
  static const double fab = 16;

  // Semantic aliases matching RN
  static const double radiusSm = radius1;
  static const double radiusMd = radius2;
  static const double radiusLg = radius3;
  static const double radiusXl = radius4;
  static const double radiusXxl = radius5;

  // Elevation (shadow depth) - RN uses shadowOpacity/offset/radius
  static const List<BoxShadow> elevation0 = <BoxShadow>[];
  static const List<BoxShadow> elevation1 = <BoxShadow>[
    BoxShadow(
      color: Color(0x0D0F172A), // #0F172A at 5% opacity
      blurRadius: 2,
      offset: Offset(0, 1),
    ),
  ];
  static const List<BoxShadow> elevation2 = <BoxShadow>[
    BoxShadow(
      color: Color(0x0D0F172A),
      blurRadius: 8,
      offset: Offset(0, 2),
    ),
  ];
  static const List<BoxShadow> elevation3 = <BoxShadow>[
    BoxShadow(
      color: Color(0x140F172A), // #0F172A at 8% opacity
      blurRadius: 16,
      offset: Offset(0, 4),
    ),
  ];

  // Semantic elevation
  static const List<BoxShadow> cardElevation = elevation1;
  static const List<BoxShadow> modalElevation = elevation3;
  static const List<BoxShadow> fabElevation = elevation2;
  static const List<BoxShadow> dropdownElevation = elevation2;
}

/// ===========================================================================
/// MOTION SYSTEM (matches RN tokens.ts exactly)
/// Durations and easing curves.
/// ===========================================================================

class AppMotion {
  // Durations (ms)
  static const int durationShort = 150;
  static const int durationMedium = 250;
  static const int durationLong = 350;
  static const int durationSplitFlap = 120;

  // Easing curves (matching RN cubic-bezier values)
  static const Curve easeStandard = Cubic(0.2, 0, 0, 1);
  static const Curve easeEmphasized = Cubic(0.2, 0, 0, 1);
  static const Curve easeDecelerated = Cubic(0, 0, 0.2, 1);

  // Semantic aliases
  static const int short = durationShort;
  static const int medium = durationMedium;
  static const int long = durationLong;
  static const int splitFlap = durationSplitFlap;
  static const Curve standard = easeStandard;
  static const Curve emphasized = easeEmphasized;
  static const Curve decelerated = easeDecelerated;
}

/// ===========================================================================
/// TOUCH TARGETS (matches RN tokens.ts exactly)
/// Minimum 48×48dp.
/// ===========================================================================

class AppTouchTarget {
  static const double minSize = 48.0;
  static const double minSpacing = 8.0;
}

/// ===========================================================================
/// COMPONENT TOKENS (matches RN tokens.ts exactly)
/// Pre-composed for common patterns.
/// ===========================================================================

class AppComponentTokens {
  // --- Card ---
  static const Color cardBackgroundColor = AppColors.surface;
  static const double cardBorderWidth = 1.0;
  static const Color cardBorderColor = AppColors.border;
  static const double cardBorderRadius = AppShape.card;
  static const double cardPadding = 16.0;

  // --- Grid cell ---
  static const double gridCellBorderWidth = 1.0;
  static const Color gridCellBorderColor = AppColors.gridLine;
  static const double gridCellBorderRadius = AppShape.radiusMd;

  // --- Training day cell (3-col span, green) ---
  static const Color trainingCellBackgroundColor = AppColors.primary;
  static const double trainingCellBorderWidth = 1.0;
  static const Color trainingCellBorderColor = AppColors.primary;
  static const double trainingCellBorderRadius = AppShape.radiusMd;

  // --- Rest day cell (1-col span, neutral + terracotta dot) ---
  static const Color restCellBackgroundColor = AppColors.ground;
  static const double restCellBorderWidth = 1.0;
  static const Color restCellBorderColor = AppColors.gridLine;
  static const double restCellBorderRadius = AppShape.radiusMd;

  // --- Active/completed cell ---
  static const Color activeCellBackgroundColor = AppColors.primaryTint;
  static const double activeCellBorderWidth = 2.0;
  static const Color activeCellBorderColor = AppColors.primary;
  static const double activeCellBorderRadius = AppShape.radiusMd;

  // --- Streak hero ---
  static const Color streakHeroBackgroundColor = AppColors.accentTint;
  static const double streakHeroBorderRadius = AppShape.radiusXl;
  static const double streakHeroPadding = 24.0; // spacing.lg

  // --- Buttons ---
  static const Color buttonPrimaryBackgroundColor = AppColors.primary;
  static const double buttonPrimaryBorderRadius = AppShape.radiusLg;
  static const double buttonPrimaryPaddingVertical = 14.0;
  static const double buttonPrimaryPaddingHorizontal = 24.0;

  static const Color buttonSecondaryBackgroundColor = AppColors.surface;
  static const double buttonSecondaryBorderWidth = 1.0;
  static const Color buttonSecondaryBorderColor = AppColors.primary;
  static const double buttonSecondaryBorderRadius = AppShape.radiusLg;
  static const double buttonSecondaryPaddingVertical = 12.0;
  static const double buttonSecondaryPaddingHorizontal = 20.0;

  static const Color buttonDestructiveBackgroundColor = AppColors.destructive;
  static const double buttonDestructiveBorderRadius = AppShape.radiusLg;
  static const double buttonDestructivePaddingVertical = 14.0;
  static const double buttonDestructivePaddingHorizontal = 24.0;

  static const Color buttonLogWorkoutBackgroundColor = AppColors.primaryCompleted;
  static const double buttonLogWorkoutBorderRadius = AppShape.badge;
  static const double buttonLogWorkoutPaddingVertical = 14.0;
  static const double buttonLogWorkoutPaddingHorizontal = 24.0;

  // --- Inputs ---
  static const double inputHeight = 48.0;
  static const double inputBorderWidth = 1.0;
  static const Color inputBorderColor = AppColors.border;
  static const double inputBorderRadius = AppShape.radiusMd;
  static const double inputPaddingHorizontal = 16.0;
  static const double inputFontSize = 16.0; // bodyLarge
  static const Color inputColor = AppColors.textPrimary;
  static const Color inputBackgroundColor = AppColors.surface;

  // --- Tab bar ---
  static const double tabBarHeight = 54.0;
  static const Color tabBarBackgroundColor = AppColors.surface;
  static const double tabBarBorderTopWidth = 1.0;
  static const Color tabBarBorderTopColor = AppColors.border;
  static const Color tabBarIndicatorBackgroundColor = AppColors.primaryTint;
  static const double tabBarIndicatorHeight = 40.0;
  static const double tabBarIndicatorBorderRadius = AppShape.pill;

  // --- StreakHero specific ---
  static const double streakHeroHeight = 280.0;
  static const double streakHeroAccentPlaneTopOffset = -40.0;
  static const double streakHeroAccentPlaneHeight = 120.0;
  static const double streakHeroDigitGap = 8.0;

  // --- MacroProgressGrid ---
  static const double macroGridHeight = 140.0;
  static const double macroBarGap = 16.0;
  static const double macroValueGap = 4.0;
  static const double macroLabelGap = 8.0;

  // --- GridSubstrate ---
  static const double gridLineWidth = 0.5;
  static const double gridMajorLineWidth = 1.0;
  static const double gridCellSize = 56.0;

  // --- Navigation / Tab Bar ---
  static const double tabBarIconSize = 24.0;
  static const double tabBarLabelSize = 10.0;

  // --- Cards ---
  static const double cardBorderWidthValue = 1.0;
  static const double cardPaddingValue = 16.0;

  // --- Buttons ---
  static const double buttonHeight = 48.0;
  static const double buttonHeightSm = 40.0;
  static const double buttonPaddingHorizontal = 24.0;
  static const double buttonPaddingHorizontalSm = 16.0;

  // --- Inputs ---
  static const double inputHeightValue = 48.0;
  static const double inputPaddingHorizontalValue = 16.0;
  static const double inputPaddingVerticalValue = 14.0;

  // --- Progress indicators ---
  static const double progressTrackHeight = 8.0;
  static const double progressTrackHeightSm = 6.0;
  static const double progressTrackHeightXs = 4.0;
  static const double ringStrokeWidth = 8.0;
  static const double ringSize = 48.0;
  static const double ringSizeSm = 40.0;
  static const double ringSizeLg = 64.0;
}

/// ===========================================================================
/// THEME DATA FACTORY
/// Builds a complete ThemeData from the tokens above.
/// ===========================================================================

class AppThemeData {
  static ThemeData light() => _buildTheme(Brightness.light);
  static ThemeData dark() => _buildTheme(Brightness.dark);

  static ThemeData _buildTheme(Brightness brightness) {
    final bool isDark = brightness == Brightness.dark;

    final ColorScheme colorScheme = isDark
        ? const ColorScheme.dark(
            primary: AppColors.primaryDark,      // #4A7C59
            secondary: AppColors.accentDark,     // #D98F4A
            tertiary: AppColors.restDayDark,     // #60A5FA
            error: Color(0xFFF87171),            // red400
            surface: AppColors.surfaceDark,      // #2A2D2B
            onSurface: AppColors.textPrimaryDark, // #F6F6F3
            outline: AppColors.borderDark,       // #3A3D3B
          )
        : const ColorScheme.light(
            primary: AppColors.primary,          // #2D5A3D
            secondary: AppColors.accent,         // #C87D32
            tertiary: AppColors.restDay,         // #3B82F6
            error: AppColors.destructive,        // #C44536
            surface: AppColors.surface,          // #FFFFFF
            onSurface: AppColors.textPrimary,    // #1C1F1D
            outline: AppColors.border,           // #E5E5DF
          );

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: isDark ? AppColors.groundDark : AppColors.ground,
      appBarTheme: AppBarTheme(
        backgroundColor: isDark ? AppColors.surfaceDark : AppColors.surface,
        foregroundColor: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        titleTextStyle: AppTypography.titleLarge.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
      ),
      cardTheme: CardThemeData(
        color: isDark ? AppColors.surfaceElevatedDark : AppColors.surfaceElevated,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppShape.card),
          side: BorderSide(
            color: isDark ? AppColors.borderDark : AppColors.border,
            width: AppComponentTokens.cardBorderWidth,
          ),
        ),
        margin: EdgeInsets.all(AppSpacing.screenPadding),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: isDark ? AppColors.surfaceDark : AppColors.ground,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppShape.radiusMd),
          borderSide: BorderSide.none,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppShape.radiusMd),
          borderSide: BorderSide(
            color: isDark ? AppColors.borderDark : AppColors.border,
          ),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppShape.radiusMd),
          borderSide: BorderSide(
            color: isDark ? AppColors.primaryDark : AppColors.primary,
            width: 2,
          ),
        ),
        contentPadding: EdgeInsets.symmetric(
          horizontal: AppComponentTokens.inputPaddingHorizontalValue,
          vertical: AppComponentTokens.inputPaddingVerticalValue,
        ),
        labelStyle: TextStyle(
          color: isDark ? AppColors.textMutedDark : AppColors.textSecondary,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: isDark ? AppColors.primaryDark : AppColors.primary,
          foregroundColor: isDark ? AppColors.textOnRest : AppColors.textInverse,
          elevation: 0,
          padding: EdgeInsets.symmetric(
            horizontal: AppComponentTokens.buttonPaddingHorizontal,
            vertical: 14,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppShape.radiusLg),
          ),
          textStyle: AppTypography.labelLarge,
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: isDark ? AppColors.primaryDark : AppColors.primary,
          textStyle: AppTypography.labelLarge,
        ),
      ),
      cupertinoOverrideTheme: CupertinoThemeData(
        brightness: brightness,
        primaryColor: isDark ? AppColors.primaryDark : AppColors.primary,
        scaffoldBackgroundColor: isDark ? AppColors.groundDark : AppColors.ground,
        barBackgroundColor: isDark ? AppColors.surfaceDark : AppColors.surface,
        textTheme: CupertinoTextThemeData(
          navTitleTextStyle: TextStyle(
            fontSize: 17,
            fontWeight: FontWeight.w600,
            color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
          ),
          tabLabelTextStyle: TextStyle(
            fontSize: AppComponentTokens.tabBarLabelSize,
            fontWeight: FontWeight.w400,
          ),
        ),
      ),
      // Text theme mapping to our typography scale
      textTheme: TextTheme(
        displayLarge: AppTypography.displayLarge.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        displayMedium: AppTypography.displayMedium.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        displaySmall: AppTypography.displaySmall.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        headlineLarge: AppTypography.headlineLarge.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        headlineMedium: AppTypography.headlineMedium.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        headlineSmall: AppTypography.headlineSmall.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        titleLarge: AppTypography.titleLarge.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        titleMedium: AppTypography.titleMedium.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        titleSmall: AppTypography.titleSmall.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        bodyLarge: AppTypography.bodyLarge.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        bodyMedium: AppTypography.bodyMedium.copyWith(
          color: isDark ? AppColors.textSecondaryDark : AppColors.textSecondary,
        ),
        bodySmall: AppTypography.bodySmall.copyWith(
          color: isDark ? AppColors.textMutedDark : AppColors.textSecondary,
        ),
        labelLarge: AppTypography.labelLarge.copyWith(
          color: isDark ? AppColors.textPrimaryDark : AppColors.textPrimary,
        ),
        labelMedium: AppTypography.labelMedium.copyWith(
          color: isDark ? AppColors.textSecondaryDark : AppColors.textSecondary,
        ),
        labelSmall: AppTypography.labelSmall.copyWith(
          color: isDark ? AppColors.textMutedDark : AppColors.textSecondary,
        ),
      ),
    );
  }
}