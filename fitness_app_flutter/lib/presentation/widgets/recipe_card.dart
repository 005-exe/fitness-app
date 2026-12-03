/// Recipe card widget for displaying recipe in lists.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/recipe.dart';
import '../providers/recipe_providers.dart';

class RecipeCard extends ConsumerWidget {
  final Recipe recipe;
  final bool showSaveButton;
  final VoidCallback onTap;
  final VoidCallback onLog;
  final VoidCallback onSaveToggle;
  final VoidCallback onSelect;

  const RecipeCard({
    required this.recipe,
    required this.showSaveButton,
    required this.onTap,
    required this.onLog,
    required this.onSaveToggle,
    required this.onSelect,
    super.key,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;
    final bool isSelected = ref.watch(recipeSelectionModeProvider).contains(recipe.id);
    final bool recipeMutationLoading = ref.watch(recipeMutationLoadingProvider);

    return InkWell(
      onTap: isSelected ? onSelect : onTap,
      onLongPress: onSelect,
      borderRadius: BorderRadius.circular(16),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        margin: const EdgeInsets.only(bottom: 12),
        decoration: BoxDecoration(
          color: isSelected
              ? AppColors.primary.withValues(alpha: isDark ? 0.2 : 0.1)
              : (isDark ? const Color(0xFF1E293B) : Colors.white),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isSelected
                ? AppColors.primary
                : (isDark ? Colors.grey.shade800 : Colors.grey.shade200),
            width: isSelected ? 2 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            // Recipe image/header
            Stack(
              children: <Widget>[
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                  child: Container(
                    height: 160,
                    width: double.infinity,
                    color: _getRecipeColor(recipe.name).withValues(alpha: 0.15),
                    child: Center(
                      child: Text(
                        _getRecipeEmoji(recipe.name),
                        style: const TextStyle(fontSize: 48),
                      ),
                    ),
                  ),
                ),
                // Badges
                Positioned(
                  top: 12,
                  left: 12,
                  child: _RecipeBadge(
                    label: (recipe.isSaved ?? false) ? 'Saved' : 'Premade',
                    color: (recipe.isSaved ?? false) ? AppColors.streakAmber : AppColors.primary,
                  ),
                ),
                // Selection indicator
                if (isSelected)
                  Positioned(
                    bottom: 12,
                    right: 12,
                    child: Container(
                      padding: const EdgeInsets.all(8),
                      decoration: const BoxDecoration(
                        color: AppColors.primary,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        CupertinoIcons.checkmark,
                        color: Colors.white,
                        size: 16,
                      ),
                    ),
                  ),
              ],
            ),

            // Recipe info
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Row(
                    children: <Widget>[
                      Expanded(
                        child: Text(
                          recipe.name,
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      if (showSaveButton)
                        CupertinoButton(
                          padding: EdgeInsets.zero,
                          onPressed: recipeMutationLoading ? null : onSaveToggle,
                          child: Icon(
                            (recipe.isSaved ?? false)
                                ? CupertinoIcons.bookmark_fill
                                : CupertinoIcons.bookmark,
                            color: (recipe.isSaved ?? false) ? AppColors.streakAmber : CupertinoColors.inactiveGray,
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  if (recipe.description?.isNotEmpty ?? false)
                    Text(
                      recipe.description!,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: CupertinoColors.inactiveGray,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  const SizedBox(height: 12),

                  // Stats row
                  Row(
                    children: <Widget>[
                      _StatChip(
                        icon: CupertinoIcons.person_2_fill,
                        label: '${recipe.servings} servings',
                        color: AppColors.primary,
                      ),
                      const SizedBox(width: 8),
                      _StatChip(
                        icon: CupertinoIcons.flame_fill,
                        label: '${recipe.caloriesPerServing?.round() ?? 0} kcal',
                        color: AppColors.caloriesRed,
                      ),
                    ],
                  ),

                  const SizedBox(height: 12),

                  // Macro preview
                  Row(
                    children: <Widget>[
                      _MacroPreview(
                        label: 'P',
                        value: '${recipe.proteinPerServing?.round() ?? 0}g',
                        color: AppColors.proteinBlue,
                      ),
                      const SizedBox(width: 12),
                      _MacroPreview(
                        label: 'C',
                        value: '${recipe.carbsPerServing?.round() ?? 0}g',
                        color: AppColors.carbsGreen,
                      ),
                      const SizedBox(width: 12),
                      _MacroPreview(
                        label: 'F',
                        value: '${recipe.fatPerServing?.round() ?? 0}g',
                        color: AppColors.fatAmber,
                      ),
                    ],
                  ),

                  const SizedBox(height: 16),

                  // Action buttons
                  Row(
                    children: <Widget>[
                      Expanded(
                        child: CupertinoButton.filled(
                          onPressed: recipeMutationLoading ? null : onLog,
                          borderRadius: BorderRadius.circular(10),
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          child: Text(
                            'Log Recipe',
                            style: theme.textTheme.bodyMedium?.copyWith(
                              fontWeight: FontWeight.w600,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: CupertinoButton(
                          onPressed: recipeMutationLoading ? null : onTap,
                          borderRadius: BorderRadius.circular(10),
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          color: isDark ? Colors.grey.shade800 : Colors.grey.shade100,
                          child: Text(
                            'View Details',
                            style: theme.textTheme.bodyMedium?.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Color _getRecipeColor(String name) {
    final String lower = name.toLowerCase();
    if (lower.contains('chicken') || lower.contains('beef') || lower.contains('protein')) {
      return AppColors.proteinBlue;
    }
    if (lower.contains('pasta') || lower.contains('rice') || lower.contains('carb')) {
      return AppColors.carbsGreen;
    }
    if (lower.contains('salad') || lower.contains('vegetable') || lower.contains('healthy')) {
      return AppColors.workoutGreen;
    }
    if (lower.contains('dessert') || lower.contains('cake') || lower.contains('cookie')) {
      return const Color(0xFFEC4899); // Pink
    }
    return AppColors.primary;
  }

  String _getRecipeEmoji(String name) {
    final String lower = name.toLowerCase();
    if (lower.contains('chicken')) return '🍗';
    if (lower.contains('beef') || lower.contains('steak')) return '🥩';
    if (lower.contains('fish') || lower.contains('salmon')) return '🐟';
    if (lower.contains('pasta') || lower.contains('noodle')) return '🍝';
    if (lower.contains('rice')) return '🍚';
    if (lower.contains('salad')) return '🥗';
    if (lower.contains('soup')) return '🍲';
    if (lower.contains('sandwich') || lower.contains('burger')) return '🍔';
    if (lower.contains('pizza')) return '🍕';
    if (lower.contains('taco')) return '🌮';
    if (lower.contains('curry')) return '🍛';
    if (lower.contains('stir') || lower.contains('fried rice')) return '🍚';
    if (lower.contains('smoothie') || lower.contains('shake')) return '🥤';
    if (lower.contains('oat') || lower.contains('porridge')) return '🥣';
    if (lower.contains('egg') || lower.contains('omelette')) return '🍳';
    if (lower.contains('pancake') || lower.contains('waffle')) return '🥞';
    return '🍽️';
  }
}

class _RecipeBadge extends StatelessWidget {
  final String label;
  final Color color;

  const _RecipeBadge({required this.label, required this.color});

  @override
  Widget build(BuildContext context) => Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Text(
        label,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 10,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
}

class _StatChip extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;

  const _StatChip({
    required this.icon,
    required this.label,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          Icon(icon, size: 12, color: color),
          const SizedBox(width: 4),
          Text(
            label,
            style: theme.textTheme.bodySmall?.copyWith(
              fontWeight: FontWeight.w600,
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}

class _MacroPreview extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _MacroPreview({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);

    return Expanded(
      child: Column(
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
      ),
    );
  }
}