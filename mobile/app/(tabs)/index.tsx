import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { foodApi, streakApi, workoutApi } from '../../src/services/api';
import type { DailyGoals, DailySummary, StreakData, Workout } from '../../src/types';
import { today } from '../../src/utils/date';
import { INITIAL_SCHEDULE } from '../../src/constants/schedule';
import { safeGetItem, safeSetItem } from '../../src/utils/storage';
import { useBreakpoint } from '../../src/design/useBreakpoint';
import { colors, shape, spacing, typography } from '../../src/design/tokens';
import { Interactive, Panel, SectionHeading } from '../../src/design/Primitives';
import { StreakHero, type ActivityStatus } from '../../src/design/StreakHero';

export default function DashboardScreen() {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [goals, setGoals] = useState<DailyGoals | null>(null);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<typeof INITIAL_SCHEDULE>(INITIAL_SCHEDULE);
  const [programStartDate, setProgramStartDate] = useState('');
  const [programStartLoaded, setProgramStartLoaded] = useState(false);
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [goalsInput, setGoalsInput] = useState<DailyGoals>({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 70,
  });
  const [savingGoals, setSavingGoals] = useState(false);
  const [activityGrid, setActivityGrid] = useState<Record<string, ActivityStatus>>({});
  const [gridLoading, setGridLoading] = useState(true);

  const todayStr = today();
  const router = useRouter();
  const { width, isDesktop, contentWidth, pageGutter } = useBreakpoint();

  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const stored = await safeGetItem('workout_schedule');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length === 7) setSchedule(parsed);
        }
      } catch (error) {
        console.error('Failed to load schedule from storage:', error);
      }
    };
    loadSchedule();
  }, []);

  useEffect(() => {
    const loadProgramStartDate = async () => {
      try {
        const stored = await safeGetItem('program_start_date');
        if (stored) {
          setProgramStartDate(stored);
        } else {
          const start = dayjs().format('YYYY-MM-DD');
          setProgramStartDate(start);
          await safeSetItem('program_start_date', start);
        }
      } catch (error) {
        console.error('Failed to load program start date:', error);
        setProgramStartDate(dayjs().format('YYYY-MM-DD'));
      } finally {
        setProgramStartLoaded(true);
      }
    };
    loadProgramStartDate();
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryRes, workoutRes, streakRes, goalsRes] = await Promise.all([
        foodApi.getDailySummary(todayStr),
        workoutApi.list({ date_from: todayStr, date_to: todayStr }),
        streakApi.get(),
        foodApi.getGoals(),
      ]);
      setSummary(summaryRes);
      setWorkout(workoutRes[0] || null);
      setStreak(streakRes);
      setGoals(goalsRes);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [todayStr]);

  const fetchActivityGrid = useCallback(async () => {
    setGridLoading(true);
    try {
      const endDate = dayjs().endOf('day');
      const startDate = dayjs().subtract(29, 'days').startOf('day');
      const dateFrom = startDate.format('YYYY-MM-DD');
      const dateTo = endDate.format('YYYY-MM-DD');
      const [workoutsRes, restDaysRes] = await Promise.all([
        workoutApi.list({ date_from: dateFrom, date_to: dateTo }),
        streakApi.getRestDays(dateFrom, dateTo),
      ]);

      const grid: Record<string, ActivityStatus> = {};
      for (let index = 0; index < 30; index += 1) {
        grid[startDate.add(index, 'days').format('YYYY-MM-DD')] = 'none';
      }
      workoutsRes.forEach((item) => {
        if (item.date) grid[item.date] = 'workout';
      });
      restDaysRes.forEach((date) => {
        grid[date] = 'rest';
      });
      setActivityGrid(grid);
    } catch (error) {
      console.error('Failed to load activity grid:', error);
    } finally {
      setGridLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    fetchActivityGrid();
  }, [fetchAll, fetchActivityGrid]);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
      fetchActivityGrid();
    }, [fetchAll, fetchActivityGrid]),
  );

  const openGoalsModal = () => {
    if (goals) setGoalsInput(goals);
    setGoalsModalVisible(true);
  };

  const handleSaveGoals = async () => {
    setSavingGoals(true);
    try {
      await foodApi.updateGoals(goalsInput);
      const freshGoals = await foodApi.getGoals();
      const freshSummary = await foodApi.getDailySummary(todayStr);
      setGoals(freshGoals);
      setGoalsInput(freshGoals);
      setSummary(freshSummary);
      setGoalsModalVisible(false);
    } catch (error) {
      console.error('Failed to update goals:', error);
      Alert.alert('Failed to save goals. Please try again.');
    } finally {
      setSavingGoals(false);
    }
  };

  let programDayIndex = 0;
  if (programStartLoaded && programStartDate) {
    const daysSinceStart = dayjs()
      .startOf('day')
      .diff(dayjs(programStartDate).startOf('day'), 'day');
    programDayIndex = ((daysSinceStart % 7) + 7) % 7;
  }
  const scheduledDay = schedule[programDayIndex] || INITIAL_SCHEDULE[programDayIndex];
  const isRestDay = scheduledDay?.isRestDay ?? false;
  const scheduledFocus = scheduledDay?.focus ?? 'Workout';
  const dayLabel = scheduledDay?.label ?? `Day ${programDayIndex + 1}`;

  const showWorkoutDetails = () => {
    const plannedExercises = scheduledDay?.exercises?.map((exercise) => exercise.name) ?? [];
    Alert.alert(
      `${dayLabel} · ${scheduledFocus}`,
      workout
        ? `${workout.exercises?.length ?? 0} exercises logged today.`
        : plannedExercises.length > 0
          ? plannedExercises.join('\n')
          : isRestDay
            ? 'Recovery counts toward your streak. Add light activity from the Workouts tab.'
            : 'Open the Workouts tab to build today’s session.',
      [{ text: 'OK' }],
    );
  };

  const renderBoardHeader = () => (
    <View style={styles.boardHeader}>
      <View style={styles.boardTopRow}>
        <Text style={[styles.boardTitle, !isDesktop && styles.brandText]}>
          {isDesktop ? 'Today' : 'DeCal'}
        </Text>
        <Text style={styles.boardDate}>{dayjs().format('dddd, MMMM D')}</Text>
      </View>
      <View style={styles.boardRoute}>
        <Text style={styles.boardDay}>{dayLabel}</Text>
        <Text style={styles.boardSeparator}>/</Text>
        <Text style={styles.boardFocus} numberOfLines={1}>
          {isRestDay ? 'Recovery day' : scheduledFocus}
        </Text>
      </View>
    </View>
  );

  const renderNutritionSummary = (fill = false) => {
    if (!goals || !summary) return null;
    const metrics = [
      {
        label: 'Protein',
        current: summary.protein,
        goal: goals.protein,
        color: colors.restDay,
        unit: 'g',
      },
      {
        label: 'Carbs',
        current: summary.carbs,
        goal: goals.carbs,
        color: colors.primaryCompleted,
        unit: 'g',
      },
      {
        label: 'Fat',
        current: summary.fat,
        goal: goals.fat,
        color: colors.accent,
        unit: 'g',
      },
    ];
    const caloriesPct = Math.min((summary.calories / goals.calories) * 100, 100);

    return (
      <View style={[styles.section, fill && styles.fillSection]}>
        <SectionHeading
          title="Today's nutrition"
          description="Fuel for today's session"
          accessory={
            <Interactive
              onPress={openGoalsModal}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Edit daily nutrition goals"
            >
              <Ionicons name="options-outline" size={21} color={colors.textPrimary} />
            </Interactive>
          }
        />
        <Panel style={[styles.nutritionCard, fill && styles.fillCard]}>
          <View style={styles.caloriesBlock}>
            <View style={styles.caloriesHeader}>
              <Text style={styles.metricLabel}>CALORIES</Text>
              <Text style={styles.caloriesValue}>
                <Text style={styles.caloriesCurrent}>{summary.calories}</Text>
                <Text style={styles.caloriesGoal}> / {goals.calories} kcal</Text>
              </Text>
            </View>
            <View style={styles.progressTrackLarge}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${caloriesPct}%`, backgroundColor: colors.accent },
                ]}
              />
            </View>
          </View>
          <View style={styles.macrosRow}>
            {metrics.map((metric) => {
              const percentage = Math.min((metric.current / metric.goal) * 100, 100);
              return (
                <View key={metric.label} style={styles.metricColumn}>
                  <View style={styles.metricHeadingRow}>
                    <View style={[styles.metricDot, { backgroundColor: metric.color }]} />
                    <Text style={styles.metricLabel}>{metric.label.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.metricValue}>
                    <Text style={{ color: metric.color }}>{metric.current}</Text>
                    <Text style={styles.metricGoal}> / {metric.goal}{metric.unit}</Text>
                  </Text>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${percentage}%`, backgroundColor: metric.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </Panel>
      </View>
    );
  };

  const renderWorkoutSummary = (fill = false) => {
    const totalSets =
      workout?.exercises?.reduce((total, exercise) => total + (exercise.sets?.length || 0), 0) ?? 0;
    const status = workout ? 'COMPLETE' : isRestDay ? 'RECOVERY' : 'UP NEXT';
    const statusColor = workout
      ? colors.primaryCompleted
      : isRestDay
        ? colors.restDay
        : colors.accent;
    const plannedCount = scheduledDay?.exercises?.length ?? 0;

    return (
      <View style={[styles.section, fill && styles.fillSection]}>
        <SectionHeading
          title="Today's workout"
          description={`${dayLabel} · ${isRestDay ? 'Recovery' : scheduledFocus}`}
        />
        <Interactive
          style={[styles.workoutCard, fill && styles.fillCard]}
          onPress={() => router.push('/(tabs)/workouts')}
          onLongPress={showWorkoutDetails}
          delayLongPress={450}
          accessibilityRole="button"
          accessibilityLabel={`${status}. Open today's workout. Long press for details.`}
        >
          <View style={styles.workoutTopRow}>
            <View style={[styles.statusBadge, { borderColor: statusColor }]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.textSecondary} />
          </View>

          <View style={styles.workoutBody}>
            <Ionicons
              name={workout ? 'checkmark-circle-outline' : isRestDay ? 'moon-outline' : 'barbell-outline'}
              size={30}
              color={statusColor}
            />
            <View style={styles.workoutCopy}>
              <Text style={styles.workoutTitle} numberOfLines={2}>
                {workout?.name || (isRestDay ? 'Scheduled recovery' : `${scheduledFocus} training`)}
              </Text>
              <Text style={styles.workoutSubtitle}>
                {workout
                  ? `${workout.exercises?.length ?? 0} exercises · ${totalSets} sets logged`
                  : isRestDay
                    ? 'Rest or add light activity — both protect your streak.'
                    : `${plannedCount} planned ${plannedCount === 1 ? 'exercise' : 'exercises'} · tap to start`}
              </Text>
            </View>
          </View>

          <Text style={styles.workoutAction}>
            {workout ? 'Review session' : 'Open workout schedule'}
          </Text>
        </Interactive>
      </View>
    );
  };

  const showActivityDetails = (date: string, status: ActivityStatus) => {
    const statusLabel = status === 'workout' ? 'Workout completed' : status === 'rest' ? 'Rest day' : 'No activity';
    Alert.alert(dayjs(date).format('MMMM D, YYYY'), statusLabel, [{ text: 'OK' }]);
  };

  const renderActivityGrid = () => {
    const columns = isDesktop ? 10 : width < 360 ? 5 : 6;
    const days = Array.from({ length: 30 }, (_, index) =>
      dayjs().subtract(29 - index, 'day').format('YYYY-MM-DD'),
    );
    const rows = Array.from({ length: 30 / columns }, (_, index) =>
      days.slice(index * columns, index * columns + columns),
    );

    return (
      <View style={styles.section}>
        <SectionHeading
          title="Last 30 days"
          description="Workouts and recovery both keep your streak alive"
        />
        <View style={styles.legend}>
          {([
            ['Workout', colors.primaryCompleted],
            ['Rest day', colors.restDay],
            ['No activity', colors.gridLine],
          ] as const).map(([label, color]) => (
            <View key={label} style={styles.legendItem}>
              <View style={[styles.legendSwatch, { backgroundColor: color }]} />
              <Text style={styles.legendText}>{label}</Text>
            </View>
          ))}
        </View>
        <Panel style={styles.gridContainer}>
          {gridLoading
            ? rows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.gridRow}>
                  {row.map((date) => (
                    <View key={date} style={[styles.gridCell, styles.gridCellSkeleton]} />
                  ))}
                </View>
              ))
            : rows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.gridRow}>
                  {row.map((date) => {
                    const status = activityGrid[date] ?? 'none';
                    const backgroundColor =
                      status === 'workout'
                        ? colors.primaryCompleted
                        : status === 'rest'
                          ? colors.restDay
                          : colors.ground;
                    const foregroundColor = status === 'none' ? colors.textSecondary : colors.textInverse;
                    const isToday = date === todayStr;
                    return (
                      <Interactive
                        key={date}
                        style={[
                          styles.gridCell,
                          { backgroundColor },
                          isToday && styles.gridCellToday,
                        ]}
                        hoverStyle={styles.gridCellHover}
                        pressedStyle={styles.gridCellPressed}
                        onPress={() => showActivityDetails(date, status)}
                        onLongPress={() => showActivityDetails(date, status)}
                        delayLongPress={450}
                        accessibilityRole="button"
                        accessibilityLabel={`${dayjs(date).format('MMMM D')}: ${status}`}
                      >
                        <Text style={[styles.gridCellDay, { color: foregroundColor }]}>
                          {dayjs(date).format('D')}
                        </Text>
                      </Interactive>
                    );
                  })}
                </View>
              ))}
        </Panel>
      </View>
    );
  };

  const renderGoalsModal = () => (
    <Modal
      visible={goalsModalVisible}
      animationType="slide"
      transparent
      onRequestClose={() => setGoalsModalVisible(false)}
    >
      <TouchableOpacity
        onPress={() => setGoalsModalVisible(false)}
        style={styles.modalOverlay}
        accessibilityLabel="Close daily goals"
      />
      <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.modalContent, isDesktop && styles.modalContentDesktop]}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Daily goals</Text>
              <Text style={styles.modalSubtitle}>Set the targets your training needs</Text>
            </View>
            <Interactive
              onPress={() => setGoalsModalVisible(false)}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Close daily goals"
            >
              <Ionicons name="close" size={23} color={colors.textPrimary} />
            </Interactive>
          </View>
          <ScrollView contentContainerStyle={styles.modalFields}>
            {([
              ['Calories (kcal)', 'calories', 500, 10000, 500],
              ['Protein (g)', 'protein', 20, 1000, 20],
              ['Carbs (g)', 'carbs', 20, 1000, 20],
              ['Fat (g)', 'fat', 10, 1000, 10],
            ] as const).map(([label, key, min, max, fallback]) => (
              <View key={key} style={styles.modalField}>
                <Text style={styles.modalLabel}>{label}</Text>
                <TextInput
                  style={styles.modalInput}
                  value={String(goalsInput[key])}
                  onChangeText={(text) =>
                    setGoalsInput({
                      ...goalsInput,
                      [key]: Math.max(min, Math.min(max, parseInt(text, 10) || fallback)),
                    })
                  }
                  keyboardType="numeric"
                  placeholder={String(goalsInput[key])}
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            ))}
          </ScrollView>
          <Interactive
            style={styles.saveButton}
            onPress={handleSaveGoals}
            disabled={savingGoals}
            accessibilityRole="button"
          >
            <Text style={styles.saveButtonText}>{savingGoals ? 'Saving…' : 'Save goals'}</Text>
          </Interactive>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={[styles.skeleton, { maxWidth: contentWidth, paddingHorizontal: pageGutter }]}>
          <View style={styles.skeletonHeader} />
          <View style={styles.skeletonHero} />
          <View style={styles.skeletonCard} />
          <View style={styles.skeletonCard} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.contentFrame, { maxWidth: contentWidth, paddingHorizontal: pageGutter }]}>
          {renderBoardHeader()}
          <View style={styles.heroSection}>
            {streak ? (
              <StreakHero
                currentStreak={streak.current_streak}
                longestStreak={streak.longest_streak}
                activityByDate={activityGrid}
                expanded={isDesktop}
              />
            ) : null}
          </View>

          {isDesktop ? (
            <>
              <View style={styles.desktopRow}>
                {renderNutritionSummary(true)}
                {renderWorkoutSummary(true)}
              </View>
              {renderActivityGrid()}
            </>
          ) : (
            <>
              {renderNutritionSummary()}
              {renderWorkoutSummary()}
              {renderActivityGrid()}
            </>
          )}
        </View>
      </ScrollView>
      {renderGoalsModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
    paddingTop: spacing.sm,
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xl },
  contentFrame: {
    width: '100%',
    alignSelf: 'center',
  },
  boardHeader: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  boardTopRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  boardTitle: {
    ...typography.headlineLarge,
    color: colors.textPrimary,
  },
  // Same brand treatment as the desktop rail's DeCal wordmark.
  brandText: {
    fontSize: 26,
    lineHeight: 30,
    color: colors.primary,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: 'rgba(184, 242, 76, 0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  boardDate: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
  },
  boardRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  boardDay: {
    ...typography.titleLarge,
    color: colors.textPrimary,
  },
  boardSeparator: {
    ...typography.titleLarge,
    color: colors.textMuted,
  },
  boardFocus: {
    ...typography.titleLarge,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  heroSection: {
    marginBottom: spacing.lg,
  },
  desktopRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  fillSection: {
    flex: 1,
    minWidth: 0,
    marginBottom: spacing.lg,
  },
  fillCard: {
    flex: 1,
  },
  iconButton: {
    width: 48,
    height: 48,
    marginVertical: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.md,
    backgroundColor: colors.surface,
  },
  nutritionCard: {
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  caloriesBlock: {
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gridLine,
  },
  caloriesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  caloriesValue: {
    fontVariant: ['tabular-nums'],
  },
  caloriesCurrent: {
    ...typography.displaySmall,
    color: colors.accent,
  },
  caloriesGoal: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  progressTrackLarge: {
    height: 10,
    backgroundColor: colors.gridLine,
    borderRadius: shape.radius.sm,
    overflow: 'hidden',
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.gridLine,
    borderRadius: shape.radius.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: shape.radius.sm,
  },
  macrosRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  metricColumn: {
    flex: 1,
    minWidth: 0,
    gap: spacing.sm,
  },
  metricHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metricLabel: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    letterSpacing: 0.7,
  },
  metricValue: {
    ...typography.labelLarge,
    color: colors.textPrimary,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  metricGoal: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  workoutCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
    padding: spacing.md,
    minHeight: 174,
    justifyContent: 'space-between',
  },
  workoutTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderWidth: 1,
    borderRadius: shape.radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    ...typography.labelSmall,
    letterSpacing: 0.7,
  },
  workoutBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.md,
  },
  workoutCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  workoutTitle: {
    ...typography.titleLarge,
    color: colors.textPrimary,
  },
  workoutSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  workoutAction: {
    ...typography.labelMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  gridContainer: {
    padding: spacing.sm,
    gap: 6,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 6,
  },
  gridCell: {
    flex: 1,
    minWidth: 0,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.sm,
  },
  gridCellToday: {
    borderWidth: 2,
    borderColor: colors.textPrimary,
  },
  gridCellHover: {
    borderColor: colors.primary,
    opacity: 0.88,
  },
  gridCellPressed: {
    opacity: 0.68,
  },
  gridCellDay: {
    ...typography.labelMedium,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  gridCellSkeleton: {
    backgroundColor: colors.gridLine,
    borderColor: colors.gridLine,
  },
  modalOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(8,11,15,0.78)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    pointerEvents: 'box-none',
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopLeftRadius: shape.radius.card,
    borderTopRightRadius: shape.radius.card,
    paddingBottom: spacing.lg,
    maxHeight: '88%',
  },
  modalContentDesktop: {
    width: 560,
    maxWidth: '100%',
    borderRadius: shape.radius.card,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    ...typography.headlineSmall,
    color: colors.textPrimary,
  },
  modalSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalFields: {
    padding: spacing.md,
  },
  modalField: {
    marginBottom: spacing.md,
  },
  modalLabel: {
    ...typography.labelMedium,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  modalInput: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.md,
    paddingHorizontal: spacing.md,
    ...typography.bodyLarge,
    color: colors.textPrimary,
    backgroundColor: colors.ground,
    fontVariant: ['tabular-nums'],
  },
  saveButton: {
    minHeight: 52,
    marginHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: shape.radius.md,
  },
  saveButtonText: {
    ...typography.bodyLarge,
    color: colors.textInverse,
    fontWeight: '700',
  },
  skeleton: {
    width: '100%',
    alignSelf: 'center',
    gap: spacing.lg,
    paddingTop: spacing.lg,
  },
  skeletonHeader: {
    width: '58%',
    height: 56,
    backgroundColor: colors.gridLine,
    borderRadius: shape.radius.md,
  },
  skeletonHero: {
    height: 220,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
  },
  skeletonCard: {
    height: 150,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: shape.radius.card,
  },
});
