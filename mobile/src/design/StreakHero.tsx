/**
 * StreakHero — Monumental grid-constructed streak counter.
 * Terracotta accent plane earned by the streak counter.
 * Split-flap donation: per-character flip on streak change.
 * Display Large (56px), monospace, tabular figures.
 * 360dp width fit. 48x48dp touch targets.
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { tokens } from './tokens';

const { colors, typography, spacing, shape, motion } = tokens;

interface StreakHeroProps {
  currentStreak: number;
  longestStreak: number;
  animate?: boolean; // Trigger split-flap animation on change
}

interface DigitProps {
  value: number;
  animate?: boolean;
  delay?: number;
}

const Digit: React.FC<DigitProps> = ({ value, animate = false, delay = 0 }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (animate && displayValue !== value) {
      // Split-flap animation: flip through intermediate values
      const startValue = displayValue;
      const endValue = value;
      const direction = endValue > startValue ? 1 : -1;
      const steps = Math.abs(endValue - startValue);

      // Quick flip through each intermediate number
      let currentStep = 0;
      const flipInterval = setInterval(() => {
        currentStep++;
        const nextValue = startValue + direction * Math.min(currentStep, steps);
        setDisplayValue(nextValue);
        if (currentStep >= steps) {
          clearInterval(flipInterval);
          setDisplayValue(endValue);
        }
      }, motion.duration.splitFlap);

      return () => clearInterval(flipInterval);
    } else {
      setDisplayValue(value);
    }
  }, [value, animate, displayValue]);

  return (
    <Text style={[typography.displayLarge, { color: colors.textPrimary }]}>
      {displayValue.toString().padStart(2, '0')}
    </Text>
  );
};

export const StreakHero: React.FC<StreakHeroProps> = ({
  currentStreak,
  longestStreak,
  animate = false,
}) => {
  // Split current streak into digits for per-character flip
  const currentDigits = currentStreak.toString().padStart(2, '0').split('').map(Number);
  const longestDigits = longestStreak.toString().padStart(2, '0').split('').map(Number);

  return (
    <View style={styles.container}>
      {/* Terracotta Accent Plane — earned by streak counter */}
      <View style={styles.accentPlane}>
        {/* Current Streak — Monumental */}
        <View style={styles.streakColumn}>
          <View style={styles.digitRow}>
            {currentDigits.map((digit, i) => (
              <Digit key={i} value={digit} animate={animate} delay={i * 50} />
            ))}
          </View>
          <Text style={styles.streakLabel}>CURRENT STREAK</Text>
          <Text style={styles.streakSubtext}>
            {currentStreak === 1 ? 'day' : 'days'}
          </Text>
        </View>

        {/* Divider — grid line */}
        <View style={styles.divider} />

        {/* Best Streak — Monumental */}
        <View style={styles.streakColumn}>
          <View style={styles.digitRow}>
            {longestDigits.map((digit, i) => (
              <Digit key={i} value={digit} animate={animate} delay={i * 50} />
            ))}
          </View>
          <Text style={styles.streakLabel}>BEST STREAK</Text>
          <Text style={styles.streakSubtext}>ALL-TIME</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  accentPlane: {
    backgroundColor: colors.accentTint,
    borderRadius: shape.radius.xl,
    padding: spacing.lg,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 120,
  },
  streakColumn: {
    alignItems: 'center',
    flex: 1,
  },
  digitRow: {
    flexDirection: 'row',
    gap: 4,
  },
  streakLabel: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  streakSubtext: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: '60%',
    backgroundColor: colors.gridLine,
    marginHorizontal: spacing.lg,
  },
});