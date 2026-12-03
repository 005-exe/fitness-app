import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
  Switch,
  Keyboard,
} from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { safeGetItem, safeSetItem } from '../../src/utils/storage';
import { workoutApi } from '../../src/services/api';
import { colors, spacing, typography, shape, components } from '../../src/design/tokens';
import { useBreakpoint } from '../../src/design/useBreakpoint';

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
  const [weightInputFocused, setWeightInputFocused] = useState(false);
  const [isMetric, setIsMetric] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [totalWorkouts, setTotalWorkouts] = useState<number | null>(null);
  const [appVersion, setAppVersion] = useState<string>('');
  const { isDesktop, contentWidth, pageGutter } = useBreakpoint();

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
      <View style={[styles.section, isDesktop ? styles.sectionDesktop : { paddingHorizontal: pageGutter }]}>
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
                style={[styles.weightInput, weightInputFocused && styles.weightInputFocused]}
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder={isMetric ? 'Enter kg' : 'Enter lbs'}
                keyboardType="decimal-pad"
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.primary}
                onFocus={() => setWeightInputFocused(true)}
                onBlur={() => setWeightInputFocused(false)}
                accessibilityLabel={isMetric ? 'Weight in kilograms' : 'Weight in pounds'}
              />
              <HoverPressable
                style={styles.logButton}
                hoverStyle={styles.primaryButtonHover}
                onPress={handleLogWeight}
              >
                <Text style={styles.logButtonText}>Log</Text>
              </HoverPressable>
            </View>
          </View>

          {/* Recent history */}
          {recentHistory.length > 0 && (
            <View style={styles.historyContainer}>
              <Text style={styles.historyTitle}>Recent entries · last 30 days</Text>
              <View style={styles.historyList}>
                {recentHistory.map((entry, index) => (
                  <View key={entry.date} style={[styles.historyItem, index > 0 && styles.historyItemBorder]}>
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
    <View style={[styles.section, isDesktop ? styles.sectionDesktop : { paddingHorizontal: pageGutter }]}>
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
            thumbColor={isMetric ? colors.ground : colors.textSecondary}
            ios_backgroundColor={colors.border}
            hitSlop={8}
            accessibilityLabel="Use metric units"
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
            thumbColor={reducedMotion ? colors.ground : colors.textSecondary}
            ios_backgroundColor={colors.border}
            hitSlop={8}
            accessibilityLabel="Reduce motion"
          />
        </View>
      </View>
    </View>
  );

  const renderAbout = () => (
    <View style={[styles.section, isDesktop ? styles.sectionDesktop : { paddingHorizontal: pageGutter }]}>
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
    <View style={[styles.section, isDesktop ? styles.sectionDesktop : { paddingHorizontal: pageGutter }]}>
      <Text style={styles.sectionTitle}>Schedule</Text>
      <View style={styles.card}>
        <Text style={styles.resetDescription}>
          Restore the premade 7-day schedule (Push / Legs / Pull + 4 Rest Days).
          This removes any custom days you&apos;ve added.
        </Text>
        <HoverPressable
          style={styles.resetButton}
          hoverStyle={styles.controlHover}
          onPress={handleResetSchedule}
        >
          <Text style={styles.resetButtonText}>Reset Schedule to Default</Text>
        </HoverPressable>
      </View>
    </View>
  );

  // --- Main render ---
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.profileHeader, { maxWidth: contentWidth, paddingHorizontal: pageGutter }]}>
            {isDesktop ? (
              <Text style={styles.profileTitle}>Profile</Text>
            ) : (
              <View style={styles.profileBrandRow}>
                <Ionicons name="barbell" size={24} color={colors.primary} />
                <Text style={[styles.profileTitle, styles.brandText]}>DeCal</Text>
              </View>
            )}
            <Text style={styles.profileSubtitle}>Track weight, preferences, and training stats</Text>
          </View>
          <View
            style={[
              styles.contentFrame,
              { maxWidth: contentWidth },
              isDesktop && [styles.contentFrameDesktop, { paddingHorizontal: pageGutter }],
            ]}
          >
            {isDesktop ? (
              <>
                <View style={styles.desktopColumn}>
                  {renderWeightTracking()}
                  {renderAbout()}
                </View>
                <View style={styles.desktopColumn}>
                  {renderSettings()}
                  {renderResetSchedule()}
                </View>
              </>
            ) : (
              <>
                {renderWeightTracking()}
                {renderSettings()}
                {renderAbout()}
                {renderResetSchedule()}
              </>
            )}
          </View>
        </ScrollView>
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
  primaryButtonHover: {
    backgroundColor: colors.primary,
    borderColor: '#3A4B5C',
  },
  container: {
    flex: 1,
    backgroundColor: colors.ground,
    paddingTop: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  contentFrame: {
    width: '100%',
    alignSelf: 'center',
  },
  contentFrameDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  desktopColumn: {
    flex: 1,
    minWidth: 0,
  },
  profileHeader: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  profileBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  profileTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  profileSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    color: colors.textSecondary,
    marginTop: 4,
  },
  skeletonContainer: {
    flex: 1,
    padding: spacing.md,
  },
  skeletonSection: {
    marginBottom: spacing.md,
  },
  skeletonRow: {
    height: 96,
    marginBottom: 16,
    borderRadius: shape.radius.card,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gridLine,
  },
  section: {
    width: '100%',
    marginBottom: 24,
  },
  sectionDesktop: {
    paddingHorizontal: 0,
  },
  sectionTitle: {
    ...typography.titleMedium,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  card: {
    ...components.card,
    padding: 16,
    shadowOpacity: 0,
    elevation: 0,
  },
  weightInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
  },
  weightDisplay: {
    flex: 1,
    minWidth: 140,
  },
  weightLabel: {
    ...typography.labelSmall,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  weightValue: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    flexBasis: 200,
    minWidth: 200,
  },
  weightInput: {
    ...components.input,
    flex: 1,
    minWidth: 0,
    height: 48,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  weightInputFocused: {
    borderColor: colors.primary,
  },
  logButton: {
    ...components.button.primary,
    minWidth: 68,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  logButtonText: {
    ...typography.labelLarge,
    color: colors.textInverse,
  },
  historyContainer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  historyTitle: {
    ...typography.labelMedium,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  historyList: {
    gap: 0,
  },
  historyItem: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 10,
  },
  historyItemBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.gridLine,
  },
  historyDate: {
    ...typography.bodyMedium,
    flex: 1,
    color: colors.textSecondary,
  },
  historyWeight: {
    ...typography.bodyLarge,
    minWidth: 92,
    textAlign: 'right',
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  settingRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
  },
  settingInfo: {
    flex: 1,
    minWidth: 0,
  },
  settingTitle: {
    ...typography.bodyLarge,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  settingDescription: {
    ...typography.bodyMedium,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gridLine,
    marginHorizontal: -16,
  },
  aboutRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
  },
  aboutLabel: {
    ...typography.bodyLarge,
    flex: 1,
    color: colors.textSecondary,
  },
  aboutValue: {
    ...typography.bodyLarge,
    minWidth: 64,
    textAlign: 'right',
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  resetDescription: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginBottom: 16,
    lineHeight: 22,
  },
  resetButton: {
    ...components.button.secondary,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    ...typography.labelLarge,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});