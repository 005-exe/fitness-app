import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
  Keyboard,
  Alert,
} from 'react-native';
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
  const { isDesktop, contentWidth } = useBreakpoint();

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

  const renderDayCard = ({ item, index }: { item: ScheduleDay; index: number }) => {
    const isExpanded = expandedDayIndex === index;
    const exerciseCount = item.exercises.length;
    const isSwapSource = swapSourceIndex === index;
    const isCurrentDay = index === currentDayIndex;

    // Determine dot color: green for workout days, blue for rest days
    const dotColor = item.isRestDay ? '#6BA8FF' : '#57E08A';

    return (
      <View
        key={index}
        style={[
          styles.dayCard,
          isExpanded && styles.dayCardExpanded,
          item.isRestDay && styles.dayCardRest,
          isSwapSource && styles.dayCardSwapSource,
          isDesktop && styles.dayCardDesktop,
        ]}
      >
        {/* Day Header - only this row handles press/long-press for expand/swap */}
        <TouchableOpacity
          style={styles.dayCardHeader}
          onPress={() => handleDayPress(index)}
          onLongPress={() => handleDayLongPress(index)}
          activeOpacity={0.8}
        >
          <View style={styles.dayCardLeft}>
            <View
              style={[
                styles.dayColorDot,
                { backgroundColor: dotColor },
                item.isRestDay && styles.dayColorDotRest,
              ]}
            />
            <View style={styles.dayInfo}>
              <Text style={styles.dayLabel}>{item.label}</Text>
            </View>
          </View>
          <View style={styles.dayCardRight}>
            <Text style={[styles.dayFocus, { color: dotColor }]}>{item.focus}</Text>
            {!item.isRestDay && exerciseCount > 0 && (
              <Text style={styles.exerciseCount}>{exerciseCount} exercise{exerciseCount > 1 ? 's' : ''}</Text>
            )}
            {!isCurrentDay && (
              <Text style={styles.notCurrentDayBadge}>{item.label}</Text>
            )}
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={22}
              style={styles.chevron}
            />
          </View>
        </TouchableOpacity>

        {/* Expanded Content */}
        {isExpanded && (
          <View style={styles.expandedContent}>
            {/* Rest/Training Day Toggle */}
            <View style={styles.dayTypeToggle}>
              <TouchableOpacity
                style={[
                  styles.dayTypeToggleOption,
                  !item.isRestDay && styles.dayTypeToggleOptionActive,
                ]}
                onPress={() => toggleDayType(index)}
              >
                <Text
                  style={[
                    styles.dayTypeToggleText,
                    !item.isRestDay && styles.dayTypeToggleTextActive,
                  ]}
                >
                  Training Day
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.dayTypeToggleOption,
                  item.isRestDay && styles.dayTypeToggleOptionActive,
                ]}
                onPress={() => toggleDayType(index)}
              >
                <Text
                  style={[
                    styles.dayTypeToggleText,
                    item.isRestDay && styles.dayTypeToggleTextActive,
                  ]}
                >
                  Rest Day
                </Text>
              </TouchableOpacity>
            </View>

            {item.isRestDay ? (
              // Rest day content — show added light activities
              <View style={styles.restDayContent}>
                {item.exercises.length > 0 && (
                  <View style={styles.exerciseList}>
                    {item.exercises.map((ex, exIdx) => (
                      <View
                        key={`${ex.exerciseId}-${exIdx}`}
                        style={[
                          styles.exerciseRow,
                          {
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            width: '100%',
                            alignSelf: 'stretch',
                          },
                        ]}
                      >
                        <View style={[styles.exerciseInfo, { flex: 1, width: '100%' }]}>
                          <Text
                            style={[
                              styles.exerciseName,
                              { flex: 1, fontSize: 15, fontWeight: '600' },
                            ]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {ex.name}
                          </Text>
                          <View style={styles.exerciseMeta}>
                            {ex.muscleGroup && (
                              <Text style={styles.exerciseMetaText}>
                                {ex.muscleGroup.charAt(0).toUpperCase() + ex.muscleGroup.slice(1)}
                              </Text>
                            )}
                            {ex.equipment && (
                              <Text style={styles.exerciseMetaText}>{ex.equipment}</Text>
                            )}
                          </View>
                        </View>
                        <View style={styles.exerciseActions}>
                          <Text style={styles.setsRepsBadge}>
                            {ex.repsDisplay || `${ex.sets} × ${ex.reps}`}
                          </Text>
                          <TouchableOpacity
                            style={styles.actionIcon}
                            onPress={() => editExerciseSetsReps(index, exIdx)}
                          >
                            <Ionicons name="create-outline" size={20} color="#F2F6F7" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.actionIcon}
                            onPress={() => removeExerciseFromDay(index, exIdx)}
                          >
                            <Ionicons name="trash-outline" size={20} color="#FF6B5E" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
                <Text style={styles.restDayNote}>
                  {item.exercises.length > 0
                    ? 'Rest day — tap + to add more light activity'
                    : 'Rest day — tap + to add light activity'}
                </Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => openPickerForDay(index)}
                >
                  <Ionicons name="add" size={20} color="#080B0F" />
                  <Text style={styles.addButtonText}>Add Activity</Text>
                </TouchableOpacity>
                {item.exercises.length > 0 && isCurrentDay && (
                  <TouchableOpacity
                    style={styles.logRestButton}
                    onPress={() => logWorkoutFromDay(index)}
                  >
                    <Ionicons name="checkmark-circle-outline" size={20} color="#080B0F" />
                    <Text style={styles.logRestButtonText}>Log Rest Activity</Text>
                  </TouchableOpacity>
                )}
                {!isCurrentDay && item.exercises.length > 0 && (
                  <Text style={styles.notCurrentDayNote}>Only today's day can be logged</Text>
                )}
              </View>
            ) : (
              // Training day content
              <View style={styles.trainingDayContent}>
                {item.exercises.length === 0 ? (
                  <View style={styles.emptyExercises}>
                    <Text style={styles.emptyExercisesText}>No exercises yet</Text>
                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={() => openPickerForDay(index)}
                    >
                      <Ionicons name="add" size={20} color="#080B0F" />
                      <Text style={styles.addButtonText}>Add Exercise</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <View style={styles.exerciseList}>
                      {item.exercises.map((ex, exIdx) => (
                        <View key={`${ex.exerciseId}-${exIdx}`} style={styles.exerciseRow}>
                          <View style={styles.exerciseInfo}>
                            <Text style={styles.exerciseName}>{ex.name}</Text>
                            <View style={styles.exerciseMeta}>
                              {ex.muscleGroup && (
                                <Text style={styles.exerciseMetaText}>
                                  {ex.muscleGroup.charAt(0).toUpperCase() + ex.muscleGroup.slice(1)}
                                </Text>
                              )}
                              {ex.equipment && (
                                <Text style={styles.exerciseMetaText}>{ex.equipment}</Text>
                              )}
                            </View>
                          </View>
                          <View style={styles.exerciseActions}>
                            <Text style={styles.setsRepsBadge}>
                              {ex.sets} × {ex.repsDisplay || ex.reps}
                            </Text>
                            <TouchableOpacity
                              style={styles.actionIcon}
                              onPress={() => editExerciseSetsReps(index, exIdx)}
                            >
                              <Ionicons name="create-outline" size={20} color="#F2F6F7" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionIcon}
                              onPress={() => removeExerciseFromDay(index, exIdx)}
                            >
                              <Ionicons name="trash-outline" size={20} color="#FF6B5E" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                    <TouchableOpacity
                      style={styles.addButtonSecondary}
                      onPress={() => openPickerForDay(index)}
                    >
                      <Ionicons name="add" size={18} color="#F2F6F7" />
                      <Text style={styles.addButtonSecondaryText}>Add Exercise</Text>
                    </TouchableOpacity>
                    {/* Premade Template Buttons */}
                    <View style={styles.templateButtons}>
                      <Text style={styles.templateLabel}>Quick Apply:</Text>
                      <View style={styles.templateRow}>
                        {(['Push', 'Legs', 'Pull'] as const).map((t) => (
                          <TouchableOpacity
                            key={t}
                            style={styles.templateChip}
                            onPress={() => applyTemplate(index, t)}
                          >
                            <Text style={styles.templateChipText}>{t}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                    {/* Log Workout Button */}
                    {isCurrentDay ? (
                      <TouchableOpacity
                        style={styles.logWorkoutButton}
                        onPress={() => logWorkoutFromDay(index)}
                      >
                        <Ionicons name="checkmark-circle-outline" size={20} color="#080B0F" />
                        <Text style={styles.logWorkoutButtonText}>Log Workout</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.notCurrentDayNote}>Only today's day can be logged</Text>
                    )}
                  </>
                )}
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  // --- Main render ---
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <View style={[styles.contentFrame, { maxWidth: contentWidth }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Workouts</Text>
            <View style={styles.headerActions}>
              {/* Reset button - only show when there are custom days */}
              {schedule.some((d) => d.isCustom) && (
                <TouchableOpacity style={styles.headerIconButton} onPress={handleResetSchedule}>
                  <Ionicons name="refresh" size={24} color="#FF6B5E" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Swap Banner */}
          {swapSourceIndex !== null && (
            <View style={styles.swapBanner}>
              <Text style={styles.swapBannerText}>
                Tap another day to swap with <Text style={styles.swapBannerHighlight}>{schedule[swapSourceIndex].focus}</Text>
              </Text>
              <TouchableOpacity style={styles.swapCancelButton} onPress={cancelSwap}>
                <Text style={styles.swapCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Weekly Schedule */}
          <ScrollView
            style={styles.scheduleScroll}
            contentContainerStyle={[styles.scheduleContent, isDesktop && styles.scheduleContentDesktop]}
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
  container: {
    flex: 1,
    backgroundColor: '#080B0F', // canvas token
    paddingTop: 12,
  },
  contentFrame: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  scheduleContentDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 12,
  },
  dayCardDesktop: {
    flex: 1,
    flexBasis: 0,
    padding: 10,
  },
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonRow: {
    height: 140,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#2A3948', // trackEmpty / cardBorder token
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F2F6F7', // textPrimary token
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconButton: {
    padding: 8,
  },
  // Swap banner (shows when long-press selects a day)
  swapBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#111720', // surface token
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948', // cardBorder token
  },
  swapBannerText: {
    fontSize: 14,
    color: '#F2F6F7', // textPrimary token
  },
  swapBannerHighlight: {
    fontWeight: '700',
    color: '#6BA8FF', // restDay token (blue for informative highlight)
  },
  swapCancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#18212C', // canvas token
    borderRadius: 8,
  },
  swapCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token (primary UI)
  },
  // Schedule scroll
  scheduleScroll: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  scheduleContent: {
    gap: 12, // section vertical gap token
    paddingBottom: 8,
  },
  // Day Card
  dayCard: {
    backgroundColor: '#111720', // surface token
    borderRadius: 16, // card radius token
    padding: 14, // card internal padding token
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: 2 }, // shadowOffset token
    shadowOpacity: 0.05, // shadowOpacity token
    shadowRadius: 8, // shadowRadius token
    elevation: 2, // elevation token
    borderWidth: 1, // border on all cards
    borderColor: '#2A3948', // cardBorder token
  },
  dayCardExpanded: {
    paddingBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  dayCardRest: {
    // Rest days use same white surface as workout days; only dot color differentiates
  },
  dayCardSwapSource: {
    borderWidth: 2,
    borderColor: '#57E08A', // workoutDone token
    backgroundColor: '#10261A', // subtle green tint
  },
  dayCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayColorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dayColorDotRest: {
    backgroundColor: '#6BA8FF', // restDay token (solid fill)
  },
  dayInfo: {},
  dayLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F2F6F7', // textPrimary token
  },
  dayCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dayFocus: {
    fontSize: 14,
    fontWeight: '600',
  },
  exerciseCount: {
    fontSize: 13,
    color: '#C2D0D8', // secondary label token
    marginRight: 4,
    fontVariant: ['tabular-nums'], // tabular nums for counts
  },
  chevron: {
    marginLeft: 4,
  },
  // Expanded content
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A3948', // cardBorder token
  },
  dayTypeToggle: {
    flexDirection: 'row',
    backgroundColor: '#18212C', // neutral pill background
    borderRadius: 10,
    padding: 4,
    marginBottom: 12, // section gap token
  },
  dayTypeToggleOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  dayTypeToggleOptionActive: {
    backgroundColor: '#F2F6F7', // primary token
  },
  dayTypeToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  dayTypeToggleTextActive: {
    color: '#111720',
  },
  restDayContent: {
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12, // row internal gap token
  },
  restDayNote: {
    fontSize: 15,
    color: '#C2D0D8', // secondary label token
    textAlign: 'center',
  },
  trainingDayContent: {
    gap: 12, // row internal gap token
  },
  emptyExercises: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12, // row internal gap token
  },
  emptyExercisesText: {
    fontSize: 15,
    color: '#C2D0D8', // secondary label token
  },
  exerciseList: {
    gap: 10,
  },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111720', // surface token
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    borderRadius: 16, // card radius token
    padding: 12,
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: 2 }, // shadowOffset token
    shadowOpacity: 0.05, // shadowOpacity token
    shadowRadius: 8, // shadowRadius token
    elevation: 2, // elevation token
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  exerciseMeta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  exerciseMetaText: {
    fontSize: 12,
    color: '#C2D0D8', // secondary label token
    backgroundColor: '#2A3948', // trackEmpty token
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  exerciseActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  setsRepsBadge: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    backgroundColor: '#2A3948', // trackEmpty token
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    fontVariant: ['tabular-nums'], // tabular nums for sets/reps
  },
  actionIcon: {
    padding: 6,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#F2F6F7', // primary token
    borderRadius: 10,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111720',
  },
  addButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#F2F6F7', // primary token
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  addButtonSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F2F6F7', // primary token
  },
  templateButtons: {
    gap: 8,
    marginTop: 4,
  },
  templateLabel: {
    fontSize: 13,
    color: '#C2D0D8', // secondary label token
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5, // label token
  },
  templateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  templateChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#18212C', // neutral canvas token (matches Dashboard)
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  templateChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7', // primary token
  },
  logWorkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#57E08A', // workoutDone token
    borderRadius: 12, // badge radius token
    marginTop: 4,
  },
  logWorkoutButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111720',
  },
  logRestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#57E08A', // workoutDone token (consistent)
    borderRadius: 12, // badge radius token
    marginTop: 12,
  },
  logRestButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111720',
  },
  // Non-current day indicators - neutral pill (no "Active:" prefix)
  notCurrentDayBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#C2D0D8', // neutral text token
    backgroundColor: '#18212C', // neutral pill background
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 4,
    fontVariant: ['tabular-nums'], // tabular nums for day numbers
  },
  notCurrentDayNote: {
    fontSize: 13,
    color: '#C2D0D8', // secondary label token
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});