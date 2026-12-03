/// Dashboard screen - shows streak hero, nutrition summary, workout summary, and 30-day grid.
/// Matches the React Native Dashboard tab (mobile/app/(tabs)/index.tsx).
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart'
    show AppColors, AppSpacing, AppTypography, AppShape, AppComponentTokens;
import '../../widgets/macro_progress_grid.dart' show MacroDataFactory;
import '../../widgets/grid_substrate.dart';
import '../../../core/utils/date_utils.dart';
import '../../../data/models/food.dart';
import '../../../data/models/streak.dart';
import '../../../data/models/workout.dart';
import '../../providers/streak_providers.dart';
import '../../providers/food_providers.dart';
import '../../providers/workout_providers.dart';
import '../../widgets/macro_progress_grid.dart';
import '../../widgets/streak_hero.dart';
import '../../widgets/workout_summary_card.dart';
import '../../widgets/calendar_grid.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AsyncValue<StreakData> streakAsync = ref.watch(streakDataProvider);
    final AsyncValue<List<String>> restDaysAsync = ref.watch(restDaysForGridProvider);
    final AsyncValue<DailySummary> dailySummaryAsync = ref.watch(dailySummaryProvider);
    final AsyncValue<DailyGoals> dailyGoalsAsync = ref.watch(dailyGoalsProvider);
    final AsyncValue<List<ScheduleExercise>> todaysScheduleAsync =
        ref.watch(todaysScheduleProvider);

    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Dashboard'),
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        border: null,
      ),
      child: GridSubstrate(
        child: CustomScrollView(
          physics: const BouncingScrollPhysics(),
          slivers: <Widget>[
            SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(
                  AppSpacing.screenPadding,
                  AppSpacing.space2,
                  AppSpacing.screenPadding,
                  0,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    // Date header (gridDayLabel style)
                    Text(
                      formatDisplay(today()),
                      style: AppTypography.gridDayLabel.copyWith(
                        color: AppColors.textMutedResolved(context),
                      ),
                    ),

                    SizedBox(height: AppSpacing.space4),

                    // STREAK HERO (monumental counter with split-flap digits)
                    streakAsync.when(
                      data: (StreakData streak) => StreakHero(
                        currentStreak: streak.currentStreak,
                        longestStreak: streak.longestStreak,
                        label: 'Current Streak',
                      ),
                      loading: () => _SkeletonCard(
                        height: AppComponentTokens.streakHeroHeight,
                      ),
                      error: (_, __) => const _ErrorCard(),
                    ),

                    SizedBox(height: AppSpacing.sectionGap),

                    // NUTRITION SUMMARY: Calories full-width + 3 macro columns
                    dailySummaryAsync.when(
                      data: (DailySummary summary) =>
                          dailyGoalsAsync.when(
                            data: (DailyGoals goals) => _NutritionSection(
                              summary: summary,
                              goals: goals,
                            ),
                            loading: () => _SkeletonCard(
                              height: AppComponentTokens.macroGridHeight +
                                  AppComponentTokens.macroBarGap +
                                  60,
                            ),
                            error: (_, __) => const _ErrorCard(),
                          ),
                      loading: () => _SkeletonCard(
                        height: AppComponentTokens.macroGridHeight +
                            AppComponentTokens.macroBarGap +
                            60,
                      ),
                      error: (_, __) => const _ErrorCard(),
                    ),

                    SizedBox(height: AppSpacing.sectionGap),

                    // WORKOUT SUMMARY
                    todaysScheduleAsync.when(
                      data: (List<ScheduleExercise> schedule) =>
                          WorkoutSummaryCard(exercises: schedule),
                      loading: () =>
                          _SkeletonCard(height: 140),
                      error: (_, __) => const _ErrorCard(),
                    ),

                    SizedBox(height: AppSpacing.sectionGap),

                    // 30-DAY CALENDAR GRID
                    restDaysAsync.when(
                      data: (List<String> restDays) =>
                          CalendarGrid(restDays: restDays),
                      loading: () => _SkeletonCard(height: 320),
                      error: (_, __) => const _ErrorCard(),
                    ),

                    SizedBox(height: AppSpacing.space8), // Space for bottom nav bar
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Nutrition section: Calories bar full-width + MacroProgressGrid (4 bars as 3-col grid tracks each).
class _NutritionSection extends StatelessWidget {
  final DailySummary summary;
  final DailyGoals goals;

  const _NutritionSection({
    required this.summary,
    required this.goals,
  });

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;
    final double calorieProgress =
        goals.calories > 0 ? summary.calories / goals.calories : 0.0;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        // Section header
        Row(
          children: <Widget>[
            Container(
              padding: EdgeInsets.all(AppSpacing.space2),
              decoration: BoxDecoration(
                color: AppColors.caloriesColor.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(AppShape.radius2),
              ),
              child: Icon(
                CupertinoIcons.flame_fill,
                color: AppColors.caloriesColor,
                size: 20,
              ),
            ),
            SizedBox(width: AppSpacing.space3),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  'Nutrition',
                  style: AppTypography.labelSmall.copyWith(
                    color: AppColors.textMutedResolved(context),
                  ),
                ),
                Text(
                  '${summary.calories} / ${goals.calories} kcal',
                  style: AppTypography.statValue.copyWith(
                    color: isDark
                        ? AppColors.textPrimaryDark
                        : AppColors.textPrimary,
                    fontSize: 32,
                  ),
                ),
              ],
            ),
            const Spacer(),
            // Calorie percentage badge
            Container(
              padding: EdgeInsets.symmetric(
                horizontal: AppSpacing.space3,
                vertical: AppSpacing.space1,
              ),
              decoration: BoxDecoration(
                color: calorieProgress >= 1.0
                    ? AppColors.streakAmber.withValues(alpha: 0.2)
                    : AppColors.caloriesColor.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(AppShape.badge),
              ),
              child: Text(
                '${(calorieProgress * 100).round()}%',
                style: AppTypography.labelMedium.copyWith(
                  color: calorieProgress >= 1.0
                      ? AppColors.streakAmber
                      : AppColors.caloriesColor,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),

        SizedBox(height: AppSpacing.space4),

        // Calorie progress bar (full width)
        ClipRRect(
          borderRadius:
              BorderRadius.circular(AppComponentTokens.progressTrackHeight / 2),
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

        SizedBox(height: AppSpacing.space4),

        // MacroProgressGrid (4 bars as 3-col grid tracks each)
        MacroProgressGrid(
          calories: MacroDataFactory.calories(summary.calories, goals.calories),
          protein: MacroDataFactory.protein(summary.protein.round(), goals.protein),
          carbs: MacroDataFactory.carbs(summary.carbs.round(), goals.carbs),
          fat: MacroDataFactory.fat(summary.fat.round(), goals.fat),
        ),
      ],
    );
  }
}

class _SkeletonCard extends StatelessWidget {
  final double height;

  const _SkeletonCard({required this.height});

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      height: height,
      decoration: BoxDecoration(
        color: isDark
            ? AppColors.surfaceDark.withValues(alpha: 0.5)
            : AppColors.ground.withValues(alpha: 0.5),
        borderRadius: BorderRadius.circular(AppShape.card),
      ),
    );
  }
}

class _ErrorCard extends StatelessWidget {
  const _ErrorCard();

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      padding: EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: isDark ? AppColors.errorLight : AppColors.errorLight,
        borderRadius: BorderRadius.circular(AppShape.card),
        border: Border.all(color: isDark ? AppColors.destructive : AppColors.error),
      ),
      child: Row(
        children: <Widget>[
          Icon(
            CupertinoIcons.exclamationmark_triangle,
            color: isDark ? AppColors.destructive : AppColors.error,
          ),
          SizedBox(width: AppSpacing.space3),
          Expanded(
            child: Text(
              'Failed to load data. Pull to refresh.',
              style: TextStyle(color: isDark ? AppColors.destructive : AppColors.error),
            ),
          ),
        ],
      ),
    );
  }
}