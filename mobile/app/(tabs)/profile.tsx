import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Switch,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { safeGetItem, safeSetItem } from '../../src/utils/storage';
import { workoutApi } from '../../src/services/api';
import { colors, spacing, typography, shape, components } from '../../src/design/tokens';

// Storage keys
const STORAGE_KEYS = {
  WEIGHT_HISTORY: 'profile_weight_history',
  CURRENT_WEIGHT: 'profile_current_weight',
  UNITS_METRIC: 'profile_units_metric',
  REDUCED_MOTION: 'profile_reduced_motion',
};

type WeightEntry = {
  weight: number; // stored in kg
  date: string; // ISO date string 'YYYY-MM-DD'
};

export default function ProfileScreen() {
  // --- Data state ---
  const [loading, setLoading] = useState(true);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [currentWeight, setCurrentWeight] = useState<string>('');
  const [weightInput, setWeightInput] = useState<string>('');
  const [isMetric, setIsMetric] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [totalWorkouts, setTotalWorkouts] = useState<number | null>(null);
  const [appVersion, setAppVersion] = useState<string>('');

  // --- Data fetching ---
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      // Load from AsyncStorage
      const [historyStr, weightStr, metricStr, motionStr] = await Promise.all([
        safeGetItem(STORAGE_KEYS.WEIGHT_HISTORY),
        safeGetItem(STORAGE_KEYS.CURRENT_WEIGHT),
        safeGetItem(STORAGE_KEYS.UNITS_METRIC),
        safeGetItem(STORAGE_KEYS.REDUCED_MOTION),
      ]);

      if (historyStr) setWeightHistory(JSON.parse(historyStr));
      if (weightStr) setCurrentWeight(weightStr);
      if (metricStr !== null) setIsMetric(JSON.parse(metricStr));
      if (motionStr !== null) setReducedMotion(JSON.parse(motionStr));

      // Fetch total workouts from API
      try {
        const workouts = await workoutApi.list();
        setTotalWorkouts(workouts.length);
      } catch (e) {
        console.warn('Failed to fetch workout count:', e);
        setTotalWorkouts(0);
      }

      // Get app version
      setAppVersion(Constants.expoConfig?.version ?? Constants.manifest?.version ?? '1.0.0');
    } catch (e) {
      console.error('Failed to load profile data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Refresh on focus
  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, [fetchAll])
  );

  // --- Weight handling ---
  const handleLogWeight = async () => {
    const inputValue = parseFloat(weightInput);
    if (isNaN(inputValue) || inputValue <= 0) {
      Alert.alert('Invalid weight', 'Please enter a valid weight');
      return;
    }

    // Convert to kg for storage
    const weightKg = isMetric ? inputValue : inputValue * 0.453592;
    const today = new Date().toISOString().split('T')[0];

    const newEntry: WeightEntry = { weight: weightKg, date: today };

    // Update history (keep last 30 days, replace today's entry if exists)
    const updatedHistory = weightHistory
      .filter((entry) => entry.date !== today)
      .concat(newEntry)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 30);

    setWeightHistory(updatedHistory);
    setCurrentWeight(weightKg.toString());
    setWeightInput('');

    await Promise.all([
      safeSetItem(STORAGE_KEYS.WEIGHT_HISTORY, JSON.stringify(updatedHistory)),
      safeSetItem(STORAGE_KEYS.CURRENT_WEIGHT, weightKg.toString()),
    ]);

    Keyboard.dismiss();
  };

  const formatWeight = (weightKg: number): string => {
    if (isMetric) {
      return `${weightKg.toFixed(1)} kg`;
    }
    const lbs = weightKg * 2.20462;
    return `${lbs.toFixed(1)} lbs`;
  };

  const formatWeightShort = (weightKg: number): string => {
    if (isMetric) {
      return `${weightKg.toFixed(1)} kg`;
    }
    const lbs = weightKg * 2.20462;
    return `${lbs.toFixed(1)} lbs`;
  };

  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // --- Settings handlers ---
  const handleUnitsToggle = async (value: boolean) => {
    setIsMetric(value);
    await safeSetItem(STORAGE_KEYS.UNITS_METRIC, JSON.stringify(value));
  };

  const handleReducedMotionToggle = async (value: boolean) => {
    setReducedMotion(value);
    await safeSetItem(STORAGE_KEYS.REDUCED_MOTION, JSON.stringify(value));
  };

  // --- Reset Schedule ---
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
            Alert.alert(
              'Reset Instructions',
              'Go to the Workouts tab → tap the pencil icon (header) → tap "Reset to Default" to restore the premade schedule.'
            );
          },
        },
      ]
    );
  };

  // --- Render helpers ---
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      <View style={styles.skeletonSection}>
        <View style={styles.skeletonRow} />
      </View>
    </View>
  );

  const renderWeightTracking = () => {
    const displayWeight = currentWeight ? parseFloat(currentWeight) : null;
    const recentHistory = weightHistory.slice(0, 7); // Show last 7 entries

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weight Tracking</Text>
        <View style={styles.card}>
          {/* Current weight display + input */}
          <View style={styles.weightInputRow}>
            <View style={styles.weightDisplay}>
              <Text style={styles.weightLabel}>Current Weight</Text>
              <Text style={styles.weightValue}>
                {displayWeight ? formatWeight(displayWeight) : 'Not set'}
              </Text>
            </View>
            <View style={styles.inputGroup}>
              <TextInput
                style={styles.weightInput}
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder={isMetric ? 'Enter kg' : 'Enter lbs'}
                keyboardType="decimal-pad"
                placeholderTextColor={colors.textSecondary}
              />
              <TouchableOpacity style={styles.logButton} onPress={handleLogWeight}>
                <Text style={styles.logButtonText}>Log</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Recent history */}
          {recentHistory.length > 0 && (
            <View style={styles.historyContainer}>
              <Text style={styles.historyTitle}>Recent (30 days)</Text>
              <View style={styles.historyList}>
                {recentHistory.map((entry, index) => (
                  <View key={entry.date} style={styles.historyItem}>
                    <Text style={styles.historyDate}>{formatDate(entry.date)}</Text>
                    <Text style={styles.historyWeight}>{formatWeightShort(entry.weight)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Settings</Text>
      <View style={styles.card}>
        {/* Units toggle */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Units</Text>
            <Text style={styles.settingDescription}>
              {isMetric ? 'Metric (kg/g)' : 'Imperial (lbs/oz)'}
            </Text>
          </View>
          <Switch
            value={isMetric}
            onValueChange={handleUnitsToggle}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isMetric ? colors.primary : colors.textSecondary}
          />
        </View>

        <View style={styles.divider} />

        {/* Reduced motion toggle */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Reduced Motion</Text>
            <Text style={styles.settingDescription}>
              Minimize animations and transitions
            </Text>
          </View>
          <Switch
            value={reducedMotion}
            onValueChange={handleReducedMotionToggle}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={reducedMotion ? colors.primary : colors.textSecondary}
          />
        </View>
      </View>
    </View>
  );

  const renderAbout = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>About</Text>
      <View style={styles.card}>
        <View style={styles.aboutRow}>
          <Text style={styles.aboutLabel}>Total Workouts Logged</Text>
          <Text style={styles.aboutValue}>
            {totalWorkouts !== null ? totalWorkouts : '—'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.aboutRow}>
          <Text style={styles.aboutLabel}>App Version</Text>
          <Text style={styles.aboutValue}>{appVersion}</Text>
        </View>
      </View>
    </View>
  );

  const renderResetSchedule = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Schedule</Text>
      <View style={styles.card}>
        <Text style={styles.resetDescription}>
          Restore the premade 7-day schedule (Push / Legs / Pull + 4 Rest Days).
          This removes any custom days you've added.
        </Text>
        <TouchableOpacity style={styles.resetButton} onPress={handleResetSchedule}>
          <Text style={styles.resetButtonText}>Reset Schedule to Default</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // --- Main render ---
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.profileHeader}>
            <Text style={styles.profileTitle}>PROFILE</Text>
            <Text style={styles.profileSubtitle}>Track weight, preferences, and stats</Text>
          </View>
          <View style={styles.contentFrame}>
            {renderWeightTracking()}
            {renderSettings()}
            {renderAbout()}
            {renderResetSchedule()}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
    paddingTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  contentFrame: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  profileHeader: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: spacing.gutter,
    paddingBottom: 16,
  },
  profileTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  profileSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  // Skeleton loading
  skeletonContainer: {
    flex: 1,
    padding: spacing.md,
  },
  skeletonSection: {
    marginBottom: spacing.md,
  },
  skeletonRow: {
    height: 56,
    marginBottom: 12,
    borderRadius: shape.radius.card,
    backgroundColor: colors.surfaceElevated,
  },
  // Sections
  section: {
    paddingHorizontal: spacing.gutter,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.titleMedium,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  // Card
  card: {
    ...components.card,
  },
  // Weight tracking
  weightInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.lg,
    flexWrap: 'wrap',
  },
  weightDisplay: {
    flex: 1,
    minWidth: 140,
  },
  weightLabel: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  weightValue: {
    ...typography.headlineSmall,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 200,
  },
  weightInput: {
    ...components.input,
    flex: 1,
    minWidth: 100,
    height: 44,
  },
  logButton: {
    ...components.button.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minHeight: 44,
  },
  logButtonText: {
    ...typography.labelLarge,
    color: colors.textInverse,
  },
  historyContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  historyTitle: {
    ...typography.labelMedium,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  historyList: {
    gap: spacing.xs,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  historyDate: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  historyWeight: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  // Settings
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
  },
  settingDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: -spacing.md,
  },
  // About
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  aboutLabel: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
  },
  aboutValue: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  // Reset Schedule
  resetDescription: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  resetButton: {
    ...components.button.secondary,
  },
  resetButtonText: {
    ...typography.labelLarge,
    color: colors.textPrimary,
  },
});