import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { foodApi, workoutApi, streakApi } from '../../src/services/api';
import type { DailySummary, DailyGoals, Workout, StreakData } from '../../src/types';
import { today } from '../../src/utils/date';
import { INITIAL_SCHEDULE } from '../../src/constants/schedule';
import { safeGetItem, safeSetItem } from '../../src/utils/storage';

export default function DashboardScreen() {
  // --- Data state ---
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [goals, setGoals] = useState<DailyGoals | null>(null);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [loading, setLoading] = useState(true);

  // --- Schedule state (from AsyncStorage) ---
  const [schedule, setSchedule] = useState<typeof INITIAL_SCHEDULE>(INITIAL_SCHEDULE);
  const [scheduleLoaded, setScheduleLoaded] = useState(false);

  // --- Program start date (for Day 1..Day 7 cycle) ---
  const [programStartDate, setProgramStartDate] = useState<string>('');
  const [programStartLoaded, setProgramStartLoaded] = useState(false);

  // --- Goals modal state ---
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [goalsInput, setGoalsInput] = useState<DailyGoals>({ calories: 2000, protein: 150, carbs: 200, fat: 70 });
  const [savingGoals, setSavingGoals] = useState(false);

  // --- 30-day activity grid state ---
  const [activityGrid, setActivityGrid] = useState<Record<string, 'workout' | 'rest' | 'none'>>({});
  const [gridLoading, setGridLoading] = useState(true);

  const todayStr = today();
  const router = useRouter();

  // Load schedule from AsyncStorage on mount
  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const stored = await safeGetItem('workout_schedule');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length === 7) {
            setSchedule(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load schedule from storage:', e);
      } finally {
        setScheduleLoaded(true);
      }
    };
    loadSchedule();
  }, []);

  // Load program start date from AsyncStorage (initialize to today if not set)
  useEffect(() => {
    const loadProgramStartDate = async () => {
      try {
        const stored = await safeGetItem('program_start_date');
        if (stored) {
          setProgramStartDate(stored);
        } else {
          // First run: initialize to today
          const todayStr = dayjs().format('YYYY-MM-DD');
          setProgramStartDate(todayStr);
          await safeSetItem('program_start_date', todayStr);
        }
      } catch (e) {
        console.error('Failed to load program start date:', e);
        // Fallback to today
        const todayStr = dayjs().format('YYYY-MM-DD');
        setProgramStartDate(todayStr);
      } finally {
        setProgramStartLoaded(true);
      }
    };
    loadProgramStartDate();
  }, []);

  // --- Data fetching ---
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
    } catch (e) {
      console.error('Failed to load dashboard data:', e);
    } finally {
      setLoading(false);
    }
  }, [todayStr]);

  // Fetch 30-day activity for contribution grid
  const fetchActivityGrid = useCallback(async () => {
    setGridLoading(true);
    try {
      // Last 30 days including today
      const endDate = dayjs().endOf('day');
      const startDate = dayjs().subtract(29, 'days').startOf('day'); // 30 days total
      const dateFrom = startDate.format('YYYY-MM-DD');
      const dateTo = endDate.format('YYYY-MM-DD');

      const [workoutsRes, restDaysRes] = await Promise.all([
        workoutApi.list({ date_from: dateFrom, date_to: dateTo }),
        streakApi.getRestDays(dateFrom, dateTo),
      ]);

      const grid: Record<string, 'workout' | 'rest' | 'none'> = {};

      // Initialize all 30 days as 'none'
      for (let i = 0; i < 30; i++) {
        const d = startDate.add(i, 'days').format('YYYY-MM-DD');
        grid[d] = 'none';
      }

      // Mark workout days
      workoutsRes.forEach((w) => {
        if (w.date) grid[w.date] = 'workout';
      });

      // Mark rest days (rest day takes priority if both exist)
      restDaysRes.forEach((d) => {
        grid[d] = 'rest';
      });

      setActivityGrid(grid);
    } catch (e) {
      console.error('Failed to load activity grid:', e);
    } finally {
      setGridLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    fetchActivityGrid();
  }, [fetchAll, fetchActivityGrid]);

  // Refresh on focus (e.g., after logging food/workout from other tabs)
  useFocusEffect(
    useCallback(() => {
      fetchAll();
      fetchActivityGrid();
    }, [fetchAll, fetchActivityGrid])
  );

  // --- Goals modal handlers ---
  const openGoalsModal = () => {
    if (goals) {
      setGoalsInput(goals);
    }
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
    } catch (e) {
      console.error('Failed to update goals:', e);
      Alert.alert('Failed to save goals. Please try again.');
    } finally {
      setSavingGoals(false);
    }
  };

  // --- Render helpers ---
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      <View style={styles.skeletonStreakRow}>
        <View style={styles.skeletonStreakCard} />
        <View style={styles.skeletonStreakCard} />
      </View>
      <View style={styles.skeletonSection}>
        <View style={styles.skeletonRow} />
        <View style={styles.skeletonRow} />
        <View style={styles.skeletonRow} />
        <View style={styles.skeletonRow} />
      </View>
      <View style={styles.skeletonSection}>
        <View style={styles.skeletonRow} />
        <View style={styles.skeletonRow} />
      </View>
      <View style={styles.skeletonSection}>
        <View style={styles.skeletonGridRow} />
        <View style={styles.skeletonGridRow} />
        <View style={styles.skeletonGridRow} />
        <View style={styles.skeletonGridRow} />
        <View style={styles.skeletonGridRow} />
      </View>
    </View>
  );

  const renderStreakCards = () => {
    if (!streak) return null;

    return (
      <View style={styles.streakRow}>
        <View style={styles.streakCard}>
          <View style={styles.streakCardIconWrapper}>
            <Ionicons name="flame" size={28} color="#FF6B35" />
          </View>
          <View style={styles.streakCardContent}>
            <Text style={styles.streakLabel}>Current Streak</Text>
            <Text style={styles.streakValue}>{streak.current_streak} day{streak.current_streak !== 1 ? 's' : ''}</Text>
          </View>
        </View>
        <View style={styles.streakCard}>
          <View style={styles.streakCardIconWrapper}>
            <Ionicons name="trophy" size={28} color="#FFD700" />
          </View>
          <View style={styles.streakCardContent}>
            <Text style={styles.streakLabel}>Longest Streak</Text>
            <Text style={styles.streakValue}>{streak.longest_streak} day{streak.longest_streak !== 1 ? 's' : ''}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderNutritionSummary = () => {
    if (!goals || !summary) return null;

    const rows: { label: string; current: number; goal: number; unit: string; color: string }[] = [
      { label: 'Calories', current: summary.calories, goal: goals.calories, unit: 'kcal', color: '#FF6B35' },
      { label: 'Protein', current: summary.protein, goal: goals.protein, unit: 'g', color: '#007AFF' },
      { label: 'Carbs', current: summary.carbs, goal: goals.carbs, unit: 'g', color: '#34C759' },
      { label: 'Fat', current: summary.fat, goal: goals.fat, unit: 'g', color: '#FF9500' },
    ];

    return (
      <View style={styles.section}>
        <View style={styles.nutritionHeader}>
          <Text style={styles.sectionTitle}>Today's Nutrition</Text>
          <TouchableOpacity onPress={openGoalsModal} style={styles.goalsButton}>
            <Ionicons name="settings-outline" size={22} color="#007AFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.summaryCard}>
          {rows.map((row) => (
            <View key={row.label} style={styles.summaryRow}>
              <View style={styles.summaryLabel}>
                <Text style={styles.summaryLabelText}>{row.label}</Text>
                <Text style={styles.summaryValues}>
                  <Text style={[styles.currentValue, { color: row.color }]}>{row.current}</Text>
                  <Text style={styles.divider}> / </Text>
                  <Text style={styles.goalValue}>{row.goal}</Text>
                  <Text style={styles.unitText}>{row.unit}</Text>
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.min((row.current / row.goal) * 100, 100)}%`, backgroundColor: row.color },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderWorkoutSummary = () => {
    // Compute today's program day index (0..6) based on program_start_date
    // This ensures a new user ALWAYS starts on Day 1 (Push) regardless of calendar weekday
    // Formula: ((days since start) % 7 + 7) % 7 handles negative values safely
    let programDayIndex = 0;
    if (programStartLoaded && programStartDate) {
      const daysSinceStart = dayjs().startOf('day').diff(dayjs(programStartDate).startOf('day'), 'day');
      programDayIndex = ((daysSinceStart % 7) + 7) % 7;
    }

    // Get today's scheduled workout from AsyncStorage schedule (falls back to INITIAL_SCHEDULE)
    const scheduledDay = schedule[programDayIndex] || INITIAL_SCHEDULE[programDayIndex];
    const isRestDay = scheduledDay?.isRestDay ?? false;
    const scheduledFocus = scheduledDay?.focus ?? 'Workout';
    const dayLabel = scheduledDay?.label ?? `Day ${programDayIndex + 1}`; // Day 1..Day 7

    // Clean label without weekday prefix: "Day 1 • Push"
    const fullDayLabel = `${dayLabel} • ${scheduledFocus}`;

    const totalSets = workout?.exercises?.reduce((acc, ex) => acc + (ex.sets?.length || 0), 0) ?? 0;

    return (
      <View style={styles.section}>
        <View style={styles.workoutHeader}>
          <Text style={styles.sectionTitle}>Today's Workout</Text>
        </View>
        {workout ? (
          <TouchableOpacity
            style={styles.workoutCard}
            onPress={() => router.push('/(tabs)/workouts')}
            activeOpacity={0.8}
          >
            {/* Delete button in top-right */}
            <View style={styles.workoutCardTopRow}>
              <View style={styles.workoutCardHeader}>
                <View style={styles.workoutCardTitleRow}>
                  <Text style={styles.workoutName}>{workout.name || 'Workout'}</Text>
                  <Text style={styles.workoutDate}>{workout.date}</Text>
                </View>
                <View style={styles.workoutCardMeta}>
                  {/* Scheduled day indicator */}
                  <View style={[styles.scheduledDayBadge, { backgroundColor: scheduledDay?.color || '#007AFF' }]}>
                    <Text style={styles.scheduledDayBadgeText}>{fullDayLabel}</Text>
                  </View>
                  {(workout.duration_minutes ?? 0) > 0 && (
                    <Text style={styles.workoutDuration}>{workout.duration_minutes} min</Text>
                  )}
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={async () => {
                      if (workout.id) {
                        try {
                          await workoutApi.delete(workout.id);
                          fetchAll();
                        } catch (e) {
                          console.error('Failed to delete workout:', e);
                          Alert.alert('Failed to delete workout');
                        }
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close" size={18} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            {workout.exercises && workout.exercises.length > 0 ? (
              <Text style={styles.workoutSummaryText}>
                {workout.exercises.length} exercise{workout.exercises.length > 1 ? 's' : ''}{' '}
                {totalSets} set{totalSets !== 1 ? 's' : ''}
              </Text>
            ) : (
              <Text style={styles.emptyWorkoutText}>No exercises logged</Text>
            )}
          </TouchableOpacity>
        ) : (
          // Reminder Card: No workout logged yet - show scheduled workout
          <TouchableOpacity
            style={styles.workoutReminderCard}
            onPress={() => router.push('/(tabs)/workouts')}
            activeOpacity={0.8}
          >
            <View style={styles.workoutReminderIconWrapper}>
              <Ionicons
                name={isRestDay ? 'moon-outline' : 'barbell-outline'}
                size={32}
                color={isRestDay ? '#8E8E93' : '#FF6B35'}
              />
            </View>
            <View style={styles.workoutReminderContent}>
              <Text style={styles.workoutReminderTitle}>
                {isRestDay ? 'Scheduled Rest Day' : 'Workout Not Completed Yet'}
              </Text>
              <Text style={styles.workoutReminderSubtext}>
                {isRestDay
                  ? 'Tap to log light activity or rest'
                  : `Today's focus: ${scheduledFocus}`}
              </Text>
              {/* Scheduled day indicator on reminder card too */}
              <View style={[styles.reminderDayIndicator, { backgroundColor: scheduledDay?.color || '#007AFF' }]}>
                <Text style={styles.reminderDayIndicatorText}>{fullDayLabel}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#8E8E93" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // --- 30-Day Activity Grid ---
  const renderActivityGrid = () => {
    if (gridLoading) {
      return (
        <View style={styles.section}>
          <View style={styles.gridSkeleton}>
            {[0, 1, 2, 3, 4].map((row) => (
              <View key={row} style={styles.skeletonGridRow}>
                {[0, 1, 2, 3, 4, 5].map((col) => (
                  <View key={col} style={styles.skeletonGridCell} />
                ))}
              </View>
            ))}
          </View>
        </View>
      );
    }

    // Build 5 rows × 6 columns (30 days)
    // Days ordered oldest (top-left) to newest (bottom-right)
    const endDate = dayjs().endOf('day');
    const startDate = dayjs().subtract(29, 'days').startOf('day');
    const days: string[] = [];
    for (let i = 0; i < 30; i++) {
      days.push(startDate.add(i, 'days').format('YYYY-MM-DD'));
    }

    const rows: string[][] = [];
    for (let r = 0; r < 5; r++) {
      rows.push(days.slice(r * 6, r * 6 + 6));
    }

    const getCellColor = (status: 'workout' | 'rest' | 'none') => {
      switch (status) {
        case 'workout':
          return '#34C759'; // Green
        case 'rest':
          return '#007AFF'; // Blue
        default:
          return '#E5E5EA'; // Light gray
      }
    };

    const getStatusLabel = (status: 'workout' | 'rest' | 'none') => {
      switch (status) {
        case 'workout':
          return 'Workout';
        case 'rest':
          return 'Rest Day';
        default:
          return 'No activity';
      }
    };

    const handleCellPress = (dateStr: string) => {
      const status = activityGrid[dateStr] || 'none';
      const formattedDate = dayjs(dateStr).format('MMMM D, YYYY');
      const statusLabel = getStatusLabel(status);
      Alert.alert(
        formattedDate,
        statusLabel,
        [{ text: 'OK' }]
      );
    };

    return (
      <View style={styles.section}>
        <View style={styles.gridHeader}>
          <Text style={styles.sectionTitle}>Last 30 Days</Text>
          <Text style={styles.gridNote}>Rest days don't break your streak</Text>
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#34C759' }]} />
            <Text style={styles.legendText}>Workout</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#007AFF' }]} />
            <Text style={styles.legendText}>Rest Day</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#E5E5EA' }]} />
            <Text style={styles.legendText}>No Activity</Text>
          </View>
        </View>
        <View style={styles.gridContainer}>
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {row.map((dateStr, colIndex) => (
                <TouchableOpacity
                  key={`${rowIndex}-${colIndex}`}
                  style={[
                    styles.gridCell,
                    { backgroundColor: getCellColor(activityGrid[dateStr] || 'none') },
                  ]}
                  onPress={() => handleCellPress(dateStr)}
                  accessibilityLabel={`${dayjs(dateStr).format('MMMM D')} - ${getStatusLabel(activityGrid[dateStr] || 'none')}`}
                >
                  <Text style={styles.gridCellDay}>{dayjs(dateStr).format('D')}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderGoalsModal = () => (
    <Modal visible={goalsModalVisible} animationType="slide" transparent={true} onRequestClose={() => setGoalsModalVisible(false)}>
      <TouchableOpacity onPress={() => setGoalsModalVisible(false)} style={styles.modalOverlay} />
      <View style={styles.modalContainer}>
        <View style={styles.modalContentWrapper}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Daily Goals</Text>
            <TouchableOpacity onPress={() => setGoalsModalVisible(false)}>
              <Ionicons name="close" size={24} color="#8E8E93" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentInner}>
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Calories (kcal)</Text>
              <TextInput
                style={styles.modalInput}
                value={String(goalsInput.calories)}
                onChangeText={(t) => setGoalsInput({ ...goalsInput, calories: Math.max(500, Math.min(10000, parseInt(t) || 500)) })}
                keyboardType="numeric"
                placeholder="2000"
              />
            </View>
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Protein (g)</Text>
              <TextInput
                style={styles.modalInput}
                value={String(goalsInput.protein)}
                onChangeText={(t) => setGoalsInput({ ...goalsInput, protein: Math.max(20, Math.min(1000, parseInt(t) || 20)) })}
                keyboardType="numeric"
                placeholder="150"
              />
            </View>
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Carbs (g)</Text>
              <TextInput
                style={styles.modalInput}
                value={String(goalsInput.carbs)}
                onChangeText={(t) => setGoalsInput({ ...goalsInput, carbs: Math.max(20, Math.min(1000, parseInt(t) || 20)) })}
                keyboardType="numeric"
                placeholder="200"
              />
            </View>
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Fat (g)</Text>
              <TextInput
                style={styles.modalInput}
                value={String(goalsInput.fat)}
                onChangeText={(t) => setGoalsInput({ ...goalsInput, fat: Math.max(10, Math.min(1000, parseInt(t) || 10)) })}
                keyboardType="numeric"
                placeholder="70"
              />
            </View>
          </ScrollView>

          <TouchableOpacity style={[styles.logButton, savingGoals && styles.logButtonDisabled]} onPress={handleSaveGoals} disabled={savingGoals}>
            <Text style={styles.logButtonText}>{savingGoals ? 'Saving...' : 'Save Goals'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // --- Main render ---
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            <View style={styles.topSection}>
              {renderStreakCards()}
            </View>

            {renderNutritionSummary()}

            {renderWorkoutSummary()}

            {renderActivityGrid()}
          </ScrollView>
          {renderGoalsModal()}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    paddingTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonStreakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  skeletonStreakCard: {
    flex: 1,
    height: 100,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: '#E5E5EA',
  },
  skeletonSection: {
    marginBottom: 16,
  },
  skeletonRow: {
    height: 56,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
  },
  skeletonGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  skeletonGridCell: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#E5E5EA',
  },
  // Top streak section
  topSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  streakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  streakCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  streakCardIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#FFF5F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  streakCardContent: {
    alignItems: 'center',
  },
  streakLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  streakValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  // Sections
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  // Nutrition summary
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  summaryRow: {
    marginBottom: 16,
  },
  summaryLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  summaryLabelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  summaryValues: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currentValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  divider: {
    fontSize: 15,
    color: '#8E8E93',
  },
  goalValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  unitText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 2,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#E5E5EA',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  // Workout summary
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addWorkoutButton: {
    padding: 4,
  },
  workoutCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  emptyWorkoutCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  workoutCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  workoutCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  workoutCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  workoutName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  workoutDate: {
    fontSize: 13,
    color: '#8E8E93',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  workoutDuration: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '600',
  },
  workoutSummaryText: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 8,
  },
  emptyWorkoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 12,
    textAlign: 'center',
  },
  emptyWorkoutSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
    textAlign: 'center',
  },
  // Scheduled day badge on workout card
  scheduledDayBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scheduledDayBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
  },
  // Delete button
  deleteButton: {
    padding: 4,
    marginLeft: 4,
  },
  // Reminder card day indicator
  reminderDayIndicator: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  reminderDayIndicatorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  // Workout Reminder Card (when no workout logged)
  workoutReminderCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  workoutReminderIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#FFF5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutReminderContent: {
    flex: 1,
  },
  workoutReminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  workoutReminderSubtext: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  // 30-Day Activity Grid
  gridHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  gridNote: {
    fontSize: 13,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  gridContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  gridCell: {
    width: 36,
    height: 36,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCellDay: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF',
  },
  gridSkeleton: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E5EA',
  },
  // Nutrition header (title + gear icon)
  nutritionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalsButton: {
    padding: 4,
  },
  // Goals Modal
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContentWrapper: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    pointerEvents: 'auto',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  modalContent: {
    maxHeight: 400,
    flexGrow: 0,
  },
  modalContentInner: {
    padding: 20,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  modalInput: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    color: '#1C1C1E',
    backgroundColor: '#FFF',
  },
  logButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    alignItems: 'center',
  },
  logButtonDisabled: {
    opacity: 0.6,
  },
  logButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
  },
});