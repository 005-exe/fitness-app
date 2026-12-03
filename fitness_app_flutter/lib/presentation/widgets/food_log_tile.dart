/// Food log tile widget for displaying logged food items.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/food.dart';
import '../providers/food_providers.dart';

class FoodLogTile extends ConsumerWidget {
  final FoodLog log;
  final bool isSelected;
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;
  final VoidCallback? onDelete;

  const FoodLogTile({
    required this.log,
    this.isSelected = false,
    this.onTap,
    this.onLongPress,
    this.onDelete,
    super.key,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    return Dismissible(
      key: ValueKey('food-log-${log.id}'),
      direction: DismissDirection.endToStart,
      background: Container(
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 20),
        decoration: BoxDecoration(
          color: CupertinoColors.systemRed,
          borderRadius: BorderRadius.circular(12),
        ),
        child: const Icon(
          CupertinoIcons.delete,
          color: Colors.white,
        ),
      ),
      confirmDismiss: (DismissDirection direction) async => await showCupertinoDialog<bool>(
          context: context,
          builder: (BuildContext context) => CupertinoAlertDialog(
            title: const Text('Delete food log?'),
            content: Text('Remove ${log.foodName} from your log?'),
            actions: <Widget>[
              CupertinoDialogAction(
                child: const Text('Cancel'),
                onPressed: () => Navigator.pop(context, false),
              ),
              CupertinoDialogAction(
                isDestructiveAction: true,
                child: const Text('Delete'),
                onPressed: () => Navigator.pop(context, true),
              ),
            ],
          ),
        ) ?? false,
      onDismissed: (_) => onDelete?.call(),
      child: InkWell(
        onTap: onTap,
        onLongPress: onLongPress,
        borderRadius: BorderRadius.circular(12),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 150),
          margin: const EdgeInsets.only(bottom: 8),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: isSelected
                ? AppColors.primary.withValues(alpha: isDark ? 0.2 : 0.1)
                : (isDark ? const Color(0xFF1E293B) : Colors.white),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected
                  ? AppColors.primary
                  : (isDark ? Colors.grey.shade800 : Colors.grey.shade200),
              width: isSelected ? 2 : 1,
            ),
          ),
          child: Row(
            children: <Widget>[
              // Selection checkbox
              if (ref.watch(foodLogSelectionModeProvider).isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(right: 12),
                  child: CupertinoButton(
                    padding: EdgeInsets.zero,
                    onPressed: () {
                      ref.read(foodLogSelectionModeProvider.notifier).toggle(log.id);
                    },
                    child: Icon(
                      isSelected
                          ? CupertinoIcons.checkmark_circle_fill
                          : CupertinoIcons.circle,
                      size: 24,
                      color: isSelected ? AppColors.primary : CupertinoColors.inactiveGray,
                    ),
                  ),
                ),
              // Food icon
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  color: _getFoodColor(log.foodName ?? '').withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Center(
                  child: Text(
                    _getFoodEmoji(log.foodName ?? ''),
                    style: const TextStyle(fontSize: 20),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              // Food info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(
                      log.foodName ?? 'Unknown Food',
                      style: theme.textTheme.bodyLarge?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${log.quantityGrams.round()}g • ${log.calories?.round() ?? 0}kcal • P:${log.protein?.round() ?? 0}g C:${log.carbs?.round() ?? 0}g F:${log.fat?.round() ?? 0}g',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: CupertinoColors.inactiveGray,
                      ),
                    ),
                  ],
                ),
              ),
              // Calories badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.caloriesRed.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '${log.calories?.round() ?? 0}',
                  style: theme.textTheme.bodySmall?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: AppColors.caloriesRed,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Color _getFoodColor(String name) {
    final String lower = name.toLowerCase();
    if (lower.contains('chicken') || lower.contains('beef') || lower.contains('meat') || lower.contains('fish') || lower.contains('egg')) {
      return AppColors.proteinBlue;
    }
    if (lower.contains('rice') || lower.contains('pasta') || lower.contains('bread') || lower.contains('potato') || lower.contains('oat')) {
      return AppColors.carbsGreen;
    }
    if (lower.contains('oil') || lower.contains('butter') || lower.contains('avocado') || lower.contains('nut') || lower.contains('cheese')) {
      return AppColors.fatAmber;
    }
    if (lower.contains('apple') || lower.contains('banana') || lower.contains('fruit') || lower.contains('berry')) {
      return const Color(0xFFEF4444); // Red
    }
    if (lower.contains('vegetable') || lower.contains('spinach') || lower.contains('broccoli') || lower.contains('carrot')) {
      return const Color(0xFF22C55E); // Green
    }
    return AppColors.primary;
  }

  String _getFoodEmoji(String name) {
    final String lower = name.toLowerCase();
    if (lower.contains('chicken')) return '🍗';
    if (lower.contains('beef') || lower.contains('steak')) return '🥩';
    if (lower.contains('fish') || lower.contains('salmon')) return '🐟';
    if (lower.contains('egg')) return '🥚';
    if (lower.contains('rice')) return '🍚';
    if (lower.contains('pasta') || lower.contains('noodle')) return '🍝';
    if (lower.contains('bread') || lower.contains('toast')) return '🍞';
    if (lower.contains('potato')) return '🥔';
    if (lower.contains('oat') || lower.contains('oatmeal')) return '🥣';
    if (lower.contains('apple')) return '🍎';
    if (lower.contains('banana')) return '🍌';
    if (lower.contains('berry') || lower.contains('strawberry')) return '🍓';
    if (lower.contains('avocado')) return '🥑';
    if (lower.contains('nut') || lower.contains('almond')) return '🥜';
    if (lower.contains('cheese')) return '🧀';
    if (lower.contains('yogurt') || lower.contains('greek')) return '🥛';
    if (lower.contains('milk')) return '🥛';
    if (lower.contains('protein') || lower.contains('shake')) return '🥤';
    if (lower.contains('vegetable') || lower.contains('salad') || lower.contains('spinach') || lower.contains('broccoli')) return '🥗';
    return '🍽️';
  }
}

/// Multi-select food log tile for bulk operations
class MultiSelectFoodLogTile extends ConsumerWidget {
  final FoodLog log;
  final bool isSelected;
  final VoidCallback onToggle;

  const MultiSelectFoodLogTile({
    required this.log,
    required this.isSelected,
    required this.onToggle,
    super.key,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) => FoodLogTile(
      log: log,
      isSelected: isSelected,
      onTap: onToggle,
    );
}