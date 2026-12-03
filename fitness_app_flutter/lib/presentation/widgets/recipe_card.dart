/// Recipe summary card: per-serving macros on top, totals underneath.
library;

import 'package:flutter/material.dart';

import '../../core/constants/design_tokens.dart';
import '../../core/utils/format_utils.dart';
import '../../data/models/recipe.dart';
import 'app_card.dart';

class RecipeCard extends StatelessWidget {
  const RecipeCard({
    required this.recipe,
    required this.onTap,
    this.onLongPress,
    this.selecting = false,
    this.selected = false,
    super.key,
  });

  final Recipe recipe;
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
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              if (selecting)
                Padding(
                  padding: const EdgeInsets.only(right: 10),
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
                    Row(
                      children: <Widget>[
                        Expanded(
                          child: Text(
                            recipe.name,
                            style: const TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w700,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                        if (recipe.isSaved)
                          const Icon(
                            Icons.bookmark,
                            size: 20,
                            color: AppColors.textPrimary,
                          ),
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${plural(recipe.servings, 'serving')} · ${recipe.ingredients.length} ingredient${recipe.ingredients.length == 1 ? '' : 's'}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textMuted,
                      ),
                    ),
                    const SizedBox(height: 12),
                    _MacroRow(
                      calories: recipe.caloriesPerServing,
                      protein: recipe.proteinPerServing,
                      carbs: recipe.carbsPerServing,
                      fat: recipe.fatPerServing,
                    ),
                    const SizedBox(height: 10),
                    RichText(
                      text: TextSpan(
                        children: <InlineSpan>[
                          const TextSpan(
                            text: 'Total: ',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textMuted,
                            ),
                          ),
                          _totalSpan(recipe.totalCalories, ' kcal',
                              AppColors.calories),
                          _totalSpan(
                              recipe.totalProtein, ' g P', AppColors.protein),
                          _totalSpan(
                              recipe.totalCarbs, ' g C', AppColors.carbs),
                          _totalSpan(recipe.totalFat, ' g F', AppColors.fat),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      );

  TextSpan _totalSpan(double value, String unit, Color color) => TextSpan(
        children: <InlineSpan>[
          TextSpan(
            text: fmtNum(value),
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: color,
            ),
          ),
          TextSpan(
            text: unit,
            style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w500,
              color: AppColors.textMuted,
            ),
          ),
        ],
      );
}

class _MacroRow extends StatelessWidget {
  const _MacroRow({
    required this.calories,
    required this.protein,
    required this.carbs,
    required this.fat,
  });

  final double calories;
  final double protein;
  final double carbs;
  final double fat;

  @override
  Widget build(BuildContext context) => Row(
        children: <Widget>[
          _MacroTile(value: calories, label: 'kcal', color: AppColors.calories),
          _MacroTile(
              value: protein, label: 'Protein', color: AppColors.protein),
          _MacroTile(value: carbs, label: 'Carbs', color: AppColors.carbs),
          _MacroTile(value: fat, label: 'Fat', color: AppColors.fat),
        ],
      );
}

class _MacroTile extends StatelessWidget {
  const _MacroTile({
    required this.value,
    required this.label,
    required this.color,
  });

  final double value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) => Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            Text(
              fmtNum(value),
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: color,
              ),
            ),
            Text(
              label.toUpperCase(),
              style: const TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w600,
                letterSpacing: 0.5,
                color: AppColors.textMuted,
              ),
            ),
          ],
        ),
      );
}
