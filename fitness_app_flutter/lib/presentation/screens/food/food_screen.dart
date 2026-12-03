/// Food tracking screen - search foods, log meals, view daily summary.
/// Matches the React Native Food tab (mobile/app/(tabs)/food.tsx).
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/design_tokens.dart'
    show AppColors, AppSpacing, AppTypography, AppShape, AppComponentTokens;
import '../../widgets/grid_substrate.dart';
import '../../../core/utils/date_utils.dart';
import '../../../data/models/food.dart';
import '../../providers/food_providers.dart';
import '../../widgets/meal_section.dart';

class FoodScreen extends ConsumerStatefulWidget {
  const FoodScreen({super.key});

  @override
  ConsumerState<FoodScreen> createState() => _FoodScreenState();
}

class _FoodScreenState extends ConsumerState<FoodScreen> {
  final TextEditingController _searchController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _searchController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final String selectedDate = ref.watch(selectedFoodDateProvider);
    final String searchQuery = ref.watch(foodSearchQueryProvider);
    final AsyncValue<DailySummary> dailySummaryAsync = ref.watch(dailySummaryProvider);
    final AsyncValue<List<FoodLog>> dailyLogsAsync = ref.watch(dailyFoodLogsProvider);
    final AsyncValue<DailyGoals> dailyGoalsAsync = ref.watch(dailyGoalsProvider);
    final Set<int> foodSelectionMode = ref.watch(foodLogSelectionModeProvider);
    final bool isSelectionMode = foodSelectionMode.isNotEmpty;

    // Update search controller
    if (_searchController.text != searchQuery) {
      _searchController.text = searchQuery;
    }

    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Food'),
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        border: null,
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            // Date picker
            CupertinoButton(
              padding: EdgeInsets.zero,
              onPressed: _showDatePicker,
              child: Text(
                formatDisplay(selectedDate),
                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w500),
              ),
            ),
            const SizedBox(width: 8),
            // Goals button
            CupertinoButton(
              padding: EdgeInsets.zero,
              onPressed: _showGoalsModal,
              child: const Icon(
                CupertinoIcons.scope,
                color: CupertinoColors.activeBlue,
              ),
            ),
          ],
        ),
      ),
      child: GridSubstrate(
        child: Column(
          children: <Widget>[
            // Search bar
            _buildSearchBar(),

            // Daily summary (calories full-width + progress bar)
            dailySummaryAsync.when(
              data: (DailySummary summary) => dailyGoalsAsync.when(
                data: (DailyGoals goals) => _DailySummaryBar(summary: summary, goals: goals),
                loading: () => const SizedBox(height: 80),
                error: (_, __) => const SizedBox(height: 80),
              ),
              loading: () => const SizedBox(height: 80),
              error: (_, __) => const SizedBox(height: 80),
            ),

            // Food logs list
            Expanded(
              child: RefreshIndicator(
                onRefresh: () async {
                  ref.invalidate(dailyFoodLogsProvider);
                  ref.invalidate(dailySummaryProvider);
                },
                child: dailyLogsAsync.when(
                  data: (List<FoodLog> logs) {
                    if (logs.isEmpty) {
                      return _EmptyFoodLog(
                        onAddFood: _showFoodSearch,
                      );
                    }

                    return ListView(
                      controller: _scrollController,
                      padding: EdgeInsets.fromLTRB(
                        AppSpacing.screenPadding,
                        AppSpacing.space2,
                        AppSpacing.screenPadding,
                        100,
                      ),
                      children: <Widget>[
                        // Meal sections
                        ...MealType.values.map((MealType mealType) {
                          final List<FoodLog> mealLogs = logs
                              .where((FoodLog l) => l.mealType == mealType.value)
                              .toList();
                          if (mealLogs.isEmpty && !isSelectionMode) {
                            return const SizedBox.shrink();
                          }
                          return MealSection(
                            mealType: mealType,
                            logs: mealLogs,
                            onLogFood: _showFoodSearch,
                            onLogRecipe: () => context.push('/recipes'),
                          );
                        }),
                      ],
                    );
                  },
                  loading: () => const Center(child: CupertinoActivityIndicator()),
                  error: (Object err, StackTrace stack) => Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        const Icon(
                          CupertinoIcons.exclamationmark_triangle,
                          size: 48,
                          color: CupertinoColors.systemRed,
                        ),
                        const SizedBox(height: 16),
                        const Text(
                          'Failed to load food logs',
                          style: TextStyle(color: CupertinoColors.systemRed),
                        ),
                        const SizedBox(height: 16),
                        CupertinoButton(
                          onPressed: () => ref.invalidate(dailyFoodLogsProvider),
                          child: const Text('Retry'),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSearchBar() {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Padding(
      padding: EdgeInsets.fromLTRB(
        AppSpacing.screenPadding,
        AppSpacing.space2,
        AppSpacing.screenPadding,
        AppSpacing.space2,
      ),
      child: CupertinoSearchTextField(
        controller: _searchController,
        placeholder: 'Search foods...',
        onChanged: (String value) {
          ref.read(foodSearchQueryProvider.notifier).setQuery(value);
        },
        onSubmitted: (String value) {
          if (value.trim().isNotEmpty) {
            _showFoodSearch();
          }
        },
        backgroundColor: isDark ? AppColors.surfaceDark : AppColors.ground,
        borderRadius: BorderRadius.circular(AppShape.radius3),
        style: AppTypography.bodyLarge,
      ),
    );
  }

  void _showDatePicker() {
    final String selectedDate = ref.read(selectedFoodDateProvider);
    final DateTime currentDate = DateTime.parse(selectedDate);

    showCupertinoModalPopup(
      context: context,
      builder: (BuildContext context) => Container(
        height: 300,
        color: CupertinoColors.systemBackground.resolveFrom(context),
        child: Column(
          children: <Widget>[
            Container(
              height: 44,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: <Widget>[
                  CupertinoButton(
                    child: const Text('Cancel'),
                    onPressed: () => Navigator.pop(context),
                  ),
                  CupertinoButton(
                    child: const Text('Done'),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
            ),
            Expanded(
              child: CupertinoDatePicker(
                initialDateTime: currentDate,
                maximumDate: DateTime.now(),
                mode: CupertinoDatePickerMode.date,
                onDateTimeChanged: (DateTime date) {
                  final String dateStr = date.toIso8601String().split('T').first;
                  ref.read(selectedFoodDateProvider.notifier).setDate(dateStr);
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showGoalsModal() {
    showCupertinoModalPopup(
      context: context,
      builder: (BuildContext context) => _GoalsModal(),
    );
  }

  void _showFoodSearch() {
    context.push('/food/search');
  }
}

class _DailySummaryBar extends StatelessWidget {
  final DailySummary summary;
  final DailyGoals goals;

  const _DailySummaryBar({required this.summary, required this.goals});

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;
    final double calorieProgress = goals.calories > 0
        ? summary.calories / goals.calories
        : 0.0;

    return Container(
      margin: EdgeInsets.symmetric(
        horizontal: AppSpacing.screenPadding,
        vertical: AppSpacing.space2,
      ),
      padding: EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: isDark ? AppColors.surfaceElevatedDark : AppColors.surfaceElevated,
        borderRadius: BorderRadius.circular(AppShape.card),
        border: Border.all(
          color: isDark ? AppColors.borderDark : AppColors.border,
        ),
      ),
      child: Row(
        children: <Widget>[
          // Calories (left)
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  '${summary.calories} / ${goals.calories}',
                  style: AppTypography.statValue.copyWith(
                    fontSize: 28,
                    color: isDark
                        ? AppColors.textPrimaryDark
                        : AppColors.textPrimary,
                  ),
                ),
                Text(
                  'kcal',
                  style: AppTypography.bodySmall.copyWith(
                    color: isDark
                        ? AppColors.textMutedDark
                        : AppColors.textSecondary,
                  ),
                ),
              ],
            ),
          ),
          // Progress bar (right)
          Expanded(
            flex: 2,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: <Widget>[
                ClipRRect(
                  borderRadius: BorderRadius.circular(
                    AppComponentTokens.progressTrackHeight / 2,
                  ),
                  child: SizedBox(
                    height: AppComponentTokens.progressTrackHeight,
                    child: Stack(
                      children: <Widget>[
                        Container(
                          color: AppColors.caloriesColor.withValues(
                            alpha: isDark ? 0.2 : 0.15,
                          ),
                        ),
                        FractionallySizedBox(
                          widthFactor: calorieProgress.clamp(0.0, 1.0),
                          child: Container(
                            decoration: BoxDecoration(
                              color: calorieProgress >= 1.0
                                  ? AppColors.streakAmber
                                  : AppColors.caloriesColor,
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
                const SizedBox(height: 4),
                Text(
                  '${(calorieProgress * 100).round()}%',
                  style: AppTypography.labelMedium.copyWith(
                    fontWeight: FontWeight.w600,
                    color: calorieProgress >= 1.0
                        ? AppColors.streakAmber
                        : AppColors.caloriesColor,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyFoodLog extends StatelessWidget {
  final VoidCallback onAddFood;

  const _EmptyFoodLog({required this.onAddFood});

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: AppColors.caloriesColor.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                CupertinoIcons.cart_fill,
                size: 48,
                color: AppColors.caloriesColor,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'No food logged yet',
              style: AppTypography.titleLarge.copyWith(
                fontWeight: FontWeight.bold,
                color: isDark
                    ? AppColors.textPrimaryDark
                    : AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Tap the + button to add your first meal',
              style: AppTypography.bodyMedium.copyWith(
                color: isDark
                    ? AppColors.textMutedDark
                    : AppColors.textSecondary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            CupertinoButton.filled(
              onPressed: onAddFood,
              borderRadius: BorderRadius.circular(AppShape.button),
              child: const Text('Log Food'),
            ),
          ],
        ),
      ),
    );
  }
}

class _GoalsModal extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final DailyGoals goals = ref.watch(goalsModalStateProvider);

    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Daily Goals'),
        leading: CupertinoNavigationBarBackButton(
          onPressed: () => Navigator.pop(context),
        ),
        trailing: CupertinoButton(
          padding: EdgeInsets.zero,
          onPressed: () {
            ref.read(goalsModalStateProvider.notifier).reset(goals);
          },
          child: const Text('Reset'),
        ),
      ),
      child: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: <Widget>[
            _GoalInput(
              label: 'Calories',
              value: goals.calories.toInt(),
              onChanged: (int v) => ref
                  .read(goalsModalStateProvider.notifier)
                  .updateGoals(goals.copyWith(calories: v)),
              icon: CupertinoIcons.flame_fill,
              color: AppColors.caloriesColor,
            ),
            _GoalInput(
              label: 'Protein (g)',
              value: goals.protein.toInt(),
              onChanged: (int v) => ref
                  .read(goalsModalStateProvider.notifier)
                  .updateGoals(goals.copyWith(protein: v)),
              icon: CupertinoIcons.circle_fill,
              color: AppColors.proteinColor,
            ),
            _GoalInput(
              label: 'Carbs (g)',
              value: goals.carbs.toInt(),
              onChanged: (int v) => ref
                  .read(goalsModalStateProvider.notifier)
                  .updateGoals(goals.copyWith(carbs: v)),
              icon: CupertinoIcons.circle_fill,
              color: AppColors.carbsColor,
            ),
            _GoalInput(
              label: 'Fat (g)',
              value: goals.fat.toInt(),
              onChanged: (int v) => ref
                  .read(goalsModalStateProvider.notifier)
                  .updateGoals(goals.copyWith(fat: v)),
              icon: CupertinoIcons.circle,
              color: AppColors.fatColor,
            ),
            const SizedBox(height: 24),
            CupertinoButton.filled(
              onPressed: () => Navigator.pop(context),
              borderRadius: BorderRadius.circular(AppShape.button),
              child: const Text('Save Goals'),
            ),
          ],
        ),
      ),
    );
  }
}

class _GoalInput extends StatefulWidget {
  final String label;
  final int value;
  final ValueChanged<int> onChanged;
  final IconData icon;
  final Color color;

  const _GoalInput({
    required this.label,
    required this.value,
    required this.onChanged,
    required this.icon,
    required this.color,
  });

  @override
  State<_GoalInput> createState() => _GoalInputState();
}

class _GoalInputState extends State<_GoalInput> {
  late final TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.value.toString());
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        children: <Widget>[
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: widget.color.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(AppShape.radius2),
            ),
            child: Icon(widget.icon, color: widget.color, size: 24),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  widget.label,
                  style: AppTypography.bodySmall.copyWith(
                    color: isDark
                        ? AppColors.textMutedDark
                        : AppColors.textSecondary,
                  ),
                ),
                CupertinoTextField(
                  controller: _controller,
                  keyboardType: TextInputType.number,
                  style: AppTypography.titleMedium.copyWith(
                    fontWeight: FontWeight.w600,
                    color: isDark
                        ? AppColors.textPrimaryDark
                        : AppColors.textPrimary,
                  ),
                  onChanged: (String v) {
                    final int? parsed = int.tryParse(v);
                    if (parsed != null && parsed > 0) {
                      widget.onChanged(parsed);
                    }
                  },
                  decoration: BoxDecoration(
                    color: isDark ? AppColors.surfaceDark : AppColors.ground,
                    borderRadius: BorderRadius.circular(AppShape.input),
                    border: Border.all(
                      color: isDark ? AppColors.borderDark : AppColors.border,
                    ),
                  ),
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}