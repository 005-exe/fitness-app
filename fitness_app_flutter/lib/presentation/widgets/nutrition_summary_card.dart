/// "Today's Nutrition" card: full-width calories bar plus a three-column
/// macro breakdown, mirroring the dashboard nutrition summary.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/format_utils.dart';
import 'app_card.dart';
import 'controls.dart';

class NutritionSummaryCard extends StatelessWidget {
  const NutritionSummaryCard({
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
    required this.goalCalories,
    required this.goalProtein,
    required this.goalCarbs,
    required this.goalFat,
    required this.onEditGoals,
    super.key,
  });

  final double calories;
  final double protein;
  final double carbs;
  final double fat;
  final double goalCalories;
  final double goalProtein;
  final double goalCarbs;
  final double goalFat;
  final VoidCallback onEditGoals;

  @override
  Widget build(BuildContext context) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              const Expanded(
                child: Text("Today's nutrition", style: AppText.sectionTitle),
              ),
              SizedBox(
                width: 48,
                height: 48,
                child: IconButton(
                  onPressed: onEditGoals,
                  tooltip: 'Edit daily nutrition goals',
                  icon: const Icon(
                    Icons.tune,
                    size: 21,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Row(
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: <Widget>[
                    const Expanded(
                      child: Text(
                        'Calories',
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ),
                    Text.rich(
                      TextSpan(
                        children: <InlineSpan>[
                          TextSpan(
                            text: fmtNum(calories),
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: AppColors.calories,
                            ),
                          ),
                          const TextSpan(
                            text: ' / ',
                            style: TextStyle(
                              fontSize: 15,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          TextSpan(
                            text: fmtNum(goalCalories),
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w500,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const TextSpan(
                            text: ' kcal',
                            style: TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                ProgressBar(
                  value: _ratio(calories, goalCalories),
                  color: AppColors.calories,
                ),
                const SizedBox(height: 14),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    _MacroColumn(
                      label: 'Protein',
                      value: protein,
                      goal: goalProtein,
                      color: AppColors.protein,
                    ),
                    _MacroColumn(
                      label: 'Carbs',
                      value: carbs,
                      goal: goalCarbs,
                      color: AppColors.carbs,
                    ),
                    _MacroColumn(
                      label: 'Fat',
                      value: fat,
                      goal: goalFat,
                      color: AppColors.fat,
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      );

  static double _ratio(double value, double goal) {
    if (goal <= 0) return 0;
    return (value / goal).clamp(0.0, 1.0);
  }
}

class _MacroColumn extends StatelessWidget {
  const _MacroColumn({
    required this.label,
    required this.value,
    required this.goal,
    required this.color,
  });

  final String label;
  final double value;
  final double goal;
  final Color color;

  @override
  Widget build(BuildContext context) => Expanded(
        child: Column(
          children: <Widget>[
            Text(
              label.toUpperCase(),
              style: AppText.labelUppercase.copyWith(color: color),
            ),
            const SizedBox(height: 6),
            ProgressBar(
              value: NutritionSummaryCard._ratio(value, goal),
              color: color,
            ),
            const SizedBox(height: 6),
            Text(
              '${fmtNum(value)} / ${fmtNum(goal)}g',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: color,
              ),
            ),
          ],
        ),
      );
}
