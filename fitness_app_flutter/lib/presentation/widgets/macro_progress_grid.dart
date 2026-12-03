/// MacroProgressGrid: 4 macro bars using 3-col grid tracks each (12-col total).
/// Ported from React Native `mobile/src/design/MacroProgressGrid.tsx`.
/// Per-macro colors: Calories=Terracotta, Protein=Blue, Carbs=Green, Fat=Amber.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import '../../core/constants/design_tokens.dart';
import '../widgets/grid_substrate.dart' show GridRow, GridColumnQuarter;

class MacroProgressGrid extends StatelessWidget {
  final MacroData calories;
  final MacroData protein;
  final MacroData carbs;
  final MacroData fat;

  const MacroProgressGrid({
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: AppComponentTokens.macroGridHeight,
      child: GridRow(
        verticalGap: AppComponentTokens.macroBarGap,
        children: <Widget>[
          // Calories - 3 cols (quarter)
          GridColumnQuarter(
            child: _MacroBar(
              data: calories,
              color: AppColors.caloriesColor,
            ),
          ),
          // Protein - 3 cols (quarter)
          GridColumnQuarter(
            child: _MacroBar(
              data: protein,
              color: AppColors.proteinColor,
            ),
          ),
          // Carbs - 3 cols (quarter)
          GridColumnQuarter(
            child: _MacroBar(
              data: carbs,
              color: AppColors.carbsColor,
            ),
          ),
          // Fat - 3 cols (quarter)
          GridColumnQuarter(
            child: _MacroBar(
              data: fat,
              color: AppColors.fatColor,
            ),
          ),
        ],
      ),
    );
  }
}

/// Data model for a single macro (matches createMacroData from RN).
class MacroData {
  final String label;
  final int current;
  final int goal;
  final String unit;

  const MacroData({
    required this.label,
    required this.current,
    required this.goal,
    this.unit = 'g',
  });

  double get progress => goal > 0 ? (current / goal).clamp(0.0, 1.0) : 0.0;

  String get displayValue => '$current$unit';
  String get displayGoal => '$goal$unit';
}

/// Individual macro bar with label, value, goal, and progress track.
class _MacroBar extends StatelessWidget {
  final MacroData data;
  final Color color;

  const _MacroBar({
    required this.data,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        // Label row: label + value
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: <Widget>[
            Text(
              data.label.toUpperCase(),
              style: AppTypography.macroLabel.copyWith(
                color: isDark
                    ? AppColors.textMutedDark
                    : AppColors.textSecondary,
              ),
            ),
            Text(
              data.displayValue,
              style: AppTypography.macroValue.copyWith(
                color: isDark
                    ? AppColors.textPrimaryDark
                    : AppColors.textPrimary,
              ),
            ),
          ],
        ),

        SizedBox(height: AppComponentTokens.macroValueGap),

        // Progress track
        ClipRRect(
          borderRadius: BorderRadius.circular(AppComponentTokens.progressTrackHeight / 2),
          child: SizedBox(
            height: AppComponentTokens.progressTrackHeight,
            child: Stack(
              children: <Widget>[
                // Background track
                Container(
                  color: color.withValues(alpha: isDark ? 0.2 : 0.15),
                ),
                // Progress fill
                FractionallySizedBox(
                  widthFactor: data.progress,
                  child: Container(
                    decoration: BoxDecoration(
                      color: color,
                      borderRadius: BorderRadius.circular(
                        AppComponentTokens.progressTrackHeight / 2,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),

        SizedBox(height: AppComponentTokens.macroLabelGap),

        // Goal text
        Text(
          data.displayGoal,
          style: AppTypography.macroUnit.copyWith(
            color: isDark
                ? AppColors.textMutedDark
                : AppColors.textSecondary,
          ),
        ),
      ],
    );
  }
}

/// Factory for creating macro data from daily summary and goals.
/// Matches `createMacroData` from React Native.
class MacroDataFactory {
  static MacroData calories(int current, int goal) => MacroData(
        label: 'Calories',
        current: current,
        goal: goal,
        unit: 'kcal',
      );

  static MacroData protein(int current, int goal) => MacroData(
        label: 'Protein',
        current: current,
        goal: goal,
      );

  static MacroData carbs(int current, int goal) => MacroData(
        label: 'Carbs',
        current: current,
        goal: goal,
      );

  static MacroData fat(int current, int goal) => MacroData(
        label: 'Fat',
        current: current,
        goal: goal,
      );
}