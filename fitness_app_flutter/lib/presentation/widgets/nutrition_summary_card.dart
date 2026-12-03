/// Nutrition summary card showing calories and macro progress rings.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/food.dart';
import 'progress_ring.dart';

class NutritionSummaryCard extends StatelessWidget {
  final DailySummary summary;
  final DailyGoals goals;

  const NutritionSummaryCard({
    required this.summary,
    required this.goals,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    final double calorieProgress = goals.calories > 0 ? summary.calories / goals.calories : 0.0;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isDark ? Colors.grey.shade800 : Colors.grey.shade200,
        ),
        boxShadow: <BoxShadow>[
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.3 : 0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          // Header
          Row(
            children: <Widget>[
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: AppColors.caloriesRed.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  CupertinoIcons.flame_fill,
                  color: AppColors.caloriesRed,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    'Nutrition',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                  Text(
                    '${summary.calories} / ${goals.calories} kcal',
                    style: theme.textTheme.headlineMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              const Spacer(),
              // Calorie progress ring
              ProgressRing(
                progress: calorieProgress.clamp(0.0, 1.0),
                color: AppColors.caloriesRed,
                child: Text(
                  '${(calorieProgress * 100).round()}%',
                  style: theme.textTheme.bodySmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 20),

          // Macro progress bars
          Row(
            children: <Widget>[
              // Protein
              Expanded(
                child: _MacroBar(
                  label: 'Protein',
                  current: summary.protein,
                  goal: goals.protein.toDouble(),
                  color: AppColors.proteinBlue,
                  icon: CupertinoIcons.circle_fill,
                ),
              ),
              const SizedBox(width: 12),
              // Carbs
              Expanded(
                child: _MacroBar(
                  label: 'Carbs',
                  current: summary.carbs,
                  goal: goals.carbs.toDouble(),
                  color: AppColors.carbsGreen,
                  icon: CupertinoIcons.circle_fill,
                ),
              ),
              const SizedBox(width: 12),
              // Fat
              Expanded(
                child: _MacroBar(
                  label: 'Fat',
                  current: summary.fat,
                  goal: goals.fat.toDouble(),
                  color: AppColors.fatAmber,
                  icon: CupertinoIcons.circle_fill,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MacroBar extends StatelessWidget {
  final String label;
  final double current;
  final double goal;
  final Color color;
  final IconData icon;

  const _MacroBar({
    required this.label,
    required this.current,
    required this.goal,
    required this.color,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final double progress = goal > 0 ? (current / goal).clamp(0.0, 1.0) : 0.0;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Row(
          children: <Widget>[
            Icon(icon, size: 12, color: color),
            const SizedBox(width: 4),
            Text(
              label,
              style: theme.textTheme.bodySmall?.copyWith(
                fontWeight: FontWeight.w500,
                color: CupertinoColors.inactiveGray,
              ),
            ),
            const Spacer(),
            Text(
              '${current.round()}g',
              style: theme.textTheme.bodySmall?.copyWith(
                fontWeight: FontWeight.w600,
                color: color,
              ),
            ),
          ],
        ),
        const SizedBox(height: 6),
        ClipRRect(
          borderRadius: BorderRadius.circular(3),
          child: LinearProgressIndicator(
            value: progress,
            minHeight: 6,
            backgroundColor: color.withValues(alpha: 0.15),
            valueColor: AlwaysStoppedAnimation<Color>(color),
          ),
        ),
        const SizedBox(height: 2),
        Text(
          '${goal.round()}g goal',
          style: theme.textTheme.bodySmall?.copyWith(
            color: CupertinoColors.inactiveGray,
            fontSize: 10,
          ),
        ),
      ],
    );
  }
}