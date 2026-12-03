/// Meal section widget for grouping food logs by meal type.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/food.dart';
import '../providers/food_providers.dart';
import '../providers/api_providers.dart';
import 'food_log_tile.dart';

class MealSection extends ConsumerWidget {
  final MealType mealType;
  final List<FoodLog> logs;
  final VoidCallback onLogFood;
  final VoidCallback onLogRecipe;

  const MealSection({
    required this.mealType,
    required this.logs,
    required this.onLogFood,
    required this.onLogRecipe,
    super.key,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;
    final bool isSelectionMode = ref.watch(foodLogSelectionModeProvider).isNotEmpty;

    // Calculate meal totals
    final int totalCalories = logs.fold(0, (int sum, FoodLog log) => sum + (log.calories ?? 0));
    final double totalProtein = logs.fold(0.0, (double sum, FoodLog log) => sum + (log.protein ?? 0.0));
    final double totalCarbs = logs.fold(0.0, (double sum, FoodLog log) => sum + (log.carbs ?? 0.0));
    final double totalFat = logs.fold(0.0, (double sum, FoodLog log) => sum + (log.fat ?? 0.0));

    if (logs.isEmpty && !isSelectionMode) {
      return const SizedBox.shrink();
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        // Meal header
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 16, 4, 8),
          child: Row(
            children: <Widget>[
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: _getMealColor(mealType).withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  _getMealIcon(mealType),
                  color: _getMealColor(mealType),
                  size: 18,
                ),
              ),
              const SizedBox(width: 10),
              Text(
                mealType.displayName,
                style: theme.textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(width: 8),
              if (logs.isNotEmpty)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: _getMealColor(mealType).withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    '$totalCalories kcal',
                    style: theme.textTheme.bodySmall?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: _getMealColor(mealType),
                    ),
                  ),
                ),
              const Spacer(),
              // Add food button
              if (!isSelectionMode)
                CupertinoButton(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  onPressed: onLogFood,
                  borderRadius: BorderRadius.circular(8),
                  color: _getMealColor(mealType).withValues(alpha: 0.15),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: <Widget>[
                      Icon(
                        CupertinoIcons.plus,
                        size: 14,
                        color: _getMealColor(mealType),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        'Add',
                        style: theme.textTheme.bodySmall?.copyWith(
                          fontWeight: FontWeight.w600,
                          color: _getMealColor(mealType),
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),

        // Food logs
        ...logs.map((FoodLog log) => FoodLogTile(
          log: log,
          isSelected: ref.watch(foodLogSelectionModeProvider).contains(log.id),
          onTap: () => ref.read(foodLogSelectionModeProvider.notifier).toggle(log.id),
          onLongPress: () => ref.read(foodLogSelectionModeProvider.notifier).toggle(log.id),
          onDelete: () => _deleteLog(context, ref, log),
        )),

        // Add food button when empty
        if (logs.isEmpty && !isSelectionMode)
          Container(
            margin: const EdgeInsets.only(top: 8),
            child: CupertinoButton(
              padding: const EdgeInsets.symmetric(vertical: 16),
              onPressed: onLogFood,
              borderRadius: BorderRadius.circular(12),
              color: isDark ? Colors.grey.shade800 : Colors.grey.shade100,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: <Widget>[
                  const Icon(
                    CupertinoIcons.plus,
                    color: CupertinoColors.inactiveGray,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Log ${mealType.displayName}',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                ],
              ),
            ),
          ),

        // Meal macro summary
        if (logs.isNotEmpty)
          Container(
            margin: const EdgeInsets.only(top: 8, bottom: 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: isDark ? Colors.grey.shade900 : Colors.grey.shade50,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: <Widget>[
                _MacroChip(
                  label: 'P',
                  value: '${totalProtein.round()}g',
                  color: AppColors.proteinBlue,
                ),
                _MacroChip(
                  label: 'C',
                  value: '${totalCarbs.round()}g',
                  color: AppColors.carbsGreen,
                ),
                _MacroChip(
                  label: 'F',
                  value: '${totalFat.round()}g',
                  color: AppColors.fatAmber,
                ),
              ],
            ),
          ),
      ],
    );
  }

  void _deleteLog(BuildContext context, WidgetRef ref, FoodLog log) {
    showCupertinoDialog(
      context: context,
      builder: (BuildContext context) => CupertinoAlertDialog(
        title: const Text('Delete food log?'),
        content: Text('Remove ${log.foodName} from ${mealType.displayName}?'),
        actions: <Widget>[
          CupertinoDialogAction(
            child: const Text('Cancel'),
            onPressed: () => Navigator.pop(context),
          ),
          CupertinoDialogAction(
            isDestructiveAction: true,
            child: const Text('Delete'),
            onPressed: () {
              Navigator.pop(context);
              ref.read(foodRepositoryProvider).deleteFoodLog(log.id);
              ref.invalidate(dailyFoodLogsProvider);
              ref.invalidate(dailySummaryProvider);
            },
          ),
        ],
      ),
    );
  }

  Color _getMealColor(MealType mealType) {
    switch (mealType) {
      case MealType.breakfast:
        return const Color(0xFFF59E0B); // Amber
      case MealType.lunch:
        return const Color(0xFF16A34A); // Green
      case MealType.dinner:
        return const Color(0xFF3B82F6); // Blue
      case MealType.snack:
        return const Color(0xFFEC4899); // Pink
    }
  }

  IconData _getMealIcon(MealType mealType) {
    switch (mealType) {
      case MealType.breakfast:
        return CupertinoIcons.sunrise_fill;
      case MealType.lunch:
        return CupertinoIcons.sun_max_fill;
      case MealType.dinner:
        return CupertinoIcons.moon_stars_fill;
      case MealType.snack:
        return CupertinoIcons.sparkles;
    }
  }
}

class _MacroChip extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _MacroChip({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Column(
      children: <Widget>[
        Text(
          label,
          style: theme.textTheme.bodySmall?.copyWith(
            color: CupertinoColors.inactiveGray,
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: theme.textTheme.bodyMedium?.copyWith(
            fontWeight: FontWeight.bold,
            color: color,
          ),
        ),
      ],
    );
  }
}