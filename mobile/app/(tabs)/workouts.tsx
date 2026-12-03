import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Keyboard,
  Alert,
} from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { workoutApi } from '../../src/services/api';
import type { Exercise, ScheduleDay, ScheduleExercise } from '../../src/types';
import { today } from '../../src/utils/date';
import { INITIAL_SCHEDULE, PREMADE_TEMPLATES } from '../../src/constants/schedule';
import {
  ExercisePickerModal,
  SetsRepsSheet,
  isLightActivity,
} from '../../src/components/WorkoutScheduleModals';
import { safeGetItem, safeSetItem } from '../../src/utils/storage';
import { useBreakpoint } from '../../src/design/useBreakpoint';
import { colors } from '../../src/design/tokens';

type HoverPressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  focusStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
};

function HoverPressable({
  style,
  hoverStyle,
  focusStyle,
  pressedStyle,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  android_ripple = { color: colors.gridLine },
  ...props
}: HoverPressableProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      android_ripple={android_ripple}
      onHoverIn={(event) => {
        setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        onHoverOut?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={({ pressed }) => [
        style,
        hovered && !props.disabled && hoverStyle,
        focused && styles.controlFocused,
        focused && focusStyle,
        pressed && styles.controlPressed,
        pressed && pressedStyle,
      ]}
    />
  );
}

export default function WorkoutsScreen() {
  // --- Data state ---
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Schedule state (persisted via AsyncStorage) ---
  const [schedule, setSchedule] = useState<ScheduleDay[]>(INITIAL_SCHEDULE);
  const [scheduleLoaded, setScheduleLoaded] = useState(false);
  const [expandedDayIndex, setExpandedDayIndex] = useState<number | null>(null);

  // --- Program start date (for Day 1..Day 7 cycle) ---
  const [programStartDate, setProgramStartDate] = useState<string>('');
  const [programStartLoaded, setProgramStartLoaded] = useState(false);

  // --- Computed: today's active program day index (0..6) ---
  const currentDayIndex = React.useMemo(() => {
    if (!programStartLoaded || !programStartDate) return 0;
    const daysSinceStart = dayjs().startOf('day').diff(dayjs(programStartDate).startOf('day'), 'day');
    return ((daysSinceStart % 7) + 7) % 7;
  }, [programStartLoaded, programStartDate]);

  // Load schedule from AsyncStorage on mount
  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const stored = await safeGetItem('workout_schedule');
        if (stored) {
          const parsed = JSON.parse(stored);
          // Validate it's a proper 7-day schedule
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

  // Save schedule to AsyncStorage whenever it changes
  useEffect(() => {
    if (scheduleLoaded) {
      safeSetItem('workout_schedule', JSON.stringify(schedule)).catch((e) =>
        console.error('Failed to save schedule:', e)
      );
    }
  }, [schedule, scheduleLoaded]);

  // --- Load program start date from AsyncStorage (initialize to today if not set) ---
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

  // --- Touch-and-hold day swap state ---
  const [swapSourceIndex, setSwapSourceIndex] = useState<number | null>(null);

  // --- Modals/sheets ---
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerDayIndex, setPickerDayIndex] = useState<number | null>(null);
  const [pickerShowLightOnly, setPickerShowLightOnly] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetDayIndex, setSheetDayIndex] = useState<number | null>(null);
  const [sheetExerciseIndex, setSheetExerciseIndex] = useState<number | null>(null);
  const todayStr = today();
  const { isDesktop, contentWidth, pageGutter } = useBreakpoint();

  // --- Schedule sanitization on mount: enforce exactly 7 days (Day 1–Day 7) ---
  // Also ensure workout days (Push/Legs/Pull) have premade exercises; if file-backed
  // storage has a valid label structure but empty exercises, rehydrate from INITIAL_SCHEDULE.
  useEffect(() => {
    if (!scheduleLoaded) return;
    const hasCorrectLength = schedule.length === 7;
    const hasCorrectLabels = schedule.every((d, i) => d.label === `Day ${i + 1}` && d.dayOfWeek === i);
    // Workout days that should have premade exercises: Day 1 (Push), Day 3 (Legs), Day 5 (Pull)
    const workoutDayIndices = [0, 2, 4];
    const hasPremadeExercises = workoutDayIndices.every((i) => {
      const day = schedule[i];
      return day && !day.isRestDay && day.exercises && day.exercises.length > 0;
    });
    if (!hasCorrectLength || !hasCorrectLabels || !hasPremadeExercises) {
      console.warn('[schedule] Sanitization triggered: resetting to INITIAL_SCHEDULE', {
        hasCorrectLength,
        hasCorrectLabels,
        hasPremadeExercises,
        schedule: schedule.map((d) => ({ label: d.label, isRestDay: d.isRestDay, exerciseCount: d.exercises?.length })),
      });
      setSchedule(INITIAL_SCHEDULE);
      setExpandedDayIndex(null);
      setSwapSourceIndex(null);
    }
  }, [scheduleLoaded]);

  // --- Reset schedule to premade default ---
  const handleResetSchedule = async () => {
    Alert.alert(
      'Reset Schedule to Default?',
      'This will replace your current 7-day schedule with the premade Push/Legs/Pull + 4 Rest Days. Your custom days will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setSchedule(INITIAL_SCHEDULE);
            setExpandedDayIndex(null);
            setSwapSourceIndex(null);
            try {
              await safeSetItem('workout_schedule', JSON.stringify(INITIAL_SCHEDULE));
            } catch (e) {
              console.error('Failed to save reset schedule:', e);
            }
          },
        },
      ]
    );
  };

  // --- Helpers ---
  const toggleDayExpanded = (index: number) => {
    setExpandedDayIndex((prev) => (prev === index ? null : index));
  };

  const addExerciseToDay = (dayIndex: number, exercise: Exercise) => {
    // Capture the current exercise count to compute the new exercise's index
    const currentExerciseCount = schedule[dayIndex]?.exercises.length ?? 0;
    const day = schedule[dayIndex];
    const isRestDay = day?.isRestDay ?? false;
    // Default to minutes mode for cardio or when adding to a Rest Day
    const isCardio = exercise.muscle_group === 'cardio' || isLightActivity(exercise.name);
    const defaultMode = isRestDay || isCardio ? 'minutes' : 'sets';
    const defaultMinutes = isRestDay || isCardio ? 20 : 0;
    const defaultSets = defaultMode === 'sets' ? 3 : 1;
    const defaultReps = defaultMode === 'sets' ? 10 : defaultMinutes;

    setSchedule((prev) => {
      const day = prev[dayIndex];
      const newExercise: ScheduleExercise = {
        exerciseId: exercise.id,
        name: exercise.name,
        sets: defaultSets,
        reps: defaultReps,
        repsDisplay: defaultMode === 'minutes' ? `${defaultMinutes} mins` : undefined,
        muscleGroup: exercise.muscle_group,
        equipment: exercise.equipment,
        orderIndex: day.exercises.length,
      };
      // Keep isRestDay as-is when adding activity to a Rest Day
      const updatedDay = { ...day, exercises: [...day.exercises, newExercise] };
      return prev.map((d, i) => (i === dayIndex ? updatedDay : d));
    });
    // Close picker first, then open sets/reps sheet for the new exercise
    setPickerVisible(false);
    setPickerDayIndex(null);
    // Use setTimeout to ensure state updates are processed; use captured count for index
    setTimeout(() => {
      setSheetDayIndex(dayIndex);
      setSheetExerciseIndex(currentExerciseCount); // index of newly added exercise
      setSheetVisible(true);
    }, 0);
  };

  const removeExerciseFromDay = (dayIndex: number, exerciseIndex: number) => {
    setSchedule((prev) => {
      const day = prev[dayIndex];
      const updatedExercises = day.exercises.filter((_, i) => i !== exerciseIndex);
      return prev.map((d, i) => (i === dayIndex ? { ...d, exercises: updatedExercises } : d));
    });
  };

  const editExerciseSetsReps = (dayIndex: number, exerciseIndex: number) => {
    const ex = schedule[dayIndex].exercises[exerciseIndex];
    if (!ex) return;
    setSheetDayIndex(dayIndex);
    setSheetExerciseIndex(exerciseIndex);
    setSheetVisible(true);
  };

  const handleSetsRepsChange = (sets: number, reps: number) => {
    if (sheetDayIndex === null || sheetExerciseIndex === null) return;
    setSchedule((prev) => {
      const day = prev[sheetDayIndex];
      const exercise = day.exercises[sheetExerciseIndex];
      if (!exercise) return prev;
      // Detect minutes mode: if exercise already has repsDisplay, or muscleGroup is cardio, or it's a rest day
      const isMinutesMode = exercise.repsDisplay != null || exercise.muscleGroup === 'cardio' || day.isRestDay;
      const updatedExercises = day.exercises.map((ex, i) =>
        i === sheetExerciseIndex
          ? {
              ...ex,
              sets,
              reps,
              // Set repsDisplay for minutes mode (e.g., "20 mins")
              repsDisplay: isMinutesMode ? `${reps} mins` : undefined,
            }
          : ex
      );
      return prev.map((d, i) => (i === sheetDayIndex ? { ...d, exercises: updatedExercises } : d));
    });
  };

  const closeSheet = () => {
    setSheetVisible(false);
    setSheetDayIndex(null);
    setSheetExerciseIndex(null);
  };

  const openPickerForDay = (dayIndex: number) => {
    const day = schedule[dayIndex];
    setPickerDayIndex(dayIndex);
    setPickerShowLightOnly(day.isRestDay);
    setPickerVisible(true);
  };

  const handlePickerSelect = (exercise: Exercise) => {
    if (pickerDayIndex !== null) {
      addExerciseToDay(pickerDayIndex, exercise);
    }
    // Picker closes inside addExerciseToDay via setPickerVisible(false)
  };

  const closePicker = () => {
    setPickerVisible(false);
    setPickerDayIndex(null);
  };

  // Allow fallback to all exercises if light-activity filter yields no results
  const handlePickerFallback = () => {
    setPickerShowLightOnly(false);
  };

  // --- Touch-and-hold day swap ---
  const handleDayLongPress = (index: number) => {
    setSwapSourceIndex(index);
  };

  const handleDayPress = (index: number) => {
    if (swapSourceIndex !== null) {
      if (swapSourceIndex === index) {
        // Tap same day = cancel
        setSwapSourceIndex(null);
      } else {
        // Swap the two days
        setSchedule((prev) => {
          const arr = [...prev];
          [arr[swapSourceIndex], arr[index]] = [arr[index], arr[swapSourceIndex]];
          // Keep day labels sequential (Day 1...Day 7) based on position
          return arr.map((d, i) => ({
            ...d,
            dayOfWeek: i,
            label: `Day ${i + 1}`,
            fullLabel: `Day ${i + 1}`,
          }));
        });
        // Adjust expanded index
        setExpandedDayIndex((prev) => {
          if (prev === null) return null;
          if (prev === swapSourceIndex) return index;
          if (prev === index) return swapSourceIndex;
          return prev;
        });
        setSwapSourceIndex(null);
      }
    } else {
      // Normal tap: toggle expand
      toggleDayExpanded(index);
    }
  };

  const cancelSwap = () => {
    setSwapSourceIndex(null);
  };

  // Apply premade template (Push/Legs/Pull) to a day
  const applyTemplate = (dayIndex: number, templateKey: keyof typeof PREMADE_TEMPLATES) => {
    const template = PREMADE_TEMPLATES[templateKey];
    setSchedule((prev) => {
      const day = prev[dayIndex];
      const updatedDay = { ...day, exercises: template, isRestDay: false, focus: templateKey };
      return prev.map((d, i) => (i === dayIndex ? updatedDay : d));
    });
    // Collapse the day after applying
    setExpandedDayIndex(null);
  };

  // Toggle between Rest Day and Training Day
  const toggleDayType = (dayIndex: number) => {
    setSchedule((prev) => {
      const day = prev[dayIndex];
      if (day.isRestDay) {
        // Switch to Training Day - apply Push premade template by default
        const pushTemplate = PREMADE_TEMPLATES.Push;
        return prev.map((d, i) =>
          i === dayIndex
            ? {
                ...d,
                isRestDay: false,
                focus: 'Push',
                color: '#57E08A', // workoutDone token
                exercises: pushTemplate,
              }
            : d
        );
      } else {
        // Switch to Rest Day - clear exercises, set rest styling
        return prev.map((d, i) =>
          i === dayIndex
            ? {
                ...d,
                isRestDay: true,
                focus: 'Rest',
                color: '#6BA8FF', // restDay token
                exercises: [],
              }
            : d
        );
      }
    });
  };

  // --- Log Workout from schedule (POST /api/workouts) ---
  const logWorkoutFromDay = async (dayIndex: number) => {
    // Guard: only allow logging on the current active program day
    if (dayIndex !== currentDayIndex) {
      Alert.alert('Only today\'s day can be logged');
      return;
    }

    const day = schedule[dayIndex];
    if (day.exercises.length === 0) {
      Alert.alert('Add at least one exercise before logging');
      return;
    }

    Keyboard.dismiss();
    try {
      const fallbackName = day.focus || day.fullLabel;
      const workoutData = {
        name: fallbackName,
        date: todayStr,
        exercises: day.exercises.map((ex) => {
          // If repsDisplay exists (e.g., "20 mins"), it's a minutes-mode activity
          // Send sets: 1, reps: minutes to satisfy API validation
          if (ex.repsDisplay) {
            const minutes = parseInt(ex.repsDisplay.replace(/\D/g, ''), 10) || ex.reps;
            return {
              exercise_id: ex.exerciseId,
              sets: Array.from({ length: 1 }, () => ({ reps: minutes, weight_kg: 0 })),
            };
          }
          // Regular sets/reps mode
          return {
            exercise_id: ex.exerciseId,
            sets: Array.from({ length: ex.sets }, () => ({ reps: ex.reps, weight_kg: 0 })),
          };
        }),
      };

      await workoutApi.create(workoutData);

      Alert.alert(day.isRestDay ? 'Rest activity logged!' : 'Workout logged!');
    } catch (e) {
      console.error('Failed to log workout:', e);
      const msg = e instanceof Error ? e.message : 'Failed to log workout. Please try again.';
      Alert.alert(msg);
    }
  };

  // --- Data fetching (exercises only for picker) ---
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const exercisesRes = await workoutApi.listExercises();
      setExercises(exercisesRes);
    } catch (e) {
      console.error('Failed to load exercises:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, [fetchAll])
  );

  // --- Render helpers ---
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skeletonRow} />
      ))}
    </View>
  );

  const renderExerciseRow = (day: ScheduleDay, dayIndex: number, ex: ScheduleExercise, exIdx: number) => {
    const setsReps = day.isRestDay
      ? ex.repsDisplay || `${ex.sets} × ${ex.reps}`
      : `${ex.sets} × ${ex.repsDisplay || ex.reps}`;

    return (
      <View
        key={`${ex.exerciseId}-${exIdx}`}
        style={[styles.exerciseRow, exIdx === day.exercises.length - 1 && styles.exerciseRowLast]}
      >
        <View style={styles.exerciseSummaryRow}>
          <View style={styles.exerciseInfo}>
            <Text style={styles.exerciseName} numberOfLines={2} ellipsizeMode="tail">
              {ex.name}
            </Text>
            <View style={styles.exerciseMeta}>
              {ex.muscleGroup && (
                <Text style={styles.exerciseMetaText}>
                  {ex.muscleGroup.charAt(0).toUpperCase() + ex.muscleGroup.slice(1)}
                </Text>
              )}
              {ex.equipment && <Text style={styles.exerciseMetaText}>{ex.equipment}</Text>}
            </View>
          </View>
          <Text style={styles.setsRepsBadge}>{setsReps}</Text>
        </View>
        <View style={styles.exerciseActions}>
          <HoverPressable
            style={styles.actionIcon}
            hoverStyle={styles.controlHover}
            onPress={() => editExerciseSetsReps(dayIndex, exIdx)}
            accessibilityLabel={`Edit sets and reps for ${ex.name}`}
          >
            <Ionicons name="create-outline" size={20} color={colors.textPrimary} />
          </HoverPressable>
          <HoverPressable
            style={styles.actionIcon}
            hoverStyle={styles.controlHover}
            onPress={() => removeExerciseFromDay(dayIndex, exIdx)}
            accessibilityLabel={`Remove ${ex.name}`}
          >
            <Ionicons name="trash-outline" size={20} color={colors.destructive} />
          </HoverPressable>
        </View>
      </View>
    );
  };

  const renderDayCard = ({ item, index }: { item: ScheduleDay; index: number }) => {
    const isExpanded = expandedDayIndex === index;
    const exerciseCount = item.exercises.length;
    const isSwapSource = swapSourceIndex === index;
    const isCurrentDay = index === currentDayIndex;
    const statusColor = item.isRestDay ? colors.restDay : colors.primaryCompleted;

    return (
      <View
        key={index}
        style={[
          styles.dayCard,
          isCurrentDay && { borderColor: statusColor },
          isSwapSource && styles.dayCardSwapSource,
          isDesktop && styles.dayCardDesktop,
        ]}
      >
        {/* Only this header handles expand and the existing long-press swap action. */}
        <HoverPressable
          style={styles.dayCardHeader}
          hoverStyle={styles.controlHover}
          onPress={() => handleDayPress(index)}
          onLongPress={() => handleDayLongPress(index)}
          accessibilityState={{ expanded: isExpanded }}
          accessibilityLabel={`${item.label}, ${item.focus}. ${isExpanded ? 'Collapse' : 'Expand'} day. Long press to swap.`}
        >
          <View style={[styles.dayNumberBox, isCurrentDay && { borderColor: statusColor }]}>
            <Text style={[styles.dayNumber, isCurrentDay && { color: statusColor }]}>{index + 1}</Text>
          </View>
          <View style={styles.dayInfo}>
            <Text style={styles.dayLabel}>{item.label}</Text>
            <View style={styles.dayStatusLine}>
              <View style={[styles.dayColorDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.dayFocus, { color: statusColor }]} numberOfLines={1}>
                {item.focus}
              </Text>
              <Text style={styles.exerciseCount} numberOfLines={1}>
                {item.isRestDay
                  ? exerciseCount > 0
                    ? `${exerciseCount} ${exerciseCount === 1 ? 'activity' : 'activities'}`
                    : 'Recovery'
                  : `${exerciseCount} ${exerciseCount === 1 ? 'exercise' : 'exercises'}`}
              </Text>
            </View>
          </View>
          <View style={styles.dayCardRight}>
            {isCurrentDay && <Text style={[styles.todayBadge, { color: statusColor }]}>Today</Text>}
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </View>
        </HoverPressable>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.dayTypeToggle}>
              <HoverPressable
                style={[
                  styles.dayTypeToggleOption,
                  !item.isRestDay && styles.dayTypeToggleOptionActive,
                ]}
                hoverStyle={!item.isRestDay ? styles.selectedControlHover : styles.controlHover}
                onPress={() => toggleDayType(index)}
                accessibilityState={{ selected: !item.isRestDay }}
              >
                <Text
                  style={[
                    styles.dayTypeToggleText,
                    !item.isRestDay && styles.dayTypeToggleTextActive,
                  ]}
                >
                  Training Day
                </Text>
              </HoverPressable>
              <HoverPressable
                style={[
                  styles.dayTypeToggleOption,
                  item.isRestDay && styles.dayTypeToggleOptionRestActive,
                ]}
                hoverStyle={item.isRestDay ? styles.selectedControlHover : styles.controlHover}
                onPress={() => toggleDayType(index)}
                accessibilityState={{ selected: item.isRestDay }}
              >
                <Text
                  style={[
                    styles.dayTypeToggleText,
                    item.isRestDay && styles.dayTypeToggleTextActive,
                  ]}
                >
                  Rest Day
                </Text>
              </HoverPressable>
            </View>

            {item.isRestDay ? (
              <View style={styles.restDayContent}>
                {item.exercises.length > 0 && (
                  <View style={styles.exerciseList}>
                    {item.exercises.map((ex, exIdx) => renderExerciseRow(item, index, ex, exIdx))}
                  </View>
                )}
                <Text style={styles.restDayNote}>
                  {item.exercises.length > 0
                    ? 'Light activity keeps this recovery day flexible.'
                    : 'Recovery is scheduled. Add light activity if you move today.'}
                </Text>
                <HoverPressable
                  style={styles.addButton}
                  hoverStyle={styles.primaryButtonHover}
                  onPress={() => openPickerForDay(index)}
                >
                  <Ionicons name="add" size={20} color={colors.textInverse} />
                  <Text style={styles.addButtonText}>Add Activity</Text>
                </HoverPressable>
                {item.exercises.length > 0 && (
                  <>
                    <HoverPressable
                      style={[styles.logRestButton, !isCurrentDay && styles.logButtonDisabled]}
                      hoverStyle={isCurrentDay ? styles.restButtonHover : styles.controlHover}
                      onPress={() => logWorkoutFromDay(index)}
                      disabled={!isCurrentDay}
                    >
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={20}
                        color={isCurrentDay ? colors.textInverse : colors.textMuted}
                      />
                      <Text style={[styles.logRestButtonText, !isCurrentDay && styles.logButtonTextDisabled]}>
                        Log Rest Activity
                      </Text>
                    </HoverPressable>
                    {!isCurrentDay && <Text style={styles.notCurrentDayNote}>Only today&apos;s day can be logged</Text>}
                  </>
                )}
              </View>
            ) : (
              <View style={styles.trainingDayContent}>
                {item.exercises.length === 0 ? (
                  <View style={styles.emptyExercises}>
                    <Text style={styles.emptyExercisesText}>No exercises yet. Build this day from the exercise library.</Text>
                    <HoverPressable
                      style={styles.addButton}
                      hoverStyle={styles.primaryButtonHover}
                      onPress={() => openPickerForDay(index)}
                    >
                      <Ionicons name="add" size={20} color={colors.textInverse} />
                      <Text style={styles.addButtonText}>Add Exercise</Text>
                    </HoverPressable>
                  </View>
                ) : (
                  <>
                    <View style={styles.exerciseList}>
                      {item.exercises.map((ex, exIdx) => renderExerciseRow(item, index, ex, exIdx))}
                    </View>
                    <HoverPressable
                      style={styles.addButtonSecondary}
                      hoverStyle={styles.controlHover}
                      onPress={() => openPickerForDay(index)}
                    >
                      <Ionicons name="add" size={18} color={colors.primary} />
                      <Text style={styles.addButtonSecondaryText}>Add Exercise</Text>
                    </HoverPressable>
                    <View style={styles.templateButtons}>
                      <Text style={styles.templateLabel}>Quick apply a template</Text>
                      <View style={styles.templateRow}>
                        {(['Push', 'Legs', 'Pull'] as const).map((template) => (
                          <HoverPressable
                            key={template}
                            style={styles.templateChip}
                            hoverStyle={styles.controlHover}
                            onPress={() => applyTemplate(index, template)}
                            accessibilityLabel={`Apply ${template} template to ${item.label}`}
                          >
                            <Text style={styles.templateChipText}>{template}</Text>
                          </HoverPressable>
                        ))}
                      </View>
                    </View>
                    <HoverPressable
                      style={[styles.logWorkoutButton, !isCurrentDay && styles.logButtonDisabled]}
                      hoverStyle={isCurrentDay ? styles.workoutButtonHover : styles.controlHover}
                      onPress={() => logWorkoutFromDay(index)}
                      disabled={!isCurrentDay}
                    >
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={20}
                        color={isCurrentDay ? colors.textInverse : colors.textMuted}
                      />
                      <Text style={[styles.logWorkoutButtonText, !isCurrentDay && styles.logButtonTextDisabled]}>
                        Log Workout
                      </Text>
                    </HoverPressable>
                    {!isCurrentDay && <Text style={styles.notCurrentDayNote}>Only today&apos;s day can be logged</Text>}
                  </>
                )}
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  const currentDay = schedule[currentDayIndex];
  const currentStatusColor = currentDay.isRestDay ? colors.restDay : colors.primaryCompleted;

  // --- Main render ---
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <View style={[styles.contentFrame, { maxWidth: contentWidth }]}>
          <View style={[styles.header, { paddingHorizontal: pageGutter }]}>
            <View style={styles.headerCopy}>
              <Text style={styles.headerTitle}>Workouts</Text>
              <Text style={styles.headerSubtitle}>Your seven-day training log</Text>
            </View>
            {schedule.some((day) => day.isCustom) && (
              <HoverPressable
                style={styles.headerResetButton}
                hoverStyle={styles.controlHover}
                onPress={handleResetSchedule}
                accessibilityLabel="Reset schedule to default"
              >
                <Ionicons name="refresh" size={18} color={colors.destructive} />
                <Text style={styles.headerResetText}>Reset</Text>
              </HoverPressable>
            )}
          </View>

          <View style={[styles.programStatus, { marginHorizontal: pageGutter }]}>
            <View style={[styles.programStatusIcon, { borderColor: currentStatusColor }]}>
              <Ionicons
                name={currentDay.isRestDay ? 'moon-outline' : 'barbell-outline'}
                size={20}
                color={currentStatusColor}
              />
            </View>
            <View style={styles.programStatusCopy}>
              <Text style={styles.programStatusLabel}>Current program day</Text>
              <Text style={styles.programStatusValue} numberOfLines={1}>
                Day {currentDayIndex + 1} · {currentDay.focus}
              </Text>
            </View>
            <Text style={[styles.programStatusCount, { color: currentStatusColor }]}>
              {currentDay.isRestDay
                ? 'Rest'
                : `${currentDay.exercises.length} ${currentDay.exercises.length === 1 ? 'exercise' : 'exercises'}`}
            </Text>
          </View>

          {swapSourceIndex !== null && (
            <View style={[styles.swapBanner, { marginHorizontal: pageGutter }]}>
              <Text style={styles.swapBannerText}>
                Swap <Text style={styles.swapBannerHighlight}>{schedule[swapSourceIndex].focus}</Text> with another day
              </Text>
              <HoverPressable
                style={styles.swapCancelButton}
                hoverStyle={styles.controlHover}
                onPress={cancelSwap}
              >
                <Text style={styles.swapCancelText}>Cancel</Text>
              </HoverPressable>
            </View>
          )}

          <Text style={[styles.scheduleHint, { paddingHorizontal: pageGutter }]}>
            Tap a day to expand · Hold to swap
          </Text>

          <ScrollView
            style={styles.scheduleScroll}
            contentContainerStyle={[
              styles.scheduleContent,
              { paddingHorizontal: pageGutter },
              isDesktop && styles.scheduleContentDesktop,
            ]}
          >
            {schedule.map((day, index) => renderDayCard({ item: day, index }))}
          </ScrollView>

          {/* Modals / Sheets */}
          <ExercisePickerModal
            visible={pickerVisible}
            onClose={closePicker}
            exercises={exercises}
            onSelect={handlePickerSelect}
            onExerciseCreated={(newExercise) =>
              setExercises((prev) => {
                // Deduplicate by id: only add if not already present
                const exists = prev.some((ex) => ex.id === newExercise.id);
                if (exists) return prev;
                return [...prev, newExercise];
              })
            }
            title={pickerShowLightOnly ? 'Add Light Activity' : 'Add Exercise'}
            showLightActivitiesOnly={pickerShowLightOnly}
            onFallback={handlePickerFallback}
          />
          <SetsRepsSheet
            visible={sheetVisible}
            onClose={closeSheet}
            exerciseName={sheetDayIndex !== null && sheetExerciseIndex !== null ? schedule[sheetDayIndex].exercises[sheetExerciseIndex]?.name : ''}
            sets={sheetDayIndex !== null && sheetExerciseIndex !== null ? schedule[sheetDayIndex].exercises[sheetExerciseIndex]?.sets ?? 3 : 3}
            reps={sheetDayIndex !== null && sheetExerciseIndex !== null ? schedule[sheetDayIndex].exercises[sheetExerciseIndex]?.reps ?? 10 : 10}
            onChange={handleSetsRepsChange}
            muscleGroup={sheetDayIndex !== null && sheetExerciseIndex !== null ? schedule[sheetDayIndex].exercises[sheetExerciseIndex]?.muscleGroup : undefined}
            isRestDay={sheetDayIndex !== null ? schedule[sheetDayIndex].isRestDay : false}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  controlFocused: {
    borderColor: colors.primary,
  },
  controlPressed: {
    opacity: 0.72,
  },
  controlHover: {
    backgroundColor: colors.surfaceElevated,
    borderColor: '#3A4B5C',
  },
  selectedControlHover: {
    borderColor: '#3A4B5C',
  },
  primaryButtonHover: {
    backgroundColor: colors.primary,
    borderColor: '#3A4B5C',
  },
  workoutButtonHover: {
    backgroundColor: colors.primaryCompleted,
    borderColor: '#3A4B5C',
  },
  restButtonHover: {
    backgroundColor: colors.restDay,
    borderColor: '#3A4B5C',
  },
  container: {
    flex: 1,
    backgroundColor: colors.ground,
    paddingTop: 4,
  },
  contentFrame: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 16,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  headerResetButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  headerResetText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  programStatus: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  programStatusIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  programStatusCopy: {
    flex: 1,
    minWidth: 0,
  },
  programStatusLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  programStatusValue: {
    marginTop: 2,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  programStatusCount: {
    flexShrink: 0,
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  swapBanner: {
    minHeight: 56,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 4,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  swapBannerText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textPrimary,
  },
  swapBannerHighlight: {
    fontWeight: '600',
    color: colors.primary,
  },
  swapCancelButton: {
    minWidth: 72,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  swapCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  scheduleHint: {
    paddingTop: 12,
    paddingBottom: 8,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    color: colors.textMuted,
  },
  scheduleScroll: {
    flex: 1,
  },
  scheduleContent: {
    gap: 16,
    paddingTop: 4,
    paddingBottom: 24,
  },
  scheduleContentDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  dayCard: {
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  dayCardDesktop: {
    width: '49%',
    flexGrow: 0,
  },
  dayCardSwapSource: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.primary,
  },
  dayCardHeader: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 10,
  },
  dayNumberBox: {
    width: 48,
    height: 48,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 8,
  },
  dayNumber: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  dayInfo: {
    flex: 1,
    minWidth: 0,
  },
  dayLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  dayStatusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  dayColorDot: {
    width: 7,
    height: 7,
    flexShrink: 0,
    borderRadius: 4,
  },
  dayFocus: {
    flexShrink: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  exerciseCount: {
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  dayCardRight: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayBadge: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 6,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  expandedContent: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dayTypeToggle: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 16,
    padding: 4,
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 10,
  },
  dayTypeToggleOption: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 8,
  },
  dayTypeToggleOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayTypeToggleOptionRestActive: {
    backgroundColor: colors.restDay,
    borderColor: colors.restDay,
  },
  dayTypeToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dayTypeToggleTextActive: {
    color: colors.textInverse,
  },
  restDayContent: {
    alignItems: 'stretch',
    gap: 16,
  },
  restDayNote: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  trainingDayContent: {
    gap: 16,
  },
  emptyExercises: {
    alignItems: 'stretch',
    gap: 16,
    paddingVertical: 8,
  },
  emptyExercisesText: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  exerciseList: {
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 8,
  },
  exerciseRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gridLine,
  },
  exerciseRowLast: {
    borderBottomWidth: 0,
  },
  exerciseSummaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  exerciseInfo: {
    flex: 1,
    minWidth: 0,
  },
  exerciseName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  exerciseMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
  },
  exerciseMetaText: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  setsRepsBadge: {
    flexShrink: 0,
    minWidth: 76,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  exerciseActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 12,
  },
  actionIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  addButton: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textInverse,
  },
  addButtonSecondary: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  addButtonSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  templateButtons: {
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
  },
  templateLabel: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  templateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  templateChip: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  templateChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  logWorkoutButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.primaryCompleted,
    borderWidth: 1,
    borderColor: colors.primaryCompleted,
    borderRadius: 8,
  },
  logWorkoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
  logRestButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.restDay,
    borderWidth: 1,
    borderColor: colors.restDay,
    borderRadius: 8,
  },
  logRestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
  logButtonDisabled: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
  },
  logButtonTextDisabled: {
    color: colors.textMuted,
  },
  notCurrentDayNote: {
    marginTop: -8,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    fontWeight: '400',
  },
  skeletonContainer: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    padding: 16,
  },
  skeletonRow: {
    height: 96,
    marginBottom: 16,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 12,
  },
});