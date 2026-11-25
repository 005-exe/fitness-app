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
import { workoutApi } from '../../src/services/api';
import type { Exercise, ScheduleDay, ScheduleExercise } from '../../src/types';
import { today } from '../../src/utils/date';
import { INITIAL_SCHEDULE, PREMADE_TEMPLATES } from '../../src/constants/schedule';
import {
  ExercisePickerModal,
  SetsRepsSheet,
} from '../../src/components/WorkoutScheduleModals';

export default function WorkoutsScreen() {
  // --- Data state ---
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Schedule state (local only, resets on restart) ---
  const [schedule, setSchedule] = useState<ScheduleDay[]>(INITIAL_SCHEDULE);
  const [expandedDayIndex, setExpandedDayIndex] = useState<number | null>(null);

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

  // --- Schedule sanitization on mount: enforce exactly 7 days (Day 1–Day 7) ---
  useEffect(() => {
    const hasCorrectLength = schedule.length === 7;
    const hasCorrectLabels = schedule.every((d, i) => d.label === `Day ${i + 1}` && d.dayOfWeek === i);
    if (!hasCorrectLength || !hasCorrectLabels) {
      setSchedule(INITIAL_SCHEDULE);
      setExpandedDayIndex(null);
      setSwapSourceIndex(null);
    }
  }, []);

  // --- Reset schedule to premade default ---
  const handleResetSchedule = () => {
    Alert.alert(
      'Reset Schedule to Default?',
      'This will replace your current 7-day schedule with the premade Push/Legs/Pull + 4 Rest Days. Your custom days will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSchedule(INITIAL_SCHEDULE);
            setExpandedDayIndex(null);
            setSwapSourceIndex(null);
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
    setSchedule((prev) => {
      const day = prev[dayIndex];
      const newExercise: ScheduleExercise = {
        exerciseId: exercise.id,
        name: exercise.name,
        sets: 3,
        reps: 10,
        muscleGroup: exercise.muscle_group,
        equipment: exercise.equipment,
        orderIndex: day.exercises.length,
      };
      const updatedDay = { ...day, exercises: [...day.exercises, newExercise], isRestDay: false };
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
      const updatedExercises = day.exercises.map((ex, i) =>
        i === sheetExerciseIndex ? { ...ex, sets, reps } : ex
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
        // Switch to Training Day - default to Push focus with empty exercises
        return prev.map((d, i) =>
          i === dayIndex
            ? {
                ...d,
                isRestDay: false,
                focus: 'Push',
                color: '#FF6B35',
                exercises: [],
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
                color: '#8E8E93',
                exercises: [],
              }
            : d
        );
      }
    });
  };

  // --- Log Workout from schedule (POST /api/workouts) ---
  const logWorkoutFromDay = async (dayIndex: number) => {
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
        exercises: day.exercises.map((ex) => ({
          exercise_id: ex.exerciseId,
          sets: Array.from({ length: ex.sets }, () => ({ reps: ex.reps, weight_kg: 0 })),
        })),
      };

      await workoutApi.create(workoutData);

      Alert.alert('Workout logged!');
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

    return (
      <View
        key={index}
        style={[
          styles.dayCard,
          isExpanded && styles.dayCardExpanded,
          item.isRestDay && styles.dayCardRest,
          isSwapSource && styles.dayCardSwapSource,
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
                { backgroundColor: item.color },
                item.isRestDay && styles.dayColorDotRest,
              ]}
            />
            <View style={styles.dayInfo}>
              <Text style={styles.dayLabel}>{item.label}</Text>
              <Text style={styles.dayFullLabel}>{item.fullLabel} | {item.focus}</Text>
            </View>
          </View>
          <View style={styles.dayCardRight}>
            <Text style={[styles.dayFocus, { color: item.color }]}>{item.focus}</Text>
            {!item.isRestDay && exerciseCount > 0 && (
              <Text style={styles.exerciseCount}>{exerciseCount} exercise{exerciseCount > 1 ? 's' : ''}</Text>
            )}
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={22}
              color="#8E8E93"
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
              // Rest day content
              <View style={styles.restDayContent}>
                <Text style={styles.restDayNote}>Rest day — tap + to add light activity</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => openPickerForDay(index)}
                >
                  <Ionicons name="add" size={20} color="#FFF" />
                  <Text style={styles.addButtonText}>Add Activity</Text>
                </TouchableOpacity>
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
                      <Ionicons name="add" size={20} color="#FFF" />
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
                              <Ionicons name="create-outline" size={20} color="#007AFF" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionIcon}
                              onPress={() => removeExerciseFromDay(index, exIdx)}
                            >
                              <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                    <TouchableOpacity
                      style={styles.addButtonSecondary}
                      onPress={() => openPickerForDay(index)}
                    >
                      <Ionicons name="add" size={18} color="#007AFF" />
                      <Text style={styles.addButtonSecondaryText}>+ Add Exercise</Text>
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
                    <TouchableOpacity
                      style={styles.logWorkoutButton}
                      onPress={() => logWorkoutFromDay(index)}
                    >
                      <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" />
                      <Text style={styles.logWorkoutButtonText}>Log Workout</Text>
                    </TouchableOpacity>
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
        <>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Workouts</Text>
            <View style={styles.headerActions}>
              {/* Reset button - only show when there are custom days */}
              {schedule.some((d) => d.isCustom) && (
                <TouchableOpacity style={styles.headerIconButton} onPress={handleResetSchedule}>
                  <Ionicons name="refresh" size={24} color="#FF3B30" />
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
          <ScrollView style={styles.scheduleScroll} contentContainerStyle={styles.scheduleContent}>
            {schedule.map((day, index) => renderDayCard({ item: day, index }))}
          </ScrollView>

          {/* Modals / Sheets */}
          <ExercisePickerModal
            visible={pickerVisible}
            onClose={closePicker}
            exercises={exercises}
            onSelect={handlePickerSelect}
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
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    paddingTop: 12,
  },
  skeletonContainer: {
    flex: 1,
    padding: 16,
  },
  skeletonRow: {
    height: 140,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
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
    color: '#1C1C1E',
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
    backgroundColor: '#FFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  swapBannerText: {
    fontSize: 14,
    color: '#1C1C1E',
  },
  swapBannerHighlight: {
    fontWeight: '700',
    color: '#007AFF',
  },
  swapCancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  swapCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  // Schedule scroll
  scheduleScroll: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  scheduleContent: {
    gap: 10,
    paddingBottom: 8,
  },
  // Day Card
  dayCard: {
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
  dayCardExpanded: {
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dayCardRest: {
    backgroundColor: '#FAFAFA',
  },
  dayCardSwapSource: {
    borderWidth: 3,
    borderColor: '#34C759',
    backgroundColor: '#F0FFF4',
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
    borderWidth: 2,
    borderColor: '#8E8E93',
    backgroundColor: 'transparent',
  },
  dayInfo: {},
  dayLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  dayFullLabel: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 1,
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
    color: '#8E8E93',
    marginRight: 4,
  },
  chevron: {
    marginLeft: 4,
  },
  // Expanded content
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
  },
  dayTypeToggle: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
  },
  dayTypeToggleOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  dayTypeToggleOptionActive: {
    backgroundColor: '#007AFF',
  },
  dayTypeToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  dayTypeToggleTextActive: {
    color: '#FFF',
  },
  restDayContent: {
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  restDayNote: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
  },
  trainingDayContent: {
    gap: 12,
  },
  emptyExercises: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  emptyExercisesText: {
    fontSize: 15,
    color: '#8E8E93',
  },
  exerciseList: {
    gap: 10,
  },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  exerciseMeta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  exerciseMetaText: {
    fontSize: 12,
    color: '#8E8E93',
    backgroundColor: '#E5E5EA',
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
    color: '#007AFF',
    backgroundColor: '#F0F7FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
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
    backgroundColor: '#007AFF',
    borderRadius: 10,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
  addButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  addButtonSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  templateButtons: {
    gap: 8,
    marginTop: 4,
  },
  templateLabel: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '600',
  },
  templateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  templateChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  templateChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  logWorkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#34C759',
    borderRadius: 12,
    marginTop: 4,
  },
  logWorkoutButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
});