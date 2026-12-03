/// Food search result row and logged-food row, matching the React Native
/// `foodRow` / `logRow` layout: name on the left, four macro values on the
/// right.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/format_utils.dart';
import '../../data/models/food.dart';
import 'app_card.dart';

/// Four compact macro values (kcal / P / C / F) in a horizontal row.
class MacroStrip extends StatelessWidget {
  const MacroStrip({
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
    this.large = false,
    super.key,
  });

  final double calories;
  final double protein;
  final double carbs;
  final double fat;
  final bool large;

  @override
  Widget build(BuildContext context) => Row(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          _Macro(
              value: calories,
              unit: 'kcal',
              color: AppColors.calories,
              large: large),
          _Macro(
              value: protein,
              unit: 'g P',
              color: AppColors.protein,
              large: large),
          _Macro(
              value: carbs, unit: 'g C', color: AppColors.carbs, large: large),
          _Macro(
              value: fat,
              unit: 'g F',
              color: AppColors.fat,
              large: large,
              last: true),
        ],
      );
}

class _Macro extends StatelessWidget {
  const _Macro({
    required this.value,
    required this.unit,
    required this.color,
    required this.large,
    this.last = false,
  });

  final double value;
  final String unit;
  final Color color;
  final bool large;
  final bool last;

  @override
  Widget build(BuildContext context) => Padding(
        padding: EdgeInsets.only(right: last ? 0 : (large ? 12 : 10)),
        child: Text.rich(
          TextSpan(
            children: <InlineSpan>[
              TextSpan(
                text: fmtNum(value),
                style: TextStyle(
                  fontSize: large ? 18 : 13,
                  fontWeight: FontWeight.w800,
                  color: color,
                ),
              ),
              TextSpan(
                text: ' $unit',
                style: TextStyle(
                  fontSize: large ? 12 : 10,
                  fontWeight: FontWeight.w600,
                  letterSpacing: 0.5,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      );
}

/// A single food in the searchable food list.
class FoodRow extends StatelessWidget {
  const FoodRow({
    required this.food,
    required this.onTap,
    this.onLongPress,
    this.selecting = false,
    this.selected = false,
    super.key,
  });

  final Food food;
  final VoidCallback onTap;
  final VoidCallback? onLongPress;
  final bool selecting;
  final bool selected;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onLongPress: onLongPress,
        child: AppCard(
          onTap: onTap,
          color: selected ? AppColors.flameTint : null,
          borderColor: selected ? AppColors.textPrimary : null,
          borderWidth: selected ? 2 : 1,
          child: Row(
            children: <Widget>[
              if (selecting)
                SizedBox(
                  width: 32,
                  child: Icon(
                    selected ? Icons.check_circle : Icons.circle_outlined,
                    size: 24,
                    color:
                        selected ? AppColors.textPrimary : AppColors.textMuted,
                  ),
                ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      food.name,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    if (food.category != null) ...<Widget>[
                      const SizedBox(height: 2),
                      Text(
                        food.category!,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(width: 10),
              MacroStrip(
                calories: food.caloriesPer100g,
                protein: food.proteinPer100g,
                carbs: food.carbsPer100g,
                fat: food.fatPer100g,
              ),
              if (!selecting)
                const Padding(
                  padding: EdgeInsets.only(left: 8),
                  child: Icon(
                    Icons.chevron_right,
                    size: 20,
                    color: AppColors.textFaint,
                  ),
                ),
            ],
          ),
        ),
      );
}

/// A single logged food entry.
class FoodLogRow extends StatelessWidget {
  const FoodLogRow({
    required this.log,
    required this.onTap,
    this.onLongPress,
    this.selecting = false,
    this.selected = false,
    super.key,
  });

  final FoodLog log;
  final VoidCallback onTap;
  final VoidCallback? onLongPress;
  final bool selecting;
  final bool selected;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onLongPress: onLongPress,
        child: AppCard(
          onTap: onTap,
          color: selected ? AppColors.flameTint : null,
          borderColor: selected ? AppColors.textPrimary : null,
          borderWidth: selected ? 2 : 1,
          child: Row(
            children: <Widget>[
              if (selecting)
                SizedBox(
                  width: 32,
                  child: Icon(
                    selected ? Icons.check_circle : Icons.circle_outlined,
                    size: 24,
                    color:
                        selected ? AppColors.textPrimary : AppColors.textMuted,
                  ),
                ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      log.foodName ?? log.food?.name ?? 'Logged Food',
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${fmtNum(log.quantityGrams)}g',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              MacroStrip(
                calories: log.calories,
                protein: log.protein,
                carbs: log.carbs,
                fat: log.fat,
              ),
              if (!selecting)
                const Padding(
                  padding: EdgeInsets.only(left: 8),
                  child: Icon(
                    Icons.delete,
                    size: 22,
                    color: AppColors.destructive,
                  ),
                ),
            ],
          ),
        ),
      );
}
