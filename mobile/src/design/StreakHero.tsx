import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { colors, shape, spacing, typography } from './tokens';

export type ActivityStatus = 'workout' | 'rest' | 'none';

interface StreakHeroProps {
  currentStreak: number;
  longestStreak: number;
  activityByDate?: Record<string, ActivityStatus>;
  expanded?: boolean;
}

/** Fire-led consistency hero. Amber belongs to the current streak only. */
export function StreakHero({
  currentStreak,
  longestStreak,
  activityByDate = {},
  expanded = false,
}: StreakHeroProps) {
  const last7Days = Array.from({ length: 7 }, (_, index) =>
    dayjs().subtract(6 - index, 'day'),
  );
  const weeklyWorkouts = last7Days.filter(
    (date) => activityByDate[date.format('YYYY-MM-DD')] === 'workout',
  ).length;
  const weeklyRestDays = last7Days.filter(
    (date) => activityByDate[date.format('YYYY-MM-DD')] === 'rest',
  ).length;

  return (
    <View style={[styles.hero, expanded && styles.heroExpanded]}>
      <View style={styles.summaryRow}>
        <View style={styles.currentGroup}>
          <Ionicons
            name="flame"
            size={expanded ? 76 : 58}
            color={colors.accent}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          <View style={styles.currentCopy}>
            <Text
              style={[styles.currentValue, expanded && styles.currentValueExpanded]}
              accessibilityLabel={`${currentStreak} day current streak`}
            >
              {currentStreak}
            </Text>
            <Text style={styles.currentLabel}>CURRENT STREAK</Text>
            <Text style={styles.currentUnit}>
              {currentStreak === 1 ? 'day in motion' : 'days in motion'}
            </Text>
          </View>
        </View>

        <View style={styles.bestGroup}>
          <Text style={styles.bestLabel}>BEST EVER</Text>
          <View style={styles.bestValueRow}>
            <Text style={[styles.bestValue, expanded && styles.bestValueExpanded]}>
              {longestStreak}
            </Text>
            <Text style={styles.bestUnit}>{longestStreak === 1 ? 'day' : 'days'}</Text>
          </View>
          <Text style={styles.bestCaption}>all-time record</Text>
        </View>
      </View>

      <View style={styles.weekSection}>
        <View style={styles.weekHeader}>
          <Text style={styles.weekTitle}>LAST 7 DAYS</Text>
          <Text style={styles.weekRecap}>
            {weeklyWorkouts} {weeklyWorkouts === 1 ? 'workout' : 'workouts'} · {weeklyRestDays} rest
          </Text>
        </View>
        <View style={styles.weekRow}>
          {last7Days.map((date) => {
            const key = date.format('YYYY-MM-DD');
            const status = activityByDate[key] ?? 'none';
            const isToday = key === dayjs().format('YYYY-MM-DD');
            const icon =
              status === 'workout'
                ? 'flame'
                : status === 'rest'
                  ? 'shield-outline'
                  : 'remove';
            const iconColor =
              status === 'workout'
                ? colors.primaryCompleted
                : status === 'rest'
                  ? colors.restDay
                  : colors.textMuted;

            return (
              <View key={key} style={styles.dayColumn}>
                <View
                  style={[
                    styles.dayBadge,
                    status === 'workout' && styles.workoutBadge,
                    status === 'rest' && styles.restBadge,
                    isToday && styles.todayBadge,
                  ]}
                >
                  <Ionicons name={icon} size={expanded ? 18 : 16} color={iconColor} />
                </View>
                <Text style={[styles.dayLabel, isToday && styles.todayLabel]}>
                  {date.format('ddd').slice(0, 1)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
    padding: spacing.md,
  },
  heroExpanded: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  currentGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  currentCopy: {
    flexShrink: 1,
    minWidth: 0,
  },
  currentValue: {
    ...typography.displayLarge,
    fontSize: 64,
    lineHeight: 66,
    color: colors.textPrimary,
  },
  currentValueExpanded: {
    fontSize: 88,
    lineHeight: 90,
  },
  currentLabel: {
    ...typography.labelMedium,
    color: colors.accent,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  currentUnit: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  bestGroup: {
    flexShrink: 0,
    minWidth: 86,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingLeft: spacing.sm,
    borderLeftWidth: 1,
    borderLeftColor: colors.gridLine,
  },
  bestLabel: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  bestValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  bestValue: {
    ...typography.displaySmall,
    color: colors.textPrimary,
  },
  bestValueExpanded: {
    fontSize: 40,
    lineHeight: 44,
  },
  bestUnit: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  bestCaption: {
    ...typography.bodySmall,
    fontSize: 11,
    color: colors.textMuted,
  },
  weekSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  weekTitle: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    letterSpacing: 0.7,
  },
  weekRecap: {
    ...typography.bodySmall,
    fontSize: 12,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  dayColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: spacing.xs,
  },
  dayBadge: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.md,
  },
  workoutBadge: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primaryCompleted,
  },
  restBadge: {
    backgroundColor: colors.restDayTint,
    borderColor: colors.restDay,
  },
  todayBadge: {
    borderWidth: 2,
    borderColor: colors.textPrimary,
  },
  dayLabel: {
    ...typography.labelSmall,
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 0,
  },
  todayLabel: {
    color: colors.textPrimary,
  },
});
