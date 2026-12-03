/// Streak card widget showing current streak, longest streak, and weekly target.
library;

import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/design_tokens.dart';
import '../../../data/models/streak.dart';

class StreakCard extends ConsumerWidget {
  final StreakData streak;

  const StreakCard({required this.streak, super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ThemeData theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: isDark
              ? <Color>[const Color(0xFF1E293B), const Color(0xFF0F172A)]
              : <Color>[Colors.white, Colors.grey.shade50],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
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
                  color: AppColors.streakOrange.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  CupertinoIcons.flame_fill,
                  color: AppColors.streakOrange,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(
                    'Current Streak',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: CupertinoColors.inactiveGray,
                    ),
                  ),
                  Text(
                    '${streak.currentStreak} ${streak.currentStreak == 1 ? 'day' : 'days'}',
                    style: theme.textTheme.headlineMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: AppColors.streakOrange,
                    ),
                  ),
                ],
              ),
              const Spacer(),
              // Longest streak badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.streakAmber.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: <Widget>[
                    const Icon(
                      CupertinoIcons.star_fill,
                      color: AppColors.streakAmber,
                      size: 14,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      'Best: ${streak.longestStreak}',
                      style: theme.textTheme.bodySmall?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: AppColors.streakAmber,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),

          const SizedBox(height: 16),

          // Divider
          Divider(
            color: isDark ? Colors.grey.shade700 : Colors.grey.shade200,
            height: 1,
          ),

          const SizedBox(height: 16),

          // Weekly target progress
          Row(
            children: <Widget>[
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Row(
                      children: <Widget>[
                        Text(
                          'Weekly Target',
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: CupertinoColors.inactiveGray,
                          ),
                        ),
                        const Spacer(),
                        Text(
                          '${streak.workoutDaysThisWeek}/${streak.weeklyTarget} days',
                          style: theme.textTheme.bodySmall?.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: streak.weeklyTarget > 0
                            ? streak.workoutDaysThisWeek / streak.weeklyTarget
                            : 0,
                        minHeight: 8,
                        backgroundColor: isDark ? Colors.grey.shade700 : Colors.grey.shade200,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          streak.workoutDaysThisWeek >= streak.weeklyTarget
                              ? AppColors.streakAmber
                              : AppColors.workoutGreen,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              // Rest days this week
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                decoration: BoxDecoration(
                  color: AppColors.restBlue.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(
                  children: <Widget>[
                    const Icon(
                      CupertinoIcons.moon_stars_fill,
                      color: AppColors.restBlue,
                      size: 20,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${streak.restDaysThisWeek}',
                      style: theme.textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.restBlue,
                      ),
                    ),
                    Text(
                      'Rest Days',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: CupertinoColors.inactiveGray,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}