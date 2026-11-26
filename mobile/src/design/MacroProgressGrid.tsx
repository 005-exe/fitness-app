/**
 * MacroProgressGrid — 4 proportional bars as grid tracks.
 * Each bar = 3 cols (12 cols / 4 macros).
 * Grid-proportional, tabular figures for values.
 * Colors per macro: Calories=Terracotta, Protein=Blue, Carbs=Green, Fat=Amber.
 * 360dp width fit. 48x48dp touch targets.
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { tokens } from './tokens';
import { GridRow, GridColumn } from './GridSubstrate';

const { colors, typography, spacing, grid, shape } = tokens;

interface MacroData {
  label: string;
  current: number;
  goal: number;
  color: string;
  colorLight: string;
}

interface MacroProgressGridProps {
  macros: MacroData[];
  style?: ViewStyle;
}

export const MacroProgressGrid: React.FC<MacroProgressGridProps> = ({
  macros,
  style,
}) => {
  return (
    <GridRow gap={grid.gutter} style={style}>
      {macros.map((macro, index) => (
        <GridColumn key={index} span={3}>
          <View style={styles.macroColumn}>
            {/* Label — grid-constructed, uppercase, tabular */}
            <Text style={[typography.gridDayLabel, { color: macro.color }]}>
              {macro.label.toUpperCase()}
            </Text>

            {/* Progress Track — full width of 3-col span */}
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min((macro.current / macro.goal) * 100, 100)}%`,
                    backgroundColor: macro.color,
                  },
                ]}
              />
            </View>

            {/* Values — tabular, right-aligned */}
            <View style={styles.valueRow}>
              <Text style={[typography.labelLarge, { color: macro.color, fontVariant: ['tabular-nums'] }]}>
                {macro.current}
              </Text>
              <Text style={[typography.labelMedium, { color: colors.textSecondary }]}> / </Text>
              <Text style={[typography.labelMedium, { color: colors.textPrimary, fontVariant: ['tabular-nums'] }]}>
                {macro.goal}
              </Text>
              <Text style={[typography.labelSmall, { color: colors.textSecondary, marginLeft: 2 }]}>g</Text>
            </View>
          </View>
        </GridColumn>
      ))}
    </GridRow>
  );
};

/**
 * Pre-configured macro data with Crouwel colors
 */
export const createMacroData = (summary: any, goals: any): MacroData[] => [
  {
    label: 'Calories',
    current: summary.calories,
    goal: goals.calories,
    color: colors.accent,        // Terracotta
    colorLight: colors.accentTint,
  },
  {
    label: 'Protein',
    current: summary.protein,
    goal: goals.protein,
    color: '#2563EB',            // Blue
    colorLight: '#EFF6FF',
  },
  {
    label: 'Carbs',
    current: summary.carbs,
    goal: goals.carbs,
    color: colors.primaryCompleted, // Green
    colorLight: colors.primaryTint,
  },
  {
    label: 'Fat',
    current: summary.fat,
    goal: goals.fat,
    color: '#D97706',            // Amber
    colorLight: '#FFF7ED',
  },
];

const styles = StyleSheet.create({
  macroColumn: {
    alignItems: 'stretch',
    gap: spacing.xs,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: colors.gridLine,
    borderRadius: shape.radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: shape.radius.pill,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    gap: 2,
  },
});