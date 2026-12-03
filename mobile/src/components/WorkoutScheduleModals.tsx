import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import type { PressableProps, StyleProp, TextInputProps, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBreakpoint } from '../design/useBreakpoint';
import type { Exercise, ScheduleDay } from '../types';
import { DAY_LABELS, DAY_FULL_LABELS } from '../constants';
import { workoutApi } from '../services/api';
import { colors } from '../design/tokens';
import { Interactive } from '../design/Primitives';

type HoverPressableProps = Omit<PressableProps, 'style' | 'children'> & {
  children: React.ReactNode;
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
  android_ripple = { color: colors.gridLine },
  ...props
}: HoverPressableProps) {
  return (
    <Interactive
      accessibilityRole="button"
      {...props}
      android_ripple={android_ripple}
      style={style}
      hoverStyle={hoverStyle}
      focusStyle={focusStyle}
      pressedStyle={pressedStyle}
    />
  );
}

function FormInput({
  style,
  onFocus,
  onBlur,
  placeholderTextColor = colors.textMuted,
  selectionColor = colors.primary,
  ...props
}: TextInputProps) {
  const [focused, setFocused] = React.useState(false);

  return (
    <TextInput
      placeholderTextColor={placeholderTextColor}
      selectionColor={selectionColor}
      {...props}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[styles.modalInput, style, focused && styles.modalInputFocused]}
    />
  );
}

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
      <Pressable onPress={onClose} style={styles.modalOverlay} accessibilityLabel="Close dialog" />
      <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <HoverPressable
              style={styles.modalCloseButton}
              hoverStyle={styles.controlHover}
              accessibilityLabel={showCustomForm ? 'Back to exercise list' : 'Close exercise picker'}
              onPress={() => {
                if (showCustomForm) {
                  setShowCustomForm(false);
                  setCustomName('');
                  setCustomMuscleGroup('');
                  setCustomEquipment('');
                } else {
                  onClose();
                }
              }}
            >
              <Ionicons name={showCustomForm ? 'chevron-back' : 'close'} size={24} color={colors.textMuted} />
            </HoverPressable>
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
                  <FormInput
                    style={styles.modalInput}
                    value={search}
                    onChangeText={handleSearchChange}
                    placeholder="Search exercises..."
                    accessibilityLabel="Search exercises"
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
                    <FormInput
                      style={styles.modalInput}
                      value={customName}
                      onChangeText={setCustomName}
                      placeholder="e.g., Jogging"
                      accessibilityLabel="Custom exercise name"
                      autoCapitalize="words"
                      autoFocus
                    />
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Category</Text>
                    <View style={styles.selectorGrid}>
                      {MUSCLE_GROUP_OPTIONS.map((opt) => (
                        <HoverPressable
                          key={opt.value}
                          style={[
                            styles.selectorChip,
                            customMuscleGroup === opt.value && styles.selectorChipActive,
                          ]}
                          hoverStyle={customMuscleGroup === opt.value ? styles.selectedControlHover : styles.controlHover}
                          accessibilityState={{ selected: customMuscleGroup === opt.value }}
                          onPress={() => setCustomMuscleGroup(customMuscleGroup === opt.value ? '' : opt.value)}
                        >
                          <Text style={[
                            styles.selectorChipText,
                            customMuscleGroup === opt.value && styles.selectorChipTextActive,
                          ]}>
                            {opt.label}
                          </Text>
                        </HoverPressable>
                      ))}
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Equipment (optional)</Text>
                    <View style={styles.selectorGrid}>
                      {EQUIPMENT_OPTIONS.map((opt) => (
                        <HoverPressable
                          key={opt.value}
                          style={[
                            styles.selectorChip,
                            customEquipment === opt.value && styles.selectorChipActive,
                          ]}
                          hoverStyle={customEquipment === opt.value ? styles.selectedControlHover : styles.controlHover}
                          accessibilityState={{ selected: customEquipment === opt.value }}
                          onPress={() => setCustomEquipment(customEquipment === opt.value ? '' : opt.value)}
                        >
                          <Text style={[
                            styles.selectorChipText,
                            customEquipment === opt.value && styles.selectorChipTextActive,
                          ]}>
                            {opt.label}
                          </Text>
                        </HoverPressable>
                      ))}
                    </View>
                  </View>

                  <HoverPressable
                    style={[styles.logButton, (creating || !customName.trim()) && styles.logButtonDisabled]}
                    hoverStyle={styles.primaryButtonHover}
                    onPress={handleCreateCustomExercise}
                    disabled={creating || !customName.trim()}
                  >
                    <Text style={styles.logButtonText}>{creating ? 'Creating...' : 'Create & Add'}</Text>
                  </HoverPressable>
                </View>
              ) : sortedGroups.length === 0 ? (
                <View style={styles.emptySection}>
                  <Text style={styles.emptyText}>No exercises match your search</Text>
                  <Text style={styles.emptySubtext}>Create a custom exercise to add it to this day.</Text>
                  <HoverPressable
                    style={styles.emptyAddButton}
                    hoverStyle={styles.primaryButtonHover}
                    onPress={() => {
                      setShowCustomForm(true);
                      setCustomName(search);
                    }}
                  >
                    <Ionicons name="add" size={20} color={colors.textInverse} />
                    <Text style={styles.emptyAddButtonText}>Create Custom Exercise</Text>
                  </HoverPressable>
                  {showLightActivitiesOnly && onFallback && (
                    <HoverPressable
                      style={styles.fallbackButton}
                      hoverStyle={styles.controlHover}
                      onPress={onFallback}
                    >
                      <Text style={styles.fallbackButtonText}>Show All Exercises Instead</Text>
                    </HoverPressable>
                  )}
                </View>
              ) : (
                // Exercise List
                <>
                  {sortedGroups.map(([groupTitle, items]) => (
                    <React.Fragment key={groupTitle}>
                      <Text style={styles.exerciseGroupTitle}>{groupTitle}</Text>
                      <View style={[styles.exerciseGroupItems, isDesktop && styles.exerciseGroupItemsDesktop]}>
                        {items.map((ex) => (
                          <HoverPressable
                            key={ex.id}
                            style={[styles.exercisePickerItem, isDesktop && styles.exercisePickerItemDesktop]}
                            hoverStyle={styles.controlHover}
                            accessibilityLabel={`Add ${ex.name}`}
                            onPress={() => {
                              onSelect(ex);
                              onClose();
                            }}
                          >
                            <View style={styles.exercisePickerRow}>
                              <Text style={styles.exercisePickerName} numberOfLines={2}>{ex.name}</Text>
                              {ex.equipment && (
                                <Text style={styles.exercisePickerEquipment}>{ex.equipment}</Text>
                              )}
                            </View>
                            {ex.muscle_group && (
                              <Text style={styles.exercisePickerMuscleGroup}>
                                {ex.muscle_group.charAt(0).toUpperCase() + ex.muscle_group.slice(1)}
                              </Text>
                            )}
                          </HoverPressable>
                        ))}
                      </View>
                    </React.Fragment>
                  ))}
                </>
              )}

              {/* Footer: Show only when search is empty and not in custom form (avoids duplicate + with empty state) */}
              {!showCustomForm && search.trim() === '' && (
                <View style={styles.footerSection}>
                  <Text style={styles.footerTitle}>Not what you&apos;re looking for?</Text>
                  <Text style={styles.footerSubtitle}>Add a custom exercise</Text>
                  <HoverPressable
                    style={styles.footerAddButton}
                    hoverStyle={styles.primaryButtonHover}
                    onPress={() => {
                      setShowCustomForm(true);
                      setCustomName(search);
                    }}
                  >
                    <Ionicons name="add" size={20} color={colors.textInverse} />
                    <Text style={styles.footerAddButtonText}>Create Custom Exercise</Text>
                  </HoverPressable>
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
      <Pressable onPress={onClose} style={styles.modalOverlay} accessibilityLabel="Close dialog" />
      <View style={[styles.sheetContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.sheetContent, isDesktop && styles.sheetContentDesktop]}>
          <View style={[styles.sheetHandle, isDesktop && styles.sheetHandleDesktop]} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{exerciseName}</Text>
            <HoverPressable
              style={styles.modalCloseButton}
              hoverStyle={styles.controlHover}
              onPress={onClose}
              accessibilityLabel="Close dialog"
            >
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </HoverPressable>
          </View>

          {/* Mode Toggle: Sets & Reps vs Minutes */}
          <View style={styles.modeToggle}>
            <HoverPressable
              style={[
                styles.modeToggleOption,
                mode === 'sets' && styles.modeToggleOptionActive,
              ]}
              hoverStyle={mode === 'sets' ? styles.selectedControlHover : styles.controlHover}
              accessibilityState={{ selected: mode === 'sets' }}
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
            </HoverPressable>
            <HoverPressable
              style={[
                styles.modeToggleOption,
                mode === 'minutes' && styles.modeToggleOptionActive,
              ]}
              hoverStyle={mode === 'minutes' ? styles.selectedControlHover : styles.controlHover}
              accessibilityState={{ selected: mode === 'minutes' }}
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
            </HoverPressable>
          </View>

          {mode === 'sets' ? (
            <>
              <View style={isDesktop ? styles.stepperGridDesktop : undefined}>
              {/* Sets Stepper */}
              <View style={[styles.stepperSection, isDesktop && styles.stepperSectionDesktop]}>
                <Text style={styles.stepperLabel}>Sets</Text>
                <View style={styles.stepperRow}>
                  <HoverPressable
                    style={styles.stepperButton}
                    hoverStyle={styles.controlHover}
                    onPress={() => handleSetsChange(Math.max(1, sets - 1))}
                    disabled={sets <= 1}
                    accessibilityLabel="Decrease sets"
                  >
                    <Ionicons name="remove" size={24} color={sets <= 1 ? colors.textMuted : colors.textPrimary} />
                  </HoverPressable>
                  <Text style={styles.stepperValue}>{sets}</Text>
                  <HoverPressable
                    style={styles.stepperButton}
                    hoverStyle={styles.controlHover}
                    onPress={() => handleSetsChange(Math.min(10, sets + 1))}
                    disabled={sets >= 10}
                    accessibilityLabel="Increase sets"
                  >
                    <Ionicons name="add" size={24} color={sets >= 10 ? colors.textMuted : colors.textPrimary} />
                  </HoverPressable>
                </View>
              </View>

              {/* Reps Stepper */}
              <View style={[styles.stepperSection, isDesktop && styles.stepperSectionDesktop]}>
                <Text style={styles.stepperLabel}>Reps per Set</Text>
                <View style={styles.stepperRow}>
                  <HoverPressable
                    style={styles.stepperButton}
                    hoverStyle={styles.controlHover}
                    onPress={() => handleRepsChange(Math.max(1, reps - 1))}
                    disabled={reps <= 1}
                    accessibilityLabel="Decrease reps"
                  >
                    <Ionicons name="remove" size={24} color={reps <= 1 ? colors.textMuted : colors.textPrimary} />
                  </HoverPressable>
                  <Text style={styles.stepperValue}>{reps}</Text>
                  <HoverPressable
                    style={styles.stepperButton}
                    hoverStyle={styles.controlHover}
                    onPress={() => handleRepsChange(Math.min(50, reps + 1))}
                    disabled={reps >= 50}
                    accessibilityLabel="Increase reps"
                  >
                    <Ionicons name="add" size={24} color={reps >= 50 ? colors.textMuted : colors.textPrimary} />
                  </HoverPressable>
                </View>
              </View>
              </View>

              {/* Quick Presets (Sets/Reps) */}
              <View style={styles.presetsSection}>
                <Text style={styles.presetsLabel}>Quick Presets</Text>
                <View style={styles.presetsRow}>
                  {setsPresets.map((p) => (
                    <HoverPressable
                      key={`${p.sets}x${p.reps}`}
                      style={[
                        styles.presetChip,
                        sets === p.sets && reps === p.reps && styles.presetChipActive,
                      ]}
                      hoverStyle={sets === p.sets && reps === p.reps ? styles.selectedControlHover : styles.controlHover}
                      accessibilityState={{ selected: sets === p.sets && reps === p.reps }}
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
                    </HoverPressable>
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
                  <HoverPressable
                    style={styles.stepperButton}
                    hoverStyle={styles.controlHover}
                    onPress={() => handleMinutesChange(Math.max(1, currentMinutes - 1))}
                    disabled={currentMinutes <= 1}
                    accessibilityLabel="Decrease duration"
                  >
                    <Ionicons name="remove" size={24} color={currentMinutes <= 1 ? colors.textMuted : colors.textPrimary} />
                  </HoverPressable>
                  <Text style={styles.stepperValue}>{currentMinutes} min</Text>
                  <HoverPressable
                    style={styles.stepperButton}
                    hoverStyle={styles.controlHover}
                    onPress={() => handleMinutesChange(Math.min(120, currentMinutes + 1))}
                    disabled={currentMinutes >= 120}
                    accessibilityLabel="Increase duration"
                  >
                    <Ionicons name="add" size={24} color={currentMinutes >= 120 ? colors.textMuted : colors.textPrimary} />
                  </HoverPressable>
                </View>
              </View>

              {/* Quick Presets (Minutes) */}
              <View style={styles.presetsSection}>
                <Text style={styles.presetsLabel}>Quick Presets</Text>
                <View style={styles.presetsRow}>
                  {minutesPresets.map((m) => (
                    <HoverPressable
                      key={m}
                      style={[
                        styles.presetChip,
                        currentMinutes === m && styles.presetChipActive,
                      ]}
                      hoverStyle={currentMinutes === m ? styles.selectedControlHover : styles.controlHover}
                      accessibilityState={{ selected: currentMinutes === m }}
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
                    </HoverPressable>
                  ))}
                </View>
              </View>
            </>
          )}

          {/* Done Button */}
          <HoverPressable style={styles.sheetDoneButton} hoverStyle={styles.primaryButtonHover} onPress={onClose}>
            <Text style={styles.sheetDoneButtonText}>Done</Text>
          </HoverPressable>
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
    const color = isRestDay ? colors.restDay : colors.primaryCompleted;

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
      <Pressable onPress={onClose} style={styles.modalOverlay} accessibilityLabel="Close dialog" />
      <View style={[styles.modalContainer, isDesktop && styles.modalContainerDesktop]}>
        <View style={[styles.modalContentWrapper, isDesktop && styles.modalContentDesktop]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Schedule Day</Text>
            <HoverPressable
              style={styles.modalCloseButton}
              hoverStyle={styles.controlHover}
              onPress={onClose}
              accessibilityLabel="Close dialog"
            >
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </HoverPressable>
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
                  <HoverPressable
                    key={day}
                    style={[
                      styles.dayPickerItem,
                      selectedDayIndex === i && styles.dayPickerItemSelected,
                    ]}
                    hoverStyle={selectedDayIndex === i ? styles.selectedControlHover : styles.controlHover}
                    accessibilityState={{ selected: selectedDayIndex === i }}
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
                  </HoverPressable>
                ))}
              </View>
            </View>

            {/* Rest Day Toggle */}
            <View style={styles.modalSection}>
              <HoverPressable
                style={styles.toggleRow}
                hoverStyle={styles.controlHover}
                accessibilityState={{ checked: isRestDay }}
                accessibilityLabel="Toggle rest day"
                onPress={() => setIsRestDay(!isRestDay)}
              >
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
              </HoverPressable>
            </View>

            {/* Focus Name (only for training days) */}
            {!isRestDay && (
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Focus Name (e.g., Push, Legs, Pull)</Text>
                <FormInput
                  style={styles.modalInput}
                  value={focusName}
                  onChangeText={setFocusName}
                  placeholder="Push, Legs, Pull, Upper, Lower..."
                  accessibilityLabel="Workout focus name"
                  autoCapitalize="words"
                />
              </View>
            )}

            {/* Submit Button */}
            <HoverPressable
              style={[styles.logButton, !isRestDay && !focusName.trim() && styles.logButtonDisabled]}
              hoverStyle={styles.primaryButtonHover}
              onPress={handleSubmit}
              disabled={!isRestDay && !focusName.trim()}
            >
              <Text style={styles.logButtonText}>Add Day</Text>
            </HoverPressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  modalContainerDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContentWrapper: {
    flex: 1,
    width: '100%',
    maxHeight: '90%',
    minHeight: 420,
    paddingBottom: 24,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    pointerEvents: 'auto',
  },
  modalContentDesktop: {
    width: 720,
    maxWidth: '100%',
    maxHeight: '85%',
    minHeight: 0,
    borderRadius: 12,
    borderBottomWidth: 1,
  },
  modalHeader: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    flex: 1,
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalCloseButton: {
    width: 48,
    height: 48,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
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
  modalKeyboardAvoiding: {
    flex: 1,
    minHeight: 0,
  },
  modalContent: {
    flex: 1,
  },
  modalContentInner: {
    flexGrow: 1,
    padding: 16,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    marginBottom: 8,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  modalInput: {
    width: '100%',
    height: 48,
    paddingHorizontal: 16,
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.textPrimary,
  },
  modalInputFocused: {
    borderColor: colors.primary,
  },
  emptySection: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtext: {
    maxWidth: 360,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyAddButton: {
    width: '100%',
    maxWidth: 360,
    minHeight: 48,
    marginTop: 8,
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
  emptyAddButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textInverse,
  },
  fallbackButton: {
    width: '100%',
    maxWidth: 360,
    minHeight: 48,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  fallbackButtonText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  footerSection: {
    alignItems: 'stretch',
    gap: 8,
    marginTop: 16,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
  },
  footerTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  footerSubtitle: {
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footerAddButton: {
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
  footerAddButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textInverse,
  },
  customFormSection: {
    width: '100%',
  },
  customFormTitle: {
    marginBottom: 8,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  customFormSubtitle: {
    marginBottom: 24,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  selectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectorChip: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  selectorChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  selectorChipText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  selectorChipTextActive: {
    color: colors.textInverse,
  },
  exerciseGroupTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  exerciseGroupItems: {
    gap: 8,
  },
  exerciseGroupItemsDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
  },
  exercisePickerItem: {
    minHeight: 76,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 8,
  },
  exercisePickerItemDesktop: {
    width: '49%',
    flexGrow: 0,
  },
  exercisePickerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 4,
  },
  exercisePickerName: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  exercisePickerEquipment: {
    flexShrink: 0,
    maxWidth: 112,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    color: colors.textSecondary,
    textAlign: 'right',
  },
  exercisePickerMuscleGroup: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
    color: colors.textMuted,
  },
  sheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  sheetContent: {
    width: '100%',
    minHeight: '56%',
    maxHeight: '90%',
    paddingBottom: 24,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    pointerEvents: 'auto',
  },
  sheetContentDesktop: {
    width: 560,
    maxWidth: '100%',
    minHeight: 0,
    maxHeight: '85%',
    borderRadius: 12,
    borderBottomWidth: 1,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  },
  sheetHandleDesktop: {
    display: 'none',
  },
  sheetHeader: {
    minHeight: 64,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gridLine,
  },
  sheetTitle: {
    flex: 1,
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modeToggle: {
    flexDirection: 'row',
    gap: 4,
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 4,
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.gridLine,
    borderRadius: 10,
  },
  modeToggleOption: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 8,
  },
  modeToggleOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modeToggleText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  modeToggleTextActive: {
    color: colors.textInverse,
  },
  stepperGridDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepperSection: {
    minWidth: 0,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  stepperSectionDesktop: {
    flex: 1,
  },
  stepperLabel: {
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  stepperButton: {
    width: 48,
    height: 48,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  stepperValue: {
    minWidth: 104,
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  presetsSection: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  presetsLabel: {
    marginBottom: 12,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    minWidth: 64,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  presetChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  presetChipText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  presetChipTextActive: {
    color: colors.textInverse,
  },
  sheetDoneButton: {
    minHeight: 52,
    marginHorizontal: 16,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  sheetDoneButtonText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textInverse,
  },
  dayPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayPickerItem: {
    width: 56,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  dayPickerItemSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayPickerText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  dayPickerTextSelected: {
    color: colors.textInverse,
  },
  toggleRow: {
    minWidth: 200,
    minHeight: 56,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  toggleTrack: {
    width: 52,
    height: 28,
    padding: 2,
    backgroundColor: colors.border,
    borderRadius: 14,
  },
  toggleTrackOn: {
    backgroundColor: colors.restDay,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    backgroundColor: colors.textSecondary,
    borderRadius: 12,
  },
  toggleThumbOn: {
    backgroundColor: colors.ground,
    transform: [{ translateX: 24 }],
  },
  toggleLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  logButton: {
    width: '100%',
    minHeight: 52,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
  },
  logButtonDisabled: {
    opacity: 0.45,
  },
  logButtonText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.textInverse,
  },
});

export default {};