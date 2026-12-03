/// Food search and logged-food panels. Names lead; four aligned nutrition
/// figures sit below so the rows stay readable on narrow phones.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/format_utils.dart';
import '../../data/models/food.dart';
import 'app_card.dart';

/// Four aligned macro values (kcal / P / C / F).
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
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          _Macro(
            value: calories,
            unit: 'kcal',
            color: AppColors.calories,
            large: large,
          ),
          _Macro(
            value: protein,
            unit: 'g P',
            color: AppColors.restDay,
            large: large,
          ),
          _Macro(
            value: carbs,
            unit: 'g C',
            color: AppColors.carbs,
            large: large,
          ),
          _Macro(
            value: fat,
            unit: 'g F',
            color: AppColors.calories,
            large: large,
            last: true,
          ),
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
  Widget build(BuildContext context) => Expanded(
        child: Padding(
          padding: EdgeInsets.only(right: last ? 0 : 8),
          child: Text.rich(
            TextSpan(
              children: <InlineSpan>[
                TextSpan(
                  text: fmtNum(value),
                  style: TextStyle(
                    fontSize: large ? 18 : 16,
                    fontWeight: FontWeight.w800,
                    color: color,
                    fontFeatures: const <FontFeature>[
                      FontFeature.tabularFigures(),
                    ],
                  ),
                ),
                TextSpan(
                  text: ' $unit',
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w500,
                    color: AppColors.textSecondary,
                  ),
                ),
              ],
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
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
  Widget build(BuildContext context) => AppCard(
        onTap: onTap,
        onLongPress: onLongPress,
        color: selected ? AppColors.primaryTint : null,
        borderColor: selected ? AppColors.primary : null,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Row(
              children: <Widget>[
                if (selecting)
                  Padding(
                    padding: const EdgeInsets.only(right: 10),
                    child: Icon(
                      selected ? Icons.check_circle : Icons.circle_outlined,
                      size: 24,
                      color: selected
                          ? AppColors.primary
                          : AppColors.textMuted,
                    ),
                  ),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(
                        food.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: AppText.cardTitle,
                      ),
                      if (food.category != null) ...<Widget>[
                        const SizedBox(height: 2),
                        Text(
                          food.category!,
                          style: AppText.caption,
                        ),
                      ],
                    ],
                  ),
                ),
                if (!selecting)
                  const Padding(
                    padding: EdgeInsets.only(left: 12),
                    child: Icon(
                      Icons.add,
                      size: 22,
                      color: AppColors.primary,
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 14),
            MacroStrip(
              calories: food.caloriesPer100g,
              protein: food.proteinPer100g,
              carbs: food.carbsPer100g,
              fat: food.fatPer100g,
            ),
          ],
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
  Widget build(BuildContext context) => AppCard(
        onTap: onTap,
        onLongPress: onLongPress,
        color: selected ? AppColors.primaryTint : null,
        borderColor: selected ? AppColors.primary : null,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Row(
              children: <Widget>[
                if (selecting)
                  Padding(
                    padding: const EdgeInsets.only(right: 10),
                    child: Icon(
                      selected ? Icons.check_circle : Icons.circle_outlined,
                      size: 24,
                      color: selected
                          ? AppColors.primary
                          : AppColors.textMuted,
                    ),
                  ),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: <Widget>[
                      Text(
                        log.foodName ?? log.food?.name ?? 'Logged Food',
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: AppText.cardTitle,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${fmtNum(log.quantityGrams)} g',
                        style: AppText.caption.copyWith(
                          fontFeatures: const <FontFeature>[
                            FontFeature.tabularFigures(),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                if (!selecting)
                  const Padding(
                    padding: EdgeInsets.only(left: 12),
                    child: Icon(
                      Icons.delete_outline,
                      size: 20,
                      color: AppColors.destructive,
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 14),
            MacroStrip(
              calories: log.calories,
              protein: log.protein,
              carbs: log.carbs,
              fat: log.fat,
            ),
          ],
        ),
      );
}
