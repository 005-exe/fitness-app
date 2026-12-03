/// Profile screen - streak badges, weekly target, goals editor, reset schedule.
/// Matches the React Native Profile tab (mobile/app/(tabs)/profile.tsx).
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart'
    show AppColors, AppSpacing, AppTypography, AppShape, AppComponentTokens;
import '../../widgets/grid_substrate.dart';
import '../../../data/models/streak.dart';
import '../../../data/models/food.dart';
import '../../providers/streak_providers.dart';
import '../../providers/food_providers.dart';
import '../../widgets/streak_badge.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AsyncValue<StreakData> streakAsync = ref.watch(streakDataProvider);
    final AsyncValue<DailyGoals> dailyGoalsAsync = ref.watch(dailyGoalsProvider);

    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Profile'),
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
                    // User avatar/name section
                    _UserHeader(),
                    SizedBox(height: AppSpacing.sectionGap),

                    // Streak Badges
                    Text(
                      'Streak Badges',
                      style: AppTypography.titleLarge.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimaryResolved(context),
                      ),
                    ),
                    SizedBox(height: AppSpacing.space3),
                    streakAsync.when(
                      data: (StreakData streak) => _StreakBadgesRow(streak: streak),
                      loading: () => const _SkeletonRow(count: 3),
                      error: (_, __) => const _ErrorRow(),
                    ),
                    SizedBox(height: AppSpacing.sectionGap),

                    // Weekly Target
                    streakAsync.when(
                      data: (StreakData streak) => _WeeklyTargetCard(streak: streak),
                      loading: () => _SkeletonCard(height: 160),
                      error: (_, __) => const _ErrorCard(),
                    ),
                    SizedBox(height: AppSpacing.sectionGap),

                    // Daily Goals
                    Text(
                      'Daily Goals',
                      style: AppTypography.titleLarge.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimaryResolved(context),
                      ),
                    ),
                    SizedBox(height: AppSpacing.space3),
                    dailyGoalsAsync.when(
                      data: (DailyGoals goals) => _GoalsCard(
                        goals: goals,
                        onEdit: () => _showGoalsEditor(context, ref, goals),
                      ),
                      loading: () => _SkeletonCard(height: 180),
                      error: (_, __) => const _ErrorCard(),
                    ),
                    SizedBox(height: AppSpacing.sectionGap),

                    // Actions
                    Text(
                      'Actions',
                      style: AppTypography.titleLarge.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimaryResolved(context),
                      ),
                    ),
                    SizedBox(height: AppSpacing.space3),
                    _ActionsCard(),
                    SizedBox(height: AppSpacing.space8), // Space for bottom nav
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showGoalsEditor(BuildContext context, WidgetRef ref, DailyGoals goals) {
    ref.read(goalsModalStateProvider.notifier).reset(goals);
    showCupertinoModalPopup(
      context: context,
      builder: (BuildContext context) => _GoalsEditorModal(goals: goals),
    );
  }
}

class _UserHeader extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Row(
      children: <Widget>[
        Container(
          width: 72,
          height: 72,
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: <Color>[AppColors.primary, AppColors.primaryHover],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(AppShape.radius4),
          ),
          child: Center(
            child: Text(
              'U',
              style: AppTypography.statValue.copyWith(
                fontSize: 28,
                color: Colors.white,
              ),
            ),
          ),
        ),
        SizedBox(width: AppSpacing.space4),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Text(
                'User',
                style: AppTypography.titleLarge.copyWith(
                  fontWeight: FontWeight.bold,
                  color: isDark
                      ? AppColors.textPrimaryDark
                      : AppColors.textPrimary,
                ),
              ),
              Text(
                'Fitness Tracker',
                style: AppTypography.bodyMedium.copyWith(
                  color: isDark
                      ? AppColors.textMutedDark
                      : AppColors.textMuted,
                ),
              ),
            ],
          ),
        ),
        Container(
          padding: EdgeInsets.symmetric(
            horizontal: AppSpacing.space4,
            vertical: AppSpacing.space1,
          ),
          decoration: BoxDecoration(
            color: AppColors.streakAmber.withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(AppShape.badge),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              const Icon(
                CupertinoIcons.star_fill,
                color: AppColors.streakAmber,
                size: 14,
              ),
              SizedBox(width: AppSpacing.space1),
              Text(
                'Premium',
                style: AppTypography.labelSmall.copyWith(
                  fontWeight: FontWeight.w600,
                  color: AppColors.streakAmber,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _StreakBadgesRow extends StatelessWidget {
  final StreakData streak;

  const _StreakBadgesRow({required this.streak});

  @override
  Widget build(BuildContext context) {
    final List<_BadgeData> badges = <_BadgeData>[
      _BadgeData(
        icon: CupertinoIcons.flame_fill,
        label: 'Current',
        value: '${streak.currentStreak}',
        color: AppColors.streakOrange,
        earned: streak.currentStreak > 0,
      ),
      _BadgeData(
        icon: CupertinoIcons.star_fill,
        label: 'Longest',
        value: '${streak.longestStreak}',
        color: AppColors.streakAmber,
        earned: streak.longestStreak > 0,
      ),
      _BadgeData(
        icon: CupertinoIcons.calendar,
        label: 'This Month',
        value: '${streak.workoutDaysThisWeek}',
        color: AppColors.workoutGreen,
        earned: streak.workoutDaysThisWeek > 0,
      ),
    ];

    return Row(
      children: badges.map((_BadgeData badge) => Expanded(
        child: Padding(
          padding: EdgeInsets.only(
            right: badge != badges.last ? AppSpacing.space3 : 0,
          ),
          child: StreakBadge(
            icon: badge.icon,
            label: badge.label,
            value: badge.value,
            color: badge.color,
            earned: badge.earned,
          ),
        ),
      )).toList(),
    );
  }
}

class _BadgeData {
  final IconData icon;
  final String label;
  final String value;
  final Color color;
  final bool earned;

  _BadgeData({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
    required this.earned,
  });
}

class _WeeklyTargetCard extends ConsumerWidget {
  final StreakData streak;

  const _WeeklyTargetCard({required this.streak});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Container(
      padding: EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: isDark ? AppColors.surfaceElevatedDark : AppColors.surfaceElevated,
        borderRadius: BorderRadius.circular(AppShape.card),
        border: Border.all(
          color: isDark ? AppColors.borderDark : AppColors.border,
        ),
        boxShadow: AppShape.cardElevation,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Container(
                padding: EdgeInsets.all(AppSpacing.space2),
                decoration: BoxDecoration(
                  color: AppColors.workoutGreen.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(AppShape.radius2),
                ),
                child: const Icon(
                  CupertinoIcons.scope,
                  color: AppColors.workoutGreen,
                  size: 24,
                ),
              ),
              SizedBox(width: AppSpacing.space3),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    'Weekly Target',
                    style: AppTypography.bodySmall.copyWith(
                      color: isDark
                          ? AppColors.textMutedDark
                          : AppColors.textMuted,
                    ),
                  ),
                  Text(
                    '${streak.workoutDaysThisWeek} / ${streak.weeklyTarget} workouts',
                    style: AppTypography.titleLarge.copyWith(
                      fontWeight: FontWeight.bold,
                      color: isDark
                          ? AppColors.textPrimaryDark
                          : AppColors.textPrimary,
                    ),
                  ),
                ],
              ),
              const Spacer(),
              Container(
                padding: EdgeInsets.symmetric(
                  horizontal: AppSpacing.space3,
                  vertical: AppSpacing.space1,
                ),
                decoration: BoxDecoration(
                  color: streak.workoutDaysThisWeek >= streak.weeklyTarget
                      ? AppColors.streakAmber.withValues(alpha: 0.15)
                      : AppColors.workoutGreen.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(AppShape.badge),
                ),
                child: Text(
                  streak.workoutDaysThisWeek >= streak.weeklyTarget ? 'Achieved!' : 'In Progress',
                  style: AppTypography.labelSmall.copyWith(
                    fontWeight: FontWeight.w600,
                    color: streak.workoutDaysThisWeek >= streak.weeklyTarget
                        ? AppColors.streakAmber
                        : AppColors.workoutGreen,
                  ),
                ),
              ),
            ],
          ),

          SizedBox(height: AppSpacing.space4),

          ClipRRect(
            borderRadius: BorderRadius.circular(
              AppComponentTokens.progressTrackHeight / 2,
            ),
            child: LinearProgressIndicator(
              value: streak.weeklyTarget > 0
                  ? (streak.workoutDaysThisWeek / streak.weeklyTarget).clamp(0.0, 1.0)
                  : 0,
              minHeight: AppComponentTokens.progressTrackHeight,
              backgroundColor: isDark ? AppColors.borderDark : AppColors.border,
              valueColor: AlwaysStoppedAnimation<Color>(
                streak.workoutDaysThisWeek >= streak.weeklyTarget
                    ? AppColors.streakAmber
                    : AppColors.workoutGreen,
              ),
            ),
          ),

          SizedBox(height: AppSpacing.space3),

          // Quick actions
          Row(
            children: <Widget>[
              Expanded(
                child: CupertinoButton(
                  onPressed: () {
                    // TODO: Navigate to set weekly target
                  },
                  borderRadius: BorderRadius.circular(AppShape.radius2),
                  padding: EdgeInsets.symmetric(vertical: AppSpacing.space3),
                  color: isDark ? AppColors.stone800 : AppColors.stone100,
                  child: Text(
                    'Edit Target',
                    style: AppTypography.bodyMedium.copyWith(
                      fontWeight: FontWeight.w600,
                      color: isDark
                          ? AppColors.textPrimaryDark
                          : AppColors.textPrimary,
                    ),
                  ),
                ),
              ),
              SizedBox(width: AppSpacing.space3),
              Expanded(
                child: CupertinoButton.filled(
                  onPressed: () {
                    // TODO: Add rest day
                  },
                  borderRadius: BorderRadius.circular(AppShape.radius2),
                  padding: EdgeInsets.symmetric(vertical: AppSpacing.space3),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: <Widget>[
                      const Icon(CupertinoIcons.moon_stars_fill, size: 16),
                      SizedBox(width: AppSpacing.space1),
                      Text(
                        'Add Rest Day',
                        style: AppTypography.bodyMedium.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _GoalsCard extends ConsumerWidget {
  final DailyGoals goals;
  final VoidCallback onEdit;

  const _GoalsCard({required this.goals, required this.onEdit});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Container(
      padding: EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: isDark ? AppColors.surfaceElevatedDark : AppColors.surfaceElevated,
        borderRadius: BorderRadius.circular(AppShape.card),
        border: Border.all(
          color: isDark ? AppColors.borderDark : AppColors.border,
        ),
        boxShadow: AppShape.cardElevation,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: <Widget>[
              Row(
                children: <Widget>[
                  Container(
                    padding: EdgeInsets.all(AppSpacing.space2),
                    decoration: BoxDecoration(
                      color: AppColors.caloriesColor.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(AppShape.radius2),
                    ),
                    child: const Icon(
                      CupertinoIcons.scope,
                      color: AppColors.caloriesColor,
                      size: 24,
                    ),
                  ),
                  SizedBox(width: AppSpacing.space3),
                  Text(
                    'Daily Goals',
                    style: AppTypography.titleMedium.copyWith(
                      fontWeight: FontWeight.bold,
                      color: isDark
                          ? AppColors.textPrimaryDark
                          : AppColors.textPrimary,
                    ),
                  ),
                ],
              ),
              CupertinoButton(
                padding: EdgeInsets.zero,
                onPressed: onEdit,
                child: Text(
                  'Edit',
                  style: AppTypography.bodyMedium.copyWith(
                    fontWeight: FontWeight.w600,
                    color: AppColors.primaryResolved(context),
                  ),
                ),
              ),
            ],
          ),

          SizedBox(height: AppSpacing.space4),

          Row(
            children: <Widget>[
              Expanded(child: _GoalItem(
                label: 'Calories',
                value: '${goals.calories.round()}',
                unit: 'kcal',
                color: AppColors.caloriesColor,
                icon: CupertinoIcons.flame_fill,
              )),
              SizedBox(width: AppSpacing.space3),
              Expanded(child: _GoalItem(
                label: 'Protein',
                value: '${goals.protein.round()}',
                unit: 'g',
                color: AppColors.proteinColor,
                icon: CupertinoIcons.circle_fill,
              )),
            ],
          ),
          SizedBox(height: AppSpacing.space3),
          Row(
            children: <Widget>[
              Expanded(child: _GoalItem(
                label: 'Carbs',
                value: '${goals.carbs.round()}',
                unit: 'g',
                color: AppColors.carbsColor,
                icon: CupertinoIcons.circle_fill,
              )),
              SizedBox(width: AppSpacing.space3),
              Expanded(child: _GoalItem(
                label: 'Fat',
                value: '${goals.fat.round()}',
                unit: 'g',
                color: AppColors.fatColor,
                icon: CupertinoIcons.circle,
              )),
            ],
          ),
        ],
      ),
    );
  }
}

class _GoalItem extends StatelessWidget {
  final String label;
  final String value;
  final String unit;
  final Color color;
  final IconData icon;

  const _GoalItem({
    required this.label,
    required this.value,
    required this.unit,
    required this.color,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Container(
      padding: EdgeInsets.all(AppSpacing.space4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: isDark ? 0.15 : 0.08),
        borderRadius: BorderRadius.circular(AppShape.radius3),
        border: Border.all(color: color.withValues(alpha: 0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          Row(
            children: <Widget>[
              Icon(icon, color: color, size: 18),
              SizedBox(width: AppSpacing.space1),
              Text(
                label,
                style: AppTypography.bodySmall.copyWith(
                  color: isDark
                      ? AppColors.textMutedDark
                      : AppColors.textMuted,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
          SizedBox(height: AppSpacing.space2),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: <Widget>[
              Text(
                value,
                style: AppTypography.statValue.copyWith(
                  fontSize: 22,
                  color: color,
                ),
              ),
              SizedBox(width: AppSpacing.space1),
              Text(
                unit,
                style: AppTypography.bodySmall.copyWith(
                  color: isDark
                      ? AppColors.textMutedDark
                      : AppColors.textMuted,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ActionsCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    final List<_ActionItem> actions = <_ActionItem>[
      _ActionItem(
        icon: CupertinoIcons.arrow_counterclockwise,
        title: 'Reset Schedule',
        subtitle: 'Clear program start date',
        color: AppColors.restBlue,
        onTap: () {
          // TODO: Show confirmation dialog to reset schedule
        },
      ),
      _ActionItem(
        icon: CupertinoIcons.trash,
        title: 'Clear All Data',
        subtitle: 'Delete all logs and history',
        color: CupertinoColors.systemRed,
        isDestructive: true,
        onTap: () {
          // TODO: Show confirmation dialog to clear all data
        },
      ),
      _ActionItem(
        icon: CupertinoIcons.info,
        title: 'About',
        subtitle: 'App version and info',
        color: AppColors.primary,
        onTap: () {
          // TODO: Show about dialog
        },
      ),
    ];

    return Container(
      decoration: BoxDecoration(
        color: isDark ? AppColors.surfaceElevatedDark : AppColors.surfaceElevated,
        borderRadius: BorderRadius.circular(AppShape.card),
        border: Border.all(
          color: isDark ? AppColors.borderDark : AppColors.border,
        ),
        boxShadow: AppShape.cardElevation,
      ),
      child: Column(
        children: actions.asMap().entries.map((MapEntry<int, _ActionItem> entry) {
          final int index = entry.key;
          final _ActionItem action = entry.value;
          return _ActionTile(
            item: action,
            isLast: index == actions.length - 1,
          );
        }).toList(),
      ),
    );
  }
}

class _ActionItem {
  final IconData icon;
  final String title;
  final String subtitle;
  final Color color;
  final bool isDestructive;
  final VoidCallback onTap;

  _ActionItem({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.color,
    required this.onTap,
    this.isDestructive = false,
  });
}

class _ActionTile extends StatelessWidget {
  final _ActionItem item;
  final bool isLast;

  const _ActionTile({required this.item, required this.isLast});

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return CupertinoButton(
      onPressed: item.onTap,
      padding: EdgeInsets.zero,
      borderRadius: isLast
          ? BorderRadius.only(
              bottomLeft: Radius.circular(AppShape.card),
              bottomRight: Radius.circular(AppShape.card),
            )
          : BorderRadius.zero,
      child: Container(
        padding: EdgeInsets.all(AppSpacing.cardPadding),
        decoration: BoxDecoration(
          border: isLast
              ? null
              : Border(
                  bottom: BorderSide(
                    color: isDark ? AppColors.borderDark : AppColors.border,
                  ),
                ),
        ),
        child: Row(
          children: <Widget>[
            Container(
              padding: EdgeInsets.all(AppSpacing.space2),
              decoration: BoxDecoration(
                color: item.color.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(AppShape.radius2),
              ),
              child: Icon(
                item.icon,
                color: item.isDestructive ? CupertinoColors.systemRed : item.color,
                size: 22,
              ),
            ),
            SizedBox(width: AppSpacing.space4),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    item.title,
                    style: AppTypography.bodyLarge.copyWith(
                      fontWeight: FontWeight.w600,
                      color: item.isDestructive
                          ? CupertinoColors.systemRed
                          : isDark
                              ? AppColors.textPrimaryDark
                              : AppColors.textPrimary,
                    ),
                  ),
                  Text(
                    item.subtitle,
                    style: AppTypography.bodySmall.copyWith(
                      color: isDark
                          ? AppColors.textMutedDark
                          : AppColors.textMuted,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              CupertinoIcons.chevron_right,
              color: isDark
                  ? AppColors.textMutedDark
                  : AppColors.textMuted,
            ),
          ],
        ),
      ),
    );
  }
}

class _GoalsEditorModal extends ConsumerWidget {
  final DailyGoals goals;

  const _GoalsEditorModal({required this.goals});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return CupertinoPageScaffold(
      navigationBar: CupertinoNavigationBar(
        middle: const Text('Edit Goals'),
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
          padding: EdgeInsets.all(AppSpacing.screenPadding),
          children: <Widget>[
            _GoalEditorInput(
              label: 'Calories',
              value: goals.calories.toInt(),
              onChanged: (int v) => ref.read(goalsModalStateProvider.notifier).updateGoals(
                goals.copyWith(calories: v),
              ),
              icon: CupertinoIcons.flame_fill,
              color: AppColors.caloriesColor,
            ),
            _GoalEditorInput(
              label: 'Protein (g)',
              value: goals.protein.toInt(),
              onChanged: (int v) => ref.read(goalsModalStateProvider.notifier).updateGoals(
                goals.copyWith(protein: v),
              ),
              icon: CupertinoIcons.circle_fill,
              color: AppColors.proteinColor,
            ),
            _GoalEditorInput(
              label: 'Carbs (g)',
              value: goals.carbs.toInt(),
              onChanged: (int v) => ref.read(goalsModalStateProvider.notifier).updateGoals(
                goals.copyWith(carbs: v),
              ),
              icon: CupertinoIcons.circle_fill,
              color: AppColors.carbsColor,
            ),
            _GoalEditorInput(
              label: 'Fat (g)',
              value: goals.fat.toInt(),
              onChanged: (int v) => ref.read(goalsModalStateProvider.notifier).updateGoals(
                goals.copyWith(fat: v),
              ),
              icon: CupertinoIcons.circle,
              color: AppColors.fatColor,
            ),
            SizedBox(height: AppSpacing.space6),
            CupertinoButton.filled(
              onPressed: () {
                // TODO: Save goals via API
                Navigator.pop(context);
              },
              borderRadius: BorderRadius.circular(AppShape.button),
              child: const Text('Save Goals'),
            ),
          ],
        ),
      ),
    );
  }
}

class _GoalEditorInput extends StatefulWidget {
  final String label;
  final int value;
  final ValueChanged<int> onChanged;
  final IconData icon;
  final Color color;

  const _GoalEditorInput({
    required this.label,
    required this.value,
    required this.onChanged,
    required this.icon,
    required this.color,
  });

  @override
  State<_GoalEditorInput> createState() => _GoalEditorInputState();
}

class _GoalEditorInputState extends State<_GoalEditorInput> {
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
      padding: EdgeInsets.only(bottom: AppSpacing.space4),
      child: Row(
        children: <Widget>[
          Container(
            padding: EdgeInsets.all(AppSpacing.space3),
            decoration: BoxDecoration(
              color: widget.color.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(AppShape.radius2),
            ),
            child: Icon(widget.icon, color: widget.color, size: 24),
          ),
          SizedBox(width: AppSpacing.space4),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  widget.label,
                  style: AppTypography.bodySmall.copyWith(
                    color: isDark
                        ? AppColors.textMutedDark
                        : AppColors.textMuted,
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
                    color: isDark ? AppColors.stone800 : AppColors.stone100,
                    borderRadius: BorderRadius.circular(AppShape.input),
                    border: Border.all(
                      color: isDark ? AppColors.borderDark : AppColors.border,
                    ),
                  ),
                  padding: EdgeInsets.symmetric(
                    horizontal: AppSpacing.space4,
                    vertical: AppSpacing.space2,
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

class _SkeletonRow extends StatelessWidget {
  final int count;

  const _SkeletonRow({required this.count});

  @override
  Widget build(BuildContext context) {
    final bool isDark = Theme.of(context).brightness == Brightness.dark;

    return Row(
      children: List.generate(count, (int index) => Expanded(
        child: Container(
          margin: EdgeInsets.only(right: index == count - 1 ? 0 : AppSpacing.space3),
          height: 100,
          decoration: BoxDecoration(
            color: isDark ? AppColors.stone800 : AppColors.stone200,
            borderRadius: BorderRadius.circular(AppShape.card),
          ),
        ),
      )),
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
        color: isDark ? AppColors.stone800 : AppColors.stone200,
        borderRadius: BorderRadius.circular(AppShape.card),
      ),
    );
  }
}

class _ErrorRow extends StatelessWidget {
  const _ErrorRow();

  @override
  Widget build(BuildContext context) => Row(
      children: List.generate(3, (int index) => Expanded(
        child: Container(
          margin: EdgeInsets.only(right: index == 2 ? 0 : AppSpacing.space3),
          height: 100,
          decoration: BoxDecoration(
            color: AppColors.errorLight,
            borderRadius: BorderRadius.circular(AppShape.card),
            border: Border.all(color: AppColors.error),
          ),
        ),
      )),
    );
}

class _ErrorCard extends StatelessWidget {
  const _ErrorCard();

  @override
  Widget build(BuildContext context) => Container(
      padding: EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: AppColors.errorLight,
        borderRadius: BorderRadius.circular(AppShape.card),
        border: Border.all(color: AppColors.error),
      ),
      child: Row(
        children: <Widget>[
          Icon(
            CupertinoIcons.exclamationmark_triangle,
            color: AppColors.error,
          ),
          SizedBox(width: AppSpacing.space3),
          Expanded(
            child: Text(
              'Failed to load data',
              style: TextStyle(color: AppColors.error),
            ),
          ),
        ],
      ),
    );
}