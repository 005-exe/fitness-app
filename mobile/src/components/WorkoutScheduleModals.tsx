import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBreakpoint } from '../design/useBreakpoint';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Exercise, ScheduleDay } from '../types';
import { DAY_LABELS, DAY_FULL_LABELS } from '../constants';
import { workoutApi } from '../services/api';

interface ExercisePickerModalProps {
  visible: boolean;
  onClose: () => void;
  exercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
  onExerciseCreated?: (exercise: Exercise) => void;
  title?: string;
  showLightActivitiesOnly?: boolean;
  onFallback?: () => void;
}

interface SetsRepsSheetProps {
  visible: boolean;
  onClose: () => void;
  exerciseName: string;
  sets: number;
  reps: number;
  onChange: (sets: number, reps: number) => void;
  muscleGroup?: string;
  isRestDay?: boolean;
}

interface AddDayModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (day: Omit<ScheduleDay, 'exercises'> & { exercises: [] }) => void;
}

const LIGHT_ACTIVITY_KEYWORDS = [
  'walk', 'jog', 'cycl', 'swim', 'yoga', 'stretch', 'mobilit', 'foam roll',
];

export const isLightActivity = (name: string) =>
  LIGHT_ACTIVITY_KEYWORDS.some((k) => name.toLowerCase().includes(k));

// ----------------------------------------------------------
// Exercise Picker Modal — uses .map() inside ScrollView (no FlatList, no VirtualizedList nesting)
// ----------------------------------------------------------
export function ExercisePickerModal({
  visible,
  onClose,
  exercises,
  onSelect,
  onExerciseCreated,
  title = 'Add Exercise',
  showLightActivitiesOnly = false,
  onFallback,
}: ExercisePickerModalProps) {
  const { isDesktop } = useBreakpoint();
  const [search, setSearch] = React.useState('');
  const [showCustomForm, setShowCustomForm] = React.useState(false);
  const [customName, setCustomName] = React.useState('');
  const [customMuscleGroup, setCustomMuscleGroup] = React.useState('');
  const [customEquipment, setCustomEquipment] = React.useState('');
  const [creating, setCreating] = React.useState(false);

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = showLightActivitiesOnly ? isLightActivity(ex.name) : true;
    return matchesSearch && matchesFilter;
  });

  // Group by muscle group for section headers
  const grouped = React.useMemo(() => {
    const groups: Record<string, Exercise[]> = {};
    for (const ex of filtered) {
      const group = ex.muscle_group || 'Other';
      if (!groups[group]) groups[group] = [];
      groups[group].push(ex);
    }
    return groups;
  }, [filtered]);

  // Sorted group entries for stable rendering
  const sortedGroups = React.useMemo(() => Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)), [grouped]);

  const MUSCLE_GROUP_OPTIONS = [
    { value: 'chest', label: 'Chest' },
    { value: 'back', label: 'Back' },
    { value: 'legs', label: 'Legs' },
    { value: 'shoulders', label: 'Shoulders' },
    { value: 'arms', label: 'Arms' },
    { value: 'core', label: 'Core' },
    { value: 'cardio', label: 'Cardio' },
  ];

  const EQUIPMENT_OPTIONS = [
    { value: 'barbell', label: 'Barbell' },
    { value: 'dumbbell', label: 'Dumbbell' },
    { value: 'machine', label: 'Machine' },
    { value: 'cable', label: 'Cable' },
    { value: 'bodyweight', label: 'Bodyweight' },
    { value: 'kettlebell', label: 'Kettlebell' },
    { value: 'band', label: 'Band' },
  ];

  const handleCreateCustomExercise = async () => {
    if (!customName.trim()) {
      Alert.alert('Please enter an exercise name');
      return;
    }
    setCreating(true);
    try {
      const newExercise = await workoutApi.createExercise({
        name: customName.trim(),
        muscle_group: customMuscleGroup || undefined,
        equipment: customEquipment || undefined,
      });
      // Add to local exercises list so it appears immediately
      // Note: This won't persist across app restarts, but the server has it
      setShowCustomForm(false);
      setCustomName('');
      setCustomMuscleGroup('');
      setCustomEquipment('');
      onSelect(newExercise);
      onExerciseCreated?.(newExercise);
      onClose();
    } catch (e) {
      console.error('Failed to create exercise:', e);
      const msg = e instanceof Error ? e.message : 'Failed to create exercise. Please try again.';
      Alert.alert(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleSearchChange = (text: string) => {
    setSearch(text);
    // Auto-return to premade list when search text changes/clears
    if (showCustomForm) {
      setShowCustomForm(false);
      setCustomName('');
      setCustomMuscleGroup('');
      setCustomEquipment('');
    }
    // Pre-fill custom name with search query when opening form (only when not in custom form)
    if (!showCustomForm && !customName) {
      setCustomName(text);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible animationType="slide" transparent={true} onRequestClose={onClose}>
      <TouchableOpacity onPress={onClose} style={styles.modalOverlay} />
      <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={() => {
              if (showCustomForm) {
                setShowCustomForm(false);
                setCustomName('');
                setCustomMuscleGroup('');
                setCustomEquipment('');
              } else {
                onClose();
              }
            }}>
              <Ionicons name={showCustomForm ? 'chevron-back' : 'close'} size={24} color="#A9BAC4" />
            </TouchableOpacity>
          </View>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalKeyboardAvoiding}
            keyboardVerticalOffset={0}
          >
            <ScrollView
              style={styles.modalContent}
              contentContainerStyle={styles.modalContentInner}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Search - hide when in custom form */}
              {!showCustomForm && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Search</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={search}
                    onChangeText={handleSearchChange}
                    placeholder="Search exercises..."
                    autoCapitalize="words"
                  />
                </View>
              )}

              {showCustomForm ? (
                // Custom Exercise Form
                <View style={styles.customFormSection}>
                  <Text style={styles.customFormTitle}>Create Custom Exercise</Text>
                  <Text style={styles.customFormSubtitle}>This will be saved to the database and available for future workouts.</Text>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Exercise Name</Text>
                    <TextInput
                      style={styles.modalInput}
                      value={customName}
                      onChangeText={setCustomName}
                      placeholder="e.g., Jogging"
                      autoCapitalize="words"
                      autoFocus
                    />
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Category</Text>
                    <View style={styles.selectorGrid}>
                      {MUSCLE_GROUP_OPTIONS.map((opt) => (
                        <TouchableOpacity
                          key={opt.value}
                          style={[
                            styles.selectorChip,
                            customMuscleGroup === opt.value && styles.selectorChipActive,
                          ]}
                          onPress={() => setCustomMuscleGroup(customMuscleGroup === opt.value ? '' : opt.value)}
                        >
                          <Text style={[
                            styles.selectorChipText,
                            customMuscleGroup === opt.value && styles.selectorChipTextActive,
                          ]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Equipment (optional)</Text>
                    <View style={styles.selectorGrid}>
                      {EQUIPMENT_OPTIONS.map((opt) => (
                        <TouchableOpacity
                          key={opt.value}
                          style={[
                            styles.selectorChip,
                            customEquipment === opt.value && styles.selectorChipActive,
                          ]}
                          onPress={() => setCustomEquipment(customEquipment === opt.value ? '' : opt.value)}
                        >
                          <Text style={[
                            styles.selectorChipText,
                            customEquipment === opt.value && styles.selectorChipTextActive,
                          ]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.logButton, creating && styles.logButtonDisabled]}
                    onPress={handleCreateCustomExercise}
                    disabled={creating || !customName.trim()}
                  >
                    <Text style={styles.logButtonText}>{creating ? 'Creating...' : 'Create & Add'}</Text>
                  </TouchableOpacity>
                </View>
              ) : sortedGroups.length === 0 ? (
                // Empty State with Large Circular + Button
                <View style={styles.emptySection}>
                  <TouchableOpacity
                    style={styles.emptyAddButton}
                    onPress={() => {
                      setShowCustomForm(true);
                      setCustomName(search); // Pre-fill with search query
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.emptyAddButtonInner}>
                      <Ionicons name="add" size={32} color="#080B0F" />
                    </View>
                  </TouchableOpacity>
                  <Text style={styles.emptyText}>
                    No exercises match your search
                  </Text>
                  <Text style={styles.emptySubtext}>Add a custom exercise</Text>
                  {showLightActivitiesOnly && onFallback && (
                    <TouchableOpacity style={styles.fallbackButton} onPress={onFallback}>
                      <Text style={styles.fallbackButtonText}>Show All Exercises Instead</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                // Exercise List
                <>
                  {sortedGroups.map(([groupTitle, items]) => (
                    <React.Fragment key={groupTitle}>
                      <Text style={styles.exerciseGroupTitle}>{groupTitle}</Text>
                      {items.map((ex) => (
                        <TouchableOpacity
                          key={ex.id}
                          style={styles.exercisePickerItem}
                          onPress={() => {
                            onSelect(ex);
                            onClose();
                          }}
                          activeOpacity={0.8}
                        >
                          <View style={styles.exercisePickerRow}>
                            <Text style={styles.exercisePickerName}>{ex.name}</Text>
                            {ex.equipment && (
                              <Text style={styles.exercisePickerEquipment}>{ex.equipment}</Text>
                            )}
                          </View>
                          {ex.muscle_group && (
                            <Text style={styles.exercisePickerMuscleGroup}>
                              {ex.muscle_group.charAt(0).toUpperCase() + ex.muscle_group.slice(1)}
                            </Text>
                          )}
                        </TouchableOpacity>
                      ))}
                    </React.Fragment>
                  ))}
                </>
              )}

              {/* Footer: Show only when search is empty and not in custom form (avoids duplicate + with empty state) */}
              {!showCustomForm && search.trim() === '' && (
                <View style={styles.footerSection}>
                  <Text style={styles.footerTitle}>Not what you're looking for?</Text>
                  <Text style={styles.footerSubtitle}>Add a custom exercise</Text>
                  <TouchableOpacity
                    style={styles.footerAddButton}
                    onPress={() => {
                      setShowCustomForm(true);
                      setCustomName(search); // Pre-fill with current search text
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.footerAddButtonInner}>
                      <Ionicons name="add" size={28} color="#080B0F" />
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </View>
    </Modal>
  );
}

// ----------------------------------------------------------
// Sets/Reps Stepper Bottom Sheet (with Minutes mode toggle)
// ----------------------------------------------------------
export function SetsRepsSheet({
  visible,
  onClose,
  exerciseName,
  sets,
  reps,
  onChange,
  muscleGroup,
  isRestDay = false,
}: SetsRepsSheetProps) {
  const { isDesktop } = useBreakpoint();
  const [mode, setMode] = React.useState<'sets' | 'minutes'>(() => {
    const isCardio = muscleGroup === 'cardio';
    return isRestDay || isCardio ? 'minutes' : 'sets';
  });

  const setsPresets = [
    { sets: 3, reps: 10, label: '3×10' },
    { sets: 3, reps: 8, label: '3×8' },
    { sets: 2, reps: 12, label: '2×12' },
    { sets: 4, reps: 8, label: '4×8' },
    { sets: 5, reps: 5, label: '5×5' },
  ];

  const minutesPresets = [10, 15, 20, 30, 45];

  if (!visible) return null;

  // In minutes mode, reps stores the minutes value
  const currentMinutes = mode === 'minutes' ? reps : 0;

  const handleModeChange = (newMode: 'sets' | 'minutes') => {
    setMode(newMode);
    if (newMode === 'minutes') {
      // Switch to minutes: default to 20 mins, sets = 1
      onChange(1, 20);
    } else {
      // Switch to sets/reps: default to 3×10
      onChange(3, 10);
    }
  };

  const handleSetsChange = (newSets: number) => {
    if (mode === 'sets') {
      onChange(newSets, reps);
    }
  };

  const handleRepsChange = (newReps: number) => {
    if (mode === 'sets') {
      onChange(sets, newReps);
    }
  };

  const handleMinutesChange = (newMinutes: number) => {
    if (mode === 'minutes') {
      onChange(1, newMinutes); // sets = 1, reps = minutes
    }
  };

  return (
    <Modal visible animationType="slide" transparent={true} onRequestClose={onClose}>
      <TouchableOpacity onPress={onClose} style={styles.modalOverlay} />
      <View style={[styles.sheetContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={styles.sheetHandle} />
        <View style={[styles.sheetContent, isDesktop && styles.sheetContentDesktop]}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{exerciseName}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#A9BAC4" />
            </TouchableOpacity>
          </View>

          {/* Mode Toggle: Sets & Reps vs Minutes */}
          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[
                styles.modeToggleOption,
                mode === 'sets' && styles.modeToggleOptionActive,
              ]}
              onPress={() => handleModeChange('sets')}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  mode === 'sets' && styles.modeToggleTextActive,
                ]}
              >
                Sets & Reps
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeToggleOption,
                mode === 'minutes' && styles.modeToggleOptionActive,
              ]}
              onPress={() => handleModeChange('minutes')}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  mode === 'minutes' && styles.modeToggleTextActive,
                ]}
              >
                Minutes
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'sets' ? (
            <>
              {/* Sets Stepper */}
              <View style={styles.stepperSection}>
                <Text style={styles.stepperLabel}>Sets</Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => handleSetsChange(Math.max(1, sets - 1))}
                    disabled={sets <= 1}
                  >
                    <Ionicons name="remove" size={24} color={sets <= 1 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{sets}</Text>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => handleSetsChange(Math.min(10, sets + 1))}
                    disabled={sets >= 10}
                  >
                    <Ionicons name="add" size={24} color={sets >= 10 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Reps Stepper */}
              <View style={styles.stepperSection}>
                <Text style={styles.stepperLabel}>Reps per Set</Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => handleRepsChange(Math.max(1, reps - 1))}
                    disabled={reps <= 1}
                  >
                    <Ionicons name="remove" size={24} color={reps <= 1 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{reps}</Text>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => handleRepsChange(Math.min(50, reps + 1))}
                    disabled={reps >= 50}
                  >
                    <Ionicons name="add" size={24} color={reps >= 50 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Quick Presets (Sets/Reps) */}
              <View style={styles.presetsSection}>
                <Text style={styles.presetsLabel}>Quick Presets</Text>
                <View style={styles.presetsRow}>
                  {setsPresets.map((p) => (
                    <TouchableOpacity
                      key={`${p.sets}x${p.reps}`}
                      style={[
                        styles.presetChip,
                        sets === p.sets && reps === p.reps && styles.presetChipActive,
                      ]}
                      onPress={() => onChange(p.sets, p.reps)}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          sets === p.sets && reps === p.reps && styles.presetChipTextActive,
                        ]}
                      >
                        {p.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          ) : (
            <>
              {/* Minutes Stepper */}
              <View style={styles.stepperSection}>
                <Text style={styles.stepperLabel}>Duration (minutes)</Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => handleMinutesChange(Math.max(1, currentMinutes - 1))}
                    disabled={currentMinutes <= 1}
                  >
                    <Ionicons name="remove" size={24} color={currentMinutes <= 1 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{currentMinutes} min</Text>
                  <TouchableOpacity
                    style={styles.stepperButton}
                    onPress={() => handleMinutesChange(Math.min(120, currentMinutes + 1))}
                    disabled={currentMinutes >= 120}
                  >
                    <Ionicons name="add" size={24} color={currentMinutes >= 120 ? '#8195A3' : '#F2F6F7'} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Quick Presets (Minutes) */}
              <View style={styles.presetsSection}>
                <Text style={styles.presetsLabel}>Quick Presets</Text>
                <View style={styles.presetsRow}>
                  {minutesPresets.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[
                        styles.presetChip,
                        currentMinutes === m && styles.presetChipActive,
                      ]}
                      onPress={() => handleMinutesChange(m)}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          currentMinutes === m && styles.presetChipTextActive,
                        ]}
                      >
                        {m} min
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          )}

          {/* Done Button */}
          <TouchableOpacity style={styles.sheetDoneButton} onPress={onClose}>
            <Text style={styles.sheetDoneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ----------------------------------------------------------
// Add Day Modal (Manage Mode)
// ----------------------------------------------------------
export function AddDayModal({
  visible,
  onClose,
  onSubmit,
}: AddDayModalProps) {
  const { isDesktop } = useBreakpoint();
  const [selectedDayIndex, setSelectedDayIndex] = React.useState(0);
  const [focusName, setFocusName] = React.useState('');
  const [isRestDay, setIsRestDay] = React.useState(false);

  const handleSubmit = () => {
    const dayOfWeek = selectedDayIndex;
    const label = DAY_LABELS[dayOfWeek];
    const fullLabel = DAY_FULL_LABELS[dayOfWeek];
    const focus = isRestDay ? 'Rest' : (focusName.trim() || 'Custom');
    // Use strict two-color palette: green for workout days, blue for rest days
    const color = isRestDay ? '#6BA8FF' : '#57E08A';

    onSubmit({
      dayOfWeek,
      label,
      fullLabel,
      focus,
      isRestDay,
      color,
      exercises: [],
      isCustom: true,
    });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible animationType="slide" transparent={true} onRequestClose={onClose}>
      <TouchableOpacity onPress={onClose} style={styles.modalOverlay} />
      <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Schedule Day</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#A9BAC4" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.modalContentInner}
            keyboardShouldPersistTaps="handled"
          >
            {/* Day of Week */}
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Day of Week</Text>
              <View style={styles.dayPicker}>
                {DAY_LABELS.map((day, i) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayPickerItem,
                      selectedDayIndex === i && styles.dayPickerItemSelected,
                    ]}
                    onPress={() => setSelectedDayIndex(i)}
                  >
                    <Text
                      style={[
                        styles.dayPickerText,
                        selectedDayIndex === i && styles.dayPickerTextSelected,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Rest Day Toggle */}
            <View style={styles.modalSection}>
              <TouchableOpacity style={styles.toggleRow} onPress={() => setIsRestDay(!isRestDay)}>
                <View
                  style={[
                    styles.toggleTrack,
                    isRestDay && styles.toggleTrackOn,
                  ]}
                >
                  <View
                    style={[
                      styles.toggleThumb,
                      isRestDay && styles.toggleThumbOn,
                    ]}
                  />
                </View>
                <Text style={styles.toggleLabel}>
                  {isRestDay ? 'Rest Day' : 'Training Day'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Focus Name (only for training days) */}
            {!isRestDay && (
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Focus Name (e.g., Push, Legs, Pull)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={focusName}
                  onChangeText={setFocusName}
                  placeholder="Push, Legs, Pull, Upper, Lower..."
                  autoCapitalize="words"
                />
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity style={styles.logButton} onPress={handleSubmit} disabled={!isRestDay && !focusName.trim()}>
              <Text style={styles.logButtonText}>Add Day</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Shared modal styles
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.65)', // textPrimary with opacity
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContentDesktop: {
    width: 640,
    maxWidth: '100%',
    borderRadius: 16,
    borderBottomWidth: 1,
    maxHeight: '85%',
    minHeight: 0,
  },
  sheetContentDesktop: {
    width: 560,
    maxWidth: '100%',
    borderRadius: 16,
    minHeight: 0,
    maxHeight: '85%',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContentWrapper: {
    backgroundColor: '#111720', // surface token
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    pointerEvents: 'auto',
    maxHeight: '90%',
    minHeight: 420,
    flex: 1,
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    borderBottomWidth: 0,
    // Dashboard alignment: remove heavy pastel blocks, use clean white surface
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3948', // cardBorder token
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#F2F6F7', // textPrimary token
    flex: 1,
    flexShrink: 1,
  },
  modalContent: {
    flex: 1,
  },
  modalContentInner: {
    padding: 18,
    flexGrow: 1,
  },
  modalKeyboardAvoiding: {
    flex: 1,
  },
  modalSection: {
    marginBottom: 20, // adjusted to section gap token (12) + card padding (14) feel
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5, // label token
  },
  modalInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 17,
    color: '#F2F6F7', // textPrimary token
    backgroundColor: '#111720', // surface token
  },
  emptySection: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#C2D0D8', // secondary label token
    textAlign: 'center',
  },
  fallbackButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#F2F6F7', // primary token
    borderRadius: 8,
  },
  fallbackButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111720',
  },

  // Empty state with large + button
  emptyAddButton: {
    marginBottom: 16,
  },
  emptyAddButtonInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F2F6F7', // primary token
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#F2F6F7', // primary token
    fontWeight: '600',
    marginTop: 4,
  },

  // Footer: Always-visible custom exercise prompt
  footerSection: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#2A3948', // cardBorder token
    marginTop: 8,
  },
  footerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    textAlign: 'center',
  },
  footerSubtitle: {
    fontSize: 14,
    color: '#C2D0D8', // secondary label token
    textAlign: 'center',
  },
  footerAddButton: {
    marginTop: 8,
  },
  footerAddButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F2F6F7', // primary token
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },

  // Custom exercise form
  customFormSection: {
    gap: 16,
  },
  customFormTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F2F6F7', // textPrimary token
    textAlign: 'center',
    marginBottom: 4,
  },
  customFormSubtitle: {
    fontSize: 13,
    color: '#C2D0D8', // secondary label token
    textAlign: 'center',
    marginBottom: 8,
  },
  selectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  selectorChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#18212C', // neutral canvas token (matches Dashboard)
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  selectorChipActive: {
    backgroundColor: '#F2F6F7', // primary token
    borderColor: '#F2F6F7', // primary token
  },
  // Dashboard alignment: selector chips use neutral palette
  selectorChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  selectorChipTextActive: {
    color: '#111720',
  },
  logButtonDisabled: {
    opacity: 0.5,
  },

  // Exercise picker (FlatList)
  exercisePickerItem: {
    backgroundColor: '#111720', // surface token
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  exercisePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  exercisePickerName: {
    fontSize: 16,
    fontWeight: '600', // strengthened from 500
    color: '#F2F6F7', // textPrimary token
    flex: 1,
  },
  exercisePickerEquipment: {
    fontSize: 12,
    color: '#C2D0D8', // secondary label token
    backgroundColor: '#2A3948', // trackEmpty token
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  exercisePickerMuscleGroup: {
    fontSize: 12,
    color: '#C2D0D8', // secondary label token
  },
  exerciseGroupTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C2D0D8', // secondary label token
    marginBottom: 8,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5, // label token
  },

  // Sets/Reps Sheet
  sheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  sheetContent: {
    backgroundColor: '#111720', // surface token
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingBottom: 32,
    pointerEvents: 'auto',
    minHeight: '56%',
    maxHeight: '90%',
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
    borderBottomWidth: 0,
    // Dashboard alignment: clean white surface
  },
  sheetHandle: {
    width: 60,
    height: 6,
    backgroundColor: '#2A3948', // trackEmpty token
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    flexShrink: 1,
  },
  // Mode Toggle (Sets/Reps vs Minutes)
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: '#18212C', // neutral canvas token (matches Dashboard)
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
    marginHorizontal: 20,
  },
  modeToggleOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeToggleOptionActive: {
    backgroundColor: '#F2F6F7', // primary token
  },
  modeToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  modeToggleTextActive: {
    color: '#111720',
  },
  stepperSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  stepperLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    marginBottom: 12,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#18212C', // neutral canvas token (matches Dashboard)
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  // Dashboard alignment: stepper buttons use neutral palette
  stepperValue: {
    fontSize: 28,
    fontWeight: '800', // key metric weight
    color: '#F2F6F7', // textPrimary token
    minWidth: 50,
    textAlign: 'center',
    fontVariant: ['tabular-nums'], // tabular nums for steppers
  },
  presetsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  presetsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5, // label token
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  presetChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#18212C', // neutral canvas token (matches Dashboard)
    borderWidth: 1,
    borderColor: '#2A3948', // cardBorder token
  },
  presetChipActive: {
    backgroundColor: '#F2F6F7', // primary token
    borderColor: '#F2F6F7', // primary token
  },
  // Dashboard alignment: preset chips use neutral palette
  presetChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  presetChipTextActive: {
    color: '#111720',
  },
  sheetDoneButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#F2F6F7', // primary token
    borderRadius: 12, // badge radius token
    alignItems: 'center',
  },
  sheetDoneButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111720',
  },

  // Add Day Modal
  dayPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  dayPickerItem: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#18212C', // neutral canvas token (matches Dashboard)
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayPickerItemSelected: {
    backgroundColor: '#F2F6F7', // primary token
    borderColor: '#F2F6F7', // primary token
  },
  // Dashboard alignment: day picker uses neutral palette
  dayPickerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F2F6F7', // textPrimary token
  },
  dayPickerTextSelected: {
    color: '#111720',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleTrack: {
    width: 52,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2A3948', // trackEmpty token
    padding: 2,
  },
  toggleTrackOn: {
    backgroundColor: '#F2F6F7', // primary token
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#111720', // surface token
    shadowColor: '#000000', // shadowColor token
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbOn: {
    transform: [{ translateX: 24 }],
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#F2F6F7', // textPrimary token
  },

  // Buttons
  logButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#F2F6F7', // primary token
    borderRadius: 12, // badge radius token
    alignItems: 'center',
    opacity: 1,
  },
  logButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111720',
  },
});

export default {};