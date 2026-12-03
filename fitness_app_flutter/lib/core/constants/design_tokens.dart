/// Departure Board — design tokens shared with the React Native app.
///
/// Dark-only, high-contrast palette built for outdoor/gym use:
///   canvas      #080B0F  near-black ground
///   surface     #111720  raised panel
///   ink         #F2F6F7  off-white text
///   primary     #B8F24C  signal lime (actions, selection)
/// Status colors: done green, rest blue, upcoming amber, missed red.
///
/// Token names are preserved from the previous light system so every
/// existing widget keeps compiling; only their VALUES changed.
library;

import 'package:flutter/material.dart';

// ---------------------------------------------------------------------------
// COLORS
// ---------------------------------------------------------------------------
class AppColors {
  const AppColors._();

  // Ground & surface
  static const Color canvas = Color(0xFF080B0F);
  static const Color surface = Color(0xFF111720);
  static const Color surfaceElevated = Color(0xFF161F2B);
  static const Color surfaceMuted = Color(0xFF18212C);
  static const Color surfaceSubtle = Color(0xFF10161E);
  static const Color trackEmpty = Color(0xFF22303E);
  static const Color border = Color(0xFF2A3948);
  static const Color gridLine = Color(0xFF22303E);

  // Text
  static const Color textPrimary = Color(0xFFF2F6F7);
  static const Color textSecondary = Color(0xFFC2D0D8);
  static const Color textMuted = Color(0xFFA9BAC4);
  static const Color textFaint = Color(0xFF8195A3);
  static const Color textOnDark = Color(0xFF080B0F);
  static const Color primary = Color(0xFFB8F24C);
  static const Color primaryTint = Color(0xFF18240F);

  // Semantic accents / statuses
  static const Color workoutDone = Color(0xFF57E08A);
  static const Color workoutTint = Color(0xFF10261A);
  static const Color restDay = Color(0xFF6BA8FF);
  static const Color restDayTint = Color(0xFF0E1C33);
  static const Color destructive = Color(0xFFFF6B5E);
  static const Color destructiveSoft = Color(0xFFFF8A7F);

  // Macro palette (labeled everywhere; high contrast on dark)
  static const Color calories = Color(0xFFFFB020);
  static const Color protein = Color(0xFFB8F24C);
  static const Color carbs = Color(0xFF57E08A);
  static const Color fat = Color(0xFFFF8A65);

  // Streak / upcoming (warm amber)
  static const Color amber = Color(0xFFFFB020);
  static const Color amberTint = Color(0xFF241A0A);
  static const Color amberBorder = Color(0xFF7A5410);
  static const Color amberSurface = Color(0xFF1E1609);
  static const Color flameTint = Color(0xFF241A0A);

  // Overlays
  static const Color scrim = Color(0xB3080B0F);
}

// ---------------------------------------------------------------------------
// SPACING / RADII
// ---------------------------------------------------------------------------
class AppSpacing {
  const AppSpacing._();

  static const double xs = 4;
  static const double sm = 8;
  static const double md = 16;
  static const double lg = 24;
  static const double xl = 32;
  static const double xxl = 48;
}

class AppRadius {
  const AppRadius._();

  static const double sm = 4;
  static const double md = 6;
  static const double lg = 8;
  static const double xl = 10;
  static const double card = 12;
  static const double pill = 999;
}

class AppLayout {
  const AppLayout._();

  static const double compactMax = 767;
  static const double desktopBreakpoint = 1024;
  static const double railWidth = 248;
  static const double maxContentWidth = 1280;
  static const double pageGutterCompact = 16;
  static const double pageGutterMedium = 24;
  static const double pageGutterDesktop = 32;
}

// ---------------------------------------------------------------------------
// TEXT STYLES
// ---------------------------------------------------------------------------
class AppText {
  const AppText._();

  static const TextStyle pageTitle = TextStyle(
    fontSize: 30,
    fontWeight: FontWeight.w700,
    color: AppColors.textPrimary,
    letterSpacing: -0.6,
  );

  static const TextStyle railBrand = TextStyle(
    fontSize: 20,
    fontWeight: FontWeight.w700,
    color: AppColors.textPrimary,
    letterSpacing: 2,
  );

  static const TextStyle sectionTitle = TextStyle(
    fontSize: 17,
    fontWeight: FontWeight.w700,
    color: AppColors.textPrimary,
    letterSpacing: -0.1,
  );

  static const TextStyle cardTitle = TextStyle(
    fontSize: 17,
    fontWeight: FontWeight.w700,
    color: AppColors.textPrimary,
    letterSpacing: -0.1,
  );

  static const TextStyle body = TextStyle(
    fontSize: 15,
    fontWeight: FontWeight.w400,
    color: AppColors.textPrimary,
    height: 1.4,
  );

  static const TextStyle bodySmall = TextStyle(
    fontSize: 13,
    fontWeight: FontWeight.w400,
    color: AppColors.textSecondary,
    height: 1.35,
  );

  static const TextStyle label = TextStyle(
    fontSize: 11,
    fontWeight: FontWeight.w700,
    color: AppColors.textSecondary,
    letterSpacing: 1.1,
  );

  static const TextStyle labelUppercase = TextStyle(
    fontSize: 11,
    fontWeight: FontWeight.w700,
    color: AppColors.textSecondary,
    letterSpacing: 1.1,
  );

  static const TextStyle caption = TextStyle(
    fontSize: 12,
    fontWeight: FontWeight.w500,
    color: AppColors.textMuted,
  );

  static const TextStyle micro = TextStyle(
    fontSize: 10,
    fontWeight: FontWeight.w700,
    color: AppColors.textMuted,
    letterSpacing: 0.8,
  );

  static const TextStyle tabular = TextStyle(
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
  );

  /// Big metric value (streak counters, stepper values).
  static const TextStyle metric = TextStyle(
    fontSize: 28,
    fontWeight: FontWeight.w800,
    color: AppColors.textPrimary,
    fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
    letterSpacing: -0.8,
  );
}

// ---------------------------------------------------------------------------
// DECORATION HELPERS
// ---------------------------------------------------------------------------
class AppDecor {
  const AppDecor._();

  /// Raised panel: dark surface, hairline border, soft offset shadow.
  static BoxDecoration card({Color? color, double radius = AppRadius.card}) =>
      BoxDecoration(
        color: color ?? AppColors.surface,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: AppColors.border),
        boxShadow: <BoxShadow>[
          BoxShadow(
            color: const Color(0xFF000000).withValues(alpha: 0.24),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      );

  /// Flat surface without shadow (used inside sheets).
  static BoxDecoration flat({Color? color, double radius = AppRadius.lg}) =>
      BoxDecoration(
        color: color ?? AppColors.surfaceElevated,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: AppColors.border),
      );
}

/// Material theme wired to the Departure Board tokens.
class AppTheme {
  const AppTheme._();

  /// Compatibility alias for existing tests. The app is dark-only.
  @Deprecated('Use dark() instead — this app no longer ships a light theme.')
  static ThemeData light() => dark();

  static ThemeData dark() {
    const ColorScheme scheme = ColorScheme.dark(
      primary: AppColors.primary,
      onPrimary: AppColors.textOnDark,
      secondary: AppColors.amber,
      onSecondary: AppColors.textOnDark,
      surface: AppColors.surface,
      onSurface: AppColors.textPrimary,
      surfaceContainerHighest: AppColors.surfaceElevated,
      outline: AppColors.border,
      error: AppColors.destructive,
      onError: AppColors.textOnDark,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.canvas,
      canvasColor: AppColors.canvas,
      splashColor: AppColors.surfaceMuted,
      highlightColor: Colors.transparent,
      dividerColor: AppColors.border,
      textSelectionTheme: const TextSelectionThemeData(
        cursorColor: AppColors.primary,
        selectionColor: AppColors.primaryTint,
        selectionHandleColor: AppColors.primary,
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: AppColors.surfaceElevated,
        surfaceTintColor: Colors.transparent,
        modalBackgroundColor: AppColors.surfaceElevated,
      ),
      dialogTheme: const DialogThemeData(
        backgroundColor: AppColors.surfaceElevated,
        surfaceTintColor: Colors.transparent,
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: AppColors.surface,
        selectedItemColor: AppColors.primary,
        unselectedItemColor: AppColors.textSecondary,
      ),
      navigationRailTheme: const NavigationRailThemeData(
        backgroundColor: AppColors.surface,
        selectedIconTheme: IconThemeData(color: AppColors.primary, size: 22),
        unselectedIconTheme:
            IconThemeData(color: AppColors.textSecondary, size: 22),
        selectedLabelTextStyle: TextStyle(
          color: AppColors.textPrimary,
          fontWeight: FontWeight.w700,
          fontSize: 13,
        ),
        unselectedLabelTextStyle: TextStyle(
          color: AppColors.textSecondary,
          fontSize: 13,
        ),
        indicatorColor: AppColors.primaryTint,
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.surfaceElevated,
        hintStyle: const TextStyle(color: AppColors.textFaint, fontSize: 16),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 14,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppRadius.lg),
          borderSide: const BorderSide(color: AppColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppRadius.lg),
          borderSide: const BorderSide(color: AppColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(AppRadius.lg),
          borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
        ),
      ),
    );
  }
}
