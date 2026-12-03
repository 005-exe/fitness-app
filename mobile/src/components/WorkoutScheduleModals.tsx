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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Exercise, ScheduleDay } from '../types';
import { DAY_LABELS, DAY_FULL_LABELS } from '../constants';

interface ExercisePickerModalProps {
  visible: boolean;
  onClose: () => void;
  exercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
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
}

interface AddDayModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (day: Omit<ScheduleDay, 'exercises'> & { exercises: [] }) => void;
}

const LIGHT_ACTIVITY_KEYWORDS = [
  'walk', 'jog', 'cycl', 'swim', 'yoga', 'stretch', 'mobilit', 'foam roll',
];

const isLightActivity = (name: string) =>
  LIGHT_ACTIVITY_KEYWORDS.some((k) => name.toLowerCase().includes(k));

// ----------------------------------------------------------
// Exercise Picker Modal — uses .map() inside ScrollView (no FlatList, no VirtualizedList nesting)
// ----------------------------------------------------------
export function ExercisePickerModal({
  visible,
  onClose,
  exercises,
  onSelect,
  title = 'Add Exercise',
  showLightActivitiesOnly = false,
  onFallback,
}: ExercisePickerModalProps) {
  const [search, setSearch] = React.useState('');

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

  if (!visible) return null;

  return (
    <Modal visible animationType="slide" transparent={true} onRequestClose={onClose}>
      <TouchableOpacity onPress={onClose} style={styles.modalOverlay} />
      <View style={styles.modalContainer}>
        <View style={styles.modalContentWrapper}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#8E8E93" />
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
              {/* Search */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Search</Text>
                <TextInput
                  style={styles.modalInput}
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search exercises..."
                  autoCapitalize="words"
                />
              </View>

              {sortedGroups.length === 0 ? (
                <View style={styles.emptySection}>
                  <Ionicons name={showLightActivitiesOnly ? 'walk-outline' : 'search-outline'} size={32} color="#8E8E93" />
                  <Text style={styles.emptyText}>
                    {showLightActivitiesOnly
                      ? 'No light activities found. Try "Walk", "Yoga", or "Stretch"'
                      : 'No exercises match your search'}
                  </Text>
                  {showLightActivitiesOnly && onFallback && (
                    <TouchableOpacity style={styles.fallbackButton} onPress={onFallback}>
                      <Text style={styles.fallbackButtonText}>Show All Exercises Instead</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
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
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </View>
    </Modal>
  );
}

// ----------------------------------------------------------
// Sets/Reps Stepper Bottom Sheet
// ----------------------------------------------------------
export function SetsRepsSheet({
  visible,
  onClose,
  exerciseName,
  sets,
  reps,
  onChange,
}: SetsRepsSheetProps) {
  const presets = [
    { sets: 3, reps: 10, label: '3×10' },
    { sets: 3, reps: 8, label: '3×8' },
    { sets: 2, reps: 12, label: '2×12' },
    { sets: 4, reps: 8, label: '4×8' },
    { sets: 5, reps: 5, label: '5×5' },
  ];

  if (!visible) return null;

  return (
    <Modal visible animationType="slide" transparent={true} onRequestClose={onClose}>
      <TouchableOpacity onPress={onClose} style={styles.modalOverlay} />
      <View style={styles.sheetContainer}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetContent}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{exerciseName}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#8E8E93" />
            </TouchableOpacity>
          </View>

          {/* Sets Stepper */}
          <View style={styles.stepperSection}>
            <Text style={styles.stepperLabel}>Sets</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => onChange(Math.max(1, sets - 1), reps)}
                disabled={sets <= 1}
              >
                <Ionicons name="remove" size={24} color={sets <= 1 ? '#C7C7CC' : '#007AFF'} />
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{sets}</Text>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => onChange(Math.min(10, sets + 1), reps)}
                disabled={sets >= 10}
              >
                <Ionicons name="add" size={24} color={sets >= 10 ? '#C7C7CC' : '#007AFF'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Reps Stepper */}
          <View style={styles.stepperSection}>
            <Text style={styles.stepperLabel}>Reps per Set</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => onChange(sets, Math.max(1, reps - 1))}
                disabled={reps <= 1}
              >
                <Ionicons name="remove" size={24} color={reps <= 1 ? '#C7C7CC' : '#007AFF'} />
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{reps}</Text>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => onChange(sets, Math.min(50, reps + 1))}
                disabled={reps >= 50}
              >
                <Ionicons name="add" size={24} color={reps >= 50 ? '#C7C7CC' : '#007AFF'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Presets */}
          <View style={styles.presetsSection}>
            <Text style={styles.presetsLabel}>Quick Presets</Text>
            <View style={styles.presetsRow}>
              {presets.map((p) => (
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
  const [selectedDayIndex, setSelectedDayIndex] = React.useState(0);
  const [focusName, setFocusName] = React.useState('');
  const [isRestDay, setIsRestDay] = React.useState(false);

  const handleSubmit = () => {
    const dayOfWeek = selectedDayIndex;
    const label = DAY_LABELS[dayOfWeek];
    const fullLabel = DAY_FULL_LABELS[dayOfWeek];
    const focus = isRestDay ? 'Rest' : (focusName.trim() || 'Custom');
    const color = isRestDay ? '#8E8E93' : '#007AFF';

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
      <View style={styles.modalContainer}>
        <View style={styles.modalContentWrapper}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Schedule Day</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#8E8E93" />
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
    maxHeight: '90%',
    minHeight: 420,
    flex: 1,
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
    flex: 1,
    flexShrink: 1,
  },
  modalContent: {
    flex: 1,
  },
  modalContentInner: {
    padding: 20,
    flexGrow: 1,
  },
  modalKeyboardAvoiding: {
    flex: 1,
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
    height: 44,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#FFF',
  },
  emptySection: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
  },
  fallbackButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  fallbackButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },

  // Exercise picker (FlatList)
  exercisePickerItem: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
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
    fontWeight: '500',
    color: '#1C1C1E',
    flex: 1,
  },
  exercisePickerEquipment: {
    fontSize: 12,
    color: '#8E8E93',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  exercisePickerMuscleGroup: {
    fontSize: 12,
    color: '#8E8E93',
  },
  exerciseGroupTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 8,
    marginTop: 8,
    textTransform: 'uppercase',
  },

  // Sets/Reps Sheet
  sheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  sheetContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    pointerEvents: 'auto',
    maxHeight: '70%',
  },
  sheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#C7C7CC',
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
    color: '#1C1C1E',
    flexShrink: 1,
  },
  stepperSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  stepperLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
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
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
    minWidth: 50,
    textAlign: 'center',
  },
  presetsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  presetsLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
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
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  presetChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  presetChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  presetChipTextActive: {
    color: '#FFF',
  },
  sheetDoneButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    alignItems: 'center',
  },
  sheetDoneButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
  },

  // Add Day Modal
  dayPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayPickerItem: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayPickerItemSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dayPickerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  dayPickerTextSelected: {
    color: '#FFF',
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
    backgroundColor: '#E5E5EA',
    padding: 2,
  },
  toggleTrackOn: {
    backgroundColor: '#007AFF',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbOn: {
    transform: [{ translateX: 24 }],
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
  },

  // Buttons
  logButton: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    alignItems: 'center',
    opacity: 1,
  },
  logButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
  },
});

export default {};