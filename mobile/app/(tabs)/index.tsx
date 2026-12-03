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
import { useBreakpoint } from '../../src/design/useBreakpoint';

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
  const { isDesktop, contentWidth, pageGutter } = useBreakpoint();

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

  // Status-first board header — the first thing read on desktop or mobile.
  const renderBoardHeader = () => {
    let programDayIndex = 0;
    if (programStartLoaded && programStartDate) {
      const daysSinceStart = dayjs().startOf('day').diff(dayjs(programStartDate).startOf('day'), 'day');
      programDayIndex = ((daysSinceStart % 7) + 7) % 7;
    }
    const scheduledDay = schedule[programDayIndex] || INITIAL_SCHEDULE[programDayIndex];
    const isRestDay = scheduledDay?.isRestDay ?? false;
    const scheduledFocus = scheduledDay?.focus ?? 'Workout';
    const dayLabel = scheduledDay?.label ?? `Day ${programDayIndex + 1}`;

    const status = workout ? 'COMPLETE' : isRestDay ? 'RECOVERY' : 'UP NEXT';
    const statusColor = workout ? '#57E08A' : isRestDay ? '#6BA8FF' : '#FFB020';

    return (
      <View style={styles.boardHeader}>
        <View style={styles.boardTopRow}>
          <View style={[styles.boardTitleGroup, !isDesktop && styles.boardTitleGroupCompact]}>
            <Text style={styles.boardTitle}>TODAY</Text>
            <Text style={styles.boardDate}>{dayjs().format('dddd, MMMM D')}</Text>
          </View>
          <View style={[styles.boardStatusPill, { borderColor: statusColor }]}>
            <View style={[styles.boardStatusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.boardStatusText, { color: statusColor }]}>{status}</Text>
          </View>
        </View>
        <View style={styles.boardRoute}>
          <Text style={styles.boardDay}>{dayLabel}</Text>
          <Text style={styles.boardSeparator}>•</Text>
          <Text style={styles.boardFocus}>{isRestDay ? 'Recovery day' : scheduledFocus}</Text>
        </View>
      </View>
    );
  };

  const renderStreakCards = () => {
    if (!streak) return null;

    // Build last 7 days (including today) for the 7-day status row
    const last7Days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      last7Days.push(dayjs().subtract(i, 'days').format('YYYY-MM-DD'));
    }
    const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    // Compute weekly recap: count workouts and rest days in last 7 days
    let weeklyWorkouts = 0;
    let weeklyRestDays = 0;
    last7Days.forEach((dateStr) => {
      const status = activityGrid[dateStr] || 'none';
      if (status === 'workout') weeklyWorkouts++;
      else if (status === 'rest') weeklyRestDays++;
    });

    return (
      <View style={styles.streakSplitCard}>
        {/* Left column - BEST STREAK (larger multi-tone gold hero) */}
        <View style={styles.streakLeftColumn}>
          {/* Hero zone - warm-gold surface tint per streakHeroTint token */}
          <View style={styles.streakHeroWrapper}>
            {/* 54x54 circular badge with single amber flame (design token) */}
            <View style={styles.streakBestIconWrapper}>
              <Ionicons name="flame" size={28} color="#FFB020" />
            </View>
            <Text style={styles.streakBestValue}>{streak.longest_streak}</Text>
            <Text style={styles.streakBestLabel}>BEST STREAK</Text>
            <Text style={styles.streakAllTimePillText}>ALL-TIME</Text>
          </View>
        </View>

        {/* Right column - CURRENT STREAK + Weekly Recap + 7-Day Strip */}
        <View style={styles.streakRightColumn}>
          {/* Current streak header - no duplicate flame icon */}
          <View style={styles.streakCurrentHeader}>
            <View style={styles.streakCurrentInfo}>
              <Text style={styles.streakCurrentValue}>{streak.current_streak}</Text>
              <Text style={styles.streakCurrentLabel}>CURRENT STREAK</Text>
              <Text style={styles.streakCurrentSubtext}>
                {streak.current_streak === 1 ? 'day' : 'days'}
              </Text>
            </View>
          </View>

          {/* Weekly recap line */}
          <Text style={styles.streakWeeklyRecap}>
            {weeklyWorkouts} {weeklyWorkouts === 1 ? 'workout' : 'workouts'} · {weeklyRestDays} rest
          </Text>

          {/* 7-day horizontal status row */}
          <View style={styles.streakWeekRow}>
            {last7Days.map((dateStr, idx) => {
              const status = activityGrid[dateStr] || 'none';
              const isToday = dateStr === todayStr;

              // Use design tokens from .impeccable.md
              let iconName = 'ellipse-outline';
              let iconColor = '#A9BAC4';  // noneActivity icon (slate-500)
              let badgeBg = '#2A3948';    // noneActivity token (trackEmpty/slate-200)
              let badgeBorder = '#2A3948';

              if (status === 'workout') {
                badgeBg = '#241A0A';      // flameTint token
                iconName = 'flame';
                iconColor = '#57E08A';    // workoutDone token
                badgeBorder = '#7A5410';
              } else if (status === 'rest') {
                badgeBg = '#0E1C33';
                iconName = 'shield-outline';
                iconColor = '#6BA8FF';    // restDay token
                badgeBorder = '#0E1C33';
              }

              const badgeStyle = isToday
                ? [styles.streakWeekBadge, styles.streakWeekBadgeToday, { backgroundColor: badgeBg, borderColor: badgeBorder }]
                : [styles.streakWeekBadge, { backgroundColor: badgeBg, borderColor: badgeBorder }];

              return (
                <View key={dateStr} style={styles.streakWeekBadgeWrapper}>
                  <View style={badgeStyle}>
                    <Ionicons name={iconName as any} size={10} color={iconColor} />
                  </View>
                  <Text style={styles.streakWeekDayLabel}>{dayLabels[idx]}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    );
  };

  const renderNutritionSummary = () => {
    if (!goals || !summary) return null;

    const caloriesPct = Math.min((summary.calories / goals.calories) * 100, 100);
    const proteinPct = Math.min((summary.protein / goals.protein) * 100, 100);
    const carbsPct = Math.min((summary.carbs / goals.carbs) * 100, 100);
    const fatPct = Math.min((summary.fat / goals.fat) * 100, 100);

    return (
      <View style={styles.section}>
        <View style={styles.nutritionHeader}>
          <Text style={styles.sectionTitle}>Today's Nutrition</Text>
          <TouchableOpacity onPress={openGoalsModal} style={styles.goalsButton}>
            <Ionicons name="settings-outline" size={22} color="#F2F6F7" />
          </TouchableOpacity>
        </View>
        <View style={styles.summaryCard}>
          {/* Calories - full width bar at top */}
          <View style={styles.caloriesRow}>
            <View style={styles.caloriesLabelRow}>
              <Text style={styles.summaryLabelText}>Calories</Text>
              <Text style={styles.caloriesValueRow}>
                <Text style={[styles.currentValue, { color: '#FFB020' }]}>{summary.calories}</Text>
                <Text style={styles.divider}> / </Text>
                <Text style={styles.goalValue}>{goals.calories}</Text>
                <Text style={styles.unitText}> kcal</Text>
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${caloriesPct}%`, backgroundColor: '#FFB020' },
                ]}
              />
            </View>
          </View>

          {/* Macros - 3 column horizontal row */}
          <View style={styles.macrosRow}>
            {/* Protein */}
            <View style={styles.macroColumn}>
              <Text style={[styles.macroLabel, { color: '#6BA8FF' }]}>Protein</Text>
              <View style={styles.macroProgressTrack}>
                <View
                  style={[
                    styles.macroProgressFill,
                    { width: `${proteinPct}%`, backgroundColor: '#6BA8FF' },
                  ]}
                />
              </View>
              <Text style={[styles.macroValue, { color: '#6BA8FF' }]}>
                {summary.protein} / {goals.protein}g
              </Text>
            </View>

            {/* Carbs */}
            <View style={styles.macroColumn}>
              <Text style={[styles.macroLabel, { color: '#57E08A' }]}>Carbs</Text>
              <View style={styles.macroProgressTrack}>
                <View
                  style={[
                    styles.macroProgressFill,
                    { width: `${carbsPct}%`, backgroundColor: '#57E08A' },
                  ]}
                />
              </View>
              <Text style={[styles.macroValue, { color: '#57E08A' }]}>
                {summary.carbs} / {goals.carbs}g
              </Text>
            </View>

            {/* Fat */}
            <View style={styles.macroColumn}>
              <Text style={[styles.macroLabel, { color: '#FFB020' }]}>Fat</Text>
              <View style={styles.macroProgressTrack}>
                <View
                  style={[
                    styles.macroProgressFill,
                    { width: `${fatPct}%`, backgroundColor: '#FFB020' },
                  ]}
                />
              </View>
              <Text style={[styles.macroValue, { color: '#FFB020' }]}>
                {summary.fat} / {goals.fat}g
              </Text>
            </View>
          </View>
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
    // Standardized badge colors: green for workout days, blue for rest days
    // Orange (#FFB020) reserved strictly for streaks/calories per design tokens
    const badgeColor = isRestDay ? '#6BA8FF' : '#57E08A';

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
            {/* Header: name/date on left, badge + duration on right (delete removed from badge area) */}
            <View style={styles.workoutCardHeader}>
              <View style={styles.workoutCardTitleRow}>
                <Text style={styles.workoutName}>{workout.name || 'Workout'}</Text>
                <Text style={styles.workoutDate}>{workout.date}</Text>
              </View>
              <View style={styles.workoutCardMeta}>
                {/* Scheduled day indicator - standardized green (workout) / blue (rest) */}
                <View style={[styles.scheduledDayBadge, { backgroundColor: badgeColor }]}>
                  <Text style={styles.scheduledDayBadgeText}>{fullDayLabel}</Text>
                </View>
                {(workout.duration_minutes ?? 0) > 0 && (
                  <Text style={styles.workoutDuration}>{workout.duration_minutes} min</Text>
                )}
              </View>
            </View>
            {workout.exercises && workout.exercises.length > 0 ? (
              <Text style={styles.workoutSummaryText}>
                {workout.exercises.length} exercise{workout.exercises.length > 1 ? 's' : ''} · {totalSets} set{totalSets !== 1 ? 's' : ''}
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
                color={isRestDay ? '#C2D0D8' : '#F2F6F7'}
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
              {/* Scheduled day indicator on reminder card too - standardized colors */}
              <View style={[styles.reminderDayIndicator, { backgroundColor: badgeColor }]}>
                <Text style={styles.reminderDayIndicatorText}>{fullDayLabel}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#C2D0D8" />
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
          return '#57E08A'; // Completed workout emerald
        case 'rest':
          return '#6BA8FF'; // Rest day calm blue
        default:
          return '#2A3948'; // No activity / track empty
      }
    };

    const getCellTextColor = (status: 'workout' | 'rest' | 'none') => {
      switch (status) {
        case 'workout':
        case 'rest':
          return '#111720'; // White text on dark cells
        default:
          return '#F2F6F7'; // Dark text on light "no activity" cells for outdoor readability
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
            <View style={[styles.legendDot, { backgroundColor: '#57E08A' }]} />
            <Text style={styles.legendText}>Workout</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#6BA8FF' }]} />
            <Text style={styles.legendText}>Rest Day</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#2A3948' }]} />
            <Text style={styles.legendText}>No Activity</Text>
          </View>
        </View>
        <View style={styles.gridContainer}>
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {row.map((dateStr, colIndex) => {
                const status = activityGrid[dateStr] || 'none';
                const cellBg = getCellColor(status);
                const cellTextColor = getCellTextColor(status);
                return (
                  <TouchableOpacity
                    key={`${rowIndex}-${colIndex}`}
                    style={[
                      styles.gridCell,
                      { backgroundColor: cellBg },
                    ]}
                    onPress={() => handleCellPress(dateStr)}
                    accessibilityLabel={`${dayjs(dateStr).format('MMMM D')} - ${getStatusLabel(status)}`}
                  >
                    <Text style={[styles.gridCellDay, { color: cellTextColor }]}>{dayjs(dateStr).format('D')}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderGoalsModal = () => (
    <Modal visible={goalsModalVisible} animationType="slide" transparent={true} onRequestClose={() => setGoalsModalVisible(false)}>
      <TouchableOpacity onPress={() => setGoalsModalVisible(false)} style={styles.modalOverlay} />
      <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Daily Goals</Text>
            <TouchableOpacity onPress={() => setGoalsModalVisible(false)}>
              <Ionicons name="close" size={24} color="#A9BAC4" />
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
            <View style={[styles.contentFrame, { maxWidth: contentWidth, paddingHorizontal: pageGutter }]}>
              {renderBoardHeader()}

              {isDesktop ? (
                <View style={styles.desktopColumns}>
                  <View style={styles.desktopMain}>
                    <View style={styles.topSection}>
                      {renderStreakCards()}
                    </View>
                    {renderNutritionSummary()}
                    {renderActivityGrid()}
                  </View>
                  <View style={styles.desktopSide}>
                    {renderWorkoutSummary()}
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.topSection}>
                    {renderStreakCards()}
                  </View>
                  {renderNutritionSummary()}
                  {renderWorkoutSummary()}
                  {renderActivityGrid()}
                </>
              )}
            </View>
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
    backgroundColor: '#080B0F',
    paddingTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  contentFrame: {
    width: '100%',
    alignSelf: 'center',
  },
  boardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948',
    paddingBottom: 18,
    marginBottom: 20,
  },
  boardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  boardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    flexShrink: 1,
  },
  boardTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#F2F6F7',
    letterSpacing: -0.6,
  },
  boardDate: {
    fontSize: 15,
    color: '#A9BAC4',
  },
  boardTitleGroupCompact: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 2,
  },
  boardStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  boardStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  boardStatusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  boardRoute: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginTop: 10,
  },
  boardDay: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F2F6F7',
  },
  boardSeparator: {
    fontSize: 18,
    color: '#64748B',
  },
  boardFocus: {
    fontSize: 22,
    fontWeight: '600',
    color: '#C2D0D8',
  },
  desktopColumns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  desktopMain: {
    flex: 2,
    minWidth: 0,
  },
  desktopSide: {
    flex: 1,
    minWidth: 0,
    maxWidth: 380,
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonStreakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  skeletonStreakCard: {
    flex: 1,
    height: 92,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: '#2A3948',
  },
  skeletonSection: {
    marginBottom: 12,
  },
  skeletonRow: {
    height: 52,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: '#2A3948',
  },
  skeletonGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  skeletonGridCell: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#2A3948',
  },
  // Top streak section
  topSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  // Unified split streak card - row layout, no vertical divider
  streakSplitCard: {
    backgroundColor: '#111720',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingVertical: 16,
    paddingHorizontal: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  // Left column - BEST STREAK hero (equal visual weight)
  streakLeftColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  // Hero zone for BEST STREAK - subtle warm-gold surface tint with rounded corners
  streakHeroWrapper: {
    padding: 12,
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#1E1609',
    borderRadius: 14,
  },
  // 54x54 circular badge with single amber flame (design tokens: amber + amberTint)
  streakBestIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#241A0A', // amberTint
    borderWidth: 1.5,
    borderColor: '#7A5410',
    shadowColor: '#FFB020', // amber
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Significantly larger best streak number
  streakBestValue: {
    fontSize: 38,
    fontWeight: '800',
    color: '#F2F6F7',
    fontVariant: ['tabular-nums'],
    lineHeight: 42,
  },
  // BEST STREAK label - consolidated to label token (13px, 600, uppercase, 0.5 letterSpacing)
  streakBestLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // ALL-TIME label (minimal, subtle)
  streakAllTimePillText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#8195A3', // Subtle slate for minimal look
    letterSpacing: 0.5,
    marginTop: 4,
  },
  // Right column - CURRENT STREAK + Weekly Recap + 7-Day Strip (equal visual weight)
  streakRightColumn: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingRight: 8, // Comfortable right padding so 7 badges stay inside card bounds
  },
  // Current streak header row (icon + text)
  streakCurrentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  // Current streak text info
  streakCurrentInfo: {
    gap: 2,
  },
  // Bold current streak counter
  streakCurrentValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F2F6F7',
    fontVariant: ['tabular-nums'],
    lineHeight: 30,
  },
  // CURRENT STREAK label - consolidated to label token (13px, 600, uppercase, 0.5 letterSpacing)
  streakCurrentLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // Dynamic day/days subtext
  streakCurrentSubtext: {
    fontSize: 10,
    fontWeight: '500',
    color: '#A9BAC4',
    marginTop: 2,
  },
  // Weekly recap line (11px, tabular-nums)
  streakWeeklyRecap: {
    fontSize: 11,
    fontWeight: '500',
    color: '#A9BAC4',
    fontVariant: ['tabular-nums'],
    lineHeight: 14,
    marginTop: 6,
  },
  // 7-day horizontal status row
  streakWeekRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: 4, // Tighter gap so 7 badges fit comfortably with right padding
    marginTop: 6,
    flexWrap: 'nowrap',
  },
  streakWeekBadgeWrapper: {
    alignItems: 'center',
    gap: 2,
    flexShrink: 1,
    minWidth: 0,
  },
  streakWeekBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0, // Badge itself stays fixed size
  },
  streakWeekBadgeToday: {
    borderWidth: 2,
  },
  streakWeekDayLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#A9BAC4',
    lineHeight: 11,
  },
  // Sections
  section: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F2F6F7',
    marginBottom: 10,
  },
  // Nutrition summary
  summaryCard: {
    backgroundColor: '#111720',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  // Calories row (full width)
  caloriesRow: {
    marginBottom: 12,
  },
  caloriesLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  caloriesValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  // Macros row (3 columns horizontal)
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  macroColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  // Macro labels (Protein, Carbs, Fat) - consolidated to label token (13px, 600, uppercase, 0.5 letterSpacing)
  macroLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
    color: '#C2D0D8',
  },
  macroProgressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#2A3948',
    borderRadius: 9999,
    overflow: 'hidden',
    marginBottom: 6,
  },
  macroProgressFill: {
    height: '100%',
    borderRadius: 9999,
  },
  macroValue: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  // Legacy styles (kept for compatibility)
  summaryRow: {
    marginBottom: 14,
  },
  summaryLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  summaryLabelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7',
  },
  summaryValues: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currentValue: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    fontSize: 15,
    color: '#C2D0D8',
  },
  goalValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#F2F6F7',
  },
  unitText: {
    fontSize: 12,
    color: '#C2D0D8',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#2A3948',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 9999,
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
    backgroundColor: '#111720',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  emptyWorkoutCard: {
    backgroundColor: '#111720',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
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
    gap: 12,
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
    flex: 1,
  },
  workoutName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F2F6F7',
  },
  workoutDate: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A9BAC4',
    fontVariant: ['tabular-nums'],
  },
  workoutDuration: {
    fontSize: 12,
    color: '#F2F6F7',
    fontWeight: '600',
  },
  workoutSummaryText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#C2D0D8',
    fontVariant: ['tabular-nums'],
    marginTop: 8,
  },
  emptyWorkoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F2F6F7',
    marginTop: 10,
    textAlign: 'center',
  },
  emptyWorkoutSubtext: {
    fontSize: 13,
    color: '#C2D0D8',
    marginTop: 3,
    textAlign: 'center',
  },
  // Scheduled day badge on workout card
  scheduledDayBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  scheduledDayBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#080B0F',
  },
  // Delete button
  deleteButton: {
    padding: 4,
    marginLeft: 4,
  },
  // Reminder card day indicator
  reminderDayIndicator: {
    marginTop: 6,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  reminderDayIndicatorText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#080B0F',
  },
  // Workout Reminder Card (when no workout logged)
  workoutReminderCard: {
    backgroundColor: '#111720',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  workoutReminderIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#080B0F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutReminderContent: {
    flex: 1,
  },
  workoutReminderTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F2F6F7',
  },
  workoutReminderSubtext: {
    fontSize: 12,
    color: '#A9BAC4',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  // 30-Day Activity Grid
  gridHeader: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    marginBottom: 10,
  },
  gridNote: {
    fontSize: 12,
    color: '#A9BAC4',
    fontStyle: 'normal',
    marginRight: 0,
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
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  // Legend labels (Workout, Rest Day, No Activity) - consolidated to label token (13px, 600, uppercase, 0.5 letterSpacing)
  legendText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  gridContainer: {
    backgroundColor: '#10161E',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  gridCell: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCellDay: {
    fontSize: 11,
    fontWeight: '600',
    color: '#080B0F',
  },
  gridSkeleton: {
    backgroundColor: '#10161E',
    borderRadius: 14,
    padding: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948',
  },
  // Nutrition header (title + gear icon)
  nutritionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14, // Increased for clean clearance from content below
    paddingRight: 4,
  },
  goalsButton: {
    padding: 4,
  },
  // Goals Modal
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContentDesktop: {
    width: 560,
    maxWidth: '100%',
    borderRadius: 16,
    borderBottomWidth: 1,
    maxHeight: '85%',
    minHeight: 0,
    flex: 0,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContentWrapper: {
    backgroundColor: '#111720',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 28,
    pointerEvents: 'auto',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2A3948',
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#F2F6F7',
  },
  modalContent: {
    maxHeight: 380,
    flexGrow: 0,
  },
  modalContentInner: {
    padding: 18,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7',
    marginBottom: 6,
  },
  modalInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#2A3948',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 17,
    color: '#F2F6F7',
    backgroundColor: '#111720',
  },
  logButton: {
    marginHorizontal: 18,
    marginTop: 6,
    paddingVertical: 14,
    backgroundColor: '#F2F6F7',
    borderRadius: 12,
    alignItems: 'center',
  },
  logButtonDisabled: {
    opacity: 0.6,
  },
  logButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#080B0F',
  },
});